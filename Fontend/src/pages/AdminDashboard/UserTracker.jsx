// src/pages/AdminDashboard/UserTracker.jsx - Professional Enhanced Version
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import { 
  FiMapPin, 
  FiRefreshCw, 
  FiUsers, 
  FiChevronLeft, 
  FiChevronRight, 
  FiSearch,
  FiFilter,
  FiGrid,
  FiList,
  FiEye,
  FiActivity,
  FiClock,
  FiWifi,
  FiWifiOff
} from 'react-icons/fi';
import BASE_URL from '../../BaseUrl/baseUrl';
import ExportButton from '../../components/UserTracker/ExportButton';

// Inject keyframe animation for spinner
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);



const UserTracker = () => {
  // Core state
  const [users, setUsers] = useState([]);
  // eslint-disable-next-line no-unused-vars
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Pagination and search
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Filters
  const [filters, setFilters] = useState({
    role: '',
    department: '',
    isActive: '',
    onlineOnly: false
  });

  // View mode (grid only)
  // const viewMode = 'grid'; // Removed - no longer needed
  const [showFilters, setShowFilters] = useState(false);

  // Location tracking
  const [userLocations, setUserLocations] = useState({});
  const [locationLoading, setLocationLoading] = useState({});

  // Auto refresh
  const [autoRefresh, setAutoRefresh] = useState(false);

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
  }, [debouncedSearch, filters]);

  // Fetch users when page, search, or filters change
  useEffect(() => {
    fetchUsers();
  }, [currentPage, debouncedSearch, filters, itemsPerPage]);

  // Auto-refresh effect
  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchUsers(true);
      }, 30000); // 30 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, currentPage, debouncedSearch, filters]);

  // Fetch users with location data using the location tracker API
  const fetchUsers = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const params = new URLSearchParams({
        limit: itemsPerPage.toString(),
        page: currentPage.toString(),
        hours: '24', // Get location data for last 24 hours
        hasLocation: 'false' // Include users without location data
      });

      // Add search parameter
      if (debouncedSearch.trim()) {
        params.append('search', debouncedSearch.trim());
      }

      // Add filter parameters
      if (filters.role) params.append('role', filters.role);
      if (filters.department) params.append('department', filters.department);
      
      // Handle online/offline filter
      if (filters.isActive === 'online') {
        params.append('onlineOnly', 'true');
      } else if (filters.isActive === 'offline') {
        params.append('onlineOnly', 'false');
        params.append('hasLocation', 'false'); // Include users without recent location
      }

      // Use the location tracker API that includes all users with their location status
      const response = await fetch(`${BASE_URL}/api/locations/admin/users-tracker?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        // Transform the data to match our component structure
        const usersWithLocationData = data.data.users || [];
        const transformedUsers = usersWithLocationData.map(userData => ({
          ...userData.user,
          locationData: userData.currentLocation,
          isOnline: userData.isOnline,
          lastSeen: userData.lastSeen,
          analytics: userData.analytics
        }));

        setUsers(transformedUsers);
        
        // Set location data for each user
        const locationsMap = {};
        usersWithLocationData.forEach(userData => {
          if (userData.currentLocation) {
            locationsMap[userData.user._id] = userData.currentLocation;
          }
        });
        setUserLocations(locationsMap);

        // Handle pagination - if API doesn't provide pagination, calculate it
        const totalCount = data.data.totalUsers || transformedUsers.length;
        setTotalUsers(totalCount);
        setTotalPages(Math.ceil(totalCount / itemsPerPage));

        if (isRefresh) {
          toast.success(`Refreshed ${transformedUsers.length} users`, { autoClose: 2000 });
        }
      } else {
        throw new Error(data.message || 'Failed to fetch users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users: ' + error.message);
      
      // Fallback to regular users API if location tracker fails
      try {
        const fallbackParams = new URLSearchParams({
          page: currentPage.toString(),
          limit: itemsPerPage.toString(),
        });
        
        if (debouncedSearch.trim()) {
          fallbackParams.append('search', debouncedSearch.trim());
        }
        if (filters.role) fallbackParams.append('role', filters.role);
        if (filters.department) fallbackParams.append('department', filters.department);

        const fallbackResponse = await fetch(`${BASE_URL}/api/users?${fallbackParams.toString()}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          }
        });

        if (fallbackResponse.ok) {
          const fallbackData = await fallbackResponse.json();
          if (fallbackData.success) {
            setUsers(fallbackData.data);
            setTotalPages(fallbackData.pagination.totalPages);
            setTotalUsers(fallbackData.pagination.totalCount);
          }
        }
      } catch (fallbackError) {
        console.error('Fallback API also failed:', fallbackError);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentPage, itemsPerPage, debouncedSearch, filters]);



  // Fetch individual user location
  // eslint-disable-next-line no-unused-vars
  const fetchUserLocation = useCallback(async (userId) => {
    if (locationLoading[userId]) return;

    setLocationLoading(prev => ({ ...prev, [userId]: true }));
    
    try {
      const response = await fetch(`${BASE_URL}/api/locations/current/${userId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });

      if (response.ok) {
        const data = await response.json();
        setUserLocations(prev => ({
          ...prev,
          [userId]: data.success ? data.data : null
        }));
      }
    } catch (error) {
      console.error('Error fetching user location:', error);
    } finally {
      setLocationLoading(prev => ({ ...prev, [userId]: false }));
    }
  }, [locationLoading]);

  // Navigate to current location page
  const openCurrentLocationPage = useCallback((user) => {
    window.open(`/login/admin-dashboard/user-location/${user._id}/current`, '_blank');
  }, []);

  // Navigate to location history page
  const openLocationHistoryPage = useCallback((user) => {
    window.open(`/login/admin-dashboard/user-location/${user._id}/history`, '_blank');
  }, []);



  // Handle filter changes
  const handleFilterChange = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  // Handle page change
  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
  }, []);

  // Handle items per page change
  const handleItemsPerPageChange = useCallback((newLimit) => {
    setItemsPerPage(newLimit);
    setCurrentPage(1);
  }, []);

  // Check if user is online (has location within last 5 minutes)
  const isUserOnline = useCallback((user) => {
    // First check if user object has isOnline property (from API)
    if (typeof user.isOnline === 'boolean') {
      return user.isOnline;
    }
    
    // Fallback to checking location data
    const userId = typeof user === 'string' ? user : user._id;
    const location = userLocations[userId] || user.locationData;
    if (!location) return false;
    
    const locationTime = new Date(location.timestamp);
    const now = new Date();
    const diffMinutes = (now - locationTime) / (1000 * 60);
    
    return diffMinutes <= 5;
  }, [userLocations]);

  // Memoized filtered users for performance
  const filteredUsers = useMemo(() => {
    let filtered = users;
    
    // Apply online/offline filter
    if (filters.isActive === 'online') {
      filtered = filtered.filter(user => isUserOnline(user));
    } else if (filters.isActive === 'offline') {
      filtered = filtered.filter(user => !isUserOnline(user));
    }
    
    return filtered;
  }, [users, filters.isActive, isUserOnline]);

  // Update auto-refresh interval effect
  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchUsers(true);
      }, 30000); // 30 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, currentPage, debouncedSearch, filters]);

  // Render loading state
  if (loading && users.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading User Tracker</h2>
          <p className="text-gray-600">Fetching user data...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', color: 'white', padding: '2rem 0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex-1">
              <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <FiUsers />
                User Management & Tracking
              </h1>
              <p style={{ fontSize: '1.1rem', opacity: '0.9', fontWeight: '300' }}>
                Manage users with advanced search, filtering, and real-time location tracking
              </p>
            </div>
            
            <div className="mt-4 lg:mt-0 flex items-center space-x-3">
              <label className="flex items-center text-sm text-white opacity-90">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-2"
                />
                Auto-refresh
              </label>
              
              <button
                onClick={() => fetchUsers(true)}
                disabled={refreshing}
                className="flex items-center px-4 py-2 bg-white bg-opacity-20 text-white rounded-lg hover:bg-opacity-30 transition-colors disabled:opacity-50 backdrop-blur-sm"
              >
                <FiRefreshCw className={`mr-2 w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', border: '1px solid #e5e7eb', padding: '1.5rem', marginBottom: '1.5rem' }}>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <div style={{ position: 'relative' }}>
                <FiSearch style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', width: '1.25rem', height: '1.25rem' }} />
                <input
                  type="text"
                  placeholder="Search users by name, email, or employee code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '1rem', transition: 'all 0.2s ease' }}
                />
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center space-x-4">
              
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg transition-colors"
              >
                <FiFilter className="w-4 h-4 mr-2" />
                Filters
              </button>
              
              <ExportButton 
                filters={filters}
                searchTerm={debouncedSearch}
                totalUsers={totalUsers}
              />
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                  <select
                    value={filters.role}
                    onChange={(e) => handleFilterChange('role', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Roles</option>
                    <option value="Admin">Admin</option>
                    <option value="Manager">Manager</option>
                    <option value="Sales Rep">Sales Rep</option>
                    <option value="State Head">State Head</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location Status</label>
                  <select
                    value={filters.isActive}
                    onChange={(e) => handleFilterChange('isActive', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Users</option>
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Items per page</label>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => handleItemsPerPageChange(parseInt(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value={10}>10 per page</option>
                    <option value={20}>20 per page</option>
                    <option value={50}>50 per page</option>
                    <option value={100}>100 per page</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <label className="flex items-center text-sm text-gray-600">
                    <input
                      type="checkbox"
                      checked={filters.onlineOnly}
                      onChange={(e) => handleFilterChange('onlineOnly', e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-2"
                    />
                    Show online only
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div style={{ background: 'white', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', border: '1px solid #e5e7eb', transition: 'transform 0.2s ease, box-shadow 0.2s ease' }}>
            <div style={{ width: '3rem', height: '3rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', background: '#dbeafe', color: '#3b82f6' }}>
              <FiUsers className="w-6 h-6" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#111827', marginBottom: '0.25rem' }}>{totalUsers.toLocaleString()}</div>
            <div style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: '500' }}>Total Users</div>
          </div>

          <div style={{ background: 'white', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', border: '1px solid #e5e7eb', transition: 'transform 0.2s ease, box-shadow 0.2s ease' }}>
            <div style={{ width: '3rem', height: '3rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', background: '#dcfce7', color: '#16a34a' }}>
              <FiWifi className="w-6 h-6" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#111827', marginBottom: '0.25rem' }}>
              {users.filter(user => isUserOnline(user)).length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: '500' }}>Online Users</div>
          </div>

          <div style={{ background: 'white', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', border: '1px solid #e5e7eb', transition: 'transform 0.2s ease, box-shadow 0.2s ease' }}>
            <div style={{ width: '3rem', height: '3rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', background: '#fee2e2', color: '#dc2626' }}>
              <FiWifiOff className="w-6 h-6" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#111827', marginBottom: '0.25rem' }}>
              {users.filter(user => !isUserOnline(user)).length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: '500' }}>Offline Users</div>
          </div>

        

          <div style={{ background: 'white', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', border: '1px solid #e5e7eb', transition: 'transform 0.2s ease, box-shadow 0.2s ease' }}>
            <div style={{ width: '3rem', height: '3rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', background: '#fed7aa', color: '#ea580c' }}>
              <FiClock className="w-6 h-6" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#111827', marginBottom: '0.25rem' }}>{filteredUsers.length}</div>
            <div style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: '500' }}>Showing</div>
          </div>
        </div>



        {/* Users Display */}
        <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
          {filteredUsers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1.5rem', color: '#6b7280' }}>
              <FiUsers style={{ width: '3rem', height: '3rem', margin: '0 auto 1rem', opacity: '0.5' }} />
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '0.5rem' }}>No users found</h3>
              <p style={{ fontSize: '0.875rem' }}>Try adjusting your search or filters</p>
            </div>
          ) : (
            <>
              {/* Users Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', padding: '1.5rem' }}>
                  {filteredUsers.map((user) => (
                    <UserCard 
                      key={user._id} 
                      user={user} 
                      isOnline={isUserOnline(user)}
                      location={userLocations[user._id] || user.locationData}
                      onLocationClick={() => openCurrentLocationPage(user)}
                      onLocationHistoryClick={() => openLocationHistoryPage(user)}
                      locationLoading={locationLoading[user._id]}
                    />
                  ))}
                </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #e5e7eb', background: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalUsers)} of {totalUsers} users
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="pagination-button"
                    >
                      <FiChevronLeft className="w-4 h-4 mr-1" />
                      Previous
                    </button>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const page = i + 1;
                        return (
                          <button
                            key={page}
                            onClick={() => handlePageChange(page)}
                            className={`pagination-button ${currentPage === page ? 'active' : ''}`}
                          >
                            {page}
                          </button>
                        );
                      })}
                      
                      {totalPages > 5 && (
                        <>
                          <span className="px-2 text-gray-500">...</span>
                          <button
                            onClick={() => handlePageChange(totalPages)}
                            className={`pagination-button ${currentPage === totalPages ? 'active' : ''}`}
                          >
                            {totalPages}
                          </button>
                        </>
                      )}
                    </div>
                    
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="pagination-button"
                    >
                      Next
                      <FiChevronRight className="w-4 h-4 ml-1" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>


    </div>
  );
};



// UserCard Component for Grid View
const UserCard = ({ user, isOnline, location, onLocationClick, onLocationHistoryClick, locationLoading }) => {
  const formatLastSeen = (timestamp) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  // Get location status (Online/Offline)
  const getLocationStatus = (location) => {
    if (!location || !location.timestamp) {
      return { status: 'Offline', className: 'offline' };
    }
    
    const now = new Date();
    const locationTime = new Date(location.timestamp);
    const diffMinutes = Math.floor((now - locationTime) / (1000 * 60));
    
    // Consider online if location updated within last 5 minutes
    if (diffMinutes <= 5) {
      return { status: 'Online', className: 'online' };
    }
    
    return { status: 'Offline', className: 'offline' };
  };

  const locationStatus = getLocationStatus(location);

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '1.5rem',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb',
      transition: 'all 0.2s ease',
      cursor: 'pointer'
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '0.25rem' }}>{user.name}</h3>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.125rem' }}>{user.email}</p>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.125rem' }}>{user.employeeCode}</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: '0.75rem',
            height: '0.75rem',
            borderRadius: '50%',
            background: isOnline ? '#10b981' : '#6b7280',
            boxShadow: isOnline ? '0 0 0 2px rgba(16, 185, 129, 0.2)' : 'none'
          }} />
          <div className="flex items-center space-x-1">
            <button
              onClick={onLocationClick}
              disabled={locationLoading}
              className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
              title="Get current location"
            >
              {locationLoading ? (
                <div style={{
                  display: 'inline-block',
                  width: '1rem',
                  height: '1rem',
                  border: '2px solid #e5e7eb',
                  borderTop: '2px solid #3b82f6',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }} />
              ) : (
                <FiMapPin className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={onLocationHistoryClick}
              className="p-1 text-gray-400 hover:text-green-600 transition-colors"
              title="View location history"
            >
              <FiActivity className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem' }}>
          <span style={{ color: '#6b7280', fontWeight: '500' }}>Role:</span>
          <span style={{ color: '#111827', fontWeight: '600' }}>{user.role}</span>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem' }}>
          <span style={{ color: '#6b7280', fontWeight: '500' }}>Location:</span>
          <span style={{
            padding: '0.25rem 0.75rem',
            borderRadius: '9999px',
            fontSize: '0.75rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.025em',
            background: locationStatus.className === 'online' ? '#dcfce7' : '#fee2e2',
            color: locationStatus.className === 'online' ? '#166534' : '#991b1b'
          }}>
            {locationStatus.status}
          </span>
        </div>
        
        {location && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem', gridColumn: '1 / -1' }}>
            <span style={{ color: '#6b7280', fontWeight: '500' }}>Last seen:</span>
            <span style={{ color: '#111827', fontWeight: '600' }}>{formatLastSeen(location.timestamp)}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserTracker;