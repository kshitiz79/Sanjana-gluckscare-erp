// src/components/AdminDashboard/UserModal.jsx
import React from 'react';
import { FiX, FiMail, FiPhone, FiUser, FiCalendar, FiMapPin, FiCheck, FiXCircle } from 'react-icons/fi';

const UserModal = ({ isOpen, onClose, role, users }) => {
  if (!isOpen) return null;

  const getRoleColor = (roleName) => {
    switch (roleName) {
      case 'Super Admin':
        return 'bg-purple-500';
      case 'Admin':
        return 'bg-blue-500';
      case 'Opps Team':
        return 'bg-green-500';
      case 'National Head':
        return 'bg-red-500';
      case 'State Head':
        return 'bg-yellow-500';
      case 'Zonal Manager':
        return 'bg-indigo-500';
      case 'Area Manager':
        return 'bg-pink-500';
      case 'Manager':
        return 'bg-teal-500';
      case 'User':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className={`${getRoleColor(role)} text-white p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">{role}</h2>
              <p className="text-sm opacity-90">{users.length} {users.length === 1 ? 'Person' : 'People'} Assigned</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[calc(90vh-120px)] overflow-y-auto">
          {users.length === 0 ? (
            <div className="text-center py-12">
              <FiUser className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Users Assigned</h3>
              <p className="text-gray-500">No users have been assigned to this role yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {users.map((user) => (
                <div key={user._id} className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow">
                  {/* User Header */}
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-lg font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{user.name}</h3>
                      <p className="text-sm text-gray-500">{user.employeeCode}</p>
                    </div>
                    <div className="flex items-center">
                      {user.isActive ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <FiCheck className="w-3 h-3 mr-1" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          <FiXCircle className="w-3 h-3 mr-1" />
                          Inactive
                        </span>
                      )}
                    </div>
                  </div>

                  {/* User Details */}
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-sm">
                      <FiMail className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">{user.email}</span>
                    </div>
                    
                    {user.mobileNumber && (
                      <div className="flex items-center space-x-2 text-sm">
                        <FiPhone className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">{user.mobileNumber}</span>
                      </div>
                    )}

                    {user.gender && (
                      <div className="flex items-center space-x-2 text-sm">
                        <FiUser className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">{user.gender}</span>
                      </div>
                    )}

                    {user.dateOfJoining && (
                      <div className="flex items-center space-x-2 text-sm">
                        <FiCalendar className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">
                          Joined: {new Date(user.dateOfJoining).toLocaleDateString()}
                        </span>
                      </div>
                    )}

                    {user.address && (
                      <div className="flex items-center space-x-2 text-sm">
                        <FiMapPin className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600 truncate">{user.address}</span>
                      </div>
                    )}
                  </div>

                  {/* Additional Info */}
                  {(user.department || user.branch || user.state) && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="space-y-1 text-xs text-gray-500">
                        {user.department && (
                          <div>Department: {user.department.name || user.department}</div>
                        )}
                        {user.branch && (
                          <div>Branch: {user.branch.name || user.branch}</div>
                        )}
                        {user.state && (
                          <div>State: {user.state.name || user.state}</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Total: {users.length} {users.length === 1 ? 'user' : 'users'} | 
              Active: {users.filter(user => user.isActive).length}
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserModal;