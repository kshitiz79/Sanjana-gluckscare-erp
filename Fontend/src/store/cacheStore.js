// src/store/cacheStore.js
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const useCacheStore = create(
  immer((set, get) => ({
    // State
    cache: new Map(),
    
    // Cache configuration
    defaultTTL: 5 * 60 * 1000, // 5 minutes
    maxSize: 1000, // Maximum cache entries
    
    // Actions
    set: (key, data, ttl = null) => {
      set((state) => {
        const expiresAt = Date.now() + (ttl || state.defaultTTL);
        
        state.cache.set(key, {
          data,
          timestamp: Date.now(),
          expiresAt,
          hits: 0,
        });
        
        // Cleanup if cache is too large
        if (state.cache.size > state.maxSize) {
          get().cleanup();
        }
      });
    },

    get: (key) => {
      const entry = get().cache.get(key);
      
      if (!entry) return null;
      
      // Check if expired
      if (Date.now() > entry.expiresAt) {
        get().delete(key);
        return null;
      }
      
      // Update hit count
      set((state) => {
        const cacheEntry = state.cache.get(key);
        if (cacheEntry) {
          cacheEntry.hits++;
        }
      });
      
      return entry.data;
    },

    has: (key) => {
      const entry = get().cache.get(key);
      
      if (!entry) return false;
      
      // Check if expired
      if (Date.now() > entry.expiresAt) {
        get().delete(key);
        return false;
      }
      
      return true;
    },

    delete: (key) => {
      set((state) => {
        state.cache.delete(key);
      });
    },

    clear: () => {
      set((state) => {
        state.cache.clear();
      });
    },

    // Cache with async function
    getOrFetch: async (key, fetchFn, ttl = null) => {
      // Try to get from cache first
      const cached = get().get(key);
      if (cached) return cached;
      
      try {
        // Fetch new data
        const data = await fetchFn();
        
        // Store in cache
        get().set(key, data, ttl);
        
        return data;
      } catch (error) {
        console.error(`Cache fetch error for key ${key}:`, error);
        throw error;
      }
    },

    // Invalidate cache by pattern
    invalidatePattern: (pattern) => {
      set((state) => {
        const regex = new RegExp(pattern);
        const keysToDelete = [];
        
        for (const key of state.cache.keys()) {
          if (regex.test(key)) {
            keysToDelete.push(key);
          }
        }
        
        keysToDelete.forEach(key => state.cache.delete(key));
      });
    },

    // Cleanup expired entries
    cleanup: () => {
      set((state) => {
        const now = Date.now();
        const keysToDelete = [];
        
        for (const [key, entry] of state.cache.entries()) {
          if (now > entry.expiresAt) {
            keysToDelete.push(key);
          }
        }
        
        keysToDelete.forEach(key => state.cache.delete(key));
        
        // If still too large, remove least recently used
        if (state.cache.size > state.maxSize) {
          const entries = Array.from(state.cache.entries());
          entries.sort((a, b) => a[1].hits - b[1].hits);
          
          const toRemove = entries.slice(0, Math.floor(state.maxSize * 0.1));
          toRemove.forEach(([key]) => state.cache.delete(key));
        }
      });
    },

    // Cache statistics
    getStats: () => {
      const { cache } = get();
      const now = Date.now();
      let expired = 0;
      let totalHits = 0;
      
      for (const entry of cache.values()) {
        if (now > entry.expiresAt) expired++;
        totalHits += entry.hits;
      }
      
      return {
        size: cache.size,
        expired,
        totalHits,
        hitRate: cache.size > 0 ? totalHits / cache.size : 0,
      };
    },

    // Preload cache with data
    preload: (entries) => {
      set((state) => {
        entries.forEach(({ key, data, ttl }) => {
          const expiresAt = Date.now() + (ttl || state.defaultTTL);
          state.cache.set(key, {
            data,
            timestamp: Date.now(),
            expiresAt,
            hits: 0,
          });
        });
      });
    },

    // Cache keys for different data types
    keys: {
      users: (filters = {}) => {
        const filterStr = Object.entries(filters)
          .sort()
          .map(([k, v]) => `${k}:${v}`)
          .join('|');
        return `users:${filterStr}`;
      },
      
      userById: (id) => `user:${id}`,
      
      usersByRole: (role) => `users:role:${role}`,
      
      doctors: (filters = {}) => {
        const filterStr = Object.entries(filters)
          .sort()
          .map(([k, v]) => `${k}:${v}`)
          .join('|');
        return `doctors:${filterStr}`;
      },
      
      products: (filters = {}) => {
        const filterStr = Object.entries(filters)
          .sort()
          .map(([k, v]) => `${k}:${v}`)
          .join('|');
        return `products:${filterStr}`;
      },
      
      salesActivity: (userId, dateRange) => 
        `sales:${userId}:${dateRange.start}:${dateRange.end}`,
      
      reports: (type, params = {}) => {
        const paramStr = Object.entries(params)
          .sort()
          .map(([k, v]) => `${k}:${v}`)
          .join('|');
        return `reports:${type}:${paramStr}`;
      }
    }
  }))
);

export { useCacheStore };