// src/components/Maps/RouteTest.jsx
// Test component to verify polyline functionality

import React from 'react';
import { GoogleMap, Polyline } from '@react-google-maps/api';
import { MAP_CONTAINER_STYLE, DEFAULT_CENTER } from '../../config/maps';
import { useGoogleMaps } from '../../context/GoogleMapsContext';

const RouteTest = () => {
  const { isLoaded, loadError } = useGoogleMaps();

  // Test route data
  const testPath = [
    { lat: 28.6139, lng: 77.2090 }, // New Delhi
    { lat: 28.6200, lng: 77.2100 },
    { lat: 28.6250, lng: 77.2150 },
    { lat: 28.6300, lng: 77.2200 }
  ];

  const polylineOptions = {
    strokeColor: '#FF0000',
    strokeOpacity: 1.0,
    strokeWeight: 5,
    geodesic: true
  };

  if (!isLoaded) {
    return (
      <div style={{ height: '400px', width: '100%' }} className="flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-sm text-gray-600">Loading Google Maps...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div style={{ height: '400px', width: '100%' }} className="flex items-center justify-center bg-red-50 border border-red-200">
        <div className="text-center text-red-600">
          <p className="text-sm">Failed to load Google Maps</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ height: '400px', width: '100%' }}>
      <GoogleMap
        mapContainerStyle={MAP_CONTAINER_STYLE}
        center={DEFAULT_CENTER}
        zoom={12}
      >
        <Polyline
          path={testPath}
          options={polylineOptions}
          onLoad={() => console.log('Test polyline loaded successfully')}
        />
      </GoogleMap>
    </div>
  );
};

export default RouteTest;