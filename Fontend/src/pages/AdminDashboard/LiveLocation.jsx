import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { io } from 'socket.io-client';
import { FiMapPin, FiRefreshCw, FiUsers, FiWifi, FiWifiOff } from 'react-icons/fi';
import { GoogleMap, Marker, Circle } from '@react-google-maps/api';
import { useGoogleMaps } from '../../context/GoogleMapsContext';
import config from '../../config/index.js';
import api from '../../services/api.js';
import { useAuthStore } from '../../store/authStore.js';

const mapContainerStyle = {
    width: '100%',
    height: '100%'
};

const defaultCenter = {
    lat: 28.613939,
    lng: 77.209021
};

const LiveLocation = () => {
    const [activeUsers, setActiveUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isConnected, setIsConnected] = useState(false);
    const socketRef = useRef(null);
    const mapRef = useRef(null);
    const { isLoaded, loadError } = useGoogleMaps();

    // Initialize WebSocket
    useEffect(() => {
        if (socketRef.current?.connected) {
            socketRef.current.disconnect();
        }

        const { token } = useAuthStore.getState();

        if (!token) {
            console.warn('No authentication token available');
            return;
        }

        const socketConfig = {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000
        };

        socketRef.current = io(config.SOCKET_URL, socketConfig);

        socketRef.current.on('connect', () => {
            console.log('WebSocket connected');
            setIsConnected(true);
            socketRef.current.emit('join-location-tracking', { userType: 'admin' });
        });

        socketRef.current.on('disconnect', () => {
            console.log('WebSocket disconnected');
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
                        timestamp: data.timestamp,
                        lastUpdated: data.timestamp
                    };
                    return updatedUsers;
                }
                return prevUsers;
            });
        });

        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, []);

    // Fetch users
    useEffect(() => {
        fetchActiveUsers();
        const intervalId = setInterval(fetchActiveUsers, 30000);
        return () => clearInterval(intervalId);
    }, []);

    const fetchActiveUsers = async () => {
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
                        accuracy: user.last_location.accuracy || 0,
                        timestamp: user.last_location.timestamp || new Date().toISOString(),
                        lastUpdated: user.last_location.timestamp || new Date().toISOString(),
                        isOnline: user.is_online || false,
                        user: {
                            name: user.name,
                            email: user.email,
                            role: user.role
                        }
                    }));

                setActiveUsers(transformedUsers);

                if (transformedUsers.length === 0) {
                    toast.info('No users with location data found');
                }
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            toast.error('Failed to fetch user data');
        } finally {
            setLoading(false);
        }
    };

    const formatTimeAgo = (timestamp) => {
        if (!timestamp) return 'Never';
        const now = new Date();
        const time = new Date(timestamp);
        const diffMinutes = Math.floor((now - time) / (1000 * 60));

        if (diffMinutes < 1) return 'Just now';
        if (diffMinutes < 60) return `${diffMinutes}m ago`;
        if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
        return time.toLocaleDateString();
    };

    const handleMapLoad = (map) => {
        mapRef.current = map;
    };

    if (loadError) {
        return (
            <div className="w-full h-screen bg-gray-100 flex items-center justify-center p-4">
                <div className="text-center text-red-500">
                    <p className="font-semibold">Error loading Google Maps</p>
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
            <div className="w-full h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-500">Loading Google Maps...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen">
            {/* Header */}
            <div className="bg-white shadow-sm p-4 border-b">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                        <FiMapPin className="mr-2 text-blue-600" />
                        Live Location
                    </h1>

                    <div className="flex items-center space-x-4">
                        {/* Connection Status */}
                        <div className="flex items-center">
                            {isConnected ? (
                                <>
                                    <FiWifi className="text-green-500 mr-2" />
                                    <span className="text-green-500 text-sm font-medium">Connected</span>
                                </>
                            ) : (
                                <>
                                    <FiWifiOff className="text-red-500 mr-2" />
                                    <span className="text-red-500 text-sm font-medium">Disconnected</span>
                                </>
                            )}
                        </div>

                        {/* Active Users Count */}
                        <div className="flex items-center bg-blue-100 px-3 py-2 rounded-lg">
                            <FiUsers className="text-blue-600 mr-2" />
                            <span className="text-blue-800 font-semibold">{activeUsers.length}</span>
                        </div>

                        {/* Refresh Button */}
                        <button
                            onClick={fetchActiveUsers}
                            disabled={loading}
                            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center"
                        >
                            <FiRefreshCw className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                    </div>
                </div>
            </div>

            {/* Map */}
            <div className="flex-1 relative">
                <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    center={selectedUser ? { lat: parseFloat(selectedUser.lat), lng: parseFloat(selectedUser.lng) } : defaultCenter}
                    zoom={selectedUser ? 15 : 6}
                    onLoad={handleMapLoad}
                    options={{
                        streetViewControl: false,
                        mapTypeControl: true,
                        fullscreenControl: true,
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
                                        strokeWeight: 3,
                                        scale: selectedUser?.userId === user.userId ? 12 : 10,
                                    }}
                                    onClick={() => setSelectedUser(user)}
                                    animation={selectedUser?.userId === user.userId ? window.google?.maps?.Animation?.BOUNCE : null}
                                    label={{
                                        text: user.user?.name?.charAt(0) || '?',
                                        color: '#FFFFFF',
                                        fontSize: '12px',
                                        fontWeight: 'bold'
                                    }}
                                />

                                {/* Accuracy circle */}
                                {user.accuracy && !isNaN(parseFloat(user.accuracy)) && parseFloat(user.accuracy) < 100 && (
                                    <Circle
                                        center={{ lat: parseFloat(user.lat), lng: parseFloat(user.lng) }}
                                        radius={parseFloat(user.accuracy)}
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
                </GoogleMap>

                {/* Selected User Info */}
                {selectedUser && (
                    <div className="absolute bottom-4 left-4 right-4 bg-white rounded-lg shadow-sm p-4 max-w-md">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h3 className="font-semibold text-gray-900 text-lg">{selectedUser.user?.name}</h3>
                                <p className="text-sm text-gray-500">{selectedUser.user?.email}</p>
                                <p className="text-xs text-gray-400 mt-1">{selectedUser.user?.role}</p>
                            </div>
                            <button
                                onClick={() => setSelectedUser(null)}
                                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
                            >
                                ×
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mt-3">
                            <div className="bg-blue-50 p-3 rounded">
                                <div className="text-xs text-gray-600">Status</div>
                                <div className="font-medium flex items-center mt-1">
                                    <div className={`w-2 h-2 rounded-full mr-2 ${selectedUser.isOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                                    {selectedUser.isOnline ? 'Online' : 'Offline'}
                                </div>
                            </div>
                            <div className="bg-green-50 p-3 rounded">
                                <div className="text-xs text-gray-600">Last Update</div>
                                <div className="font-medium text-sm mt-1">{formatTimeAgo(selectedUser.lastUpdated)}</div>
                            </div>
                        </div>

                        <div className="mt-3 text-xs text-gray-500">
                            <div>Lat: {parseFloat(selectedUser.lat).toFixed(6)}</div>
                            <div>Lng: {parseFloat(selectedUser.lng).toFixed(6)}</div>
                            {selectedUser.accuracy && <div>Accuracy: ±{Math.round(selectedUser.accuracy)}m</div>}
                        </div>
                    </div>
                )}

                {/* User List Overlay */}
                <div className="absolute top-4 right-4 bg-white rounded-lg shadow-sm p-4 max-w-xs max-h-96 overflow-y-auto">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <FiUsers className="mr-2" />
                        Active Users ({activeUsers.length})
                    </h3>

                    <div className="space-y-2">
                        {activeUsers.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                <FiMapPin className="mx-auto text-4xl mb-2 opacity-30" />
                                <p className="text-sm">No location data available</p>
                                <p className="text-xs mt-1">Users need to enable location in mobile app</p>
                            </div>
                        ) : (
                            activeUsers.map((user) => (
                                <div
                                    key={user.userId}
                                    onClick={() => setSelectedUser(user)}
                                    className={`p-2 rounded cursor-pointer transition-all ${selectedUser?.userId === user.userId
                                        ? 'bg-blue-100 border border-blue-300'
                                        : 'bg-gray-50 hover:bg-gray-100'
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="font-medium text-sm">{user.user?.name}</div>
                                            <div className="text-xs text-gray-500">{user.user?.role}</div>
                                        </div>
                                        <div className={`w-2 h-2 rounded-full ${user.isOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                                    </div>
                                    <div className="text-xs text-gray-400 mt-1">
                                        {formatTimeAgo(user.lastUpdated)}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LiveLocation;