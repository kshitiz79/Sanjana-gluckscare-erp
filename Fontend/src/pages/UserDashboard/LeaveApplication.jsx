// src/pages/UserDashboard/LeaveApplication.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

import { leaveApi } from '../../api/leaveApi';
import {
  FiCalendar,
  FiPlus,
  FiClock,
  FiCheck,
  FiX,
  FiEye,
  FiTrash2
} from 'react-icons/fi';

const LeaveApplication = () => {
  const [activeTab, setActiveTab] = useState('apply');
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [myLeaves, setMyLeaves] = useState([]);
  const [leaveBalance, setLeaveBalance] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    leaveTypeId: '',
    startDate: '',
    endDate: '',
    reason: '',
    isHalfDay: false,
    halfDayType: '',
    emergencyContact: {
      name: '',
      phone: '',
      relation: ''
    },
    handoverNotes: ''
  });

  const tabs = [
    { id: 'apply', label: 'Apply Leave', icon: FiPlus },
    { id: 'my-leaves', label: 'My Leaves', icon: FiCalendar },
    { id: 'balance', label: 'Leave Balance', icon: FiClock }
  ];

  useEffect(() => {
    fetchLeaveTypes();
    fetchLeaveBalance();
    if (activeTab === 'my-leaves') {
      fetchMyLeaves();
    }
  }, [activeTab]);

  const fetchLeaveTypes = async () => {
    try {
      const response = await leaveApi.getAllLeaveTypes({ isActive: true });
      setLeaveTypes(response.data.data);
    } catch (error) {
      console.error('Error fetching leave types:', error);
      toast.error('Failed to fetch leave types');
    }
  };

  const fetchMyLeaves = async () => {
    try {
      const response = await leaveApi.getMyLeaves();
      setMyLeaves(response.data.data);
    } catch (error) {
      console.error('Error fetching leaves:', error);
      toast.error('Failed to fetch your leaves');
    }
  };

  const fetchLeaveBalance = async () => {
    try {
      const response = await leaveApi.getLeaveBalance();
      setLeaveBalance(response.data.data);
    } catch (error) {
      console.error('Error fetching leave balance:', error);
      toast.error('Failed to fetch leave balance');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Prepare the data to send
      const dataToSend = {
        ...formData,
        // Ensure halfDayType is null when not a half day leave
        halfDayType: formData.isHalfDay ? formData.halfDayType : null
      };
      
      await leaveApi.applyLeave(dataToSend);
      toast.success('Leave application submitted successfully');
      setShowModal(false);
      resetForm();
      if (activeTab === 'my-leaves') {
        fetchMyLeaves();
      }
      fetchLeaveBalance();
    } catch (error) {
      console.error('Error submitting leave application:', error);
      toast.error(error.response?.data?.message || 'Failed to submit leave application');
    }
  };

  const handleCancelLeave = async (leaveId) => {
    if (window.confirm('Are you sure you want to cancel this leave application?')) {
      try {
        await leaveApi.cancelLeave(leaveId);
        toast.success('Leave cancelled successfully');
        fetchMyLeaves();
        fetchLeaveBalance();
      } catch (error) {
        console.error('Error cancelling leave:', error);
        toast.error('Failed to cancel leave');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      leaveTypeId: '',
      startDate: '',
      endDate: '',
      reason: '',
      isHalfDay: false,
      halfDayType: '',
      emergencyContact: {
        name: '',
        phone: '',
        relation: ''
      },
      handoverNotes: ''
    });
  };

  const calculateLeaveDays = () => {
    if (!formData.startDate || !formData.endDate) return 0;
    
    if (formData.isHalfDay) return 0.5;
    
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const timeDiff = end.getTime() - start.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
    
    return Math.max(0, daysDiff);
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

  const getStatusIcon = (status) => {
    const icons = {
      'Pending': FiClock,
      'Approved': FiCheck,
      'Rejected': FiX,
      'Cancelled': FiX
    };
    const IconComponent = icons[status] || FiClock;
    return <IconComponent className="w-4 h-4" />;
  };



  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <FiCalendar className="mr-3 text-blue-600" />
            Leave Management
          </h1>
          <p className="text-gray-600 mt-1">Apply for leave and manage your applications</p>
        </div>
  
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

      {/* Apply Leave Tab */}
      {activeTab === 'apply' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Leave Balance Cards */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Leave Balance</h3>
            <div className="space-y-4">
              {leaveBalance.map((balance) => (
                <div key={balance.leaveType.id} className="bg-white p-4 rounded-lg shadow-md border-l-4" 
                     style={{ borderLeftColor: balance.leaveType.color }}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{balance.leaveType.name}</h4>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      {balance.leaveType.code}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div className="text-center">
                      <div className="font-semibold text-blue-600">{balance.allocated}</div>
                      <div className="text-gray-500">Allocated</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-red-600">{balance.used}</div>
                      <div className="text-gray-500">Used</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-green-600">{balance.balance}</div>
                      <div className="text-gray-500">Balance</div>
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${balance.allocated > 0 ? (balance.used / balance.allocated) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Apply Form */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Leave Application</h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Leave Type *
                    </label>
                    <select
                      value={formData.leaveTypeId}
                      onChange={(e) => setFormData({...formData, leaveTypeId: e.target.value})}
                      required
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option value="">Select Leave Type</option>
                      {leaveTypes.map(type => (
                        <option key={type._id} value={type._id}>
                          {type.name} ({type.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center mt-6">
                      <input
                        type="checkbox"
                        checked={formData.isHalfDay}
                        onChange={(e) => setFormData({...formData, isHalfDay: e.target.checked})}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Half Day Leave</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date *
                    </label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                      required
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {formData.isHalfDay ? 'Half Day Type' : 'End Date *'}
                    </label>
                    {formData.isHalfDay ? (
                      <select
                        value={formData.halfDayType}
                        onChange={(e) => setFormData({...formData, halfDayType: e.target.value})}
                        className="w-full border border-gray-300 rounded-md px-3 py-2"
                      >
                        <option value="">Select Half Day Type</option>
                        <option value="First Half">First Half</option>
                        <option value="Second Half">Second Half</option>
                      </select>
                    ) : (
                      <input
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                        required={!formData.isHalfDay}
                        className="w-full border border-gray-300 rounded-md px-3 py-2"
                      />
                    )}
                  </div>
                </div>

                {(formData.startDate && (formData.endDate || formData.isHalfDay)) && (
                  <div className="bg-blue-50 p-3 rounded-md">
                    <p className="text-sm text-blue-800">
                      Total Leave Days: <span className="font-semibold">{calculateLeaveDays()}</span>
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason *
                  </label>
                  <textarea
                    value={formData.reason}
                    onChange={(e) => setFormData({...formData, reason: e.target.value})}
                    required
                    rows="3"
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="Please provide reason for leave"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Submit Application
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* My Leaves Tab */}
      {activeTab === 'my-leaves' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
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
                {myLeaves.map((leave) => (
                  <tr key={leave._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full mr-3"
                          style={{ backgroundColor: leave.leaveTypeId.color }}
                        ></div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {leave.leaveTypeId.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {leave.leaveTypeId.code}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>
                        {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-gray-500">
                        {leave.totalDays} day{leave.totalDays !== 1 ? 's' : ''}
                        {leave.isHalfDay && ` (${leave.halfDayType})`}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(leave.appliedDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getStatusIcon(leave.status)}
                        <span className="ml-2">{getStatusBadge(leave.status)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        className="text-blue-600 hover:text-blue-900 mr-3"
                        title="View Details"
                      >
                        <FiEye className="w-4 h-4" />
                      </button>
                      {leave.status === 'Pending' && (
                        <button
                          onClick={() => handleCancelLeave(leave._id)}
                          className="text-red-600 hover:text-red-900"
                          title="Cancel Leave"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Leave Balance Tab */}
      {activeTab === 'balance' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {leaveBalance.map((balance) => (
            <div key={balance.leaveType.id} className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div 
                    className="w-4 h-4 rounded-full mr-3"
                    style={{ backgroundColor: balance.leaveType.color }}
                  ></div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {balance.leaveType.name}
                  </h3>
                </div>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                  {balance.leaveType.code}
                </span>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Allocated:</span>
                  <span className="font-semibold text-blue-600">{balance.allocated} days</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Used:</span>
                  <span className="font-semibold text-red-600">{balance.used} days</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Balance:</span>
                  <span className="font-semibold text-green-600">{balance.balance} days</span>
                </div>
                
                <div className="pt-2">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Usage</span>
                    <span>{balance.allocated > 0 ? Math.round((balance.used / balance.allocated) * 100) : 0}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${balance.allocated > 0 ? (balance.used / balance.allocated) * 100 : 0}%`,
                        backgroundColor: balance.leaveType.color
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}



      {/* Apply Leave Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Apply for Leave
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Form content similar to quick apply but with more fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Leave Type *
                    </label>
                    <select
                      value={formData.leaveTypeId}
                      onChange={(e) => setFormData({...formData, leaveTypeId: e.target.value})}
                      required
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option value="">Select Leave Type</option>
                      {leaveTypes.map(type => (
                        <option key={type._id} value={type._id}>
                          {type.name} ({type.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center mt-6">
                      <input
                        type="checkbox"
                        checked={formData.isHalfDay}
                        onChange={(e) => setFormData({...formData, isHalfDay: e.target.checked})}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Half Day Leave</span>
                    </label>
                  </div>
                </div>

                {/* Additional form fields for emergency contact, handover notes, etc. */}
                
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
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
                    Submit Application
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

export default LeaveApplication;