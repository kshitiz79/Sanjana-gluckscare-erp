// src/hooks/useAuth.js
import { useAuthStore } from '../store/authStore';
import { initializeRealTimeSync, disconnectRealTimeSync } from '../store/realTimeSync';
import { loginUser, emailLogin } from '../api/authApi';

export const useAuth = () => {
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login: storeLogin,
    logout: storeLogout,
    updateUser,
    setLoading,
    setError,
    hasPermission,
    hasRole,
    hasAnyRole,
    isSessionValid,
    refreshSession,
  } = useAuthStore();

  const login = async (credentials) => {
    setLoading(true);
    setError(null);

    try {
      let response;
      
      if (credentials.otp) {
        // OTP-based login
        response = await emailLogin(credentials.email, credentials.otp);
      } else {
        // Email/password login
        response = await loginUser(credentials.email, credentials.password);
      }

      if (response.token && response.user) {
        storeLogin(response.user, response.token);
        
        // Initialize real-time sync
        initializeRealTimeSync();
        
        return { success: true, user: response.user };
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      setError(error.message);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    // Disconnect real-time sync
    disconnectRealTimeSync();
    
    // Clear store
    storeLogout();
  };

  const checkSession = () => {
    if (!isAuthenticated) return false;
    
    return refreshSession();
  };

  return {
    // State
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    
    // Actions
    login,
    logout,
    updateUser,
    checkSession,
    
    // Permissions
    hasPermission,
    hasRole,
    hasAnyRole,
    
    // Session
    isSessionValid,
    refreshSession,
  };
};