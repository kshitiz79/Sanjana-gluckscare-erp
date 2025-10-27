// src/pages/AdminDashboard/ShiftAssignment.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FiUsers,
  FiSearch,
  FiArrowLeft,
  FiSave,
  FiClock,
  FiCalendar,
  FiCheckCircle,
  FiX,
  FiRefreshCw
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import BASE_URL from '../../BaseUrl/baseUrl';

export default function ShiftAssignment() {
  const { shiftId } = useParams();
  const navigate = useNavigate();

  const [shift, setShift] = useState(null);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    limit: 100
  });

  // If no shiftId is provided, redirect to shift management
  useEffect(() => {
    if (!shiftId) {
      navigate('/admin-dashboard/shift-management');
      return;
    }
  }, [shiftId, navigate]);

  // Fetch shift details
  const fetchShift = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${BASE_URL}/api/shifts/${shiftId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      console.log('Shift data received:', data);
      
      if (data.success) {
        setShift(data.data);
        // assignedUsers is already an array of user IDs from the backend
        const assignedUserIds = data.data.assignedUsers || [];
        console.log('Setting selectedUsers to:', assignedUserIds);
        setSelectedUsers(assignedUserIds);
      } else {
        setError(data.message || 'Failed to fetch shift details');
      }
    } catch (error) {
      console.error('Error fetching shift:', error);
      setError('Failed to load shift details');
    }
  };

  // Fetch available users
  const fetchUsers = async (page = 1) => {
    try {
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams({
        search: searchTerm,
        department: departmentFilter,
        role: roleFilter,
        page: page.toString(),
        limit: pagination.limit.toString()
      });

      // Add parameters to include all users for shift assignment
      const shiftAssignmentParams = new URLSearchParams({
        search: searchTerm,
        department: departmentFilter,
        role: roleFilter,
        page: page.toString(),
        limit: pagination.limit.toString(),
        includeInactive: 'true',  // Include inactive users
        excludeAdmins: 'false'    // Include admins for shift assignment
      });

      let response;
      try {
        response = await fetch(`${BASE_URL}/api/users/for-shift-assignment?${shiftAssignmentParams}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      } catch {
        // Fallback to general users endpoint
        response = await fetch(`${BASE_URL}/api/users?${queryParams}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      }

      const data = await response.json();
      console.log('Users API response:', data);
      
      if (data.success && Array.isArray(data.data)) {
        const safeUsers = data.data.map((user, index) => ({
          id: user._id || user.id || `temp-${index}`,
          name: user.name || 'Unknown User',
          employeeCode: user.employeeCode || 'N/A',
          department: user.department || 'Unassigned',
          role: user.role || 'Employee',
          email: user.email || '',
          isActive: user.isActive !== false
        })).filter(user => user.id);

        console.log('Processed users:', safeUsers);
        console.log('First user:', safeUsers[0]);
        setAvailableUsers(safeUsers);
        
        // Update pagination if available
        if (data.pagination) {
          setPagination({
            currentPage: data.pagination.currentPage || page,
            totalPages: data.pagination.totalPages || 1,
            totalCount: data.pagination.totalCount || data.totalCount || safeUsers.length,
            limit: data.pagination.limit || pagination.limit
          });
        } else {
          // Fallback for non-paginated response
          setPagination(prev => ({
            ...prev,
            currentPage: 1,
            totalPages: 1,
            totalCount: safeUsers.length
          }));
        }
        
        setError(null);
      } else {
        setError(data.message || 'Failed to fetch users');
        setAvailableUsers([]);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to load users');
      setAvailableUsers([]);
    }
  };

  useEffect(() => {
    if (shiftId) {
      Promise.all([fetchShift(), fetchUsers()]).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [shiftId]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (!loading) {
        setPagination(prev => ({ ...prev, currentPage: 1 })); // Reset to first page on filter change
        fetchUsers(1);
      }
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, departmentFilter, roleFilter]);

  const handleUserToggle = (userId) => {
    console.log('handleUserToggle called with userId:', userId);
    setSelectedUsers(prev => {
      const newSelection = prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId];
      console.log('Updated selectedUsers:', newSelection);
      return newSelection;
    });
  };

  const handleSelectAll = () => {
    const filteredUserIds = filteredUsers.map(user => user.id);
    const allSelected = filteredUserIds.every(id => selectedUsers.includes(id));

    if (allSelected) {
      setSelectedUsers(prev => prev.filter(id => !filteredUserIds.includes(id)));
    } else {
      setSelectedUsers(prev => [...new Set([...prev, ...filteredUserIds])]);
    }
  };

  const handleSave = async () => {
    if (selectedUsers.length === 0) {
      toast.warning('Please select at least one user to assign');
      return;
    }
    
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${BASE_URL}/api/shifts/${shiftId}/assign-users`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userIds: selectedUsers })
      });

      const data = await response.json();
      console.log('Assignment response:', data);
      
      if (data.success) {
        toast.success('Users assigned successfully!');
        navigate('/admin-dashboard/shift-management');
      } else {
        console.error('Assignment failed:', data);
        toast.error(data.message || 'Failed to assign users');
      }
    } catch (error) {
      console.error('Error assigning users:', error);
      toast.error('Failed to assign users: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredUsers = availableUsers.filter(user => {
    const matchesSearch = !searchTerm ||
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.employeeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDepartment = !departmentFilter || user.department === departmentFilter;
    const matchesRole = !roleFilter || user.role === roleFilter;

    return matchesSearch && matchesDepartment && matchesRole;
  });

  const departments = [...new Set(availableUsers.map(user => user.department))].filter(Boolean);
  const roles = [...new Set(availableUsers.map(user => user.role))].filter(Boolean);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <span className="ml-3 text-lg text-gray-600">Loading shift assignment...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error && !shift) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <FiX className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Shift</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => navigate('/admin-dashboard/shift-management')}
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Back to Shift Management
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin-dashboard/shift-management')}
              className="p-2 text-gray-600 hover:bg-white hover:text-gray-900 rounded-lg transition-colors"
            >
              <FiArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Assign Users to {shift?.name || 'Shift'}
              </h1>
              <p className="text-gray-600 mt-1">
                Select employees to assign to this shift
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => fetchUsers(pagination.currentPage)}
              className="px-4 py-2 text-gray-700 bg-white rounded-lg hover:bg-gray-50 transition-colors flex items-center"
            >
              <FiRefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium flex items-center disabled:opacity-50"
            >
              <FiSave className="w-4 h-4 mr-2" />
              {saving ? 'Saving...' : 'Save Assignment'}
            </button>
          </div>
        </div>

        {/* Shift Info Card */}
        {shift && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center">
                <FiClock className="w-5 h-5 text-indigo-600 mr-3" />
                <div>
                  <div className="text-sm text-gray-500">Shift Time</div>
                  <div className="font-medium">
                    {shift.startTime} - {shift.endTime}
                  </div>
                </div>
              </div>

              <div className="flex items-center">
                <FiCalendar className="w-5 h-5 text-indigo-600 mr-3" />
                <div>
                  <div className="text-sm text-gray-500">Work Days</div>
                  <div className=" text-xs">
                    {shift.workDays?.join(', ') || 'Not specified'}
                  </div>
                </div>
              </div>

              <div className="flex items-center">
                <FiUsers className="w-5 h-5 text-indigo-600 mr-3" />
                <div>
                  <div className="text-sm text-gray-500">Currently Assigned</div>
                  <div className="font-medium">
                    {selectedUsers.length} employees
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search users..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Roles</option>
              {roles.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>

            <button
              onClick={handleSelectAll}
              className="px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center"
            >
              <FiCheckCircle className="w-4 h-4 mr-2" />
              {filteredUsers.every(user => selectedUsers.includes(user.id)) ? 'Deselect All' : 'Select All'}
            </button>
          </div>
        </div>

        {/* Users List */}
        <div className="bg-white rounded-2xl shadow-lg">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">
                Available Users ({pagination.totalCount || filteredUsers.length})
              </h2>
              <div className="text-sm text-gray-600">
                {selectedUsers.length} selected
              </div>
            </div>
          </div>

          <div className="p-6">
            {error ? (
              <div className="text-center py-8">
                <FiX className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">{error}</p>
                <button
                  onClick={fetchUsers}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-8">
                <FiUsers className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">
                  {searchTerm || departmentFilter || roleFilter
                    ? 'No users match your filters'
                    : 'No users available'}
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredUsers.map(user => (
                    <div
                      key={user.id}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedUsers.includes(user.id)
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                        }`}
                      onClick={() => handleUserToggle(user.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-indigo-600 flex items-center justify-center">
                              <span className="text-white font-medium text-sm">
                                {user.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {user.name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {user.employeeCode}
                            </div>
                            <div className="text-xs text-gray-500">
                              {user.department} • {user.role}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center">
                          {user.isActive && (
                            <span className="mr-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                              Active
                            </span>
                          )}
                          <input
                            type="checkbox"
                            checked={selectedUsers.includes(user.id)}
                            onChange={() => handleUserToggle(user.id)}
                            className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Pagination Controls */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
                    <div className="flex items-center gap-4">
                      <div className="text-sm text-gray-600">
                        Showing {filteredUsers.length} of {pagination.totalCount} users
                        (Page {pagination.currentPage} of {pagination.totalPages})
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-600">Per page:</label>
                        <select
                          value={pagination.limit}
                          onChange={(e) => {
                            const newLimit = parseInt(e.target.value);
                            setPagination(prev => ({ ...prev, limit: newLimit, currentPage: 1 }));
                            fetchUsers(1);
                          }}
                          className="px-2 py-1 border border-gray-300 rounded text-sm"
                        >
                          <option value={50}>50</option>
                          <option value={100}>100</option>
                          <option value={200}>200</option>
                          <option value={500}>500</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => fetchUsers(pagination.currentPage - 1)}
                        disabled={pagination.currentPage === 1}
                        className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Previous
                      </button>
                      
                      {/* Page numbers */}
                      {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                        let pageNum;
                        if (pagination.totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (pagination.currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (pagination.currentPage >= pagination.totalPages - 2) {
                          pageNum = pagination.totalPages - 4 + i;
                        } else {
                          pageNum = pagination.currentPage - 2 + i;
                        }
                        
                        return (
                          <button
                            key={pageNum}
                            onClick={() => fetchUsers(pageNum)}
                            className={`px-3 py-2 border rounded-lg transition-colors ${
                              pageNum === pagination.currentPage
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      
                      <button
                        onClick={() => fetchUsers(pagination.currentPage + 1)}
                        disabled={pagination.currentPage === pagination.totalPages}
                        className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}