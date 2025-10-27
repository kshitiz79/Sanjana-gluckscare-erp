// src/components/ApprovalDashboard.jsx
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
  FiMessageSquare
} from 'react-icons/fi';

const ApprovalDashboard = () => {
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [actionType, setActionType] = useState('');
  const [comments, setComments] = useState('');

  useEffect(() => {
    fetchPendingApprovals();
  }, []);

  const fetchPendingApprovals = async () => {
    try {
      setLoading(true);
      const response = await leaveApi.getPendingApprovals();
      setPendingApprovals(response.data.data);
    } catch {
      toast.error('Failed to fetch pending approvals');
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

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <FiClock className="mr-2 text-orange-600" />
            Pending Approvals ({pendingApprovals.length})
          </h3>
          
          {pendingApprovals.length > 0 && (
            <button
              onClick={fetchPendingApprovals}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Refresh
            </button>
          )}
        </div>
      </div>

      <div className="p-6">
        {pendingApprovals.length === 0 ? (
          <div className="text-center py-8">
            <FiCheck className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">All Caught Up!</h3>
            <p className="text-gray-600">No pending leave approvals at the moment.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingApprovals.map((leave) => (
              <div key={leave._id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Employee Info */}
                    <div className="flex items-center mb-2">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                        <FiUser className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{leave.employeeId.name}</h4>
                        <p className="text-sm text-gray-500">{leave.employeeId.employeeCode}</p>
                      </div>
                    </div>

                    {/* Leave Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                      <div>
                        <div className="flex items-center mb-1">
                          <div 
                            className="w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: leave.leaveTypeId.color }}
                          ></div>
                          <span className="text-sm font-medium text-gray-900">
                            {leave.leaveTypeId.name}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">{leave.leaveTypeId.code}</p>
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
                    <div className="mb-3">
                      <div className="text-sm text-gray-600 mb-1">Reason:</div>
                      <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                        {leave.reason}
                      </p>
                    </div>

                    {/* Emergency Contact */}
                    {leave.emergencyContact && leave.emergencyContact.name && (
                      <div className="mb-3">
                        <div className="text-sm text-gray-600 mb-1">Emergency Contact:</div>
                        <p className="text-sm text-gray-900">
                          {leave.emergencyContact.name} ({leave.emergencyContact.relation}) - {leave.emergencyContact.phone}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => openApprovalModal(leave, 'approve')}
                      className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      <FiCheck className="w-4 h-4 mr-1" />
                      Approve
                    </button>
                    
                    <button
                      onClick={() => openApprovalModal(leave, 'reject')}
                      className="flex items-center px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                    >
                      <FiX className="w-4 h-4 mr-1" />
                      Reject
                    </button>
                    
                    <button
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <FiEye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approval/Rejection Modal */}
      {showModal && selectedLeave && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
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

export default ApprovalDashboard;