import React, { createContext, useEffect, useState } from 'react';

// Create context
const AuthContext = createContext(null);

// AuthProvider component
function AuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null
  });

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        // Dynamic imports to prevent circular dependencies
        const { useAuthStore } = await import('../store/authStore');
        const { initializePersistence } = await import('../store/persistence');
        
        if (!mounted) return;

        // Initialize persistence
        initializePersistence();
        
        // Get auth store state
        const store = useAuthStore.getState();
        
        // Handle URL parameters for impersonation
        const urlParams = new URLSearchParams(window.location.search);
        const impersonationToken = urlParams.get('impersonationToken');
        const impersonationUserStr = urlParams.get('impersonationUser');
        const originalAdminToken = urlParams.get('originalAdminToken');
        
        if (impersonationToken && impersonationUserStr && originalAdminToken) {
          try {
            const impersonationUser = JSON.parse(impersonationUserStr);
            store.startImpersonation(impersonationToken, impersonationUser, originalAdminToken);
            
            // Clean up URL
            const newUrl = window.location.pathname;
            window.history.replaceState({}, document.title, newUrl);
          } catch (error) {
            // Error parsing impersonation data
          }
        } else {
          store.checkImpersonation();
        }

        // Auto-sync authentication state
        store.autoSync();
        
        // Check session validity
        if (store.isAuthenticated && store.user) {
          const sessionValid = store.refreshSession();
          
          if (sessionValid) {
            // Initialize real-time sync
            try {
              const { initializeRealTimeSync } = await import('../store/realTimeSync');
              initializeRealTimeSync();
            } catch (syncError) {
              // Real-time sync failed
            }
          }
        }

        // Subscribe to auth store changes
        const unsubscribe = useAuthStore.subscribe((state) => {
          if (mounted) {
            setAuthState({
              user: state.user,
              isAuthenticated: state.isAuthenticated,
              isLoading: false,
              error: null
            });
          }
        });

        // Set initial state
        setAuthState({
          user: store.user,
          isAuthenticated: store.isAuthenticated,
          isLoading: false,
          error: null
        });

        return () => {
          unsubscribe();
        };

      } catch (error) {
        // Auth initialization error
        if (mounted) {
          setAuthState(prev => ({
            ...prev,
            isLoading: false,
            error: error.message
          }));
        }
      }
    };

    initializeAuth();

    return () => {
      mounted = false;
    };
  }, []);

  // Loading state
  if (authState.isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (authState.error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{authState.error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>
      </div>
    );
  }

  // Context value with methods
  const contextValue = {
    user: authState.user,
    isAuthenticated: authState.isAuthenticated,
    // Fixed login method - no longer makes API call, just updates store
    login: async (userData, token) => {
      try {
        const { useAuthStore } = await import('../store/authStore');
        
        // Validate inputs
        if (!userData || !token) {
          throw new Error('Missing user data or token');
        }

        // Call store login with user data and token
        useAuthStore.getState().login(userData, token);
        
        // Login successful, store updated
        return { user: userData, token };
      } catch (error) {
        // Login context error
        throw error;
      }
    },
    logout: async () => {
      const { useAuthStore } = await import('../store/authStore');
      return useAuthStore.getState().logout();
    }
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// Export both the context and provider
export { AuthContext };
export default AuthProvider;