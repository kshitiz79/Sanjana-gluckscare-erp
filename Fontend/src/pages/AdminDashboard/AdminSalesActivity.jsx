import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiSearch, 
  FiX, 
  FiTrendingUp, 
  FiUsers, 
  FiCalendar, 
  FiFileText,
  FiActivity,
  FiBarChart2,
  FiFilter,
  FiRefreshCw,
  FiClock,
  FiPhoneCall,
  FiUser,
  FiMapPin,
  FiArrowUp,
  FiArrowDown,
  FiMinus,
  FiEye,
  FiChevronRight
} from 'react-icons/fi';

// Mock data for demonstration
const mockSales = [
  {
    _id: '1',
    user: { _id: '1', name: 'John Smith' },
    userName: 'John Smith',
    doctorName: 'Dr. Sarah Johnson',
    dateTime: '2025-08-23T14:30:00Z',
    callNotes: 'Discussed new product features. Doctor showed interest in the advanced analytics package. Follow-up scheduled for next week.',
    salesRep: 'John Smith'
  },
  {
    _id: '2',
    user: { _id: '1', name: 'John Smith' },
    userName: 'John Smith',
    doctorName: 'Dr. Michael Chen',
    dateTime: '2025-08-23T10:15:00Z',
    callNotes: 'Completed product demo. Doctor requested pricing information for 50-user license.',
    salesRep: 'John Smith'
  },
  {
    _id: '3',
    user: { _id: '2', name: 'Emily Rodriguez' },
    userName: 'Emily Rodriguez',
    doctorName: 'Dr. James Wilson',
    dateTime: '2025-08-22T16:45:00Z',
    callNotes: 'Initial consultation call. Doctor interested in integration capabilities with existing EMR system.',
    salesRep: 'Emily Rodriguez'
  },
  {
    _id: '4',
    user: { _id: '2', name: 'Emily Rodriguez' },
    userName: 'Emily Rodriguez',
    doctorName: 'Dr. Lisa Anderson',
    dateTime: '2025-08-22T13:20:00Z',
    callNotes: 'Follow-up call regarding contract terms. Negotiating implementation timeline.',
    salesRep: 'Emily Rodriguez'
  },
  {
    _id: '5',
    user: { _id: '3', name: 'David Thompson' },
    userName: 'David Thompson',
    doctorName: 'Dr. Robert Davis',
    dateTime: '2025-08-21T11:00:00Z',
    callNotes: 'Product presentation completed successfully. Doctor needs board approval before proceeding.',
    salesRep: 'David Thompson'
  }
];

const AdminSalesActivity = () => {
  const [sales, setSales] = useState(mockSales);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [error, setError] = useState(null);
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [viewMode, setViewMode] = useState('cards'); // cards or timeline

  // Mock API call



  const salesByUser = useMemo(() => {
    const grouped = sales.reduce((acc, sale) => {
      const key = sale.user?._id ?? sale.userName;
      if (!acc[key]) {
        acc[key] = {
          user: sale.user,
          userName: sale.user?.name ?? sale.userName,
          sales: [],
        };
      }
      acc[key].sales.push(sale);
      return acc;
    }, {});

    Object.values(grouped).forEach((userData) => {
      userData.sales.sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
    });

    return grouped;
  }, [sales]);

  const filteredUsers = useMemo(() => {
    let users = Object.keys(salesByUser).filter((key) =>
      salesByUser[key].userName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Sort users
    users.sort((a, b) => {
      const userA = salesByUser[a];
      const userB = salesByUser[b];
      
      switch (sortBy) {
        case 'name':
          return userA.userName.localeCompare(userB.userName);
        case 'sales':
          return userB.sales.length - userA.sales.length;
        case 'recent':
        default:
          return new Date(userB.sales[0]?.dateTime) - new Date(userA.sales[0]?.dateTime);
      }
    });

    return users;
  }, [salesByUser, searchTerm, sortBy]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getActivityTrend = (userKey) => {
    const userData = salesByUser[userKey];
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const todayCount = userData.sales.filter(sale => 
      new Date(sale.dateTime).toDateString() === today.toDateString()
    ).length;
    
    const yesterdayCount = userData.sales.filter(sale => 
      new Date(sale.dateTime).toDateString() === yesterday.toDateString()
    ).length;
    
    if (todayCount > yesterdayCount) return 'up';
    if (todayCount < yesterdayCount) return 'down';
    return 'stable';
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <FiArrowUp className="w-3 h-3 text-green-600" />;
      case 'down': return <FiArrowDown className="w-3 h-3 text-red-600" />;
      default: return <FiMinus className="w-3 h-3 text-gray-400" />;
    }
  };

  const getTrendColor = (trend) => {
    switch (trend) {
      case 'up': return 'text-green-600 bg-green-50';
      case 'down': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStats = () => {
    const totalSales = sales.length;
    const totalReps = Object.keys(salesByUser).length;
    const avgSalesPerRep = totalReps > 0 ? Math.round(totalSales / totalReps) : 0;
    const todaySales = sales.filter(sale => {
      const saleDate = new Date(sale.dateTime);
      const today = new Date();
      return saleDate.toDateString() === today.toDateString();
    }).length;

    // Calculate trends
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdaySales = sales.filter(sale => {
      const saleDate = new Date(sale.dateTime);
      return saleDate.toDateString() === yesterday.toDateString();
    }).length;

    const todayTrend = todaySales - yesterdaySales;

    return { totalSales, totalReps, avgSalesPerRep, todaySales, todayTrend };
  };

  const stats = getStats();



  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-sm p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiActivity className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Data</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
     
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors flex items-center mx-auto"
            >
              <FiRefreshCw className="mr-2" />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mr-4">
                  <FiTrendingUp className="w-6 h-6 text-white" />
                </div>
                Sales Activity Dashboard
              </h1>
              <p className="text-gray-600 mt-2">Monitor and analyze sales team performance in real-time</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
             
                className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center"
              >
                <FiRefreshCw className="mr-2" />
                Refresh
              </button>
            </div>
          </div>

          {/* Enhanced Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Total Sales</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalSales}</p>
                  <p className="text-xs text-gray-500 mt-1">All time activities</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <FiBarChart2 className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Active Sales Reps</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalReps}</p>
                  <p className="text-xs text-gray-500 mt-1">Team members</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <FiUsers className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Average per Rep</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.avgSalesPerRep}</p>
                  <p className="text-xs text-gray-500 mt-1">Sales activities</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <FiActivity className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Today's Activities</p>
                  <div className="flex items-center space-x-2">
                    <p className="text-3xl font-bold text-gray-900">{stats.todaySales}</p>
                    {stats.todayTrend !== 0 && (
                      <span className={`flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                        stats.todayTrend > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {stats.todayTrend > 0 ? <FiArrowUp className="w-3 h-3 mr-1" /> : <FiArrowDown className="w-3 h-3 mr-1" />}
                        {Math.abs(stats.todayTrend)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">vs yesterday</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                  <FiCalendar className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Search and Controls */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-100">
            <div className="flex flex-col lg:flex-row gap-4 items-center">
              <div className="relative flex-1 min-w-0">
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search sales representatives by name..."
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white"
                />
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white appearance-none pr-10"
                  >
                    <option value="recent">Most Recent</option>
                    <option value="name">Name A-Z</option>
                    <option value="sales">Most Active</option>
                  </select>
                </div>
                
                <div className="relative">
                  <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <select
                    value={filterPeriod}
                    onChange={(e) => setFilterPeriod(e.target.value)}
                    className="pl-10 pr-8 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white appearance-none"
                  >
                    <option value="all">All Time</option>
                    <option value="today">Today</option>
                    <option value="week">This Week</option>
                    <option value="month">This Month</option>
                  </select>
                </div>
              </div>
            </div>
            
            {searchTerm && (
              <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
                <span>Showing {filteredUsers.length} of {Object.keys(salesByUser).length} representatives</span>
                <button
                  onClick={() => setSearchTerm('')}
                  className="flex items-center text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  <FiX className="w-4 h-4 mr-1" />
                  Clear search
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Enhanced Sales Representatives List */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                  <FiUsers className="mr-3 text-indigo-600" />
                  Sales Team
                </h3>
                <span className="bg-indigo-100 text-indigo-800 text-sm font-medium px-3 py-1 rounded-full">
                  {filteredUsers.length} active
                </span>
              </div>
            </div>
            
            <div className="max-h-[700px] overflow-y-auto">
              {filteredUsers.length === 0 ? (
                <div className="p-8 text-center">
                  <FiUsers className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium">No representatives found</p>
                  <p className="text-gray-400 text-sm mt-1">Try adjusting your search terms</p>
                </div>
              ) : (
                <div className="p-4 space-y-3">
                  {filteredUsers.map((userKey) => {
                    const userData = salesByUser[userKey];
                    const latestSale = userData.sales[0];
                    const trend = getActivityTrend(userKey);
                    const todayCount = userData.sales.filter(sale => 
                      new Date(sale.dateTime).toDateString() === new Date().toDateString()
                    ).length;
                    
                    return (
                      <motion.div
                        key={userKey}
                        onClick={() => setSelectedUser(userKey)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`cursor-pointer p-5 rounded-xl border-2 transition-all duration-200 ${
                          selectedUser === userKey
                            ? 'border-indigo-500 bg-indigo-50 shadow-lg ring-2 ring-indigo-100'
                            : 'border-gray-100 hover:border-indigo-200 hover:shadow-md bg-gray-50 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-sm">
                                {userData.userName.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                            <div>
                              <h4 className="text-lg font-semibold text-gray-900">
                                {userData.userName}
                              </h4>
                              <div className="flex items-center space-x-2 mt-1">
                                <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-1 rounded-full">
                                  {userData.sales.length} total
                                </span>
                                {todayCount > 0 && (
                                  <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-1 rounded-full">
                                    {todayCount} today
                                  </span>
                                )}
                                <span className={`flex items-center px-2 py-1 rounded-full text-xs font-semibold ${getTrendColor(trend)}`}>
                                  {getTrendIcon(trend)}
                                  <span className="ml-1">
                                    {trend === 'up' ? 'Rising' : trend === 'down' ? 'Declining' : 'Stable'}
                                  </span>
                                </span>
                              </div>
                            </div>
                          </div>
                          <FiChevronRight className="w-5 h-5 text-gray-400" />
                        </div>
                        
                        <div className="space-y-2 pl-13">
                          <div className="flex items-center text-sm text-gray-600">
                            <FiClock className="w-4 h-4 mr-2 text-gray-400" />
                            <span className="font-medium">Last activity:</span>
                            <span className="ml-1">{formatDate(latestSale.dateTime)}</span>
                          </div>
                          
                          <div className="flex items-center text-sm text-gray-600">
                            <FiUser className="w-4 h-4 mr-2 text-gray-400" />
                            <span className="font-medium">Last contact:</span>
                            <span className="ml-1 truncate">{latestSale.doctorName || 'N/A'}</span>
                          </div>
                          
                          {latestSale.callNotes && (
                            <div className="bg-white bg-opacity-70 rounded-lg p-3 mt-3">
                              <p className="text-sm text-gray-700 line-clamp-2 leading-relaxed">
                                "{latestSale.callNotes}"
                              </p>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Enhanced Sales Details */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <AnimatePresence mode="wait">
              {selectedUser ? (
                <motion.div
                  key="details"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="h-full"
                >
                  <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-purple-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold">
                            {salesByUser[selectedUser].userName.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900">
                            {salesByUser[selectedUser].userName}
                          </h3>
                          <p className="text-gray-600">Activity Timeline & Details</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedUser(null)}
                        className="flex items-center text-gray-500 hover:text-gray-700 transition-colors p-2 rounded-lg hover:bg-white"
                      >
                        <FiX className="h-5 w-5" />
                      </button>
                    </div>
                    
                    {/* Quick Stats for Selected User */}
                    <div className="grid grid-cols-3 gap-4 mt-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-indigo-600">
                          {salesByUser[selectedUser].sales.length}
                        </p>
                        <p className="text-xs text-gray-600 font-medium">Total Activities</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-green-600">
                          {salesByUser[selectedUser].sales.filter(sale => 
                            new Date(sale.dateTime).toDateString() === new Date().toDateString()
                          ).length}
                        </p>
                        <p className="text-xs text-gray-600 font-medium">Today's Calls</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-purple-600">
                          {new Set(salesByUser[selectedUser].sales.map(sale => sale.doctorName)).size}
                        </p>
                        <p className="text-xs text-gray-600 font-medium">Unique Contacts</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6 max-h-[600px] overflow-y-auto">
                    <div className="space-y-6">
                      {salesByUser[selectedUser].sales.map((sale, index) => (
                        <motion.div
                          key={sale._id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.1 }}
                          className="relative"
                        >
                          {/* Timeline connector */}
                          {index < salesByUser[selectedUser].sales.length - 1 && (
                            <div className="absolute left-6 top-16 w-0.5 h-16 bg-gradient-to-b from-indigo-200 to-transparent"></div>
                          )}
                          
                          <div className="flex space-x-4">
                            <div className="flex-shrink-0">
                              <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                                <FiPhoneCall className="w-6 h-6 text-white" />
                              </div>
                            </div>
                            
                            <div className="flex-1 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-200">
                              <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-3 mb-2">
                                    <h4 className="text-lg font-semibold text-gray-900">
                                      {sale.doctorName || 'Unnamed Contact'}
                                    </h4>
                                    <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-xs font-medium">
                                      Call #{index + 1}
                                    </span>
                                  </div>
                                  
                                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                                    <div className="flex items-center">
                                      <FiCalendar className="w-4 h-4 mr-1 text-gray-400" />
                                      <span className="font-medium">{formatDate(sale.dateTime)}</span>
                                    </div>
                                    <div className="flex items-center">
                                      <FiClock className="w-4 h-4 mr-1 text-gray-400" />
                                      <span className="font-medium">{formatTime(sale.dateTime)}</span>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="flex items-center space-x-2">
                                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                    index === 0 ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                                  }`}>
                                    {index === 0 ? 'Latest' : 'Previous'}
                                  </span>
                                </div>
                              </div>
                              
                              <div className="mb-4">
                                <div className="flex items-start space-x-2 mb-2">
                                  <FiFileText className="w-4 h-4 mt-0.5 text-gray-400 flex-shrink-0" />
                                  <div className="flex-1">
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-2">
                                      Call Notes & Discussion Points
                                    </label>
                                    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                                      <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                                        {sale.callNotes || 'No detailed notes recorded for this call.'}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="flex items-center justify-between text-sm pt-3 border-t border-gray-200">
                                <div className="flex items-center space-x-4">
                                  <span className="text-gray-600 flex items-center">
                                    <FiUser className="w-4 h-4 mr-1 text-gray-400" />
                                    <span className="font-medium">Rep:</span>
                                    <span className="ml-1">{sale.salesRep || 'N/A'}</span>
                                  </span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button className="text-indigo-600 hover:text-indigo-800 font-medium px-3 py-1 rounded-lg hover:bg-indigo-50 transition-colors flex items-center text-xs">
                                    <FiEye className="w-3 h-3 mr-1" />
                                    View Details
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    
                    {/* Summary Footer */}
                    <div className="mt-8 p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                      <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                        <FiActivity className="w-5 h-5 mr-2 text-indigo-600" />
                        Activity Summary
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
                          <p className="font-semibold text-gray-900 text-lg">
                            {salesByUser[selectedUser].sales.length}
                          </p>
                          <p className="text-gray-600">Total Calls Made</p>
                        </div>
                        <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
                          <p className="font-semibold text-gray-900 text-lg">
                            {Math.round(salesByUser[selectedUser].sales.length / 7)}
                          </p>
                          <p className="text-gray-600">Avg. Calls/Week</p>
                        </div>
                        <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
                          <p className="font-semibold text-gray-900 text-lg">
                            {formatDate(salesByUser[selectedUser].sales[salesByUser[selectedUser].sales.length - 1]?.dateTime)}
                          </p>
                          <p className="text-gray-600">First Call Date</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex items-center justify-center p-8"
                >
                  <div className="text-center max-w-md">
                    <div className="w-24 h-24 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <FiTrendingUp className="w-12 h-12 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">
                      Select a Sales Representative
                    </h3>
                    <p className="text-gray-500 mb-6 leading-relaxed">
                      Choose a team member from the left panel to view their detailed activity timeline, call notes, and performance metrics.
                    </p>
                    <div className="flex items-center justify-center space-x-6 text-sm text-gray-400">
                      <div className="flex items-center">
                        <FiUsers className="mr-2" />
                        <span>{filteredUsers.length} available</span>
                      </div>
                      <div className="flex items-center">
                        <FiActivity className="mr-2" />
                        <span>{sales.length} total activities</span>
                      </div>
                    </div>
                    
                    <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                      <h4 className="font-semibold text-gray-900 mb-2">Quick Tips:</h4>
                      <ul className="text-sm text-gray-600 text-left space-y-1">
                        <li>• Click on any representative to view their call history</li>
                        <li>• Use search and filters to find specific team members</li>
                        <li>• Activity trends show daily performance changes</li>
                        <li>• Timeline view shows chronological call details</li>
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSalesActivity;