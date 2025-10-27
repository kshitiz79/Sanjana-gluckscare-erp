// src/store/persistence.js
import { useAuthStore } from './authStore';
import { useUIStore } from './uiStore';

// Store persistence utilities
export const persistStore = () => {
  try {
    // Force persist all stores that have persistence enabled
    const stores = [
      useAuthStore,
      useUIStore,
    ];

    stores.forEach(store => {
      if (store.persist && store.persist.rehydrate) {
        store.persist.rehydrate();
      }
    });

    // Stores persisted successfully
  } catch (error) {
    // Error persisting stores
  }
};

export const clearAllStores = () => {
  try {
    // Clear all store data
    useAuthStore.getState().logout();
    useUIStore.getState().clearNotifications();
    
    // Clear localStorage
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.includes('-store') || key.includes('auth') || key.includes('ui'))) {
        keysToRemove.push(key);
      }
    }
    
    keysToRemove.forEach(key => localStorage.removeItem(key));
    
    // All stores cleared successfully
  } catch (error) {
    // Error clearing stores
  }
};

// Migration utilities for store schema changes
export const migrateStores = () => {
  try {
    // Check for version changes and migrate data if needed
    const currentVersion = '1.0.0';
    const storedVersion = localStorage.getItem('store-version');
    
    if (!storedVersion || storedVersion !== currentVersion) {
      // Migrating stores from version to current
      
      // Perform migrations here
      // Example: migrate auth store structure
      migrateAuthStore();
      migrateUIStore();
      
      localStorage.setItem('store-version', currentVersion);
    }
  } catch (error) {
    // Error migrating stores
  }
};

const migrateAuthStore = () => {
  try {
    const authData = localStorage.getItem('auth-store');
    if (authData) {
      const parsed = JSON.parse(authData);
      
      // Example migration: add permissions array if missing
      if (parsed.state && parsed.state.user && !parsed.state.permissions) {
        parsed.state.permissions = [];
        localStorage.setItem('auth-store', JSON.stringify(parsed));
      }
    }
  } catch (error) {
    // Error migrating auth store
  }
};

const migrateUIStore = () => {
  try {
    const uiData = localStorage.getItem('ui-store');
    if (uiData) {
      const parsed = JSON.parse(uiData);
      
      // Example migration: ensure theme is set
      if (parsed.state && !parsed.state.theme) {
        parsed.state.theme = 'light';
        localStorage.setItem('ui-store', JSON.stringify(parsed));
      }
    }
  } catch (error) {
    // Error migrating UI store
  }
};

// Initialize persistence on app start
export const initializePersistence = () => {
  migrateStores();
  persistStore();
};