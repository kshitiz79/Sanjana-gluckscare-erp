// src/store/scalableCacheStore.js
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { SCALE_CONFIG } from './scalableConfig';

// LRU Cache implementation for memory efficiency
class LRUCache {
  constructor(maxSize = SCALE_CONFIG.MAX_CACHE_SIZE) {
    this.maxSize = maxSize;
    this.cache = new Map();
    this.accessOrder = new Map();
    this.accessCounter = 0;
  }

  get(key) {
    if (!this.cache.has(key)) return null;
    
    const entry = this.cache.get(key);
    
    // Check expiration
    if (Date.now() > entry.expiresAt) {
      this.delete(key);
      return null;
    }
    
    // Update access order
    this.accessOrder.set(key, ++this.accessCounter);
    entry.hits++;
    
    return entry.data;
  }

  set(key, data, ttl = SCALE_CONFIG.CACHE_TTL.API_RESPONSES) {
    // Remove oldest entries if at capacity
    if (this.cache.size >= this.maxSize) {
      this.evictLRU();
    }
    
    const entry = {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + ttl,
      hits: 0,
      size: this.estimateSize(data),
    };
    
    this.cache.set(key, entry);
    this.accessOrder.set(key, ++this.accessCounter);
  }

  delete(key) {
    this.cache.delete(key);
    this.accessOrder.delete(key);
  }

  evictLRU() {
    // Find least recently used entry
    let lruKey = null;
    let lruAccess = Infinity;
    
    for (const [key, access] of this.accessOrder.entries()) {
      if (access < lruAccess) {
        lruAccess = access;
        lruKey = key;
      }
    }
    
    if (lruKey) {
      this.delete(lruKey);
    }
  }

  cleanup() {
    const now = Date.now();
    const keysToDelete = [];
    
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        keysToDelete.push(key);
      }
    }
    
    keysToDelete.forEach(key => this.delete(key));
    
    // Emergency cleanup if still too large
    while (this.cache.size > this.maxSize * 0.8) {
      this.evictLRU();
    }
  }

  estimateSize(data) {
    // Rough size estimation in bytes
    return JSON.stringify(data).length * 2;
  }

  getStats() {
    let totalSize = 0;
    let totalHits = 0;
    let expired = 0;
    const now = Date.now();
    
    for (const entry of this.cache.values()) {
      totalSize += entry.size;
      totalHits += entry.hits;
      if (now > entry.expiresAt) expired++;
    }
    
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      totalSize,
      totalHits,
      expired,
      hitRate: this.cache.size > 0 ? totalHits / this.cache.size : 0,
      memoryUsage: (totalSize / (1024 * 1024)).toFixed(2) + ' MB',
    };
  }
}

const useScalableCacheStore = create(
  immer((set, get) => ({
    // Use LRU cache instead of Map
    cache: new LRUCache(SCALE_CONFIG.MAX_CACHE_SIZE),
    
    // Memory monitoring
    memoryUsage: 0,
    lastCleanup: Date.now(),
    
    set: (key, data, ttl = null) => {
      get().cache.set(key, data, ttl);
      get().updateMemoryUsage();
    },

    get: (key) => {
      return get().cache.get(key);
    },

    has: (key) => {
      return get().cache.get(key) !== null;
    },

    delete: (key) => {
      get().cache.delete(key);
      get().updateMemoryUsage();
    },

    clear: () => {
      set((state) => {
        state.cache = new LRUCache(SCALE_CONFIG.MAX_CACHE_SIZE);
        state.memoryUsage = 0;
      });
    },

    // Optimized getOrFetch for high concurrency
    getOrFetch: async (key, fetchFn, ttl = null) => {
      // Check cache first
      const cached = get().get(key);
      if (cached) return cached;
      
      // Prevent duplicate requests
      const pendingKey = `pending:${key}`;
      if (get().has(pendingKey)) {
        // Wait for pending request
        return new Promise((resolve) => {
          const checkPending = () => {
            const result = get().get(key);
            if (result) {
              resolve(result);
            } else {
              setTimeout(checkPending, 50);
            }
          };
          checkPending();
        });
      }
      
      // Mark as pending
      get().set(pendingKey, true, 5000); // 5 second timeout
      
      try {
        const data = await fetchFn();
        get().delete(pendingKey);
        get().set(key, data, ttl);
        return data;
      } catch (error) {
        get().delete(pendingKey);
        throw error;
      }
    },

    // Pattern-based invalidation with optimization
    invalidatePattern: (pattern) => {
      const regex = new RegExp(pattern);
      const keysToDelete = [];
      
      // Batch delete for better performance
      for (const key of get().cache.cache.keys()) {
        if (regex.test(key)) {
          keysToDelete.push(key);
        }
      }
      
      // Delete in batches to avoid blocking
      const batchSize = 50;
      let index = 0;
      
      const deleteBatch = () => {
        const batch = keysToDelete.slice(index, index + batchSize);
        batch.forEach(key => get().cache.delete(key));
        index += batchSize;
        
        if (index < keysToDelete.length) {
          setTimeout(deleteBatch, 0); // Non-blocking
        } else {
          get().updateMemoryUsage();
        }
      };
      
      deleteBatch();
    },

    // Memory management
    updateMemoryUsage: () => {
      set((state) => {
        const stats = state.cache.getStats();
        state.memoryUsage = parseFloat(stats.memoryUsage);
      });
    },

    // Automatic cleanup
    performCleanup: () => {
      const now = Date.now();
      const { lastCleanup } = get();
      
      // Only cleanup every 30 seconds
      if (now - lastCleanup < SCALE_CONFIG.MEMORY.GC_INTERVAL) {
        return;
      }
      
      set((state) => {
        state.cache.cleanup();
        state.lastCleanup = now;
      });
      
      get().updateMemoryUsage();
    },

    // Emergency cleanup for memory pressure
    emergencyCleanup: () => {
      set((state) => {
        // Clear 50% of cache
        const currentSize = state.cache.cache.size;
        const targetSize = Math.floor(currentSize * 0.5);
        
        while (state.cache.cache.size > targetSize) {
          state.cache.evictLRU();
        }
        
        state.lastCleanup = Date.now();
      });
      
      get().updateMemoryUsage();
    },

    // Statistics for monitoring
    getStats: () => {
      return get().cache.getStats();
    },

    // Preload with memory limits
    preload: (entries) => {
      const maxEntries = Math.min(entries.length, SCALE_CONFIG.MAX_CACHE_SIZE * 0.5);
      const limitedEntries = entries.slice(0, maxEntries);
      
      limitedEntries.forEach(({ key, data, ttl }) => {
        get().set(key, data, ttl);
      });
    },

    // Cache keys optimized for high scale
    keys: {
      // Shorter, more efficient keys
      user: (id) => `u:${id}`,
      users: (filters = {}) => {
        const f = Object.entries(filters)
          .sort()
          .map(([k, v]) => `${k[0]}:${v}`) // Use first letter only
          .join('|');
        return `us:${f}`;
      },
      userRole: (role) => `ur:${role}`,
      api: (endpoint, params = {}) => {
        const p = Object.entries(params)
          .sort()
          .map(([k, v]) => `${k[0]}:${v}`)
          .join('|');
        return `a:${endpoint}:${p}`;
      },
    }
  }))
);

// Auto-cleanup interval
let cleanupInterval;

// Initialize cleanup
const initializeCleanup = () => {
  if (cleanupInterval) clearInterval(cleanupInterval);
  
  cleanupInterval = setInterval(() => {
    const store = useScalableCacheStore.getState();
    store.performCleanup();
    
    // Emergency cleanup if memory usage is high
    if (store.memoryUsage > 100) { // 100MB threshold
      store.emergencyCleanup();
    }
  }, SCALE_CONFIG.MEMORY.GC_INTERVAL);
};

// Memory pressure detection
const monitorMemoryPressure = () => {
  if ('memory' in performance) {
    const checkMemory = () => {
      const memInfo = performance.memory;
      const usageRatio = memInfo.usedJSHeapSize / memInfo.jsHeapSizeLimit;
      
      if (usageRatio > SCALE_CONFIG.MEMORY.EMERGENCY_CLEANUP) {
        useScalableCacheStore.getState().emergencyCleanup();
      }
    };
    
    setInterval(checkMemory, 10000); // Check every 10 seconds
  }
};

// Initialize on import
initializeCleanup();
monitorMemoryPressure();

export { useScalableCacheStore };