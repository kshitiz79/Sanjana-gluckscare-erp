// src/pages/AdminDashboard/ApprovalManagement.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { leaveApi } from '../../api/leaveApi';
import {
  FiClock,
  FiCheck,
  FiX,
  FiEye,
  FiUser,
  FiCalendar,
  FiMessageSquare,
  FiFilter,
  FiRefreshCw,
  FiDownload,
  FiSearch
} from 'react-icons/fi';

const ApprovalManagement = () => {
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [allLeaves, setAllLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [actionType, setActionType] = useState('');
  const [comments, setComments] = useState('');
  const [activeTab, setActiveTab] = useState('pending');
  const [filters, setFilters] = useState({
    status: '',
    leaveType: '',
    employee: '',
    dateRange: ''
  });

  const tabs = [
    { id: 'pending', label: 'Pending Approvals', icon: FiClock, count: pendingApprovals.length },
    { id: 'all', label: 'All Applications', icon: FiCalendar, count: allLeaves.length }
  ];

  // Temporary feature flag to disable pending approvals API until backend is fixed
  const ENABLE_PENDING_APPROVALS = true; // Set to true when backend is fixed

  useEffect(() => {
    if (activeTab === 'pending') {
      if (ENABLE_PENDING_APPROVALS) {
        fetchPendingApprovals();
      } else {
        // Show temporary message instead of making API call
        setError({
          type: 'maintenance',
          message: 'Pending approvals feature is temporarily unavailable due to server maintenance. Please try again later or contact your administrator.'
        });
      }
    } else {
      fetchAllLeaves();
    }
  }, [activeTab]);

  const fetchPendingApprovals = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await leaveApi.getPendingApprovals();
      setPendingApprovals(response.data.data || []);
    } catch (error) {
      console.error('Error fetching pending approvals:', error);
      setPendingApprovals([]); // Set empty array on error
      
      // Set error state for display
      if (error.response?.status === 500) {
        setError({
          type: 'server',
          message: 'Server error occurred while fetching pending approvals. Please contact your administrator or try again later.'
        });
        toast.error('Server error: Unable to fetch pending approvals. Please contact your administrator.');
      } else if (error.response?.status === 403) {
        setError({
          type: 'permission',
          message: 'You do not have permission to view pending approvals.'
        });
        toast.error('You do not have permission to view pending approvals.');
      } else if (error.response?.status === 401) {
        setError({
          type: 'auth',
          message: 'Your session has expired. Please log in again.'
        });
        toast.error('Your session has expired. Please log in again.');
      } else {
        setError({
          type: 'general',
          message: error.response?.data?.message || 'Failed to fetch pending approvals'
        });
        toast.error(error.response?.data?.message || 'Failed to fetch pending approvals');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAllLeaves = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await leaveApi.getAllLeaves();
      setAllLeaves(response.data.data || []);
    } catch (error) {
      console.error('Error fetching leave applications:', error);
      setAllLeaves([]); // Set empty array on error
      
      // Set error state for display
      if (error.response?.status === 500) {
        setError({
          type: 'server',
          message: 'Server error occurred while fetching leave applications. Please contact your administrator or try again later.'
        });
        toast.error('Server error: Unable to fetch leave applications. Please contact your administrator.');
      } else if (error.response?.status === 403) {
        setError({
          type: 'permission',
          message: 'You do not have permission to view leave applications.'
        });
        toast.error('You do not have permission to view leave applications.');
      } else if (error.response?.status === 401) {
        setError({
          type: 'auth',
          message: 'Your session has expired. Please log in again.'
        });
        toast.error('Your session has expired. Please log in again.');
      } else {
        setError({
          type: 'general',
          message: error.response?.data?.message || 'Failed to fetch leave applications'
        });
        toast.error(error.response?.data?.message || 'Failed to fetch leave applications');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleApproveReject = async (leaveId, action) => {
    try {
      await leaveApi.approveRejectLeave(leaveId, {
        action,
        comments
      });
      
      toast.success(`Leave ${action}d successfully`);
      setShowModal(false);
      setSelectedLeave(null);
      setComments('');
      
      // Refresh both lists
      fetchPendingApprovals();
      fetchAllLeaves();
    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to ${action} leave`);
    }
  };

  const openApprovalModal = (leave, action) => {
    setSelectedLeave(leave);
    setActionType(action);
    setShowModal(true);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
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

  const getStatusIcon = (status) => {
    const icons = {
      'Pending': FiClock,
      'Approved': FiCheck,
      'Rejected': FiX,
      'Cancelled': FiX
    };
    const IconComponent = icons[status] || FiClock;
    const colors = {
      'Pending': 'text-yellow-600',
      'Approved': 'text-green-600',
      'Rejected': 'text-red-600',
      'Cancelled': 'text-gray-600'
    };
    return <IconComponent className={`w-4 h-4 ${colors[status]}`} />;
  };

  const exportToCSV = () => {
    const data = activeTab === 'pending' ? pendingApprovals : allLeaves;
    const csvContent = [
      ['Employee', 'Leave Type', 'Start Date', 'End Date', 'Days', 'Status', 'Applied Date'].join(','),
      ...data.map(leave => [
        leave.employeeId?.name || 'N/A',
        leave.leaveTypeId?.name || 'N/A',
        new Date(leave.startDate).toLocaleDateString(),
        new Date(leave.endDate).toLocaleDateString(),
        leave.totalDays,
        leave.status,
        new Date(leave.appliedDate).toLocaleDateString()
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leave_${activeTab}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <FiClock className="mr-3 text-blue-600" />
            Leave Approval Management
          </h1>
          <p className="text-gray-600 mt-1">Review and approve leave applications</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={exportToCSV}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <FiDownload className="mr-2 w-4 h-4" />
            Export
          </button>
          
          <button
            onClick={activeTab === 'pending' ? fetchPendingApprovals : fetchAllLeaves}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FiRefreshCw className="mr-2 w-4 h-4" />
            Refresh
          </button>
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
                {tab.count > 0 && (
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                    activeTab === tab.id 
                      ? 'bg-blue-100 text-blue-600' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="flex items-center space-x-4">
          <FiFilter className="w-5 h-5 text-gray-400" />
          <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <input
                type="text"
                placeholder="Search employee..."
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                value={filters.employee}
                onChange={(e) => setFilters({...filters, employee: e.target.value})}
              />
            </div>
            
            <div>
              <select
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
              >
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            
            <div>
              <select
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                value={filters.leaveType}
                onChange={(e) => setFilters({...filters, leaveType: e.target.value})}
              >
                <option value="">All Leave Types</option>
                <option value="Annual Leave">Annual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Casual Leave">Casual Leave</option>
              </select>
            </div>
            
            <div>
              <input
                type="date"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                value={filters.dateRange}
                onChange={(e) => setFilters({...filters, dateRange: e.target.value})}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      ) : error ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <FiX className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">
            {error.type === 'server' ? 'Server Error' : 
             error.type === 'permission' ? 'Access Denied' :
             error.type === 'auth' ? 'Session Expired' : 
             error.type === 'maintenance' ? 'Feature Temporarily Unavailable' : 'Error'}
          </h3>
          <p className="text-gray-600 mb-4">{error.message}</p>
          {error.type !== 'maintenance' && (
            <button
              onClick={activeTab === 'pending' ? fetchPendingApprovals : fetchAllLeaves}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <FiRefreshCw className="mr-2 w-4 h-4" />
              Try Again
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Pending Approvals Tab */}
          {activeTab === 'pending' && (
            <div className="p-6">
              {pendingApprovals.length === 0 && !error ? (
                <div className="text-center py-12">
                  <FiCheck className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">All Caught Up!</h3>
                  <p className="text-gray-600">No pending leave approvals at the moment.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {pendingApprovals.map((leave) => (
                    <div key={leave._id} className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          {/* Employee Info */}
                          <div className="flex items-center mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                              <FiUser className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                              <h4 className="text-lg font-semibold text-gray-900">{leave.employeeId?.name || 'N/A'}</h4>
                              <p className="text-sm text-gray-500">{leave.employeeId?.employeeCode || 'N/A'} • {leave.employeeId?.role || 'N/A'}</p>
                            </div>
                          </div>

                          {/* Leave Details Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
                            <div>
                              <div className="flex items-center mb-2">
                                <div 
                                  className="w-4 h-4 rounded-full mr-2"
                                  style={{ backgroundColor: leave.leaveTypeId?.color || '#gray' }}
                                ></div>
                                <span className="text-sm font-medium text-gray-900">
                                  {leave.leaveTypeId?.name || 'N/A'}
                                </span>
                                <span className="ml-2 text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                  {leave.leaveTypeId?.code || 'N/A'}
                                </span>
                              </div>
                            </div>

                            <div>
                              <div className="flex items-center text-sm text-gray-600 mb-1">
                                <FiCalendar className="w-4 h-4 mr-1" />
                                <span>Duration</span>
                              </div>
                              <p className="text-sm font-medium text-gray-900">
                                {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                              </p>
                              <p className="text-xs text-gray-500">
                                {leave.totalDays} day{leave.totalDays !== 1 ? 's' : ''}
                                {leave.isHalfDay && ` (${leave.halfDayType})`}
                              </p>
                            </div>

                            <div>
                              <div className="text-sm text-gray-600 mb-1">Applied</div>
                              <p className="text-sm font-medium text-gray-900">
                                {formatDate(leave.appliedDate)}
                              </p>
                            </div>
                          </div>

                          {/* Reason */}
                          <div className="mb-4">
                            <div className="text-sm font-medium text-gray-700 mb-2">Reason:</div>
                            <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                              {leave.reason}
                            </p>
                          </div>

                          {/* Emergency Contact */}
                          {leave.emergencyContact && leave.emergencyContact.name && (
                            <div className="mb-4">
                              <div className="text-sm font-medium text-gray-700 mb-2">Emergency Contact:</div>
                              <p className="text-sm text-gray-900">
                                {leave.emergencyContact.name} ({leave.emergencyContact.relation}) - {leave.emergencyContact.phone}
                              </p>
                            </div>
                          )}

                          {/* Handover Notes */}
                          {leave.handoverNotes && (
                            <div className="mb-4">
                              <div className="text-sm font-medium text-gray-700 mb-2">Handover Notes:</div>
                              <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                                {leave.handoverNotes}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col space-y-2 ml-6">
                          <button
                            onClick={() => openApprovalModal(leave, 'approve')}
                            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                          >
                            <FiCheck className="w-4 h-4 mr-2" />
                            Approve
                          </button>
                          
                          <button
                            onClick={() => openApprovalModal(leave, 'reject')}
                            className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                          >
                            <FiX className="w-4 h-4 mr-2" />
                            Reject
                          </button>
                          
                          <button
                            className="flex items-center px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                            title="View Details"
                          >
                            <FiEye className="w-4 h-4 mr-2" />
                            Details
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* All Applications Tab */}
          {activeTab === 'all' && (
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
                  {allLeaves.filter(leave => leave && leave._id).map((leave) => (
                    <tr key={leave._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                            <FiUser className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {leave.employeeId?.name || 'N/A'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {leave.employeeId?.employeeCode || 'N/A'}
                            </div>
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
                          {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {leave.totalDays} day{leave.totalDays !== 1 ? 's' : ''}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(leave.appliedDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getStatusIcon(leave.status)}
                          <span className="ml-2">{getStatusBadge(leave.status)}</span>
                        </div>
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

      {/* Approval/Rejection Modal */}
      {showModal && selectedLeave && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {actionType === 'approve' ? 'Approve' : 'Reject'} Leave Application
              </h3>
              
              <div className="mb-4 p-4 bg-gray-50 rounded-md">
                <div className="text-sm text-gray-600 mb-2">Employee:</div>
                <div className="font-medium text-gray-900">{selectedLeave.employeeId?.name || 'N/A'}</div>
                
                <div className="text-sm text-gray-600 mb-2 mt-3">Leave Type:</div>
                <div className="font-medium text-gray-900">{selectedLeave.leaveTypeId?.name || 'N/A'}</div>
                
                <div className="text-sm text-gray-600 mb-2 mt-3">Duration:</div>
                <div className="font-medium text-gray-900">
                  {formatDate(selectedLeave.startDate)} - {formatDate(selectedLeave.endDate)}
                  <span className="text-sm text-gray-500 ml-2">
                    ({selectedLeave.totalDays} day{selectedLeave.totalDays !== 1 ? 's' : ''})
                  </span>
                </div>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Comments {actionType === 'reject' && '*'}
                </label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  required={actionType === 'reject'}
                  rows="3"
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder={`Add your comments for ${actionType}ing this leave...`}
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setSelectedLeave(null);
                    setComments('');
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleApproveReject(selectedLeave._id, actionType)}
                  className={`px-4 py-2 text-sm font-medium text-white rounded-md transition-colors ${
                    actionType === 'approve' 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {actionType === 'approve' ? 'Approve Leave' : 'Reject Leave'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalManagement;