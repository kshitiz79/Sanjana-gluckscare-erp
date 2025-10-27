// src/store/userStore.js
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const useUserStore = create(
  immer((set, get) => ({
    // State
    users: new Map(),
    usersByRole: new Map(),
    currentUserProfile: null,
    isLoading: false,
    error: null,
    lastFetch: null,
    
    // Pagination & Filtering
    pagination: {
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    },
    filters: {
      role: '',
      status: '',
      search: '',
    },
    sortBy: 'createdAt',
    sortOrder: 'desc',

    // Actions
    setUsers: (users, pagination = null) => {
      set((state) => {
        // Convert array to Map for O(1) lookups
        state.users = new Map(users.map(user => [user._id, user]));
        
        if (pagination) {
          state.pagination = pagination;
        }
        
        state.lastFetch = Date.now();
        state.isLoading = false;
        state.error = null;
      });
    },

    addUser: (user) => {
      set((state) => {
        state.users.set(user._id, user);
        
        // Update role-based cache
        const roleUsers = state.usersByRole.get(user.role) || [];
        state.usersByRole.set(user.role, [...roleUsers, user]);
      });
    },

    updateUser: (userId, userData) => {
      set((state) => {
        const existingUser = state.users.get(userId);
        if (existingUser) {
          const updatedUser = { ...existingUser, ...userData };
          state.users.set(userId, updatedUser);
          
          // Update role-based cache if role changed
          if (userData.role && userData.role !== existingUser.role) {
            // Remove from old role
            const oldRoleUsers = state.usersByRole.get(existingUser.role) || [];
            state.usersByRole.set(
              existingUser.role, 
              oldRoleUsers.filter(u => u._id !== userId)
            );
            
            // Add to new role
            const newRoleUsers = state.usersByRole.get(userData.role) || [];
            state.usersByRole.set(userData.role, [...newRoleUsers, updatedUser]);
          }
        }
      });
    },

    removeUser: (userId) => {
      set((state) => {
        const user = state.users.get(userId);
        if (user) {
          state.users.delete(userId);
          
          // Remove from role-based cache
          const roleUsers = state.usersByRole.get(user.role) || [];
          state.usersByRole.set(
            user.role, 
            roleUsers.filter(u => u._id !== userId)
          );
        }
      });
    },

    setUsersByRole: (role, users) => {
      set((state) => {
        state.usersByRole.set(role, users);
        
        // Also update main users map
        users.forEach(user => {
          state.users.set(user._id, user);
        });
      });
    },

    setCurrentUserProfile: (profile) => {
      set((state) => {
        state.currentUserProfile = profile;
      });
    },

    setLoading: (loading) => {
      set((state) => {
        state.isLoading = loading;
      });
    },

    setError: (error) => {
      set((state) => {
        state.error = error;
        state.isLoading = false;
      });
    },

    setFilters: (filters) => {
      set((state) => {
        state.filters = { ...state.filters, ...filters };
        state.pagination.page = 1; // Reset to first page
      });
    },

    setPagination: (pagination) => {
      set((state) => {
        state.pagination = { ...state.pagination, ...pagination };
      });
    },

    setSorting: (sortBy, sortOrder = 'asc') => {
      set((state) => {
        state.sortBy = sortBy;
        state.sortOrder = sortOrder;
        state.pagination.page = 1; // Reset to first page
      });
    },

    // Getters
    getUserById: (userId) => {
      return get().users.get(userId);
    },

    getUsersByRole: (role) => {
      return get().usersByRole.get(role) || [];
    },

    getAllUsers: () => {
      return Array.from(get().users.values());
    },

    getFilteredUsers: () => {
      const { users, filters, sortBy, sortOrder } = get();
      let filteredUsers = Array.from(users.values());

      // Apply filters
      if (filters.role) {
        filteredUsers = filteredUsers.filter(user => user.role === filters.role);
      }
      
      if (filters.status) {
        filteredUsers = filteredUsers.filter(user => 
          filters.status === 'active' ? user.isActive : !user.isActive
        );
      }
      
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filteredUsers = filteredUsers.filter(user => 
          user.name?.toLowerCase().includes(searchLower) ||
          user.email?.toLowerCase().includes(searchLower) ||
          user.employeeId?.toLowerCase().includes(searchLower)
        );
      }

      // Apply sorting
      filteredUsers.sort((a, b) => {
        const aVal = a[sortBy];
        const bVal = b[sortBy];
        
        if (sortOrder === 'asc') {
          return aVal > bVal ? 1 : -1;
        } else {
          return aVal < bVal ? 1 : -1;
        }
      });

      return filteredUsers;
    },

    // Cache management
    isCacheValid: (maxAge = 5 * 60 * 1000) => { // 5 minutes default
      const { lastFetch } = get();
      return lastFetch && (Date.now() - lastFetch) < maxAge;
    },

    clearCache: () => {
      set((state) => {
        state.users.clear();
        state.usersByRole.clear();
        state.lastFetch = null;
      });
    },

    // Bulk operations
    bulkUpdateUsers: (updates) => {
      set((state) => {
        updates.forEach(({ userId, data }) => {
          const existingUser = state.users.get(userId);
          if (existingUser) {
            state.users.set(userId, { ...existingUser, ...data });
          }
        });
      });
    },

    bulkDeleteUsers: (userIds) => {
      set((state) => {
        userIds.forEach(userId => {
          const user = state.users.get(userId);
          if (user) {
            state.users.delete(userId);
            
            // Remove from role cache
            const roleUsers = state.usersByRole.get(user.role) || [];
            state.usersByRole.set(
              user.role,
              roleUsers.filter(u => u._id !== userId)
            );
          }
        });
      });
    }
  }))
);

export { useUserStore };