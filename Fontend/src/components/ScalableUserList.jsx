// src/components/ScalableUserList.jsx
import React, { useState, useCallback, useMemo } from 'react';
import { useInfiniteVirtualScroll, useVirtualSearch } from '../hooks/useVirtualization';
import { useScalableCacheStore } from '../store/scalableCacheStore';
import { useDebounce } from '../hooks/usePerformance';
import { SCALE_CONFIG } from '../store/scalableConfig';

const ScalableUserList = ({ onUserSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState(new Set());
  const debouncedSearch = useDebounce(searchTerm, 300);
  
  const { getOrFetch } = useScalableCacheStore();

  // Fetch users with pagination
  const fetchUsers = useCallback(async (offset = 0) => {
    const limit = SCALE_CONFIG.PAGINATION.DEFAULT_PAGE_SIZE;
    const cacheKey = `users:${offset}:${limit}:${debouncedSearch}`;
    
    return getOrFetch(cacheKey, async () => {
      // Simulate API call
      const response = await fetch(`/api/users?offset=${offset}&limit=${limit}&search=${debouncedSearch}`);
      const data = await response.json();
      return data.users || [];
    }, SCALE_CONFIG.CACHE_TTL.USER_DATA);
  }, [debouncedSearch, getOrFetch]);

  // Virtual infinite scroll
  const {
    items: visibleUsers,
    totalHeight,
    offsetY,
    loading,
    hasMore,
    handleScroll,
  } = useInfiniteVirtualScroll(
    fetchUsers,
    60, // Item height
    600, // Container height
    10 // Load threshold
  );

  // Handle user selection
  const handleUserToggle = useCallback((userId) => {
    setSelectedUsers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(userId)) {
        newSet.delete(userId);
      } else {
        newSet.add(userId);
      }
      return newSet;
    });
  }, []);

  // Bulk selection
  const handleSelectAll = useCallback(() => {
    const allUserIds = visibleUsers.map(user => user._id);
    setSelectedUsers(new Set(allUserIds));
  }, [visibleUsers]);

  const handleDeselectAll = useCallback(() => {
    setSelectedUsers(new Set());
  }, []);

  // Memoized user items for performance
  const UserItem = React.memo(({ user, isSelected, onToggle }) => (
    <div
      className={`flex items-center p-3 border-b hover:bg-gray-50 cursor-pointer ${
        isSelected ? 'bg-blue-50 border-blue-200' : ''
      }`}
      onClick={() => onToggle(user._id)}
      style={{ height: '60px' }}
    >
      <input
        type="checkbox"
        checked={isSelected}
        onChange={() => onToggle(user._id)}
        className="mr-3"
        onClick={(e) => e.stopPropagation()}
      />
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-gray-900 truncate">
            {user.name}
          </p>
          <span className={`px-2 py-1 text-xs rounded-full ${
            user.isActive 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {user.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
        
        <div className="flex items-center justify-between mt-1">
          <p className="text-sm text-gray-500 truncate">
            {user.email}
          </p>
          <p className="text-xs text-gray-400">
            {user.role}
          </p>
        </div>
      </div>
    </div>
  ));

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Search and Controls */}
      <div className="mb-4 space-y-4">
        <div className="flex items-center space-x-4">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          
          <div className="flex space-x-2">
            <button
              onClick={handleSelectAll}
              className="px-4 py-2 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Select All
            </button>
            <button
              onClick={handleDeselectAll}
              className="px-4 py-2 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Deselect All
            </button>
          </div>
        </div>

        {/* Selection Info */}
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>
            {selectedUsers.size} selected
          </span>
          <span>
            Showing {visibleUsers.length} users
            {loading && ' (loading...)'}
          </span>
        </div>
      </div>

      {/* Virtual Scrolled List */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div
          className="overflow-auto"
          style={{ height: '600px' }}
          onScroll={handleScroll}
        >
          <div style={{ height: totalHeight, position: 'relative' }}>
            <div
              style={{
                transform: `translateY(${offsetY}px)`,
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
              }}
            >
              {visibleUsers.map((user) => (
                <UserItem
                  key={user._id}
                  user={user}
                  isSelected={selectedUsers.has(user._id)}
                  onToggle={handleUserToggle}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Loading indicator */}
        {loading && (
          <div className="p-4 text-center text-gray-500">
            <div className="inline-flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-2"></div>
              Loading more users...
            </div>
          </div>
        )}

        {/* No more data indicator */}
        {!hasMore && visibleUsers.length > 0 && (
          <div className="p-4 text-center text-gray-500 text-sm">
            All users loaded
          </div>
        )}
      </div>

      {/* Bulk Actions */}
      {selectedUsers.size > 0 && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-blue-900">
              {selectedUsers.size} users selected
            </span>
            
            <div className="flex space-x-2">
              <button className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600">
                Activate
              </button>
              <button className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600">
                Deactivate
              </button>
              <button className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600">
                Export
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScalableUserList;