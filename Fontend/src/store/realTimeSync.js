// src/store/realTimeSync.js
import socketManager from '../utils/socketConnection';
import { useAuthStore } from './authStore';
import { useUserStore } from './userStore';
import { useNotificationStore } from './notificationStore';
import { useCacheStore } from './cacheStore';
import { useUIStore } from './uiStore';

let isInitialized = false;

export const initializeRealTimeSync = () => {
  const { token, user } = useAuthStore.getState();

  if (!token || !user) {
    // Cannot initialize real-time sync: No authenticated user
    return;
  }

  if (isInitialized) {
    // Real-time sync already initialized
    return;
  }

  // Connect socket
  const socket = socketManager.connect(token, user._id);
  
  if (!socket) {
    // Failed to create socket connection
    return;
  }

  // Setup connection event handlers
  socketManager.on('connection:success', () => {
    // Real-time sync connected
    useNotificationStore.getState().setConnectionStatus(true);
    useUIStore.getState().showSuccess('Real-time sync connected', { duration: 2000 });
    isInitialized = true;
  });

  socketManager.on('connection:lost', (reason) => {
    // Real-time sync disconnected
    useNotificationStore.getState().setConnectionStatus(false);
  });

  socketManager.on('connection:error', (error) => {
    // Real-time sync connection error
    useNotificationStore.getState().setConnectionStatus(false);
    
    // Show user-friendly error message
    if (error.message.includes('ENOTFOUND') || error.message.includes('ECONNREFUSED')) {
      useUIStore.getState().showError('Unable to connect to server. Please check your internet connection.', { duration: 5000 });
    }
  });

  socketManager.on('connection:max_attempts_reached', () => {
    useUIStore.getState().showError(
      'Lost connection to server. Please refresh the page.',
      { duration: 0 } // Persistent error
    );
  });

  // User-related events
  socketManager.onServerEvent('user:updated', (userData) => {
    // User updated

    // Update user store
    useUserStore.getState().updateUser(userData._id, userData);

    // Update auth store if it's current user
    if (userData._id === user._id) {
      useAuthStore.getState().updateUser(userData);
    }

    // Invalidate related cache
    useCacheStore.getState().invalidatePattern(`user:${userData._id}`);
  });

  socketManager.onServerEvent('user:created', (userData) => {
    // New user created
    useUserStore.getState().addUser(userData);

    useUIStore.getState().showInfo(`New user ${userData.name} has been added`);
  });

  socketManager.onServerEvent('user:deleted', (userId) => {
    // User deleted
    useUserStore.getState().removeUser(userId);

    // Invalidate cache
    useCacheStore.getState().invalidatePattern(`user:${userId}`);
  });

  // Notification events
  socketManager.onServerEvent('notification:new', (notification) => {
    // New notification
    useNotificationStore.getState().addNotification(notification);

    // Show UI notification for high priority
    if (notification.priority === 'high') {
      useUIStore.getState().showWarning(notification.message, {
        duration: 8000,
      });
    }
  });

  socketManager.onServerEvent('notification:read', (notificationId) => {
    useNotificationStore.getState().markAsRead(notificationId);
  });

  // Data sync events
  socketManager.onServerEvent('data:invalidate', (cacheKeys) => {
    // Cache invalidation requested

    cacheKeys.forEach(key => {
      if (key.includes('*')) {
        useCacheStore.getState().invalidatePattern(key.replace('*', '.*'));
      } else {
        useCacheStore.getState().delete(key);
      }
    });
  });

  // System events
  socketManager.onServerEvent('system:maintenance', (maintenanceInfo) => {
    useUIStore.getState().showWarning(
      `System maintenance scheduled: ${maintenanceInfo.message}`,
      { duration: 10000 }
    );
  });

  socketManager.onServerEvent('system:announcement', (announcement) => {
    useUIStore.getState().showInfo(announcement.message, {
      duration: announcement.duration || 8000,
    });
  });

  // Activity tracking
  socketManager.onServerEvent('activity:user_online', (userId) => {
    // Update user online status
    useUserStore.getState().updateUser(userId, {
      isOnline: true,
      lastSeen: Date.now()
    });
  });

  socketManager.onServerEvent('activity:user_offline', (userId) => {
    useUserStore.getState().updateUser(userId, {
      isOnline: false,
      lastSeen: Date.now()
    });
  });

  // Store socket reference
  useNotificationStore.getState().setSocket(socket);

  return socket;
};

export const disconnectRealTimeSync = () => {
  socketManager.disconnect();
  useNotificationStore.getState().setSocket(null);
  useNotificationStore.getState().setConnectionStatus(false);
  isInitialized = false;
  // Real-time sync disconnected
};

// Emit events to server
export const emitEvent = (eventName, data) => {
  return socketManager.emitToServer(eventName, data);
};

// Join/leave rooms for targeted updates
export const joinRoom = (roomName) => {
  return socketManager.emitToServer('join:room', roomName);
};

export const leaveRoom = (roomName) => {
  return socketManager.emitToServer('leave:room', roomName);
};

// Activity tracking
let activityTimer = null;

export const startActivityTracking = () => {
  // Send heartbeat every 30 seconds
  activityTimer = setInterval(() => {
    socketManager.emitToServer('activity:heartbeat', {
      timestamp: Date.now(),
      page: window.location.pathname,
    });
  }, 30000);

  // Track user activity
  const trackActivity = () => {
    useAuthStore.getState().updateLastActivity();
  };

  // Listen for user interactions
  document.addEventListener('mousedown', trackActivity);
  document.addEventListener('keydown', trackActivity);
  document.addEventListener('scroll', trackActivity);
  document.addEventListener('touchstart', trackActivity);
};

export const stopActivityTracking = () => {
  if (activityTimer) {
    clearInterval(activityTimer);
    activityTimer = null;
  }
};

// Connection status monitoring
export const getConnectionStatus = () => {
  return socketManager.getConnectionInfo();
};