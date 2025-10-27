// src/utils/authDebug.js
import { useAuthStore } from "../store/authStore";

/**
 * Debug authentication state
 */
export const debugAuthState = () => {
  const state = useAuthStore.getState();
  console.log("🔐 Auth State Debug:", {
    isAuthenticated: state.isAuthenticated,
    user: state.user,
    token: state.token ? `${state.token.substring(0, 20)}...` : null,
    tokenExpiry: state.tokenExpiry,
    permissions: state.permissions,
    lastActivity: state.lastActivity,
    isImpersonating: state.isImpersonating,
    impersonatedUser: state.impersonatedUser,
    localStorage: {
      token: localStorage.getItem('token') ? `${localStorage.getItem('token').substring(0, 20)}...` : null,
      user: localStorage.getItem('user'),
      tokenExpiry: localStorage.getItem('tokenExpiry')
    }
  });
  return state;
};

/**
 * Test API call with detailed logging
 */
export const testApiCall = async (endpoint = "/api/users") => {
  try {
    const state = useAuthStore.getState();
    console.log("📡 Testing API call to:", endpoint);
    
    if (!state.isAuthenticated || !state.token) {
      console.error("❌ Not authenticated or missing token");
      return { error: "Not authenticated" };
    }
    
    const response = await fetch(`http://localhost:5051${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${state.token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log("📡 API Response:", {
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries())
    });
    
    const data = await response.json();
    console.log("📡 API Data:", data);
    return { response, data };
  } catch (error) {
    console.error("📡 API Call Error:", error);
    return { error };
  }
};

/**
 * Validate token format
 */
export const validateTokenFormat = (token = null) => {
  const state = useAuthStore.getState();
  const tokenToCheck = token || state.token || localStorage.getItem('token');
  
  if (!tokenToCheck) {
    console.error("❌ No token provided or found");
    return false;
  }
  
  try {
    const parts = tokenToCheck.split('.');
    const isValid = parts.length === 3;
    console.log("🎫 Token Format Validation:", {
      valid: isValid,
      parts: parts.length,
      payload: isValid ? JSON.parse(atob(parts[1])) : null
    });
    return isValid;
  } catch (error) {
    console.error("🎫 Token Format Error:", error);
    return false;
  }
};

/**
 * Analyze specific token
 */
export const analyzeToken = (token) => {
  if (!token) {
    console.error("❌ No token provided");
    return null;
  }
  
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      console.error("❌ Invalid token format");
      return null;
    }
    
    const header = JSON.parse(atob(parts[0]));
    const payload = JSON.parse(atob(parts[1]));
    const signature = parts[2];
    
    console.log("🎫 Token Analysis:", {
      header,
      payload,
      signature: `${signature.substring(0, 20)}...`,
      expiry: payload.exp ? new Date(payload.exp * 1000) : null,
      expired: payload.exp ? Date.now() > (payload.exp * 1000) : null
    });
    
    return { header, payload, signature };
  } catch (error) {
    console.error("🎫 Token Analysis Error:", error);
    return null;
  }
};

export default {
  debugAuthState,
  testApiCall,
  validateTokenFormat,
  analyzeToken
};