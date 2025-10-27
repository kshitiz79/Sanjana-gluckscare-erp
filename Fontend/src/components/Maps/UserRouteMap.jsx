import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    GoogleMap,
    Polyline,
    InfoWindow,
    OverlayView,
    Circle
} from '@react-google-maps/api';
import { FiMapPin, FiClock, FiActivity, FiNavigation2, FiPause, FiMinimize2, FiMaximize2, FiX } from 'react-icons/fi';
import BASE_URL from './../../BaseUrl/baseUrl';

const UserRouteMap = ({
    userId,
    currentLocation, // Pass current location from parent
    timeRange = '1h',
    selectedDate,
    height = '600px',
    className = '',
    showStops = true,
    snapToRoads = true,
}) => {
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPoint, setSelectedPoint] = useState(null);
    const [error, setError] = useState(null);
    const [isGoogleMapsReady, setIsGoogleMapsReady] = useState(false);
    const [isStatsMinimized, setIsStatsMinimized] = useState(false);

    // Check if Google Maps is ready
    useEffect(() => {
        const checkGoogleMaps = () => {
            if (window.google && window.google.maps && window.google.maps.Map) {
                setIsGoogleMapsReady(true);
                return true;
            }
            return false;
        };

        // Check immediately
        if (checkGoogleMaps()) {
            return;
        }

        // Listen for Google Maps loaded event
        const handleGoogleMapsLoaded = () => {
            if (checkGoogleMaps()) {
                window.removeEventListener('google-maps-loaded', handleGoogleMapsLoaded);
            }
        };

        window.addEventListener('google-maps-loaded', handleGoogleMapsLoaded);

        // Fallback: check periodically
        const interval = setInterval(() => {
            if (checkGoogleMaps()) {
                clearInterval(interval);
                window.removeEventListener('google-maps-loaded', handleGoogleMapsLoaded);
            }
        }, 100);

        return () => {
            clearInterval(interval);
            window.removeEventListener('google-maps-loaded', handleGoogleMapsLoaded);
        };
    }, []);

    // Fetch user location history
    useEffect(() => {
        if (!userId) return;

        const fetchUserRoute = async () => {
            setLoading(true);
            setError(null);
            
            try {
                // Calculate time range
                const endTime = selectedDate ? new Date(selectedDate) : new Date();
                const startTime = new Date(endTime);
                
                switch (timeRange) {
                    case '1h':
                        startTime.setHours(startTime.getHours() - 1);
                        break;
                    case '6h':
                        startTime.setHours(startTime.getHours() - 6);
                        break;
                    case '24h':
                        startTime.setHours(startTime.getHours() - 24);
                        break;
                    case '7d':
                        startTime.setDate(startTime.getDate() - 7);
                        break;
                }

                const params = new URLSearchParams({
                    startDate: startTime.toISOString(),
                    endDate: endTime.toISOString(),
                    limit: '1000', // Get more points for better route rendering
                    includeAnalytics: 'false' // Skip analytics for faster response
                });

                const response = await fetch(
                    `${BASE_URL}/api/locations/admin/user-history/${userId}?${params}`,
                    {
                        headers: {
                            'Authorization': `Bearer ${localStorage.getItem('token')}`,
                            'Content-Type': 'application/json'
                        }
                    }
                );

                if (response.ok) {
                    const data = await response.json();

                    // Handle the correct API response structure
                    const locationHistory = data.data?.locations || [];
                    
                    const processedLocations = locationHistory
                        .filter(loc => loc.latitude && loc.longitude)
                        .map(loc => ({
                            lat: parseFloat(loc.latitude),
                            lng: parseFloat(loc.longitude),
                            timestamp: loc.timestamp,
                            speed: loc.speed || 0,
                            accuracy: loc.accuracy,
                            isStop: false
                        }))
                        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

                    // If no history, try to get current location
                    if (processedLocations.length === 0 && currentLocation?.lat && currentLocation?.lng) {
                        processedLocations.push({
                            lat: parseFloat(currentLocation.lat),
                            lng: parseFloat(currentLocation.lng),
                            timestamp: currentLocation.timestamp || new Date(),
                            speed: currentLocation.speed || 0,
                            accuracy: currentLocation.accuracy,
                            isStop: false,
                            isCurrent: true
                        });
                    }

                    setLocations(processedLocations);
                } else {
                    const errorData = await response.json();
                    setError(`Failed to fetch location data: ${errorData.message || response.status}`);
                    
                    // Still show current location if available
                    if (currentLocation?.lat && currentLocation?.lng) {
                        setLocations([{
                            lat: parseFloat(currentLocation.lat),
                            lng: parseFloat(currentLocation.lng),
                            timestamp: currentLocation.timestamp || new Date(),
                            speed: currentLocation.speed || 0,
                            accuracy: currentLocation.accuracy,
                            isStop: false,
                            isCurrent: true
                        }]);
                    }
                }
            } catch (error) {
                setError(error.message);
                
                // Still show current location on error
                if (currentLocation?.lat && currentLocation?.lng) {
                    setLocations([{
                        lat: parseFloat(currentLocation.lat),
                        lng: parseFloat(currentLocation.lng),
                        timestamp: currentLocation.timestamp || new Date(),
                        speed: currentLocation.speed || 0,
                        accuracy: currentLocation.accuracy,
                        isStop: false,
                        isCurrent: true
                    }]);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchUserRoute();
    }, [userId, timeRange, selectedDate, showStops, snapToRoads, currentLocation]);

    // Create path coordinates
    const pathCoordinates = useMemo(() => {
        return locations.filter(loc => !loc.isStop).map(loc => ({ lat: loc.lat, lng: loc.lng }));
    }, [locations]);

    // Calculate map bounds and center
    const { mapCenter, bounds } = useMemo(() => {
        if (locations.length === 0) {
            // If no locations but we have current location, center on it
            if (currentLocation?.lat && currentLocation?.lng) {
                return { 
                    mapCenter: { 
                        lat: parseFloat(currentLocation.lat), 
                        lng: parseFloat(currentLocation.lng) 
                    },
                    bounds: null 
                };
            }
            return { 
                mapCenter: { lat: 25.5941, lng: 85.1376 }, // Default to Patna
                bounds: null 
            };
        }
        
        if (locations.length === 1) {
            return {
                mapCenter: { lat: locations[0].lat, lng: locations[0].lng },
                bounds: null
            };
        }
        
        if (typeof window !== 'undefined' && window.google) {
            const bounds = new window.google.maps.LatLngBounds();
            locations.forEach(loc => {
                bounds.extend(new window.google.maps.LatLng(loc.lat, loc.lng));
            });
            
            return {
                mapCenter: bounds.getCenter(),
                bounds: bounds
            };
        }
        
        return {
            mapCenter: { lat: locations[0].lat, lng: locations[0].lng },
            bounds: null
        };
    }, [locations, currentLocation]);

    // Calculate route statistics
    const routeStats = useMemo(() => {
        if (locations.length < 2) return null;
        
        const movingPoints = locations.filter(loc => !loc.isStop);
        const stops = locations.filter(loc => loc.isStop);
        
        let totalDistance = 0;
        let totalTime = 0;
        let maxSpeed = 0;
        
        for (let i = 1; i < movingPoints.length; i++) {
            const dist = calculateDistance(
                movingPoints[i-1].lat, movingPoints[i-1].lng,
                movingPoints[i].lat, movingPoints[i].lng
            );
            totalDistance += dist;
            
            if (movingPoints[i].speed > maxSpeed) {
                maxSpeed = movingPoints[i].speed;
            }
        }
        
        if (movingPoints.length > 0) {
            const startTime = new Date(movingPoints[0].timestamp);
            const endTime = new Date(movingPoints[movingPoints.length - 1].timestamp);
            totalTime = (endTime - startTime) / (1000 * 60); // minutes
        }
        
        return {
            totalDistance: totalDistance.toFixed(2),
            totalTime: Math.round(totalTime),
            totalStops: stops.length,
            maxSpeed: (maxSpeed * 3.6).toFixed(1),
            avgSpeed: totalTime > 0 ? ((totalDistance / totalTime) * 60).toFixed(1) : 0
        };
    }, [locations]);

    // Custom marker component
    const CustomMarker = ({ position, type, data, onClick }) => {
        const getIcon = () => {
            switch (type) {
                case 'current':
                    return { color: '#10b981', icon: '📍', size: '30px' };
                case 'start':
                    return { color: '#10b981', icon: '▶', size: '40px' };
                case 'end':
                    return { color: '#ef4444', icon: '■', size: '40px' };
                case 'stop':
                    return { color: '#f59e0b', icon: '⏸', size: '35px' };
                case 'moving':
                    return { color: '#3b82f6', icon: '●', size: '20px' };
                default:
                    return { color: '#6b7280', icon: '●', size: '15px' };
            }
        };

        const { color, icon, size } = getIcon();

        return (
            <OverlayView
                position={position}
                mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
            >
                <div
                    style={{
                        position: 'absolute',
                        transform: 'translate(-50%, -100%)',
                        cursor: 'pointer',
                        fontSize: size,
                        color: color,
                        filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
                        animation: type === 'current' ? 'pulse 2s infinite' : 'none'
                    }}
                    onClick={() => onClick && onClick(data)}
                    title={type === 'stop' ? `Stop: ${data.duration} minutes` : ''}
                >
                    {icon}
                </div>
            </OverlayView>
        );
    };

    // Map load handler
    const onLoad = useCallback((mapInstance) => {
        if (bounds && locations.length > 1) {
            mapInstance.fitBounds(bounds);
        } else if (locations.length === 1) {
            mapInstance.setCenter({ lat: locations[0].lat, lng: locations[0].lng });
            mapInstance.setZoom(15);
        }
    }, [bounds, locations]);

    if (!isGoogleMapsReady) {
        return (
            <div className="flex items-center justify-center h-full bg-gray-100" style={{ height }}>
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading Google Maps...</p>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full bg-gray-100" style={{ height }}>
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading route data...</p>
                </div>
            </div>
        );
    }

    if (locations.length === 0) {
        // If we have current location, still show the map with current location
        if (currentLocation?.lat && currentLocation?.lng) {
            const currentLocationData = {
                lat: parseFloat(currentLocation.lat),
                lng: parseFloat(currentLocation.lng),
                timestamp: currentLocation.timestamp || new Date(),
                speed: currentLocation.speed || 0,
                accuracy: currentLocation.accuracy,
                isStop: false,
                isCurrent: true
            };
            
            return (
                <div className={`relative ${className}`} style={{ height }}>
                    <GoogleMap
                        mapContainerStyle={{ width: '100%', height: '100%' }}
                        center={{ lat: currentLocationData.lat, lng: currentLocationData.lng }}
                        zoom={15}
                        options={{
                            zoomControl: true,
                            streetViewControl: true,
                            mapTypeControl: true,
                            fullscreenControl: true,
                        }}
                    >
                        {/* Current location marker */}
                        <CustomMarker
                            position={{ lat: currentLocationData.lat, lng: currentLocationData.lng }}
                            type="current"
                            data={currentLocationData}
                            onClick={setSelectedPoint}
                        />
                        
                        {/* Info window */}
                        {selectedPoint && (
                            <InfoWindow
                                position={{ lat: selectedPoint.lat, lng: selectedPoint.lng }}
                                onCloseClick={() => setSelectedPoint(null)}
                            >
                                <div className="p-2 max-w-xs">
                                    <h4 className="font-semibold text-gray-900">
                                        Current Location
                                    </h4>
                                    <div className="mt-2 space-y-1 text-sm">
                                        <div className="flex items-center gap-2">
                                            <FiClock className="w-4 h-4" />
                                            <span>{new Date(selectedPoint.timestamp).toLocaleString()}</span>
                                        </div>
                                        <div className="text-xs text-gray-500 mt-1">
                                            Lat: {selectedPoint.lat.toFixed(6)}<br/>
                                            Lng: {selectedPoint.lng.toFixed(6)}
                                        </div>
                                    </div>
                                </div>
                            </InfoWindow>
                        )}
                    </GoogleMap>
                    
                    {/* Current location indicator */}
                    <div className="absolute top-4 right-4 bg-green-500 text-white rounded-lg shadow-lg px-3 py-2 text-sm">
                        📍 Current Location Only
                    </div>
                </div>
            );
        }
        
        return (
            <div className="flex items-center justify-center h-full bg-gray-100" style={{ height }}>
                <div className="text-center text-gray-600">
                    <FiMapPin className="w-16 h-16 mx-auto mb-4 opacity-30" />
                    <p>No location data found for this time period</p>
                    {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                </div>
            </div>
        );
    }

    return (
        <div className={`relative ${className}`} style={{ height }}>
            <style>{`
                @keyframes pulse {
                    0% { opacity: 1; transform: translate(-50%, -100%) scale(1); }
                    50% { opacity: 0.8; transform: translate(-50%, -100%) scale(1.1); }
                    100% { opacity: 1; transform: translate(-50%, -100%) scale(1); }
                }
            `}</style>
            
            <GoogleMap
                mapContainerStyle={{ width: '100%', height: '100%' }}
                center={mapCenter}
                zoom={locations.length === 1 ? 15 : 14}
                onLoad={onLoad}
                options={{
                    zoomControl: true,
                    streetViewControl: true,
                    mapTypeControl: true,
                    fullscreenControl: true,
                }}
            >
                {/* Draw polyline for routes with multiple points - ENHANCED VISIBILITY */}
                {pathCoordinates.length > 1 && (
                    <>
                        {/* Background line for better visibility */}
                        <Polyline
                            path={pathCoordinates}
                            options={{
                                geodesic: true,
                                strokeColor: '#ffffff',
                                strokeOpacity: 0.8,
                                strokeWeight: 8,
                                zIndex: 1
                            }}
                        />
                        {/* Main route line */}
                        <Polyline
                            path={pathCoordinates}
                            options={{
                                geodesic: true,
                                strokeColor: '#FF0000', // Bright red for maximum visibility
                                strokeOpacity: 1.0,
                                strokeWeight: 6,
                                zIndex: 2,
                                icons: [{
                                    icon: {
                                        path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                                        scale: 3,
                                        strokeColor: '#FF0000',
                                        fillColor: '#FF0000',
                                        fillOpacity: 1
                                    },
                                    offset: '0',
                                    repeat: '100px'
                                }]
                            }}
                        />
                    </>
                )}

                {/* Alternative: Draw route with speed-based colors - ENHANCED */}
                {pathCoordinates.length > 1 && snapToRoads && (
                    <>
                        {locations.slice(0, -1).map((location, index) => {
                            const nextLocation = locations[index + 1];
                            if (!nextLocation || location.isStop || nextLocation.isStop) return null;
                            
                            // Color based on speed with brighter colors
                            const speed = location.speed * 3.6; // Convert to km/h
                            let strokeColor = '#00FF00'; // Bright green for normal speed
                            if (speed > 50) strokeColor = '#FFA500'; // Bright orange for high speed
                            if (speed > 80) strokeColor = '#FF0000'; // Bright red for very high speed
                            if (speed < 5) strokeColor = '#808080'; // Gray for slow/stopped
                            
                            return (
                                <React.Fragment key={`segment-${index}`}>
                                    {/* Background line for better visibility */}
                                    <Polyline
                                        path={[
                                            { lat: location.lat, lng: location.lng },
                                            { lat: nextLocation.lat, lng: nextLocation.lng }
                                        ]}
                                        options={{
                                            geodesic: true,
                                            strokeColor: '#ffffff',
                                            strokeOpacity: 0.8,
                                            strokeWeight: 8,
                                            zIndex: 1
                                        }}
                                    />
                                    {/* Speed-colored segment */}
                                    <Polyline
                                        path={[
                                            { lat: location.lat, lng: location.lng },
                                            { lat: nextLocation.lat, lng: nextLocation.lng }
                                        ]}
                                        options={{
                                            geodesic: true,
                                            strokeColor: strokeColor,
                                            strokeOpacity: 1.0,
                                            strokeWeight: 6,
                                            zIndex: 2
                                        }}
                                    />
                                </React.Fragment>
                            );
                        })}
                    </>
                )}

                {/* Markers */}
                {locations.map((location, index) => {
                    let markerType = 'moving';
                    
                    if (location.isCurrent) {
                        markerType = 'current';
                    } else if (location.isStop) {
                        markerType = 'stop';
                    } else if (locations.length > 1) {
                        if (index === 0) markerType = 'start';
                        else if (index === locations.length - 1) markerType = 'end';
                    }

                    // Show all stops, but only sample moving points to avoid clutter
                    const shouldShowMarker = 
                        markerType !== 'moving' || 
                        locations.length === 1 ||
                        index % Math.max(1, Math.floor(locations.length / 20)) === 0;

                    if (!shouldShowMarker) return null;

                    return (
                        <CustomMarker
                            key={`marker-${index}`}
                            position={{ lat: location.lat, lng: location.lng }}
                            type={markerType}
                            data={location}
                            onClick={setSelectedPoint}
                        />
                    );
                })}

                {/* Accuracy circles */}
                {locations.map((location, index) => {
                    if (!location.accuracy || location.accuracy > 100) return null;
                    
                    return (
                        <Circle
                            key={`accuracy-${index}`}
                            center={{ lat: location.lat, lng: location.lng }}
                            radius={location.accuracy}
                            options={{
                                fillColor: '#3b82f6',
                                fillOpacity: 0.1,
                                strokeColor: '#3b82f6',
                                strokeOpacity: 0.3,
                                strokeWeight: 1,
                                zIndex: 999
                            }}
                        />
                    );
                })}

                {/* Info window */}
                {selectedPoint && (
                    <InfoWindow
                        position={{ lat: selectedPoint.lat, lng: selectedPoint.lng }}
                        onCloseClick={() => setSelectedPoint(null)}
                    >
                        <div className="p-2 max-w-xs">
                            <h4 className="font-semibold text-gray-900">
                                {selectedPoint.isCurrent ? 'Current Location' :
                                 selectedPoint.isStop ? `Stop - ${selectedPoint.stopType}` : 
                                 'Location Point'}
                            </h4>
                            <div className="mt-2 space-y-1 text-sm">
                                <div className="flex items-center gap-2">
                                    <FiClock className="w-4 h-4" />
                                    <span>{new Date(selectedPoint.timestamp).toLocaleString()}</span>
                                </div>
                                {selectedPoint.isStop && selectedPoint.duration && (
                                    <div className="flex items-center gap-2">
                                        <FiPause className="w-4 h-4" />
                                        <span>Duration: {selectedPoint.duration} minutes</span>
                                    </div>
                                )}
                                {!selectedPoint.isStop && selectedPoint.speed !== undefined && (
                                    <div className="flex items-center gap-2">
                                        <FiActivity className="w-4 h-4" />
                                        <span>Speed: {(selectedPoint.speed * 3.6).toFixed(1)} km/h</span>
                                    </div>
                                )}
                                <div className="text-xs text-gray-500 mt-1">
                                    Lat: {selectedPoint.lat.toFixed(6)}<br/>
                                    Lng: {selectedPoint.lng.toFixed(6)}
                                </div>
                            </div>
                        </div>
                    </InfoWindow>
                )}
            </GoogleMap>

            {/* Route statistics overlay - COLLAPSIBLE */}
            {routeStats && (
                <div className={`absolute top-4 left-4 bg-white rounded-lg shadow-lg transition-all duration-300 ${isStatsMinimized ? 'max-w-xs' : 'max-w-sm'}`}>
                    {/* Header with controls */}
                    <div className="flex items-center justify-between p-3 border-b border-gray-200">
                        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                            <FiNavigation2 className="w-4 h-4" />
                            Route Statistics
                        </h3>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setIsStatsMinimized(!isStatsMinimized)}
                                className="p-1 hover:bg-gray-100 rounded transition-colors"
                                title={isStatsMinimized ? "Expand" : "Minimize"}
                            >
                                {isStatsMinimized ? 
                                    <FiMaximize2 className="w-4 h-4 text-gray-600" /> : 
                                    <FiMinimize2 className="w-4 h-4 text-gray-600" />
                                }
                            </button>
                        </div>
                    </div>
                    
                    {/* Content - collapsible */}
                    {!isStatsMinimized && (
                        <div className="p-4">
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div>
                                    <div className="text-gray-500">Distance</div>
                                    <div className="font-semibold">{routeStats.totalDistance} km</div>
                                </div>
                                <div>
                                    <div className="text-gray-500">Duration</div>
                                    <div className="font-semibold">{routeStats.totalTime} min</div>
                                </div>
                                <div>
                                    <div className="text-gray-500">Avg Speed</div>
                                    <div className="font-semibold">{routeStats.avgSpeed} km/h</div>
                                </div>
                                <div>
                                    <div className="text-gray-500">Max Speed</div>
                                    <div className="font-semibold">{routeStats.maxSpeed} km/h</div>
                                </div>
                                {showStops && (
                                    <div className="col-span-2">
                                        <div className="text-gray-500">Stops</div>
                                        <div className="font-semibold">{routeStats.totalStops} stops</div>
                                    </div>
                                )}
                            </div>
                            <div className="mt-3 text-xs text-gray-500">
                                Time Range: {timeRange} | Points: {locations.length}
                            </div>
                            
                            {/* Speed legend for colored routes */}
                            {snapToRoads && pathCoordinates.length > 1 && (
                                <div className="mt-3 pt-3 border-t border-gray-200">
                                    <div className="text-xs font-medium text-gray-700 mb-2">Speed Legend:</div>
                                    <div className="flex flex-wrap gap-2 text-xs">
                                        <div className="flex items-center gap-1">
                                            <div className="w-4 h-1 bg-gray-500 rounded"></div>
                                            <span>&lt;5 km/h</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="w-4 h-1 bg-green-500 rounded"></div>
                                            <span>5-50 km/h</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="w-4 h-1 bg-orange-500 rounded"></div>
                                            <span>50-80 km/h</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="w-4 h-1 bg-red-500 rounded"></div>
                                            <span>&gt;80 km/h</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    
                    {/* Minimized view */}
                    {isStatsMinimized && (
                        <div className="p-3">
                            <div className="flex items-center justify-between text-sm">
                                <span className="font-medium">{routeStats.totalDistance} km</span>
                                <span className="text-gray-500">{routeStats.totalTime} min</span>
                                <span className="text-blue-600">{locations.length} pts</span>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Current location indicator */}
            {locations.length === 1 && locations[0].isCurrent && (
                <div className="absolute top-4 right-4 bg-green-500 text-white rounded-lg shadow-lg px-3 py-2 text-sm">
                    📍 Current Location Only
                </div>
            )}

            {/* Route path indicator */}
            {pathCoordinates.length > 1 && (
                <div className="absolute top-4 right-4 bg-blue-500 text-white rounded-lg shadow-lg px-3 py-2 text-sm">
                    🛣️ Route: {pathCoordinates.length} points
                </div>
            )}

            {/* Debug info for troubleshooting */}
            {import.meta.env.DEV && (
                <div className="absolute bottom-4 left-4 bg-black bg-opacity-75 text-white rounded-lg shadow-lg px-3 py-2 text-xs max-w-xs">
                    <div>Locations: {locations.length}</div>
                    <div>Path Points: {pathCoordinates.length}</div>
                    <div>Show Paths: {snapToRoads ? 'Speed-colored' : 'Single line'}</div>
                    <div>Time Range: {timeRange}</div>
                    {error && <div className="text-red-300">Error: {error}</div>}
                </div>
            )}
        </div>
    );
};

// Helper function to calculate distance
function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

export default UserRouteMap;