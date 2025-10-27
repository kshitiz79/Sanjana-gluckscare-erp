// src/components/examples/StateManagementExample.jsx
import React, { useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useApiCache } from '../../hooks/useApiCache';
import { useForm } from '../../hooks/useForm';
import { useUserStore } from '../../store/userStore';
import { useUIStore } from '../../store/uiStore';
import { fetchAllUsers } from '../../api/userApi';

const StateManagementExample = () => {
  const { user, hasRole } = useAuth();
  const { showSuccess, showError } = useUIStore();
  
  // User store with caching
  const { users, setFilters, filters } = useUserStore();
  
  // API cache for users
  const {
    data: cachedUsers,
    isLoading,
    error,
    refetch
  } = useApiCache(
    'users:all',
    fetchAllUsers,
    {
      ttl: 10 * 60 * 1000, // 10 minutes
      onSuccess: (data) => {
        showSuccess('Users loaded successfully');
      },
      onError: (error) => {
        showError(`Failed to load users: ${error.message}`);
      }
    }
  );

  // Form management
  const userForm = useForm('create-user', {
    name: '',
    email: '',
    role: 'User',
  }, {
    validators: {
      name: (value) => !value ? 'Name is required' : null,
      email: (value) => {
        if (!value) return 'Email is required';
        if (!/\S+@\S+\.\S+/.test(value)) return 'Invalid email format';
        return null;
      },
    },
    validateOnChange: true,
  });

  // Auto-save form data
  useEffect(() => {
    if (hasRole('Admin')) {
      userForm.enableAutoSave(
        (formData) => {
          console.log('Auto-saving form data:', formData);
          localStorage.setItem('draft-user', JSON.stringify(formData));
        },
        5000 // Save every 5 seconds
      );
    }
  }, [hasRole, userForm.enableAutoSave]);

  const handleCreateUser = async (formData) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      showSuccess('User created successfully');
      userForm.reset();
      refetch(); // Refresh users list
    } catch (error) {
      showError('Failed to create user');
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  if (!hasRole('Admin')) {
    return <div>Access denied. Admin role required.</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">State Management Example</h1>
      
      {/* User Info */}
      <div className="mb-6 p-4 bg-blue-50 rounded">
        <h2 className="font-semibold">Current User</h2>
        <p>Name: {user?.name}</p>
        <p>Role: {user?.role}</p>
      </div>

      {/* Users List with Caching */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4">Users (Cached)</h2>
        
        {/* Filters */}
        <div className="mb-4 flex gap-4">
          <select
            value={filters.role}
            onChange={(e) => handleFilterChange({ role: e.target.value })}
            className="border rounded px-3 py-2"
          >
            <option value="">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Manager">Manager</option>
            <option value="User">User</option>
          </select>
          
          <input
            type="text"
            placeholder="Search users..."
            value={filters.search}
            onChange={(e) => handleFilterChange({ search: e.target.value })}
            className="border rounded px-3 py-2"
          />
          
          <button
            onClick={refetch}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Refresh
          </button>
        </div>

        {isLoading && <p>Loading users...</p>}
        {error && <p className="text-red-500">Error: {error.message}</p>}
        
        {cachedUsers && (
          <div className="grid gap-2">
            {cachedUsers.slice(0, 5).map(user => (
              <div key={user._id} className="p-3 border rounded">
                <p className="font-medium">{user.name}</p>
                <p className="text-sm text-gray-600">{user.email} - {user.role}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Form with State Management */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4">Create User (Form State)</h2>
        
        <form
          onSubmit={(e) => {
            e.preventDefault();
            userForm.handleSubmit(handleCreateUser);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              {...userForm.getFieldProps('name')}
              className={`border rounded px-3 py-2 w-full ${
                userForm.getFieldProps('name').error && userForm.getFieldProps('name').touched
                  ? 'border-red-500' 
                  : 'border-gray-300'
              }`}
            />
            {userForm.getFieldProps('name').error && userForm.getFieldProps('name').touched && (
              <p className="text-red-500 text-sm mt-1">{userForm.getFieldProps('name').error}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              {...userForm.getFieldProps('email')}
              className={`border rounded px-3 py-2 w-full ${
                userForm.getFieldProps('email').error && userForm.getFieldProps('email').touched
                  ? 'border-red-500' 
                  : 'border-gray-300'
              }`}
            />
            {userForm.getFieldProps('email').error && userForm.getFieldProps('email').touched && (
              <p className="text-red-500 text-sm mt-1">{userForm.getFieldProps('email').error}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            <select
              {...userForm.getFieldProps('role')}
              className="border rounded px-3 py-2 w-full"
            >
              <option value="User">User</option>
              <option value="Manager">Manager</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={!userForm.isValid || userForm.isSubmitting}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
            >
              {userForm.isSubmitting ? 'Creating...' : 'Create User'}
            </button>
            
            <button
              type="button"
              onClick={() => userForm.reset()}
              className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
            >
              Reset
            </button>
          </div>
        </form>

        {/* Form State Debug */}
        <div className="mt-4 p-3 bg-gray-100 rounded text-sm">
          <p>Form Valid: {userForm.isValid ? 'Yes' : 'No'}</p>
          <p>Form Dirty: {userForm.isDirty ? 'Yes' : 'No'}</p>
          <p>Form Submitting: {userForm.isSubmitting ? 'Yes' : 'No'}</p>
        </div>
      </div>
    </div>
  );
};

export default StateManagementExample;