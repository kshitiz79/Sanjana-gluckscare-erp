import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import BASE_URL from '../BaseUrl/baseUrl';

const useGPSWebSocket = (userType = 'user', userId = null) => {
  const [isConnected, setIsConnected] = useState(false);
  const [activeUsers, setActiveUsers] = useState([]);
  const [lastLocationUpdate, setLastLocationUpdate] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    // Initialize socket connection
    socketRef.current = io(BASE_URL, {
      auth: { token },
      transports: ['websocket'],
      autoConnect: true
    });

    const socket = socketRef.current;

    // Connection event handlers
    socket.on('connect', () => {
      console.log('GPS WebSocket connected');
      setIsConnected(true);
      
      // Join the appropriate room
      socket.emit('join-location-tracking', {
        userType,
        userId
      });
      
      // Request initial data for admin users
      if (userType === 'admin') {
        socket.emit('get-all-active-users');
      }
    });

    socket.on('disconnect', () => {
      console.log('GPS WebSocket disconnected');
      setIsConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('GPS WebSocket connection error:', error);
      setIsConnected(false);
    });

    // GPS tracking event handlers
    socket.on('active-users-update', (data) => {
      console.log('Active users update received:', data);
      setActiveUsers(data.users || []);
    });

    socket.on('user-location-update', (locationData) => {
      console.log('User location update received:', locationData);
      setLastLocationUpdate(locationData);
      
      // Update the active users list with new location
      setActiveUsers(prev => 
        prev.map(user => 
          user.userId === locationData.userId 
            ? { ...user, ...locationData }
            : user
        )
      );
    });

    socket.on('real-time-location-update', (locationData) => {
      console.log('Real-time location update:', locationData);
      setLastLocationUpdate(locationData);
    });

    socket.on('user-stop-event', (stopData) => {
      console.log('User stop event:', stopData);
      // Handle stop events (could trigger notifications, UI updates, etc.)
    });

    socket.on('user-movement-event', (movementData) => {
      console.log('User movement event:', movementData);
      // Handle movement events
    });

    socket.on('location-error', (error) => {
      console.error('Location tracking error:', error);
    });

    socket.on('location-update-confirmed', (confirmation) => {
      console.log('Location update confirmed:', confirmation);
    });

    // Cleanup on unmount
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [userType, userId]);

  // Function to send location update
  const sendLocationUpdate = (locationData) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('location-update', locationData);
      return true;
    }
    return false;
  };

  // Function to request user location
  const requestUserLocation = (targetUserId) => {
    if (socketRef.current && isConnected && userType === 'admin') {
      socketRef.current.emit('get-user-location', { userId: targetUserId });
      return true;
    }
    return false;
  };

  // Function to request all active users
  const requestAllActiveUsers = () => {
    if (socketRef.current && isConnected && userType === 'admin') {
      socketRef.current.emit('get-all-active-users');
      return true;
    }
    return false;
  };

  // Function to send stop event
  const sendStopEvent = (stopData) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('stop-event', stopData);
      return true;
    }
    return false;
  };

  // Function to send movement event
  const sendMovementEvent = (movementData) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('movement-event', movementData);
      return true;
    }
    return false;
  };

  return {
    isConnected,
    activeUsers,
    lastLocationUpdate,
    sendLocationUpdate,
    requestUserLocation,
    requestAllActiveUsers,
    sendStopEvent,
    sendMovementEvent,
    socket: socketRef.current
  };
};

export default useGPSWebSocket;