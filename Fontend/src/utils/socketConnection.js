// src/utils/socketConnection.js
import io from 'socket.io-client';
import config from '../config';
import fallbackSync from './fallbackSync';

class SocketManager {
  constructor() {
    this.socket = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 3;
    this.isConnecting = false;
    this.listeners = new Map();
    this.usingFallback = false;
    this.token = null;
    this.userId = null;
  }

  connect(token, userId) {
    this.token = token;
    this.userId = userId;

    if (this.isConnecting || (this.socket && this.socket.connected)) {
      return this.socket;
    }

    this.isConnecting = true;

    try {
      // Disconnect existing socket
      if (this.socket) {
        this.socket.disconnect();
      }

      // Attempting to connect to socket server

      this.socket = io(config.SOCKET_URL, {
        ...config.SOCKET_OPTIONS,
        auth: {
          token,
          userId,
        },
      });

      this.setupEventListeners();
      return this.socket;

    } catch (error) {
      // Socket connection error
      this.isConnecting = false;
      this.startFallbackMode();
      return null;
    }
  }

  setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      // Socket connected successfully
      this.reconnectAttempts = 0;
      this.isConnecting = false;
      this.emit('connection:success');
    });

    this.socket.on('disconnect', (reason) => {
      // Socket disconnected
      this.isConnecting = false;
      this.emit('connection:lost', reason);
    });

    this.socket.on('connect_error', (error) => {
      // Socket connection error
      this.isConnecting = false;
      this.emit('connection:error', error);
      
      // Don't auto-reconnect on certain errors
      if (error.message.includes('unauthorized') || error.message.includes('forbidden')) {
        // Authentication error, not attempting reconnect
        return;
      }

      this.handleReconnect();
    });

    this.socket.on('reconnect', (attemptNumber) => {
      // Socket reconnected after attempts
      this.reconnectAttempts = 0;
      this.emit('connection:reconnected');
    });

    this.socket.on('reconnect_error', (error) => {
      // Socket reconnection error
      this.emit('connection:reconnect_error', error);
    });

    this.socket.on('reconnect_failed', () => {
      // Socket reconnection failed
      this.emit('connection:reconnect_failed');
    });
  }

  handleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      // Max reconnection attempts reached, switching to fallback mode
      this.emit('connection:max_attempts_reached');
      this.startFallbackMode();
      return;
    }

    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 5000);
    
    // Attempting reconnect with delay
    
    setTimeout(() => {
      if (this.socket && !this.socket.connected) {
        this.socket.connect();
      }
    }, delay);
  }

  startFallbackMode() {
    if (this.usingFallback || !this.token || !this.userId) {
      return;
    }

    // Starting fallback sync mode
    this.usingFallback = true;

    // Setup fallback event listeners
    fallbackSync.on('sync:success', () => {
      this.emit('connection:success');
    });

    fallbackSync.on('sync:error', (error) => {
      this.emit('connection:error', error);
    });

    fallbackSync.on('notifications:new', (notifications) => {
      notifications.forEach(notification => {
        this.emit('server:notification:new', notification);
      });
    });

    fallbackSync.on('user:status_update', (statusData) => {
      this.emit('server:user:status_update', statusData);
    });

    // Start fallback sync
    fallbackSync.start(this.token, this.userId);
    
    // Emit connection success for fallback mode
    setTimeout(() => {
      this.emit('connection:success');
    }, 1000);
  }

  stopFallbackMode() {
    if (this.usingFallback) {
      fallbackSync.stop();
      this.usingFallback = false;
      // Stopped fallback sync mode
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.stopFallbackMode();
    this.isConnecting = false;
    this.reconnectAttempts = 0;
    this.listeners.clear();
    this.token = null;
    this.userId = null;
  }

  // Event emitter functionality
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          // Error in socket event callback
        }
      });
    }
  }

  // Socket.io methods
  emitToServer(event, data) {
    if (this.socket && this.socket.connected) {
      this.socket.emit(event, data);
      return true;
    }
    
    if (this.usingFallback) {
      // Fallback mode: Cannot emit real-time events
      return false;
    }
    
    // Cannot emit event: Socket not connected
    return false;
  }

  onServerEvent(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
    
    // Also listen for fallback events
    this.on(`server:${event}`, callback);
  }

  offServerEvent(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  isConnected() {
    return (this.socket && this.socket.connected) || this.usingFallback;
  }

  getConnectionInfo() {
    return {
      connected: this.isConnected(),
      socketId: this.socket?.id || null,
      reconnectAttempts: this.reconnectAttempts,
      isConnecting: this.isConnecting,
    };
  }
}

// Create singleton instance
const socketManager = new SocketManager();

export default socketManager;