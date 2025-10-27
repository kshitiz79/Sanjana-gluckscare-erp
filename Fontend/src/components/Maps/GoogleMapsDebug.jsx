// src/components/Maps/GoogleMapsDebug.jsx
import React, { useState, useEffect } from 'react';
import { useGoogleMaps } from '../../context/GoogleMapsContext';
import { FiCheckCircle, FiXCircle, FiAlertCircle, FiRefreshCw } from 'react-icons/fi';

const GoogleMapsDebug = () => {
  const { isLoaded, loadError } = useGoogleMaps();
  const [debugInfo, setDebugInfo] = useState({});

  useEffect(() => {
    const checkGoogleMapsStatus = () => {
      const info = {
        windowGoogle: !!window.google,
        googleMaps: !!(window.google && window.google.maps),
        googleMapsMap: !!(window.google && window.google.maps && window.google.maps.Map),
        googleMapsSymbolPath: !!(window.google && window.google.maps && window.google.maps.SymbolPath),
        scriptsInHead: Array.from(document.querySelectorAll('script[src*="maps.googleapis.com"]')).length,
        apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? 'Configured' : 'Not configured',
        contextLoaded: isLoaded,
        contextError: loadError?.message || null
      };
      setDebugInfo(info);
    };

    checkGoogleMapsStatus();
    
    // Check every 2 seconds for updates
    const interval = setInterval(checkGoogleMapsStatus, 2000);
    
    return () => clearInterval(interval);
  }, [isLoaded, loadError]);

  const refreshPage = () => {
    window.location.reload();
  };

  const getStatusIcon = (status) => {
    if (status === true || status === 'Configured') {
      return <FiCheckCircle className="text-green-500" />;
    } else if (status === false || status === 'Not configured') {
      return <FiXCircle className="text-red-500" />;
    } else {
      return <FiAlertCircle className="text-yellow-500" />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Google Maps Debug Info</h2>
        <button
          onClick={refreshPage}
          className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          <FiRefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-800">Google Maps API Status</h3>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="text-sm">window.google exists</span>
              {getStatusIcon(debugInfo.windowGoogle)}
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="text-sm">google.maps exists</span>
              {getStatusIcon(debugInfo.googleMaps)}
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="text-sm">google.maps.Map exists</span>
              {getStatusIcon(debugInfo.googleMapsMap)}
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="text-sm">SymbolPath available</span>
              {getStatusIcon(debugInfo.googleMapsSymbolPath)}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-gray-800">Configuration Status</h3>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="text-sm">API Key</span>
              {getStatusIcon(debugInfo.apiKey)}
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="text-sm">Context Loaded</span>
              {getStatusIcon(debugInfo.contextLoaded)}
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="text-sm">Scripts in DOM</span>
              <span className="text-sm font-mono">{debugInfo.scriptsInHead}</span>
            </div>
            
            {debugInfo.contextError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded">
                <span className="text-sm text-red-700">Error: {debugInfo.contextError}</span>
              </div>
            )}
          </div>
        </div>

        {/* Overall Status */}
        <div className="mt-6 p-4 rounded-lg border-2">
          {debugInfo.contextLoaded && debugInfo.googleMapsMap ? (
            <div className="flex items-center gap-2 text-green-700">
              <FiCheckCircle className="w-5 h-5" />
              <span className="font-semibold">Google Maps is ready for use!</span>
            </div>
          ) : debugInfo.contextError ? (
            <div className="flex items-center gap-2 text-red-700">
              <FiXCircle className="w-5 h-5" />
              <span className="font-semibold">Google Maps failed to load</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-yellow-700">
              <FiAlertCircle className="w-5 h-5" />
              <span className="font-semibold">Google Maps is loading...</span>
            </div>
          )}
        </div>

        {/* Recommendations */}
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-900 mb-2">Troubleshooting Tips:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Make sure your API key is valid and has the Maps JavaScript API enabled</li>
            <li>• Check that billing is enabled for your Google Cloud project</li>
            <li>• Ensure there are no console errors blocking script execution</li>
            <li>• Only one Google Maps script should be loaded (check Scripts in DOM = 1)</li>
            <li>• Try refreshing the page if the API seems stuck loading</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default GoogleMapsDebug;