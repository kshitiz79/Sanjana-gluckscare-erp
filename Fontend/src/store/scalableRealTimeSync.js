// src/store/scalableRealTimeSync.js
import io from 'socket.io-client';
import BASE_URL from '../BaseUrl/baseUrl';
import { useAuthStore } from './authStore';
import { useNotificationStore } from './notificationStore';
import { useScalableCacheStore } from './scalableCacheStore';
import { useUIStore } from './uiStore';
import { SCALE_CONFIG } from './scalableConfig';

let socket = null;
let reconnectAttempts = 0;
let connectionPool = new Map(); // Connection pooling
let messageQueue = []; // Queue for offline messages
let isOnline = navigator.onLine;

// Connection pooling for high scale
class SocketPool {
  constructor(maxConnections = 5) {
    this.maxConnections = maxConnections;
    this.connections = new Map();
    this.roundRobinIndex = 0;
  }

  getConnection(namespace = 'default') {
    if (!this.connections.has(namespace)) {
      this.createConnection(namespace);
    }
    return this.connections.get(namespace);
  }

  createConnection(namespace) {
    if (this.connections.size >= this.maxConnections) {
      // Use round-robin for existing connections
      const connections = Array.from(this.connections.values());
      return connections[this.roundRobinIndex++ % connections.length];
    }

    const connection = io(`${import.meta.env.VITE_SOCKET_URL || BASE_URL}/${namespace}`, {
      auth: {
        token: useAuthStore.getState().token,
        userId: useAuthStore.getState().user?._id,
      },
      transports: ['websocket'], // Websocket only for better performance
      timeout: SCALE_CONFIG.SOCKET_CONFIG.HEARTBEAT_TIMEOUT,
      forceNew: false, // Reuse connections
      multiplex: true, // Enable multiplexing
    });

    this.connections.set(namespace, connection);
    return connection;
  }

  closeAll() {
    for (const connection of this.connections.values()) {
      connection.disconnect();
    }
    this.connections.clear();
  }
}

const socketPool = new SocketPool();

// Message batching for efficiency
class MessageBatcher {
  constructor(batchSize = 10, flushInterval = 100) {
    this.batchSize = batchSize;
    this.flushInterval = flushInterval;
    this.batch = [];
    this.timer = null;
  }

  add(message) {
    this.batch.push(message);
    
    if (this.batch.length >= this.batchSize) {
      this.flush();
    } else if (!this.timer) {
      this.timer = setTimeout(() => this.flush(), this.flushInterval);
    }
  }

  flush() {
    if (this.batch.length === 0) return;
    
    const messages = [...this.batch];
    this.batch = [];
    
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    
    this.processBatch(messages);
  }

  processBatch(messages) {
    // Group messages by type for efficient processing
    const grouped = messages.reduce((acc, msg) => {
      if (!acc[msg.type]) acc[msg.type] = [];
      acc[msg.type].push(msg);
      return acc;
    }, {});

    // Process each group
    Object.entries(grouped).forEach(([type, msgs]) => {
      switch (type) {
        case 'user:updated':
          this.processBulkUserUpdates(msgs);
          break;
        case 'notification:new':
          this.processBulkNotifications(msgs);
          break;
        case 'cache:invalidate':
          this.processBulkCacheInvalidation(msgs);
          break;
        default:
          msgs.forEach(msg => this.processSingleMessage(msg));
      }
    });
  }

  processBulkUserUpdates(messages) {
    const updates = messages.map(msg => ({
      userId: msg.data._id,
      data: msg.data
    }));
    
    // Batch update users
    useUserStore.getState().bulkUpdateUsers(updates);
    
    // Batch invalidate cache
    const cacheKeys = messages.map(msg => `u:${msg.data._id}`);
    cacheKeys.forEach(key => useScalableCacheStore.getState().delete(key));
  }

  processBulkNotifications(messages) {
    const notifications = messages.map(msg => msg.data);
    
    // Add notifications in batch
    notifications.forEach(notification => {
      useNotificationStore.getState().addNotification(notification);
    });
    
    // Show only high priority notifications
    const highPriority = notifications.filter(n => n.priority === 'high');
    if (highPriority.length > 0) {
      useUIStore.getState().showWarning(
        `${highPriority.length} important notifications received`,
        { duration: 5000 }
      );
    }
  }

  processBulkCacheInvalidation(messages) {
    const patterns = [...new Set(messages.map(msg => msg.data.pattern))];
    patterns.forEach(pattern => {
      useScalableCacheStore.getState().invalidatePattern(pattern);
    });
  }

  processSingleMessage(message) {
    // Handle individual messages that don't benefit from batching
    console.log('Processing single message:', message);
  }
}

const messageBatcher = new MessageBatcher();

// Optimized real-time sync for 100K users
export const initializeScalableRealTimeSync = () => {
  const { token, user } = useAuthStore.getState();
  
  if (!token || !user) {
    console.warn('Cannot initialize real-time sync: No authenticated user');
    return;
  }

  // Use connection pooling
  socket = socketPool.getConnection('main');

  // Optimized event handlers
  socket.on('connect', () => {
    console.log('Scalable real-time sync connected');
    reconnectAttempts = 0;
    
    useNotificationStore.getState().setConnectionStatus(true);
    
    // Process queued messages
    if (messageQueue.length > 0) {
      messageQueue.forEach(msg => socket.emit(msg.event, msg.data));
      messageQueue = [];
    }
  });

  socket.on('disconnect', (reason) => {
    console.log('Real-time sync disconnected:', reason);
    useNotificationStore.getState().setConnectionStatus(false);
    
    if (reason === 'io server disconnect') {
      attemptReconnect();
    }
  });

  // Batch message processing
  socket.on('bulk:update', (messages) => {
    messages.forEach(msg => messageBatcher.add(msg));
  });

  // Individual message handlers (for non-batchable events)
  socket.on('user:updated', (userData) => {
    messageBatcher.add({ type: 'user:updated', data: userData });
  });

  socket.on('notification:new', (notification) => {
    messageBatcher.add({ type: 'notification:new', data: notification });
  });

  socket.on('cache:invalidate', (pattern) => {
    messageBatcher.add({ type: 'cache:invalidate', data: { pattern } });
  });

  // System events (immediate processing)
  socket.on('system:maintenance', (info) => {
    useUIStore.getState().showWarning(
      `Maintenance: ${info.message}`,
      { duration: 10000 }
    );
  });

  // Join user-specific room for targeted updates
  socket.emit('join:user', user._id);
  
  // Join role-based room for role-specific updates
  socket.emit('join:role', user.role);

  return socket;
};

export const disconnectScalableRealTimeSync = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  
  socketPool.closeAll();
  useNotificationStore.getState().setConnectionStatus(false);
};

// Optimized reconnection with exponential backoff
const attemptReconnect = () => {
  if (reconnectAttempts >= SCALE_CONFIG.SOCKET_CONFIG.MAX_RECONNECT_ATTEMPTS) {
    console.error('Max reconnection attempts reached');
    useUIStore.getState().showError(
      'Connection lost. Please refresh the page.',
      { duration: 0 }
    );
    return;
  }

  reconnectAttempts++;
  const delay = Math.min(
    SCALE_CONFIG.SOCKET_CONFIG.RECONNECT_DELAY * Math.pow(2, reconnectAttempts),
    30000
  );
  
  setTimeout(() => {
    if (socket && !socket.connected && isOnline) {
      socket.connect();
    }
  }, delay);
};

// Optimized event emission with queuing
export const emitEvent = (eventName, data) => {
  if (socket && socket.connected) {
    socket.emit(eventName, data);
  } else {
    // Queue message for when connection is restored
    messageQueue.push({ event: eventName, data });
    
    // Limit queue size to prevent memory issues
    if (messageQueue.length > 100) {
      messageQueue.shift(); // Remove oldest message
    }
  }
};

// Room management for targeted updates
export const joinRoom = (roomName) => {
  emitEvent('join:room', roomName);
};

export const leaveRoom = (roomName) => {
  emitEvent('leave:room', roomName);
};

// Optimized activity tracking with throttling
let activityTimer = null;
let lastActivity = Date.now();

export const startActivityTracking = () => {
  // Reduced frequency heartbeat
  activityTimer = setInterval(() => {
    if (socket && socket.connected && Date.now() - lastActivity > 30000) {
      socket.emit('activity:heartbeat', {
        timestamp: Date.now(),
        page: window.location.pathname,
      });
    }
  }, SCALE_CONFIG.SOCKET_CONFIG.HEARTBEAT_INTERVAL);

  // Throttled activity tracking
  const trackActivity = throttle(() => {
    lastActivity = Date.now();
    useAuthStore.getState().updateLastActivity();
  }, 5000); // Only track every 5 seconds

  // Passive event listeners for better performance
  document.addEventListener('mousedown', trackActivity, { passive: true });
  document.addEventListener('keydown', trackActivity, { passive: true });
  document.addEventListener('scroll', trackActivity, { passive: true });
  document.addEventListener('touchstart', trackActivity, { passive: true });
};

export const stopActivityTracking = () => {
  if (activityTimer) {
    clearInterval(activityTimer);
    activityTimer = null;
  }
};

// Network status monitoring
window.addEventListener('online', () => {
  isOnline = true;
  if (socket && !socket.connected) {
    socket.connect();
  }
});

window.addEventListener('offline', () => {
  isOnline = false;
  useUIStore.getState().showWarning('Connection lost. Working offline.');
});

// Utility functions
function throttle(func, limit) {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Connection health monitoring
export const getConnectionHealth = () => {
  return {
    connected: socket?.connected || false,
    reconnectAttempts,
    queuedMessages: messageQueue.length,
    isOnline,
    connectionPool: socketPool.connections.size,
  };
};