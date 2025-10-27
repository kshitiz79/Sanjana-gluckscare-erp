// src/components/ZonalManagerDashboard.jsx
import React, { useState, useContext, useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import CollapsibleSidebar from '../common/CollapsibleSidebar';
import {
  FiHome,
  FiUser,
  FiTrendingUp,
  FiCalendar,
  FiShoppingCart,
  FiFileText,
  FiSearch,
  FiBell,
  FiSun,
  FiMoon,
  FiChevronDown,
  FiMapPin,
  FiBookOpen,
  FiPackage,
  FiBarChart2,
  FiSettings,
  FiMenu,
  FiUsers,
  FiUserPlus,
  FiLogOut,
  FiActivity,
  FiTarget,
  FiEye,
  FiCheckCircle
} from 'react-icons/fi';
import RupeeIcon from '../icons/RupeeIcon';
import { BsFileImage } from 'react-icons/bs';
import { SlSocialInstagram } from 'react-icons/sl';
import { TicketCheckIcon } from 'lucide-react';
import BASE_URL from '../../BaseUrl/baseUrl';
import ImpersonationBanner from '../ImpersonationBanner';

export default function ZonalManagerDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  const menuGroups = [
    {
      title: 'Overview',
      color: 'teal',
      items: [
        { to: '/zonal-manager-dashboard', icon: FiHome, label: 'Dashboard', description: 'Zone overview and analytics', exact: true },
        { to: '/zonal-manager-dashboard/zone-performance', icon: FiTrendingUp, label: 'Zone Performance', description: 'Monitor zone-wide performance' },
      ]
    },
    {
      title: 'Team Management',
      color: 'blue',
      items: [
        { to: '/zonal-manager-dashboard/all-area-managers', icon: FiUsers, label: 'Area Managers', description: 'Manage area managers' },
        { to: '/zonal-manager-dashboard/all-managers', icon: FiUsers, label: 'Managers', description: 'Manage team managers' },
        { to: '/zonal-manager-dashboard/all-users', icon: FiUser, label: 'Field Team (MRs)', description: 'Manage field representatives' },
        { to: '/zonal-manager-dashboard/team-performance', icon: FiBarChart2, label: 'Team Performance', description: 'Monitor team performance metrics' },
        { to: '/zonal-manager-dashboard/pending-approvals', icon: FiCheckCircle, label: 'Pending Approvals', description: 'Review and approve requests' },
      ]
    },
    {
      title: 'Field Operations & Sales',
      color: 'green',
      items: [
        { to: '/zonal-manager-dashboard/all-sales-activities', icon: FiTrendingUp, label: 'All Sales Activities', description: 'Monitor all sales activities' },
        { to: '/zonal-manager-dashboard/all-doctor-visits', icon: FiUser, label: 'All Doctor Visits', description: 'View all doctor visits' },
        { to: '/zonal-manager-dashboard/all-chemist-visits', icon: FiPackage, label: 'All Chemist Visits', description: 'View all chemist visits' },
        { to: '/zonal-manager-dashboard/all-stockist-visits', icon: FiShoppingCart, label: 'All Stockist Visits', description: 'View all stockist visits' },
        { to: '/zonal-manager-dashboard/field-tracking', icon: FiMapPin, label: 'Field Tracking', description: 'Track field team locations' },
      ]
    },
    {
      title: 'MR Capabilities',
      color: 'purple',
      items: [
        { to: '/zonal-manager-dashboard/add-doctor', icon: FiUserPlus, label: 'Add Doctor', description: 'Add new doctors' },
        { to: '/zonal-manager-dashboard/sales-activity', icon: FiTrendingUp, label: 'My Sales Activity', description: 'Personal sales activities' },
        { to: '/zonal-manager-dashboard/doctor-visiting', icon: FiUser, label: 'Doctor Visiting', description: 'Schedule doctor visits' },
        { to: '/zonal-manager-dashboard/add-products', icon: FiPackage, label: 'Products', description: 'View product catalog' },
        { to: '/zonal-manager-dashboard/order', icon: FiShoppingCart, label: 'Orders', description: 'Manage orders' },
        { to: '/zonal-manager-dashboard/expences', icon: RupeeIcon, label: 'Expenses', description: 'Track expenses' },
      ]
    },
    {
      title: 'Reports & Analytics',
      color: 'indigo',
      items: [
        { to: '/zonal-manager-dashboard/sales-reports', icon: FiBarChart2, label: 'Sales Reports', description: 'Comprehensive sales reports' },
        { to: '/zonal-manager-dashboard/performance-analytics', icon: FiActivity, label: 'Performance Analytics', description: 'Team performance analytics' },
        { to: '/zonal-manager-dashboard/target-tracking', icon: FiTarget, label: 'Target Tracking', description: 'Monitor sales targets' },
        { to: '/zonal-manager-dashboard/visit-reports', icon: FiEye, label: 'Visit Reports', description: 'Detailed visit reports' },
      ]
    },
    {
      title: 'Resources & Content',
      color: 'teal',
      items: [
        { to: '/zonal-manager-dashboard/pdf-files', icon: FiFileText, label: 'PDF Resources', description: 'Access PDF documents' },
        { to: '/zonal-manager-dashboard/brochers-img', icon: BsFileImage, label: 'Brochures', description: 'Marketing brochures' },
        { to: '/zonal-manager-dashboard/daily-img', icon: SlSocialInstagram, label: 'Daily Posts', description: 'Daily social media posts' },
        { to: '/zonal-manager-dashboard/promotional-img', icon: BsFileImage, label: 'Promotional Content', description: 'Promotional materials' },
      ]
    },
    {
      title: 'Support & Communication',
      color: 'red',
      items: [
        { to: '/zonal-manager-dashboard/raise-ticket', icon: TicketCheckIcon, label: 'Support Tickets', description: 'Submit and track support requests' },
        { to: '/zonal-manager-dashboard/get-notification', icon: FiBell, label: 'Notifications', description: 'System notifications' },
      ]
    },
    {
      title: 'HR & Leave Management',
      color: 'pink',
      items: [
        { to: '/zonal-manager-dashboard/leave-application', icon: FiCalendar, label: 'Apply Leave', description: 'Submit leave applications' },
        { to: '/zonal-manager-dashboard/my-leaves', icon: FiFileText, label: 'My Leaves', description: 'View leave history and status' },
        { to: '/zonal-manager-dashboard/team-leaves', icon: FiCalendar, label: 'Team Leaves', description: 'Manage team leave requests' },
        { to: '/zonal-manager-dashboard/holiday-calendar', icon: FiCalendar, label: 'Holiday Calendar', description: 'View company holidays' },
      ]
    }
  ];

  // Location tracking with professional error handling (same as MR Dashboard)
  useEffect(() => {
    let watchId = null;
    let locationInterval = null;

    const sendLocationToServer = async (position) => {
      if (!user?.id || !user?.name) return;

      try {
        const { coords } = position;
        const getBatteryLevel = async () => {
          if ('getBattery' in navigator) {
            try {
              const battery = await navigator.getBattery();
              return Math.round(battery.level * 100);
            } catch {
              return null;
            }
          }
          return null;
        };

        const batteryLevel = await getBatteryLevel();
        const locationData = {
          userId: user.id,
          userName: user.name,
          latitude: coords.latitude,
          longitude: coords.longitude,
          deviceId: localStorage.getItem('deviceId') || `device_${user.id}_${Date.now()}`,
          timestamp: new Date().toISOString(),
          accuracy: coords.accuracy,
          speed: coords.speed || 0,
          heading: coords.heading || 0,
          altitude: coords.altitude || 0,
          batteryLevel: batteryLevel,
          userAgent: navigator.userAgent,
          role: user.role || 'Zonal Manager'
        };

        const response = await fetch(`${BASE_URL}/api/locations`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(locationData)
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

      } catch (error) {
        console.error('🔴 Location sending failed:', error.message);
      }
    };

    const startLocationTracking = () => {
      if (!navigator.geolocation) {
        console.warn('🌍 Geolocation is not supported by this browser');
        return;
      }

      const options = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 4000
      };

      watchId = navigator.geolocation.watchPosition(
        sendLocationToServer,
        (error) => {
          console.error('🔴 Geolocation error:', error.message);
        },
        options
      );

      locationInterval = setInterval(() => {
        navigator.geolocation.getCurrentPosition(
          sendLocationToServer,
          (error) => {
            console.error('🔴 Location update failed:', error.message);
          },
          options
        );
      }, 4000);
    };

    if (user?.id) {
      startLocationTracking();
    }

    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
      if (locationInterval !== null) {
        clearInterval(locationInterval);
      }
    };
  }, [user]);

  const filteredMenuItems = menuGroups.map(group => ({
    ...group,
    items: group.items.filter(item =>
      item.label.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(group => group.items.length > 0);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      if (!user?.id) return;
      try {
        const response = await fetch(`${BASE_URL}/api/notifications/count?userId=${user.id}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });
        if (!response.ok) throw new Error('Failed to fetch unread count');
        const data = await response.json();
        setUnreadCount(data.count || 0);
      } catch (err) {
        console.error('Error fetching unread count:', err);
      }
    };
    fetchUnreadCount();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-300 ${
      darkMode ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      
      {/* Use the reusable CollapsibleSidebar component */}
      <CollapsibleSidebar
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        menuGroups={filteredMenuItems}
        title="Zonal Manager Dashboard"
        subtitle="Zone Management"
        primaryColor="teal"
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        user={user}
      />

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 md:hidden transition-opacity duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className={`sticky top-0 z-10 ${darkMode ? 'bg-gray-800/95 border-gray-700' : 'bg-white/95 border-gray-200'
          } backdrop-blur-md border-b px-6 py-4`}>
          <div className="flex items-center justify-between">
            {/* Welcome Section */}
            <div className="flex items-center space-x-4">
              <button
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                onClick={() => setIsSidebarOpen(true)}
              >
                <FiMenu className="w-6 h-6 text-gray-600" />
              </button>

              <div>
                <h1 className={`text-2xl font-bold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                  Welcome, {user?.name || 'Zonal Manager'}
                </h1>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1 flex items-center`}>
                  <span className="inline-block w-2 h-2 bg-teal-500 rounded-full mr-2 animate-pulse"></span>
                  Zonal Manager Dashboard • {new Date().toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-3">
              {/* Search */}
              <div className="relative hidden md:block">
                <FiSearch className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                }`} />
                <input
                  type="text"
                  placeholder="Search menu..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`pl-10 pr-4 py-2 w-64 rounded-xl border transition-all focus:ring-2 focus:ring-teal-500 focus:border-teal-500 ${
                    darkMode 
                      ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
              </div>

              {/* Dark Mode Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2.5 rounded-xl transition-all duration-200 ${darkMode
                  ? 'text-yellow-400 hover:bg-gray-700 bg-gray-700/50'
                  : 'text-gray-600 hover:bg-gray-100 bg-gray-50'
                  }`}
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {darkMode ? <FiSun size={20} /> : <FiMoon size={20} />}
              </button>

              {/* Notifications */}
              <button
                className={`relative p-2.5 rounded-xl transition-all duration-200 ${darkMode ? 'hover:bg-gray-700 bg-gray-700/50' : 'hover:bg-gray-100 bg-gray-50'
                  }`}
                onClick={() => navigate('/zonal-manager-dashboard/get-notification')}
                title="Notifications"
              >
                <FiBell size={20} className={darkMode ? 'text-gray-300' : 'text-gray-600'} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full shadow-lg animate-pulse">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Profile Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className={`flex items-center space-x-3 p-2 rounded-xl transition-all duration-200 ${
                    darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                  }`}
                >
                  <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-teal-600 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-white text-sm font-bold">
                      {user?.name?.charAt(0)?.toUpperCase() || 'Z'}
                    </span>
                  </div>
                  <div className="hidden md:block text-left">
                    <div className={`text-sm font-semibold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                      {user?.name || 'Zonal Manager'}
                    </div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      Zonal Manager
                    </div>
                  </div>
                  <FiChevronDown className={`w-4 h-4 transition-transform duration-200 ${
                    isProfileOpen ? 'rotate-180' : ''
                  } ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                </button>

                {isProfileOpen && (
                  <div className={`absolute right-0 mt-2 w-48 rounded-xl shadow-sm border py-2 z-50 ${
                    darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}>
                    <Link
                      to="/zonal-manager-dashboard/profile"
                      className={`block px-4 py-2 text-sm transition-colors ${
                        darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <FiUser className="w-4 h-4 inline mr-2" />
                      Profile
                    </Link>
                    <Link
                      to="/zonal-manager-dashboard/settings"
                      className={`block px-4 py-2 text-sm transition-colors ${
                        darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <FiSettings className="w-4 h-4 inline mr-2" />
                      Settings
                    </Link>
                    <hr className={`my-2 ${darkMode ? 'border-gray-700' : 'border-gray-200'}`} />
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
        </header>

        {/* Impersonation Banner */}
        <ImpersonationBanner />

        {/* MAIN CONTENT AREA */}
        <main className={`flex-1 overflow-y-auto ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} p-6`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}