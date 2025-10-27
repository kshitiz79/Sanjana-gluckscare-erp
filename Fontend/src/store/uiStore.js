// src/store/uiStore.js
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

const useUIStore = create(
  persist(
    immer((set, get) => ({
      // State
      theme: 'light',
      sidebarCollapsed: false,
      sidebarWidth: 280,
      
      // Loading states
      globalLoading: false,
      loadingStates: new Map(),
      
      // Modals & Dialogs
      modals: new Map(),
      
      // Notifications/Toasts
      notifications: [],
      
      // Page states
      pageStates: new Map(),
      
      // Mobile responsiveness
      isMobile: false,
      screenSize: 'desktop',
      
      // Actions
      setTheme: (theme) => {
        set((state) => {
          state.theme = theme;
        });
      },

      toggleSidebar: () => {
        set((state) => {
          state.sidebarCollapsed = !state.sidebarCollapsed;
        });
      },

      setSidebarCollapsed: (collapsed) => {
        set((state) => {
          state.sidebarCollapsed = collapsed;
        });
      },

      setSidebarWidth: (width) => {
        set((state) => {
          state.sidebarWidth = width;
        });
      },

      // Loading management
      setGlobalLoading: (loading) => {
        set((state) => {
          state.globalLoading = loading;
        });
      },

      setLoading: (key, loading) => {
        set((state) => {
          if (loading) {
            state.loadingStates.set(key, true);
          } else {
            state.loadingStates.delete(key);
          }
        });
      },

      isLoading: (key) => {
        return get().loadingStates.has(key);
      },

      // Modal management
      openModal: (modalId, props = {}) => {
        set((state) => {
          state.modals.set(modalId, {
            isOpen: true,
            props,
            timestamp: Date.now(),
          });
        });
      },

      closeModal: (modalId) => {
        set((state) => {
          state.modals.delete(modalId);
        });
      },

      closeAllModals: () => {
        set((state) => {
          state.modals.clear();
        });
      },

      isModalOpen: (modalId) => {
        const modal = get().modals.get(modalId);
        return modal ? modal.isOpen : false;
      },

      getModalProps: (modalId) => {
        const modal = get().modals.get(modalId);
        return modal ? modal.props : {};
      },

      // Notification management
      addNotification: (notification) => {
        const id = Date.now().toString();
        const newNotification = {
          id,
          type: 'info',
          duration: 5000,
          ...notification,
          timestamp: Date.now(),
        };

        set((state) => {
          state.notifications.push(newNotification);
        });

        // Auto-remove after duration
        if (newNotification.duration > 0) {
          setTimeout(() => {
            get().removeNotification(id);
          }, newNotification.duration);
        }

        return id;
      },

      removeNotification: (id) => {
        set((state) => {
          state.notifications = state.notifications.filter(n => n.id !== id);
        });
      },

      clearNotifications: () => {
        set((state) => {
          state.notifications = [];
        });
      },

      // Page state management
      setPageState: (pageId, state) => {
        set((store) => {
          store.pageStates.set(pageId, {
            ...store.pageStates.get(pageId),
            ...state,
            lastUpdated: Date.now(),
          });
        });
      },

      getPageState: (pageId) => {
        return get().pageStates.get(pageId) || {};
      },

      clearPageState: (pageId) => {
        set((state) => {
          state.pageStates.delete(pageId);
        });
      },

      // Screen size management
      setScreenSize: (size) => {
        set((state) => {
          state.screenSize = size;
          state.isMobile = size === 'mobile' || size === 'tablet';
          
          // Auto-collapse sidebar on mobile
          if (state.isMobile && !state.sidebarCollapsed) {
            state.sidebarCollapsed = true;
          }
        });
      },

      // Utility methods
      showSuccess: (message, options = {}) => {
        return get().addNotification({
          type: 'success',
          message,
          ...options,
        });
      },

      showError: (message, options = {}) => {
        return get().addNotification({
          type: 'error',
          message,
          duration: 8000, // Longer duration for errors
          ...options,
        });
      },

      showWarning: (message, options = {}) => {
        return get().addNotification({
          type: 'warning',
          message,
          ...options,
        });
      },

      showInfo: (message, options = {}) => {
        return get().addNotification({
          type: 'info',
          message,
          ...options,
        });
      },

      // Confirmation dialogs
      showConfirmation: (options) => {
        const modalId = 'confirmation-' + Date.now();
        
        return new Promise((resolve) => {
          get().openModal(modalId, {
            type: 'confirmation',
            title: 'Confirm Action',
            message: 'Are you sure?',
            confirmText: 'Confirm',
            cancelText: 'Cancel',
            ...options,
            onConfirm: () => {
              get().closeModal(modalId);
              resolve(true);
            },
            onCancel: () => {
              get().closeModal(modalId);
              resolve(false);
            },
          });
        });
      },

      // Breadcrumb management
      setBreadcrumb: (breadcrumb) => {
        set((state) => {
          state.breadcrumb = breadcrumb;
        });
      },

      // Search state
      setGlobalSearch: (query) => {
        set((state) => {
          state.globalSearch = query;
        });
      },

      // Keyboard shortcuts
      shortcuts: new Map(),
      
      registerShortcut: (key, handler, description = '') => {
        set((state) => {
          state.shortcuts.set(key, { handler, description });
        });
      },

      unregisterShortcut: (key) => {
        set((state) => {
          state.shortcuts.delete(key);
        });
      },

      // Performance monitoring
      performanceMetrics: {
        pageLoadTimes: new Map(),
        apiCallTimes: new Map(),
      },

      recordPageLoad: (pageId, loadTime) => {
        set((state) => {
          state.performanceMetrics.pageLoadTimes.set(pageId, {
            loadTime,
            timestamp: Date.now(),
          });
        });
      },

      recordApiCall: (endpoint, duration) => {
        set((state) => {
          const calls = state.performanceMetrics.apiCallTimes.get(endpoint) || [];
          calls.push({
            duration,
            timestamp: Date.now(),
          });
          
          // Keep only last 10 calls per endpoint
          if (calls.length > 10) {
            calls.shift();
          }
          
          state.performanceMetrics.apiCallTimes.set(endpoint, calls);
        });
      },
    })),
    {
      name: 'ui-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        sidebarWidth: state.sidebarWidth,
      }),
    }
  )
);

export { useUIStore };