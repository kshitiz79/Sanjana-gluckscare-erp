import React, { useState, useContext, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import CollapsibleSidebar from '../common/CollapsibleSidebar';
import {
  FiHome,
  FiUserPlus,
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
  FiUser,
  FiLogOut,
  FiSettings,
  FiMenu,
  FiX,
  FiClock
} from 'react-icons/fi';
import RupeeIcon from '../icons/RupeeIcon';
import { AuthContext } from '../../context/AuthContext';
import { BsFileImage } from 'react-icons/bs';
import { SlSocialInstagram } from 'react-icons/sl';
import { TicketCheckIcon } from 'lucide-react';
import BASE_URL from '../../BaseUrl/baseUrl';
import ImpersonationBanner from '../ImpersonationBanner';

export default function MrDashboard() {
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
      color: 'blue',
      items: [
        { to: '/mr-dashboard', icon: FiHome, label: 'Dashboard', description: 'Main overview and analytics', exact: true },
        { to: '/mr-dashboard/reports', icon: FiBarChart2, label: 'Reports', description: 'View detailed reports' },
      ]
    },
    {
      title: 'Content Management',
      color: 'purple',
      items: [
        { to: '/mr-dashboard/pdf-files', icon: FiFileText, label: 'PDF & Files', description: 'Manage PDF documents' },
        { to: '/mr-dashboard/brochers-img', icon: FiBookOpen, label: 'Brochures', description: 'Manage brochures' },
        { to: '/mr-dashboard/promotional-img', icon: BsFileImage, label: 'Promotional Images', description: 'Manage promotional content' },
        { to: '/mr-dashboard/daily-img', icon: SlSocialInstagram, label: 'Daily Posts', description: 'Manage daily posts' },
      ]
    },
    {
      title: 'Client Management',
      color: 'green',
      items: [
        { to: '/mr-dashboard/add-doctor', icon: FiUserPlus, label: 'Add Doctors', description: 'Add new doctors' },
        { to: '/mr-dashboard/doctor-visiting', icon: FiCalendar, label: 'Doctor Visits', description: 'Manage doctor visits' },
        { to: '/mr-dashboard/add-chemist', icon: FiUserPlus, label: 'Add Chemists', description: 'Add new chemists' },
        { to: '/mr-dashboard/chemist-visit', icon: FiMapPin, label: 'Chemist Visits', description: 'Manage chemist visits' },
        { to: '/mr-dashboard/add-stockist', icon: FiUserPlus, label: 'Add Stockists', description: 'Add new stockists' },
        { to: '/mr-dashboard/stockist-visit', icon: FiMapPin, label: 'Stockist Visits', description: 'Manage stockist visits' },
      ]
    },
    {
      title: 'Business Operations',
      color: 'orange',
      items: [

        { to: '/mr-dashboard/my-targets', icon: FiBarChart2, label: 'My Targets', description: 'View and manage targets' },
        { to: '/mr-dashboard/add-products', icon: FiPackage, label: 'Products', description: 'Manage product catalog' },

        { to: '/mr-dashboard/expences', icon: RupeeIcon, label: 'Expenses', description: 'Track expenses' },
        { to: '/mr-dashboard/raise-ticket', icon: TicketCheckIcon, label: 'Support Tickets', description: 'Submit and track support requests' },
      ]
    },
    {
      title: 'HR & Leave Management',
      color: 'teal',
      items: [
        { to: '/mr-dashboard/attendance', icon: FiClock, label: 'My Attendance', description: 'Track daily attendance and working hours' },
        { to: '/mr-dashboard/leave-application', icon: FiCalendar, label: 'Apply Leave', description: 'Submit leave applications' },
        { to: '/mr-dashboard/my-leaves', icon: FiFileText, label: 'My Leaves', description: 'View leave history and status' },
        { to: '/mr-dashboard/holiday-calendar', icon: FiCalendar, label: 'Holiday Calendar', description: 'View company holidays' },
      ]
    }
  ];

  // Location tracking with professional error handling
  useEffect(() => {
    let watchId = null;
    let locationInterval = null;
    let _lastKnownLocation = null;
    let isTracking = false;

    const sendLocationToServer = async (position) => {
      if (!user?.id || !user?.name || isTracking) return;

      isTracking = true;

      try {
        const { coords } = position;

        // Get additional device information
        const getBatteryLevel = async () => {
          if ('getBattery' in navigator) {
            try {
              const battery = await navigator.getBattery();
              return Math.round(battery.level * 100);
            } catch (error) {
              console.debug('Battery info not available:', error.message);
              return null;
            }
          }
          return null;
        };

        const getNetworkType = () => {
          if ('connection' in navigator) {
            return navigator.connection.effectiveType || 'unknown';
          }
          return 'unknown';
        };

        const batteryLevel = await getBatteryLevel();
        const networkType = getNetworkType();

        const deviceId = localStorage.getItem('deviceId') || `device_${user.id}_${Date.now()}`;

        // Store device ID for future use
        if (!localStorage.getItem('deviceId')) {
          localStorage.setItem('deviceId', deviceId);
        }

        const locationData = {
          user_id: user.id,
          device_id: deviceId,
          event_type: 'location_update',
          latitude: coords.latitude,
          longitude: coords.longitude,
          timestamp: new Date().toISOString(),
          metadata: {
            accuracy: coords.accuracy
          }
        };

        // Add optional fields to metadata if they have valid values
        if (batteryLevel !== null && !isNaN(batteryLevel)) {
          locationData.metadata.battery_level = batteryLevel;
        }
        if (networkType && networkType !== 'unknown') {
          locationData.metadata.network_type = networkType;
        }
        if (coords.speed !== null && !isNaN(coords.speed)) {
          locationData.metadata.speed = coords.speed;
        }

        // Send location to server using location-events endpoint
        const response = await fetch(`${BASE_URL}/api/location-events`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(locationData)
        });

        const result = await response.json();

        if (result.success) {
          _lastKnownLocation = {
            latitude: coords.latitude,
            longitude: coords.longitude
          };
        }
      } catch (error) {
        console.debug('Error sending location:', error.message);
      } finally {
        isTracking = false;
      }
    };

    const _calculateDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371e3; // Earth's radius in meters
      const φ1 = lat1 * Math.PI / 180;
      const φ2 = lat2 * Math.PI / 180;
      const Δφ = (lat2 - lat1) * Math.PI / 180;
      const Δλ = (lon2 - lon1) * Math.PI / 180;

      const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) *
        Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

      return R * c; // Distance in meters
    };

    const handleLocationError = (error) => {
      let _errorMessage = 'Unknown location error';

      switch (error.code) {
        case error.PERMISSION_DENIED:
          _errorMessage = 'Location access denied. Please enable location services.';
          break;
        case error.POSITION_UNAVAILABLE:
          _errorMessage = 'Location information unavailable.';
          break;
        case error.TIMEOUT:
          _errorMessage = 'Location request timed out.';
          break;
      }

      console.debug('Location Error:', _errorMessage);
    };

    const startLocationTracking = () => {
      if (!navigator.geolocation) {
        // Geolocation is not supported by this browser
        return;
      }

      if (!user?.id) {
        // User not available for location tracking
        return;
      }

      // High-accuracy position tracking
      watchId = navigator.geolocation.watchPosition(
        sendLocationToServer,
        handleLocationError,
        {
          enableHighAccuracy: true,
          maximumAge: 30000, // 30 seconds
          timeout: 15000 // 15 seconds
        }
      );

      // Send location every 30 seconds for real-time tracking
      locationInterval = setInterval(() => {
        navigator.geolocation.getCurrentPosition(
          sendLocationToServer,
          handleLocationError,
          {
            enableHighAccuracy: true,
            maximumAge: 30000, // 30 seconds
            timeout: 10000 // 10 seconds
          }
        );
      }, 30000); // 30 seconds - less frequent to save battery

      // Location tracking started
    };

    // Start tracking when user is available
    if (user?.id) {
      startLocationTracking();
    }

    // Cleanup function
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        // Location tracking stopped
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

        if (!response.ok) {
          throw new Error('Failed to fetch unread count');
        }

        const data = await response.json();
        setUnreadCount(data.count || 0);
      } catch (error) {
        console.debug('Error fetching unread count:', error.message);
      }
    };

    fetchUnreadCount();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-300 ${darkMode ? 'bg-gray-900 text-gray-100' : 'bg-gray-50'}`}>
      {/* Mobile Sidebar Toggle */}
      <button
        onClick={() => setIsSidebarOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-3 rounded-xl shadow-lg hover:from-blue-700 hover:to-blue-800 transition-all transform hover:scale-105"
      >
        <FiMenu className="h-5 w-5" />
      </button>

      {/* Use the reusable CollapsibleSidebar component */}
      <CollapsibleSidebar
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        menuGroups={filteredMenuItems}
        title="MR Dashboard"
        subtitle="Field Operations"
        primaryColor="purple"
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
              {/* Sidebar Toggle Button */}


              <div className="hidden md:block">
                <h1 className={`text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent`}>
                  Welcome back, {user?.name || 'User'}!
                </h1>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {new Date().toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              <div className="md:hidden">
                <h1 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Dashboard
                </h1>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex items-center space-x-3">
              {/* Global Search */}
              <div className="hidden lg:block relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search anything..."
                  className={`pl-10 pr-4 py-2.5 rounded-xl border transition-all duration-200 w-80 ${darkMode
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500'
                    : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              {/* Theme Toggle */}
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
                onClick={() => navigate('/mr-dashboard/get-notification')}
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
                  className={`flex items-center space-x-3 p-2 rounded-xl transition-all duration-200 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                    }`}
                >
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full ${darkMode ? 'bg-gradient-to-r from-blue-600 to-blue-700' : 'bg-gradient-to-r from-blue-500 to-blue-600'
                    } shadow-lg`}>
                    <FiUser className="w-5 h-5 text-white" />
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className={`font-medium text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                      {user?.name || 'User'}
                    </p>
                    <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      Medical Rep
                    </p>
                  </div>
                  <FiChevronDown className={`transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''
                    } ${darkMode ? 'text-gray-300' : 'text-gray-600'}`} />
                </button>

                {/* Profile Dropdown Menu */}
                {isProfileOpen && (
                  <div className={`absolute right-0 mt-2 w-64 shadow-2xl rounded-2xl ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    } border overflow-hidden backdrop-blur-md`}>
                    <div className={`p-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                      <div className="flex items-center space-x-3">
                        <div className={`flex items-center justify-center w-12 h-12 rounded-full ${darkMode ? 'bg-gradient-to-r from-blue-600 to-blue-700' : 'bg-gradient-to-r from-blue-500 to-blue-600'
                          } shadow-lg`}>
                          <FiUser className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                            {user?.name || 'User'}
                          </p>
                          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            {user?.email || 'user@example.com'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="py-2">
                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          navigate('/mr-dashboard/profile');
                        }}
                        className={`flex items-center w-full px-4 py-3 text-left transition-colors ${darkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-50 text-gray-700'
                          }`}
                      >
                        <FiSettings className="mr-3" />
                        Profile Settings
                      </button>
                      <button
                        onClick={handleLogout}
                        className={`flex items-center w-full px-4 py-3 text-left transition-colors ${darkMode ? 'hover:bg-gray-700 text-red-400' : 'hover:bg-gray-50 text-red-600'
                          }`}
                      >
                        <FiLogOut className="mr-3" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Impersonation Banner */}
        <ImpersonationBanner />

        {/* Main Content */}
        <main className={`flex-1 overflow-y-auto ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
          <div className="p-6">
            <div className={`rounded-2xl ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
              } border shadow-sm backdrop-blur-sm`}>
              <div className="p-6">
                <Outlet />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}








