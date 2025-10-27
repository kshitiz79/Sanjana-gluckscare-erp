import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchAllUsers, deleteUser, changeUserStatus, impersonateUser } from '../../api/userApi';
import { FiSearch, FiUserCheck, FiEye, FiEdit2, FiTrash2, FiFilter, FiRefreshCw, FiPhone, FiMail, FiMapPin, FiUser, FiCreditCard, FiBriefcase, FiLogIn } from 'react-icons/fi';
import { BsFillBuildingFill } from 'react-icons/bs';
import { toast } from 'react-toastify';

const AllUser = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterRole, setFilterRole] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const navigate = useNavigate();

  // Available roles for filtering
  const roles = [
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
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAllUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
      setError('Failed to load users. Please try again.');
      toast.error('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteUser(id);
        setUsers((prev) => prev.filter((user) => user._id !== id));
        toast.success('User deleted successfully');
      } catch (error) {
        console.error('Error deleting user:', error);
        toast.error(error.message || 'Failed to delete user');
      }
    }
  };

  const handleStatusChange = async (id, currentStatus) => {
    try {
      await changeUserStatus(id, !currentStatus);
      setUsers(users.map(user =>
        user._id === id ? { ...user, isActive: !currentStatus } : user
      ));
      toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      console.error(error);
      toast.error('Failed to update user status');
    }
  };

  const handleImpersonate = async (userId, userName) => {
    // Enhanced security confirmation
    const confirmMessage = `⚠️ ADMIN IMPERSONATION WARNING ⚠️\n\nYou are about to login as: ${userName}\n\nThis action will:\n• Open their dashboard in a new tab\n• Grant you access to their data and permissions\n• Be logged for security audit purposes\n\nOnly proceed if you have proper authorization.\n\nContinue with impersonation?`;

    if (window.confirm(confirmMessage)) {
      try {
        // Additional frontend admin role check
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        if (!['Super Admin', 'Admin'].includes(currentUser.role)) {
          toast.error('Insufficient privileges. Only admins can impersonate users.');
          return;
        }

        const response = await impersonateUser(userId);

        if (response.success) {
          // Create a URL with impersonation data as query parameters
          const impersonationParams = new URLSearchParams({
            impersonationToken: response.token,
            impersonationUser: JSON.stringify(response.user),
            originalAdminToken: localStorage.getItem('token')
          });

          // Open new tab with impersonation URL
          const baseUrl = window.location.origin + window.location.pathname.replace('/admin-dashboard/all-user', '');
          const impersonationUrl = `${baseUrl}/mr-dashboard?${impersonationParams.toString()}`;

          const newTab = window.open(impersonationUrl, '_blank');
          if (newTab) {
            toast.success(`✅ Opened ${userName}'s dashboard in new tab. Your admin session remains active in this tab.`);

            // Log the impersonation action locally for audit
            // IMPERSONATION: Admin impersonating user
          } else {
            toast.error('Please allow popups to use this feature. The impersonation will open in a new tab without affecting your current admin session.');
          }
        }
      } catch (error) {
        console.error('Impersonation error:', error);
        toast.error(error.message || 'Failed to login as user');
      }
    }
  };

  // Sort users based on current sort settings
  const sortedUsers = [...users].sort((a, b) => {
    if (sortBy === 'name') {
      return sortOrder === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    } else if (sortBy === 'email') {
      return sortOrder === 'asc'
        ? a.email.localeCompare(b.email)
        : b.email.localeCompare(a.email);
    } else if (sortBy === 'role') {
      return sortOrder === 'asc'
        ? a.role.localeCompare(b.role)
        : b.role.localeCompare(a.role);
    }
    return 0;
  });

  // Filter users based on search term and role filter
  const filteredUsers = sortedUsers.filter((user) => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole ? user.role === filterRole : true;
    return matchesSearch && matchesRole;
  });

  // Toggle sort order
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 mb-3"></div>
          <p className="text-gray-600">Loading users...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-xl shadow-md max-w-md w-full text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Users</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={loadUsers}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 
                     transition-all flex items-center justify-center mx-auto"
          >
            <FiRefreshCw className="mr-2" /> Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <span className="text-indigo-600">🆔</span> Employee Directory
            </h1>
            <p className="mt-2 text-gray-600">Professional ID cards for all team members</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
              />
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>

            {/* Role Filter */}
            <div className="relative">
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all appearance-none"
              >
                <option value="">All Roles</option>
                {roles.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
              <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>

            {/* Add User Button */}
            <button
              onClick={() => navigate('/admin-dashboard/create-user')}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 
                        transition-all text-sm font-medium shadow-sm flex items-center"
            >
              <FiUserCheck className="mr-2" /> Add User
            </button>
          </div>
        </div>

        {/* Sort Controls */}
        <div className="mb-4 flex flex-wrap gap-2">
          <span className="text-sm text-gray-500 flex items-center">Sort by:</span>
          <button
            onClick={() => handleSort('name')}
            className={`px-3 py-1 text-sm rounded-full flex items-center ${sortBy === 'name'
              ? 'bg-indigo-100 text-indigo-800'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
          >
            Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
          <button
            onClick={() => handleSort('email')}
            className={`px-3 py-1 text-sm rounded-full flex items-center ${sortBy === 'email'
              ? 'bg-indigo-100 text-indigo-800'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
          >
            Email {sortBy === 'email' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
          <button
            onClick={() => handleSort('role')}
            className={`px-3 py-1 text-sm rounded-full flex items-center ${sortBy === 'role'
              ? 'bg-indigo-100 text-indigo-800'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
          >
            Role {sortBy === 'role' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
        </div>

        {/* User Count */}
        <p className="mb-4 text-sm text-gray-500">
          Showing {filteredUsers.length} of {users.length} users
          {filterRole && ` with role: ${filterRole}`}
          {searchTerm && ` matching: "${searchTerm}"`}
        </p>

        {/* User ID Cards Grid */}
        {filteredUsers.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-md">
            <div className="text-4xl mb-4">🙋‍♂️</div>
            <p className="text-gray-600 text-lg">
              {searchTerm || filterRole ? 'No matching users found' : 'No users available'}
            </p>
            <p className="text-gray-500 mt-2">
              {searchTerm || filterRole ? 'Try adjusting your search or filters' : 'Add users to get started'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredUsers.map((user) => {
              // Define consistent role colors for the entire project
              const getRoleColors = (role) => {
                switch (role) {
                  case 'Super Admin':
                    return {
                      header: 'bg-purple-100',
                      headerText: 'text-purple-800',
                      avatar: 'bg-purple-50 text-purple-700',
                      badge: 'bg-purple-100 text-purple-800',
                      border: 'border-purple-200'
                    };
                  case 'Admin':
                    return {
                      header: 'bg-blue-100',
                      headerText: 'text-blue-800',
                      avatar: 'bg-blue-50 text-blue-700',
                      badge: 'bg-blue-100 text-blue-800',
                      border: 'border-blue-200'
                    };
                  case 'Opps Team':
                    return {
                      header: 'bg-cyan-100',
                      headerText: 'text-cyan-800',
                      avatar: 'bg-cyan-50 text-cyan-700',
                      badge: 'bg-cyan-100 text-cyan-800',
                      border: 'border-cyan-200'
                    };
                  case 'National Head':
                    return {
                      header: 'bg-indigo-100',
                      headerText: 'text-indigo-800',
                      avatar: 'bg-indigo-50 text-indigo-700',
                      badge: 'bg-indigo-100 text-indigo-800',
                      border: 'border-indigo-200'
                    };
                  case 'State Head':
                    return {
                      header: 'bg-violet-100',
                      headerText: 'text-violet-800',
                      avatar: 'bg-violet-50 text-violet-700',
                      badge: 'bg-violet-100 text-violet-800',
                      border: 'border-violet-200'
                    };
                  case 'Zonal Manager':
                    return {
                      header: 'bg-pink-100',
                      headerText: 'text-pink-800',
                      avatar: 'bg-pink-50 text-pink-700',
                      badge: 'bg-pink-100 text-pink-800',
                      border: 'border-pink-200'
                    };
                  case 'Area Manager':
                    return {
                      header: 'bg-emerald-100',
                      headerText: 'text-emerald-800',
                      avatar: 'bg-emerald-50 text-emerald-700',
                      badge: 'bg-emerald-100 text-emerald-800',
                      border: 'border-emerald-200'
                    };
                  case 'Manager':
                    return {
                      header: 'bg-teal-100',
                      headerText: 'text-teal-800',
                      avatar: 'bg-teal-50 text-teal-700',
                      badge: 'bg-teal-100 text-teal-800',
                      border: 'border-teal-200'
                    };
                  case 'User':
                    return {
                      header: 'bg-slate-100',
                      headerText: 'text-slate-800',
                      avatar: 'bg-slate-50 text-slate-700',
                      badge: 'bg-slate-100 text-slate-800',
                      border: 'border-slate-200'
                    };
                  default:
                    return {
                      header: 'bg-gray-100',
                      headerText: 'text-gray-800',
                      avatar: 'bg-gray-50 text-gray-700',
                      badge: 'bg-gray-100 text-gray-800',
                      border: 'border-gray-200'
                    };
                }
              };

              const colors = getRoleColors(user.role);

              return (
                <motion.div
                  key={user._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`bg-white rounded-lg border-2 ${user.isActive === false ? 'border-gray-300 bg-gray-50' : colors.border
                    } hover:shadow-sm transition-all duration-200 overflow-hidden`}
                >
                  {/* ID Card Header */}
                  <div className={`h-16 ${colors.header} relative border-b ${colors.border}`}>
                    <div className={`absolute top-3 left-4 ${colors.headerText}`}>
                      <div className="flex items-center gap-2">
                        <FiCreditCard className="text-sm" />
                        <span className="text-xs font-medium">EMPLOYEE ID</span>
                      </div>
                      <div className="text-sm font-semibold mt-1">
                        {user.employeeCode || `EMP${user._id.slice(-6).toUpperCase()}`}
                      </div>
                    </div>
                    <div className="absolute top-3 right-4">
                      {user.isActive === false && (
                        <span className="bg-gray-500 text-white text-xs px-2 py-1 rounded font-medium">
                          INACTIVE
                        </span>
                      )}
                    </div>
                    {/* Company Logo/Name */}
                    <div className={`absolute bottom-2 right-4 ${colors.headerText} text-xs opacity-75`}>
                      GLUCKS CARE
                    </div>
                  </div>

                  {/* User Avatar */}
                  <div className="relative -mt-8 flex justify-center">
                    <div className={`w-16 h-16 rounded-full border-3 border-white flex items-center justify-center text-xl font-semibold ${user.isActive === false
                      ? 'bg-gray-200 text-gray-600'
                      : colors.avatar
                      }`}>
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  </div>

                  {/* User Information */}
                  <div className="px-4 pb-4 pt-2">
                    {/* Name and Role */}
                    <div className="text-center mb-3">
                      <h3 className="text-base font-semibold text-gray-900 mb-1 truncate">
                        {user.name}
                      </h3>
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${colors.badge}`}>
                        <FiBriefcase className="mr-1" size={10} />
                        {user.role}
                      </span>
                    </div>

                    {/* Contact Information */}
                    <div className="space-y-1 mb-3 text-xs">
                      <div className="flex items-center text-gray-600">
                        <FiMail className={`mr-2 ${colors.headerText} opacity-60`} size={12} />
                        <span className="truncate">{user.email}</span>
                      </div>
                      {user.mobileNumber && (
                        <div className="flex items-center text-gray-600">
                          <FiPhone className={`mr-2 ${colors.headerText} opacity-60`} size={12} />
                          <span>{user.mobileNumber}</span>
                        </div>
                      )}
                      {(user.headOffice || (user.headOffices && user.headOffices.length > 0)) && (
                        <div className="flex items-center text-gray-600">
                          <BsFillBuildingFill className={`mr-2 ${colors.headerText} opacity-60`} size={12} />
                          <span className="truncate">
                            {user.headOffices && user.headOffices.length > 1
                              ? `${user.headOffices.length} Head Offices`
                              : user.headOffices && user.headOffices.length === 1
                                ? '1 Head Office'
                                : typeof user.headOffice === 'object'
                                  ? user.headOffice.name
                                  : user.headOffice
                                    ? '1 Head Office'
                                    : 'No Head Office'
                            }
                          </span>
                        </div>
                      )}
                      {user.designation && (
                        <div className="flex items-center text-gray-600">
                          <FiBriefcase className={`mr-2 ${colors.headerText} opacity-60`} size={12} />
                          <span className="truncate">{user.designation.name}</span>
                        </div>
                      )}
                      {user.address && (
                        <div className="flex items-center text-gray-600">
                          <FiMapPin className={`mr-2 ${colors.headerText} opacity-60`} size={12} />
                          <span className="truncate">{user.address}</span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-2">
                      <div className="flex gap-1">
                        <Link
                          to={`/admin-dashboard/all-user/${user._id}`}
                          className="flex-1 px-2 py-1.5 bg-gray-600 text-white rounded text-xs font-medium text-center hover:bg-gray-700 transition-colors flex items-center justify-center"
                        >
                          <FiEye className="mr-1" size={10} /> View
                        </Link>
                        <button
                          onClick={() => navigate(`/admin-dashboard/all-user/${user._id}?edit=true`)}
                          className="flex-1 px-2 py-1.5 bg-gray-600 text-white rounded text-xs font-medium hover:bg-gray-700 transition-colors flex items-center justify-center"
                        >
                          <FiEdit2 className="mr-1" size={10} /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(user._id)}
                          className="flex-1 px-2 py-1.5 bg-gray-600 text-white rounded text-xs font-medium hover:bg-gray-700 transition-colors flex items-center justify-center"
                        >
                          <FiTrash2 className="mr-1" size={10} /> Delete
                        </button>
                      </div>

                      {/* Login as User Button */}
                      <button
                        onClick={() => handleImpersonate(user._id, user.name)}
                        className={`w-full px-2 py-1.5 rounded text-xs font-medium transition-colors flex items-center justify-center ${!user.isActive
                          ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                          }`}
                        disabled={!user.isActive}
                        title={!user.isActive ? 'Cannot impersonate inactive users' : 'Login as this user (Admin only)'}
                      >
                        <FiLogIn className="mr-1" size={10} />
                        {!user.isActive ? 'User Inactive' : 'Login as User'}
                      </button>

                      {/* Status Toggle Button */}
                      <button
                        onClick={() => handleStatusChange(user._id, user.isActive)}
                        className={`w-full px-2 py-1.5 rounded text-xs font-medium flex items-center justify-center transition-colors ${user.isActive
                          ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                          }`}
                      >
                        <FiUserCheck className="mr-1" size={10} />
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AllUser;