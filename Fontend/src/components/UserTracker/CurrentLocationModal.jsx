// src/components/UserTracker/CurrentLocationModal.jsx
import React from 'react';
import { FiMapPin, FiX, FiClock, FiActivity, FiBattery, FiNavigation } from 'react-icons/fi';
import CurrentLocationMap from '../Maps/CurrentLocationMap';

const CurrentLocationModal = ({ user, location, onClose, loading }) => {
  // Format timestamp
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate time ago
  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const locationTime = new Date(timestamp);
    const diffMinutes = Math.floor((now - locationTime) / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
    
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days ago`;
  };

  // Get location status
  const getLocationStatus = (timestamp) => {
    const now = new Date();
    const locationTime = new Date(timestamp);
    const diffMinutes = (now - locationTime) / (1000 * 60);
    
    if (diffMinutes <= 5) return { status: 'online', color: 'green', text: 'Online' };
    if (diffMinutes <= 30) return { status: 'recent', color: 'yellow', text: 'Recently Active' };
    return { status: 'offline', color: 'gray', text: 'Offline' };
  };

  const locationStatus = location ? getLocationStatus(location.timestamp) : null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-blue-700">
          <div className="text-white">
            <h2 className="text-xl font-semibold flex items-center">
              <FiMapPin className="w-5 h-5 mr-2" />
              Current Location
            </h2>
            <p className="text-blue-100 mt-1">
              {user?.name} ({user?.employeeCode})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-blue-100 hover:text-white hover:bg-blue-600 rounded-lg transition-colors"
          >
            <FiX className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
                <span className="text-gray-600">Loading current location...</span>
              </div>
            </div>
          ) : !location ? (
            <div className="text-center py-12">
              <FiMapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Location Data</h3>
              <p className="text-gray-600">No current location available for this user.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Status Card */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full bg-${locationStatus.color}-500 ${
                      locationStatus.status === 'online' ? 'animate-pulse' : ''
                    }`}></div>
                    <span className="font-medium text-gray-900">{locationStatus.text}</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {getTimeAgo(location.timestamp)}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <FiClock className="w-4 h-4 text-blue-500" />
                    <div>
                      <div className="font-medium">Last Updated</div>
                      <div className="text-gray-600">{formatTime(location.timestamp)}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <FiNavigation className="w-4 h-4 text-green-500" />
                    <div>
                      <div className="font-medium">Coordinates</div>
                      <div className="text-gray-600 text-xs">
                        {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Map */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900">Location on Map</h4>
                <div className="rounded-lg overflow-hidden shadow-lg">
                  <CurrentLocationMap
                    location={location}
                    user={user}
                    height="300px"
                    zoom={16}
                  />
                </div>
              </div>

              {/* Additional Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {location.accuracy && (
                  <div className="bg-blue-50 rounded-lg p-3 text-center">
                    <FiActivity className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                    <div className="text-lg font-semibold text-blue-600">
                      {location.accuracy}m
                    </div>
                    <div className="text-xs text-blue-700">GPS Accuracy</div>
                  </div>
                )}
                
                {location.batteryLevel && (
                  <div className="bg-green-50 rounded-lg p-3 text-center">
                    <FiBattery className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <div className="text-lg font-semibold text-green-600">
                      {location.batteryLevel}%
                    </div>
                    <div className="text-xs text-green-700">Battery Level</div>
                  </div>
                )}
                
                <div className="bg-purple-50 rounded-lg p-3 text-center">
                  <FiMapPin className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                  <div className="text-lg font-semibold text-purple-600">
                    {location.altitude ? `${Math.round(location.altitude)}m` : 'N/A'}
                  </div>
                  <div className="text-xs text-purple-700">Altitude</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => {
                    const url = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
                    window.open(url, '_blank');
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                  <FiNavigation className="w-4 h-4" />
                  <span>Open in Google Maps</span>
                </button>
                
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CurrentLocationModal;