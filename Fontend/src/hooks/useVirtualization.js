// src/hooks/useVirtualization.js
import { useState, useEffect, useMemo, useCallback } from 'react';
import { SCALE_CONFIG } from '../store/scalableConfig';

// Virtual scrolling for large lists (100K+ items)
export const useVirtualList = (items, itemHeight, containerHeight) => {
  const [scrollTop, setScrollTop] = useState(0);
  
  const visibleRange = useMemo(() => {
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
      startIndex + Math.ceil(containerHeight / itemHeight) + 1,
      items.length
    );
    
    return { startIndex, endIndex };
  }, [scrollTop, itemHeight, containerHeight, items.length]);

  const visibleItems = useMemo(() => {
    return items.slice(visibleRange.startIndex, visibleRange.endIndex).map((item, index) => ({
      ...item,
      index: visibleRange.startIndex + index,
    }));
  }, [items, visibleRange]);

  const totalHeight = items.length * itemHeight;
  const offsetY = visibleRange.startIndex * itemHeight;

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  return {
    visibleItems,
    totalHeight,
    offsetY,
    handleScroll,
  };
};

// Infinite scroll with virtualization
export const useInfiniteVirtualScroll = (
  fetchMore,
  itemHeight,
  containerHeight,
  threshold = 5
) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [scrollTop, setScrollTop] = useState(0);

  const { visibleItems, totalHeight, offsetY, handleScroll } = useVirtualList(
    items,
    itemHeight,
    containerHeight
  );

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    try {
      const newItems = await fetchMore(items.length);
      
      if (newItems.length === 0) {
        setHasMore(false);
      } else {
        setItems(prev => [...prev, ...newItems]);
      }
    } catch (error) {
      console.error('Error loading more items:', error);
    } finally {
      setLoading(false);
    }
  }, [fetchMore, items.length, loading, hasMore]);

  // Check if we need to load more items
  useEffect(() => {
    const visibleEndIndex = Math.floor((scrollTop + containerHeight) / itemHeight);
    const shouldLoadMore = visibleEndIndex >= items.length - threshold;
    
    if (shouldLoadMore && hasMore && !loading) {
      loadMore();
    }
  }, [scrollTop, containerHeight, itemHeight, items.length, threshold, hasMore, loading, loadMore]);

  const handleScrollWithLoadMore = useCallback((e) => {
    handleScroll(e);
    setScrollTop(e.target.scrollTop);
  }, [handleScroll]);

  return {
    items: visibleItems,
    totalHeight,
    offsetY,
    loading,
    hasMore,
    handleScroll: handleScrollWithLoadMore,
    loadMore,
  };
};

// Window virtualization for extremely large datasets
export const useWindowedList = (
  items,
  itemHeight,
  windowSize = SCALE_CONFIG.PAGINATION.VIRTUAL_SCROLL_THRESHOLD
) => {
  const [windowStart, setWindowStart] = useState(0);
  
  const windowEnd = Math.min(windowStart + windowSize, items.length);
  const windowedItems = items.slice(windowStart, windowEnd);
  
  const scrollToIndex = useCallback((index) => {
    const newWindowStart = Math.max(0, index - Math.floor(windowSize / 2));
    setWindowStart(newWindowStart);
  }, [windowSize]);

  const scrollToTop = useCallback(() => {
    setWindowStart(0);
  }, []);

  const scrollToBottom = useCallback(() => {
    setWindowStart(Math.max(0, items.length - windowSize));
  }, [items.length, windowSize]);

  return {
    windowedItems,
    windowStart,
    windowEnd,
    scrollToIndex,
    scrollToTop,
    scrollToBottom,
    totalItems: items.length,
  };
};

// Memory-efficient table virtualization
export const useVirtualTable = (
  data,
  rowHeight,
  containerHeight,
  containerWidth,
  columns
) => {
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  // Calculate visible rows
  const startRowIndex = Math.floor(scrollTop / rowHeight);
  const endRowIndex = Math.min(
    startRowIndex + Math.ceil(containerHeight / rowHeight) + 1,
    data.length
  );

  // Calculate visible columns
  const visibleColumns = useMemo(() => {
    let accumulatedWidth = 0;
    const visible = [];
    
    for (let i = 0; i < columns.length; i++) {
      const column = columns[i];
      const columnStart = accumulatedWidth;
      const columnEnd = accumulatedWidth + column.width;
      
      if (columnEnd > scrollLeft && columnStart < scrollLeft + containerWidth) {
        visible.push({
          ...column,
          index: i,
          left: columnStart - scrollLeft,
        });
      }
      
      accumulatedWidth += column.width;
    }
    
    return visible;
  }, [columns, scrollLeft, containerWidth]);

  const visibleData = useMemo(() => {
    return data.slice(startRowIndex, endRowIndex).map((row, index) => ({
      ...row,
      rowIndex: startRowIndex + index,
    }));
  }, [data, startRowIndex, endRowIndex]);

  const totalHeight = data.length * rowHeight;
  const totalWidth = columns.reduce((sum, col) => sum + col.width, 0);
  const offsetY = startRowIndex * rowHeight;

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
    setScrollLeft(e.target.scrollLeft);
  }, []);

  return {
    visibleData,
    visibleColumns,
    totalHeight,
    totalWidth,
    offsetY,
    handleScroll,
  };
};

// Optimized search with virtualization
export const useVirtualSearch = (
  allItems,
  searchTerm,
  searchFields,
  itemHeight,
  containerHeight
) => {
  const filteredItems = useMemo(() => {
    if (!searchTerm) return allItems;
    
    const term = searchTerm.toLowerCase();
    return allItems.filter(item => {
      return searchFields.some(field => {
        const value = item[field];
        return value && value.toString().toLowerCase().includes(term);
      });
    });
  }, [allItems, searchTerm, searchFields]);

  const virtualList = useVirtualList(filteredItems, itemHeight, containerHeight);

  return {
    ...virtualList,
    totalItems: allItems.length,
    filteredCount: filteredItems.length,
    isFiltered: !!searchTerm,
  };
};