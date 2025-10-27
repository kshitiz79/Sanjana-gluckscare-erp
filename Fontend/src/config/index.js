// Environment configuration
const config = {
  // API Configuration - Use production by default, can be overridden by environment variables
  // API_BASE_URL: import.meta.env.VITE_API_URL || 'https://test.gluckscare.com',
  // SOCKET_URL: import.meta.env.VITE_SOCKET_URL || 'ws://test.gluckscare.com',


  API_BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5051',
  SOCKET_URL: import.meta.env.VITE_SOCKET_URL || 'ws://localhost:5051',


  SOCKET_OPTIONS: {
    transports: ['polling', 'websocket'], // Try polling first, then websocket
    timeout: 10000,
    reconnection: true,
    reconnectionAttempts: 3,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    forceNew: true,
    upgrade: true,
    rememberUpgrade: false,
  },

  // App Configuration
  APP_NAME: 'GlucksCare',
  VERSION: '1.0.0',

  // Feature Flags
  FEATURES: {
    REAL_TIME_SYNC: true,
    LOCATION_TRACKING: true,
    OFFLINE_MODE: false,
  },

  // Development
  IS_DEVELOPMENT: import.meta.env.DEV,
  IS_PRODUCTION: import.meta.env.PROD,
};

export default config;