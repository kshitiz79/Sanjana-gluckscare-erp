import React from 'react';
import { LoadScript, GoogleMap } from '@react-google-maps/api';

const TestGoogleMaps = () => {
  const mapContainerStyle = {
    width: '100%',
    height: '400px'
  };

  const center = {
    lat: 28.6139,
    lng: 77.2090
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Google Maps Test</h2>
      <LoadScript
        googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ""}
        loadingElement={
          <div className="h-64 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <span className="ml-3">Loading Google Maps...</span>
          </div>
        }
        errorLoadingElement={
          <div className="h-64 flex items-center justify-center bg-red-100 rounded-lg">
            <div className="text-center">
              <div className="text-red-500 font-bold">Error loading Google Maps</div>
              <div className="text-red-400 mt-2">Please check your API key and internet connection</div>
            </div>
          </div>
        }
      >
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={center}
          zoom={10}
        >
          <div className="absolute top-4 left-4 bg-white p-2 rounded shadow">
            <p className="font-semibold">Google Maps is working correctly!</p>
          </div>
        </GoogleMap>
      </LoadScript>
    </div>
  );
};

export default TestGoogleMaps;