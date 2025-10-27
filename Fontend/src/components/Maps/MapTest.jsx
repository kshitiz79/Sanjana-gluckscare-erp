// src/components/Maps/MapTest.jsx
// Simple test component to verify Google Maps integration

import React from 'react';
import { GoogleMap } from '@react-google-maps/api';
import { MAP_CONTAINER_STYLE, DEFAULT_CENTER } from '../../config/maps';
import { useGoogleMaps } from '../../context/GoogleMapsContext';

const MapTest = () => {
  const { isLoaded, loadError } = useGoogleMaps();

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
        zoom={10}
      />
    </div>
  );
};

export default MapTest;