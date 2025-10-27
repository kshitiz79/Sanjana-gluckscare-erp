// Fontend/src/utils/authFix.js
import { useAuthStore } from '../store/authStore';

export const fixAuthIssues = async () => {
    // Attempting to fix auth issues

    const store = useAuthStore.getState();
    const localToken = localStorage.getItem('token');
    const localUser = localStorage.getItem('user');

    // Current store state checked

    // LocalStorage state checked

    // If localStorage has data but store doesn't, sync them
    if (localToken && localUser && (!store.isAuthenticated || !store.user)) {
        try {
            const user = JSON.parse(localUser);
            // Syncing localStorage to store

            // Ensure we have both user and token before calling login
            if (user && localToken) {
                store.login(user, localToken);
            } else {
                // Missing user or token data for sync
                return false;
            }

            // Initialize real-time sync after successful auth sync
            setTimeout(async () => {
                try {
                    const { initializeRealTimeSync } = await import('../store/realTimeSync');
                    initializeRealTimeSync();
                    // Real-time sync initialized after auth fix
                } catch (error) {
                    // Could not initialize real-time sync
                }
            }, 500);

            // Auth state synced successfully
            return true;
        } catch (error) {
            // Error syncing auth state
            return false;
        }
    }

    // If store has data but localStorage doesn't, sync them
    if (store.isAuthenticated && store.user && store.token && (!localToken || !localUser)) {
        // Syncing store to localStorage
        localStorage.setItem('token', store.token);
        localStorage.setItem('user', JSON.stringify(store.user));
        // LocalStorage synced successfully
        return true;
    }

    // Check if token is expired using store method
    if (localToken) {
        if (!store.validateToken()) {
            // Token is invalid or expired, clearing auth state
            store.logout();
            return false;
        } else {
            // Token is still valid
            
            // Check if token is close to expiry
            if (store.needsTokenRefresh && store.needsTokenRefresh()) {
                // Token is close to expiry - user should re-login soon
                // Don't attempt refresh since backend doesn't support it
                // Just warn that token will expire soon
            }
            
            return true;
        }
    }

    // No auth issues found or unable to fix
    return false;
};

export const clearAuthAndReload = () => {
    // Clearing all auth data and reloading

    // Clear store
    useAuthStore.getState().logout();

    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('auth-store');

    // Reload page
    window.location.reload();
};

export const forceLogin = async (email, password) => {
    // Attempting force login

    try {
        const response = await fetch('http://localhost:5050/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        }); 

        const data = await response.json();

        if (response.ok && data.token && data.user) {
            // Login successful

            // Update store
            const store = useAuthStore.getState();
            store.login(data.user, data.token);

            // Initialize real-time sync after successful login
            setTimeout(async () => {
                try {
                    const { initializeRealTimeSync } = await import('../store/realTimeSync');
                    initializeRealTimeSync();
                    // Real-time sync initialized after login
                } catch (error) {
                    // Could not initialize real-time sync
                }
            }, 500);

            // Auth state updated
            return { success: true, data };
        } else {
            // Login failed
            return { success: false, error: data.msg || 'Login failed' };
        }
    } catch (error) {
        // Login error
        return { success: false, error: error.message };
    }
};