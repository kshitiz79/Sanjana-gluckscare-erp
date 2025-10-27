// src/components/Maps/PolylineTest.jsx
import React from 'react';
import { GoogleMap, Polyline } from '@react-google-maps/api';
import { useGoogleMaps } from '../../context/GoogleMapsContext';
import { createPolylineOptions, createBackgroundPolylineOptions } from '../../utils/locationUtils';

const PolylineTest = () => {
  const { isLoaded, loadError } = useGoogleMaps();

  // Test coordinates - a simple path
  const testPath = [
    { lat: 28.6139, lng: 77.2090 },
    { lat: 28.6149, lng: 77.2100 },
    { lat: 28.6159, lng: 77.2110 },
    { lat: 28.6169, lng: 77.2120 }
  ];

  const mapOptions = {
    disableDefaultUI: false,
    zoomControl: true,
    streetViewControl: false,
    mapTypeControl: true,
    fullscreenControl: true
  };

  const backgroundOptions = createBackgroundPolylineOptions(10);
  const polylineOptions = createPolylineOptions('#FF0000', 8);

  if (!isLoaded) {
    return <div>Loading Google Maps...</div>;
  }

  if (loadError) {
    return <div>Error loading Google Maps</div>;
  }

  return (
    <div style={{ height: '400px', width: '100%' }}>
      <GoogleMap
        mapContainerStyle={{ width: '100%', height: '100%' }}
        center={testPath[0]}
        zoom={15}
        options={mapOptions}
        onLoad={() => console.log('PolylineTest map loaded')}
      >
        {/* Background polyline for better visibility */}
        <Polyline
          path={testPath}
          options={backgroundOptions}
          onLoad={() => console.log('PolylineTest background polyline loaded')}
        />
        {/* Main polyline */}
        <Polyline
          path={testPath}
          options={polylineOptions}
          onLoad={() => console.log('PolylineTest main polyline loaded')}
        />
      </GoogleMap>
    </div>
  );
};

export default PolylineTest;