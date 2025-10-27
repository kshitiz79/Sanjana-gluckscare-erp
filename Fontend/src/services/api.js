// services/api.js
import BASE_URL from '../BaseUrl/baseUrl.js';
import { useAuthStore } from '../store/authStore.js';

// Centralized API service for handling authenticated requests
const api = {
  // Get authorization header
  getAuthHeader() {
    const { token } = useAuthStore.getState();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  },

  // Generic fetch wrapper with error handling
  async fetchWrapper(url, options = {}) {
    const defaultHeaders = {
      'Content-Type': 'application/json',
      ...this.getAuthHeader()
    };

    const config = {
      headers: defaultHeaders,
      ...options
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.msg || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Get all users
  async getUsers() {
    return this.fetchWrapper(`${BASE_URL}/api/users`);
  },

  // Get user locations with time range and pagination
  async getUserLocations(userId, params = {}) {
    const queryParams = new URLSearchParams();
    
    // Add all params to query string
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null) {
        queryParams.append(key, params[key]);
      }
    });
    
    const queryString = queryParams.toString();
    const url = `${BASE_URL}/api/locations/admin/user-history/${userId}${queryString ? `?${queryString}` : ''}`;
    
    console.log('Fetching user locations:', url);
    
    return this.fetchWrapper(url);
  },

  // Post route to snap to roads (if backend implements this)
  async postSnapRoute(points) {
    return this.fetchWrapper(`${BASE_URL}/api/snap-route`, {
      method: 'POST',
      body: JSON.stringify({ points })
    });
  },

  // Post location event (for testing or mobile app)
  async postLocationEvent(locationData) {
    return this.fetchWrapper(`${BASE_URL}/api/location-events`, {
      method: 'POST',
      body: JSON.stringify(locationData)
    });
  }
};

export default api;