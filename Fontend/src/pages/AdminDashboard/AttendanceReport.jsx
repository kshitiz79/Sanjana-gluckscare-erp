// src/pages/AdminDashboard/AttendanceReport.jsx
import React, { useState, useEffect } from 'react';
import {
  FiCalendar,
  FiUsers,
  FiDownload,
  FiFilter,
  FiSearch,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiMinus,
  FiRefreshCw
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import BASE_URL from '../../BaseUrl/baseUrl';

export default function AttendanceReport() {
  const [attendanceData, setAttendanceData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchAttendanceData();
  }, [dateRange]);

  useEffect(() => {
    filterData();
  }, [attendanceData, searchTerm, statusFilter, departmentFilter]);

  const fetchAttendanceData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');

      if (!token) {
        toast.error('Authentication required. Please login again.');
        setAttendanceData([]);
        return;
      }

      // Build query parameters
      const queryParams = new URLSearchParams({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      });

      if (departmentFilter) queryParams.append('department', departmentFilter);
      if (statusFilter) queryParams.append('status', statusFilter);

      const response = await fetch(`${BASE_URL}/api/attendance/admin/today?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          let processedData = [];

          // Check if it's the new date range format or old today format
          if (Array.isArray(data.data) && data.data.length > 0 && data.data[0].user) {
            // New date range format
            processedData = data.data.map(record => ({
              date: record.date,
              employee: {
                name: record.user.name,
                employeeCode: record.user.employeeCode,
                department: record.user.department,
                id: record.user._id
              },
              status: record.attendance.status,
              totalWorkingMinutes: record.attendance.totalWorkingMinutes,
              totalBreakMinutes: record.attendance.totalBreakMinutes,
              punchSessions: record.attendance.punchSessions || [],
              firstPunchIn: record.attendance.firstPunchIn,
              lastPunchOut: record.attendance.lastPunchOut,
              hasShiftAssigned: record.hasShiftAssigned,
              shift: record.shift
            }));
          } else if (data.data.employees) {
            // Old today format - convert to new format
            processedData = data.data.employees.map(emp => ({
              date: dateRange.startDate,
              employee: {
                name: emp.name,
                employeeCode: emp.employeeCode,
                department: emp.department,
                id: emp.userId
              },
              status: emp.attendance.status,
              totalWorkingMinutes: emp.attendance.totalWorkingMinutes,
              totalBreakMinutes: emp.attendance.totalBreakMinutes,
              punchSessions: emp.attendance.punchSessions || [],
              firstPunchIn: emp.attendance.firstPunchIn,
              lastPunchOut: emp.attendance.lastPunchOut,
              hasShiftAssigned: false, // Old format doesn't have this info
              shift: null
            }));
          }

          setAttendanceData(processedData);

          if (processedData.length === 0) {
            toast.info('No attendance records found for the selected criteria.');
          }
        } else {
          setAttendanceData([]);
          toast.error(data.message || 'Failed to fetch attendance data');
        }
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

    } catch (error) {
      console.error('Error fetching attendance data:', error);
      setAttendanceData([]);
      toast.error('Unable to load attendance data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const filterData = () => {
    let filtered = attendanceData;

    if (searchTerm) {
      filtered = filtered.filter(record =>
        record.employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.employee.employeeCode.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter) {
      filtered = filtered.filter(record => record.status === statusFilter);
    }

    if (departmentFilter) {
      filtered = filtered.filter(record => record.employee.department === departmentFilter);
    }

    setFilteredData(filtered);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present':
      case 'punched_in':
        return <FiCheckCircle className="w-4 h-4 text-green-600" />;
      case 'half_day':
        return <FiMinus className="w-4 h-4 text-yellow-600" />;
      case 'absent':
        return <FiXCircle className="w-4 h-4 text-red-600" />;
      case 'on_leave':
        return <FiCalendar className="w-4 h-4 text-blue-600" />;
      case 'no_shift':
        return <FiClock className="w-4 h-4 text-gray-400" />;
      default:
        return <FiMinus className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present':
      case 'punched_in':
        return 'bg-green-100 text-green-800';
      case 'half_day':
        return 'bg-yellow-100 text-yellow-800';
      case 'absent':
        return 'bg-red-100 text-red-800';
      case 'on_leave':
        return 'bg-blue-100 text-blue-800';
      case 'no_shift':
        return 'bg-gray-100 text-gray-600';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'present': return 'Present';
      case 'punched_in': return 'Working';
      case 'half_day': return 'Half Day';
      case 'absent': return 'Absent';
      case 'on_leave': return 'On Leave';
      case 'no_shift': return 'No Shift';
      default: return 'Unknown';
    }
  };

  const viewEmployeeDetails = (employee, date) => {
    const employeeRecords = filteredData.filter(record =>
      record.employee.id === employee.id
    ).sort((a, b) => new Date(b.date) - new Date(a.date));

    setSelectedEmployee({
      ...employee,
      records: employeeRecords,
      selectedDate: date
    });
    setShowDetailModal(true);
  };

  const formatTime = (minutes) => {
    if (!minutes) return '0h 0m';
    const totalMinutes = Math.round(minutes * 100) / 100; // Round to 2 decimal places
    const hours = Math.floor(totalMinutes / 60);
    const mins = Math.round((totalMinutes % 60) * 100) / 100; // Round minutes to 2 decimal places

    // Format minutes to show up to 2 decimal places, removing trailing zeros
    const formattedMins = mins % 1 === 0 ? Math.floor(mins) : mins.toFixed(2).replace(/\.?0+$/, '');

    return `${hours}h ${formattedMins}m`;
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Employee', 'Code', 'Department', 'Status', 'Working Hours', 'Break Time', 'Sessions'];
    const csvData = filteredData.map(record => [
      new Date(record.date).toLocaleDateString(),
      record.employee.name,
      record.employee.employeeCode,
      record.employee.department,
      getStatusText(record.status),
      formatTime(record.totalWorkingMinutes),
      formatTime(record.totalBreakMinutes),
      record.punchSessions?.length || 0
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-report-${dateRange.startDate}-to-${dateRange.endDate}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const departments = [...new Set(attendanceData.map(record => record.employee.department))].filter(Boolean);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <FiUsers className="w-8 h-8 mr-3 text-indigo-600" />
              Employee Attendance Report
            </h1>
            <p className="text-gray-600 mt-2">
              Track daily attendance status and working hours
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={fetchAttendanceData}
              className="px-4 py-2 text-gray-700 bg-white rounded-lg hover:bg-gray-50 transition-colors flex items-center"
            >
              <FiRefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </button>
            <button
              onClick={exportToCSV}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center"
            >
              <FiDownload className="w-4 h-4 mr-2" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <FiSearch className="absolute left-3 top-10 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Name or employee code..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">All Status</option>
                <option value="present">Present</option>
                <option value="punched_in">Currently Working</option>
                <option value="absent">Absent</option>
                <option value="half_day">Half Day</option>
                <option value="on_leave">On Leave</option>
                <option value="no_shift">No Shift</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <FiCheckCircle className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {filteredData.filter(r => r.status === 'present' || r.status === 'punched_in').length}
                </div>
                <div className="text-sm text-gray-600">Present</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <FiXCircle className="w-8 h-8 text-red-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {filteredData.filter(r => r.status === 'absent').length}
                </div>
                <div className="text-sm text-gray-600">Absent</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <FiMinus className="w-8 h-8 text-yellow-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {filteredData.filter(r => r.status === 'half_day').length}
                </div>
                <div className="text-sm text-gray-600">Half Day</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <FiCalendar className="w-8 h-8 text-blue-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {filteredData.filter(r => r.status === 'on_leave').length}
                </div>
                <div className="text-sm text-gray-600">On Leave</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <FiClock className="w-8 h-8 text-gray-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {filteredData.filter(r => r.status === 'no_shift').length}
                </div>
                <div className="text-sm text-gray-600">No Shift</div>
              </div>
            </div>
          </div>
        </div>

        {/* Attendance Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              Attendance Records ({filteredData.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                <span className="ml-2 text-gray-600">Loading attendance data...</span>
              </div>
            ) : filteredData.length === 0 ? (
              <div className="text-center py-12">
                <FiUsers className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No attendance records found</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Working Hours
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sessions
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Break Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      First In
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Out
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredData.map((record, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(record.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {record.employee.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {record.employee.employeeCode}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {record.employee.department}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}>
                            {getStatusIcon(record.status)}
                            <span className="ml-1">{getStatusText(record.status)}</span>
                          </span>
                          {record.hasShiftAssigned && (
                            <span className="ml-2 text-xs text-blue-600" title="Shift Assigned">
                              📅
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <FiClock className="w-4 h-4 text-gray-400 mr-1" />
                          {formatTime(record.totalWorkingMinutes)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {record.punchSessions?.length || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatTime(record.totalBreakMinutes)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {record.firstPunchIn ?
                          new Date(record.firstPunchIn).toLocaleTimeString('en-US', {
                            hour12: true,
                            hour: '2-digit',
                            minute: '2-digit'
                          }) : '--:--'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {record.lastPunchOut ?
                          new Date(record.lastPunchOut).toLocaleTimeString('en-US', {
                            hour12: true,
                            hour: '2-digit',
                            minute: '2-digit'
                          }) : '--:--'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => viewEmployeeDetails(record.employee, record.date)}
                          className="text-indigo-600 hover:text-indigo-900 flex items-center"
                        >
                          <FiSearch className="w-4 h-4 mr-1" />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Employee Detail Modal */}
        {showDetailModal && selectedEmployee && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-sm max-w-4xl w-full max-h-[90vh] overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {selectedEmployee.name} - Attendance Details
                    </h2>
                    <p className="text-gray-600">
                      {selectedEmployee.employeeCode} • {selectedEmployee.department}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <FiXCircle className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[70vh]">
                {/* Summary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-green-600">
                      {selectedEmployee.records.filter(r => r.status === 'present' || r.status === 'punched_in').length}
                    </div>
                    <div className="text-sm text-green-700">Present Days</div>
                  </div>
                  <div className="bg-red-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-red-600">
                      {selectedEmployee.records.filter(r => r.status === 'absent').length}
                    </div>
                    <div className="text-sm text-red-700">Absent Days</div>
                  </div>
                  <div className="bg-yellow-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-yellow-600">
                      {selectedEmployee.records.filter(r => r.status === 'half_day').length}
                    </div>
                    <div className="text-sm text-yellow-700">Half Days</div>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-blue-600">
                      {Math.round(selectedEmployee.records.reduce((sum, r) => sum + (r.totalWorkingMinutes / 60), 0) * 100) / 100}h
                    </div>
                    <div className="text-sm text-blue-700">Total Hours</div>
                  </div>
                </div>

                {/* Detailed Records */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Daily Records</h3>
                  {selectedEmployee.records.map((record, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="font-medium text-gray-900">
                            {new Date(record.date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </div>
                          <div className="flex items-center mt-1">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}>
                              {getStatusIcon(record.status)}
                              <span className="ml-1">{getStatusText(record.status)}</span>
                            </span>
                            {record.hasShiftAssigned && (
                              <span className="ml-2 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                                Shift Assigned
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-semibold text-gray-900">
                            {formatTime(record.totalWorkingMinutes)}
                          </div>
                          <div className="text-sm text-gray-600">
                            {record.punchSessions?.length || 0} sessions
                          </div>
                        </div>
                      </div>

                      {/* Punch Sessions */}
                      {record.punchSessions && record.punchSessions.length > 0 && (
                        <div className="mt-3">
                          <div className="text-sm font-medium text-gray-700 mb-2">Punch Sessions:</div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {record.punchSessions.map((session, sessionIndex) => (
                              <div key={sessionIndex} className="bg-white rounded p-3 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-green-600 font-medium">
                                    In: {session.punchIn ?
                                      new Date(session.punchIn).toLocaleTimeString('en-US', {
                                        hour12: true,
                                        hour: '2-digit',
                                        minute: '2-digit'
                                      }) : '--:--'}
                                  </span>
                                  <span className="text-red-600 font-medium">
                                    Out: {session.punchOut ?
                                      new Date(session.punchOut).toLocaleTimeString('en-US', {
                                        hour12: true,
                                        hour: '2-digit',
                                        minute: '2-digit'
                                      }) : 'Active'}
                                  </span>
                                </div>
                                {session.punchIn && session.punchOut && (
                                  <div className="text-gray-600 text-xs mt-1">
                                    Duration: {formatTime(Math.floor((new Date(session.punchOut) - new Date(session.punchIn)) / 60000))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Break Time */}
                      {record.totalBreakMinutes > 0 && (
                        <div className="mt-3 text-sm text-gray-600">
                          <FiClock className="w-4 h-4 inline mr-1" />
                          Break Time: {formatTime(record.totalBreakMinutes)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}