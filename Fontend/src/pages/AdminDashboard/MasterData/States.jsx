import React, { useState, useEffect } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { 
  fetchStates, 
  createState, 
  updateState, 
  deleteState 
} from '../../../api/stateApi';
import { fetchHeadOffices } from '../../../api/headofficeApi';
import { toast } from 'react-toastify';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSave,
  FiX,
  FiMapPin,
  FiGlobe,
  FiInfo,
  FiUsers,
  FiHome,
  FiEye
} from 'react-icons/fi';
import BASE_URL from '../../../BaseUrl/baseUrl';

const States = () => {
  const [states, setStates] = useState([]);
  const [headOffices, setHeadOffices] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showDetailsPopup, setShowDetailsPopup] = useState(false);
  const [selectedState, setSelectedState] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    country: 'India'
  });

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      
      // Get authentication token
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      };
      
      // Fetch states
      const response = await fetchStates();
      // Handle different response formats from SQL backend
      const statesData = response.data || response;
      setStates(Array.isArray(statesData) ? statesData : []);
      
      // Fetch head offices
      const headOfficesResponse = await fetchHeadOffices();
      // Handle different response formats from SQL backend
      const headOfficesData = headOfficesResponse.data || headOfficesResponse;
      setHeadOffices(Array.isArray(headOfficesData) ? headOfficesData : []);
      
      // Fetch users
      try {
        const usersResponse = await fetch(`${BASE_URL}/api/users`, { headers });
        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          let usersList = [];
          if (Array.isArray(usersData)) {
            usersList = usersData;
          } else if (usersData.data && Array.isArray(usersData.data)) {
            usersList = usersData.data;
          } else if (usersData.users && Array.isArray(usersData.users)) {
            usersList = usersData.users;
          }
          setUsers(usersList);
        } else {
          console.warn('Failed to fetch users:', usersResponse.status);
          setUsers([]);
        }
      } catch (userErr) {
        console.warn('Failed to fetch users:', userErr);
        setUsers([]);
      }
      
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateState(editingId, formData);
        toast.success('State updated successfully');
      } else {
        await createState(formData);
        toast.success('State created successfully');
      }
      resetForm();
      loadAllData();
    } catch (error) {
      console.error('Error saving state:', error);
      toast.error(error.message || 'Failed to save state');
    }
  };

  const handleEdit = (state) => {
    setFormData({
      name: state.name || '',
      code: state.code || '',
      country: state.country || 'India'
    });
    setEditingId(state.id || state._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this state?')) {
      try {
        await deleteState(id);
        toast.success('State deleted successfully');
        loadAllData();
      } catch (error) {
        console.error('Error deleting state:', error);
        toast.error('Failed to delete state');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      country: 'India'
    });
    setEditingId(null);
    setShowForm(false);
  };

  // Calculate statistics for a state - updated to properly handle many-to-many relationships
  const getStateStatistics = (stateId) => {
    // Find head offices in this state
    const headOfficesInState = headOffices.filter(ho => {
      // Check direct state assignment
      if (ho.stateId === stateId) {
        return true;
      }
      // Check through State object
      if (ho.State && (ho.State.id === stateId || ho.State._id === stateId)) {
        return true;
      }
      return false;
    });
    
    // Find users in this state
    const usersInState = users.filter(user => {
      // Direct state assignment
      if (user.state) {
        if (typeof user.state === 'object') {
          if (user.state.id === stateId || user.state._id === stateId) {
            return true;
          }
        } else if (user.state === stateId) {
          return true;
        }
      }
      
      // Via head office assignment (many-to-many)
      if (user.headOffices && Array.isArray(user.headOffices)) {
        // Check if any of the user's head offices belong to this state
        return user.headOffices.some(userHeadOffice => {
          return headOfficesInState.some(stateHeadOffice => 
            (stateHeadOffice.id === userHeadOffice.id || stateHeadOffice._id === userHeadOffice.id || 
             stateHeadOffice.id === userHeadOffice._id || stateHeadOffice._id === userHeadOffice._id)
          );
        });
      }
      
      // Via head office assignment (direct - legacy support)
      if (user.headOffice) {
        const userHeadOfficeId = typeof user.headOffice === 'object' ? (user.headOffice.id || user.headOffice._id) : user.headOffice;
        return headOfficesInState.some(ho => (ho.id === userHeadOfficeId || ho._id === userHeadOfficeId));
      }
      
      return false;
    });

    const targetRoles = ['State Head', 'Zonal Manager', 'Area Manager', 'Manager', 'User'];
    const roleBreakdown = targetRoles.reduce((acc, role) => {
      acc[role] = usersInState.filter(user => user.role === role).length;
      return acc;
    }, {});

    return {
      totalHeadOffices: headOfficesInState.length,
      totalUsers: usersInState.length,
      roleBreakdown,
      headOfficesList: headOfficesInState,
      usersList: usersInState
    };
  };

  // Handle details popup
  const handleShowDetails = (state) => {
    setSelectedState({
      ...state,
      statistics: getStateStatistics(state.id || state._id)
    });
    setShowDetailsPopup(true);
  };

  const closeDetailsPopup = () => {
    setShowDetailsPopup(false);
    setSelectedState(null);
  };

  // Helper function to get the ID field (could be id or _id)
  const getStateId = (state) => state.id || state._id;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <FiMapPin className="mr-3 text-indigo-600" />
            States
          </h1>
          <p className="text-gray-600 mt-1">Manage states and regions</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center"
        >
          <FiPlus className="mr-2" />
          Add State
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="bg-white rounded-lg p-6 w-full max-w-md mx-4"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">
                {editingId ? 'Edit State' : 'Add State'}
              </h2>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., Maharashtra"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Code *
                </label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., MH"
                  maxLength="3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center"
                >
                  <FiSave className="mr-2" />
                  {editingId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}

      {/* States List */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {states.length === 0 ? (
          <div className="col-span-full text-center py-8 text-gray-500">
            No states found. Add one to get started.
          </div>
        ) : (
          states.map((state) => {
            const statistics = getStateStatistics(getStateId(state));
            
            return (
              <motion.div
                key={getStateId(state)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-all duration-200"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <FiMapPin className="mr-2 text-indigo-600" />
                      {state.name}
                    </h3>
                    
                    <div className="mt-2 space-y-1">
                      <p className="text-sm text-gray-600">
                        <strong>Code:</strong> {state.code}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center">
                        <FiGlobe className="mr-1" />
                        {state.country}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleShowDetails(state)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <FiEye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(state)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(getStateId(state))}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-200">
                  <div className="bg-blue-50 rounded-lg p-3 text-center">
                    <div className="flex items-center justify-center mb-1">
                      <FiHome className="w-4 h-4 text-blue-600 mr-1" />
                    </div>
                    <div className="text-lg font-bold text-blue-700">{statistics.totalHeadOffices}</div>
                    <div className="text-xs text-blue-600">Head Offices</div>
                  </div>
                  
                  <div className="bg-green-50 rounded-lg p-3 text-center">
                    <div className="flex items-center justify-center mb-1">
                      <FiUsers className="w-4 h-4 text-green-600 mr-1" />
                    </div>
                    <div className="text-lg font-bold text-green-700">{statistics.totalUsers}</div>
                    <div className="text-xs text-green-600">Total Users</div>
                  </div>
                </div>

                {/* Role Summary */}
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="text-xs text-gray-500 mb-2">Key Roles:</div>
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(statistics.roleBreakdown)
                      .filter(([, count]) => count > 0)
                      .slice(0, 3)
                      .map(([role, count]) => (
                        <span
                          key={role}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
                        >
                          {role}: {count}
                        </span>
                      ))
                    }
                    {Object.values(statistics.roleBreakdown).filter(count => count > 0).length > 3 && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-200 text-gray-600">
                        +{Object.values(statistics.roleBreakdown).filter(count => count > 0).length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Details Popup Modal */}
      {showDetailsPopup && selectedState && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={closeDetailsPopup}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                    <FiMapPin className="mr-3 text-indigo-600" />
                    {selectedState.name} State Details
                  </h2>
                  <p className="text-gray-600 mt-1">
                    Code: {selectedState.code} | Country: {selectedState.country}
                  </p>
                </div>
                <button
                  onClick={closeDetailsPopup}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              {/* Summary Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <FiHome className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-blue-700">{selectedState.statistics.totalHeadOffices}</div>
                  <div className="text-sm text-blue-600">Head Offices</div>
                </div>
                
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <FiUsers className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-green-700">{selectedState.statistics.totalUsers}</div>
                  <div className="text-sm text-green-600">Total Users</div>
                </div>
                
                <div className="bg-purple-50 rounded-lg p-4 text-center">
                  <FiInfo className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-purple-700">
                    {Object.values(selectedState.statistics.roleBreakdown).filter(count => count > 0).length}
                  </div>
                  <div className="text-sm text-purple-600">Active Roles</div>
                </div>
                
                <div className="bg-orange-50 rounded-lg p-4 text-center">
                  <FiGlobe className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-orange-700">
                    {selectedState.statistics.usersList.filter(u => u.isActive !== false).length}
                  </div>
                  <div className="text-sm text-orange-600">Active Users</div>
                </div>
              </div>

              {/* Role Breakdown */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FiUsers className="mr-2 text-indigo-600" />
                  User Role Breakdown
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(selectedState.statistics.roleBreakdown).map(([role, count]) => (
                    <div key={role} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-700">{role}</span>
                        <span className="text-lg font-bold text-gray-900">{count}</span>
                      </div>
                      {count > 0 && (
                        <div className="mt-2">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-indigo-500 h-2 rounded-full transition-all duration-300" 
                              style={{ 
                                width: `${(count / selectedState.statistics.totalUsers) * 100}%` 
                              }}
                            ></div>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {((count / selectedState.statistics.totalUsers) * 100).toFixed(1)}% of total
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Head Offices List */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FiHome className="mr-2 text-indigo-600" />
                  Head Offices in {selectedState.name} ({selectedState.statistics.totalHeadOffices})
                </h3>
                {selectedState.statistics.headOfficesList.length === 0 ? (
                  <p className="text-gray-500 italic">No head offices found in this state.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedState.statistics.headOfficesList.map((office) => {
                      // Count users assigned to this head office (many-to-many)
                      const officeUserCount = selectedState.statistics.usersList.filter(user => {
                        // Check many-to-many relationship first
                        if (user.headOffices && Array.isArray(user.headOffices)) {
                          return user.headOffices.some(headOffice => 
                            (headOffice.id === office.id || headOffice._id === office.id || 
                             headOffice.id === office._id || headOffice._id === office._id)
                          );
                        }
                        // Fallback to direct relationship
                        if (user.headOffice) {
                          const userHeadOfficeId = typeof user.headOffice === 'object' ? (user.headOffice.id || user.headOffice._id) : user.headOffice;
                          return userHeadOfficeId === (office.id || office._id);
                        }
                        return false;
                      }).length;
                      
                      return (
                        <div key={office.id || office._id} className="bg-white border border-gray-200 rounded-lg p-4">
                          <h4 className="font-medium text-gray-900">{office.name}</h4>
                          {office.pincode && (
                            <p className="text-sm text-gray-600">PIN: {office.pincode}</p>
                          )}
                          <p className="text-sm text-green-600 mt-1">
                            {officeUserCount} user{officeUserCount !== 1 ? 's' : ''} assigned
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Users Summary */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FiUsers className="mr-2 text-indigo-600" />
                  Users in {selectedState.name}
                </h3>
                
                {selectedState.statistics.usersList.length === 0 ? (
                  <p className="text-gray-500 italic">No users found in this state.</p>
                ) : (
                  <div className="space-y-4">
                    {['State Head', 'Zonal Manager', 'Area Manager', 'Manager', 'User'].map(role => {
                      const roleUsers = selectedState.statistics.usersList.filter(user => user.role === role);
                      if (roleUsers.length === 0) return null;
                      
                      return (
                        <div key={role} className="bg-gray-50 rounded-lg p-4">
                          <h4 className="font-medium text-gray-900 mb-3">
                            {role} ({roleUsers.length})
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {roleUsers.slice(0, 6).map(user => (
                              <div key={user.id || user._id} className="bg-white rounded p-3 border border-gray-200">
                                <p className="font-medium text-sm text-gray-900">{user.name}</p>
                                <p className="text-xs text-gray-600">{user.email}</p>
                                {user.employeeCode && (
                                  <p className="text-xs text-gray-500">ID: {user.employeeCode}</p>
                                )}
                                <div className="mt-1">
                                  <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                                    user.isActive !== false ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                  }`}>
                                    {user.isActive !== false ? 'Active' : 'Inactive'}
                                  </span>
                                </div>
                              </div>
                            ))}
                            {roleUsers.length > 6 && (
                              <div className="bg-gray-100 rounded p-3 border border-gray-300 flex items-center justify-center">
                                <span className="text-sm text-gray-600">
                                  +{roleUsers.length - 6} more {role.toLowerCase()}s
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default States;