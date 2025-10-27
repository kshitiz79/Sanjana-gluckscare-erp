// src/utils/fallbackSync.js
// Fallback polling mechanism when Socket.io is not available

class FallbackSync {
  constructor() {
    this.isActive = false;
    this.interval = null;
    this.pollInterval = 30000; // 30 seconds
    this.callbacks = new Map();
  }

  start(token, userId) {
    if (this.isActive) {
      return;
    }

    console.log('Starting fallback sync (polling mode)');
    this.isActive = true;

    // Poll for updates every 30 seconds
    this.interval = setInterval(() => {
      this.pollForUpdates(token, userId);
    }, this.pollInterval);

    // Initial poll
    this.pollForUpdates(token, userId);
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    this.isActive = false;
    this.callbacks.clear();
    console.log('Fallback sync stopped');
  }

  async pollForUpdates(token, userId) {
    try {
      // Poll for notifications
      await this.pollNotifications(token, userId);
      
      // Poll for user status updates
      await this.pollUserStatus(token, userId);
      
      // Emit success event
      this.emit('sync:success');
      
    } catch (error) {
      console.error('Fallback sync error:', error);
      this.emit('sync:error', error);
    }
  }

  async pollNotifications(token, userId) {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.gluckscare.com'}/api/notifications/unread`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data.length > 0) {
          this.emit('notifications:new', data.data);
        }
      }
    } catch (error) {
      console.error('Error polling notifications:', error);
    }
  }

  async pollUserStatus(token, userId) {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.gluckscare.com'}/api/users/status`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          this.emit('user:status_update', data.data);
        }
      }
    } catch (error) {
      console.error('Error polling user status:', error);
    }
  }

  // Event emitter functionality
  on(event, callback) {
    if (!this.callbacks.has(event)) {
      this.callbacks.set(event, []);
    }
    this.callbacks.get(event).push(callback);
  }

  off(event, callback) {
    if (this.callbacks.has(event)) {
      const callbacks = this.callbacks.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.callbacks.has(event)) {
      this.callbacks.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in fallback sync callback:', error);
        }
      });
    }
  }

  isRunning() {
    return this.isActive;
  }

  setPollInterval(interval) {
    this.pollInterval = Math.max(interval, 10000); // Minimum 10 seconds
    
    if (this.isActive) {
      // Restart with new interval
      this.stop();
      // Note: Need to call start() again with token and userId
    }
  }
}

// Create singleton instance
const fallbackSync = new FallbackSync();

export default fallbackSync;