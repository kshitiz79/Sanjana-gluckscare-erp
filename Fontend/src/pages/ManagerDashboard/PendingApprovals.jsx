// src/pages/ManagerDashboard/PendingApprovals.jsx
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
  FiRefreshCw
} from 'react-icons/fi';

const PendingApprovals = () => {
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [actionType, setActionType] = useState('');
  const [comments, setComments] = useState('');

  // Temporary feature flag to disable pending approvals API until backend is fixed
  const ENABLE_PENDING_APPROVALS = true; // Set to true when backend is fixed

  useEffect(() => {
    if (ENABLE_PENDING_APPROVALS) {
      fetchPendingApprovals();
    } else {
      // Show temporary message instead of making API call
      setError({
        type: 'maintenance',
        message: 'Pending approvals feature is temporarily unavailable due to server maintenance. Please try again later or contact your administrator.'
      });
    }
  }, []);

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
      fetchPendingApprovals();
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

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <FiClock className="mr-3 text-orange-600" />
            Pending Approvals
          </h1>
          <p className="text-gray-600 mt-1">Review and approve leave requests from your team</p>
        </div>

        <button
          onClick={fetchPendingApprovals}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <FiRefreshCw className="mr-2 w-4 h-4" />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading pending approvals...</p>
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
              onClick={fetchPendingApprovals}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <FiRefreshCw className="mr-2 w-4 h-4" />
              Try Again
            </button>
          )}
        </div>
      ) : pendingApprovals.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <FiCheck className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">All Caught Up!</h3>
          <p className="text-gray-600">No pending leave approvals at the moment.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {pendingApprovals.map((leave) => (
            <div key={leave._id} className="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* Employee Info */}
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                      <FiUser className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">{leave.employeeId.name}</h4>
                      <p className="text-sm text-gray-500">{leave.employeeId.employeeCode} • {leave.employeeId.role}</p>
                    </div>
                  </div>

                  {/* Leave Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
                    <div>
                      <div className="flex items-center mb-2">
                        <div
                          className="w-4 h-4 rounded-full mr-2"
                          style={{ backgroundColor: leave.leaveTypeId.color }}
                        ></div>
                        <span className="text-sm font-medium text-gray-900">
                          {leave.leaveTypeId.name}
                        </span>
                        <span className="ml-2 text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          {leave.leaveTypeId.code}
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
                <div className="flex flex-col space-y-3 ml-6">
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
                <div className="font-medium text-gray-900">{selectedLeave.employeeId.name}</div>

                <div className="text-sm text-gray-600 mb-2 mt-3">Leave Type:</div>
                <div className="font-medium text-gray-900">{selectedLeave.leaveTypeId.name}</div>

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
                  className={`px-4 py-2 text-sm font-medium text-white rounded-md transition-colors ${actionType === 'approve'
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

export default PendingApprovals;