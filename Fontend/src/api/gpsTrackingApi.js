import axios from 'axios';
import BASE_URL from '../BaseUrl/baseUrl';

const API_BASE_URL = `${BASE_URL}/api/gps-tracking`;

// Create axios instance with default config
const gpsApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests
gpsApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
gpsApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// GPS Tracking API functions
export const gpsTrackingApi = {
  // Update single location
  updateLocation: async (locationData) => {
    const response = await gpsApi.post('/update', locationData);
    return response.data;
  },

  // Update batch locations
  updateLocationBatch: async (locations) => {
    const response = await gpsApi.post('/update-batch', { locations });
    return response.data;
  },

  // Get current location of a user
  getCurrentLocation: async (userId) => {
    const response = await gpsApi.get(`/current/${userId}`);
    return response.data;
  },

  // Get all active users' locations
  getAllActiveLocations: async (params = {}) => {
    const response = await gpsApi.get('/active', { params });
    return response.data;
  },

  // Get location history
  getLocationHistory: async (userId, params = {}) => {
    const response = await gpsApi.get(`/history/${userId}`, { params });
    return response.data;
  },

  // Get stop events
  getStopEvents: async (userId, params = {}) => {
    const response = await gpsApi.get(`/stops/${userId}`, { params });
    return response.data;
  },

  // Get analytics
  getAnalytics: async (params = {}) => {
    const response = await gpsApi.get('/analytics', { params });
    return response.data;
  },

  // Get queue statistics
  getQueueStats: async () => {
    const response = await gpsApi.get('/queue-stats');
    return response.data;
  },

  // Export location data
  exportData: async (filters = {}) => {
    const response = await gpsApi.post('/export', filters, {
      responseType: 'blob'
    });
    return response;
  },

  // Export location history
  exportHistory: async (userId, params = {}) => {
    const response = await gpsApi.post('/export-history', {
      userId,
      ...params
    }, {
      responseType: 'blob'
    });
    return response;
  }
};

export default gpsTrackingApi;