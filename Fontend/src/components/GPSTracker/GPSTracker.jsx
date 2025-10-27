import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import config from '../../config/apiConfig';

const GPSTracker = ({ 
    userId, 
    onLocationUpdate, 
    trackingInterval = 5000, // Default 5 seconds
    enableHighAccuracy = true,
    enableBackground = false,
    batchSize = 10
}) => {
    const [isTracking, setIsTracking] = useState(false);
    const [currentLocation, setCurrentLocation] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(null);
    const [accuracy, setAccuracy] = useState(null);
    const [speed, setSpeed] = useState(0);
    const [batteryLevel, setBatteryLevel] = useState(null);
    const [networkType, setNetworkType] = useState('unknown');
    const [locationHistory, setLocationHistory] = useState([]);
    const [error, setError] = useState(null);

    const watchIdRef = useRef(null);
    const intervalRef = useRef(null);
    const locationQueueRef = useRef([]);
    const lastSentLocationRef = useRef(null);

    // Get battery and network info
    const getDeviceInfo = async () => {
        try {
            // Battery API
            if ('getBattery' in navigator) {
                const battery = await navigator.getBattery();
                setBatteryLevel(Math.round(battery.level * 100));
            }

            // Network API
            if ('connection' in navigator) {
                const connection = navigator.connection;
                setNetworkType(connection.effectiveType || connection.type || 'unknown');
            }
        } catch {
            // Device info not available
        }
    };

    // Calculate distance between two points
    const calculateDistance = (lat1, lng1, lat2, lng2) => {
        const R = 6371e3; // Earth's radius in meters
        const φ1 = (lat1 * Math.PI) / 180;
        const φ2 = (lat2 * Math.PI) / 180;
        const Δφ = ((lat2 - lat1) * Math.PI) / 180;
        const Δλ = ((lng2 - lng1) * Math.PI) / 180;

        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c; // Distance in meters
    };

    // Send location to backend
    const sendLocation = async (location, isBatch = false) => {
        try {
            const locationData = {
                userId,
                latitude: location.latitude,  // Use latitude/longitude for unified API
                longitude: location.longitude,
                userName: localStorage.getItem('userName') || 'Unknown User',
                deviceId: localStorage.getItem('deviceId') || navigator.userAgent || 'web-device',
                speed: location.speed || 0,
                accuracy: location.accuracy,
                timestamp: new Date(location.timestamp).toISOString(),
                batteryLevel,
                networkType
            };

            let response;
            if (isBatch) {
                // For batch updates, still use the gps-tracking batch endpoint if available
                response = await axios.post(`${config.API_BASE_URL}/gps-tracking/update-batch`, {
                    locations: locationQueueRef.current.map(loc => ({
                        userId,
                        lat: loc.latitude,
                        lng: loc.longitude,
                        speed: loc.speed || 0,
                        accuracy: loc.accuracy,
                        timestamp: new Date(loc.timestamp).toISOString(),
                        batteryLevel,
                        networkType
                    }))
                });
                locationQueueRef.current = []; // Clear queue after sending
            } else {
                // Use the unified /api/locations/ endpoint
                response = await axios.post(`${config.API_BASE_URL.replace('/gps-tracking', '')}/locations`, locationData);
            }

            if (response.data.success) {
                setLastUpdate(new Date());
                setError(null);
                
                if (onLocationUpdate) {
                    onLocationUpdate(locationData);
                }
            }
        } catch {
            // Error sending location
            setError('Failed to send location data');
            
            // Add to queue for retry if not a batch request
            if (!isBatch && locationQueueRef.current.length < batchSize) {
                locationQueueRef.current.push(location);
            }
        }
    };

    // Handle position update
    const handlePositionUpdate = (position) => {
        const newLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            speed: position.coords.speed,
            heading: position.coords.heading,
            altitude: position.coords.altitude,
            timestamp: position.timestamp
        };

        // Filter out inaccurate readings
        if (newLocation.accuracy > 100) {
            // Skipping inaccurate location
            return;
        }

        // Check if location has changed significantly
        const lastLocation = lastSentLocationRef.current;
        if (lastLocation) {
            const distance = calculateDistance(
                lastLocation.latitude,
                lastLocation.longitude,
                newLocation.latitude,
                newLocation.longitude
            );

            // Skip if movement is too small (< 10 meters) and speed is low
            if (distance < 10 && (newLocation.speed || 0) < 1) {
                // Skipping small movement
                return;
            }
        }

        setCurrentLocation(newLocation);
        setAccuracy(newLocation.accuracy);
        setSpeed(newLocation.speed || 0);
        
        // Update location history (keep last 100 points)
        setLocationHistory(prev => {
            const updated = [...prev, newLocation].slice(-100);
            return updated;
        });

        // Send location immediately
        sendLocation(newLocation);
        lastSentLocationRef.current = newLocation;
    };

    // Handle position error
    const handlePositionError = (error) => {
        let errorMessage = 'Unknown location error';
        
        switch (error.code) {
            case error.PERMISSION_DENIED:
                errorMessage = 'Location access denied by user';
                break;
            case error.POSITION_UNAVAILABLE:
                errorMessage = 'Location information unavailable';
                break;
            case error.TIMEOUT:
                errorMessage = 'Location request timed out';
                break;
        }
        
        setError(errorMessage);
        // Location error
        toast.error(errorMessage);
    };

    // Start GPS tracking
    const startTracking = async () => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by this browser');
            toast.error('Geolocation not supported');
            return;
        }

        try {
            // Get device info
            await getDeviceInfo();

            const options = {
                enableHighAccuracy,
                timeout: 10000,
                maximumAge: 1000
            };

            // Start watching position
            watchIdRef.current = navigator.geolocation.watchPosition(
                handlePositionUpdate,
                handlePositionError,
                options
            );

            // Send queued locations periodically
            intervalRef.current = setInterval(() => {
                if (locationQueueRef.current.length > 0) {
                    sendLocation(null, true); // Send as batch
                }
            }, trackingInterval * 2); // Send batch less frequently

            setIsTracking(true);
            setError(null);
            toast.success('GPS tracking started');
            
        } catch {
            setError('Failed to start GPS tracking');
            toast.error('Failed to start GPS tracking');
        }
    };

    // Stop GPS tracking
    const stopTracking = () => {
        if (watchIdRef.current) {
            navigator.geolocation.clearWatch(watchIdRef.current);
            watchIdRef.current = null;
        }

        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        // Send any remaining queued locations
        if (locationQueueRef.current.length > 0) {
            sendLocation(null, true);
        }

        setIsTracking(false);
        toast.success('GPS tracking stopped');
    };

    // Auto-start tracking if enabled
    useEffect(() => {
        if (enableBackground && userId) {
            startTracking();
        }

        return () => {
            stopTracking();
        };
    }, [userId, enableBackground]);

    // Update device info periodically
    useEffect(() => {
        const deviceInfoInterval = setInterval(getDeviceInfo, 30000); // Every 30 seconds
        return () => clearInterval(deviceInfoInterval);
    }, []);

    return (
        <div className="gps-tracker bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">GPS Tracking</h3>
                <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${
                        isTracking ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                    }`}></div>
                    <span className={`text-sm font-medium ${
                        isTracking ? 'text-green-600' : 'text-gray-500'
                    }`}>
                        {isTracking ? 'Active' : 'Inactive'}
                    </span>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-sm font-medium text-red-800">Error</h3>
                            <div className="mt-2 text-sm text-red-700">
                                {error}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-gray-50 rounded-md p-3">
                    <div className="text-sm text-gray-500">Current Location</div>
                    <div className="text-sm font-medium text-gray-900">
                        {currentLocation ? (
                            `${currentLocation.latitude.toFixed(6)}, ${currentLocation.longitude.toFixed(6)}`
                        ) : (
                            'No location'
                        )}
                    </div>
                </div>
                
                <div className="bg-gray-50 rounded-md p-3">
                    <div className="text-sm text-gray-500">Accuracy</div>
                    <div className="text-sm font-medium text-gray-900">
                        {accuracy ? `±${Math.round(accuracy)}m` : 'N/A'}
                    </div>
                </div>

                <div className="bg-gray-50 rounded-md p-3">
                    <div className="text-sm text-gray-500">Speed</div>
                    <div className="text-sm font-medium text-gray-900">
                        {speed ? `${(speed * 3.6).toFixed(1)} km/h` : '0 km/h'}
                    </div>
                </div>

                <div className="bg-gray-50 rounded-md p-3">
                    <div className="text-sm text-gray-500">Last Update</div>
                    <div className="text-sm font-medium text-gray-900">
                        {lastUpdate ? lastUpdate.toLocaleTimeString() : 'Never'}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-gray-50 rounded-md p-3">
                    <div className="text-sm text-gray-500">Battery Level</div>
                    <div className="text-sm font-medium text-gray-900">
                        {batteryLevel ? `${batteryLevel}%` : 'Unknown'}
                    </div>
                </div>
                
                <div className="bg-gray-50 rounded-md p-3">
                    <div className="text-sm text-gray-500">Network</div>
                    <div className="text-sm font-medium text-gray-900">
                        {networkType}
                    </div>
                </div>
            </div>

            <div className="flex space-x-3">
                {!isTracking ? (
                    <button
                        onClick={startTracking}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
                    >
                        Start Tracking
                    </button>
                ) : (
                    <button
                        onClick={stopTracking}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
                    >
                        Stop Tracking
                    </button>
                )}
            </div>

            <div className="mt-4 text-xs text-gray-500">
                <div>Tracking Points: {locationHistory.length}</div>
                <div>Queue: {locationQueueRef.current.length} pending</div>
                <div>Interval: {trackingInterval / 1000}s</div>
            </div>
        </div>
    );
};

export default GPSTracker;