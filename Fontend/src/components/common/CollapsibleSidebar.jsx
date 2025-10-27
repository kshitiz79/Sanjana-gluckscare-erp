// src/components/CollapsibleSidebar.jsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FiHome,
  FiUser,
  FiTrendingUp,

  FiFolderMinus,
  FiBox,
  FiMenu,
  FiUserPlus,
  FiMapPin,
  FiUsers,
  FiBell,
  FiChevronDown,
  FiSettings,
  FiLogOut,
  FiSearch,
  FiX,
  FiChevronRight,
  FiActivity,
  FiBarChart2,
  FiFileText,
  FiBriefcase,
  FiCalendar,
  FiShoppingCart,
  FiBookOpen,
  FiPackage,
  FiChevronsLeft,
  FiChevronsRight
} from 'react-icons/fi';
import { FlaskConical, Truck, TicketCheck } from 'lucide-react';
import { BsFileImage } from 'react-icons/bs';
import { SlSocialInstagram } from 'react-icons/sl';

export default function CollapsibleSidebar({
  isSidebarOpen,
  setIsSidebarOpen,
  menuGroups,
  title = "Dashboard",
  subtitle = "Management Panel",
  primaryColor = "indigo",
  onLogout,
  searchQuery = "",
  setSearchQuery = () => {},
  user = null
}) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState({});
  const location = useLocation();

  // Initialize expanded groups
  useEffect(() => {
    const initialExpanded = {};
    menuGroups.forEach(group => {
      initialExpanded[group.title] = true;
    });
    setExpandedGroups(initialExpanded);
  }, [menuGroups]);

  // Handle sidebar hover for expansion
  const handleSidebarMouseEnter = () => {
    if (isSidebarCollapsed) {
      setIsSidebarOpen(true);
    }
  };

  const handleSidebarMouseLeave = () => {
    if (isSidebarCollapsed) {
      setIsSidebarOpen(false);
    }
  };

  // Toggle sidebar collapse state
  const toggleSidebarCollapse = () => {
    setIsSidebarCollapsed(prev => {
      const newCollapsed = !prev;
      if (!newCollapsed) {
        setIsSidebarOpen(false);
      }
      return newCollapsed;
    });
  };

  // Listen for toggle events from header buttons
  useEffect(() => {
    const handleToggleEvent = () => {
      setIsSidebarCollapsed(prev => {
        const newCollapsed = !prev;
        if (!newCollapsed) {
          setIsSidebarOpen(false);
        }
        return newCollapsed;
      });
    };

    window.addEventListener('toggleSidebar', handleToggleEvent);
    return () => {
      window.removeEventListener('toggleSidebar', handleToggleEvent);
    };
  }, [setIsSidebarOpen]);

  // Toggle group expansion
  const toggleGroup = (groupTitle) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupTitle]: !prev[groupTitle]
    }));
  };

  // Check if route is active
  const isActiveRoute = (to) => {
    // Exact match for home/dashboard routes - these should only be active on exact match
    if (to === '/' || to === '/admin-dashboard' || to === '/mr-dashboard' || 
        to === '/state-head-dashboard' || to === '/zonal-manager-dashboard' || 
        to === '/area-manager-dashboard' || to === '/manager-dashboard' ||
        to === '/super-admin-dashboard' || to === '/opps-team-dashboard' ||
        to === '/national-head-dashboard') {
      return location.pathname === to;
    }
    
    // For other routes, check if current path starts with the route
    // But make sure it's not just a partial match
    if (location.pathname.startsWith(to)) {
      // If the paths are exactly equal, it's active
      if (location.pathname === to) {
        return true;
      }
      // If the next character after the route is a '/', it's a sub-route, so it's active
      if (location.pathname.charAt(to.length) === '/') {
        return true;
      }
    }
    
    return false;
  };

  // Get color classes based on primary color
  const getColorClasses = (color, type = 'primary') => {
    const colorMap = {
      indigo: {
        primary: 'from-indigo-600 to-indigo-700',
        light: 'bg-indigo-50 text-indigo-700 border-indigo-500',
        icon: 'bg-indigo-100 text-indigo-600',
        text: 'text-indigo-900',
        textLight: 'text-indigo-600',
        dot: 'bg-indigo-500'
      },
      blue: {
        primary: 'from-blue-600 to-blue-700',
        light: 'bg-blue-50 text-blue-700 border-blue-500',
        icon: 'bg-blue-100 text-blue-600',
        text: 'text-blue-900',
        textLight: 'text-blue-600',
        dot: 'bg-blue-500'
      },
      purple: {
        primary: 'from-purple-600 to-purple-700',
        light: 'bg-purple-50 text-purple-700 border-purple-500',
        icon: 'bg-purple-100 text-purple-600',
        text: 'text-purple-900',
        textLight: 'text-purple-600',
        dot: 'bg-purple-500'
      },
      green: {
        primary: 'from-green-600 to-green-700',
        light: 'bg-green-50 text-green-700 border-green-500',
        icon: 'bg-green-100 text-green-600',
        text: 'text-green-900',
        textLight: 'text-green-600',
        dot: 'bg-green-500'
      },
      red: {
        primary: 'from-red-600 to-red-700',
        light: 'bg-red-50 text-red-700 border-red-500',
        icon: 'bg-red-100 text-red-600',
        text: 'text-red-900',
        textLight: 'text-red-600',
        dot: 'bg-red-500'
      },
      teal: {
        primary: 'from-teal-600 to-teal-700',
        light: 'bg-teal-50 text-teal-700 border-teal-500',
        icon: 'bg-teal-100 text-teal-600',
        text: 'text-teal-900',
        textLight: 'text-teal-600',
        dot: 'bg-teal-500'
      },
      orange: {
        primary: 'from-orange-600 to-orange-700',
        light: 'bg-orange-50 text-orange-700 border-orange-500',
        icon: 'bg-orange-100 text-orange-600',
        text: 'text-orange-900',
        textLight: 'text-orange-600',
        dot: 'bg-orange-500'
      },
      pink: {
        primary: 'from-pink-600 to-pink-700',
        light: 'bg-pink-50 text-pink-700 border-pink-500',
        icon: 'bg-pink-100 text-pink-600',
        text: 'text-pink-900',
        textLight: 'text-pink-600',
        dot: 'bg-pink-500'
      }
    };
    return colorMap[color] || colorMap.indigo;
  };

  const colors = getColorClasses(primaryColor);

  return (
    <>
      {/* SIDEBAR */}
      <aside
        className={`
          bg-white shadow-md border-r border-gray-200 overflow-y-auto fixed z-50 inset-y-0 left-0
          transform transition-all duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:static lg:translate-x-0
          ${isSidebarCollapsed ? 'w-16' : 'w-[300px]'}
        `}
        onMouseEnter={handleSidebarMouseEnter}
        onMouseLeave={handleSidebarMouseLeave}
      >
        {/* Expanded Sidebar on Hover (when collapsed) */}
        {isSidebarCollapsed && (
          <div
            className={`
              absolute left-16 top-0 w-72 bg-white shadow-sm border-r border-gray-200 overflow-y-auto h-full z-40
              transition-all duration-300 ease-in-out
              ${isSidebarOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4 pointer-events-none'}
            `}
          >
            {/* Expanded Sidebar Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
              <div className="p-6">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 bg-gradient-to-br ${colors.primary} rounded-xl flex items-center justify-center`}>
                    <FiBarChart2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                    <p className="text-xs text-gray-500">{subtitle}</p>
                  </div>
                </div>
              </div>

              {/* Search Bar */}
              {setSearchQuery && (
                <div className="px-6 pb-4">
                  <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search menu..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Expanded Navigation */}
            <nav className="px-4 pb-6">
              {menuGroups.map((group) => (
                <div key={group.title} className="mb-6">
                  <button
                    onClick={() => toggleGroup(group.title)}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700 transition-colors"
                  >
                    <span className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-2 ${group.color === 'blue' ? 'bg-blue-500' :
                          group.color === 'indigo' ? 'bg-indigo-500' :
                            group.color === 'purple' ? 'bg-purple-500' :
                              group.color === 'green' ? 'bg-green-500' :
                                group.color === 'orange' ? 'bg-orange-500' :
                                  group.color === 'red' ? 'bg-red-500' : 'bg-gray-500'
                        }`}></div>
                      {group.title}
                    </span>
                    <FiChevronRight
                      className={`w-3 h-3 transition-transform duration-200 ${expandedGroups[group.title] ? 'rotate-90' : ''
                        }`}
                    />
                  </button>

                  {expandedGroups[group.title] && (
                    <ul className="mt-2 space-y-1">
                      {group.items.map((item) => {
                        const isActive = isActiveRoute(item.to);
                        return (
                          <li key={item.to}>
                            <Link
                              to={item.to}
                              className={`group flex items-center p-3 rounded-xl transition-all duration-200 ${isActive
                                ? `border-l-4 ${colors.light}`
                                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                              onClick={() => setIsSidebarOpen(false)}
                            >
                              <div className={`p-2 rounded-lg mr-3 transition-colors ${isActive
                                ? colors.icon
                                : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                                }`}>
                                <item.icon className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`text-sm font-medium truncate ${isActive ? colors.text : 'text-gray-900'}`}>
                                  {item.label}
                                </p>
                                {item.description && (
                                  <p className={`text-xs truncate ${isActive ? colors.textLight : 'text-gray-500'}`}>
                                    {item.description}
                                  </p>
                                )}
                              </div>
                              {isActive && (
                                <div className={`w-2 h-2 rounded-full ${colors.dot}`}></div>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              ))}
            </nav>
          </div>
        )}

        {/* Sidebar Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
          <div className={`p-6 ${isSidebarCollapsed ? 'px-2' : ''}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 bg-gradient-to-br ${colors.primary} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <FiBarChart2 className="w-6 h-6 text-white" />
                </div>
                {!isSidebarCollapsed && (
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                    <p className="text-xs text-gray-500">{subtitle}</p>
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                {/* Collapse/Expand Toggle Button */}
                <button
                  onClick={toggleSidebarCollapse}
                  className="hidden lg:flex p-2 rounded-lg hover:bg-gray-100 transition-all duration-200 group"
                  title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                  {isSidebarCollapsed ? (
                    <FiChevronsRight className="w-1 h-5 text-gray-500 group-hover:text-gray-700" />
                  ) : (
                    <FiChevronsLeft className="w-5 h-5 text-gray-500 group-hover:text-gray-700" />
                  )}
                </button>
                
                {/* Mobile Close Button */}
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <FiX className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>
          </div>

          {/* Search Bar - Only show when not collapsed */}
          {!isSidebarCollapsed && setSearchQuery && (
            <div className="px-6 pb-4">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search menu..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                />
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className={`${isSidebarCollapsed ? 'px-2' : 'px-4'} pb-6`}>
          {menuGroups.map((group) => (
            <div key={group.title} className="mb-6">
              {!isSidebarCollapsed ? (
                <>
                  <button
                    onClick={() => toggleGroup(group.title)}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700 transition-colors"
                  >
                    <span className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-2 ${group.color === 'blue' ? 'bg-blue-500' :
                          group.color === 'indigo' ? 'bg-indigo-500' :
                            group.color === 'purple' ? 'bg-purple-500' :
                              group.color === 'green' ? 'bg-green-500' :
                                group.color === 'orange' ? 'bg-orange-500' :
                                  group.color === 'red' ? 'bg-red-500' : 'bg-gray-500'
                        }`}></div>
                      {group.title}
                    </span>
                    <FiChevronRight
                      className={`w-3 h-3 transition-transform duration-200 ${expandedGroups[group.title] ? 'rotate-90' : ''
                        }`}
                    />
                  </button>

                  {expandedGroups[group.title] && (
                    <ul className="mt-2 space-y-1">
                      {group.items.map((item) => {
                        const isActive = isActiveRoute(item.to);
                        return (
                          <li key={item.to}>
                            <Link
                              to={item.to}
                              className={`group flex items-center p-3 rounded-xl transition-all duration-200 ${isActive
                                ? `border-l-4 ${colors.light}`
                                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                              onClick={() => setIsSidebarOpen(false)}
                            >
                              <div className={`p-2 rounded-lg mr-3 transition-colors ${isActive
                                ? colors.icon
                                : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                                }`}>
                                <item.icon className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`text-sm font-medium truncate ${isActive ? colors.text : 'text-gray-900'}`}>
                                  {item.label}
                                </p>
                                {item.description && (
                                  <p className={`text-xs truncate ${isActive ? colors.textLight : 'text-gray-500'}`}>
                                    {item.description}
                                  </p>
                                )}
                              </div>
                              {isActive && (
                                <div className={`w-2 h-2 rounded-full ${colors.dot}`}></div>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </>
              ) : (
                // Collapsed state - show only icons
                <div className="space-y-2">
                  {group.items.map((item) => {
                    const isActive = isActiveRoute(item.to);
                    return (
                      <div key={item.to} className="relative group">
                        <Link
                          to={item.to}
                          className={`flex items-center justify-center p-3 rounded-xl transition-all duration-200 relative ${isActive
                            ? `border-l-4 ${colors.light}`
                            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                            }`}
                          onClick={() => setIsSidebarOpen(false)}
                        >
                          <div className={`p-2 rounded-lg transition-colors ${isActive
                            ? colors.icon
                            : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                            }`}>
                            <item.icon className="w-4 h-4" />
                          </div>
                          {isActive && (
                            <div className={`absolute right-1 w-2 h-2 rounded-full ${colors.dot}`}></div>
                          )}
                        </Link>
                        
                        {/* Tooltip */}
                        <div className="absolute left-16 top-1/2 transform -translate-y-1/2 ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                          {item.label}
                          <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 w-0 h-0 border-l-4 border-l-gray-900 border-t-2 border-t-transparent border-b-2 border-b-transparent"></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </nav>
      </aside>

      {/* OVERLAY */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Floating Toggle Button - Only visible when sidebar is collapsed and on desktop */}
      {isSidebarCollapsed && (
        <button
          onClick={toggleSidebarCollapse}
          className="hidden lg:flex fixed left-4 top-6 z-50 p-3 bg-white/80 backdrop-blur-sm border border-gray-200/50 rounded-xl shadow-lg hover:shadow-sm transition-all duration-300 group hover:bg-white/90"
          title="Expand sidebar"
        >
          <FiChevronsRight className="w-5 h-5 text-gray-600 group-hover:text-gray-800 transition-colors" />
        </button>
      )}

      {/* Toggle Button Component */}
    
    </>
  );
}

