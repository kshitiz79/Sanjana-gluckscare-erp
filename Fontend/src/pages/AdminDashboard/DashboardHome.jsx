// src/pages/DashboardHome.jsx
import React, { useState, useEffect } from 'react';
import { 
  FiUsers, 
  FiUserCheck, 
  FiTrendingUp, 
  FiCalendar,
  FiMapPin,
  FiActivity,
  FiBarChart2
} from 'react-icons/fi';
import RupeeIcon from '../../components/icons/RupeeIcon';
import { FlaskConical, Truck } from 'lucide-react';
import BASE_URL from '../../BaseUrl/baseUrl';
import { formatNumber, formatCurrency } from '../../utils/formatNumber';
import LocationStatusWidget from '../../components/widgets/LocationStatusWidget';
import SalesTargetWidget from '../../components/widgets/SalesTargetWidget';
import ApprovalDashboard from '../../components/widgets/ApprovalDashboard';

export default function DashboardHome() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDoctors: 0,
    totalChemists: 0,
    totalStockists: 0,
    totalVisits: 0,
    totalExpenses: 0,
    totalOrders: 0,
    totalTickets: 0,
    usersByRole: {},
    recentActivities: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Get authentication token
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Authentication token not found. Please log in again.');
        setLoading(false);
        return;
      }

      // Debug: Check current user info
 
      // Common headers for all API calls
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };

      // Fetch all required data concurrently
      const [
        usersRes, 
        doctorsRes, 
        chemistsRes, 
        stockistsRes, 
        doctorVisitsRes, 
        expensesRes, 
        ticketsRes
      ] = await Promise.all([
        fetch(`${BASE_URL}/api/users`, { headers }).catch(() => ({ json: () => Promise.resolve([]) })),
        fetch(`${BASE_URL}/api/doctors`, { headers }).catch(() => ({ json: () => Promise.resolve([]) })),
        fetch(`${BASE_URL}/api/chemists`, { headers }).catch(() => ({ json: () => Promise.resolve([]) })),
        fetch(`${BASE_URL}/api/stockists`, { headers }).catch(() => ({ json: () => Promise.resolve([]) })),
        fetch(`${BASE_URL}/api/doctor-visits`, { headers }).catch(() => ({ json: () => Promise.resolve([]) })),
        fetch(`${BASE_URL}/api/expenses`, { headers }).catch(() => ({ json: () => Promise.resolve([]) })),
        fetch(`${BASE_URL}/api/tickets`, { headers }).catch(() => ({ json: () => Promise.resolve([]) }))
      ]);

      // Check for authentication errors
      if (usersRes.status === 401 || doctorsRes.status === 401) {
        setError('Authentication failed. Please log in again.');
        setLoading(false);
        return;
      }

      // Check for other HTTP errors and log them
      const responses = [usersRes, doctorsRes, chemistsRes, stockistsRes, doctorVisitsRes, expensesRes, ticketsRes];
      
      const hasErrors = responses.some(res => res.status >= 400 && res.status !== 404);
      
      if (hasErrors) {
        // Some API calls returned errors, but continuing with available data
      }

      const users = await usersRes.json().catch(() => []);
      const doctors = await doctorsRes.json().catch(() => []);
      const chemists = await chemistsRes.json().catch(() => []);
      const stockists = await stockistsRes.json().catch(() => []);
      const visits = await doctorVisitsRes.json().catch(() => []);
      const expenses = await expensesRes.json().catch(() => []);
      const tickets = await ticketsRes.json().catch(() => []);

      // Debug logging to understand API response structure
 
      // Extract data from nested response format (handle both response formats)
      const usersData = users.data || users;
      const doctorsData = doctors.data || doctors;
      
      // Handle chemists data with proper response format checking
      let chemistsData = [];
      if (Array.isArray(chemists)) {
        chemistsData = chemists;
      } else if (chemists && chemists.data && Array.isArray(chemists.data)) {
        chemistsData = chemists.data;
      } else if (chemists && chemists.Data && Array.isArray(chemists.Data)) {
        chemistsData = chemists.Data;
      } else if (chemists && Array.isArray(chemists.chemists)) {
        chemistsData = chemists.chemists;
      }
      
      // Handle stockists data with proper response format checking
      let stockistsData = [];
      if (Array.isArray(stockists)) {
        stockistsData = stockists;
      } else if (stockists && stockists.data && Array.isArray(stockists.data)) {
        stockistsData = stockists.data;
      } else if (stockists && stockists.Data && Array.isArray(stockists.Data)) {
        stockistsData = stockists.Data;
      } else if (stockists && Array.isArray(stockists.stockists)) {
        stockistsData = stockists.stockists;
      }
      
      const visitsData = visits.data || visits;
      const expensesData = expenses.data || expenses;
      const ticketsData = tickets.data || tickets;

      // Dashboard data extracted successfully

      // Count users by role with safety check
      const usersByRole = Array.isArray(usersData) ? usersData.reduce((acc, user) => {
        if (user && user.role) {
          acc[user.role] = (acc[user.role] || 0) + 1;
        }
        return acc;
      }, {}) : {};

      // Calculate total expenses with safety check
      const totalExpenses = Array.isArray(expensesData) ? expensesData.reduce((sum, expense) => {
        return sum + (expense && typeof expense.amount === 'number' ? expense.amount : 0);
      }, 0) : 0;

      setStats({
        totalUsers: Array.isArray(usersData) ? usersData.length : 0,
        totalDoctors: Array.isArray(doctorsData) ? doctorsData.length : 0,
        totalChemists: Array.isArray(chemistsData) ? chemistsData.length : 0,
        totalStockists: Array.isArray(stockistsData) ? stockistsData.length : 0,
        totalVisits: Array.isArray(visitsData) ? visitsData.length : 0,
        totalExpenses: totalExpenses,
        totalOrders: 0,  // Set to 0 since we removed the orders API call
        totalTickets: Array.isArray(ticketsData) ? ticketsData.length : 0,
        usersByRole: usersByRole,
        recentActivities: [
          ...(Array.isArray(visitsData) ? visitsData.slice(-5).map(v => ({ type: 'visit', data: v || {} })) : []),
          ...(Array.isArray(expensesData) ? expensesData.slice(-3).map(e => ({ type: 'expense', data: e || {} })) : []),
        ].slice(-10)
      });
      
      setError(null); // Clear any previous errors
    } catch {
      // Error fetching dashboard data
      setError('Failed to fetch dashboard data. Please try again.');
      // Set default values in case of error
      setStats({
        totalUsers: 0,
        totalDoctors: 0,
        totalChemists: 0,
        totalStockists: 0,
        totalVisits: 0,
        totalExpenses: 0,
        totalOrders: 0,
        totalTickets: 0,
        usersByRole: {},
        recentActivities: []
      });
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle, trend, isCurrency = false }) => {
    // Ensure value is a valid number and handle edge cases
    const displayValue = loading ? '...' : 
      (isCurrency ? formatCurrency(value) : formatNumber(value));

    return (
      <div className="bg-white p-6 rounded-xl  ">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
            <p className={`text-3xl font-bold ${color}`}>{displayValue}</p>
            {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
          </div>
          <div className={`p-3 rounded-full ${color.replace('text-', 'bg-').replace('-600', '-100')}`}>
            <Icon className={`w-6 h-6 ${color}`} />
          </div>
        </div>
        {trend && (
          <div className="mt-4 flex items-center">
            <FiTrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-sm text-green-500">{trend}</span>
          </div>
        )}
      </div>
    );
  };

  const RoleDistributionChart = () => (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
        <FiBarChart2 className="mr-2" />
        Users by Role
      </h3>
      <div className="space-y-3">
        {Object.entries(stats.usersByRole).map(([role, count]) => (
          <div key={role} className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">{role}</span>
            <div className="flex items-center">
              <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                <div 
                  className="bg-indigo-600 h-2 rounded-full" 
                  style={{ width: `${stats.totalUsers > 0 ? (count / stats.totalUsers) * 100 : 0}%` }}
                ></div>
              </div>
              <span className="text-sm font-semibold text-gray-800 w-8">{count}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const RecentActivities = () => (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
        <FiActivity className="mr-2" />
        Recent Activities
      </h3>
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {stats.recentActivities.map((activity, index) => (
          <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
            <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">
                {activity.type === 'visit' && 'New doctor visit scheduled'}
                {activity.type === 'expense' && 'New expense recorded'}
                {activity.type === 'order' && 'New order placed'}
              </p>
              <p className="text-xs text-gray-500">
                {activity.data.createdAt ? new Date(activity.data.createdAt).toLocaleDateString() : 'Recently'}
              </p>
            </div>
          </div>
        ))}
        {stats.recentActivities.length === 0 && (
          <p className="text-gray-500 text-center py-4">No recent activities</p>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-8 rounded-xl shadow-sm text-white">
        <h1 className="text-4xl font-bold mb-2">Welcome Back, Admin!</h1>
        <p className="text-indigo-100 text-lg">Here's an overview of your platform performance and activities.</p>
        <div className="mt-4 flex items-center text-indigo-200">
          <FiCalendar className="mr-2" />
          <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading dashboard data...</p>
        </div>
      )}

      {/* Error Display */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Authentication Error</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={fetchDashboardData}
                className="bg-red-100 text-red-800 px-3 py-2 rounded-md text-sm font-medium hover:bg-red-200 transition-colors"
              >
                Retry
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  window.location.href = '/login';
                }}
                className="bg-red-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
              >
                Login Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Debug Test Button */}
     

      {/* Dashboard Content - Only show when not loading and no errors */}
      {!loading && !error && (
        <>
          {/* Main Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              icon={FiUsers}
              color="text-blue-600"
              subtitle="Registered users"
              trend="+12% from last month"
            />
            <StatCard
              title="Total Doctors"
              value={stats.totalDoctors}
              icon={FiUserCheck}
              color="text-green-600"
              subtitle="Active doctors"
              trend="+8% from last month"
            />
            <StatCard
              title="Total Visits"
              value={stats.totalVisits}
              icon={FiMapPin}
              color="text-purple-600"
              subtitle="Scheduled visits"
              trend="+15% from last month"
            />
            <StatCard
              title="Total Expenses"
              value={stats.totalExpenses}
              icon={RupeeIcon}
              color="text-red-600"
              subtitle="Total amount"
              trend="+5% from last month"
              isCurrency={true}
            />
          </div>

          {/* Secondary Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Chemists"
              value={stats.totalChemists}
              icon={FlaskConical}
              color="text-teal-600"
              subtitle="Registered chemists"
            />
            <StatCard
              title="Stockists"
              value={stats.totalStockists}
              icon={Truck}
              color="text-orange-600"
              subtitle="Active stockists"
            />
            <StatCard
              title="Orders"
              value={stats.totalOrders}
              icon={FiTrendingUp}
              color="text-indigo-600"
              subtitle="Total orders"
            />
            <StatCard
              title="Support Tickets"
              value={stats.totalTickets}
              icon={FiActivity}
              color="text-pink-600"
              subtitle="Raised tickets"
            />
          </div>

          {/* Charts and Activities */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RoleDistributionChart />
            <RecentActivities />
          </div>

          {/* Location and Sales Widgets */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <LocationStatusWidget />
            <SalesTargetWidget />
          </div>

          {/* Approval Dashboard */}
          <div className="mt-6">
            <ApprovalDashboard />
          </div>

          {/* Quick Actions */}
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg text-center transition-colors">
                <FiUsers className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-blue-600">Add User</span>
              </button>
              <button className="p-4 bg-green-50 hover:bg-green-100 rounded-lg text-center transition-colors">
                <FiUserCheck className="w-6 h-6 text-green-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-green-600">Add Doctor</span>
              </button>
              <button className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg text-center transition-colors">
                <FiMapPin className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-purple-600">Track Visits</span>
              </button>
              <button className="p-4 bg-red-50 hover:bg-red-100 rounded-lg text-center transition-colors">
                <RupeeIcon className="w-6 h-6 text-red-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-red-600">View Expenses</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
