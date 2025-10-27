// src/components/UserTracker/TrackingMap.jsx
import React from 'react';
import { GoogleMap, LoadScript, Marker, Polyline, InfoWindow } from '@react-google-maps/api';
import { FiActivity, FiPlay, FiPause, FiMaximize2, FiMinimize2 } from 'react-icons/fi';

const GOOGLE_MAPS_API_KEY = "";
const GOOGLE_MAPS_LIBRARIES = ['visualization'];

const TrackingMap = ({
  selectedUser,
  locationHistory,
  mapCenter,
  setMapCenter,
  selectedLocationIndex,
  setSelectedLocationIndex,
  isAnimating,
  setIsAnimating,
  currentAnimationIndex,
  mapType,
  setMapType,
  isFullscreen,
  setIsFullscreen
}) => {
  const mapContainerStyle = {
    width: '100%',
    height: isFullscreen ? '90vh' : '600px'
  };

  const mapOptions = {
    disableDefaultUI: false,
    zoomControl: true,
    streetViewControl: true,
    mapTypeControl: true,
    fullscreenControl: true,
    gestureHandling: 'cooperative',
    mapTypeId: mapType
  };

  const getLocationPath = () => {
    if (!locationHistory.locations || locationHistory.locations.length === 0) {
      return [];
    }

    const allLocations = locationHistory.locations.map(location => ({
      lat: location.latitude,
      lng: location.longitude
    }));

    if (isAnimating) {
      return allLocations.slice(0, currentAnimationIndex + 1);
    }
    return allLocations;
  };

  const polylineOptions = {
    strokeColor: '#2563eb',
    strokeOpacity: 0.8,
    strokeWeight: 4,
    geodesic: true
  };

  const getMarkerColor = (index, total) => {
    if (index === 0) return '#10b981'; // Green for start
    if (index === total - 1) return '#ef4444'; // Red for end
    return '#3b82f6'; // Blue for intermediate points
  };

  const handleMarkerClick = (index) => {
    setSelectedLocationIndex(selectedLocationIndex === index ? null : index);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-green-50 to-emerald-50">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 flex items-center">
            <FiActivity className="mr-2 text-green-600" />
            Journey Tracking - {selectedUser?.user.name}
          </h3>
          
          <div className="flex items-center space-x-3">
            {/* Animation Controls */}
            {locationHistory.locations?.length > 0 && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsAnimating(!isAnimating)}
                  className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isAnimating 
                      ? 'bg-red-600 text-white hover:bg-red-700' 
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {isAnimating ? <FiPause className="w-3 h-3 mr-1" /> : <FiPlay className="w-3 h-3 mr-1" />}
                  {isAnimating ? 'Pause' : 'Animate'}
                </button>
              </div>
            )}
            
            {/* Map Type Selector */}
            <select
              value={mapType}
              onChange={(e) => setMapType(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="roadmap">Road Map</option>
              <option value="satellite">Satellite</option>
              <option value="hybrid">Hybrid</option>
              <option value="terrain">Terrain</option>
            </select>
            
            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="flex items-center px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? <FiMinimize2 className="w-4 h-4" /> : <FiMaximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Google Map with Error Handling */}
      <div className="relative">
        <LoadScript 
          googleMapsApiKey={GOOGLE_MAPS_API_KEY}
          libraries={GOOGLE_MAPS_LIBRARIES}
          onError={() => {
            console.error('Google Maps failed to load - possibly billing issue');
          }}
        >
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={mapCenter}
            zoom={13}
            options={mapOptions}
            onError={() => {
              console.error('Google Maps rendering error');
            }}
          >
            {/* Path Polyline */}
            {getLocationPath().length > 1 && (
              <Polyline
                path={getLocationPath()}
                options={polylineOptions}
              />
            )}

            {/* Location Markers */}
            {locationHistory.locations?.map((location, index) => {
              const isStart = index === 0;
              const isEnd = index === locationHistory.locations.length - 1;
              const isVisible = !isAnimating || index <= currentAnimationIndex;

              if (!isVisible) return null;

              return (
                <Marker
                  key={location._id}
                  position={{
                    lat: location.latitude,
                    lng: location.longitude
                  }}
                  onClick={() => handleMarkerClick(index)}
                  icon={{
                    path: window.google?.maps?.SymbolPath?.CIRCLE,
                    fillColor: getMarkerColor(index, locationHistory.locations.length),
                    fillOpacity: 0.8,
                    strokeColor: '#ffffff',
                    strokeWeight: 2,
                    scale: isStart || isEnd ? 8 : 6,
                  }}
                  title={`${index + 1}. ${new Date(location.timestamp).toLocaleTimeString()}`}
                  animation={isAnimating && index === currentAnimationIndex ? window.google?.maps?.Animation?.BOUNCE : null}
                />
              );
            })}

            {/* Info Window */}
            {selectedLocationIndex !== null && locationHistory.locations && (
              <InfoWindow
                position={{
                  lat: locationHistory.locations[selectedLocationIndex].latitude,
                  lng: locationHistory.locations[selectedLocationIndex].longitude
                }}
                onCloseClick={() => setSelectedLocationIndex(null)}
              >
                <div className="p-2">
                  <div className="font-semibold text-gray-900">
                    Point {selectedLocationIndex + 1}
                  </div>
                  <div className="text-sm text-gray-600">
                    {new Date(locationHistory.locations[selectedLocationIndex].timestamp).toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Lat: {locationHistory.locations[selectedLocationIndex].latitude.toFixed(6)}
                  </div>
                  <div className="text-xs text-gray-500">
                    Lng: {locationHistory.locations[selectedLocationIndex].longitude.toFixed(6)}
                  </div>
                  {locationHistory.locations[selectedLocationIndex].accuracy && (
                    <div className="text-xs text-gray-500">
                      Accuracy: ±{Math.round(locationHistory.locations[selectedLocationIndex].accuracy)}m
                    </div>
                  )}
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </LoadScript>

        {/* Map Legend */}
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3 border">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 text-xs">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-1"></div>
                <span>Start</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-1"></div>
                <span>Path</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-full mr-1"></div>
                <span>End</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackingMap;