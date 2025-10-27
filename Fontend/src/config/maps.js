// src/config/maps.js
// Google Maps Configuration

// Google Maps API Key
// Support both Vite (import.meta.env) and Create React App (process.env)
export const GOOGLE_MAPS_API_KEY = 
  import.meta?.env?.VITE_GOOGLE_MAPS_API_KEY ||
  // eslint-disable-next-line no-undef
  (typeof process !== 'undefined' && process.env?.REACT_APP_GOOGLE_MAPS_API_KEY) ||
  '';

// Google Maps Libraries
export const GOOGLE_MAPS_LIBRARIES = ['places', 'geometry'];

// Default Map Options
export const DEFAULT_MAP_OPTIONS = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: true,
  fullscreenControl: true,
  styles: [
    {
      featureType: 'poi',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }]
    }
  ]
};

// Map Container Style
export const MAP_CONTAINER_STYLE = {
  width: '100%',
  height: '100%',
  borderRadius: '8px'
};

// Default Center (New Delhi, India)
export const DEFAULT_CENTER = {
  lat: 28.6139,
  lng: 77.2090
};

// Google Maps API URL with proper loading parameters
export const GOOGLE_MAPS_API_URL = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&loading=async&libraries=${GOOGLE_MAPS_LIBRARIES.join(',')}`;