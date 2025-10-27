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
  FiMaximize,
  FiMinimize,
  FiMap,
  FiNavigation
} from 'react-icons/fi';
import { GoogleMap, Marker, Polyline, Circle } from '@react-google-maps/api';
import { useGoogleMaps } from '../../context/GoogleMapsContext';
import config from '../../config/index.js';
import api from '../../services/api.js';
import { useAuthStore } from '../../store/authStore.js';
import { cleanPathForPolyline, createPolylineOptions, createBackgroundPolylineOptions } from '../../utils/locationUtils.js';

// Map container style
const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

// Default map center
const defaultCenter = {
  lat: 28.613939,
  lng: 77.209021
};

const LiveGPSTrackingEnhanced = () => {
  // Core state
  const [activeUsers, setActiveUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);

  // Map and visualization
  const [showUserPaths, setShowUserPaths] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [userRoute, setUserRoute] = useState([]);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [timeRange, setTimeRange] = useState('1h'); // Default to 1 hour
  const [loadingMore, setLoadingMore] = useState(false);

  // WebSocket and real-time updates
  const socketRef = useRef(null);
  const mapRef = useRef(null);

  // Google Maps
  const { isLoaded, loadError } = useGoogleMaps();

  // Map center based on selected user or default
  const mapCenter = useMemo(() => {
    if (selectedUser && selectedUser.lat && selectedUser.lng) {
      return { lat: parseFloat(selectedUser.lat), lng: parseFloat(selectedUser.lng) };
    }
    if (activeUsers.length > 0 && activeUsers[0].lat && activeUsers[0].lng) {
      return { lat: parseFloat(activeUsers[0].lat), lng: parseFloat(activeUsers[0].lng) };
    }
    return defaultCenter;
  }, [selectedUser, activeUsers]);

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

  // Initialize WebSocket connection
  useEffect(() => {
    if (socketRef.current?.connected) {
      socketRef.current.disconnect();
    }
    
    const { token } = useAuthStore.getState();
    
    if (!token) {
      console.warn('No authentication token available for WebSocket connection');
      return;
    }
    
    const socketConfig = {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000
    };
    
    socketRef.current = io(config.SOCKET_URL, socketConfig);

    socketRef.current.on('connect', () => {
      console.log('WebSocket connected');
      setIsConnected(true);
      socketRef.current.emit('join-location-tracking', { userType: 'admin' });
    });

    socketRef.current.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
      setIsConnected(false);
    });

    socketRef.current.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      setIsConnected(false);
    });

    socketRef.current.on('user-location-update', (data) => {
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
      
      // Update route if this is the selected user
      if (selectedUser && selectedUser.userId === data.userId) {
        setUserRoute(prev => [...prev, {
          lat: data.lat,
          lng: data.lng,
          timestamp: data.timestamp
        }].slice(-100)); // Keep last 100 points
      }
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [selectedUser]);

  // Fetch initial GPS tracking data
  useEffect(() => {
    fetchActiveUsers();
    
    let intervalId;
    if (autoRefresh) {
      intervalId = setInterval(fetchActiveUsers, 30000);
    }
    
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [autoRefresh]);

  // Fetch active users from API
  const fetchActiveUsers = useCallback(async () => {
    try {
      setLoading(true);
      
      const data = await api.getUsers();
      
      if (data.success && data.data) {
        const transformedUsers = (data.data.users || data.data)
          .filter(user => {
            // Only show users with actual location data
            return user.last_location && 
                   user.last_location.latitude && 
                   user.last_location.longitude;
          })
          .map(user => ({
            userId: user.id,
            lat: user.last_location.latitude,
            lng: user.last_location.longitude,
            speed: user.last_location.speed || 0,
            accuracy: user.last_location.accuracy || 0,
            timestamp: user.last_location.timestamp || new Date().toISOString(),
            lastUpdated: user.last_location.timestamp || new Date().toISOString(),
            isOnline: user.is_online || false,
            batteryLevel: user.last_location.battery_level || null,
            networkType: user.last_location.network_type || null,
            user: {
              name: user.name,
              email: user.email,
              role: user.role
            }
          }));
        
        setActiveUsers(transformedUsers);
        
        if (transformedUsers.length === 0) {
          toast.info('No users with location data found. Users need to enable location tracking in mobile app.');
        }
      }
    } catch (error) {
      console.error('Error fetching active users:', error);
      toast.error('Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch user route history with pagination
  const fetchUserRoute = useCallback(async (userId, range = '1h', append = false) => {
    try {
      if (!append) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      
      // Calculate time range
      const endTime = new Date();
      const startTime = new Date();
      
      switch (range) {
        case '1h':
          startTime.setHours(startTime.getHours() - 1);
          break;
        case '6h':
          startTime.setHours(startTime.getHours() - 6);
          break;
        case '12h':
          startTime.setHours(startTime.getHours() - 12);
          break;
        case '24h':
          startTime.setHours(startTime.getHours() - 24);
          break;
        default:
          startTime.setHours(startTime.getHours() - 1);
      }
      
      const data = await api.getUserLocations(userId, {
        startDate: startTime.toISOString(),
        endDate: endTime.toISOString(),
        limit: 500, // Limit to 500 points max
        sort: 'desc' // Get latest first
      });
      
      if (data.success && data.data) {
        const locations = Array.isArray(data.data) ? data.data : (data.data.locations || []);
        
        const route = locations
          .map(location => ({
            lat: parseFloat(location.latitude),
            lng: parseFloat(location.longitude),
            timestamp: location.timestamp
          }))
          .filter(location => 
            !isNaN(location.lat) && !isNaN(location.lng)
          )
          .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)); // Sort by time ascending

        if (append) {
          // Append to existing route, removing duplicates
          setUserRoute(prev => {
            const combined = [...prev, ...route];
            const unique = combined.filter((item, index, self) =>
              index === self.findIndex(t => t.timestamp === item.timestamp)
            );
            return unique.slice(-1000); // Keep max 1000 points
          });
        } else {
          setUserRoute(route);
        }
        
        toast.success(`Loaded ${route.length} location points`);
      }
    } catch (error) {
      console.error('Error fetching user route:', error);
      toast.error('Failed to fetch user route history');
      if (!append) {
        setUserRoute([]);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Load more history
  const loadMoreHistory = useCallback(() => {
    if (selectedUser && !loadingMore) {
      let nextRange = '6h';
      if (timeRange === '1h') nextRange = '6h';
      else if (timeRange === '6h') nextRange = '12h';
      else if (timeRange === '12h') nextRange = '24h';
      else return; // Already at max
      
      setTimeRange(nextRange);
      fetchUserRoute(selectedUser.userId, nextRange, true);
    }
  }, [selectedUser, timeRange, loadingMore, fetchUserRoute]);

  // Fetch user route when selected user changes
  useEffect(() => {
    if (selectedUser) {
      setTimeRange('1h'); // Reset to 1 hour
      const timeoutId = setTimeout(() => {
        fetchUserRoute(selectedUser.userId, '1h', false);
      }, 300);
      
      return () => clearTimeout(timeoutId);
    } else {
      setUserRoute([]);
      setTimeRange('1h');
    }
  }, [selectedUser, fetchUserRoute]);

  // Toggle fullscreen
  const toggleFullscreen = useCallback(() => {
    setIsFullscreen(prev => !prev);
  }, []);

  // Toggle user paths
  const toggleUserPaths = useCallback(() => {
    setShowUserPaths(prev => !prev);
  }, []);

  // Toggle auto refresh
  const toggleAutoRefresh = useCallback(() => {
    setAutoRefresh(prev => !prev);
  }, []);

  // Handle map load
  const handleMapLoad = useCallback((map) => {
    mapRef.current = map;
  }, []);

  // Clean polyline path
  const polylinePath = useMemo(() => {
    return cleanPathForPolyline(userRoute);
  }, [userRoute]);

  if (loadError) {
    return (
      <div className="w-full h-full bg-gray-100 flex items-center justify-center p-4">
        <div className="text-center text-red-500 max-w-md">
          <FiMap className="mx-auto text-4xl mb-2" />
          <p className="font-semibold">Error loading Google Maps</p>
          <p className="text-sm mt-2">{loadError.message}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Retry
          </button>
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
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      ) : (
                        <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center text-gray-600">
                      <FiActivity className="mr-1" />
                      <span>{formatSpeed(user.speed)}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <FiClock className="mr-1" />
                      <span>{formatTimeAgo(user.lastUpdated)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Map Area */}
        <div className="flex-1 relative">
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={mapCenter}
            zoom={selectedUser ? 15 : 10}
            onLoad={handleMapLoad}
            options={{
              streetViewControl: false,
              mapTypeControl: true,
              fullscreenControl: false,
              zoomControl: true,
            }}
          >
            {/* User markers */}
            {activeUsers.map((user) => (
              user.lat && user.lng && (
                <React.Fragment key={user.userId}>
                  <Marker
                    position={{ lat: parseFloat(user.lat), lng: parseFloat(user.lng) }}
                    icon={{
                      path: window.google?.maps?.SymbolPath?.CIRCLE,
                      fillColor: user.isOnline ? '#10B981' : '#9CA3AF',
                      fillOpacity: 1,
                      strokeColor: '#FFFFFF',
                      strokeWeight: 2,
                      scale: selectedUser?.userId === user.userId ? 10 : 8,
                    }}
                    onClick={() => setSelectedUser(user)}
                    animation={selectedUser?.userId === user.userId ? window.google?.maps?.Animation?.BOUNCE : null}
                  />
                  
                  {/* Accuracy circle */}
                  {user.accuracy && user.accuracy < 100 && (
                    <Circle
                      center={{ lat: parseFloat(user.lat), lng: parseFloat(user.lng) }}
                      radius={user.accuracy}
                      options={{
                        fillColor: user.isOnline ? '#10B981' : '#9CA3AF',
                        fillOpacity: 0.1,
                        strokeColor: user.isOnline ? '#10B981' : '#9CA3AF',
                        strokeOpacity: 0.3,
                        strokeWeight: 1,
                      }}
                    />
                  )}
                </React.Fragment>
              )
            ))}

            {/* Route polyline */}
            {showUserPaths && selectedUser && polylinePath.length > 1 && (
              <>
                <Polyline
                  path={polylinePath}
                  options={createBackgroundPolylineOptions()}
                />
                <Polyline
                  path={polylinePath}
                  options={createPolylineOptions('#3B82F6', 6)}
                />
              </>
            )}
          </GoogleMap>

          {/* Selected User Info Overlay */}
          {selectedUser && (
            <div className="absolute bottom-4 left-4 right-4 bg-white rounded-lg shadow-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedUser.user?.name}</h3>
                  <p className="text-sm text-gray-500">{selectedUser.user?.email}</p>
                </div>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
                >
                  ×
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-3 text-sm mb-3">
                <div className="bg-blue-50 p-2 rounded">
                  <div className="text-gray-600 text-xs">Speed</div>
                  <div className="font-medium">{formatSpeed(selectedUser.speed)}</div>
                </div>
                <div className="bg-green-50 p-2 rounded">
                  <div className="text-gray-600 text-xs">Last Update</div>
                  <div className="font-medium text-xs">{formatTimeAgo(selectedUser.lastUpdated)}</div>
                </div>
                <div className="bg-purple-50 p-2 rounded">
                  <div className="text-gray-600 text-xs">Battery</div>
                  <div className="font-medium">{selectedUser.batteryLevel ? `${selectedUser.batteryLevel}%` : 'N/A'}</div>
                </div>
              </div>
              
              {/* Route Info and Load More */}
              <div className="flex items-center justify-between text-sm border-t pt-3">
                <div className="text-gray-600">
                  <span className="font-medium">{userRoute.length}</span> points
                  <span className="mx-2">•</span>
                  <span className="font-medium">{timeRange}</span> history
                </div>
                {timeRange !== '24h' && (
                  <button
                    onClick={loadMoreHistory}
                    disabled={loadingMore}
                    className="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 disabled:opacity-50 flex items-center"
                  >
                    {loadingMore ? (
                      <>
                        <FiRefreshCw className="animate-spin mr-1" />
                        Loading...
                      </>
                    ) : (
                      <>
                        <FiClock className="mr-1" />
                        Load More
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveGPSTrackingEnhanced;