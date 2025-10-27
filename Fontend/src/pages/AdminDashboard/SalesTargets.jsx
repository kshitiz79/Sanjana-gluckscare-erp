// src/pages/AdminDashboard/SalesTargets.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { salesTargetApi } from '../../api/salesTargetApi';
import axios from 'axios';
import BASE_URL from '../../BaseUrl/baseUrl';

const SalesTargets = () => {
  const [targets, setTargets] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingTarget, setEditingTarget] = useState(null);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [achievementForm, setAchievementForm] = useState({
    achievedAmount: '',
    action: 'set' // 'set', 'increase', 'decrease'
  });
  const [filters, setFilters] = useState({
    targetMonth: '',
    targetYear: new Date().getFullYear(),
    status: '',
    userId: ''
  });

  const [formData, setFormData] = useState({
    userId: '',
    targetAmount: '',
    targetMonth: '',
    targetYear: new Date().getFullYear(),
    completionDeadline: '',
    notes: ''
  });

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

  const statusOptions = ['Active', 'Completed', 'Overdue', 'Cancelled'];

  useEffect(() => {
    fetchTargets();
    fetchUsers();
  }, [filters]);

  const fetchTargets = async () => {
    try {
      setLoading(true);
      const response = await salesTargetApi.getAllTargets(filters);
      setTargets(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch sales targets');
      console.error('Error fetching targets:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${BASE_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTarget) {
        await salesTargetApi.updateTarget(editingTarget._id, formData);
        toast.success('Sales target updated successfully');
      } else {
        await salesTargetApi.createTarget(formData);
        toast.success('Sales target created successfully');
      }

      setShowModal(false);
      setEditingTarget(null);
      resetForm();
      fetchTargets();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save sales target');
    }
  };

  const handleEdit = (target) => {
    setEditingTarget(target);
    setFormData({
      userId: target.userId?._id || '',
      targetAmount: target.targetAmount,
      targetMonth: target.targetMonth,
      targetYear: target.targetYear,
      completionDeadline: new Date(target.completionDeadline).toISOString().split('T')[0],
      notes: target.notes || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this target?')) {
      try {
        const token = localStorage.getItem('token');
        console.log('Token:', token ? 'Present' : 'Missing');
        console.log('DELETE URL:', `${BASE_URL}/api/sales-targets/${id}`);
        await salesTargetApi.deleteTarget(id);
        toast.success('Sales target deleted successfully');
        fetchTargets();
      } catch (error) {
        console.error('Delete target error:', {
          status: error.response?.status,
          message: error.response?.data?.message,
          url: error.config?.url,
          headers: error.config?.headers
        });
        // Error handling is now centralized in the interceptor
      }
    }
  };

  const handleUpdateAchievement = (target) => {
    setSelectedTarget(target);
    setAchievementForm({
      achievedAmount: target.achievedAmount.toString(),
      action: 'set'
    });
    setShowAchievementModal(true);
  };

  const handleAchievementSubmit = async (e) => {
    e.preventDefault();
    try {
      let newAchievedAmount;
      const currentAmount = selectedTarget.achievedAmount;
      const inputAmount = parseFloat(achievementForm.achievedAmount);

      if (isNaN(inputAmount) || inputAmount < 0) {
        toast.error('Please enter a valid amount');
        return;
      }

      switch (achievementForm.action) {
        case 'set':
          newAchievedAmount = inputAmount;
          break;
        case 'increase':
          newAchievedAmount = currentAmount + inputAmount;
          break;
        case 'decrease':
          newAchievedAmount = Math.max(0, currentAmount - inputAmount);
          break;
        default:
          newAchievedAmount = inputAmount;
      }

      await salesTargetApi.updateAchievement(selectedTarget._id, newAchievedAmount);

      const actionText = {
        'set': 'set to',
        'increase': 'increased by',
        'decrease': 'decreased by'
      }[achievementForm.action];

      toast.success(`Achievement ${actionText} ${formatCurrency(inputAmount)} successfully`);
      setShowAchievementModal(false);
      setSelectedTarget(null);
      fetchTargets();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update achievement');
    }
  };

  const resetForm = () => {
    setFormData({
      userId: '',
      targetAmount: '',
      targetMonth: '',
      targetYear: new Date().getFullYear(),
      completionDeadline: '',
      notes: ''
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  // Calculate totals for Target Amount and Achieved columns
  const calculateTotals = () => {
    const totalTargetAmount = targets.reduce((sum, target) => {
      const amount = parseFloat(target.targetAmount) || 0;
      return sum + amount;
    }, 0);
    
    const totalAchievedAmount = targets.reduce((sum, target) => {
      const amount = parseFloat(target.achievedAmount) || 0;
      return sum + amount;
    }, 0);

    return {
      totalTargetAmount,
      totalAchievedAmount
    };
  };

  const { totalTargetAmount, totalAchievedAmount } = calculateTotals();

  const getStatusBadge = (status) => {
    const statusColors = {
      'Active': 'bg-blue-100 text-blue-800',
      'Completed': 'bg-green-100 text-green-800',
      'Overdue': 'bg-red-100 text-red-800',
      'Cancelled': 'bg-gray-100 text-gray-800'
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[status]}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Sales Targets Management</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Assign New Target
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
            <select
              value={filters.targetMonth}
              onChange={(e) => setFilters({ ...filters, targetMonth: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="">All Months</option>
              {months.map(month => (
                <option key={month.value} value={month.value}>{month.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
            <select
              value={filters.targetYear}
              onChange={(e) => setFilters({ ...filters, targetYear: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              {[2024, 2025, 2026].map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="">All Status</option>
              {statusOptions.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">User</label>
            <select
              value={filters.userId}
              onChange={(e) => setFilters({ ...filters, userId: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="">All Users</option>
              {users.map(user => (
                <option key={user._id} value={user._id}>{user.name || 'Unknown User'}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Targets Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Period
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Own Target
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Target
                    <span className="block text-xs font-normal text-gray-400">(Including Team)</span>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Own Achieved
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Achieved
                    <span className="block text-xs font-normal text-gray-400">(Including Team)</span>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Progress
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Deadline
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {targets.map((target) => {
                  const isHierarchicalRole = ['Manager', 'Area Manager', 'Zonal Manager', 'State Head', 'National Head'].includes(target.userId?.role);
                  const hasTeamTargets = target.aggregatedTargetAmount > target.targetAmount;
                  
                  return (
                    <tr key={target._id} className={hasTeamTargets ? 'bg-blue-50' : ''}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {target.userId?.name || 'Unknown User'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {target.userId?.employeeCode || 'N/A'}
                          </div>
                          <div className="text-xs text-indigo-600 font-medium">
                            {target.userId?.role || 'N/A'}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {months.find(m => m.value === target.targetMonth)?.label} {target.targetYear}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(target.targetAmount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-900">
                        {isHierarchicalRole && hasTeamTargets ? (
                          <div>
                            <div>{formatCurrency(target.aggregatedTargetAmount)}</div>
                            <div className="text-xs text-gray-500 font-normal">
                              +{formatCurrency(target.aggregatedTargetAmount - target.targetAmount)} from team
                            </div>
                          </div>
                        ) : (
                          formatCurrency(target.targetAmount)
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(target.achievedAmount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-900">
                        {isHierarchicalRole && hasTeamTargets ? (
                          <div>
                            <div>{formatCurrency(target.aggregatedAchievedAmount)}</div>
                            <div className="text-xs text-gray-500 font-normal">
                              +{formatCurrency(target.aggregatedAchievedAmount - target.achievedAmount)} from team
                            </div>
                          </div>
                        ) : (
                          formatCurrency(target.achievedAmount)
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col space-y-1">
                          <div className="flex items-center">
                            <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${Math.min(target.achievementPercentage, 100)}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-900">{target.achievementPercentage}%</span>
                          </div>
                          {isHierarchicalRole && hasTeamTargets && (
                            <div className="flex items-center">
                              <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                                <div
                                  className="bg-green-600 h-2 rounded-full"
                                  style={{ width: `${Math.min(target.aggregatedPercentage, 100)}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-green-900 font-semibold">{target.aggregatedPercentage}%</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(target.completionDeadline).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(target.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleEdit(target)}
                          className="text-indigo-600 hover:text-indigo-900 mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleUpdateAchievement(target)}
                          className="text-green-600 hover:text-green-900 mr-3"
                          title="Update Achievement"
                        >
                          Achievement
                        </button>
                        <button
                          onClick={() => handleDelete(target._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {/* Totals Row */}
                {targets.length > 0 && (
                  <tr className="bg-gray-50 border-t-2 border-gray-300">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                      TOTAL
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      -
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-900">
                      {formatCurrency(totalTargetAmount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-900">
                      {formatCurrency(totalAchievedAmount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {totalTargetAmount > 0 ? `${Math.round((totalAchievedAmount / totalTargetAmount) * 100)}%` : '0%'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      -
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      -
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      -
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Achievement Update Modal */}
      {showAchievementModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Update Achievement - {selectedTarget?.userId?.name}
              </h3>

              <div className="mb-4 p-3 bg-gray-50 rounded-md">
                <div className="text-sm text-gray-600">
                  <div>Target: {formatCurrency(selectedTarget?.targetAmount || 0)}</div>
                  <div>Current Achievement: {formatCurrency(selectedTarget?.achievedAmount || 0)}</div>
                  <div>Progress: {selectedTarget?.achievementPercentage || 0}%</div>
                </div>
              </div>

              <form onSubmit={handleAchievementSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Action
                  </label>
                  <select
                    value={achievementForm.action}
                    onChange={(e) => setAchievementForm({ ...achievementForm, action: e.target.value })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="set">Set Achievement To</option>
                    <option value="increase">Increase Achievement By</option>
                    <option value="decrease">Decrease Achievement By</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount (INR)
                  </label>
                  <input
                    type="number"
                    value={achievementForm.achievedAmount}
                    onChange={(e) => setAchievementForm({ ...achievementForm, achievedAmount: e.target.value })}
                    required
                    min="0"
                    step="0.01"
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="Enter amount"
                  />
                </div>

                {achievementForm.action !== 'set' && (
                  <div className="mb-4 p-2 bg-blue-50 rounded-md">
                    <div className="text-sm text-blue-800">
                      {achievementForm.action === 'increase' ? (
                        <span>New Achievement: {formatCurrency((selectedTarget?.achievedAmount || 0) + (parseFloat(achievementForm.achievedAmount) || 0))}</span>
                      ) : (
                        <span>New Achievement: {formatCurrency(Math.max(0, (selectedTarget?.achievedAmount || 0) - (parseFloat(achievementForm.achievedAmount) || 0)))}</span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAchievementModal(false);
                      setSelectedTarget(null);
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                  >
                    Update Achievement
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingTarget ? 'Edit Sales Target' : 'Assign New Sales Target'}
              </h3>

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sales Representative
                  </label>
                  <select
                    value={formData.userId}
                    onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="">Select User</option>
                    {users.map(user => (
                      <option key={user._id} value={user._id}>
                        {user.name || 'Unknown User'} ({user.employeeCode || 'N/A'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Target Amount (INR)
                  </label>
                  <input
                    type="number"
                    value={formData.targetAmount}
                    onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                    required
                    min="0"
                    step="0.01"
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="300000.00"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Month
                    </label>
                    <select
                      value={formData.targetMonth}
                      onChange={(e) => setFormData({ ...formData, targetMonth: e.target.value })}
                      required
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option value="">Select Month</option>
                      {months.map(month => (
                        <option key={month.value} value={month.value}>{month.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Year
                    </label>
                    <select
                      value={formData.targetYear}
                      onChange={(e) => setFormData({ ...formData, targetYear: e.target.value })}
                      required
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    >
                      {[2024, 2025, 2026].map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Completion Deadline
                  </label>
                  <input
                    type="date"
                    value={formData.completionDeadline}
                    onChange={(e) => setFormData({ ...formData, completionDeadline: e.target.value })}
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows="3"
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="Additional notes or instructions..."
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingTarget(null);
                      resetForm();
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    {editingTarget ? 'Update Target' : 'Assign Target'}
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

export default SalesTargets;