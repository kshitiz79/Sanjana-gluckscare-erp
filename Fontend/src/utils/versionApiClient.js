// src/utils/versionApiClient.js
// Version API Client for testing and integration

import BASE_URL from '../BaseUrl/baseUrl';

class VersionApiClient {
  constructor() {
    this.baseURL = BASE_URL;
    this.token = localStorage.getItem('token');
  }

  // Helper method to make API calls
  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}/api/version${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token || localStorage.getItem('token')}`,
        ...options.headers
      },
      ...options
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  // User Methods
  async submitVersionCheck(versionData) {
    return this.makeRequest('/check', {
      method: 'POST',
      body: JSON.stringify(versionData)
    });
  }

  async getVersionHistory(page = 1, limit = 10) {
    return this.makeRequest(`/history?page=${page}&limit=${limit}`);
  }

  async getLatestVersionCheck() {
    return this.makeRequest('/latest');
  }

  async updateVersionCheck(id, updateData) {
    return this.makeRequest(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData)
    });
  }

  // Admin Methods
  async getAllUsersVersionStatus(filters = {}) {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value);
      }
    });

    const queryString = params.toString();
    const endpoint = `/admin/users${queryString ? `?${queryString}` : ''}`;
    
    return this.makeRequest(endpoint);
  }

  async getUserVersionStatus(userId) {
    return this.makeRequest(`/admin/user/${userId}`);
  }

  async sendUpdateNotification(userIds, message, updateType = 'recommended') {
    return this.makeRequest('/admin/notify-update', {
      method: 'POST',
      body: JSON.stringify({
        userIds,
        message,
        updateType
      })
    });
  }

  async setAppConfiguration(config) {
    return this.makeRequest('/admin/config', {
      method: 'POST',
      body: JSON.stringify(config)
    });
  }

  // Utility Methods
  getDeviceInfo() {
    const userAgent = navigator.userAgent;
    let platform = 'web';
    let osVersion = 'Unknown';

    // Detect platform
    if (/Android/i.test(userAgent)) {
      platform = 'android';
      const match = userAgent.match(/Android\s([0-9\.]*)/);
      osVersion = match ? match[1] : 'Unknown';
    } else if (/iPhone|iPad|iPod/i.test(userAgent)) {
      platform = 'ios';
      const match = userAgent.match(/OS\s([0-9_]*)/);
      osVersion = match ? match[1].replace(/_/g, '.') : 'Unknown';
    }

    return {
      platform,
      osVersion,
      userAgent,
      deviceId: this.generateDeviceId()
    };
  }

  generateDeviceId() {
    // Generate a simple device ID for web (in real app, use proper device ID)
    let deviceId = localStorage.getItem('deviceId');
    if (!deviceId) {
      deviceId = 'web_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('deviceId', deviceId);
    }
    return deviceId;
  }

  compareVersions(version1, version2) {
    const v1Parts = version1.split('.').map(Number);
    const v2Parts = version2.split('.').map(Number);
    
    for (let i = 0; i < 3; i++) {
      if (v1Parts[i] < v2Parts[i]) return -1;
      if (v1Parts[i] > v2Parts[i]) return 1;
    }
    return 0;
  }

  // Test Methods (for development)
  async testVersionCheck() {
    console.log('🧪 Testing Version Check API...');
    
    try {
      const deviceInfo = this.getDeviceInfo();
      const testData = {
        currentVersion: '1.2.3',
        playStoreVersion: '1.3.0',
        buildNumber: '123',
        deviceInfo
      };

      console.log('📤 Submitting version check:', testData);
      const result = await this.submitVersionCheck(testData);
      console.log('✅ Version check result:', result);
      
      return result;
    } catch (error) {
      console.error('❌ Version check test failed:', error);
      throw error;
    }
  }

  async testAdminAPI() {
    console.log('🧪 Testing Admin API...');
    
    try {
      console.log('📤 Fetching all users version status...');
      const result = await this.getAllUsersVersionStatus({
        page: 1,
        limit: 10
      });
      console.log('✅ Admin API result:', result);
      
      return result;
    } catch (error) {
      console.error('❌ Admin API test failed:', error);
      throw error;
    }
  }
}

// Create singleton instance
const versionApiClient = new VersionApiClient();

// Export both the class and instance
export { VersionApiClient };
export default versionApiClient;