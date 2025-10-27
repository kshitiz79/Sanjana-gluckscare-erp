// src/components/UserTracker/LocationsList.jsx
import React from 'react';
import {  FiDownload, FiEye, FiMapPin, FiRotateCcw, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const LocationsList = ({
  selectedUser,
  locationHistory,
  historyLoading,
  selectedLocationIndex,
  setSelectedLocationIndex,
  setMapCenter,
  timePeriod,
  locationAnalytics,
  locationPagination,
  locationPage,
  setLocationPage,
  locationLimit,
  setLocationLimit
}) => {
  const getMarkerColor = (index, total, locationAnalytics) => {
    // Check if this location is part of a stop point
    if (locationAnalytics && locationAnalytics.stopPoints) {
      const currentLocation = locationHistory.locations[index];
      const isStopPoint = locationAnalytics.stopPoints.some(stopPoint => 
        stopPoint.locations.some(loc => 
          Math.abs(new Date(loc.timestamp) - new Date(currentLocation.timestamp)) < 60000 // Within 1 minute
        )
      );
      
      if (isStopPoint) {
        return '#ef4444'; // Red for stop points
      }
    }
    
    // Default coloring logic
    if (index === 0) return '#10b981'; // Green for start
    if (index === total - 1) return '#3b82f6'; // Blue for end (changed from red since red is now for stop points)
    return '#6b7280'; // Gray for intermediate points
  };

  const openInGoogleMaps = (lat, lng) => {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
  };

  const exportLocationData = () => {
    if (!locationHistory.locations || locationHistory.locations.length === 0) {
      return;
    }

    const csvContent = [
      ['Timestamp', 'Latitude', 'Longitude', 'Accuracy', 'Speed', 'Battery Level'].join(','),
      ...locationHistory.locations.map(loc => [
        new Date(loc.timestamp).toISOString(),
        loc.latitude,
        loc.longitude,
        loc.accuracy || 'N/A',
        loc.speed || 'N/A',
        loc.batteryLevel || 'N/A'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedUser.user.name}_location_${timePeriod}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (historyLoading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Loading location history...</p>
      </div>
    );
  }

  if (!locationHistory.locations || locationHistory.locations.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-12 text-center">
        <FiMapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Location Data</h3>
        <p className="text-gray-600">
          No location data found for {selectedUser.user.name} in the selected time period
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900 flex items-center">
            <FiRotateCcw className="mr-2 text-blue-600" />
            Recent Location Points
            {locationPagination && (
              <span className="ml-2 text-sm text-gray-500">
                ({locationPagination.totalRecords} total, showing {locationHistory.locations.length})
              </span>
            )}
          </h3>
          <div className="flex items-center space-x-2">
            {/* Page Size Selector */}
            <select
              value={locationLimit}
              onChange={(e) => setLocationLimit(parseInt(e.target.value))}
              className="text-xs border border-gray-300 rounded px-2 py-1"
            >
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={5}>5</option>
            </select>
            
            <button
              onClick={exportLocationData}
              className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm shadow-sm"
            >
              <FiDownload className="mr-1 w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>
        
        {/* Pagination Controls */}
        {locationPagination && locationPagination.totalPages > 1 && (
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Page {locationPagination.currentPage} of {locationPagination.totalPages}
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setLocationPage(locationPage - 1)}
                disabled={!locationPagination.hasPrev}
                className="flex items-center px-2 py-1 text-sm bg-gray-100 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200"
              >
                <FiChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </button>
              
              {/* Page Numbers */}
              {Array.from({ length: Math.min(5, locationPagination.totalPages) }, (_, i) => {
                const page = Math.max(1, locationPagination.currentPage - 2) + i;
                if (page > locationPagination.totalPages) return null;
                
                return (
                  <button
                    key={page}
                    onClick={() => setLocationPage(page)}
                    className={`px-2 py-1 text-sm rounded ${
                      page === locationPagination.currentPage
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
              
              <button
                onClick={() => setLocationPage(locationPage + 1)}
                disabled={!locationPagination.hasNext}
                className="flex items-center px-2 py-1 text-sm bg-gray-100 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200"
              >
                Next
                <FiChevronRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          </div>
        )}
      </div>
      
      <div className="max-h-96 overflow-y-auto p-4">
        <div className="space-y-2">
          {locationHistory.locations.map((location, index) => (
            <div
              key={location._id}
              className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                selectedLocationIndex === index 
                  ? 'bg-blue-50 border border-blue-200' 
                  : 'bg-gray-50 hover:bg-gray-100'
              }`}
              onClick={() => {
                setSelectedLocationIndex(index);
                setMapCenter({ lat: location.latitude, lng: location.longitude });
              }}
            >
              <div className="flex items-center space-x-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium"
                  style={{ backgroundColor: getMarkerColor(index, locationHistory.locations.length, locationAnalytics) }}
                >
                  {index + 1}
                </div>
                <div>
                  <div className="font-medium text-gray-900">
                    {new Date(location.timestamp).toLocaleTimeString()}
                  </div>
                  <div className="text-sm text-gray-500">
                    {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                  </div>
                  {/* Show if this is a stop point */}
                  {locationAnalytics && locationAnalytics.stopPoints && (
                    locationAnalytics.stopPoints.some(stopPoint => 
                      stopPoint.locations.some(loc => 
                        Math.abs(new Date(loc.timestamp) - new Date(location.timestamp)) < 60000
                      )
                    ) && (
                      <div className="text-xs text-red-600 font-medium">
                        🛑 Stop Point (60m radius)
                      </div>
                    )
                  )}
                  {location.accuracy && (
                    <div className="text-xs text-gray-400">
                      Accuracy: ±{Math.round(location.accuracy)}m
                    </div>
                  )}
                </div>
              </div>
              
        {/* Stop Points Summary */}
        {locationAnalytics && locationAnalytics.stopPoints && locationAnalytics.stopPoints.length > 0 && (
          <div className="mt-3 p-3 bg-red-50 rounded-lg border border-red-200">
            <h4 className="text-sm font-medium text-red-800 mb-2">🛑 Detected Stop Points (60m radius, 10+ min)</h4>
            <div className="space-y-1">
              {locationAnalytics.stopPoints.map((stopPoint, idx) => (
                <div key={stopPoint.id} className="text-xs text-red-700">
                  <span className="font-medium">Stop {idx + 1}:</span> {stopPoint.duration} minutes 
                  <span className="text-red-600">({stopPoint.locationCount} points, radius: {stopPoint.radius}m)</span>
                  {stopPoint.isActive && <span className="ml-1 text-red-800 font-bold">🔴 ACTIVE</span>}
                </div>
              ))}
            </div>
          </div>
        )}
              <div className="flex items-center space-x-2">
                {location.batteryLevel && (
                  <span className="text-xs bg-gray-200 px-2 py-1 rounded">
                    🔋 {location.batteryLevel}%
                  </span>
                )}
                {location.accuracy && (
                  <span className="text-xs bg-gray-200 px-2 py-1 rounded">
                    ±{Math.round(location.accuracy)}m
                  </span>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openInGoogleMaps(location.latitude, location.longitude);
                  }}
                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                  title="Open in Google Maps"
                >
                  <FiEye className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LocationsList;