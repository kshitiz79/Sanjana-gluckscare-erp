// src/components/RoleDashboard.jsx
import React, { useState, useContext } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import CollapsibleSidebar from '../common/CollapsibleSidebar';
import {
  FiHome,
  FiUser,
  FiTrendingUp,
  FiFolderMinus,
  FiBox,
  FiMenu,
  FiMapPin,
  FiUsers,
  FiBell,
  FiChevronDown,
  FiBarChart2,
  FiSettings,
  FiFileText,
} from 'react-icons/fi';

export default function RoleDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const getRoleColor = (role) => {
    const colors = {
      'Super Admin': 'red',
      'Admin': 'blue',
      'Opps Team': 'green',
      'National Head': 'purple',
      'State Head': 'orange',
      'Zonal Manager': 'teal',
      'Area Manager': 'pink',
      'Manager': 'indigo',
      'User': 'gray'
    };
    return colors[role] || 'gray';
  };

  const getRoleMenuItems = (role) => {
    const baseItems = [
      { to: `/${role.toLowerCase().replace(' ', '-')}-dashboard`, icon: FiHome, label: 'Dashboard', description: 'Main dashboard overview' },
      { to: `/${role.toLowerCase().replace(' ', '-')}-dashboard/profile`, icon: FiUser, label: 'My Profile', description: 'Manage your profile' },
      { to: `/${role.toLowerCase().replace(' ', '-')}-dashboard/reports`, icon: FiBarChart2, label: 'Reports', description: 'View detailed reports' },
      { to: `/${role.toLowerCase().replace(' ', '-')}-dashboard/settings`, icon: FiSettings, label: 'Settings', description: 'Configure settings' }
    ];

    // Add role-specific items
    const roleSpecificItems = {
      'Super Admin': [
        { to: '/super-admin-dashboard/system-management', icon: FiSettings, label: 'System Management', description: 'Manage system settings' },
        { to: '/super-admin-dashboard/all-admins', icon: FiUsers, label: 'All Admins', description: 'Manage admin users' },
        { to: '/super-admin-dashboard/audit-logs', icon: FiFileText, label: 'Audit Logs', description: 'View system audit logs' }
      ],
      'Opps Team': [
        { to: '/opps-team-dashboard/operations', icon: FiTrendingUp, label: 'Operations', description: 'Manage operations' },
        { to: '/opps-team-dashboard/logistics', icon: FiBox, label: 'Logistics', description: 'Handle logistics' },
        { to: '/opps-team-dashboard/inventory', icon: FiFolderMinus, label: 'Inventory', description: 'Manage inventory' }
      ],
      'National Head': [
        { to: '/national-head-dashboard/national-overview', icon: FiBarChart2, label: 'National Overview', description: 'National performance overview' },
        { to: '/national-head-dashboard/state-performance', icon: FiTrendingUp, label: 'State Performance', description: 'Monitor state performance' },
        { to: '/national-head-dashboard/strategic-planning', icon: FiFileText, label: 'Strategic Planning', description: 'Strategic planning tools' }
      ],
      'State Head': [
        { to: '/state-head-dashboard/state-overview', icon: FiBarChart2, label: 'State Overview', description: 'State performance overview' },
        { to: '/state-head-dashboard/zonal-performance', icon: FiTrendingUp, label: 'Zonal Performance', description: 'Monitor zonal performance' },
        { to: '/state-head-dashboard/team-management', icon: FiUsers, label: 'Team Management', description: 'Manage team members' }
      ],
      'Zonal Manager': [
        { to: '/zonal-manager-dashboard/zone-overview', icon: FiBarChart2, label: 'Zone Overview', description: 'Zone performance overview' },
        { to: '/zonal-manager-dashboard/area-performance', icon: FiTrendingUp, label: 'Area Performance', description: 'Monitor area performance' },
        { to: '/zonal-manager-dashboard/pending-approvals', icon: FiBell, label: 'Pending Approvals', description: 'Review and approve leave requests' },
        { to: '/zonal-manager-dashboard/field-operations', icon: FiMapPin, label: 'Field Operations', description: 'Manage field operations' }
      ],
      'Area Manager': [
        { to: '/area-manager-dashboard/area-overview', icon: FiBarChart2, label: 'Area Overview', description: 'Area performance overview' },
        { to: '/area-manager-dashboard/team-performance', icon: FiUsers, label: 'Team Performance', description: 'Monitor team performance' },
        { to: '/area-manager-dashboard/pending-approvals', icon: FiBell, label: 'Pending Approvals', description: 'Review and approve leave requests' },
        { to: '/area-manager-dashboard/field-visits', icon: FiMapPin, label: 'Field Visits', description: 'Manage field visits' }
      ],
      'Manager': [
        { to: '/manager-dashboard/team-overview', icon: FiUsers, label: 'Team Overview', description: 'Team performance overview' },
        { to: '/manager-dashboard/performance-tracking', icon: FiTrendingUp, label: 'Performance Tracking', description: 'Track team performance' },
        { to: '/manager-dashboard/pending-approvals', icon: FiBell, label: 'Pending Approvals', description: 'Review and approve leave requests' },
        { to: '/manager-dashboard/task-management', icon: FiFileText, label: 'Task Management', description: 'Manage team tasks' }
      ]
    };

    return [...baseItems, ...(roleSpecificItems[role] || [])];
  };

  const menuItems = getRoleMenuItems(user?.role || 'User');
  const primaryColor = getRoleColor(user?.role || 'User');

  // Convert to menuGroups format for CollapsibleSidebar
  const menuGroups = [
    {
      title: 'Main Menu',
      color: primaryColor,
      items: menuItems
    }
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100">
      {/* Use the reusable CollapsibleSidebar component */}
      <CollapsibleSidebar
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        menuGroups={menuGroups}
        title={`${user?.role || 'User'} Dashboard`}
        subtitle="Role-based Management"
        primaryColor={primaryColor}
        user={user}
      />

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* HEADER */}
        <header className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Left Section */}
              <div className="flex items-center space-x-4">
                <button
                  className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  onClick={() => setIsSidebarOpen(true)}
                >
                  <FiMenu className="w-6 h-6 text-gray-600" />
                </button>

              
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Welcome, {user?.name || 'User'}
                  </h1>
                  <p className="text-sm text-gray-500 mt-1">
                    {user?.role || 'User'} Dashboard
                  </p>
                </div>
              </div>

              {/* Right Section */}
              <div className="flex items-center space-x-4">
                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className={`w-8 h-8 bg-gradient-to-br from-${primaryColor}-600 to-${primaryColor}-700 rounded-full flex items-center justify-center`}>
                      <span className="text-white text-sm font-medium">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                    <span className="hidden md:block text-sm font-medium text-gray-700">
                      {user?.name || 'User'}
                    </span>
                    <FiChevronDown className="w-4 h-4 text-gray-500" />
                  </button>

                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                      <Link
                        to={`/${user?.role?.toLowerCase().replace(' ', '-') || 'user'}-dashboard/profile`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        <FiUser className="w-4 h-4 inline mr-2" />
                        Profile
                      </Link>
                      <Link
                        to={`/${user?.role?.toLowerCase().replace(' ', '-') || 'user'}-dashboard/settings`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        <FiSettings className="w-4 h-4 inline mr-2" />
                        Settings
                      </Link>
                      <hr className="my-2" />
                      <button
                        onClick={() => navigate('/')}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}