// src/hooks/useLocationTracking.js
import { useEffect, useRef, useCallback } from 'react';
import { locationApi } from '../api/locationApi';

const useLocationTracking = (user, options = {}) => {
  const watchIdRef = useRef(null);
  const lastLocationRef = useRef(null);
  const sendIntervalRef = useRef(null);
  
  const {
    enableHighAccuracy = true,
    maximumAge = 10000,
    timeout = 15000,
    minDistance = 10, // Minimum distance in meters before sending update
    sendInterval = 30000, // Send location every 30 seconds
    onLocationUpdate = null,
    onError = null
  } = options;

  // Calculate distance between two coordinates
  const calculateDistance = useCallback((lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // Distance in meters
  }, []);

  // Get additional device information
  const getDeviceInfo = useCallback(() => {
    const getBatteryLevel = async () => {
      if ('getBattery' in navigator) {
        try {
          const battery = await navigator.getBattery();
          return Math.round(battery.level * 100);
        } catch (error) {
          return null;
        }
      }
      return null;
    };

    const getNetworkType = () => {
      if ('connection' in navigator) {
        return navigator.connection.effectiveType || 'unknown';
      }
      return 'unknown';
    };

    return {
      getBatteryLevel,
      networkType: getNetworkType()
    };
  }, []);

  // Send location to server
  const sendLocationToServer = useCallback(async (position) => {
    if (!user?.id || !user?.name) return;

    try {
      const { coords } = position;
      const deviceInfo = getDeviceInfo();
      const batteryLevel = await deviceInfo.getBatteryLevel();

      const locationData = {
        userId: user.id,
        userName: user.name,
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy,
        altitude: coords.altitude,
        speed: coords.speed,
        heading: coords.heading,
        batteryLevel,
        networkType: deviceInfo.networkType,
        deviceId: localStorage.getItem('deviceId') || `device_${user.id}_${Date.now()}`
      };

      // Store device ID for future use
      if (!localStorage.getItem('deviceId')) {
        localStorage.setItem('deviceId', locationData.deviceId);
      }

      const response = await locationApi.sendLocation(locationData);
      
      if (onLocationUpdate) {
        onLocationUpdate({
          success: true,
          location: locationData,
          response: response.data
        });
      }

      console.log('Location sent successfully:', response.data);
    } catch (error) {
      console.error('Error sending location:', error);
      
      if (onError) {
        onError({
          type: 'SEND_ERROR',
          error: error.message,
          location: position.coords
        });
      }
    }
  }, [user, getDeviceInfo, onLocationUpdate, onError]);

  // Handle position update
  const handlePositionUpdate = useCallback((position) => {
    const { coords } = position;
    const currentLocation = {
      latitude: coords.latitude,
      longitude: coords.longitude,
      timestamp: Date.now()
    };

    // Check if we should send this location update
    let shouldSend = true;

    if (lastLocationRef.current) {
      const distance = calculateDistance(
        lastLocationRef.current.latitude,
        lastLocationRef.current.longitude,
        currentLocation.latitude,
        currentLocation.longitude
      );

      // Only send if moved more than minimum distance
      shouldSend = distance >= minDistance;
    }

    if (shouldSend) {
      sendLocationToServer(position);
      lastLocationRef.current = currentLocation;
    }
  }, [calculateDistance, minDistance, sendLocationToServer]);

  // Handle geolocation errors
  const handlePositionError = useCallback((error) => {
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

    console.error('Geolocation error:', errorMessage);
    
    if (onError) {
      onError({
        type: 'GEOLOCATION_ERROR',
        error: errorMessage,
        code: error.code
      });
    }
  }, [onError]);

  // Start location tracking
  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      console.error('Geolocation is not supported by this browser');
      if (onError) {
        onError({
          type: 'NOT_SUPPORTED',
          error: 'Geolocation is not supported by this browser'
        });
      }
      return;
    }

    if (!user?.id) {
      console.warn('User not available for location tracking');
      return;
    }

    // Stop any existing tracking
    stopTracking();

    // Start watching position
    watchIdRef.current = navigator.geolocation.watchPosition(
      handlePositionUpdate,
      handlePositionError,
      {
        enableHighAccuracy,
        maximumAge,
        timeout
      }
    );

    // Set up interval to send location periodically (even if not moved much)
    sendIntervalRef.current = setInterval(() => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          sendLocationToServer(position);
        },
        handlePositionError,
        {
          enableHighAccuracy,
          maximumAge,
          timeout
        }
      );
    }, sendInterval);

    console.log('Location tracking started for user:', user.name);
  }, [
    user,
    enableHighAccuracy,
    maximumAge,
    timeout,
    sendInterval,
    handlePositionUpdate,
    handlePositionError,
    sendLocationToServer
  ]);

  // Stop location tracking
  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    if (sendIntervalRef.current !== null) {
      clearInterval(sendIntervalRef.current);
      sendIntervalRef.current = null;
    }

    console.log('Location tracking stopped');
  }, []);

  // Auto-start tracking when user is available
  useEffect(() => {
    if (user?.id) {
      startTracking();
    }

    return () => {
      stopTracking();
    };
  }, [user?.id, startTracking, stopTracking]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, [stopTracking]);

  return {
    startTracking,
    stopTracking,
    isTracking: watchIdRef.current !== null
  };
};

export default useLocationTracking;