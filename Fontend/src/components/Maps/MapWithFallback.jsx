import React, { useState, useEffect } from 'react';
import { GoogleMap, Marker } from '@react-google-maps/api';
import { useGoogleMaps } from '../../context/GoogleMapsContext';

const MapWithFallback = ({
  mapContainerStyle,
  center,
  zoom,
  markerPosition,
  onMapClick,
  onMarkerPositionChange,
  onLatitudeChange,
  onLongitudeChange,
  latitude,
  longitude,
  placeholderText = "Click on the map to set location or enter coordinates manually"
}) => {
  const { isLoaded, loadError } = useGoogleMaps();
  const [localLatitude, setLocalLatitude] = useState(latitude || '');
  const [localLongitude, setLocalLongitude] = useState(longitude || '');
  const [mapError, setMapError] = useState(null);

  useEffect(() => {
    setLocalLatitude(latitude || '');
    setLocalLongitude(longitude || '');
  }, [latitude, longitude]);

  const handleManualCoordinateChange = (type, value) => {
    if (type === 'latitude') {
      setLocalLatitude(value);
      onLatitudeChange(value);
      if (value !== '' && localLongitude !== '') {
        const lat = parseFloat(value);
        const lng = parseFloat(localLongitude);
        if (!isNaN(lat) && !isNaN(lng)) {
          onMarkerPositionChange({ lat, lng });
        }
      } else if (value === '') {
        onMarkerPositionChange(null);
      }
    } else {
      setLocalLongitude(value);
      onLongitudeChange(value);
      if (value !== '' && localLatitude !== '') {
        const lat = parseFloat(localLatitude);
        const lng = parseFloat(value);
        if (!isNaN(lat) && !isNaN(lng)) {
          onMarkerPositionChange({ lat, lng });
        }
      } else if (value === '') {
        onMarkerPositionChange(null);
      }
    }
  };

  const handleConfirmCoordinates = () => {
    if (localLatitude && localLongitude) {
      const lat = parseFloat(localLatitude);
      const lng = parseFloat(localLongitude);
      if (!isNaN(lat) && !isNaN(lng)) {
        onLatitudeChange(localLatitude);
        onLongitudeChange(localLongitude);
        onMarkerPositionChange({ lat, lng });
        if (isLoaded && onMapClick) {
          onMapClick({ latLng: { lat: () => lat, lng: () => lng } });
        }
      }
    }
  };

  const renderCoordinateInputs = () => (
    <div className="border border-gray-300 rounded-lg p-4 bg-gray-50 mt-4">
      <div className="mb-4">
        <h3 className="text-lg font-medium text-gray-800 mb-2">📍 Location Information</h3>
        <p className="text-sm text-gray-600 mb-3">{placeholderText}</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
          <input
            type="number"
            step="any"
            value={localLatitude}
            onChange={(e) => handleManualCoordinateChange('latitude', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter latitude"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
          <input
            type="number"
            step="any"
            value={localLongitude}
            onChange={(e) => handleManualCoordinateChange('longitude', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter longitude"
          />
        </div>
      </div>
      
      <button
        type="button"
        onClick={handleConfirmCoordinates}
        disabled={!localLatitude || !localLongitude}
        className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Confirm Coordinates
      </button>
      
      <div className="mt-4 text-sm text-gray-500">
        <p>Tip: You can get coordinates from Google Maps by right-clicking on a location and selecting "What's here?"</p>
      </div>
    </div>
  );

  // If there's a Google Maps loading error, show only the fallback
  if (loadError) {
    return (
      <div className="border border-red-300 rounded-lg p-8 bg-red-50 flex flex-col items-center justify-center" style={mapContainerStyle}>
        <div className="text-red-600 mb-4">
          <p className="font-medium">Google Maps Error</p>
          <p className="text-sm mt-1">{loadError.message}</p>
        </div>
        <p className="text-gray-600 text-center mb-4">
          Map functionality is unavailable. Please use the manual coordinate entry below.
        </p>
        {renderCoordinateInputs()}
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="border border-gray-300 rounded-lg p-8 bg-gray-50 flex flex-col items-center justify-center" style={mapContainerStyle}>
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Loading map...</p>
        <p className="text-gray-500 text-sm mt-1">Manual entry available below</p>
        {renderCoordinateInputs()}
      </div>
    );
  }

  // Handle map rendering errors
  const handleMapLoadError = (error) => {
    console.error('Google Maps rendering error:', error);
    setMapError('Failed to render map. Please check your API key configuration.');
  };

  return (
    <div>
      <div className="rounded-lg overflow-hidden border border-gray-300 shadow-sm">
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={center}
          zoom={zoom}
          onClick={onMapClick}
          onLoadError={handleMapLoadError}
        >
          {markerPosition && <Marker position={markerPosition} />}
        </GoogleMap>
      </div>
      {mapError && (
        <div className="text-red-500 text-sm mt-2 p-2 bg-red-50 rounded">
          {mapError}
        </div>
      )}
      {renderCoordinateInputs()}
    </div>
  );
};

export default MapWithFallback;