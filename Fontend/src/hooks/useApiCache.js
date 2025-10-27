// src/hooks/useApiCache.js
import { useState, useEffect, useCallback } from 'react';
import { useCacheStore } from '../store/cacheStore';
import { useUIStore } from '../store/uiStore';

export const useApiCache = (key, fetchFunction, options = {}) => {
  const {
    ttl = 5 * 60 * 1000, // 5 minutes default
    enabled = true,
    refetchOnMount = false,
    refetchOnWindowFocus = false,
    onSuccess,
    onError,
  } = options;

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetch, setLastFetch] = useState(null);

  const { get, set, has, getOrFetch } = useCacheStore();
  const { setLoading: setGlobalLoading } = useUIStore();

  const fetchData = useCallback(async (force = false) => {
    if (!enabled) return;

    setIsLoading(true);
    setError(null);
    setGlobalLoading(key, true);

    try {
      let result;

      if (force || !has(key)) {
        // Fetch fresh data
        result = await fetchFunction();
        set(key, result, ttl);
      } else {
        // Get from cache
        result = get(key);
      }

      setData(result);
      setLastFetch(Date.now());
      
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      setError(err);
      
      if (onError) {
        onError(err);
      }
    } finally {
      setIsLoading(false);
      setGlobalLoading(key, false);
    }
  }, [key, fetchFunction, enabled, ttl, has, get, set, setGlobalLoading, onSuccess, onError]);

  const refetch = useCallback(() => {
    return fetchData(true);
  }, [fetchData]);

  const invalidate = useCallback(() => {
    useCacheStore.getState().delete(key);
  }, [key]);

  // Initial fetch
  useEffect(() => {
    if (enabled && (refetchOnMount || !data)) {
      fetchData();
    }
  }, [enabled, refetchOnMount, fetchData]);

  // Refetch on window focus
  useEffect(() => {
    if (!refetchOnWindowFocus) return;

    const handleFocus = () => {
      if (enabled && data) {
        fetchData();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [refetchOnWindowFocus, enabled, data, fetchData]);

  return {
    data,
    isLoading,
    error,
    lastFetch,
    refetch,
    invalidate,
    isCached: has(key),
  };
};

// Hook for paginated API calls
export const usePaginatedApiCache = (baseKey, fetchFunction, options = {}) => {
  const {
    initialPage = 1,
    pageSize = 20,
    ...cacheOptions
  } = options;

  const [page, setPage] = useState(initialPage);
  const [allData, setAllData] = useState([]);
  const [pagination, setPagination] = useState({
    page: initialPage,
    pageSize,
    total: 0,
    totalPages: 0,
  });

  const key = `${baseKey}:page:${page}:size:${pageSize}`;

  const paginatedFetchFunction = useCallback(() => {
    return fetchFunction({ page, pageSize });
  }, [fetchFunction, page, pageSize]);

  const { data, isLoading, error, refetch } = useApiCache(
    key,
    paginatedFetchFunction,
    cacheOptions
  );

  useEffect(() => {
    if (data) {
      if (page === 1) {
        setAllData(data.items || data.data || []);
      } else {
        setAllData(prev => [...prev, ...(data.items || data.data || [])]);
      }

      setPagination({
        page: data.page || page,
        pageSize: data.pageSize || pageSize,
        total: data.total || 0,
        totalPages: data.totalPages || Math.ceil((data.total || 0) / pageSize),
      });
    }
  }, [data, page, pageSize]);

  const loadMore = useCallback(() => {
    if (pagination.page < pagination.totalPages) {
      setPage(prev => prev + 1);
    }
  }, [pagination.page, pagination.totalPages]);

  const reset = useCallback(() => {
    setPage(initialPage);
    setAllData([]);
    setPagination({
      page: initialPage,
      pageSize,
      total: 0,
      totalPages: 0,
    });
  }, [initialPage, pageSize]);

  return {
    data: allData,
    pagination,
    isLoading,
    error,
    loadMore,
    reset,
    refetch,
    hasMore: pagination.page < pagination.totalPages,
  };
};

// Hook for infinite scroll
export const useInfiniteApiCache = (baseKey, fetchFunction, options = {}) => {
  const {
    getNextPageParam = (lastPage) => lastPage.nextPage,
    ...paginatedOptions
  } = options;

  const result = usePaginatedApiCache(baseKey, fetchFunction, paginatedOptions);

  const fetchNextPage = useCallback(() => {
    if (result.hasMore && !result.isLoading) {
      result.loadMore();
    }
  }, [result]);

  return {
    ...result,
    fetchNextPage,
    isFetchingNextPage: result.isLoading && result.pagination.page > 1,
  };
};