// src/pages/AddHeadOffice.js
import React, { useState, useEffect } from 'react';
import { 
  FiPlus, 
  FiEdit2, 
  FiTrash2, 
  FiHome, 
  FiMapPin,
  FiPhone,
  FiMail,
  FiSearch,
  FiCheck,
  FiAlertCircle
} from 'react-icons/fi';
import { fetchDoctors } from './../../../api/doctorApi';
import { fetchHeadOffices, createHeadOffice, updateHeadOffice, deleteHeadOffice } from './../../../api/headofficeApi';
import { fetchStates } from './../../../api/stateApi';
import BASE_URL from '../../../BaseUrl/baseUrl';

const HeadOffices = () => {   
  const [showForm, setShowForm] = useState(false);
  const [editingOffice, setEditingOffice] = useState(null);
  const [headOffices, setHeadOffices] = useState([]);
  const [states, setStates] = useState([]);
  const [users, setUsers] = useState([]);
  const [doctorList, setDoctorList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    stateId: '', // Changed from 'state' to 'stateId' to match SQL model
    pincode: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      console.log('Fetching head offices data...');
      
      // Get authentication token
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      };
      
      // Fetch head offices
      const headOfficesResponse = await fetchHeadOffices();
      // Handle different response formats from SQL backend
      const headOfficesData = headOfficesResponse.data || headOfficesResponse;
      setHeadOffices(Array.isArray(headOfficesData) ? headOfficesData : []);

      // Fetch states
      const statesResponse = await fetchStates();
      // Handle different response formats from SQL backend
      const statesData = statesResponse.data || statesResponse;
      setStates(Array.isArray(statesData) ? statesData : []);

      // Fetch users with proper authentication
      try {
        const usersResponse = await fetch(`${BASE_URL}/api/users`, {
          headers
        });
        
        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          console.log('Users data:', usersData);
          
          // Handle different response structures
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
          console.warn('Failed to fetch users:', usersResponse.status, usersResponse.statusText);
          setUsers([]);
        }
      } catch (userErr) {
        console.warn('Failed to fetch users:', userErr);
        setUsers([]);
      }

      // Fetch doctors with enhanced error handling
      try {
        const doctorsData = await fetchDoctors();
        console.log('Doctors data:', doctorsData);
        
        // Since fetchDoctors now returns the processed array directly
        setDoctorList(Array.isArray(doctorsData) ? doctorsData : []);
      } catch (doctorErr) {
        console.warn('Failed to fetch doctors:', doctorErr);
        setDoctorList([]);
      }

    } catch (err) {
      console.error('Error fetching data:', err);
      setError(`Failed to load data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (!formData.name.trim()) {
      setError('Head Office name is required');
      setLoading(false);
      return;
    }

    try {
      // Prepare data for SQL backend (use stateId instead of state)
      const headOfficeData = {
        name: formData.name,
        stateId: formData.stateId || null, // Changed from 'state' to 'stateId'
        pincode: formData.pincode || null
      };

      if (editingOffice) {
        const updatedOffice = await updateHeadOffice(editingOffice.id || editingOffice._id, headOfficeData);
        // Handle different response formats
        const updatedOfficeData = updatedOffice.data || updatedOffice;
        setHeadOffices(prev => prev.map(office => 
          (office.id === (editingOffice.id || editingOffice._id) || office._id === (editingOffice.id || editingOffice._id)) 
            ? updatedOfficeData 
            : office
        ));
        setSuccess('Head Office updated successfully!');
      } else {
        const newHeadOffice = await createHeadOffice(headOfficeData);
        // Handle different response formats
        const newHeadOfficeData = newHeadOffice.data || newHeadOffice;
        setHeadOffices(prev => [...prev, newHeadOfficeData]);
        setSuccess('Head Office created successfully!');
      }
      
      resetForm();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.message || 'Failed to save head office');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (office) => {
    setEditingOffice(office);
    setFormData({
      name: office.name || '',
      stateId: office.state ? (office.state.id || office.state._id) : '', // Changed to stateId
      pincode: office.pincode || ''
    });
    setShowForm(true);
  };

  const handleDeleteHeadOffice = async (id) => {
    if (window.confirm('Are you sure you want to delete this head office?')) {
      try {
        await deleteHeadOffice(id);
        setHeadOffices(prev => prev.filter(office => (office.id === id || office._id === id)));
        setSuccess('Head Office deleted successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } catch (error) {
        setError(error.message || 'Failed to delete head office');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      stateId: '', // Changed to stateId
      pincode: ''
    });
    setEditingOffice(null);
    setShowForm(false);
    setError('');
  };

  const filteredOffices = headOffices.filter(office => {
    const matchesSearch = office.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (office.State && office.State.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesState = selectedState === '' || (office.stateId === selectedState) || (office.State && office.State.id === selectedState);
    
    return matchesSearch && matchesState;
  });

  // Helper function to get the ID field (could be id or _id)
  const getOfficeId = (office) => office.id || office._id;

  // Count users assigned to a head office (using many-to-many relationship)
  const countUsersForOffice = (officeId) => {
    return users.filter(user => {
      // Check if user has headOffices array (many-to-many)
      if (user.headOffices && Array.isArray(user.headOffices)) {
        return user.headOffices.some(headOffice => 
          (headOffice.id === officeId || headOffice._id === officeId)
        );
      }
      // Fallback to direct headOffice field (one-to-many)
      if (user.headOffice) {
        if (typeof user.headOffice === 'object') {
          return (user.headOffice.id === officeId || user.headOffice._id === officeId);
        }
        return user.headOffice.toString() === officeId.toString();
      }
      return false;
    }).length;
  };

  // Count doctors assigned to a head office
  const countDoctorsForOffice = (officeId) => {
    return doctorList.filter(doctor => {
      if (doctor.headOffice) {
        if (typeof doctor.headOffice === 'object') {
          return (doctor.headOffice.id === officeId || doctor.headOffice._id === officeId);
        }
        return doctor.headOffice.toString() === officeId.toString();
      }
      return false;
    }).length;
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <FiHome className="mr-3 text-indigo-600" />
              Head Offices
            </h1>
            <p className="text-gray-600 mt-2">Manage your organization's head office locations</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors flex items-center mr-4"
          >
            <FiPlus className="mr-2" />
            Add Head Office
          </button>
         
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
          <FiCheck className="w-5 h-5 text-green-600 mr-3" />
          <span className="text-green-800">{success}</span>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
          <FiAlertCircle className="w-5 h-5 text-red-600 mr-3" />
          <span className="text-red-800">{error}</span>
        </div>
      )}

      {/* Summary Card */}
      <div className="mb-6">
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Summary
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-700">{headOffices.length}</div>
              <div className="text-sm text-blue-600 mt-1">Total Head Offices</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-700">
                {users.filter(user => {
                  // Check for many-to-many relationship
                  if (user.headOffices && Array.isArray(user.headOffices) && user.headOffices.length > 0) {
                    return true;
                  }
                  // Fallback to direct relationship
                  if (user.headOffice) {
                    return user.headOffice && (typeof user.headOffice === 'string' || (typeof user.headOffice === 'object' && (user.headOffice.id || user.headOffice._id)));
                  }
                  return false;
                }).length}
                <span className="text-lg text-green-600">/{users.length}</span>
              </div>
              <div className="text-sm text-green-600 mt-1">Users Assigned to Head Offices</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-700">
                {doctorList.filter(doctor => {
                  if (!doctor.headOffice) return false;
                  return doctor.headOffice && (typeof doctor.headOffice === 'string' || (typeof doctor.headOffice === 'object' && (doctor.headOffice.id || doctor.headOffice._id)));
                }).length}
                <span className="text-lg text-purple-600">/{doctorList.length}</span>
              </div>
              <div className="text-sm text-purple-600 mt-1">Doctors Assigned to Head Offices</div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="mb-6 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search head offices..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        
        <div className="relative min-w-48">
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white"
          >
            <option value="">All States</option>
            {states.map((state) => (
              <option key={state.id || state._id} value={state.id || state._id}>
                {state.name} ({state.code})
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>
      
      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-xl  max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {editingOffice ? 'Edit Head Office' : 'Add New Head Office'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Head Office Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter head office name (e.g., Mumbai Head Office)"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State (Optional)
                </label>
                <select
                  name="stateId" // Changed from 'state' to 'stateId'
                  value={formData.stateId}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
                >
                  <option value="">Select State (Optional)</option>
                  {states.map((state) => (
                    <option key={state.id || state._id} value={state.id || state._id}>
                      {state.name} ({state.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FiMapPin className="inline mr-2" />
                  PIN Code (Optional)
                </label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="Enter PIN code (e.g., 110001)"
                  maxLength="6"
                  pattern="[0-9]{6}"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
                />
                <p className="mt-1 text-xs text-gray-500">
                  6-digit PIN code for the head office location
                </p>
              </div>

              <div className="flex justify-end space-x-3 pt-6">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Saving...' : (editingOffice ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Head Office Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 animate-pulse">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div className="ml-3">
                    <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-24"></div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
                  <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
                </div>
              </div>
              <div className="space-y-3 mb-6">
                <div className="h-3 bg-gray-200 rounded w-full"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-100 rounded-lg p-4">
                  <div className="h-4 bg-gray-200 rounded w-16 mb-2"></div>
                  <div className="h-6 bg-gray-200 rounded w-8"></div>
                </div>
                <div className="bg-gray-100 rounded-lg p-4">
                  <div className="h-4 bg-gray-200 rounded w-16 mb-2"></div>
                  <div className="h-6 bg-gray-200 rounded w-8"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOffices.map((office) => {
          console.log('Processing office:', office.name, 'ID:', getOfficeId(office));
          console.log('Sample users:', users.slice(0, 3).map(u => ({ id: u.id || u._id, name: u.name, headOffices: u.headOffices, headOffice: u.headOffice })));
          console.log('Sample doctors:', doctorList.slice(0, 3).map(d => ({ id: d.id || d._id, name: d.name, headOffice: d.headOffice })));
          
          // Use the new counting functions
          const assignedUsersCount = countUsersForOffice(getOfficeId(office));
          const assignedDoctorsCount = countDoctorsForOffice(getOfficeId(office));
          
          console.log('Office:', office.name, 'Users:', assignedUsersCount, 'Doctors:', assignedDoctorsCount);
          
          return (
            <div
              key={getOfficeId(office)}
              className="bg-white rounded-xl shadow-sm shadow-gray-300 p-6 transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                    <FiHome className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-lg font-semibold text-gray-900">{office.name}</h3>
                    {office.State && (
                      <p className="text-sm text-gray-500">{office.State.name}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(office)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit Head Office"
                  >
                    <FiEdit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteHeadOffice(getOfficeId(office))}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Head Office"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {office.State && (
                  <p className="text-sm text-gray-600 flex items-center">
                    <FiMapPin className="w-4 h-4 mr-2 text-gray-400" />
                    <span className="font-medium">{office.State.name} ({office.State.code})</span>
                  </p>
                )}
                {office.pincode && (
                  <p className="text-sm text-gray-600 flex items-center">
                    <FiMapPin className="w-4 h-4 mr-2 text-gray-400" />
                    <span className="font-medium">PIN: {office.pincode}</span>
                  </p>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    <span className="font-medium">Users:</span> {assignedUsersCount}
                  </span>
                  <span className="text-gray-600">
                    <span className="font-medium">Doctors:</span> {assignedDoctorsCount}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        </div>
      )}

      {!loading && filteredOffices.length === 0 && (
        <div className="text-center py-12">
          <FiHome className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No head offices found</h3>
          <p className="text-gray-500">
            {searchTerm ? 'Try adjusting your search terms' : 'Get started by adding your first head office'}
          </p>
        </div>
      )}
    </div>
  );
};

export default HeadOffices;