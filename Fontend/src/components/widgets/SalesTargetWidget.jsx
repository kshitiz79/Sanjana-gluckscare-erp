// src/components/SalesTargetWidget.jsx
import React, { useState, useEffect } from 'react';
import { salesTargetApi } from '../../api/salesTargetApi';
import { FiTrendingUp, FiTarget, FiCalendar } from 'react-icons/fi';
import RupeeIcon from '../icons/RupeeIcon';

const SalesTargetWidget = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await salesTargetApi.getDashboardData();
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load sales target data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    // Handle null or undefined values
    if (amount === null || amount === undefined) return '₹0';
    
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="text-center text-red-500">
          <p>{error}</p>
          <button 
            onClick={fetchDashboardData}
            className="mt-2 text-sm text-blue-600 hover:text-blue-800"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Check if dashboardData exists and has summary
  if (!dashboardData || !dashboardData.summary) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="text-center text-gray-500">
          <p>No sales target data available</p>
        </div>
      </div>
    );
  }

  const { summary } = dashboardData;

  // Ensure all values are properly initialized
  const overallProgress = summary.overallAchievementPercentage || 0;
  const completedTargets = summary.completedTargets || 0;
  const totalTargetAmount = summary.totalTargetAmount || 0;
  const achievedAmount = summary.totalAchievedAmount || 0;
  const activeTargets = summary.activeTargets || 0;

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Sales Targets Overview</h3>
        <FiTarget className="w-5 h-5 text-blue-600" />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {overallProgress}%
          </div>
          <div className="text-sm text-gray-600">Overall Progress</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">
            {completedTargets}
          </div>
          <div className="text-sm text-gray-600">Completed</div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Target Amount:</span>
          <span className="font-medium">{formatCurrency(totalTargetAmount)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Achieved:</span>
          <span className="font-medium text-green-600">{formatCurrency(achievedAmount)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Active Targets:</span>
          <span className="font-medium">{activeTargets}</span>
        </div>
        {summary.overdueTargets > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Overdue:</span>
            <span className="font-medium text-red-600">{summary.overdueTargets || 0}</span>
          </div>
        )}
      </div>

      <div className="mt-4">
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>Progress</span>
          <span>{overallProgress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
            style={{ width: `${Math.min(overallProgress, 100)}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default SalesTargetWidget;