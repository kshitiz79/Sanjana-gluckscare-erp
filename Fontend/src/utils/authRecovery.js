// Fontend/src/utils/authRecovery.js
import { useAuthStore } from '../store/authStore';

/**
 * Comprehensive authentication error recovery system
 * Handles various authentication failure scenarios with automatic recovery
 */

export class AuthRecoverySystem {
  constructor() {
    this.recoveryAttempts = 0;
    this.maxRecoveryAttempts = 3;
    this.recoveryInProgress = false;
    this.lastRecoveryTime = null;
    this.recoveryHistory = [];
  }

  /**
   * Main recovery method - attempts to recover from authentication failures
   */
  async attemptRecovery(errorType = 'UNKNOWN', context = {}) {
    if (this.recoveryInProgress) {
      console.log('🔄 Recovery already in progress, skipping...');
      return false;
    }

    if (this.recoveryAttempts >= this.maxRecoveryAttempts) {
      console.log('❌ Max recovery attempts reached, giving up');
      this.notifyUser('Authentication recovery failed. Please refresh the page and try again.');
      return false;
    }

    this.recoveryInProgress = true;
    this.recoveryAttempts++;
    this.lastRecoveryTime = Date.now();

    console.log(`🔧 Starting recovery attempt ${this.recoveryAttempts}/${this.maxRecoveryAttempts} for error: ${errorType}`);

    try {
      const recoveryResult = await this._executeRecoveryStrategy(errorType, context);
      
      this._logRecoveryAttempt(errorType, context, recoveryResult);
      
      if (recoveryResult.success) {
        console.log('✅ Recovery successful');
        this.resetRecoveryState();
        return true;
      } else {
        console.log(`❌ Recovery failed: ${recoveryResult.error}`);
        return false;
      }
    } catch (error) {
      console.error('❌ Recovery attempt failed with exception:', error);
      this._logRecoveryAttempt(errorType, context, { success: false, error: error.message });
      return false;
    } finally {
      this.recoveryInProgress = false;
    }
  }

  /**
   * Execute specific recovery strategy based on error type
   */
  async _executeRecoveryStrategy(errorType, context) {
    const store = useAuthStore.getState();

    switch (errorType) {
      case 'TOKEN_EXPIRED':
        return await this._recoverFromExpiredToken(store, context);
      
      case 'TOKEN_INVALID':
        return await this._recoverFromInvalidToken(store, context);
      
      case 'STATE_DESYNC':
        return await this._recoverFromStateDesync(store, context);
      
      case 'NETWORK_ERROR':
        return await this._recoverFromNetworkError(store, context);
      
      case 'PERMISSION_DENIED':
        return await this._recoverFromPermissionDenied(store, context);
      
      case 'SESSION_TIMEOUT':
        return await this._recoverFromSessionTimeout(store, context);
      
      case 'CORRUPTED_STATE':
        return await this._recoverFromCorruptedState(store, context);
      
      default:
        return await this._recoverFromUnknownError(store, context);
    }
  }

  /**
   * Recovery strategies for different error types
   */
  async _recoverFromExpiredToken(store, context) {
    console.log('🔄 Attempting recovery from expired token...');
    
    // Since backend doesn't support refresh, we need to logout and redirect
    store.logout();
    this.notifyUser('Your session has expired. Please log in again.');
    
    // Redirect to login after a short delay
    setTimeout(() => {
      window.location.href = '/';
    }, 2000);
    
    return { success: false, error: 'Token expired - redirecting to login' };
  }

  async _recoverFromInvalidToken(store, context) {
    console.log('🔄 Attempting recovery from invalid token...');
    
    // Clear corrupted token and try to sync from localStorage
    const localToken = localStorage.getItem('token');
    const localUser = localStorage.getItem('user');
    
    if (localToken && localUser) {
      try {
        const userData = JSON.parse(localUser);
        
        // Validate the localStorage token
        if (this._validateTokenFormat(localToken)) {
          store.login(userData, localToken);
          return { success: true, message: 'Recovered using valid localStorage token' };
        }
      } catch (error) {
        console.error('Error parsing localStorage user data:', error);
      }
    }
    
    // If localStorage recovery fails, clear everything
    store.clearCorruptedState();
    this.notifyUser('Authentication data was corrupted. Please log in again.');
    
    setTimeout(() => {
      window.location.href = '/';
    }, 2000);
    
    return { success: false, error: 'Invalid token - cleared corrupted state' };
  }

  async _recoverFromStateDesync(store, context) {
    console.log('🔄 Attempting recovery from state desynchronization...');
    
    // Try to sync state
    const syncResult = store.syncWithLocalStorage();
    
    if (syncResult) {
      // Validate the synced state
      if (store.isAuthenticated && store.validateToken()) {
        return { success: true, message: 'State synchronized successfully' };
      }
    }
    
    // If sync fails, detect and fix inconsistencies
    const inconsistencies = store.detectStateInconsistency();
    
    if (inconsistencies.length > 0) {
      console.log('🔍 Found inconsistencies:', inconsistencies);
      
      // Try auto-sync
      store.autoSync();
      
      // Check if auto-sync resolved the issues
      if (store.isAuthenticated && store.validateToken()) {
        return { success: true, message: 'Auto-sync resolved inconsistencies' };
      }
    }
    
    // If all else fails, clear corrupted state
    store.clearCorruptedState();
    return { success: false, error: 'Could not resolve state inconsistencies' };
  }

  async _recoverFromNetworkError(store, context) {
    console.log('🔄 Attempting recovery from network error...');
    
    // Check if we're online
    if (!navigator.onLine) {
      this.notifyUser('You appear to be offline. Please check your internet connection.');
      return { success: false, error: 'Device is offline' };
    }
    
    // Try to make a simple API call to test connectivity
    try {
      const response = await fetch('/api/health', { 
        method: 'GET',
        timeout: 5000 
      });
      
      if (response.ok) {
        return { success: true, message: 'Network connectivity restored' };
      }
    } catch (error) {
      console.log('Network test failed:', error);
    }
    
    this.notifyUser('Network connection issues detected. Please try again in a moment.');
    return { success: false, error: 'Network connectivity issues persist' };
  }

  async _recoverFromPermissionDenied(store, context) {
    console.log('🔄 Attempting recovery from permission denied...');
    
    // Check if user role/permissions have changed
    const currentUser = store.user;
    
    if (!currentUser) {
      return { success: false, error: 'No user data available' };
    }
    
    // Try to refresh user data from server
    try {
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${store.token}`
        }
      });
      
      if (response.ok) {
        const userData = await response.json();
        store.updateUser(userData);
        
        return { success: true, message: 'User permissions refreshed' };
      } else if (response.status === 401) {
        // Token is invalid, trigger token recovery
        return await this._recoverFromInvalidToken(store, context);
      }
    } catch (error) {
      console.error('Error refreshing user data:', error);
    }
    
    this.notifyUser('You do not have permission to access this resource.');
    return { success: false, error: 'Insufficient permissions' };
  }

  async _recoverFromSessionTimeout(store, context) {
    console.log('🔄 Attempting recovery from session timeout...');
    
    // Check if session can be refreshed
    if (store.isSessionValid()) {
      store.updateLastActivity();
      return { success: true, message: 'Session refreshed' };
    }
    
    // Session cannot be recovered, logout
    store.logout();
    this.notifyUser('Your session has timed out due to inactivity. Please log in again.');
    
    setTimeout(() => {
      window.location.href = '/';
    }, 2000);
    
    return { success: false, error: 'Session timeout - redirecting to login' };
  }

  async _recoverFromCorruptedState(store, context) {
    console.log('🔄 Attempting recovery from corrupted state...');
    
    // Clear all corrupted data
    store.clearCorruptedState();
    
    // Try to recover from localStorage backup
    const localToken = localStorage.getItem('token');
    const localUser = localStorage.getItem('user');
    
    if (localToken && localUser) {
      try {
        const userData = JSON.parse(localUser);
        
        if (this._validateTokenFormat(localToken)) {
          store.login(userData, localToken);
          return { success: true, message: 'Recovered from localStorage backup' };
        }
      } catch (error) {
        console.error('Error recovering from localStorage:', error);
      }
    }
    
    this.notifyUser('Authentication data was corrupted and has been reset. Please log in again.');
    
    setTimeout(() => {
      window.location.href = '/';
    }, 2000);
    
    return { success: false, error: 'Corrupted state cleared - redirecting to login' };
  }

  async _recoverFromUnknownError(store, context) {
    console.log('🔄 Attempting recovery from unknown error...');
    
    // Try general recovery strategies
    
    // 1. Check token validity
    if (store.token && !store.validateToken()) {
      return await this._recoverFromInvalidToken(store, context);
    }
    
    // 2. Check state consistency
    const inconsistencies = store.detectStateInconsistency();
    if (inconsistencies.length > 0) {
      return await this._recoverFromStateDesync(store, context);
    }
    
    // 3. Check session validity
    if (!store.isSessionValid()) {
      return await this._recoverFromSessionTimeout(store, context);
    }
    
    // 4. If all checks pass, it might be a temporary issue
    this.notifyUser('An unexpected authentication error occurred. Please try again.');
    return { success: false, error: 'Unknown error - no recovery strategy available' };
  }

  /**
   * Utility methods
   */
  _validateTokenFormat(token) {
    if (!token || typeof token !== 'string') return false;
    
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    
    try {
      const payload = JSON.parse(atob(parts[1]));
      return payload.exp && payload.exp > (Date.now() / 1000);
    } catch (error) {
      return false;
    }
  }

  _logRecoveryAttempt(errorType, context, result) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      attempt: this.recoveryAttempts,
      errorType,
      context,
      result,
      duration: Date.now() - this.lastRecoveryTime
    };
    
    this.recoveryHistory.push(logEntry);
    
    // Keep only last 10 recovery attempts
    if (this.recoveryHistory.length > 10) {
      this.recoveryHistory.shift();
    }
    
    console.log('📝 Recovery attempt logged:', logEntry);
  }

  notifyUser(message, type = 'warning') {
    console.log(`🔔 User notification (${type}): ${message}`);
    
    // Try to show notification using various methods
    
    // 1. Try custom notification system if available
    if (window.showNotification) {
      window.showNotification(message, type);
      return;
    }
    
    // 2. Try toast notification if available
    if (window.toast) {
      window.toast[type](message);
      return;
    }
    
    // 3. Fallback to browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Authentication Notice', {
        body: message,
        icon: '/favicon.ico'
      });
      return;
    }
    
    // 4. Fallback to alert (not ideal but ensures user sees it)
    if (type === 'error' || type === 'warning') {
      alert(message);
    }
  }

  resetRecoveryState() {
    this.recoveryAttempts = 0;
    this.recoveryInProgress = false;
    this.lastRecoveryTime = null;
  }

  getRecoveryStatus() {
    return {
      attempts: this.recoveryAttempts,
      maxAttempts: this.maxRecoveryAttempts,
      inProgress: this.recoveryInProgress,
      lastRecovery: this.lastRecoveryTime,
      history: this.recoveryHistory
    };
  }

  // Static method to create singleton instance
  static getInstance() {
    if (!AuthRecoverySystem._instance) {
      AuthRecoverySystem._instance = new AuthRecoverySystem();
    }
    return AuthRecoverySystem._instance;
  }
}

// Export singleton instance
export const authRecovery = AuthRecoverySystem.getInstance();

// Export convenience functions
export const attemptAuthRecovery = (errorType, context) => 
  authRecovery.attemptRecovery(errorType, context);

export const getRecoveryStatus = () => 
  authRecovery.getRecoveryStatus();

export const resetRecovery = () => 
  authRecovery.resetRecoveryState();