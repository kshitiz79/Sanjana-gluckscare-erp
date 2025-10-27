// src/components/AdminDashboard/RolesOverview.jsx
import React, { useState, useEffect } from 'react';
import { FiUsers, FiSearch, FiRefreshCw, FiTrendingUp, FiActivity, FiFilter, FiGrid, FiList } from 'react-icons/fi';
import RoleCard from './RoleCard';
import UserModal from './UserModal';
import BASE_URL from '../../../BaseUrl/baseUrl';

const RolesOverview = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  // All possible roles from the User schema
  const allRoles = [
    'Super Admin',
    'Admin',
    'Opps Team',
    'National Head',
    'State Head',
    'Zonal Manager',
    'Area Manager',
    'Manager',
    'User'
  ];

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${BASE_URL}/api/users`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch users: ${response.status}`);
      }

      const data = await response.json();
      console.log('API Response:', data); // Debug log
      
      // Handle different possible response structures
      let usersData = [];
      if (Array.isArray(data)) {
        usersData = data;
      } else if (data.users && Array.isArray(data.users)) {
        usersData = data.users;
      } else if (data.data && Array.isArray(data.data)) {
        usersData = data.data;
      }
      
      setUsers(usersData);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const groupUsersByRole = () => {
    const roleGroups = {};
    
    // Initialize all roles with empty arrays
    allRoles.forEach(role => {
      roleGroups[role] = [];
    });

    // Ensure users is an array before processing
    const userArray = Array.isArray(users) ? users : [];

    // Group users by their roles
    userArray.forEach(user => {
      if (user.role && roleGroups[user.role]) {
        roleGroups[user.role].push(user);
      }
    });

    return roleGroups;
  };

  const handleViewUsers = (role, users) => {
    setSelectedRole(role);
    setSelectedUsers(users);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRole(null);
    setSelectedUsers([]);
  };

  const filteredRoles = () => {
    const roleGroups = groupUsersByRole();
    if (!searchTerm) return roleGroups;

    const filtered = {};
    Object.keys(roleGroups).forEach(role => {
      if (role.toLowerCase().includes(searchTerm.toLowerCase()) ||
          roleGroups[role].some(user => 
            (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (user.employeeCode && user.employeeCode.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()))
          )) {
        filtered[role] = roleGroups[role];
      }
    });
    return filtered;
  };

  const getTotalStats = () => {
    const roleGroups = groupUsersByRole();
    const userArray = Array.isArray(users) ? users : [];
    return {
      totalUsers: userArray.length,
      activeUsers: userArray.filter(user => user.isActive).length,
      totalRoles: Object.keys(roleGroups).filter(role => roleGroups[role].length > 0).length,
      rolesWithUsers: Object.keys(roleGroups).filter(role => roleGroups[role].length > 0).length
    };
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-10 text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-6"></div>
        <p className="text-gray-600 text-lg">Loading roles and users...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-10 text-center">
        <div className="text-red-500 mb-6">
          <FiActivity className="w-16 h-16 mx-auto mb-4" />
          <h3 className="text-2xl font-semibold mb-2">Error Loading Data</h3>
          <p className="text-base mb-6">{error}</p>
        </div>
        <button
          onClick={fetchUsers}
          className="flex items-center space-x-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-800 transition-all shadow-md hover:shadow-lg mx-auto font-medium"
        >
          <FiRefreshCw className="w-5 h-5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const stats = getTotalStats();
  const roleGroups = filteredRoles();

  return (
    <div className="space-y-8">
      {/* Header with enhanced styling */}
      <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-blue-700 p-10 rounded-2xl shadow-sm text-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold mb-3">Role Management</h1>
            <p className="text-indigo-100 text-xl max-w-2xl">Manage and view all user roles and assignments across the organization</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={fetchUsers}
              className="flex items-center justify-center space-x-2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-5 py-3 rounded-xl transition-all backdrop-blur-sm border border-white border-opacity-20"
            >
              <FiRefreshCw className="w-5 h-5" />
              <span>Refresh Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-sm transition-all duration-300">
          <div className="flex items-center">
            <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl">
              <FiUsers className="w-8 h-8 text-white" />
            </div>
            <div className="ml-5">
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalUsers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-sm transition-all duration-300">
          <div className="flex items-center">
            <div className="p-4 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
              <FiActivity className="w-8 h-8 text-white" />
            </div>
            <div className="ml-5">
              <p className="text-sm font-medium text-gray-500">Active Users</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.activeUsers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-sm transition-all duration-300">
          <div className="flex items-center">
            <div className="p-4 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl">
              <FiTrendingUp className="w-8 h-8 text-white" />
            </div>
            <div className="ml-5">
              <p className="text-sm font-medium text-gray-500">Active Roles</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.rolesWithUsers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-sm transition-all duration-300">
          <div className="flex items-center">
            <div className="p-4 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl">
              <FiUsers className="w-8 h-8 text-white" />
            </div>
            <div className="ml-5">
              <p className="text-sm font-medium text-gray-500">Total Roles</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{allRoles.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Search and Filters */}
      <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative flex-1 max-w-2xl">
            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search roles or users by name, email, or employee code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all"
            />
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center border border-gray-200 rounded-xl p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:bg-gray-100'}`}
              >
                <FiGrid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:bg-gray-100'}`}
              >
                <FiList className="w-5 h-5" />
              </button>
            </div>
            <button className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-xl transition-colors">
              <FiFilter className="w-5 h-5" />
              <span>Filter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Role Cards Grid with enhanced styling */}
      <div className={`grid grid-cols-1 ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-1'} gap-6`}>
        {Object.keys(roleGroups).map((role) => (
          <RoleCard
            key={role}
            role={role}
            users={roleGroups[role]}
            onViewUsers={handleViewUsers}
            viewMode={viewMode}
          />
        ))}
      </div>

      {/* Empty State */}
      {Object.keys(roleGroups).length === 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <FiUsers className="w-16 h-16 text-gray-300 mx-auto mb-6" />
          <h3 className="text-2xl font-semibold text-gray-900 mb-2">No Roles Found</h3>
          <p className="text-gray-500 max-w-md mx-auto mb-6">
            No roles match your search criteria. Try adjusting your search or filter options.
          </p>
          <button
            onClick={() => setSearchTerm('')}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg font-medium"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* User Modal */}
      <UserModal
        isOpen={isModalOpen}
        onClose={closeModal}
        role={selectedRole}
        users={selectedUsers}
      />
    </div>
  );
};

export default RolesOverview;