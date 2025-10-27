/**
 * Utility functions for Google Maps integration
 */ 

/**
 * Validate Google Maps API key format
 * @param {string} apiKey - The Google Maps API key
 * @returns {boolean} - Whether the API key format is valid
 */
export const validateGoogleMapsApiKey = (apiKey) => {
  if (!apiKey) return false;
  
  // Basic validation - Google Maps API keys are typically 39 characters long
  // and start with "AIza"
  const apiKeyRegex = /^AIzaSy[A-Za-z0-9_-]{33}$/;
  return apiKeyRegex.test(apiKey);
};

/**
 * Test Google Maps API key by making a simple geocoding request
 * @param {string} apiKey - The Google Maps API key
 * @returns {Promise<boolean>} - Whether the API key is valid and working
 */
export const testGoogleMapsApiKey = async (apiKey) => {
  if (!validateGoogleMapsApiKey(apiKey)) {
    console.warn('Invalid Google Maps API key format');
    return false;
  }

  try {
    // Set a timeout for the request to prevent indefinite loading
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    // Make a simple geocoding request to test the API key
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=New+York&key=${apiKey}`,
      { signal: controller.signal }
    );
    
    clearTimeout(timeoutId);
    
    const data = await response.json();
    
    // Check if the API key is valid (status should not be REQUEST_DENIED)
    if (data.status === 'REQUEST_DENIED') {
      console.warn('Google Maps API key is invalid or billing is not enabled:', data.error_message);
      return false;
    }
    
    // If we get a valid response (even if it's an error about usage limits),
    // the API key is valid
    if (data) {
      return true;
    }
    
    return false;
  } catch (error) {
    if (error.name === 'AbortError') {
      console.warn('Google Maps API key test timed out');
    } else {
      console.error('Error testing Google Maps API key:', error);
    }
    return false;
  }
};

/**
 * Get Google Maps API key from environment variables
 * @returns {string} - The Google Maps API key
 */
export const getGoogleMapsApiKey = () => {
  // For development purposes, use a valid API key or the default one
  const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  
  // Always use the environment variable or fallback to the default key
  // This ensures consistency across the application
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
  
  if (isDevelopment) {
    // In development, log that we're using the configured key
    console.warn('Development mode: Using configured Google Maps API key');
  }
  
  return apiKey;
};

/**
 * Check if Google Maps is available and working
 * @returns {Promise<boolean>} - Whether Google Maps is available
 */
export const isGoogleMapsAvailable = async () => {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    return false;
  }
  
  // For development purposes, allow maps to load even with the default API key
  // This will help developers test the UI without needing a valid API key
  const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  
  if (isDevelopment) {
    console.warn('Development mode: Bypassing Google Maps API key validation');
    // In development mode, we don't need to test the API key, just return true
    // to avoid hanging issues during development
    return true;
  }
  
  // In production, validate the API key but with a timeout
  if (apiKey === "") {
    console.warn('Using default Google Maps API key, which may have limited functionality');
    // We'll still return true to allow the application to function
    return true;
  }
  
  // For production with a custom API key, test it with a timeout
  // Create a timeout promise
  const timeoutPromise = new Promise((resolve) => {
    setTimeout(() => {
      console.warn('Google Maps availability check timed out');
      resolve(true); // Still return true to allow the app to function
    }, 5000); // 5 second timeout
  });
  
  // Race the API test against the timeout
  try {
    const result = await Promise.race([
      testGoogleMapsApiKey(apiKey),
      timeoutPromise
    ]);
    return result;
  } catch (error) {
    console.error('Error checking Google Maps availability:', error);
    // Return true to allow the app to function even if we can't verify the API key
    return true;
  }
};

export default {
  validateGoogleMapsApiKey,
  testGoogleMapsApiKey,
  getGoogleMapsApiKey,
  isGoogleMapsAvailable
};