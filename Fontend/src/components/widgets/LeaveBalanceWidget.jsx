// src/components/LeaveBalanceWidget.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { leaveApi } from '../api/leaveApi';
import { FiCalendar, FiClock, FiPlus } from 'react-icons/fi';

const LeaveBalanceWidget = () => {
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaveBalance();
  }, []);

  const fetchLeaveBalance = async () => {
    try {
      const response = await leaveApi.getLeaveBalance();
      setLeaveBalances(response.data.data);
    } catch (error) {
      console.error('Failed to fetch leave balance:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <FiCalendar className="mr-2 text-blue-600" />
          Leave Balance
        </h3>
        <Link
          to="/mr-dashboard/leave-application"
          className="flex items-center px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
        >
          <FiPlus className="w-4 h-4 mr-1" />
          Apply
        </Link>
      </div>

      {leaveBalances.length === 0 ? (
        <div className="text-center py-4">
          <FiClock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600 text-sm">No leave types available</p>
        </div>
      ) : (
        <div className="space-y-3">
          {leaveBalances.slice(0, 4).map((balance) => (
            <div key={balance.leaveType.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-3"
                  style={{ backgroundColor: balance.leaveType.color }}
                ></div>
                <div>
                  <div className="font-medium text-sm text-gray-900">
                    {balance.leaveType.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {balance.leaveType.code}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-sm text-gray-900">
                  {balance.balance}/{balance.allocated}
                </div>
                <div className="text-xs text-gray-500">
                  {balance.used} used
                </div>
              </div>
            </div>
          ))}
          
          {leaveBalances.length > 4 && (
            <Link
              to="/mr-dashboard/my-leaves"
              className="block text-center text-sm text-blue-600 hover:text-blue-700 mt-3"
            >
              View all leave types
            </Link>
          )}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex justify-between text-sm">
          <Link
            to="/mr-dashboard/my-leaves"
            className="text-blue-600 hover:text-blue-700"
          >
            View History
          </Link>
          <Link
            to="/mr-dashboard/holiday-calendar"
            className="text-blue-600 hover:text-blue-700"
          >
            Holidays
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LeaveBalanceWidget;