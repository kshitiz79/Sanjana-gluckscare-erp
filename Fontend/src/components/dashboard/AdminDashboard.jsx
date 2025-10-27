// src/components/AdminDashboard.jsx
import React, { useState, useContext, useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import CollapsibleSidebar from '../common/CollapsibleSidebar';
import AuthTest from '../AuthTest';
import {
  FiHome,
  FiUser,
  FiTrendingUp,
  FiMenu,
  FiUserPlus,
  FiUsers,
  FiBell,
  FiChevronDown,
  FiSettings,
  FiLogOut,
  FiActivity,
  FiFileText,
  FiCalendar,
  FiClock,
  FiPackage,
  FiBox,
  FiNavigation,
  FiMapPin
} from 'react-icons/fi';
import RupeeIcon from '../icons/RupeeIcon';
import { FlaskConical, TicketCheck, Truck } from 'lucide-react';

import { FaJediOrder, FaRegFileCode } from 'react-icons/fa';

export default function AdminDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications] = useState(3); // Mock notification count

  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useContext(AuthContext);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated || !user) {
      // Store the attempted URL for redirect after login
      const currentPath = window.location.pathname + window.location.search;
      localStorage.setItem('redirectAfterLogin', currentPath);
      navigate('/login');
    }
  }, [isAuthenticated, user, navigate]);

  // Updated menu groups for AdminDashboard.jsx
  const menuGroups = [
    {
      title: 'Overview',
      color: 'blue',
      items: [
        { to: '/admin-dashboard', icon: FiHome, label: 'Dashboard', description: 'Main overview and analytics' },
        { to: '/admin-dashboard/version-management', icon: FaRegFileCode, label: 'Version Management', description: 'View app versions across all users' },
        { to: '/admin-dashboard/live-location', icon: FiMapPin, label: 'Live Location', description: 'View current user locations' },
        { to: '/admin-dashboard/live-gps-tracking', icon: FiNavigation, label: 'Live GPS Tracking', description: 'Real-time location monitoring with history' }
      ]
    },
    {
      title: 'User Management',
      color: 'indigo',
      items: [
        { to: '/admin-dashboard/create-user', icon: FiUserPlus, label: 'Create User', description: 'Add new team members' },
        { to: '/admin-dashboard/all-user', icon: FiUsers, label: 'All Users', description: 'Manage existing users' },
        { to: '/admin-dashboard/role-management', icon: FiUsers, label: 'Role Management', description: 'View all roles and assigned users' },


      ]
    },
    {
      title: 'Master Data',
      color: 'purple',
      items: [
        { to: '/admin-dashboard/master-data-tabs', icon: FiSettings, label: 'Master Data ', description: 'Unified master data management with tabs' }
      ]
    },
    {
      title: 'Organization',
      color: 'teal',
      items: [
        { to: '/admin-dashboard/organization-tabs', icon: FiUsers, label: 'Organization Management', description: 'Unified organization management with tabs' }
      ]
    },
    {
      title: 'Field Operations',
      color: 'green',
      items: [
        { to: '/admin-dashboard/field-operations-tabs', icon: FiUsers, label: 'Field Operations', description: 'Unified field operations management with tabs' },
        // { to: '/admin-dashboard/all-visits', icon: FiFileText, label: 'All Visit Reports', description: 'View all visit reports' }
      ]
    },
    {
      title: 'Sales & Analytics',
      color: 'orange',
      items: [
        { to: '/admin-dashboard/sales-targets', icon: FiTrendingUp, label: 'Sales Targets', description: 'Set and monitor sales targets' },

        { to: '/admin-dashboard/admin-expenses', icon: RupeeIcon, label: 'Expenses', description: 'Manage and track expenses' },

        { to: '/admin-dashboard/add-products', icon: FiPackage, label: 'Add Products', description: 'Add new products' },
        { to: '/admin-dashboard/all-products', icon: FiBox, label: 'All Products', description: 'View all products' }
      ]
    },
    {
      title: 'Content Management',
      color: 'pink',
      items: [
        { to: '/admin-dashboard/add-pdf', icon: FiFileText, label: 'Add PDF', description: 'Add PDF documents' },
        { to: '/admin-dashboard/all-pdf', icon: FiFileText, label: 'All PDFs', description: 'View all PDF documents' }
      ]
    },
    {
      title: 'HR Management',
      color: 'purple',
      items: [
        { to: '/admin-dashboard/attendance-overview', icon: FiClock, label: 'Attendance Overview', description: 'Monitor all user attendance' },
        { to: '/admin-dashboard/attendance-report', icon: FiFileText, label: 'Attendance Report', description: 'Generate detailed attendance reports' },
        { to: '/admin-dashboard/shift-management', icon: FiActivity, label: 'Shift Management', description: 'Create and assign work shifts' },
        { to: '/admin-dashboard/payroll-settings', icon: FiSettings, label: 'Payroll Settings', description: 'Configure payroll calculations and deductions' },
        { to: '/admin-dashboard/payroll-reports', icon: RupeeIcon, label: 'Payroll Reports', description: 'Generate payroll reports and summaries' },
        { to: '/admin-dashboard/leave-management', icon: FiCalendar, label: 'Leave Management', description: 'Manage leave types and applications' },
        { to: '/admin-dashboard/approval-management', icon: FiClock, label: 'Approval Management', description: 'Review and approve leave requests' },
        { to: '/admin-dashboard/holiday-calendar', icon: FiCalendar, label: 'Holiday Calendar', description: 'Manage company holidays' }
      ]
    },
    {
      title: 'Support & Communication',
      color: 'red',
      items: [
        { to: '/admin-dashboard/raised-tickets', icon: TicketCheck, label: 'Support Tickets', description: 'Handle support requests' },
        { to: '/admin-dashboard/send-notification', icon: FiBell, label: 'Send Notifications', description: 'Send system notifications' }
      ]
    }
  ];

  // Filter menu groups based on search query
  const filteredMenuGroups = menuGroups.filter(group =>
    group.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    group.items.some(item =>
      item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Don't render dashboard if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Use the reusable CollapsibleSidebar component */}
      <CollapsibleSidebar
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        menuGroups={filteredMenuGroups}
        title="Admin Panel"
        subtitle="Management Dashboard"
        primaryColor="indigo"
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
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
                    Welcome back, {user?.name || 'Admin'}
                  </h1>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date().toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>

              {/* Right Section */}
              <div className="flex items-center space-x-4">
                {/* Quick Actions */}


                {/* Notifications */}
                <button className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors">
                  <FiBell className="w-6 h-6" />
                  {notifications > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {notifications}
                    </span>
                  )}
                </button>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                      </span>
                    </div>
                    <span className="hidden md:block text-sm font-medium text-gray-700">
                      {user?.name || 'Admin'}
                    </span>
                    <FiChevronDown className="w-4 h-4 text-gray-500" />
                  </button>

                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                      <Link
                        to="/admin-dashboard/profile"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        <FiUser className="w-4 h-4 inline mr-2" />
                        Profile
                      </Link>
                      <Link
                        to="/admin-dashboard/settings"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        <FiSettings className="w-4 h-4 inline mr-2" />
                        Settings
                      </Link>
                      <hr className="my-2" />
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <FiLogOut className="w-4 h-4 inline mr-2" />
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