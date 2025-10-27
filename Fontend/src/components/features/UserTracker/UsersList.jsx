// src/components/UserTracker/UsersList.jsx
import React from 'react';
import { FiUsers, FiClock, FiMap } from 'react-icons/fi';

const UsersList = ({
  filteredUsers,
  selectedUser,
  onUserSelect,
  searchTerm,
  setSearchTerm,
  filters,
  setFilters
}) => {
  const getStatusBadge = (isOnline, hasLocation) => {
    if (isOnline) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <div className="w-2 h-2 bg-green-400 rounded-full mr-1 animate-pulse"></div>
          Online
        </span>
      );
    } else if (hasLocation) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          <div className="w-2 h-2 bg-yellow-400 rounded-full mr-1"></div>
          Offline
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          <div className="w-2 h-2 bg-gray-400 rounded-full mr-1"></div>
          No Data
        </span>
      );
    }
  };

  const openInGoogleMaps = (lat, lng) => {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
  };

  return (
    <div className="bg-white rounded-xl shadow-lg">
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-cyan-50">
        <h3 className="font-semibold text-gray-900 flex items-center">
          <FiUsers className="mr-2 text-blue-600" />
          Users ({filteredUsers.length})
        </h3>
      </div>
      
      {/* Search and Filters */}
      <div className="p-4 border-b">
        <div className="relative mb-3">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
          <FiUsers className="absolute left-2.5 top-2.5 w-4 h-4 text-gray-400" />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-2.5 w-4 h-4 text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          )}
        </div>
        
        <div className="space-y-2">
          <label className="flex items-center text-sm">
            <input
              type="checkbox"
              checked={filters.onlineOnly}
              onChange={(e) => setFilters({ ...filters, onlineOnly: e.target.checked })}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-2"
            />
            Online only
          </label>
          <label className="flex items-center text-sm">
            <input
              type="checkbox"
              checked={filters.hasLocation}
              onChange={(e) => setFilters({ ...filters, hasLocation: e.target.checked })}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-2"
            />
            Has location data
          </label>
        </div>
      </div>
      
      {/* Users List */}
      <div className="max-h-96 overflow-y-auto">
        {filteredUsers.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <FiUsers className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">
              {searchTerm ? `No users found matching "${searchTerm}"` : 'No users match the current filters'}
            </p>
            {(filters.onlineOnly || filters.hasLocation || searchTerm) && (
              <button
                onClick={() => {
                  setFilters({ onlineOnly: false, hasLocation: false });
                  setSearchTerm('');
                }}
                className="mt-2 text-xs text-blue-600 hover:text-blue-800"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          filteredUsers.map((userWithLocation) => (
            <div
              key={userWithLocation.user._id}
              onClick={() => onUserSelect(userWithLocation)}
              className={`p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-all duration-200 ${
                selectedUser?.user._id === userWithLocation.user._id
                  ? 'bg-blue-50 border-blue-200 shadow-sm'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-medium text-gray-900 text-sm">{userWithLocation.user.name}</h4>
                    {getStatusBadge(userWithLocation.isOnline, !!userWithLocation.currentLocation)}
                  </div>
                  <p className="text-xs text-gray-500">{userWithLocation.user.employeeCode}</p>
                  <p className="text-xs text-gray-400">{userWithLocation.user.role}</p>

                  {userWithLocation.currentLocation && (
                    <div className="mt-2 text-xs text-gray-500">
                      <div className="flex items-center">
                        <FiClock className="w-3 h-3 mr-1" />
                        {new Date(userWithLocation.currentLocation.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  )}
                </div>

                {userWithLocation.currentLocation && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openInGoogleMaps(
                        userWithLocation.currentLocation.latitude,
                        userWithLocation.currentLocation.longitude
                      );
                    }}
                    className="ml-2 p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                    title="Open in Google Maps"
                  >
                    <FiMap className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UsersList;