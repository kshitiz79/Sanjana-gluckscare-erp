// src/pages/AdminDashboard/LeaveManagement.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { leaveApi } from '../../api/leaveApi';
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiSettings,
  FiUsers,
  FiCalendar,
  FiClock,
  FiCheck,
  FiX,
  FiEye
} from 'react-icons/fi';

const LeaveManagement = () => {
  const [activeTab, setActiveTab] = useState('types');
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingType, setEditingType] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    maxDaysPerYear: '',
    maxConsecutiveDays: '',
    carryForward: false,
    carryForwardLimit: '',
    encashable: false,
    requiresDocuments: false,
    documentTypes: [],
    applicableFor: ['All'],
    minimumServiceMonths: '',
    advanceApplication: '',
    color: '#3B82F6'
  });

  const tabs = [
    { id: 'types', label: 'Leave Types', icon: FiSettings },
    { id: 'applications', label: 'Leave Applications', icon: FiCalendar },
    { id: 'approvals', label: 'Pending Approvals', icon: FiClock }
  ];

  const applicableForOptions = ['All', 'Male', 'Female', 'Permanent', 'Contract', 'Probation'];
  const documentTypeOptions = ['Medical Certificate', 'Travel Documents', 'Marriage Certificate', 'Death Certificate'];

  useEffect(() => {
    if (activeTab === 'types') {
      fetchLeaveTypes();
    } else if (activeTab === 'applications') {
      fetchLeaveApplications();
    }
  }, [activeTab]);

  const fetchLeaveTypes = async () => {
    try {
      setLoading(true);
      const response = await leaveApi.getAllLeaveTypes();
      // Filter out any null or invalid entries
      const validLeaveTypes = (response.data.data || []).filter(leaveType => 
        leaveType && leaveType._id && typeof leaveType === 'object'
      );
      setLeaveTypes(validLeaveTypes);
    } catch (error) {
      console.error('Error fetching leave types:', error);
      toast.error('Failed to fetch leave types');
      setLeaveTypes([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaveApplications = async () => {
    try {
      setLoading(true);
      const response = await leaveApi.getAllLeaves();
      // Filter out any null or invalid entries
      const validLeaves = (response.data.data || []).filter(leave => 
        leave && leave._id && typeof leave === 'object'
      );
      setLeaves(validLeaves);
    } catch (error) {
      console.error('Error fetching leave applications:', error);
      toast.error('Failed to fetch leave applications');
      setLeaves([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingType) {
        await leaveApi.updateLeaveType(editingType._id, formData);
        toast.success('Leave type updated successfully');
      } else {
        await leaveApi.createLeaveType(formData);
        toast.success('Leave type created successfully');
      }
      
      setShowModal(false);
      setEditingType(null);
      resetForm();
      fetchLeaveTypes();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save leave type');
    }
  };

  const handleEdit = (leaveType) => {
    setEditingType(leaveType);
    setFormData({
      name: leaveType.name,
      code: leaveType.code,
      description: leaveType.description || '',
      maxDaysPerYear: leaveType.maxDaysPerYear.toString(),
      maxConsecutiveDays: leaveType.maxConsecutiveDays?.toString() || '',
      carryForward: leaveType.carryForward,
      carryForwardLimit: leaveType.carryForwardLimit?.toString() || '',
      encashable: leaveType.encashable,
      requiresDocuments: leaveType.requiresDocuments,
      documentTypes: leaveType.documentTypes || [],
      applicableFor: leaveType.applicableFor || ['All'],
      minimumServiceMonths: leaveType.minimumServiceMonths?.toString() || '',
      advanceApplication: leaveType.advanceApplication?.toString() || '',
      color: leaveType.color || '#3B82F6'
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this leave type?')) {
      try {
        await leaveApi.deleteLeaveType(id);
        toast.success('Leave type deleted successfully');
        fetchLeaveTypes();
      } catch (error) {
        toast.error('Failed to delete leave type');
      }
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await leaveApi.toggleLeaveTypeStatus(id);
      toast.success('Leave type status updated');
      fetchLeaveTypes();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      description: '',
      maxDaysPerYear: '',
      maxConsecutiveDays: '',
      carryForward: false,
      carryForwardLimit: '',
      encashable: false,
      requiresDocuments: false,
      documentTypes: [],
      applicableFor: ['All'],
      minimumServiceMonths: '',
      advanceApplication: '',
      color: '#3B82F6'
    });
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Approved': 'bg-green-100 text-green-800',
      'Rejected': 'bg-red-100 text-red-800',
      'Cancelled': 'bg-gray-100 text-gray-800'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[status]}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <FiUsers className="mr-3 text-blue-600" />
            Leave Management
          </h1>
          <p className="text-gray-600 mt-1">Manage leave types and applications</p>
        </div>
        
        {activeTab === 'types' && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FiPlus className="mr-2 w-4 h-4" />
            Add Leave Type
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <IconComponent className="mr-2 w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Leave Types Tab */}
      {activeTab === 'types' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : leaveTypes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No leave types found</p>
            </div>
          ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Leave Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Max Days/Year
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Carry Forward
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {leaveTypes.filter(leaveType => leaveType && leaveType._id).map((leaveType) => (
                  <tr key={leaveType._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div 
                          className="w-4 h-4 rounded-full mr-3"
                          style={{ backgroundColor: leaveType.color }}
                        ></div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {leaveType.name}
                          </div>
                          {leaveType.description && (
                            <div className="text-sm text-gray-500">
                              {leaveType.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {leaveType.code}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {leaveType.maxDaysPerYear}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        leaveType.carryForward 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {leaveType.carryForward ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleStatus(leaveType._id)}
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          leaveType.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {leaveType.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleEdit(leaveType)}
                        className="text-indigo-600 hover:text-indigo-900 mr-3"
                      >
                        <FiEdit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(leaveType._id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>
      )}

      {/* Leave Applications Tab */}
      {activeTab === 'applications' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : leaves.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No leave applications found</p>
            </div>
          ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Leave Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Applied Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {leaves.filter(leave => leave && leave._id).map((leave) => (
                  <tr key={leave._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {leave.employeeId?.name || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {leave.employeeId?.employeeCode || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full mr-2"
                          style={{ backgroundColor: leave.leaveTypeId?.color || '#gray' }}
                        ></div>
                        <span className="text-sm text-gray-900">
                          {leave.leaveTypeId?.name || 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>
                        {leave.startDate && leave.endDate ? 
                          `${new Date(leave.startDate).toLocaleDateString()} - ${new Date(leave.endDate).toLocaleDateString()}` 
                          : 'N/A'
                        }
                      </div>
                      <div className="text-xs text-gray-500">
                        {leave.totalDays || 0} day{(leave.totalDays || 0) !== 1 ? 's' : ''}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {leave.appliedDate ? new Date(leave.appliedDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(leave.status || 'Pending')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        className="text-blue-600 hover:text-blue-900"
                        title="View Details"
                      >
                        <FiEye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>
      )}

      {/* Add/Edit Leave Type Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingType ? 'Edit Leave Type' : 'Add New Leave Type'}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Leave Type Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                      placeholder="e.g., Annual Leave"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Code *
                    </label>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                      required
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                      placeholder="e.g., AL"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    rows="2"
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="Optional description"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Max Days/Year *
                    </label>
                    <input
                      type="number"
                      value={formData.maxDaysPerYear}
                      onChange={(e) => setFormData({...formData, maxDaysPerYear: e.target.value})}
                      required
                      min="0"
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Max Consecutive Days
                    </label>
                    <input
                      type="number"
                      value={formData.maxConsecutiveDays}
                      onChange={(e) => setFormData({...formData, maxConsecutiveDays: e.target.value})}
                      min="1"
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Color
                    </label>
                    <input
                      type="color"
                      value={formData.color}
                      onChange={(e) => setFormData({...formData, color: e.target.value})}
                      className="w-full h-10 border border-gray-300 rounded-md"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.carryForward}
                        onChange={(e) => setFormData({...formData, carryForward: e.target.checked})}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Allow Carry Forward</span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.encashable}
                        onChange={(e) => setFormData({...formData, encashable: e.target.checked})}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Encashable</span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.requiresDocuments}
                        onChange={(e) => setFormData({...formData, requiresDocuments: e.target.checked})}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Requires Documents</span>
                    </label>
                  </div>

                  <div>
                    {formData.carryForward && (
                      <div className="mb-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Carry Forward Limit
                        </label>
                        <input
                          type="number"
                          value={formData.carryForwardLimit}
                          onChange={(e) => setFormData({...formData, carryForwardLimit: e.target.value})}
                          min="0"
                          className="w-full border border-gray-300 rounded-md px-3 py-2"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingType(null);
                      resetForm();
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    {editingType ? 'Update Leave Type' : 'Add Leave Type'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaveManagement;