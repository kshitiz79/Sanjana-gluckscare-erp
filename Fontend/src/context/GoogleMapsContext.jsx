import React, { createContext, useContext, useState, useEffect } from 'react';

const GoogleMapsContext = createContext({
  isLoaded: false,
  loadError: null
});

export const useGoogleMaps = () => {
  const context = useContext(GoogleMapsContext);
  if (!context) {
    throw new Error('useGoogleMaps must be used within GoogleMapsProvider');
  }
  return context;
};

export const GoogleMapsProvider = ({ children }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    // Check if Google Maps is already loaded
    if (window.google && window.google.maps && window.google.maps.Map) {
      setIsLoaded(true);
      return;
    }

    // Load Google Maps script dynamically
    const loadGoogleMaps = () => {
      // Check if script is already being loaded
      if (document.querySelector('script[src*="maps.googleapis.com"]')) {
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=&loading=async&libraries=places,geometry&callback=initGoogleMaps`;
      script.async = true;
      script.defer = true;

      // Create callback function
      window.initGoogleMaps = () => {
        if (window.google && window.google.maps && window.google.maps.Map) {
          setIsLoaded(true);
          setLoadError(null);
          window.dispatchEvent(new Event('google-maps-loaded'));
        } else {
          setLoadError(new Error('Google Maps failed to load properly'));
        }
      };

      script.onerror = () => {
        setLoadError(new Error('Failed to load Google Maps script. Check your API key and network connection.'));
      };

      document.head.appendChild(script);
    };

    loadGoogleMaps();

    // Fallback check
    const checkInterval = setInterval(() => {
      if (window.google && window.google.maps && window.google.maps.Map) {
        setIsLoaded(true);
        setLoadError(null);
        clearInterval(checkInterval);
      }
    }, 100);

    // Timeout after 30 seconds (increased for slower connections)
    const timeout = setTimeout(() => {
      if (!isLoaded) {
        console.warn('Google Maps loading timeout - but continuing anyway');
        // Don't set error, just log warning
        // setLoadError(new Error('Google Maps loading timeout'));
        clearInterval(checkInterval);
      }
    }, 30000);

    return () => {
      clearInterval(checkInterval);
      clearTimeout(timeout);
    };
  }, []);

  // Don't block the entire app - let individual components handle loading/error states

  return (
    <GoogleMapsContext.Provider value={{ isLoaded, loadError }}>
      {children}
    </GoogleMapsContext.Provider>
  );
};

export default GoogleMapsProvider;