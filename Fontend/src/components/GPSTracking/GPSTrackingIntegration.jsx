import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import GPSTracker from '../GPSTracker/GPSTracker';
import { gpsTrackingApi } from '../../api/gpsTrackingApi';
import { FiMapPin, FiActivity, FiUsers } from 'react-icons/fi';

const GPSTrackingIntegration = ({ userId: propUserId, autoStart = false, showControls = true }) => {
  const { userId: paramUserId } = useParams();
  const navigate = useNavigate();
  const userId = propUserId || paramUserId;
  
  const [isTracking, setIsTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationHistory, setLocationHistory] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (userId && autoStart) {
      startTracking();
    }
  }, [userId, autoStart]);

  const startTracking = () => {
    setIsTracking(true);
    toast.success('GPS tracking started');
  };

  const stopTracking = () => {
    setIsTracking(false);
    toast.success('GPS tracking stopped');
  };

  const handleLocationUpdate = (locationData) => {
    setCurrentLocation(locationData);
    setLocationHistory(prev => [...prev, locationData].slice(-100)); // Keep last 100 points
  };

  const viewLiveTracking = () => {
    navigate('/admin-dashboard/live-gps-tracking');
  };

  const viewLocationHistory = () => {
    navigate(`/admin-dashboard/location-history/${userId}`);
  };

  const getCurrentLocation = async () => {
    try {
      const location = await gpsTrackingApi.getCurrentLocation(userId);
      setCurrentLocation(location);
      toast.success('Current location retrieved');
    } catch (error) {
      // Error getting current location
      toast.error('Failed to get current location');
    }
  };

  // Don't render if no userId provided
  if (!userId) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center">
          <FiMapPin className="w-5 h-5 text-yellow-600 mr-2" />
          <div>
            <h3 className="text-sm font-medium text-yellow-800">User ID Required</h3>
            <p className="text-sm text-yellow-700">Please provide a user ID to enable GPS tracking.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* GPS Tracker Component */}
      <GPSTracker
        userId={userId}
        onLocationUpdate={handleLocationUpdate}
        trackingInterval={5000}
        enableHighAccuracy={true}
        enableBackground={autoStart}
      />

      {/* Quick Actions */}
      {showControls && (
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">GPS Tracking Controls</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={viewLiveTracking}
              className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <FiUsers className="w-5 h-5 mr-2" />
              Live Tracking Dashboard
            </button>
            
            <button
              onClick={viewLocationHistory}
              className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
            >
              <FiActivity className="w-5 h-5 mr-2" />
              Location History
            </button>
            
            <button
              onClick={getCurrentLocation}
              className="flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
            >
              <FiMapPin className="w-5 h-5 mr-2" />
              Get Current Location
            </button>
          </div>
        </div>
      )}

      {/* Current Location Display */}
      {currentLocation && (
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Current Location</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Latitude:</span>
              <p className="font-medium">{currentLocation.lat?.toFixed(6)}</p>
            </div>
            <div>
              <span className="text-gray-600">Longitude:</span>
              <p className="font-medium">{currentLocation.lng?.toFixed(6)}</p>
            </div>
            <div>
              <span className="text-gray-600">Speed:</span>
              <p className="font-medium">{currentLocation.speed ? `${(currentLocation.speed * 3.6).toFixed(1)} km/h` : '0 km/h'}</p>
            </div>
            <div>
              <span className="text-gray-600">Accuracy:</span>
              <p className="font-medium">{currentLocation.accuracy ? `±${Math.round(currentLocation.accuracy)}m` : 'N/A'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Location History Summary */}
      {locationHistory.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Location Tracking Summary</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Points Collected:</span>
              <p className="font-medium">{locationHistory.length}</p>
            </div>
            <div>
              <span className="text-gray-600">Tracking Status:</span>
              <p className={`font-medium ${isTracking ? 'text-green-600' : 'text-red-600'}`}>
                {isTracking ? 'Active' : 'Inactive'}
              </p>
            </div>
            <div>
              <span className="text-gray-600">Last Update:</span>
              <p className="font-medium">
                {currentLocation?.timestamp ? new Date(currentLocation.timestamp).toLocaleTimeString() : 'Never'}
              </p>
            </div>
            <div>
              <span className="text-gray-600">Battery Level:</span>
              <p className="font-medium">
                {currentLocation?.batteryLevel ? `${currentLocation.batteryLevel}%` : 'Unknown'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">GPS Tracking Error</h3>
              <div className="mt-2 text-sm text-red-700">
                {error}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GPSTrackingIntegration;