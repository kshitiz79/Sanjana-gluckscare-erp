// src/pages/AdminDashboard/VersionManagement.jsx
import React, { useEffect, useState, useCallback } from 'react';
import {
  FiLoader,
  FiAlertCircle,
  FiRefreshCw,
  FiDownload,
  FiUsers,
  FiTrendingUp,
  FiChevronLeft,
  FiChevronRight,
  FiBell,
  FiSettings
} from 'react-icons/fi';
import { AiOutlineSearch } from 'react-icons/ai';
import { toast } from 'react-toastify';
import { getAllVersionChecks, sendUpdateNotification } from '../../api/masterApi';
import VersionCard from '../../components/features/VersionCard';
import { useNavigate } from 'react-router-dom';

const VersionManagement = () => {
  const [versions, setVersions] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [selectedVersions, setSelectedVersions] = useState([]);
  const [showNotificationModal, setShowNotificationModal] = useState(false);

  const navigate = useNavigate();

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Reset to first page when search or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, filter]);

  // Fetch version data (now shows one card per user)
  const fetchVersionData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      // Build filters
      const filters = {};
      if (debouncedSearch.trim()) {
        filters.search = debouncedSearch.trim();
      }
      if (filter !== 'all') {
        if (filter === 'update-required') filters.updateRequired = true;
        else if (filter === 'up-to-date') filters.updateRequired = false;
        else if ([ 'recommended', 'optional'].includes(filter)) {
          filters.updateType = filter;
        } else if (['android', 'ios', 'web'].includes(filter)) {
          filters.platform = filter;
        }
      }

      // Fetch user version data (one record per user)
      const response = await getAllVersionChecks(currentPage, itemsPerPage, filters);

      if (response.success && response.data) {
        setVersions(response.data.versions || []);
        setStatistics(response.data.statistics || null);
        setPagination(response.data.pagination || null);

        if (isRefresh) {
          toast.success(`Refreshed ${response.data.versions?.length || 0} user version records`);
        }
      } else {
        throw new Error(response.message || 'Failed to fetch version data');
      }
    } catch (err) {
      console.error('Error fetching version data:', err);
      if (err.message && err.message.includes('404')) {
        setError('Version management feature is not yet available on the server.');
      } else {
        setError(err.message || 'Failed to load version data. Please try again later.');
      }

      // Set empty data on error
      setVersions([]);
      setStatistics(null);
      setPagination(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentPage, itemsPerPage, debouncedSearch, filter]);

  // Initial fetch and refetch when dependencies change
  useEffect(() => {
    fetchVersionData();
  }, [fetchVersionData]);

  // Handle page change
  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
  }, []);

  // Handle items per page change
  const handleItemsPerPageChange = useCallback((newLimit) => {
    setItemsPerPage(newLimit);
    setCurrentPage(1);
  }, []);

  // Handle version selection
  const handleVersionSelect = useCallback((version, isSelected) => {
    if (isSelected) {
      setSelectedVersions(prev => [...prev, version]);
    } else {
      setSelectedVersions(prev => prev.filter(v => v._id !== version._id));
    }
  }, []);

  // Handle select all
  const handleSelectAll = useCallback(() => {
    if (selectedVersions.length === versions.length) {
      setSelectedVersions([]);
    } else {
      setSelectedVersions([...versions]);
    }
  }, [selectedVersions.length, versions]);

  // Handle bulk notification
  const handleBulkNotification = useCallback(async (message) => {
    try {
      const userIds = selectedVersions.map(v => v.userId._id);
      await sendUpdateNotification(userIds, message);
      toast.success(`Notification sent to ${userIds.length} users`);
      setSelectedVersions([]);
      setShowNotificationModal(false);
    } catch (error) {
      toast.error('Failed to send notifications');
    }
  }, [selectedVersions]);

  // Handle card click
  const handleCardClick = (version) => {
    // Navigate to version details page if needed
    // navigate(`/admin-dashboard/version/${version._id}`);
  };

  // Export version data
  const handleExport = useCallback(() => {
    const csvData = versions.map(version => ({
      'User Name': version.userId?.name || 'N/A',
      'Employee Code': version.userId?.employeeCode || 'N/A',
      'Current Version': version.currentVersion,
      'Play Store Version': version.playStoreVersion,
      'Update Required': version.updateRequired ? 'Yes' : 'No',
      'Update Type': version.updateType,
      'Platform': version.deviceInfo?.platform || 'N/A',
      'OS Version': version.deviceInfo?.osVersion || 'N/A',
      'Last Check': new Date(version.versionCheckDate).toLocaleString()
    }));

    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `version-management-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }, [versions]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">App Version Management</h1>
              <p className="text-sm text-gray-600 mt-1">Monitor and manage app versions across all users</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => fetchVersionData(true)}
                disabled={refreshing}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <FiRefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </button>

              {versions.length > 0 && (
                <button
                  onClick={handleExport}
                  className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <FiDownload className="w-4 h-4 mr-2" />
                  Export CSV
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Statistics Cards */}
        {statistics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FiUsers className="w-6 h-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900">{statistics.totalUsers || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-lg">
                  <FiAlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Update Required</p>
                  <p className="text-2xl font-bold text-gray-900">{statistics.updateRequired || 0}</p>
                </div>
              </div>
            </div>

      

            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <div className="flex items-center">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <FiBell className="w-6 h-6 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Recommended</p>
                  <p className="text-2xl font-bold text-gray-900">{statistics.recommendedUpdates || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <FiSettings className="w-6 h-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Up to Date</p>
                  <p className="text-2xl font-bold text-gray-900">{statistics.upToDate || 0}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-gray-200">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <AiOutlineSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name or employee code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('update-required')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${filter === 'update-required'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                Update Required
              </button>
              <button
                onClick={() => setFilter('up-to-date')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${filter === 'up-to-date'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                Up to Date
              </button>
             
              <button
                onClick={() => setFilter('recommended')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${filter === 'recommended'
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                Recommended
              </button>
              <button
                onClick={() => setFilter('android')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${filter === 'android'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                Android
              </button>
              <button
                onClick={() => setFilter('ios')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${filter === 'ios'
                  ? 'bg-gray-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                iOS
              </button>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedVersions.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-600">
                    {selectedVersions.length} version{selectedVersions.length !== 1 ? 's' : ''} selected
                  </span>
                  <button
                    onClick={() => setSelectedVersions([])}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Clear selection
                  </button>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowNotificationModal(true)}
                    className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    <FiBell className="w-4 h-4 mr-2" />
                    Send Notification
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Items per page */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-600">Items per page:</label>
                <select
                  value={itemsPerPage}
                  onChange={(e) => handleItemsPerPageChange(parseInt(e.target.value))}
                  className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value={6}>6 per page</option>
                  <option value={12}>12 per page</option>
                  <option value={24}>24 per page</option>
                  <option value={48}>48 per page</option>
                </select>
              </div>

              {versions.length > 0 && (
                <label className="flex items-center text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={selectedVersions.length === versions.length}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-2"
                  />
                  Select all on this page
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center items-center h-64 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="text-center p-4">
              <FiLoader className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
              <p className="mt-2 text-gray-600">Loading version data...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex justify-center items-center h-64 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="text-center p-4">
              <FiAlertCircle className="w-8 h-8 text-red-500 mx-auto" />
              <p className="mt-2 text-red-600">{error}</p>
              <button
                onClick={() => fetchVersionData()}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        ) : versions.length === 0 ? (
          <div className="flex justify-center items-center h-64 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="text-center p-4">
              <FiAlertCircle className="w-8 h-8 text-gray-400 mx-auto" />
              <p className="mt-2 text-gray-500">No versions found matching your criteria</p>
            </div>
          </div>
        ) : (
          <>
            {/* Version Cards Grid - One Card Per User */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3  gap-6 mb-6">
              {versions.map((version) => (
                <div
                  key={version.userId?._id || version.user?._id || version._id}
                  className="relative"
                >
                  <VersionCard 
                    version={version}
                    isSelected={selectedVersions.some(v => (v.userId?._id || v.user?._id) === (version.userId?._id || version.user?._id))}
                    onSelect={handleVersionSelect}
                  />
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Showing {((pagination.currentPage - 1) * itemsPerPage) + 1} to {Math.min(pagination.currentPage * itemsPerPage, pagination.totalRecords)} of {pagination.totalRecords} users
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={!pagination.hasPrev}
                      className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <FiChevronLeft className="w-4 h-4 mr-1" />
                      Previous
                    </button>

                    <div className="flex items-center space-x-1">
                      {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                        const page = i + 1;
                        return (
                          <button
                            key={page}
                            onClick={() => handlePageChange(page)}
                            className={`px-3 py-2 text-sm font-medium rounded-lg ${currentPage === page
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                              }`}
                          >
                            {page}
                          </button>
                        );
                      })}

                      {pagination.totalPages > 5 && (
                        <>
                          <span className="px-2 text-gray-500">...</span>
                          <button
                            onClick={() => handlePageChange(pagination.totalPages)}
                            className={`px-3 py-2 text-sm font-medium rounded-lg ${currentPage === pagination.totalPages
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                              }`}
                          >
                            {pagination.totalPages}
                          </button>
                        </>
                      )}
                    </div>

                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={!pagination.hasNext}
                      className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                      <FiChevronRight className="w-4 h-4 ml-1" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Notification Modal */}
        {showNotificationModal && (
          <NotificationModal
            selectedVersions={selectedVersions}
            onSend={handleBulkNotification}
            onClose={() => setShowNotificationModal(false)}
          />
        )}
      </div>
    </div>
  );
};

// Notification Modal Component
const NotificationModal = ({ selectedVersions, onSend, onClose }) => {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    setSending(true);
    try {
      await onSend(message.trim());
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Send Update Notification
        </h3>

        <p className="text-sm text-gray-600 mb-4">
          Send notification to {selectedVersions.length} selected user{selectedVersions.length !== 1 ? 's' : ''}
        </p>

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Enter your notification message..."
          rows={4}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
        />

        <div className="flex justify-end space-x-3 mt-6">
          <button
            onClick={onClose}
            disabled={sending}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={sending || !message.trim()}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {sending && <FiLoader className="w-4 h-4 mr-2 animate-spin" />}
            {sending ? 'Sending...' : 'Send Notification'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VersionManagement;