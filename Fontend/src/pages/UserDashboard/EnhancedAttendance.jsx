// src/pages/UserDashboard/EnhancedAttendance.jsx
import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import io from 'socket.io-client';
import {
  FiClock,
  FiCalendar,
  FiTrendingUp,
  FiUser,
  FiBarChart2,
  FiActivity,
  FiCheckCircle,
  FiXCircle,
  FiPauseCircle,
  FiPlay,
  FiStop
} from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import BASE_URL from '../../BaseUrl/baseUrl';

// Enhanced Attendance Status Card Component
const EnhancedAttendanceCard = ({ attendanceData, onPunchAction, isLoading }) => {
  const [runningTime, setRunningTime] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [totalWorkingTime, setTotalWorkingTime] = useState(0);

  // Calculate running time since current punch in
  useEffect(() => {
    let timer;
    
    if (attendanceData?.status === 'punched_in' && attendanceData?.activeSession?.punchIn) {
      const updateTimer = () => {
        const punchInTime = new Date(attendanceData.activeSession.punchIn);
        const now = new Date();
        const diffInSeconds = Math.floor((now - punchInTime) / 1000);
        
        const hours = Math.floor(diffInSeconds / 3600);
        const minutes = Math.floor((diffInSeconds % 3600) / 60);
        const seconds = diffInSeconds % 60;
        
        setRunningTime({ hours, minutes, seconds });
        
        // Calculate total working time including current session
        const currentSessionMinutes = Math.floor(diffInSeconds / 60);
        setTotalWorkingTime((attendanceData?.totalWorkingMinutes || 0) + currentSessionMinutes);
      };
      
      updateTimer();
      timer = setInterval(updateTimer, 1000);
    } else {
      setRunningTime({ hours: 0, minutes: 0, seconds: 0 });
      setTotalWorkingTime(attendanceData?.totalWorkingMinutes || 0);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [attendanceData?.activeSession?.punchIn, attendanceData?.totalWorkingMinutes, attendanceData?.status]);

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'punched_in': return 'bg-green-500';
      case 'punched_out': return 'bg-blue-500';
      case 'present': return 'bg-green-600';
      case 'half_day': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'punched_in': return 'Currently Working';
      case 'punched_out': return 'On Break';
      case 'present': return 'Day Complete';
      case 'half_day': return 'Half Day';
      default: return 'Not Started';
    }
  };

  const isPunchedIn = attendanceData?.status === 'punched_in';
  const hasAnySession = attendanceData?.punchSessions?.length > 0;

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl lg:text-2xl font-bold text-gray-900 flex items-center">
          <div className="p-2 bg-blue-100 rounded-xl mr-3">
            <FiClock className="w-5 h-5 lg:w-6 lg:h-6 text-blue-600" />
          </div>
          Today's Attendance
        </h2>
        <div className={`px-3 py-1 rounded-full text-sm font-medium text-white ${getStatusColor(attendanceData?.status)}`}>
          {getStatusText(attendanceData?.status)}
        </div>
      </div>

      {/* Running Timer Display */}
      <div className="text-center mb-8">
        {isPunchedIn ? (
          <>
            <div className="text-4xl lg:text-5xl font-bold text-green-600 mb-2">
              {String(runningTime.hours).padStart(2, '0')}:
              {String(runningTime.minutes).padStart(2, '0')}:
              {String(runningTime.seconds).padStart(2, '0')}
            </div>
            <div className="text-lg text-gray-600">
              Current session time
            </div>
          </>
        ) : (
          <>
            <div className="text-4xl lg:text-5xl font-bold text-gray-400 mb-2">
              {hasAnySession ? formatDuration(totalWorkingTime) : '00:00:00'}
            </div>
            <div className="text-lg text-gray-600">
              {hasAnySession ? 'Total working time today' : new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
          </>
        )}
      </div>

      {/* Punch Sessions Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-green-50 rounded-xl p-4 text-center">
          <FiPlay className="w-8 h-8 text-green-600 mx-auto mb-2" />
          <div className="text-sm text-green-700 font-medium">Sessions Today</div>
          <div className="text-lg font-bold text-green-900">
            {attendanceData?.punchSessions?.length || 0}
          </div>
        </div>

        <div className="bg-blue-50 rounded-xl p-4 text-center">
          <FiActivity className="w-8 h-8 text-blue-600 mx-auto mb-2" />
          <div className="text-sm text-blue-700 font-medium">Working Time</div>
          <div className="text-lg font-bold text-blue-900">
            {formatDuration(totalWorkingTime)}
          </div>
        </div>

        <div className="bg-yellow-50 rounded-xl p-4 text-center">
          <FiPauseCircle className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
          <div className="text-sm text-yellow-700 font-medium">Break Time</div>
          <div className="text-lg font-bold text-yellow-900">
            {formatDuration(attendanceData?.totalBreakMinutes || 0)}
          </div>
        </div>

        <div className="bg-purple-50 rounded-xl p-4 text-center">
          <FiClock className="w-8 h-8 text-purple-600 mx-auto mb-2" />
          <div className="text-sm text-purple-700 font-medium">First In</div>
          <div className="text-lg font-bold text-purple-900">
            {attendanceData?.firstPunchIn ? new Date(attendanceData.firstPunchIn).toLocaleTimeString('en-US', { 
              hour12: true, 
              hour: '2-digit', 
              minute: '2-digit'
            }) : '--:--'}
          </div>
        </div>
      </div>

      {/* Punch Sessions Timeline */}
      {attendanceData?.punchSessions?.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Sessions</h3>
          <div className="space-y-3 max-h-40 overflow-y-auto">
            {attendanceData.punchSessions.map((session, index) => (
              <div key={index} className={`flex items-center justify-between p-3 rounded-lg ${
                index === attendanceData.currentSession ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
              }`}>
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full mr-3 ${
                    index === attendanceData.currentSession ? 'bg-green-500 animate-pulse' : 
                    session.punchOut ? 'bg-blue-500' : 'bg-yellow-500'
                  }`}></div>
                  <span className="font-medium text-gray-900">Session {index + 1}</span>
                </div>
                <div className="text-sm text-gray-600">
                  {new Date(session.punchIn).toLocaleTimeString('en-US', { 
                    hour12: true, 
                    hour: '2-digit', 
                    minute: '2-digit'
                  })}
                  {session.punchOut && (
                    <>
                      {' - '}
                      {new Date(session.punchOut).toLocaleTimeString('en-US', { 
                        hour12: true, 
                        hour: '2-digit', 
                        minute: '2-digit'
                      })}
                    </>
                  )}
                  {index === attendanceData.currentSession && (
                    <span className="ml-2 text-green-600 font-medium">(Active)</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Auto Breaks Display */}
      {attendanceData?.autoBreaks?.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Auto-Calculated Breaks</h3>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {attendanceData.autoBreaks.map((breakItem, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-yellow-50 rounded-lg">
                <div className="flex items-center">
                  <FiPauseCircle className="w-4 h-4 text-yellow-600 mr-2" />
                  <span className="text-sm text-gray-700">Break {index + 1}</span>
                </div>
                <div className="text-sm text-gray-600">
                  {formatDuration(breakItem.duration)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Button */}
      <div className="flex justify-center">
        <button
          onClick={() => onPunchAction('toggle')}
          disabled={isLoading}
          className={`px-8 py-4 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-sm transform hover:scale-105 ${
            isPunchedIn 
              ? 'bg-red-600 text-white hover:bg-red-700' 
              : 'bg-green-600 text-white hover:bg-green-700'
          }`}
        >
          {isLoading ? 'Processing...' : (
            <div className="flex items-center">
              {isPunchedIn ? (
                <>
                  <FiStop className="w-5 h-5 mr-2" />
                  Punch Out
                </>
              ) : (
                <>
                  <FiPlay className="w-5 h-5 mr-2" />
                  {hasAnySession ? 'Punch In Again' : 'Punch In'}
                </>
              )}
            </div>
          )}
        </button>
      </div>
    </div>
  );
};

// Weekly Hours Chart Component (reused from original)
const WeeklyHoursChart = ({ weeklyData }) => {
  const getBarColor = (hours) => {
    if (hours >= 8) return '#10B981'; // Green - Full day
    if (hours >= 4) return '#F59E0B'; // Yellow - Half day
    if (hours > 0) return '#EF4444'; // Red - Partial/Absent
    return '#E5E7EB'; // Gray - No data
  };

  const chartData = weeklyData.map(day => ({
    ...day,
    fill: getBarColor(day.hours)
  }));

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 lg:p-8">
      <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-6 flex items-center">
        <div className="p-2 bg-purple-100 rounded-xl mr-3">
          <FiBarChart2 className="w-5 h-5 lg:w-6 lg:h-6 text-purple-600" />
        </div>
        Weekly Working Hours
      </h2>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="day" 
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
              formatter={(value) => [`${value} hours`, 'Working Hours']}
            />
            <Bar 
              dataKey="hours" 
              radius={[4, 4, 0, 0]}
              maxBarSize={60}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-6 mt-6">
        <div className="flex items-center">
          <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
          <span className="text-sm text-gray-600">Full Day (8h+)</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-yellow-500 rounded mr-2"></div>
          <span className="text-sm text-gray-600">Half Day (4-7h)</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
          <span className="text-sm text-gray-600">Partial (&lt;4h)</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-gray-300 rounded mr-2"></div>
          <span className="text-sm text-gray-600">Absent</span>
        </div>
      </div>
    </div>
  );
};

// Calendar Heatmap Component (reused from original)
const CalendarHeatmap = ({ monthlyData, currentMonth }) => {
  const getDayColor = (hours) => {
    if (hours >= 8) return 'bg-green-500';
    if (hours >= 4) return 'bg-yellow-500';
    if (hours > 0) return 'bg-red-500';
    return 'bg-gray-200';
  };

  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, () => null);

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 lg:p-8">
      <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-6 flex items-center">
        <div className="p-2 bg-indigo-100 rounded-xl mr-3">
          <FiCalendar className="w-5 h-5 lg:w-6 lg:h-6 text-indigo-600" />
        </div>
        {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} Attendance
      </h2>

      {/* Days of Week Header */}
      <div className="grid grid-cols-7 gap-2 mb-4">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-center text-sm font-medium text-gray-600 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {emptyDays.map((_, index) => (
          <div key={`empty-${index}`} className="aspect-square"></div>
        ))}
        {days.map(day => {
          const dayData = monthlyData.find(d => d.day === day);
          const hours = dayData?.hours || 0;
          const isToday = new Date().getDate() === day && 
                         new Date().getMonth() === month && 
                         new Date().getFullYear() === year;

          return (
            <div
              key={day}
              className={`aspect-square rounded-lg flex items-center justify-center text-sm font-medium cursor-pointer transition-all hover:scale-110 ${getDayColor(hours)} ${
                isToday ? 'ring-2 ring-blue-500 ring-offset-2' : ''
              }`}
              title={`${day}: ${hours > 0 ? `${hours} hours` : 'No attendance'}`}
            >
              <span className={hours > 0 ? 'text-white' : 'text-gray-600'}>
                {day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Main Enhanced Attendance Component
export default function EnhancedAttendance() {
  const { user } = useContext(AuthContext);
  const [attendanceData, setAttendanceData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [weeklyData, setWeeklyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [attendanceStats, setAttendanceStats] = useState(null);
  const [currentMonth] = useState(new Date());
  const [lastRefresh, setLastRefresh] = useState(Date.now());
  const [socket, setSocket] = useState(null);

  // Initialize Socket.IO connection
  useEffect(() => {
    if (user?.id) {
      const newSocket = io(BASE_URL, {
        transports: ['websocket', 'polling']
      });
      
      // Join user-specific room
      newSocket.emit('join-user-room', user.id);
      
      // Listen for attendance updates
      newSocket.on('attendance-update', (data) => {
        console.log('Real-time attendance update:', data);
        setAttendanceData(data.data);
        setLastRefresh(Date.now()); // Trigger data refresh
      });
      
      setSocket(newSocket);
      
      return () => {
        if (newSocket) {
          newSocket.disconnect();
        }
        setSocket(null);
      };
    }
  }, [user?.id]);

  // Load attendance data from API
  const loadAttendanceData = async () => {
    if (!user?.id) return;
    
    try {
      // Load today's attendance
      const todayResponse = await fetch(`${BASE_URL}/api/attendance/today/${user.id}`);
      const todayData = await todayResponse.json();
      
      if (todayData.success) {
        setAttendanceData(todayData.data);
      } else {
        setAttendanceData(null);
      }
      
      // Load weekly data
      const weeklyResponse = await fetch(`${BASE_URL}/api/attendance/weekly/${user.id}`);
      const weeklyDataResponse = await weeklyResponse.json();
      
      if (weeklyDataResponse.success) {
        setWeeklyData(weeklyDataResponse.data);
      }
      
      // Load monthly data
      const monthlyResponse = await fetch(`${BASE_URL}/api/attendance/monthly/${user.id}`);
      const monthlyDataResponse = await monthlyResponse.json();
      
      if (monthlyDataResponse.success) {
        setMonthlyData(monthlyDataResponse.data);
      }
      
      // Load attendance statistics
      const statsResponse = await fetch(`${BASE_URL}/api/attendance/stats/${user.id}`);
      const statsData = await statsResponse.json();
      
      if (statsData.success) {
        setAttendanceStats(statsData.data);
      }
      
    } catch (error) {
      console.error('Error loading attendance data:', error);
    }
  };

  useEffect(() => {
    loadAttendanceData();
  }, [user, lastRefresh]);

  // Auto-refresh every 30 seconds when user is punched in
  useEffect(() => {
    let interval;
    
    if (attendanceData?.status === 'punched_in') {
      interval = setInterval(() => {
        setLastRefresh(Date.now());
      }, 30000); // Refresh every 30 seconds
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [attendanceData?.status]);

  const handlePunchAction = async (action) => {
    if (!user?.id) return;
    
    setIsLoading(true);
    try {
      const endpoint = `${BASE_URL}/api/attendance/toggle-punch`;
      const body = { userId: user.id };
      
      // Add timeout to prevent freezing
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body),
        signal: controller.signal
      }).finally(() => {
        clearTimeout(timeoutId);
      });
      
      const result = await response.json();
      
      if (result.success) {
        console.log(`${result.action} recorded successfully`);
        // The socket.io connection will handle real-time updates
        // But also refresh data as backup
        setLastRefresh(Date.now());
      } else {
        console.error('Action failed:', result.message);
        alert(result.message || 'Action failed');
      }
      
    } catch (error) {
      console.error('Error recording attendance:', error);
      alert('Failed to record attendance. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="text-center">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            Enhanced Attendance System
          </h1>
          <p className="text-lg text-gray-600">
            Multiple punch sessions with automatic break calculation
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Enhanced Attendance Card */}
          <div className="xl:col-span-2">
            <EnhancedAttendanceCard
              attendanceData={attendanceData}
              onPunchAction={handlePunchAction}
              isLoading={isLoading}
            />
          </div>

          {/* Weekly Hours Chart */}
          <WeeklyHoursChart weeklyData={weeklyData} />

          {/* Calendar Heatmap */}
          <CalendarHeatmap 
            monthlyData={monthlyData} 
            currentMonth={currentMonth}
          />
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <FiTrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{attendanceStats?.presentDays || 0}</div>
            <div className="text-sm text-gray-600">Days Worked</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <FiClock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{attendanceStats?.totalWorkingMinutes ? Math.round(attendanceStats.totalWorkingMinutes / 60) : 0}h</div>
            <div className="text-sm text-gray-600">Total Hours</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <FiCheckCircle className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{attendanceStats?.halfDays || 0}</div>
            <div className="text-sm text-gray-600">Half Days</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <FiXCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{attendanceStats?.absentDays || 0}</div>
            <div className="text-sm text-gray-600">Absences</div>
          </div>
        </div>
      </div>
    </div>
  );
}