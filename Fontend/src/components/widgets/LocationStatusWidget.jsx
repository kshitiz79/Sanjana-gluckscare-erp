// src/components/LocationStatusWidget.jsx
import React, { useState, useEffect } from 'react';
import { FiMapPin, FiUsers, FiClock, FiNavigation, FiWifi, FiWifiOff } from 'react-icons/fi';
import api from '../../services/api';

const LocationStatusWidget = () => {
  const [locationStats, setLocationStats] = useState({
    totalUsers: 0,
    onlineUsers: 0,
    usersWithLocation: 0,
    lastUpdate: null
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLocationStats();
    
    // Auto-refresh every minute
    const interval = setInterval(fetchLocationStats, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchLocationStats = async () => {
    try {
      // Fetch all users with their location data
      const response = await api.getUsers();
      const users = response.data || [];
      
      // Calculate statistics
      const totalUsers = users.length;
      const onlineUsers = users.filter(user => user.is_online).length;
      const usersWithLocation = users.filter(user => user.last_location).length;
      
      const stats = {
        totalUsers,
        onlineUsers,
        usersWithLocation,
        lastUpdate: new Date()
      };
      
      setLocationStats(stats);
      
      // Get 5 most recent active users with locations
      const activeUsers = users
        .filter(user => user.last_location)
        .sort((a, b) => new Date(b.last_location.timestamp) - new Date(a.last_location.timestamp))
        .slice(0, 3);
      
      setRecentUsers(activeUsers);
    } catch (error) {
      console.error('Error fetching location stats:', error);
      setLocationStats({
        totalUsers: 0,
        onlineUsers: 0,
        usersWithLocation: 0,
        lastUpdate: new Date()
      });
      setRecentUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (isOnline) => {
    return isOnline ? 'text-green-600' : 'text-gray-500';
  };

  const getStatusDot = (isOnline) => {
    return isOnline ? 'bg-green-500' : 'bg-gray-400';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <FiMapPin className="mr-2 text-blue-600" />
          Location Status
        </h3>
        <div className="text-xs text-gray-500">
          Updated: {locationStats.lastUpdate?.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {locationStats.totalUsers}
          </div>
          <div className="text-sm text-gray-600">Total Users</div>
        </div>
        
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">
            {locationStats.onlineUsers}
          </div>
          <div className="text-sm text-gray-600">Online Now</div>
        </div>
        
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600">
            {locationStats.usersWithLocation}
          </div>
          <div className="text-sm text-gray-600">With Location</div>
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
          <FiUsers className="mr-1 w-4 h-4" />
          Recent Activity
        </h4>
        
        <div className="space-y-3">
          {recentUsers.length > 0 ? (
            recentUsers.map((user) => (
              <div key={user.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${getStatusDot(user.is_online)}`}></div>
                  <div className="text-sm font-medium text-gray-900">
                    {user.name || 'Unknown User'}
                  </div>
                </div>
                
                <div className="text-right">
                  <div className={`text-xs font-medium flex items-center ${getStatusColor(user.is_online)}`}>
                    {user.is_online ? (
                      <>
                        <FiWifi className="w-3 h-3 mr-1" />
                        Online
                      </>
                    ) : (
                      <>
                        <FiWifiOff className="w-3 h-3 mr-1" />
                        Offline
                      </>
                    )}
                  </div>
                  <div className="text-xs text-gray-400 flex items-center">
                    <FiClock className="w-3 h-3 mr-1" />
                    {user.last_location?.timestamp ? 
                      new Date(user.last_location.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      }) : 'N/A'}
                  </div>
                </div>
              </div>
            ))
          ) : (
            // Fallback to show Unknown User when no recent users found
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-2 h-2 rounded-full ${getStatusDot(false)}`}></div>
                <div className="text-sm font-medium text-gray-900">
                  Unknown User
                </div>
              </div>
              
              <div className="text-right">
                <div className={`text-xs font-medium flex items-center ${getStatusColor(false)}`}>
                  <FiWifiOff className="w-3 h-3 mr-1" />
                  Offline
                </div>
                <div className="text-xs text-gray-400 flex items-center">
                  <FiClock className="w-3 h-3 mr-1" />
                  19:40
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex justify-between items-center">
          <button
            onClick={fetchLocationStats}
            className="text-sm text-blue-600 hover:text-blue-800 flex items-center px-3 py-1 hover:bg-blue-50 rounded transition-colors"
          >
            <FiNavigation className="w-4 h-4 mr-1" />
            Refresh
          </button>
          
          <a
            href="/admin-dashboard/live-gps-tracking"
            className="text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1 rounded transition-colors"
          >
            View All →
          </a>
        </div>
      </div>
    </div>
  );
};

export default LocationStatusWidget;