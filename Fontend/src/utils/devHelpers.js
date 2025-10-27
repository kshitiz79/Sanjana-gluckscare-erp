// src/utils/devHelpers.js
// Development helpers for debugging

export const logError = (error, context = '') => {
  if (import.meta.env.DEV) {
    console.group(`🚨 Error ${context ? `in ${context}` : ''}`);
    console.error('Error:', error);
    console.error('Stack:', error.stack);
    console.groupEnd();
  }
};

export const logWarning = (message, data = null) => {
  if (import.meta.env.DEV) {
    console.warn(`⚠️ ${message}`, data);
  }
};

export const logInfo = (message, data = null) => {
  if (import.meta.env.DEV) {
    console.info(`ℹ️ ${message}`, data);
  }
};

export const debugStore = (storeName, store) => {
  if (import.meta.env.DEV) {
    console.group(`🏪 Store Debug: ${storeName}`);
    console.log('Current state:', store.getState());
    console.groupEnd();
  }
};

// Global error handler for unhandled promises
if (import.meta.env.DEV) {
  window.addEventListener('unhandledrejection', (event) => {
    logError(event.reason, 'Unhandled Promise Rejection');
  });

  window.addEventListener('error', (event) => {
    logError(event.error, 'Global Error Handler');
  });
}

export default {
  logError,
  logWarning,
  logInfo,
  debugStore
};