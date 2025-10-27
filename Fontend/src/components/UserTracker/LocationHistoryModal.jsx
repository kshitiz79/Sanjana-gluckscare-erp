// src/components/UserTracker/LocationHistoryModal.jsx
import React, { useState, useMemo } from 'react';
import { FiMapPin, FiClock, FiX, FiActivity, FiBattery, FiNavigation, FiCalendar } from 'react-icons/fi';
import GoogleMapComponent from '../Maps/GoogleMapComponent';

const LocationHistoryModal = ({ user, locationHistory, loading, onClose }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [mapHeight, setMapHeight] = useState('400px');

  // Calculate location statistics
  const locationStats = useMemo(() => {
    if (!locationHistory || locationHistory.length === 0) {
      return {
        totalPoints: 0,
        totalDistance: 0,
        timeSpan: null,
        firstLocation: null,
        lastLocation: null,
        averageAccuracy: 0
      };
    }

    const sortedLocations = [...locationHistory].sort((a, b) => 
      new Date(a.timestamp) - new Date(b.timestamp)
    );

    // Calculate total distance using Haversine formula
    let totalDistance = 0;
    for (let i = 1; i < sortedLocations.length; i++) {
      const prev = sortedLocations[i - 1];
      const curr = sortedLocations[i];
      totalDistance += calculateDistance(
        prev.latitude, prev.longitude,
        curr.latitude, curr.longitude
      );
    }

    // Calculate average accuracy
    const accuracyValues = sortedLocations
      .filter(loc => loc.accuracy)
      .map(loc => loc.accuracy);
    const averageAccuracy = accuracyValues.length > 0 
      ? accuracyValues.reduce((sum, acc) => sum + acc, 0) / accuracyValues.length 
      : 0;

    return {
      totalPoints: locationHistory.length,
      totalDistance: totalDistance,
      timeSpan: {
        start: sortedLocations[0].timestamp,
        end: sortedLocations[sortedLocations.length - 1].timestamp
      },
      firstLocation: sortedLocations[0],
      lastLocation: sortedLocations[sortedLocations.length - 1],
      averageAccuracy: averageAccuracy
    };
  }, [locationHistory]);

  // Calculate distance between two points using Haversine formula
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c * 1000; // Distance in meters
  };

  // Format time for display
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // Format distance
  const formatDistance = (meters) => {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(2)}km`;
  };

  // Calculate time difference
  const getTimeDifference = (start, end) => {
    const diff = new Date(end) - new Date(start);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  // Handle map marker click
  const handleMarkerClick = (location, index) => {
    // Scroll to the corresponding location in the timeline
    const element = document.getElementById(`location-${index}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Highlight the location temporarily
      element.classList.add('bg-blue-100');
      setTimeout(() => {
        element.classList.remove('bg-blue-100');
      }, 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-7xl w-full max-h-[95vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-blue-700">
          <div className="text-white">
            <h2 className="text-xl font-semibold">Location History & Map</h2>
            <p className="text-blue-100 mt-1">
              {user?.name} ({user?.employeeCode}) - {new Date(selectedDate).toLocaleDateString()}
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
        <div className="flex flex-col lg:flex-row h-[calc(95vh-120px)]">
          {/* Map Section */}
          <div className="flex-1 p-6 border-r border-gray-200">
            <div className="h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <FiMapPin className="w-5 h-5 mr-2 text-blue-600" />
                  Interactive Map
                </h3>
                
                {/* Date Picker */}
                <div className="flex items-center space-x-2">
                  <FiCalendar className="w-4 h-4 text-gray-500" />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {loading ? (
                <div className="flex-1 flex items-center justify-center bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
                    <span className="text-gray-600">Loading location data...</span>
                  </div>
                </div>
              ) : locationHistory.length === 0 ? (
                <div className="flex-1 flex items-center justify-center bg-gray-50 rounded-lg">
                  <div className="text-center text-gray-500">
                    <FiMapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <h4 className="text-lg font-medium text-gray-900 mb-2">No Location Data</h4>
                    <p>No location history found for the selected date.</p>
                  </div>
                </div>
              ) : (
                <div className="flex-1">
                  <GoogleMapComponent
                    locations={locationHistory}
                    showPath={true}
                    showMarkers={true}
                    height="100%"
                    onMarkerClick={handleMarkerClick}
                    className="rounded-lg overflow-hidden shadow-lg"
                  />
                </div>
              )}

              {/* Location Summary Stats */}
              {locationHistory.length > 0 && (
                <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-blue-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-blue-600">{locationStats.totalPoints}</div>
                    <div className="text-xs text-blue-700">Total Points</div>
                  </div>
                  
                  <div className="bg-green-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {formatDistance(locationStats.totalDistance)}
                    </div>
                    <div className="text-xs text-green-700">Distance</div>
                  </div>
                  
                  <div className="bg-purple-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {locationStats.timeSpan ? getTimeDifference(locationStats.timeSpan.start, locationStats.timeSpan.end) : '0m'}
                    </div>
                    <div className="text-xs text-purple-700">Duration</div>
                  </div>
                  
                  <div className="bg-orange-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {Math.round(locationStats.averageAccuracy)}m
                    </div>
                    <div className="text-xs text-orange-700">Avg Accuracy</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Timeline Section */}
          <div className="w-full lg:w-96 p-6 bg-gray-50">
            <div className="h-full flex flex-col">
              <h3 className="text-lg font-medium text-gray-900 flex items-center mb-4">
                <FiClock className="w-5 h-5 mr-2 text-green-600" />
                Location Timeline
              </h3>

              {loading ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto mb-2"></div>
                    <span className="text-sm text-gray-600">Loading timeline...</span>
                  </div>
                </div>
              ) : locationHistory.length === 0 ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <FiClock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No timeline data available</p>
                  </div>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                  {locationHistory
                    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                    .map((location, index) => {
                      const reverseIndex = locationHistory.length - 1 - index;
                      const isFirst = reverseIndex === 0;
                      const isLast = reverseIndex === locationHistory.length - 1;
                      
                      return (
                        <div 
                          key={location._id || index} 
                          id={`location-${reverseIndex}`}
                          className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                          onClick={() => handleMarkerClick(location, reverseIndex)}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <div className={`w-3 h-3 rounded-full ${
                                isFirst ? 'bg-green-500' : 
                                isLast ? 'bg-red-500' : 'bg-blue-500'
                              }`}></div>
                              <span className="text-sm font-medium text-gray-900">
                                {formatTime(location.timestamp)}
                              </span>
                            </div>
                            <span className="text-xs text-gray-400">
                              #{reverseIndex + 1}
                            </span>
                          </div>
                          
                          <div className="text-xs text-gray-600 space-y-1 ml-5">
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="font-medium">Lat:</span> {location.latitude?.toFixed(6)}
                              </div>
                              <div>
                                <span className="font-medium">Lng:</span> {location.longitude?.toFixed(6)}
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between pt-2">
                              {location.accuracy && (
                                <div className="flex items-center space-x-1 text-xs">
                                  <FiActivity className="w-3 h-3 text-blue-500" />
                                  <span>{location.accuracy}m</span>
                                </div>
                              )}
                              
                              {location.batteryLevel && (
                                <div className="flex items-center space-x-1 text-xs">
                                  <FiBattery className="w-3 h-3 text-green-500" />
                                  <span>{location.batteryLevel}%</span>
                                </div>
                              )}
                            </div>
                            
                            {(isFirst || isLast) && (
                              <div className="mt-2 px-2 py-1 bg-gray-100 rounded text-xs font-medium">
                                {isFirst ? '🟢 Journey Start' : '🔴 Journey End'}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationHistoryModal;