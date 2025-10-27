// src/store/scalableConfig.js
// Configuration for 100K+ concurrent users

export const SCALE_CONFIG = {

  MAX_CACHE_SIZE: 100, 
  MAX_USERS_IN_MEMORY: 500, 
  MAX_NOTIFICATIONS: 50, 
  
  // Cache TTL optimization
  CACHE_TTL: {
    USER_DATA: 2 * 60 * 1000, 
    API_RESPONSES: 1 * 60 * 1000, 
    STATIC_DATA: 10 * 60 * 1000,
  },
  
  // Real-time optimization
  SOCKET_CONFIG: {
    HEARTBEAT_INTERVAL: 60000, 
    HEARTBEAT_TIMEOUT: 120000,
    MAX_RECONNECT_ATTEMPTS: 3, 
    RECONNECT_DELAY: 5000, 
  },
  
  // Pagination limits
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 20,
    MAX_PAGE_SIZE: 100,
    VIRTUAL_SCROLL_THRESHOLD: 1000,
  },
  
  // Performance thresholds
  PERFORMANCE: {
    MAX_RENDER_TIME: 16, // 60fps
    DEBOUNCE_DELAY: 300,
    THROTTLE_DELAY: 100,
    LAZY_LOAD_THRESHOLD: 2000,
  },
  
  // Memory management
  MEMORY: {
    GC_INTERVAL: 30000, // 30 seconds
    CLEANUP_THRESHOLD: 0.8, // 80% memory usage
    EMERGENCY_CLEANUP: 0.95, // 95% memory usage
  }
};