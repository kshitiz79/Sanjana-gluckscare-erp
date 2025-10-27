import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import { io } from 'socket.io-client';
import { 
  FiMapPin, 
  FiRefreshCw, 
  FiUsers, 
  FiActivity,
  FiClock,
  FiWifi,
  FiWifiOff,
  FiNavigation,
  FiStopCircle,
  FiPlay,
  FiEye,
  FiFilter,
  FiDownload,
  FiMaximize,
  FiMinimize,
  FiMap,
  FiPause
} from 'react-icons/fi';
import { GoogleMap, Marker, Polyline } from '@react-google-maps/api';
import { useGoogleMaps } from '../../context/GoogleMapsContext';
import config from '../../config/index.js';
import BASE_URL from '../../BaseUrl/baseUrl';
import api from '../../services/api.js';
import { snapRouteToRoads } from '../../services/roads.js';
import { useAuthStore } from '../../store/authStore.js';
import { cleanPathForPolyline, createPolylineOptions, createBackgroundPolylineOptions } from '../../utils/locationUtils.js';

// Debounce function to limit expensive operations
const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
};

// Map container style
const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

// Default map center (Delhi, India)
const defaultCenter = {
  lat: 28.613939,
  lng: 77.209021
};

// Default map zoom level
const defaultZoom = 10;

const LiveGPSTracking = () => {
  // Core state
  const [activeUsers, setActiveUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);

  // Map and visualization
  const [showUserPaths, setShowUserPaths] = useState(true);
  const [showStopEvents, setShowStopEvents] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [userRoute, setUserRoute] = useState([]); // This will be used in future implementations
  const [snappedRoute, setSnappedRoute] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackPosition, setPlaybackPosition] = useState(0);
  // eslint-disable-next-line no-unused-vars
  const [mapLoaded, setMapLoaded] = useState(false);

  // Filters and controls
  const [filters, ] = useState({
    onlineOnly: true,
    role: '',
    department: '',
    timeRange: '24h' // Default to 24 hours for better route history
  });
  const [autoRefresh, setAutoRefresh] = useState(true);

  // WebSocket and real-time updates
  const socketRef = useRef(null);
  const mapRef = useRef(null);
  const playbackIntervalRef = useRef(null);

  // Google API Keys from environment variables
  const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const GOOGLE_ROADS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''; // Use the same key for roads API

  // Use the existing GoogleMapsProvider instead of loading again
  const { isLoaded, loadError } = useGoogleMaps();

  // Map center based on selected user or default
  const mapCenter = selectedUser && selectedUser.lat && selectedUser.lng
    ? { lat: parseFloat(selectedUser.lat), lng: parseFloat(selectedUser.lng) }
    : defaultCenter;

  // Format functions
  const formatSpeed = useCallback((speedMs) => {
    if (!speedMs) return '0 km/h';
    const speedKmh = speedMs * 3.6;
    return `${speedKmh.toFixed(1)} km/h`;
  }, []);

  const formatTimeAgo = useCallback((timestamp) => {
    if (!timestamp) return 'Never';
    const now = new Date();
    const time = new Date(timestamp);
    const diffMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return time.toLocaleDateString();
  }, []);

  // Debounced user update to prevent excessive re-renders
  // eslint-disable-next-line no-unused-vars
  const debouncedUserUpdate = useMemo(
    () => debounce((updatedUsers) => {
      setActiveUsers(updatedUsers);
    }, 300),
    []
  );

  // Initialize WebSocket connection
  useEffect(() => {
    // Disconnect existing socket if connected
    if (socketRef.current?.connected) {
      socketRef.current.disconnect();
    }
    
    // Get token from auth store
    const { token } = useAuthStore.getState();
    
    // Check if token exists
    if (!token) {
      console.warn('No authentication token available for WebSocket connection');
      toast.error('Authentication required for real-time tracking. Please log in again.');
      return;
    }
    
    console.log('Using authentication token for WebSocket connection');
    
    // Create new socket connection with proper configuration
    const socketConfig = {
      auth: { token },
      transports: ['websocket', 'polling'], // Try websocket first, then polling
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
      upgrade: true,
      forceNew: true,
      rememberUpgrade: true
    };
    
    // Use the SOCKET_URL from config for WebSocket connections
    console.log('Connecting to WebSocket server:', config.SOCKET_URL);
    socketRef.current = io(config.SOCKET_URL, socketConfig);

    socketRef.current.on('connect', () => {
      console.log('WebSocket connected with ID:', socketRef.current.id);
      setIsConnected(true);
      socketRef.current.emit('join-location-tracking', {
        userType: 'admin'
      });
    });

    socketRef.current.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
      setIsConnected(false);
      // If disconnected due to transport error, try to reconnect
      if (reason === 'transport error' || reason === 'ping timeout') {
        setTimeout(() => {
          if (socketRef.current) {
            socketRef.current.connect();
          }
        }, 2000);
      }
    });

    socketRef.current.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      setIsConnected(false);
      toast.error('Failed to connect to real-time tracking service: ' + error.message);
      
      // If it's an authentication error, prompt user to log in again
      if (error.message.includes('Authentication error')) {
        toast.error('Authentication failed. Please log out and log in again.');
      }
    });

    socketRef.current.on('user-location-update', (data) => {
      // Update the specific user in the activeUsers list
      setActiveUsers(prevUsers => {
        const userIndex = prevUsers.findIndex(user => user.userId === data.userId);
        if (userIndex >= 0) {
          const updatedUsers = [...prevUsers];
          updatedUsers[userIndex] = {
            ...updatedUsers[userIndex],
            lat: data.lat,
            lng: data.lng,
            speed: data.speed,
            accuracy: data.accuracy,
            timestamp: data.timestamp,
            lastUpdated: data.timestamp,
            batteryLevel: data.batteryLevel,
            networkType: data.networkType
          };
          return updatedUsers;
        }
        return prevUsers;
      });
    });

    // Cleanup function
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current);
      }
    };
  }, []);

  // Fetch initial GPS tracking data
  useEffect(() => {
    fetchActiveUsers();
    
    // Set up auto-refresh interval if enabled
    let intervalId;
    if (autoRefresh) {
      intervalId = setInterval(fetchActiveUsers, 30000); // Refresh every 30 seconds
    }
    
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [filters, autoRefresh]);

  // Fetch user route when selected user changes
  useEffect(() => {
    if (selectedUser) {
      // Add a small delay to prevent rapid API calls
      const timeoutId = setTimeout(() => {
        fetchUserRoute(selectedUser.userId);
      }, 300);
      
      return () => clearTimeout(timeoutId);
    } else {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      setUserRoute([]);
      setSnappedRoute([]);
    }
  }, [selectedUser, filters.timeRange]);

  // Handle playback animation
  useEffect(() => {
    if (isPlaying && snappedRoute.length > 0) {
      playbackIntervalRef.current = setInterval(() => {
        setPlaybackPosition(prev => {
          if (prev >= snappedRoute.length - 1) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 500); // Update position every 500ms
    } else {
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current);
      }
    }

    return () => {
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current);
      }
    };
  }, [isPlaying, snappedRoute]);

  // Fetch active users from API
  const fetchActiveUsers = useCallback(async () => {
    try {
      setLoading(true);
      
      const data = await api.getUsers();
      
      if (data.success && data.data) {
        // Transform users data
        const transformedUsers = (data.data.users || data.data).map(user => ({
          userId: user.id,
          lat: user.last_location?.latitude || 28.613939, // Default to Delhi coordinates
          lng: user.last_location?.longitude || 77.209021,
          speed: user.last_location?.speed || 0,
          accuracy: user.last_location?.accuracy || 0,
          timestamp: user.last_location?.timestamp || new Date().toISOString(),
          lastUpdated: user.last_location?.timestamp || new Date().toISOString(),
          isOnline: user.is_online || false,
          batteryLevel: user.last_location?.battery_level || null,
          networkType: user.last_location?.network_type || null,
          user: {
            name: user.name,
            email: user.email,
            role: user.role
          }
        }));
        
        setActiveUsers(transformedUsers);
      }
    } catch (error) {
      console.error('Error fetching active users:', error);
      toast.error('Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch user route history
  const fetchUserRoute = useCallback(async (userId) => {
    try {
      setLoading(true);
      
      const data = await api.getUserLocations(userId, {
        timeRange: filters.timeRange
      });
      
      if (data.success && data.data) {
        // Transform locations to route format
        const locations = Array.isArray(data.data) ? data.data : (data.data.locations || []);
        
        const route = locations.map(location => ({
          lat: parseFloat(location.latitude),
          lng: parseFloat(location.longitude),
          timestamp: location.timestamp,
          accuracy: location.accuracy,
          batteryLevel: location.battery_level,
          networkType: location.network_type
        })).filter(location => 
          !isNaN(location.lat) && !isNaN(location.lng)
        );

        setUserRoute(route);
        
        // Snap route to roads if enabled and route is not too long
        if (showUserPaths && route.length > 0 && route.length < 500) {
          try {
            const snapped = await snapRouteToRoads(route, GOOGLE_ROADS_API_KEY);
            setSnappedRoute(snapped);
          } catch (snapError) {
            console.warn('Failed to snap route to roads, using original route:', snapError);
            setSnappedRoute(route);
          }
        } else {
          // For long routes or when snapping is disabled, use original route
          setSnappedRoute(route);
        }
      }
    } catch (error) {
      console.error('Error fetching user route:', error);
      toast.error('Failed to fetch user route history');
      setSnappedRoute([]);
    } finally {
      setLoading(false);
    }
  }, [filters.timeRange, showUserPaths, GOOGLE_ROADS_API_KEY]);

  // Toggle playback
  const togglePlayback = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  // Reset playback
  const resetPlayback = useCallback(() => {
    setIsPlaying(false);
    setPlaybackPosition(0);
  }, []);

  // Toggle fullscreen
  const toggleFullscreen = useCallback(() => {
    setIsFullscreen(prev => !prev);
  }, []);

  // Toggle user paths
  const toggleUserPaths = useCallback(() => {
    setShowUserPaths(prev => !prev);
  }, []);

  // Toggle stop events
  const toggleStopEvents = useCallback(() => {
    setShowStopEvents(prev => !prev);
  }, []);

  // Toggle auto refresh
  const toggleAutoRefresh = useCallback(() => {
    setAutoRefresh(prev => !prev);
  }, []);

  // Export data
  const exportData = useCallback(() => {
    toast.info('Export functionality not implemented yet');
  }, []);

  // Calculate route statistics
  const routeStats = useMemo(() => {
    if (snappedRoute.length === 0) return null;
    
    // Calculate total distance (simplified)
    let totalDistance = 0;
    for (let i = 1; i < snappedRoute.length; i++) {
      const prev = snappedRoute[i-1];
      const curr = snappedRoute[i];
      // Simplified distance calculation (in reality, use haversine formula)
      const distance = Math.sqrt(
        Math.pow(curr.lat - prev.lat, 2) + 
        Math.pow(curr.lng - prev.lng, 2)
      );
      totalDistance += distance;
    }
    
    // Duration calculation
    const startTime = new Date(snappedRoute[0]?.timestamp);
    const endTime = new Date(snappedRoute[snappedRoute.length-1]?.timestamp);
    const durationMs = endTime - startTime;
    const durationHours = durationMs / (1000 * 60 * 60);
    
    return {
      distance: totalDistance.toFixed(2),
      duration: durationHours.toFixed(1),
      points: snappedRoute.length
    };
  }, [snappedRoute]);

  // Handle map load
  const handleMapLoad = useCallback((map) => {
    mapRef.current = map;
    setMapLoaded(true);
  }, []);

  // Convert snapped route to Google Maps Polyline path format
  const polylinePath = useMemo(() => {
    return cleanPathForPolyline(snappedRoute);
  }, [snappedRoute]);

  // Get current playback position
  const currentPlaybackPosition = useMemo(() => {
    if (snappedRoute.length > 0 && playbackPosition < snappedRoute.length) {
      const point = snappedRoute[playbackPosition];
      return {
        lat: parseFloat(point.lat),
        lng: parseFloat(point.lng)
      };
    }
    return null;
  }, [snappedRoute, playbackPosition]);

  // Handle load error or loading state
  if (loadError) {
    return (
      <div className="w-full h-full bg-gray-100 flex items-center justify-center">
        <div className="text-center text-red-500">
          <p>Error loading Google Maps: {loadError.message}</p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-full bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <FiMap className="mx-auto text-4xl text-gray-400 mb-2 animate-spin" />
          <p className="text-gray-500">Loading Google Maps...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''}`}>
      {/* Header */}
      <div className="bg-white shadow-sm p-4 border-b">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center">
            <FiMapPin className="mr-2" />
            Live GPS Tracking
          </h1>
          
          <div className="flex space-x-2">
            <button 
              onClick={fetchActiveUsers}
              disabled={loading}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center"
            >
              <FiRefreshCw className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            
            <button 
              onClick={toggleFullscreen}
              className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 flex items-center"
            >
              {isFullscreen ? <FiMinimize className="mr-2" /> : <FiMaximize className="mr-2" />}
              {isFullscreen ? 'Exit' : 'Fullscreen'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 bg-white border-r overflow-y-auto">
          {/* Connection Status */}
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Connection</span>
              <div className="flex items-center">
                {isConnected ? (
                  <>
                    <FiWifi className="text-green-500 mr-1" />
                    <span className="text-green-500 text-sm">Connected</span>
                  </>
                ) : (
                  <>
                    <FiWifiOff className="text-red-500 mr-1" />
                    <span className="text-red-500 text-sm">Disconnected</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="p-4 border-b">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Auto Refresh</span>
                <button 
                  onClick={toggleAutoRefresh}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${autoRefresh ? 'bg-blue-500' : 'bg-gray-300'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${autoRefresh ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Show Paths</span>
                <button 
                  onClick={toggleUserPaths}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${showUserPaths ? 'bg-blue-500' : 'bg-gray-300'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${showUserPaths ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Show Stops</span>
                <button 
                  onClick={toggleStopEvents}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${showStopEvents ? 'bg-blue-500' : 'bg-gray-300'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${showStopEvents ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Active Users */}
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                <FiUsers className="mr-2" />
                Active Users
              </h2>
              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                {activeUsers.length}
              </span>
            </div>
            
            <div className="space-y-3">
              {activeUsers.map((user) => (
                <div 
                  key={user.userId}
                  onClick={() => setSelectedUser(user)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedUser?.userId === user.userId 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-gray-900">{user.user?.name}</h3>
                      <p className="text-sm text-gray-500">{user.user?.role}</p>
                    </div>
                    <div className="flex items-center">
                      {user.isOnline ? (
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      ) : (
                        <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center text-gray-600">
                      <FiMapPin className="mr-1" />
                      <span>{user.lat?.toFixed(4)}, {user.lng?.toFixed(4)}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <FiActivity className="mr-1" />
                      <span>{formatSpeed(user.speed)}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <FiClock className="mr-1" />
                      <span>{formatTimeAgo(user.lastUpdated)}</span>
                    </div>
                    {user.batteryLevel && (
                      <div className="flex items-center text-gray-600">
                        <span>Battery: {user.batteryLevel}%</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Map Area */}
        <div className="flex-1 relative">
          {/* Google Map */}
          <div className="w-full h-full">
            {GOOGLE_MAPS_API_KEY ? (
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={mapCenter}
                zoom={defaultZoom}
                onLoad={handleMapLoad}
                options={{
                  streetViewControl: false,
                  mapTypeControl: false,
                  fullscreenControl: false,
                }}
              >
                {/* User markers */}
                {activeUsers.map((user) => (
                  user.lat && user.lng && (
                    <Marker
                      key={user.userId}
                      position={{ lat: parseFloat(user.lat), lng: parseFloat(user.lng) }}
                      icon={{
                        path: window.google?.maps?.SymbolPath?.CIRCLE,
                        fillColor: user.isOnline ? '#10B981' : '#9CA3AF',
                        fillOpacity: 1,
                        strokeColor: '#FFFFFF',
                        strokeWeight: 2,
                        scale: 8,
                      }}
                      onClick={() => setSelectedUser(user)}
                    />
                  )
                ))}

                {/* Route polyline - Enhanced visibility */}
                {showUserPaths && polylinePath.length > 0 && (
                  <>
                    {/* Background line for better visibility */}
                    <Polyline
                      path={polylinePath}
                      options={createBackgroundPolylineOptions()}
                    />
                    {/* Main route line */}
                    <Polyline
                      path={polylinePath}
                      options={createPolylineOptions('#FF0000', 6)}
                    />
                  </>
                )}

                {/* Playback marker */}
                {currentPlaybackPosition && (
                  <Marker
                    position={currentPlaybackPosition}
                    icon={{
                      path: window.google?.maps?.SymbolPath?.CIRCLE,
                      fillColor: '#EF4444',
                      fillOpacity: 1,
                      strokeColor: '#FFFFFF',
                      strokeWeight: 2,
                      scale: 10,
                    }}
                  />
                )}
              </GoogleMap>
            ) : (
              <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                  <FiMap className="mx-auto text-4xl text-gray-400 mb-2" />
                  <p className="text-gray-500">Interactive map would be displayed here</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Using Google Maps API with key: {GOOGLE_MAPS_API_KEY ? '✓ Configured' : '✗ Not configured'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Route Controls */}
          {selectedUser && (
            <div className="absolute bottom-4 left-4 right-4 bg-white rounded-lg shadow-sm p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium text-gray-900">
                  Route for {selectedUser.user?.name}
                </h3>
                <div className="flex space-x-2">
                  <button 
                    onClick={togglePlayback}
                    className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center"
                  >
                    {isPlaying ? <FiPause className="mr-1" /> : <FiPlay className="mr-1" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button 
                    onClick={resetPlayback}
                    className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
                  >
                    Reset
                  </button>
                  <button 
                    onClick={exportData}
                    className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 flex items-center"
                  >
                    <FiDownload className="mr-1" />
                    Export
                  </button>
                </div>
              </div>

              {/* Playback Slider */}
              {snappedRoute.length > 0 && (
                <div className="mb-3">
                  <input
                    type="range"
                    min="0"
                    max={snappedRoute.length - 1}
                    value={playbackPosition}
                    onChange={(e) => setPlaybackPosition(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0%</span>
                    <span>{Math.round((playbackPosition / (snappedRoute.length - 1)) * 100)}%</span>
                    <span>100%</span>
                  </div>
                </div>
              )}

              {/* Route Stats */}
              {routeStats && (
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="bg-blue-50 p-2 rounded">
                    <div className="text-sm text-gray-600">Distance</div>
                    <div className="font-medium">{routeStats.distance} km</div>
                  </div>
                  <div className="bg-green-50 p-2 rounded">
                    <div className="text-sm text-gray-600">Duration</div>
                    <div className="font-medium">{routeStats.duration} hrs</div>
                  </div>
                  <div className="bg-purple-50 p-2 rounded">
                    <div className="text-sm text-gray-600">Points</div>
                    <div className="font-medium">{routeStats.points}</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveGPSTracking;