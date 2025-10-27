// Bulk actions component for user management
import React, { useState } from 'react';
import { FiCheck, FiX, FiTrash2, FiEdit, FiMail, FiLoader } from 'react-icons/fi';
import { toast } from 'react-toastify';
import BASE_URL from '../../BaseUrl/baseUrl';

const BulkActions = ({ selectedUsers, onSelectionChange, onActionComplete }) => {
  const [processing, setProcessing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [actionType, setActionType] = useState('');

  const handleBulkAction = async (action) => {
    if (selectedUsers.length === 0) {
      toast.warning('Please select users first');
      return;
    }

    setActionType(action);
    setShowConfirm(true);
  };

  const confirmAction = async () => {
    try {
      setProcessing(true);
      setShowConfirm(false);

      const userIds = selectedUsers.map(user => user._id);
      
      let endpoint = '';
      let method = 'PUT';
      let body = { userIds };

      switch (actionType) {
        case 'activate':
          endpoint = '/api/users/bulk/activate';
          body.isActive = true;
          break;
        case 'deactivate':
          endpoint = '/api/users/bulk/deactivate';
          body.isActive = false;
          break;
        case 'delete':
          endpoint = '/api/users/bulk/delete';
          method = 'DELETE';
          break;
        case 'export':
          exportSelectedUsers();
          return;
        default:
          throw new Error('Unknown action');
      }

      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success(`${actionType} completed for ${selectedUsers.length} users`);
        onSelectionChange([]);
        onActionComplete();
      } else {
        throw new Error(data.message || 'Action failed');
      }
    } catch (error) {
      // Bulk action error
      toast.error('Failed to complete action: ' + error.message);
    } finally {
      setProcessing(false);
      setActionType('');
    }
  };

  const exportSelectedUsers = () => {
    const csvContent = convertToCSV(selectedUsers);
    downloadCSV(csvContent, `selected-users-${new Date().toISOString().split('T')[0]}.csv`);
    toast.success(`Exported ${selectedUsers.length} selected users`);
    setProcessing(false);
    setActionType('');
  };

  const convertToCSV = (users) => {
    const headers = ['Name', 'Email', 'Employee Code', 'Role', 'Status', 'Mobile Number'];
    const rows = users.map(user => [
      user.name || '',
      user.email || '',
      user.employeeCode || '',
      user.role || '',
      user.isActive ? 'Active' : 'Inactive',
      user.mobileNumber || ''
    ]);

    return [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');
  };

  const downloadCSV = (csvContent, filename) => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (selectedUsers.length === 0) {
    return null;
  }

  return (
    <>
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <FiCheck className="w-5 h-5 text-blue-600 mr-2" />
            <span className="text-blue-800 font-medium">
              {selectedUsers.length} user{selectedUsers.length > 1 ? 's' : ''} selected
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleBulkAction('activate')}
              disabled={processing}
              className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              Activate
            </button>
            
            <button
              onClick={() => handleBulkAction('deactivate')}
              disabled={processing}
              className="px-3 py-1 bg-orange-600 text-white rounded text-sm hover:bg-orange-700 transition-colors disabled:opacity-50"
            >
              Deactivate
            </button>
            
            <button
              onClick={() => handleBulkAction('export')}
              disabled={processing}
              className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              Export Selected
            </button>
            
            <button
              onClick={() => handleBulkAction('delete')}
              disabled={processing}
              className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              Delete
            </button>
            
            <button
              onClick={() => onSelectionChange([])}
              className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700 transition-colors"
            >
              Clear Selection
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Confirm {actionType}
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to {actionType} {selectedUsers.length} selected user{selectedUsers.length > 1 ? 's' : ''}?
              {actionType === 'delete' && (
                <span className="block mt-2 text-red-600 font-medium">
                  This action cannot be undone.
                </span>
              )}
            </p>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmAction}
                disabled={processing}
                className={`px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-50 ${
                  actionType === 'delete' 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {processing ? (
                  <FiLoader className="w-4 h-4 animate-spin" />
                ) : (
                  `Confirm ${actionType}`
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BulkActions;