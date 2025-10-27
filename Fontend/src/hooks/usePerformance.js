// src/hooks/usePerformance.js
import { useEffect, useCallback, useRef } from 'react';
import { useUIStore } from '../store/uiStore';

export const usePerformance = (componentName) => {
  const startTime = useRef(Date.now());
  const { recordPageLoad, recordApiCall } = useUIStore();

  useEffect(() => {
    // Record component mount time
    const mountTime = Date.now() - startTime.current;
    recordPageLoad(componentName, mountTime);
    
    return () => {
      // Component unmount cleanup if needed
    };
  }, [componentName, recordPageLoad]);

  const measureApiCall = useCallback(async (apiCall, endpoint) => {
    const start = Date.now();
    
    try {
      const result = await apiCall();
      const duration = Date.now() - start;
      recordApiCall(endpoint, duration);
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      recordApiCall(`${endpoint}:error`, duration);
      throw error;
    }
  }, [recordApiCall]);

  const measureFunction = useCallback((fn, label) => {
    return (...args) => {
      const start = performance.now();
      const result = fn(...args);
      const end = performance.now();
      
      console.log(`${label} took ${end - start} milliseconds`);
      return result;
    };
  }, []);

  return {
    measureApiCall,
    measureFunction,
  };
};

// Hook for lazy loading components
export const useLazyLoad = (importFunction, fallback = null) => {
  const [Component, setComponent] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  useEffect(() => {
    let mounted = true;

    importFunction()
      .then((module) => {
        if (mounted) {
          setComponent(() => module.default || module);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err);
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [importFunction]);

  if (loading) return fallback;
  if (error) throw error;
  
  return Component;
};

// Hook for debouncing values
export const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = React.useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Hook for throttling functions
export const useThrottle = (callback, delay) => {
  const lastRun = useRef(Date.now());

  return useCallback((...args) => {
    if (Date.now() - lastRun.current >= delay) {
      callback(...args);
      lastRun.current = Date.now();
    }
  }, [callback, delay]);
};