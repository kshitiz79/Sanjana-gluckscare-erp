// src/components/Maps/MapFallback.jsx
import React from 'react';
import { FiMapPin, FiAlertCircle, FiExternalLink } from 'react-icons/fi';

const MapFallback = ({ location, user, error = null }) => {
  const openInGoogleMaps = () => {
    if (location) {
      const url = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
      window.open(url, '_blank');
    }
  };

  return (
    <div className="bg-gray-100 rounded-lg p-8 text-center">
      <div className="max-w-md mx-auto">
        {error ? (
          <>
            <FiAlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Map Loading Error</h3>
            <p className="text-gray-600 mb-4">
              Unable to load the interactive map. This might be due to network issues or API limitations.
            </p>
          </>
        ) : (
          <>
            <FiMapPin className="w-12 h-12 text-blue-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Location Information</h3>
            <p className="text-gray-600 mb-4">
              Interactive map is loading. You can view the location details below.
            </p>
          </>
        )}

        {location && (
          <div className="bg-white rounded-lg p-4 mb-4 text-left">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">User:</span>
                <span className="text-gray-900">{user?.name || 'Unknown'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Latitude:</span>
                <span className="text-gray-900 font-mono text-sm">{location.latitude.toFixed(6)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Longitude:</span>
                <span className="text-gray-900 font-mono text-sm">{location.longitude.toFixed(6)}</span>
              </div>
              {location.accuracy && (
                <div className="flex justify-between">
                  <span className="font-medium text-gray-700">Accuracy:</span>
                  <span className="text-gray-900">{location.accuracy}m</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Timestamp:</span>
                <span className="text-gray-900 text-sm">
                  {new Date(location.timestamp).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}

        {location && (
          <button
            onClick={openInGoogleMaps}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FiExternalLink className="w-4 h-4 mr-2" />
            Open in Google Maps
          </button>
        )}

        {error && (
          <div className="mt-4 text-sm text-gray-500">
            <p>Error details: {error.message || 'Unknown error occurred'}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapFallback;