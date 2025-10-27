// src/pages/AdminDashboard/ShiftManagement.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiClock,
  FiUsers,
  FiPlus,
  FiEdit3,
  FiTrash2,
  FiSearch,
  FiCalendar,
  FiSave,
  FiX,
  FiUser,
  FiAlertTriangle
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import BASE_URL from '../../BaseUrl/baseUrl';

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Modal Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="text-center">
              <FiAlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Something went wrong</h3>
              <p className="text-gray-600 mb-4">
                The user assignment modal encountered an error. Please try again.
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => {
                    this.setState({ hasError: false, error: null });
                    if (this.props.onClose) this.props.onClose();
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    this.setState({ hasError: false, error: null });
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Shift Card Component
const ShiftCard = ({ shift, onEdit, onDelete, onAssignUsers }) => {
  const formatTime = (time) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const calculateDuration = (startTime, endTime) => {
    const start = new Date(`2000-01-01T${startTime}`);
    const end = new Date(`2000-01-01T${endTime}`);
    const diffMs = end - start;
    const diffHours = diffMs / (1000 * 60 * 60);
    return `${diffHours}h`;
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-sm transition-all">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">{shift.name}</h3>
          <p className="text-gray-600 text-sm">{shift.description}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(shift)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit Shift"
          >
            <FiEdit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(shift.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete Shift"
          >
            <FiTrash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center text-sm">
          <FiClock className="w-4 h-4 text-gray-500 mr-2" />
          <span className="text-gray-700">
            {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
          </span>
          <span className="ml-auto bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
            {calculateDuration(shift.startTime, shift.endTime)}
          </span>
        </div>

        <div className="flex items-center text-sm">
          <FiUsers className="w-4 h-4 text-gray-500 mr-2" />
          <span className="text-gray-700">
            {shift.assignedUsers?.length || 0} employees assigned
          </span>
        </div>

        <div className="flex items-center text-sm">
          <FiCalendar className="w-4 h-4 text-gray-500 mr-2" />
          <span className="text-gray-700">
            {shift.workDays?.join(', ') || 'No days assigned'}
          </span>
        </div>
      </div>

      <div className="border-t pt-4">
        <button
          onClick={() => onAssignUsers(shift)}
          className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center"
        >
          <FiUser className="w-4 h-4 mr-2" />
          Assign Users
        </button>
      </div>
    </div>
  );
};

// Shift Form Modal
const ShiftFormModal = ({ isOpen, onClose, onSave, editingShift }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startTime: '',
    endTime: '',
    workDays: [],
    breakDuration: 60, // minutes
    isActive: true
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const weekDays = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
  ];

  useEffect(() => {
    if (editingShift) {
      setFormData({
        ...editingShift,
        workDays: editingShift.workDays || []
      });
    } else {
      setFormData({
        name: '',
        description: '',
        startTime: '',
        endTime: '',
        workDays: [],
        breakDuration: 60,
        isActive: true
      });
    }
  }, [editingShift, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name || !formData.startTime || !formData.endTime) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.workDays.length === 0) {
      toast.error('Please select at least one work day');
      return;
    }

    setIsSubmitting(true);
    await onSave(formData);
    setIsSubmitting(false);
  };

  const handleWorkDayToggle = (day) => {
    setFormData(prev => ({
      ...prev,
      workDays: prev.workDays.includes(day)
        ? prev.workDays.filter(d => d !== day)
        : [...prev.workDays, day]
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">
              {editingShift ? 'Edit Shift' : 'Create New Shift'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Shift Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                placeholder="e.g., Morning Shift"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Break Duration (minutes)
              </label>
              <input
                type="number"
                value={formData.breakDuration}
                onChange={(e) => setFormData(prev => ({ ...prev, breakDuration: parseInt(e.target.value) }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                min="0"
                max="180"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none"
              rows={3}
              placeholder="Optional description for this shift"
            />
          </div>

          {/* Time Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Start Time *
              </label>
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                End Time *
              </label>
              <input
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                required
              />
            </div>
          </div>

          {/* Work Days */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-3">
              Work Days *
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {weekDays.map(day => (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleWorkDayToggle(day)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${formData.workDays.includes(day)
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            />
            <label htmlFor="isActive" className="ml-2 text-sm font-medium text-gray-700">
              Active shift
            </label>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiSave className="w-4 h-4 mr-2" />
              {isSubmitting ? 'Saving...' : (editingShift ? 'Update Shift' : 'Create Shift')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// User Assignment Modal
const UserAssignmentModal = ({ isOpen, onClose, shift, onAssign }) => {
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch real users from API
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        setError('Authentication required. Please login again.');
        setAvailableUsers([]);
        return;
      }

      // Try the specific endpoint first, fallback to general users endpoint
      let response;
      let endpointUsed = '';

      try {
        endpointUsed = 'shift-assignment';
        response = await fetch(`${BASE_URL}/api/users/for-shift-assignment?search=${encodeURIComponent(searchTerm)}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      } catch (endpointError) {
        // Fallback to general users endpoint
        console.log('Specific endpoint not available, using general users endpoint');
        endpointUsed = 'general';
        response = await fetch(`${BASE_URL}/api/users?search=${encodeURIComponent(searchTerm)}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status} (${endpointUsed} endpoint)`);
      }

      const data = await response.json();

      if (data.success && Array.isArray(data.data)) {
        // Ensure all user objects have required properties with fallbacks
        const safeUsers = data.data.map((user, index) => {
          if (!user) {
            console.warn(`Null user at index ${index}`);
            return null;
          }

          return {
            id: user._id || user.id || `temp-${index}-${Date.now()}`,
            name: user.name || 'Unknown User',
            employeeCode: user.employeeCode || 'N/A',
            department: user.department || 'Unassigned',
            role: user.role || 'Employee',
            headOffice: user.headOffice || '',
            isActive: user.isActive !== false, // Default to true if not specified
            email: user.email || ''
          };
        }).filter(Boolean); // Remove null entries

        setAvailableUsers(safeUsers);
        setError(null);
        console.log(`Loaded ${safeUsers.length} users for shift assignment using ${endpointUsed} endpoint`);
      } else {
        const errorMsg = data.message || 'Invalid response format';
        console.error('API Error:', errorMsg);
        setError(errorMsg);
        setAvailableUsers([]);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      const errorMsg = error.message || 'Error connecting to server. Please check your connection.';
      setError(errorMsg);
      setAvailableUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && shift) {
      // Reset state when modal opens
      setAvailableUsers([]);
      setSelectedUsers(Array.isArray(shift.assignedUsers) ? shift.assignedUsers : []);
      setSearchTerm('');

      // Fetch users with a small delay to ensure modal is fully rendered
      const timeoutId = setTimeout(() => {
        fetchUsers();
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [isOpen, shift]);

  // Debounce search to avoid too many API calls
  useEffect(() => {
    if (isOpen) {
      const timeoutId = setTimeout(() => {
        fetchUsers();
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [searchTerm, isOpen]);

  const filteredUsers = availableUsers.filter(user => {
    if (!user) return false;

    const name = user.name || '';
    const employeeCode = user.employeeCode || '';
    const department = user.department || '';
    const role = user.role || '';
    const search = searchTerm.toLowerCase();

    return name.toLowerCase().includes(search) ||
      employeeCode.toLowerCase().includes(search) ||
      department.toLowerCase().includes(search) ||
      role.toLowerCase().includes(search);
  });

  const handleUserToggle = (userId) => {
    if (!userId) {
      console.warn('Invalid userId for toggle:', userId);
      return;
    }

    setSelectedUsers(prev => {
      const currentUsers = Array.isArray(prev) ? prev : [];
      return currentUsers.includes(userId)
        ? currentUsers.filter(id => id !== userId)
        : [...currentUsers, userId];
    });
  };

  const handleAssign = () => {
    if (!shift || !shift.id) {
      toast.error('Invalid shift selected');
      return;
    }

    const validUsers = Array.isArray(selectedUsers) ? selectedUsers.filter(Boolean) : [];
    onAssign(shift.id, validUsers);
    onClose();
  };

  if (!isOpen || !shift) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">
              Assign Users to {shift.name}
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Search */}
          <div className="relative mb-6">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search users by name, employee code, department, or role..."
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* User List */}
          <div className="space-y-3 max-h-96 overflow-y-auto mb-6">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                <span className="ml-2 text-gray-600">Loading users...</span>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <div className="text-red-500 mb-4">
                  <FiX className="w-12 h-12 mx-auto mb-2" />
                  <p className="font-medium">Error Loading Users</p>
                </div>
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
                <FiUsers className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">
                  {searchTerm ? 'No users found matching your search.' : 'No users available for assignment.'}
                </p>
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="mt-2 text-indigo-600 hover:text-indigo-700 text-sm"
                  >
                    Clear search
                  </button>
                )}
              </div>
            ) : (
              filteredUsers.map(user => {
                // Additional safety check for each user
                if (!user || !user.id) {
                  console.warn('Invalid user object:', user);
                  return null;
                }

                return (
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
                              {(user.name || 'U').charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.name || 'Unknown User'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {user.employeeCode || 'N/A'} • {user.department || 'Unassigned'} • {user.role || 'Employee'}
                          </div>
                          {user.headOffice && (
                            <div className="text-xs text-gray-400">
                              {user.headOffice}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center">
                        {user.isActive && (
                          <span className="mr-3 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            Active
                          </span>
                        )}
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleUserToggle(user.id);
                          }}
                          className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                );
              }).filter(Boolean) // Remove any null entries
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              {selectedUsers.length} users selected
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAssign}
                className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
              >
                Assign Users
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Shift Management Component
export default function ShiftManagement() {
  const navigate = useNavigate();
  const [shifts, setShifts] = useState([]);
  const [showShiftForm, setShowShiftForm] = useState(false);
  const [editingShift, setEditingShift] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch shifts from API
  const fetchShifts = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');

      if (!token) {
        toast.error('Authentication required. Please login again.');
        return;
      }

      const response = await fetch(`${BASE_URL}/api/shifts`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        // Debug: Log the raw API response
        console.log('Raw API response:', data);
        console.log('First shift from API:', data.data[0]);
        
        // Format shifts for frontend display - backend already returns correct format
        const formattedShifts = data.data.map(shift => ({
          id: shift.id, // Backend returns id, not _id
          name: shift.name,
          description: shift.description,
          startTime: shift.startTime,
          endTime: shift.endTime,
          workDays: shift.workDays,
          breakDuration: shift.breakDuration,
          isActive: shift.isActive,
          assignedUsers: shift.assignedUsers || [] // Backend returns array of user IDs
        }));
        
        // Debug: Log the formatted shifts
        console.log('Formatted shifts:', formattedShifts);
        console.log('First formatted shift:', formattedShifts[0]);
        
        setShifts(formattedShifts);
        console.log(`Loaded ${formattedShifts.length} shifts from API`);
      } else {
        console.error('API Error:', data.message);
        toast.error(data.message || 'Failed to fetch shifts');
      }
    } catch (error) {
      console.error('Error fetching shifts:', error);
      toast.error('Error connecting to server. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShifts();
  }, []);

  const filteredShifts = shifts.filter(shift =>
    shift.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    shift.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSaveShift = async (shiftData) => {
    try {
      const token = localStorage.getItem('token');

      if (!token) {
        toast.error('Authentication required. Please login again.');
        return;
      }

      const url = editingShift
        ? `${BASE_URL}/api/shifts/${editingShift.id}`
        : `${BASE_URL}/api/shifts`;

      const method = editingShift ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(shiftData)
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`Shift ${editingShift ? 'updated' : 'created'} successfully!`);
        setShowShiftForm(false);
        setEditingShift(null);
        fetchShifts();
      } else {
        toast.error(data.message || `Failed to ${editingShift ? 'update' : 'create'} shift`);
      }
    } catch (error) {
      console.error('Error saving shift:', error);
      toast.error('Error connecting to server. Please check your connection.');
    }
  };

  const handleEditShift = (shift) => {
    setEditingShift(shift);
    setShowShiftForm(true);
  };

  const handleDeleteShift = async (shiftId) => {
    if (!window.confirm('Are you sure you want to delete this shift?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        toast.error('Authentication required. Please login again.');
        return;
      }

      const response = await fetch(`${BASE_URL}/api/shifts/${shiftId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Shift deleted successfully!');
        fetchShifts();
      } else {
        toast.error(data.message || 'Failed to delete shift');
      }
    } catch (error) {
      console.error('Error deleting shift:', error);
      toast.error('Error connecting to server. Please check your connection.');
    }
  };

  const handleAssignUsers = (shift) => {
    // Debug: Log the shift object to see its structure
    console.log('handleAssignUsers called with shift:', shift);
    console.log('shift.id:', shift.id);
    
    if (!shift.id) {
      console.error('Shift ID is undefined!', shift);
      toast.error('Cannot assign users: Shift ID is missing');
      return;
    }
    
    // Redirect to shift assignment page instead of opening popup
    navigate(`/admin-dashboard/shift-assignment/${shift.id}`);
  };



  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 lg:p-6">
      <div className="max-w-full mx-auto space-y-6 overflow-hidden">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
              Shift Management
            </h1>
            <p className="text-lg text-gray-600">
              Create and assign work shifts to employees
            </p>
          </div>

          <div className="flex gap-3">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search shifts..."
                className="pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-64"
              />
            </div>
            <button
              onClick={() => setShowShiftForm(true)}
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium flex items-center shadow-lg hover:shadow-sm transform hover:scale-105"
            >
              <FiPlus className="w-5 h-5 mr-2" />
              Create Shift
            </button>
          </div>
        </div>

        {/* Shifts Content */}
        {/* Shifts Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12 bg-white rounded-2xl shadow-lg">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <span className="ml-3 text-lg text-gray-600">Loading shifts...</span>
          </div>
        ) : filteredShifts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
            <FiClock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Shifts Found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm ? 'No shifts match your search criteria.' : 'Get started by creating your first shift.'}
            </p>
            {!searchTerm && (
              <button
                onClick={() => setShowShiftForm(true)}
                className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
              >
                Create First Shift
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredShifts.map(shift => (
              <ShiftCard
                key={shift.id}
                shift={shift}
                onEdit={handleEditShift}
                onDelete={handleDeleteShift}
                onAssignUsers={handleAssignUsers}
              />
            ))}
          </div>
        )}

        {/* Modals */}
        <ErrorBoundary>
          <ShiftFormModal
            isOpen={showShiftForm}
            onClose={() => {
              setShowShiftForm(false);
              setEditingShift(null);
            }}
            onSave={handleSaveShift}
            editingShift={editingShift}
          />
        </ErrorBoundary>


      </div>
    </div>
  );
}