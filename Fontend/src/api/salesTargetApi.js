// src/api/salesTargetApi.js
import axios from 'axios';
import BASE_URL from '../BaseUrl/baseUrl';

const API_BASE = `${BASE_URL}/api/sales-targets`;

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

export const salesTargetApi = {
  // Get all sales targets with filtering
  getAllTargets: (params = {}) => api.get('/', { params }),
  
  // Get sales target by ID
  getTargetById: (id) => api.get(`/${id}`),
  
  // Create new sales target
  createTarget: (data) => api.post('/', data),
  
  // Update sales target
  updateTarget: (id, data) => api.put(`/${id}`, data),
  
  // Delete sales target
  deleteTarget: (id) => api.delete(`/${id}`),
  
  // Get targets for specific user
  getTargetsByUser: (userId, params = {}) => api.get(`/user/${userId}`, { params }),
  
  // Get current user's targets
  getMyTargets: (params = {}) => api.get('/my-targets', { params }),
  
  // Update target achievement
  updateAchievement: (id, achievedAmount) => 
    api.patch(`/${id}/achievement`, { achievedAmount }),
  
  // Get dashboard data
  getDashboardData: () => api.get('/dashboard'),
};

export default salesTargetApi;