// src/pages/UserDashboard/MyTargets.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { salesTargetApi } from '../../api/salesTargetApi';

const MyTargets = () => {
  const [targets, setTargets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [achievedAmount, setAchievedAmount] = useState('');

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  useEffect(() => {
    fetchMyTargets();
  }, [selectedYear]);

  const fetchMyTargets = async () => {
    try {
      setLoading(true);
      const response = await salesTargetApi.getMyTargets({ year: selectedYear });
      setTargets(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch your targets');
      console.error('Error fetching targets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAchievement = async (e) => {
    e.preventDefault();
    try {
      await salesTargetApi.updateAchievement(selectedTarget._id, parseFloat(achievedAmount));
      toast.success('Achievement updated successfully');
      setShowUpdateModal(false);
      setSelectedTarget(null);
      setAchievedAmount('');
      fetchMyTargets();
    } catch (error) {
      toast.error('Failed to update achievement');
    }
  };

  const openUpdateModal = (target) => {
    setSelectedTarget(target);
    setAchievedAmount(target.achievedAmount.toString());
    setShowUpdateModal(true);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      'Active': 'bg-blue-100 text-blue-800',
      'Completed': 'bg-green-100 text-green-800',
      'Overdue': 'bg-red-100 text-red-800',
      'Cancelled': 'bg-gray-100 text-gray-800'
    };
    
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[status]}`}>
        {status}
      </span>
    );
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'bg-green-500';
    if (percentage >= 75) return 'bg-blue-500';
    if (percentage >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getDaysRemaining = (deadline) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Sales Targets</h1>
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">Year:</label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="border border-gray-300 rounded-md px-3 py-2"
          >
            {[2024, 2025, 2026].map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading your targets...</p>
        </div>
      ) : targets.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🎯</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Targets Assigned</h3>
          <p className="text-gray-600">You don't have any sales targets for {selectedYear} yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {targets.map((target) => {
            const daysRemaining = getDaysRemaining(target.completionDeadline);
            const isOverdue = daysRemaining < 0;
            
            return (
              <div key={target._id} className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {months.find(m => m.value === target.targetMonth)?.label} {target.targetYear}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Deadline: {new Date(target.completionDeadline).toLocaleDateString()}
                    </p>
                  </div>
                  {getStatusBadge(target.status)}
                </div>

                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Progress</span>
                    <span className="text-sm font-bold text-gray-900">{target.achievementPercentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full transition-all duration-300 ${getProgressColor(target.achievementPercentage)}`}
                      style={{ width: `${Math.min(target.achievementPercentage, 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Target:</span>
                    <span className="text-sm font-medium">{formatCurrency(target.targetAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Achieved:</span>
                    <span className="text-sm font-medium text-green-600">{formatCurrency(target.achievedAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Remaining:</span>
                    <span className="text-sm font-medium text-red-600">
                      {formatCurrency(Math.max(0, target.targetAmount - target.achievedAmount))}
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  {isOverdue ? (
                    <div className="flex items-center text-red-600">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm font-medium">Overdue by {Math.abs(daysRemaining)} days</span>
                    </div>
                  ) : daysRemaining <= 7 ? (
                    <div className="flex items-center text-orange-600">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm font-medium">{daysRemaining} days remaining</span>
                    </div>
                  ) : (
                    <div className="flex items-center text-green-600">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm font-medium">{daysRemaining} days remaining</span>
                    </div>
                  )}
                </div>

                {target.notes && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-md">
                    <p className="text-sm text-gray-700">{target.notes}</p>
                  </div>
                )}

                <button
                  onClick={() => openUpdateModal(target)}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
                >
                  Update Achievement
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Update Achievement Modal */}
      {showUpdateModal && selectedTarget && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Update Achievement - {months.find(m => m.value === selectedTarget.targetMonth)?.label} {selectedTarget.targetYear}
              </h3>
              
              <div className="mb-4 p-4 bg-gray-50 rounded-md">
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600">Target Amount:</span>
                  <span className="text-sm font-medium">{formatCurrency(selectedTarget.targetAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Current Achievement:</span>
                  <span className="text-sm font-medium">{formatCurrency(selectedTarget.achievedAmount)}</span>
                </div>
              </div>
              
              <form onSubmit={handleUpdateAchievement}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    New Achieved Amount (INR)
                  </label>
                  <input
                    type="number"
                    value={achievedAmount}
                    onChange={(e) => setAchievedAmount(e.target.value)}
                    required
                    min="0"
                    step="0.01"
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="Enter achieved amount"
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUpdateModal(false);
                      setSelectedTarget(null);
                      setAchievedAmount('');
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    Update Achievement
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyTargets;