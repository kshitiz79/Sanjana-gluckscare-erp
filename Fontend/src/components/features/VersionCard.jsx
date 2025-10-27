// src/components/features/VersionCard.jsx - Updated for Single User Card
import React from 'react';
import { FaAndroid, FaApple, FaGlobe } from 'react-icons/fa';
import { FiUser, FiClock, FiAlertCircle, FiCheckCircle, FiXCircle } from 'react-icons/fi';

const VersionCard = ({ version, isSelected = false, onSelect = null }) => {
  // Format date helper
  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get time ago helper
  const getTimeAgo = (date) => {
    if (!date) return 'Never';
    const now = new Date();
    const diffMs = now - new Date(date);
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatDate(date);
  };

  // Get update status color and icon
  const getUpdateStatus = () => {
    if (!version.updateRequired) {
      return {
        color: 'bg-green-100 text-green-800 border-green-200',
        icon: <FiCheckCircle className="w-4 h-4" />,
        text: 'Up to Date'
      };
    }

    switch (version.updateType) {
      case 'critical':
        return {
          color: 'bg-red-100 text-red-800 border-red-200',
          icon: <FiAlertCircle className="w-4 h-4" />,
          text: 'Critical Update'
        };
      case 'recommended':
        return {
          color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
          icon: <FiAlertCircle className="w-4 h-4" />,
          text: 'Recommended Update'
        };
      case 'optional':
        return {
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: <FiAlertCircle className="w-4 h-4" />,
          text: 'Optional Update'
        };
      default:
        return {
          color: 'bg-gray-100 text-gray-800 border-gray-200',
          icon: <FiXCircle className="w-4 h-4" />,
          text: 'Update Required'
        };
    }
  };

  const updateStatus = getUpdateStatus();

  // Get platform icon
  const getPlatformIcon = () => {
    switch (version.deviceInfo?.platform) {
      case 'android':
        return <FaAndroid className="text-green-600 w-5 h-5" />;
      case 'ios':
        return <FaApple className="text-gray-600 w-5 h-5" />;
      case 'web':
        return <FaGlobe className="text-blue-600 w-5 h-5" />;
      default:
        return <FiAlertCircle className="text-gray-400 w-5 h-5" />;
    }
  };

  return (
    <div className={`bg-white rounded-xl shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md hover:-translate-y-1 border-2 ${
      isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
    }`}>
      {/* Header */}
      <div className={`p-4 border-b border-gray-200 ${isSelected ? 'bg-blue-100' : 'bg-gray-50'}`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              {onSelect && (
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={(e) => onSelect(version, e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              )}
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {version.user?.name || version.userId?.name || 'Unknown User'}
              </h3>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {version.user?.employeeCode || version.userId?.employeeCode || 'No Employee Code'}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {version.user?.email || version.userId?.email || 'No Email'}
            </p>
          </div>
          
          <div className="flex flex-col items-end space-y-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center space-x-1 ${updateStatus.color}`}>
              {updateStatus.icon}
              <span>{updateStatus.text}</span>
            </span>
            <div className="flex items-center space-x-1">
              {getPlatformIcon()}
              <span className="text-xs text-gray-500 capitalize">
                {version.deviceInfo?.platform || 'Unknown'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Version Information */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 uppercase font-medium">Current Version</p>
            <p className="text-lg font-bold text-gray-900 mt-1">{version.currentVersion || 'N/A'}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 uppercase font-medium">Latest Version</p>
            <p className="text-lg font-bold text-gray-900 mt-1">{version.playStoreVersion || version.latestVersion || 'N/A'}</p>
          </div>
        </div>

        {/* Device Information */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">OS Version</span>
            <span className="text-sm font-medium text-gray-900">
              {version.deviceInfo?.osVersion || 'N/A'}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Device Model</span>
            <span className="text-sm font-medium text-gray-900">
              {version.deviceInfo?.model || 'N/A'}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">App Build</span>
            <span className="text-sm font-medium text-gray-900">
              {version.buildNumber || 'N/A'}
            </span>
          </div>
        </div>

        {/* Release Notes */}
        {version.releaseNotes && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-600 uppercase font-medium mb-1">Release Notes</p>
            <p className="text-sm text-blue-800">{version.releaseNotes}</p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Last Check</span>
            <span className="font-medium">{getTimeAgo(version.lastCheckDate || version.versionCheckDate)}</span>
          </div>
          
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Updated</span>
            <span className="font-medium">{getTimeAgo(version.updatedAt)}</span>
          </div>

          {version.checkCount && (
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Total Checks</span>
              <span className="font-medium">{version.checkCount}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VersionCard;