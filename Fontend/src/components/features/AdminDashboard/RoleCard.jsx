// src/components/AdminDashboard/RoleCard.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUsers, FiUser, FiChevronRight } from 'react-icons/fi';
import { getRoleColors } from '../../../utils/roleColors';

const RoleCard = ({ role, users, onViewUsers }) => {
  const navigate = useNavigate();
  const roleColors = getRoleColors(role);

  const handleViewUsers = (role) => {
    // Navigate to specific role pages based on role
    switch (role) {
      case 'Super Admin':
        navigate('/admin-dashboard/super-admins');
        break;
      case 'Admin':
        navigate('/admin-dashboard/admins');
        break;
      case 'Opps Team':
        navigate('/admin-dashboard/opps-team');
        break;
      case 'National Head':
        navigate('/admin-dashboard/national-heads');
        break;
      case 'State Head':
        navigate('/admin-dashboard/state-heads');
        break;
      case 'Zonal Manager':
        navigate('/admin-dashboard/zonal-managers');
        break;
      case 'Area Manager':
        navigate('/admin-dashboard/area-managers');
        break;
      case 'Manager':
        navigate('/admin-dashboard/managers');
        break;
      case 'User':
        navigate('/admin-dashboard/users');
        break;
      default:
        // Fallback to modal popup if route doesn't exist
        onViewUsers(role, users);
        break;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-sm transition-all duration-300 transform hover:-translate-y-1">
      {/* Header with gradient */}
      <div className={`bg-gradient-to-r ${roleColors.gradient} p-4 text-white`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{roleColors.icon}</span>
            <div>
              <h3 className="font-bold text-lg">{role}</h3>
              <p className="text-sm opacity-90">Role Management</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{users.length}</div>
            <div className="text-xs opacity-75">
              {users.length === 1 ? 'Person' : 'People'}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {users.length > 0 ? (
          <>
            {/* User Preview */}
            <div className="space-y-2 mb-4">
              {users.slice(0, 3).map((user) => (
                <div key={user._id} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                  <div className={`w-8 h-8 bg-gradient-to-r ${roleColors.gradient} rounded-full flex items-center justify-center text-white text-sm font-medium`}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{user.name}</p>
                    <p className="text-sm text-gray-500 truncate">{user.employeeCode}</p>
                  </div>
                </div>
              ))}
              
              {users.length > 3 && (
                <div className="text-center py-2">
                  <p className="text-sm text-gray-500">
                    +{users.length - 3} more {users.length - 3 === 1 ? 'person' : 'people'}
                  </p>
                </div>
              )}
            </div>

            {/* View All Button */}
            <button
              onClick={() => handleViewUsers(role)}
              className="w-full flex items-center justify-center space-x-2 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg transition-colors"
            >
              <FiUsers className="w-4 h-4" />
              <span>View All {users.length} {users.length === 1 ? 'Person' : 'People'}</span>
              <FiChevronRight className="w-4 h-4" />
            </button>
          </>
        ) : (
          <div className="text-center py-6">
            <FiUser className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">No users assigned</p>
            <p className="text-gray-400 text-xs">to this role</p>
          </div>
        )}
      </div>

      {/* Stats Footer */}
      <div className="bg-gray-50 px-4 py-3 border-t">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Active Users</span>
          <span className="font-medium text-gray-900">
            {users.filter(user => user.isActive).length} of {users.length}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RoleCard;