// src/store/index.js
// Central store configuration and exports

export { useAuthStore } from './authStore';
export { useUserStore } from './userStore';
export { useUIStore } from './uiStore';
export { useCacheStore } from './cacheStore';
export { useFormStore } from './formStore';
export { useNotificationStore } from './notificationStore';

// Store persistence utilities
export { persistStore, clearAllStores } from './persistence';

// Real-time sync utilities  
export { initializeRealTimeSync, disconnectRealTimeSync } from './realTimeSync';