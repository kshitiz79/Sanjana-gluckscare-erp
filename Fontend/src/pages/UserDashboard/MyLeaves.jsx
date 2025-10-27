// src/pages/UserDashboard/MyLeaves.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { leaveApi } from '../../api/leaveApi';
import {
  FiCalendar,
  FiClock,
  FiCheck,
  FiX,
  FiRefreshCw,
  FiFilter,
  FiEye
} from 'react-icons/fi';

const MyLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    year: new Date().getFullYear()
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
    limit: 10
  });

  useEffect(() => {
    fetchMyLeaves();
  }, [filters, pagination.current]);

  const fetchMyLeaves = async () => {
    try {
      setLoading(true);
      const params = {
        ...filters,
        page: pagination.current,
        limit: pagination.limit
      };
      
      const response = await leaveApi.getMyLeaves(params);
      setLeaves(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to fetch leave history');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'Approved': 'bg-green-100 text-green-800 border-green-200',
      'Rejected': 'bg-red-100 text-red-800 border-red-200',
      'Cancelled': 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'Pending': <FiClock className="w-4 h-4" />,
      'Approved': <FiCheck className="w-4 h-4" />,
      'Rejected': <FiX className="w-4 h-4" />,
      'Cancelled': <FiX className="w-4 h-4" />
    };
    return icons[status] || <FiClock className="w-4 h-4" />;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleCancelLeave = async (leaveId) => {
    if (!window.confirm('Are you sure you want to cancel this leave application?')) {
      return;
    }

    try {
      await leaveApi.cancelLeave(leaveId);
      toast.success('Leave cancelled successfully');
      fetchMyLeaves();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel leave');
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <FiCalendar className="mr-3 text-blue-600" />
            My Leave History
          </h1>
          <p className="text-gray-600 mt-1">Track your leave applications and status</p>
        </div>
        
        <button
          onClick={fetchMyLeaves}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <FiRefreshCw className="mr-2 w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <FiFilter className="text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filters:</span>
          </div>
          
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select
            value={filters.year}
            onChange={(e) => setFilters({ ...filters, year: parseInt(e.target.value) })}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            {[2024, 2023, 2022].map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading leave history...</p>
        </div>
      ) : leaves.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <FiCalendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">No Leave Applications</h3>
          <p className="text-gray-600">You haven't applied for any leaves yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {leaves.map((leave) => (
            <div key={leave._id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* Leave Type and Status */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <div 
                        className="w-4 h-4 rounded-full mr-3"
                        style={{ backgroundColor: leave.leaveTypeId.color }}
                      ></div>
                      <h4 className="text-lg font-semibold text-gray-900">
                        {leave.leaveTypeId.name}
                      </h4>
                      <span className="ml-2 text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                        {leave.leaveTypeId.code}
                      </span>
                    </div>
                    
                    <div className={`flex items-center px-3 py-1 rounded-full border text-sm font-medium ${getStatusColor(leave.status)}`}>
                      {getStatusIcon(leave.status)}
                      <span className="ml-1">{leave.status}</span>
                    </div>
                  </div>

                  {/* Leave Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Duration</div>
                      <p className="text-sm font-medium text-gray-900">
                        {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {leave.totalDays} day{leave.totalDays !== 1 ? 's' : ''}
                        {leave.isHalfDay && ` (${leave.halfDayType})`}
                      </p>
                    </div>

                    <div>
                      <div className="text-sm text-gray-600 mb-1">Applied On</div>
                      <p className="text-sm font-medium text-gray-900">
                        {formatDate(leave.appliedDate)}
                      </p>
                    </div>

                    <div>
                      <div className="text-sm text-gray-600 mb-1">Current Stage</div>
                      <p className="text-sm font-medium text-gray-900">
                        {leave.status === 'Pending' ? `Level ${leave.currentApprovalLevel}` : leave.status}
                      </p>
                    </div>
                  </div>

                  {/* Reason */}
                  <div className="mb-4">
                    <div className="text-sm font-medium text-gray-700 mb-1">Reason:</div>
                    <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                      {leave.reason}
                    </p>
                  </div>

                  {/* Approval Flow */}
                  {leave.approvalFlow && leave.approvalFlow.length > 0 && (
                    <div className="mb-4">
                      <div className="text-sm font-medium text-gray-700 mb-2">Approval Status:</div>
                      <div className="flex flex-wrap gap-2">
                        {leave.approvalFlow.map((approval, index) => (
                          <div
                            key={index}
                            className={`flex items-center px-3 py-1 rounded-full text-xs border ${
                              approval.status === 'Approved' 
                                ? 'bg-green-100 text-green-800 border-green-200'
                                : approval.status === 'Rejected'
                                ? 'bg-red-100 text-red-800 border-red-200'
                                : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                            }`}
                          >
                            {getStatusIcon(approval.status)}
                            <span className="ml-1">
                              {approval.approverRole} - {approval.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Rejection Reason */}
                  {leave.status === 'Rejected' && leave.rejectionReason && (
                    <div className="mb-4">
                      <div className="text-sm font-medium text-red-700 mb-1">Rejection Reason:</div>
                      <p className="text-sm text-red-900 bg-red-50 p-3 rounded-md border border-red-200">
                        {leave.rejectionReason}
                      </p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col space-y-2 ml-6">
                  {leave.status === 'Pending' && (
                    <button
                      onClick={() => handleCancelLeave(leave._id)}
                      className="flex items-center px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium"
                    >
                      <FiX className="w-4 h-4 mr-2" />
                      Cancel
                    </button>
                  )}
                  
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

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-6">
              <button
                onClick={() => setPagination({ ...pagination, current: pagination.current - 1 })}
                disabled={pagination.current === 1}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              <span className="text-sm text-gray-700">
                Page {pagination.current} of {pagination.pages}
              </span>
              
              <button
                onClick={() => setPagination({ ...pagination, current: pagination.current + 1 })}
                disabled={pagination.current === pagination.pages}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MyLeaves;