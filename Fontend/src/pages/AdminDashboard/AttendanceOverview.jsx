// src/pages/AdminDashboard/AttendanceOverview.jsx
import React, { useState, useEffect } from 'react';
import {
  FiClock,
  FiUsers,
  FiTrendingUp,
  FiCalendar,
  FiSearch,
  FiFilter,
  FiDownload,
  FiEye,
  FiUser,
  FiCheckCircle,
  FiXCircle,
  FiPauseCircle
} from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import BASE_URL from '../../BaseUrl/baseUrl';

// Attendance Summary Cards
const SummaryCards = ({ summaryData }) => {
  const cards = [
    {
      title: 'Present Today',
      value: summaryData.presentToday,
      total: summaryData.totalEmployees,
      icon: FiCheckCircle,
      color: 'green',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600'
    },
    {
      title: 'Absent Today',
      value: summaryData.absentToday,
      total: summaryData.totalEmployees,
      icon: FiXCircle,
      color: 'red',
      bgColor: 'bg-red-50',
      iconColor: 'text-red-600'
    },
    {
      title: 'On Break',
      value: summaryData.onBreak,
      total: summaryData.totalEmployees,
      icon: FiPauseCircle,
      color: 'yellow',
      bgColor: 'bg-yellow-50',
      iconColor: 'text-yellow-600'
    },
    {
      title: 'Total Hours Today',
      value: summaryData.totalHoursToday,
      unit: 'h',
      icon: FiClock,
      color: 'blue',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => (
        <div key={index} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl ${card.bgColor}`}>
              <card.icon className={`w-6 h-6 ${card.iconColor}`} />
            </div>
            {card.total && (
              <span className="text-sm text-gray-500">
                of {card.total}
              </span>
            )}
          </div>
          <div className="mb-2">
            <span className="text-3xl font-bold text-gray-900">
              {card.title === 'Total Hours Today' ? 
                (typeof card.value === 'number' ? card.value.toFixed(2).padStart(5, '0') : '00.00') :
                card.value
              }
              {card.unit && <span className="text-lg">{card.unit}</span>}
            </span>
          </div>
          <div className="text-sm font-medium text-gray-600">
            {card.title}
          </div>
          {card.total && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>{((card.value / card.total) * 100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full bg-${card.color}-500`}
                  style={{ width: `${(card.value / card.total) * 100}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// Department Attendance Chart
const DepartmentAttendanceChart = ({ departmentData }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 lg:p-8">
      <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-6 flex items-center">
        <div className="p-2 bg-purple-100 rounded-xl mr-3">
          <FiTrendingUp className="w-5 h-5 lg:w-6 lg:h-6 text-purple-600" />
        </div>
        Department-wise Attendance
      </h2>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={departmentData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="department" 
              stroke="#6B7280"
              fontSize={12}
              tickLine={false}
            />
            <YAxis 
              stroke="#6B7280"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Bar dataKey="present" fill="#10B981" name="Present" radius={[4, 4, 0, 0]} />
            <Bar dataKey="absent" fill="#EF4444" name="Absent" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// Attendance Status Distribution
const AttendanceDistribution = ({ distributionData }) => {
  const COLORS = ['#10B981', '#EF4444', '#F59E0B', '#6B7280'];

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 lg:p-8">
      <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-6 flex items-center">
        <div className="p-2 bg-indigo-100 rounded-xl mr-3">
          <FiUsers className="w-5 h-5 lg:w-6 lg:h-6 text-indigo-600" />
        </div>
        Today's Status Distribution
      </h2>

      <div className="flex flex-col lg:flex-row items-center">
        <div className="h-64 w-full lg:w-1/2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={distributionData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {distributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        <div className="lg:w-1/2 lg:pl-8">
          {distributionData.map((entry, index) => (
            <div key={entry.name} className="flex items-center justify-between py-2">
              <div className="flex items-center">
                <div 
                  className="w-4 h-4 rounded-full mr-3"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                ></div>
                <span className="text-gray-700">{entry.name}</span>
              </div>
              <span className="font-semibold text-gray-900">{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Employee Attendance Table
const EmployeeAttendanceTable = ({ employees, onViewDetails }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return 'bg-green-100 text-green-800';
      case 'absent': return 'bg-red-100 text-red-800';
      case 'break': return 'bg-yellow-100 text-yellow-800';
      case 'late': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present': return <FiCheckCircle className="w-4 h-4" />;
      case 'absent': return <FiXCircle className="w-4 h-4" />;
      case 'break': return <FiPauseCircle className="w-4 h-4" />;
      default: return <FiClock className="w-4 h-4" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <h2 className="text-xl lg:text-2xl font-bold text-gray-900 flex items-center">
            <div className="p-2 bg-blue-100 rounded-xl mr-3">
              <FiUsers className="w-5 h-5 lg:w-6 lg:h-6 text-blue-600" />
            </div>
            Employee Attendance Today
          </h2>
          
          <div className="flex gap-3">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search employees..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
              <FiDownload className="w-4 h-4 mr-2" />
              Export
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Employee
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Department
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Punch In
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Working Hours
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {employees.map((employee) => (
              <tr key={employee.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-indigo-600 flex items-center justify-center">
                        <span className="text-white font-medium text-sm">
                          {employee.name.charAt(0)}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {employee.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {employee.employeeCode}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {employee.department}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(employee.status)}`}>
                    {getStatusIcon(employee.status)}
                    <span className="ml-1 capitalize">{employee.status}</span>
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {employee.punchIn || '--:--'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {employee.workingHours || '0h 0m'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => onViewDetails(employee)}
                    className="text-blue-600 hover:text-blue-900 flex items-center"
                  >
                    <FiEye className="w-4 h-4 mr-1" />
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Main Attendance Overview Component
export default function AttendanceOverview() {
  const [summaryData, setSummaryData] = useState({});
  const [departmentData, setDepartmentData] = useState([]);
  const [distributionData, setDistributionData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load attendance data from API
  useEffect(() => {
    const loadAttendanceData = async () => {
      try {
        setLoading(true);
        
        // Load today's attendance for all employees with authentication
        const token = localStorage.getItem('token');
        const response = await fetch(`${BASE_URL}/api/attendance/admin/today`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        const data = await response.json();
        
        if (data.success) {
          const { summary, employees: employeeData } = data.data;
          
          // Set summary data
          setSummaryData(summary);
          
          // Process employees data
          const processedEmployees = employeeData.map(emp => ({
            id: emp.userId,
            name: emp.name,
            employeeCode: emp.employeeCode,
            department: emp.department,
            status: emp.attendance.status,
            punchIn: emp.attendance.firstPunchIn ? 
              new Date(emp.attendance.firstPunchIn).toLocaleTimeString('en-US', { 
                hour12: true, 
                hour: '2-digit', 
                minute: '2-digit' 
              }) : null,
            workingHours: emp.attendance.workingHours
          }));
          setEmployees(processedEmployees);
          
          // Create department data
          const deptMap = {};
          employeeData.forEach(emp => {
            const dept = emp.department || 'N/A';
            if (!deptMap[dept]) {
              deptMap[dept] = { department: dept, present: 0, absent: 0 };
            }
            if (emp.attendance.status === 'present') {
              deptMap[dept].present++;
            } else {
              deptMap[dept].absent++;
            }
          });
          setDepartmentData(Object.values(deptMap));
          
          // Create distribution data
          const statusCount = {
            present: employeeData.filter(e => e.attendance.status === 'present' || e.attendance.status === 'punched_in').length,
            absent: employeeData.filter(e => e.attendance.status === 'absent').length,
            'half_day': employeeData.filter(e => e.attendance.status === 'half_day').length,
            late: employeeData.filter(e => e.attendance.isLate).length
          };
          
          setDistributionData([
            { name: 'Present', value: statusCount.present },
            { name: 'Absent', value: statusCount.absent },
            { name: 'Half Day', value: statusCount.half_day },
            { name: 'Late', value: statusCount.late }
          ]);
          
        } else {
          console.error('API Error:', data.message || 'Failed to fetch attendance data');
          // Set empty data instead of mock data
          setSummaryData({
            totalEmployees: 0,
            presentToday: 0,
            absentToday: 0,
            onBreak: 0,
            totalHoursToday: 0
          });
          setDepartmentData([]);
          setDistributionData([]);
          setEmployees([]);
        }
        
      } catch (error) {
        console.error('Error loading attendance data:', error);
        
        // Set empty data instead of mock data to show real API issues
        setSummaryData({
          totalEmployees: 0,
          presentToday: 0,
          absentToday: 0,
          onBreak: 0,
          totalHoursToday: 0
        });
        setDepartmentData([]);
        setDistributionData([]);
        setEmployees([]);
      } finally {
        setLoading(false);
      }
    };
    
    loadAttendanceData();
  }, []);

  const handleViewDetails = (employee) => {
    console.log('Viewing details for:', employee);
    // Implement employee detail view
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="text-center">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            Attendance Overview
          </h1>
          <p className="text-lg text-gray-600">
            Monitor and manage employee attendance across all departments
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent"></div>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <SummaryCards summaryData={summaryData} />

            {/* Charts Row */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              <DepartmentAttendanceChart departmentData={departmentData} />
              <AttendanceDistribution distributionData={distributionData} />
            </div>

            {/* Employee Table */}
            <EmployeeAttendanceTable 
              employees={employees} 
              onViewDetails={handleViewDetails}
            />
          </>
        )}
      </div>
    </div>
  );
}