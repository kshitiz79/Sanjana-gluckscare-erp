// src/store/authStore.js
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

const useAuthStore = create(
  persist(
    immer((set, get) => ({
      // State
      user: null,
      token: null,
      tokenExpiry: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      permissions: [],
      lastActivity: null,
      
      // Impersonation state
      isImpersonating: false,
      originalAdminToken: null,
      impersonatedUser: null,

      // Actions
      login: (userData, token) => {
        console.log('🔐 Login called with:', { userData, token });
        
        // Validate inputs
        if (!userData || !token) {
          console.error('Login failed: Missing userData or token', { userData: !!userData, token: !!token });
          return;
        }

        // Validate token format
        if (typeof token !== 'string') {
          console.error('Login failed: Token is not a string', { tokenType: typeof token });
          return;
        }

        // Extract token expiry
        let tokenExpiry = null;
        try {
          const parts = token.split('.');
          if (parts.length === 3) {
            const payload = JSON.parse(atob(parts[1]));
            tokenExpiry = payload.exp * 1000; // Convert to milliseconds
          } else {
            console.error('Login failed: Invalid token format', { tokenParts: parts.length });
            return;
          }
        } catch (error) {
          console.warn('Could not parse token expiry:', error);
          return;
        }

        set((state) => {
          state.user = userData;
          state.token = token.trim();
          state.tokenExpiry = tokenExpiry;
          state.isAuthenticated = true;
          state.error = null;
          state.lastActivity = Date.now();
          state.permissions = userData.permissions || [];
        });
        
        // Store in localStorage for backward compatibility
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', token.trim());
        if (tokenExpiry) {
          localStorage.setItem('tokenExpiry', tokenExpiry.toString());
        }
        
        console.log('✅ Login successful, auth state updated');
      },

      logout: () => {
        console.log('🚪 Logout called');
        set((state) => {
          state.user = null;
          state.token = null;
          state.tokenExpiry = null;
          state.isAuthenticated = false;
          state.error = null;
          state.permissions = [];
          state.lastActivity = null;
          state.isImpersonating = false;
          state.originalAdminToken = null;
          state.impersonatedUser = null;
        });
        
        // Clear localStorage
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        localStorage.removeItem('tokenExpiry');
        localStorage.removeItem('impersonationToken');
        localStorage.removeItem('impersonationUser');
        localStorage.removeItem('originalAdminToken');
        localStorage.removeItem('auth-store');
        localStorage.removeItem('redirectAfterLogin');
        
        console.log('✅ Logout successful, auth state cleared');
      },

      updateUser: (userData) => {
        set((state) => {
          state.user = { ...state.user, ...userData };
        });
        
        // Update localStorage
        const updatedUser = { ...get().user, ...userData };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      },

      setLoading: (loading) => {
        set((state) => {
          state.isLoading = loading;
        });
      },

      setError: (error) => {
        set((state) => {
          state.error = error;
        });
      },

      updateLastActivity: () => {
        set((state) => {
          state.lastActivity = Date.now();
        });
      },

      hasPermission: (permission) => {
        const { permissions, user } = get();
        
        // Admin has all permissions
        if (user?.role === 'Admin') return true;
        
        return permissions.includes(permission);
      },

      hasRole: (role) => {
        const { user } = get();
        return user?.role === role;
      },

      hasAnyRole: (roles) => {
        const { user } = get();
        return roles.includes(user?.role);
      },

      // Token validation
      isTokenExpired: () => {
        const { token, tokenExpiry } = get();
        if (!token || !tokenExpiry) return true;
        
        // Check if token expires within next 5 minutes (300 seconds)
        return Date.now() > (tokenExpiry - 300000);
      },

      validateToken: () => {
        const { token } = get();
        if (!token) return false;
        
        try {
          const parts = token.split('.');
          if (parts.length !== 3) return false;
          
          const payload = JSON.parse(atob(parts[1]));
          const now = Date.now() / 1000;
          
          return payload.exp && payload.exp > now;
        } catch (error) {
          console.error('Token validation error:', error);
          return false;
        }
      },

      // Session management
      isSessionValid: () => {
        const { lastActivity, isAuthenticated, token } = get();
        if (!isAuthenticated || !lastActivity || !token) {
          console.log('❌ Session invalid: missing auth data', { isAuthenticated, lastActivity: !!lastActivity, token: !!token });
          return false;
        }
        
        // Check token validity first
        if (!get().validateToken()) {
          console.log('❌ Session invalid: token validation failed');
          return false;
        }
        
        // Session expires after 8 hours of inactivity
        const SESSION_TIMEOUT = 8 * 60 * 60 * 1000;
        const isValid = Date.now() - lastActivity < SESSION_TIMEOUT;
        console.log('🕒 Session validity check:', { isValid, lastActivity, now: Date.now(), timeout: SESSION_TIMEOUT });
        return isValid;
      },

      refreshSession: () => {
        console.log('🔄 Refreshing session');
        if (get().isSessionValid()) {
          get().updateLastActivity();
          console.log('✅ Session refreshed');
          return true;
        } else {
          console.log('❌ Session invalid, logging out...');
          get().logout();
          return false;
        }
      },

      // Token refresh - Since backend doesn't have refresh endpoint, 
      // we'll handle expired tokens by logging out
      refreshToken: async () => {
        console.log('⚠️ Token refresh not available - redirecting to login');
        get().logout();
        throw new Error('Token expired. Please log in again.');
      },

      // Check if token needs refresh (within 5 minutes of expiry)
      needsTokenRefresh: () => {
        const { tokenExpiry } = get();
        if (!tokenExpiry) return false;
        
        const fiveMinutesFromNow = Date.now() + (5 * 60 * 1000);
        return tokenExpiry < fiveMinutesFromNow;
      },

      // Ensure valid token - logout if expired since refresh is not available
      ensureValidToken: async () => {
        const { isAuthenticated, validateToken, isTokenExpired } = get();
        
        if (!isAuthenticated) {
          throw new Error('Not authenticated');
        }
        
        if (!validateToken()) {
          console.log('❌ Token is invalid, logging out...');
          get().logout();
          throw new Error('Invalid token - logged out');
        }
        
        if (isTokenExpired()) {
          console.log('❌ Token is expired, logging out...');
          get().logout();
          throw new Error('Token expired - logged out');
        }
        
        return get().token;
      },

      // Synchronization methods
      syncWithLocalStorage: () => {
        const localToken = localStorage.getItem('token');
        const localUser = localStorage.getItem('user');
        const localTokenExpiry = localStorage.getItem('tokenExpiry');
        
        const { token, user, isAuthenticated } = get();
        
        console.log('🔄 Syncing with localStorage:', { localToken: !!localToken, localUser: !!localUser, token: !!token, user: !!user, isAuthenticated });
        
        // If localStorage has data but store doesn't, sync from localStorage
        if (localToken && localUser && (!isAuthenticated || !user || !token)) {
          try {
            const userData = JSON.parse(localUser);
            const expiry = localTokenExpiry ? parseInt(localTokenExpiry) : null;
            
            set((state) => {
              state.user = userData;
              state.token = localToken.trim();
              state.tokenExpiry = expiry;
              state.isAuthenticated = true;
              state.lastActivity = Date.now();
              state.permissions = userData.permissions || [];
            });
            
            console.log('✅ Synced auth state from localStorage');
            return true;
          } catch (error) {
            console.error('❌ Error syncing from localStorage:', error);
            get().clearCorruptedState();
            return false;
          }
        }
        
        // If store has data but localStorage doesn't, sync to localStorage
        if (isAuthenticated && user && token && (!localToken || !localUser)) {
          localStorage.setItem('token', token.trim());
          localStorage.setItem('user', JSON.stringify(user));
          if (get().tokenExpiry) {
            localStorage.setItem('tokenExpiry', get().tokenExpiry.toString());
          }
          console.log('✅ Synced auth state to localStorage');
          return true;
        }
        
        return false;
      },

      clearCorruptedState: () => {
        console.log('🧹 Clearing corrupted auth state...');
        
        // Clear store
        set((state) => {
          state.user = null;
          state.token = null;
          state.tokenExpiry = null;
          state.isAuthenticated = false;
          state.error = null;
          state.permissions = [];
          state.lastActivity = null;
          state.isImpersonating = false;
          state.originalAdminToken = null;
          state.impersonatedUser = null;
        });
        
        // Clear localStorage
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        localStorage.removeItem('tokenExpiry');
        localStorage.removeItem('impersonationToken');
        localStorage.removeItem('impersonationUser');
        localStorage.removeItem('originalAdminToken');
        localStorage.removeItem('auth-store');
      },

      detectStateInconsistency: () => {
        const localToken = localStorage.getItem('token');
        const localUser = localStorage.getItem('user');
        const { token, user, isAuthenticated } = get();
        
        const inconsistencies = [];
        
        // Check token inconsistency
        if (localToken !== token) {
          inconsistencies.push({
            type: 'TOKEN_MISMATCH',
            localStorage: !!localToken,
            store: !!token,
            message: 'Token mismatch between localStorage and store'
          });
        }
        
        // Check user inconsistency
        if (localUser && user) {
          try {
            const localUserObj = JSON.parse(localUser);
            if (localUserObj.id !== user.id) {
              inconsistencies.push({
                type: 'USER_MISMATCH',
                message: 'User ID mismatch between localStorage and store'
              });
            }
          } catch (error) {
            inconsistencies.push({
              type: 'USER_PARSE_ERROR',
              message: 'Could not parse user data from localStorage'
            });
          }
        }
        
        // Check authentication state inconsistency
        if ((!!localToken && !!localUser) !== isAuthenticated) {
          inconsistencies.push({
            type: 'AUTH_STATE_MISMATCH',
            localStorage: !!(localToken && localUser),
            store: isAuthenticated,
            message: 'Authentication state mismatch'
          });
        }
        
        return inconsistencies;
      },

      autoSync: () => {
        const inconsistencies = get().detectStateInconsistency();
        
        if (inconsistencies.length > 0) {
          console.warn('🔍 Auth state inconsistencies detected:', inconsistencies);
          
          // Attempt to resolve inconsistencies
          const syncResult = get().syncWithLocalStorage();
          
          if (!syncResult) {
            console.warn('⚠️ Could not resolve inconsistencies, clearing state');
            get().clearCorruptedState();
          }
          
          return inconsistencies;
        }
        
        return [];
      },

      // Impersonation methods
      startImpersonation: (impersonationToken, impersonatedUserData, originalToken) => {
        // Validate inputs
        if (!impersonationToken || !impersonatedUserData || !originalToken) {
          console.error('Start impersonation failed: Missing required data');
          return;
        }

        // Extract token expiry for impersonation token
        let tokenExpiry = null;
        try {
          const parts = impersonationToken.split('.');
          if (parts.length === 3) {
            const payload = JSON.parse(atob(parts[1]));
            tokenExpiry = payload.exp * 1000; // Convert to milliseconds
          }
        } catch (error) {
          console.warn('Could not parse impersonation token expiry:', error);
        }

        set((state) => {
          state.isImpersonating = true;
          state.originalAdminToken = originalToken;
          state.impersonatedUser = impersonatedUserData;
          state.user = impersonatedUserData;
          state.token = impersonationToken.trim();
          state.tokenExpiry = tokenExpiry;
          state.isAuthenticated = true;
          state.lastActivity = Date.now();
        });
        
        // Store impersonation data
        localStorage.setItem('impersonationToken', impersonationToken.trim());
        localStorage.setItem('impersonationUser', JSON.stringify(impersonatedUserData));
        localStorage.setItem('originalAdminToken', originalToken);
        localStorage.setItem('user', JSON.stringify(impersonatedUserData));
        localStorage.setItem('token', impersonationToken.trim());
        if (tokenExpiry) {
          localStorage.setItem('tokenExpiry', tokenExpiry.toString());
        }
      },

      stopImpersonation: () => {
        const { originalAdminToken } = get();
        
        if (originalAdminToken) {
          // Restore admin session
          set((state) => {
            state.isImpersonating = false;
            state.token = originalAdminToken;
            state.originalAdminToken = null;
            state.impersonatedUser = null;
            // Note: We don't restore admin user data here as we'd need to fetch it
            // The app should redirect to admin dashboard and refresh
          });
          
          // Clear impersonation data
          localStorage.removeItem('impersonationToken');
          localStorage.removeItem('impersonationUser');
          localStorage.removeItem('originalAdminToken');
          localStorage.setItem('token', originalAdminToken);
          
          return true;
        }
        return false;
      },

      // Check if currently impersonating
      checkImpersonation: () => {
        const impersonationToken = localStorage.getItem('impersonationToken');
        const impersonationUser = localStorage.getItem('impersonationUser');
        const originalAdminToken = localStorage.getItem('originalAdminToken');
        
        if (impersonationToken && impersonationUser && originalAdminToken) {
          try {
            const userData = JSON.parse(impersonationUser);
            
            // Extract token expiry for impersonation token
            let tokenExpiry = null;
            try {
              const parts = impersonationToken.split('.');
              if (parts.length === 3) {
                const payload = JSON.parse(atob(parts[1]));
                tokenExpiry = payload.exp * 1000; // Convert to milliseconds
              }
            } catch (error) {
              console.warn('Could not parse impersonation token expiry:', error);
            }

            set((state) => {
              state.isImpersonating = true;
              state.originalAdminToken = originalAdminToken;
              state.impersonatedUser = userData;
              state.user = userData;
              state.token = impersonationToken.trim();
              state.tokenExpiry = tokenExpiry;
              state.isAuthenticated = true;
              state.lastActivity = Date.now();
            });
            return true;
          } catch (error) {
            console.error('Error parsing impersonation data:', error);
            // Clear corrupted data
            localStorage.removeItem('impersonationToken');
            localStorage.removeItem('impersonationUser');
            localStorage.removeItem('originalAdminToken');
            localStorage.removeItem('tokenExpiry');
          }
        }
        return false;
      }
    })),
    {
      name: 'auth-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        tokenExpiry: state.tokenExpiry,
        isAuthenticated: state.isAuthenticated,
        permissions: state.permissions,
        lastActivity: state.lastActivity,
        isImpersonating: state.isImpersonating,
        originalAdminToken: state.originalAdminToken,
        impersonatedUser: state.impersonatedUser,
      }),
    }
  )
);

export { useAuthStore };