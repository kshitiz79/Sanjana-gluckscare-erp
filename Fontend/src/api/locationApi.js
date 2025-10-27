// src/api/locationApi.js
import axios from 'axios';
import BASE_URL from '../BaseUrl/BaseUrl';

const API_BASE = `${BASE_URL}/api/locations`;

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const locationApi = {
  // Send location data
  sendLocation: (locationData) => 
    axios.post(API_BASE, locationData, {
      headers: { 'Content-Type': 'application/json' }
    }),
  
  // Get all locations - Simple approach
  getAllLocations: (params = {}) => 
    axios.get(API_BASE, { 
      params,
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }),
  
  // Get user's location history for a specific date
  getUserLocationHistory: (userId, date) => 
    api.get(`/history/${userId}`, { params: { date } }),
  
  // Get user's current location
  getUserCurrentLocation: (userId) => api.get(`/current/${userId}`),
  
  // Get all users with their current locations
  getAllUsersCurrentLocations: () => api.get('/users/current'),
  
  // Cleanup old location data
  cleanupLocationData: (days = 30) => 
    api.delete('/cleanup', { params: { days } }),
};

export default locationApi;