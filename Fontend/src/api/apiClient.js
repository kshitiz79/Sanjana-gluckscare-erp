// Fontend/src/api/apiClient.js
import BASE_URL from "../BaseUrl/baseUrl";
import { useAuthStore } from "../store/authStore";

/**
 * Unified API Client with consistent authentication handling
 * Replaces mixed fetch/axios usage with single authenticated client
 */
class APIClient {
  constructor() {
    this.baseURL = BASE_URL;
    this.retryAttempts = 1;
    this.isRefreshing = false;
    this.failedQueue = [];
  }

  /**
   * Get authentication token from store or localStorage
   */
  getAuthToken() {
    // Try to get from auth store first
    try {
      const store = useAuthStore.getState();
      if (store.token && typeof store.token === 'string') {
        return store.token.trim();
      }
    } catch (error) {
      // Could not access auth store
      console.warn('Could not access auth store:', error);
    }

    // Fallback to localStorage
    const token = localStorage.getItem('token');
    if (token && typeof token === 'string') {
      return token.trim();
    }
    
    return null;
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(token) {
    if (!token) return true;
    
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return true;
      
      const payload = JSON.parse(atob(parts[1]));
      const now = Date.now() / 1000;
      
      // Check if token expires within next 5 minutes (300 seconds)
      return payload.exp && (payload.exp - now) < 300;
    } catch (error) {
      // Error checking token expiration
      console.warn('Error checking token expiration:', error);
      return true;
    }
  }

  /**
   * Handle token expiration by logging out (no refresh endpoint available)
   */
  async handleTokenExpiration() {
    // Token expired, logging out user
    
    try {
      useAuthStore.getState().logout();
    } catch (error) {
      // Fallback to localStorage cleanup
      console.warn('Error during logout:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('tokenExpiry');
      localStorage.removeItem('auth-store');
    }
    
    // Redirect to login page
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  }

  /**
   * Create request headers with authentication
   */
  createHeaders(options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    const token = this.getAuthToken();
    if (token && !this.isTokenExpired(token)) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  /**
   * Log API request for debugging
   */
  logRequest(method, url, options = {}) {
    if (import.meta.env.DEV) {
      console.log(`📡 API Request: ${method} ${url}`, {
        headers: options.headers,
        hasToken: !!options.headers?.Authorization
      });
    }
  }

  /**
   * Log API response for debugging
   */
  logResponse(method, url, response) {
    if (import.meta.env.DEV) {
      console.log(`📡 API Response: ${method} ${url}`, {
        status: response.status,
        statusText: response.statusText
      });
    }
  }

  /**
   * Handle API errors with authentication recovery
   */
  async handleError(error, method, url) {
    console.error(`API Error: ${method} ${url}`, error);

    // If 401, handle token expiration by logging out
    if (error.status === 401) {
      console.log('Received 401 Unauthorized - handling token expiration');
      await this.handleTokenExpiration();
      throw new Error('Authentication failed. Please log in again.');
    }

    // Handle different error types
    if (error.status === 403) {
      throw new Error('You do not have permission to perform this action.');
    }

    if (error.status >= 500) {
      throw new Error('Server error. Please try again later.');
    }

    if (!navigator.onLine) {
      throw new Error('No internet connection. Please check your network.');
    }

    throw error;
  }

  /**
   * Core request method
   */
  async request(method, url, options = {}) {
    const fullUrl = url.startsWith('http') ? url : `${this.baseURL}${url}`;
    
    // Ensure valid token before request
    try {
      const store = useAuthStore.getState();
      
      if (store.isAuthenticated) {
        await store.ensureValidToken();
      }
    } catch (error) {
      // Could not ensure valid token
      // Continue with request, let the server handle invalid tokens
      console.warn('Could not ensure valid token:', error);
    }

    const requestOptions = {
      method: method.toUpperCase(),
      headers: this.createHeaders(options),
      ...options
    };

    // Add body for POST/PUT/PATCH requests
    if (options.body && typeof options.body === 'object') {
      requestOptions.body = JSON.stringify(options.body);
    }

    this.logRequest(method, fullUrl, requestOptions);

    try {
      const response = await fetch(fullUrl, requestOptions);
      
      let data;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      this.logResponse(method, fullUrl, response);

      if (!response.ok) {
        const error = new Error(data.message || data.msg || `HTTP ${response.status}: ${response.statusText}`);
        error.status = response.status;
        error.response = response;
        error.data = data;
        
        return this.handleError(error, method, fullUrl);
      }

      return data;
    } catch (error) {
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        const networkError = new Error('Network error. Please check your connection.');
        networkError.status = 0;
        throw networkError;
      }
      
      throw error;
    }
  }

  /**
   * GET request
   */
  async get(url, options = {}) {
    return this.request('GET', url, options);
  }

  /**
   * POST request
   */
  async post(url, data = null, options = {}) {
    return this.request('POST', url, {
      ...options,
      body: data
    });
  }

  /**
   * PUT request
   */
  async put(url, data = null, options = {}) {
    return this.request('PUT', url, {
      ...options,
      body: data
    });
  }

  /**
   * PATCH request
   */
  async patch(url, data = null, options = {}) {
    return this.request('PATCH', url, {
      ...options,
      body: data
    });
  }

  /**
   * DELETE request
   */
  async delete(url, options = {}) {
    return this.request('DELETE', url, options);
  }

  /**
   * Upload file with authentication
   */
  async upload(url, formData, options = {}) {
    const token = this.getAuthToken();
    
    const headers = {};
    if (token && !this.isTokenExpired(token)) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const requestOptions = {
      method: 'POST',
      headers: {
        ...headers,
        ...options.headers
      },
      body: formData
    };

    const fullUrl = url.startsWith('http') ? url : `${this.baseURL}${url}`;
    
    try {
      const response = await fetch(fullUrl, requestOptions);
      
      if (!response.ok) {
        const error = new Error(`Upload failed: ${response.statusText}`);
        error.status = response.status;
        throw error;
      }

      return await response.json();
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  }
}

// Create singleton instance
const apiClient = new APIClient();

export default apiClient;

// Export convenience methods
export const { get, post, put, patch, delete: del, upload } = apiClient;