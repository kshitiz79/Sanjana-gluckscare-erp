// src/pages/UserDashboard/Attendance.jsx
import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import io from 'socket.io-client';
import {
  FiClock,
  FiCalendar,
  FiTrendingUp,
  FiBarChart2,
  FiActivity,
  FiCheckCircle,
  FiXCircle
} from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import BASE_URL from '../../BaseUrl/baseUrl';
import { getISTDate, formatISTDate, formatISTTime } from '../../utils/dateUtils';

// Attendance Status Card Component
const AttendanceCard = ({ attendanceData, onPunchAction, isLoading, isOnBreak, cooldownRemaining, user }) => {
  const [runningTime, setRunningTime] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [workingMinutes, setWorkingMinutes] = useState(0);

  // Timer for live updates when punched in
  useEffect(() => {
    let timer;

    const updateTimer = () => {
      if (!attendanceData) return;

      try {
        const isCurrentlyPunchedIn = attendanceData.currentSession >= 0;
        const activeSession = isCurrentlyPunchedIn ? 
          attendanceData.punchSessions?.[attendanceData.currentSession] : null;

        if (isCurrentlyPunchedIn && activeSession?.punchIn) {
          // Calculate live working time
          const sessionStart = new Date(activeSession.punchIn);
          const now = new Date();
          const currentSessionMs = Math.max(0, now - sessionStart);
          const currentSessionMinutes = currentSessionMs / (1000 * 60);
          
          const previousMinutes = attendanceData.totalWorkingMinutes || 0;
          const totalMinutes = previousMinutes + currentSessionMinutes;
          
          // Convert to display format
          const totalSeconds = Math.floor(totalMinutes * 60);
          const hours = Math.floor(totalSeconds / 3600);
          const minutes = Math.floor((totalSeconds % 3600) / 60);
          const seconds = totalSeconds % 60;

          setRunningTime({
            hours: Math.max(0, hours),
            minutes: Math.max(0, minutes), 
            seconds: Math.max(0, seconds)
          });
          setWorkingMinutes(totalMinutes);
        } else {
          // Static display when not punched in
          const totalMinutes = attendanceData.totalWorkingMinutes || 0;
          const hours = Math.floor(totalMinutes / 60);
          const minutes = Math.floor(totalMinutes % 60);

          setRunningTime({
            hours: Math.max(0, hours),
            minutes: Math.max(0, minutes),
            seconds: 0
          });
          setWorkingMinutes(totalMinutes);
        }

      } catch (error) {
        console.error('Timer error:', error);
        setRunningTime({ hours: 0, minutes: 0, seconds: 0 });
        setWorkingMinutes(0);
      }
    };

    // Update immediately
    updateTimer();

    // Start timer if punched in
    if (attendanceData?.currentSession >= 0) {
      timer = setInterval(updateTimer, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [attendanceData?.currentSession, attendanceData?.punchSessions?.[attendanceData?.currentSession]?.punchIn, attendanceData?.totalWorkingMinutes]);

  const formatDuration = (minutes) => {
    const totalMinutes = Math.max(0, Math.round(minutes * 100) / 100); // Ensure positive and round to 2 decimal places
    const hours = Math.floor(totalMinutes / 60);
    const mins = Math.round((totalMinutes % 60) * 100) / 100; // Round minutes to 2 decimal places

    // Format minutes to show up to 2 decimal places, removing trailing zeros
    const formattedMins = mins % 1 === 0 ? Math.floor(mins) : mins.toFixed(2).replace(/\.?0+$/, '');

    return `${hours}h ${formattedMins}m`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return 'bg-green-500';
      case 'punched_in': return 'bg-green-500';
      case 'punched_out': return 'bg-blue-500';
      case 'break': return 'bg-yellow-500';
      case 'on_break': return 'bg-yellow-500';
      case 'half_day': return 'bg-yellow-600';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'present': return 'Day Complete';
      case 'punched_in': return 'Currently Working';
      case 'punched_out': return 'On Break';
      case 'break': return 'On Break';
      case 'on_break': return 'On Break';
      case 'half_day': return 'Half Day';
      default: return 'Not Started';
    }
  };

  // Calculate real-time working time if user is currently punched in
  const calculateWorkingTime = () => {
    const baseWorkingMinutes = Math.floor(attendanceData?.totalWorkingMinutes || 0);

    // Enhanced system: check if currently punched in
    if (attendanceData?.status === 'punched_in') {
      return baseWorkingMinutes + Math.floor(workingMinutes);
    }
    // Legacy system: check punch in/out status
    if (attendanceData?.punchIn && !attendanceData?.punchOut && !isOnBreak()) {
      return baseWorkingMinutes + Math.floor(workingMinutes);
    }
    return baseWorkingMinutes;
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl lg:text-2xl font-bold text-gray-900 flex items-center">
          <div className="p-2 bg-blue-100 rounded-xl mr-3">
            <FiClock className="w-5 h-5 lg:w-6 lg:h-6 text-blue-600" />
          </div>
          Today's Attendance
        </h2>
        <div className={`px-3 py-1 rounded-full text-sm font-medium text-white ${getStatusColor(isOnBreak() ? 'on_break' : attendanceData?.status)}`}>
          {getStatusText(isOnBreak() ? 'on_break' : attendanceData?.status)}
        </div>
      </div>

      {/* Running Timer Display */}
      <div className="text-center mb-8">
        {attendanceData?.currentSession >= 0 ? (
          <>
            <div className="text-4xl lg:text-5xl font-bold text-green-600 mb-2">
              {String(runningTime.hours || 0).padStart(2, '0')}:
              {String(runningTime.minutes || 0).padStart(2, '0')}:
              {String(runningTime.seconds || 0).padStart(2, '0')}
            </div>
            <div className="text-lg text-gray-600">
              Working time today (Live)
            </div>
            <div className="text-sm text-green-600 mt-1">
              ● Currently punched in
            </div>
          </>
        ) : (attendanceData?.punchSessions?.length > 0 || attendanceData?.totalWorkingMinutes > 0) ? (
          <>
            <div className="text-4xl lg:text-5xl font-bold text-blue-600 mb-2">
              {String(runningTime.hours || 0).padStart(2, '0')}:
              {String(runningTime.minutes || 0).padStart(2, '0')}:00
            </div>
            <div className="text-lg text-gray-600">
              Total working time today
            </div>
            <div className="text-sm text-blue-600 mt-1">
              ● On break
            </div>
          </>
        ) : (
          <>
            <div className="text-4xl lg:text-5xl font-bold text-gray-400 mb-2">
              00:00:00
            </div>
            <div className="text-lg text-gray-600">
              {formatISTDate(getISTDate(), {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Ready to start your day
            </div>
          </>
        )}


      </div>

      {/* Punch Times */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-green-50 rounded-xl p-4 text-center">
          <FiCheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
          <div className="text-sm text-green-700 font-medium">First Punch In</div>
          <div className="text-lg font-bold text-green-900">
            {attendanceData?.firstPunchIn || attendanceData?.punchIn ?
              formatISTTime(new Date(attendanceData.firstPunchIn || attendanceData.punchIn)) : '--:--'}
          </div>
        </div>

        <div className="bg-blue-50 rounded-xl p-4 text-center">
          <FiActivity className="w-8 h-8 text-blue-600 mx-auto mb-2" />
          <div className="text-sm text-blue-700 font-medium">Working Time</div>
          <div className="text-lg font-bold text-blue-900">
            {formatDuration(calculateWorkingTime())}
          </div>
        </div>

        <div className="bg-red-50 rounded-xl p-4 text-center">
          <FiXCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
          <div className="text-sm text-red-700 font-medium">Last Punch Out</div>
          <div className="text-lg font-bold text-red-900">
            {attendanceData?.lastPunchOut || attendanceData?.punchOut ?
              formatISTTime(new Date(attendanceData.lastPunchOut || attendanceData.punchOut)) : '--:--'}
          </div>
        </div>
      </div>

      {/* Action Button - Enhanced with Multiple Sessions */}
      <div className="flex justify-center">
        <button
          onClick={() => onPunchAction()}
          disabled={isLoading || cooldownRemaining > 0}
          className={`px-8 py-4 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-sm transform hover:scale-105 ${attendanceData?.currentSession >= 0
            ? 'bg-red-600 text-white hover:bg-red-700'
            : 'bg-green-600 text-white hover:bg-green-700'
            }`}
        >
          {isLoading ? 'Processing...' :
            cooldownRemaining > 0 ? `Wait ${cooldownRemaining}s` : (
              attendanceData?.currentSession >= 0 ? 'Punch Out' :
                (attendanceData?.punchSessions?.length > 0 ? 'Punch In Again' : 'Punch In')
            )}
        </button>
      </div>

      {/* Sessions Info */}
      {attendanceData?.punchSessions?.length > 0 && (
        <div className="mt-6 p-4 bg-blue-50 rounded-xl">
          <div className="text-center">
            <div className="text-sm text-blue-700 font-medium mb-2">
              Sessions Today: {attendanceData.punchSessions.length}
            </div>
            {attendanceData.autoBreaks?.length > 0 && (
              <div className="text-sm text-blue-600">
                Auto Break Time: {formatDuration(attendanceData.totalBreakMinutes || 0)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Weekly Hours Chart Component
const WeeklyHoursChart = ({ weeklyData }) => {
  const getBarColor = (dayData) => {
    const hours = dayData.hours || 0;
    const hasShiftAssigned = dayData.hasShiftAssigned || false;

    if (hours >= 8) return '#10B981'; // Green - Full day
    if (hours >= 4) return '#F59E0B'; // Yellow - Half day
    if (hours > 0) return '#EF4444'; // Red - Partial
    if (hours === 0 && hasShiftAssigned) return '#EF4444'; // Red - Absent (had shift)
    return '#E5E7EB'; // Gray - No shift assigned
  };

  const chartData = weeklyData.map(day => ({
    ...day,
    fill: getBarColor(day)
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
      <div className="flex justify-center gap-4 mt-6 flex-wrap">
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
          <span className="text-sm text-gray-600">Partial/Absent</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 border border-gray-300 rounded mr-2 bg-transparent"></div>
          <span className="text-sm text-gray-600">No Shift</span>
        </div>
      </div>
    </div>
  );
};

// Calendar Heatmap Component
const CalendarHeatmap = ({ monthlyData, currentMonth }) => {
  const getDayColor = (dayData) => {
    const hours = dayData?.hours || 0;
    const hasShiftAssigned = dayData?.hasShiftAssigned || false;

    // If user punched in
    if (hours >= 8) return 'bg-green-500';
    if (hours >= 4) return 'bg-yellow-500';
    if (hours > 0) return 'bg-red-500';

    // If user didn't punch in but had shift assigned - show red (absent)
    if (hours === 0 && hasShiftAssigned) return 'bg-red-500';

    // If no shift assigned and no punch in - show nothing (transparent/blank)
    return 'bg-transparent';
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
        {formatISTDate(currentMonth, { 
          month: 'long', 
          year: 'numeric'
        })} Attendance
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
          const hasShiftAssigned = dayData?.hasShiftAssigned || false;
          // Check if this day is today in IST
          const istNow = getISTDate();
          const isToday = istNow.getDate() === day &&
            istNow.getMonth() === month &&
            istNow.getFullYear() === year;

          const dayColor = getDayColor(dayData);
          const isTransparent = dayColor === 'bg-transparent';

          return (
            <div
              key={day}
              className={`aspect-square rounded-lg flex items-center justify-center text-sm font-medium cursor-pointer transition-all hover:scale-110 ${dayColor} ${isToday ? 'ring-2 ring-blue-500 ring-offset-2' : ''
                } ${isTransparent ? 'border border-gray-200' : ''}`}
              title={`${day}: ${hours > 0 ? `${hours} hours` :
                hasShiftAssigned ? 'Absent (Shift assigned)' :
                  'No shift assigned'
                }`}
            >
              <span className={
                isTransparent ? 'text-gray-400' :
                  hours > 0 || hasShiftAssigned ? 'text-white' : 'text-gray-600'
              }>
                {day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Main Attendance Component
export default function Attendance() {
  const { user } = useContext(AuthContext);
  const [attendanceData, setAttendanceData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [weeklyData, setWeeklyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [attendanceStats, setAttendanceStats] = useState(null);
  const [currentMonth] = useState(() => getISTDate());
  const [lastRefresh, setLastRefresh] = useState(Date.now());
  const [_socket, setSocket] = useState(null);
  const [lastActionTime, setLastActionTime] = useState(0);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);

  // Initialize Socket.IO connection
  useEffect(() => {
    if (user?.id) {
      try {
        const newSocket = io(BASE_URL, {
          transports: ['websocket', 'polling'],
          timeout: 5000,
          reconnection: true,
          reconnectionAttempts: 3,
          reconnectionDelay: 1000
        });

        // Join user-specific room
        newSocket.emit('join-user-room', user.id);

        // Listen for attendance updates
        newSocket.on('attendance-update', (data) => {
          console.log('Real-time attendance update:', data);
          if (data?.data) {
            setAttendanceData(data.data);
            setLastRefresh(Date.now());
          }
        });

        // Handle connection errors
        newSocket.on('connect_error', (error) => {
          console.warn('Socket connection error:', error);
        });

        setSocket(newSocket);

        return () => {
          if (newSocket) {
            newSocket.disconnect();
          }
          setSocket(null);
        };
      } catch (error) {
        console.error('Socket initialization error:', error);
        setSocket(null);
      }
    }
  }, [user?.id]);

  // Check if user is currently on break (enhanced logic)
  const isOnBreak = () => {
    // User is on break if they have sessions but are not currently punched in
    return attendanceData?.currentSession < 0 && attendanceData?.punchSessions?.length > 0;
  };

  // Load attendance data from API
  const loadAttendanceData = async () => {
    if (!user?.id) {
      console.warn('No user ID available for loading attendance data');
      return;
    }

    try {
      console.log('Loading attendance data for user:', user.id);

      // Load today's attendance with timeout
      const todayController = new AbortController();
      const todayTimeout = setTimeout(() => todayController.abort(), 10000);

      try {
        const todayResponse = await fetch(`${BASE_URL}/api/attendance/today/${user.id}`, {
          signal: todayController.signal
        });
        clearTimeout(todayTimeout);

        if (todayResponse.ok) {
          const todayData = await todayResponse.json();
          if (todayData.success) {
            setAttendanceData(todayData.data);
            console.log('Today\'s attendance loaded:', todayData.data);
          } else {
            console.warn('Today\'s attendance API returned error:', todayData.message);
            setAttendanceData(null);
          }
        } else {
          console.error('Today\'s attendance API failed:', todayResponse.status);
          setAttendanceData(null);
        }
      } catch (todayError) {
        clearTimeout(todayTimeout);
        if (todayError.name === 'AbortError') {
          console.error('Today\'s attendance request timed out');
        } else {
          console.error('Error loading today\'s attendance:', todayError);
        }
        setAttendanceData(null);
      }

      // Load weekly data with error handling
      try {
        const weeklyResponse = await fetch(`${BASE_URL}/api/attendance/weekly/${user.id}`);
        if (weeklyResponse.ok) {
          const weeklyDataResponse = await weeklyResponse.json();
          if (weeklyDataResponse.success) {
            setWeeklyData(weeklyDataResponse.data);
          } else {
            throw new Error(weeklyDataResponse.message);
          }
        } else {
          throw new Error(`Weekly data API failed: ${weeklyResponse.status}`);
        }
      } catch (weeklyError) {
        console.error('Error loading weekly data:', weeklyError);
        // Use fallback data
        setWeeklyData([
          { day: 'Mon', hours: 0 },
          { day: 'Tue', hours: 0 },
          { day: 'Wed', hours: 0 },
          { day: 'Thu', hours: 0 },
          { day: 'Fri', hours: 0 },
          { day: 'Sat', hours: 0 },
          { day: 'Sun', hours: 0 }
        ]);
      }

      // Load monthly data with error handling
      try {
        const monthlyResponse = await fetch(`${BASE_URL}/api/attendance/monthly/${user.id}`);
        if (monthlyResponse.ok) {
          const monthlyDataResponse = await monthlyResponse.json();
          if (monthlyDataResponse.success) {
            setMonthlyData(monthlyDataResponse.data);
          } else {
            throw new Error(monthlyDataResponse.message);
          }
        } else {
          throw new Error(`Monthly data API failed: ${monthlyResponse.status}`);
        }
      } catch (monthlyError) {
        console.error('Error loading monthly data:', monthlyError);
        // Use fallback data
        const mockMonthlyData = Array.from({ length: 30 }, (_, i) => ({
          day: i + 1,
          hours: 0,
          hasShiftAssigned: false
        }));
        setMonthlyData(mockMonthlyData);
      }

      // Load attendance statistics with error handling
      try {
        const statsResponse = await fetch(`${BASE_URL}/api/attendance/stats/${user.id}`);
        if (statsResponse.ok) {
          const statsData = await statsResponse.json();
          if (statsData.success) {
            setAttendanceStats(statsData.data);
          } else {
            throw new Error(statsData.message);
          }
        } else {
          throw new Error(`Stats API failed: ${statsResponse.status}`);
        }
      } catch (statsError) {
        console.error('Error loading attendance stats:', statsError);
        // Use fallback stats
        setAttendanceStats({
          presentDays: 0,
          totalWorkingMinutes: 0,
          halfDays: 0,
          absentDays: 0
        });
      }

    } catch (error) {
      console.error('General error loading attendance data:', error);
    }
  };

  useEffect(() => {
    loadAttendanceData();
  }, [user, lastRefresh]);

  // Auto-refresh every 2 minutes when user is punched in (reduced frequency)
  useEffect(() => {
    let interval;

    if (attendanceData?.status === 'punched_in' || (attendanceData?.punchIn && !attendanceData?.punchOut)) {
      interval = setInterval(() => {
        setLastRefresh(Date.now());
      }, 120000); // Refresh every 2 minutes (less frequent to avoid performance issues)
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [attendanceData?.status, attendanceData?.punchIn, attendanceData?.punchOut]);

  // Cooldown timer
  useEffect(() => {
    let cooldownTimer;

    if (cooldownRemaining > 0) {
      cooldownTimer = setInterval(() => {
        setCooldownRemaining(prev => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (cooldownTimer) clearInterval(cooldownTimer);
    };
  }, [cooldownRemaining]);

  // Also refresh when component mounts
  useEffect(() => {
    setLastRefresh(Date.now());
  }, []);

  const handlePunchAction = async () => {
    if (!user?.id) {
      console.error('No user ID available for punch action');
      return;
    }

    // Check cooldown (prevent rapid clicking)
    const now = Date.now();
    const timeSinceLastAction = now - lastActionTime;
    const COOLDOWN_PERIOD = 3000; // 3 seconds cooldown

    if (timeSinceLastAction < COOLDOWN_PERIOD) {
      const remainingCooldown = Math.ceil((COOLDOWN_PERIOD - timeSinceLastAction) / 1000);
      setCooldownRemaining(remainingCooldown);
      console.log(`Cooldown active: ${remainingCooldown}s remaining`);
      return;
    }

    setIsLoading(true);
    setLastActionTime(now);
    setCooldownRemaining(3);

    try {
      console.log('Attempting punch action for user:', user.id);

      const endpoint = `${BASE_URL}/api/attendance/toggle-punch`;
      const body = { userId: user.id };

      // Set up request with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
        console.error('Punch request timed out');
      }, 8000); // 8 second timeout

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      if (result.success) {
        console.log(`${result.action} recorded successfully:`, result.data);

        // Update local state immediately for better UX
        if (result.data) {
          setAttendanceData(prevData => ({
            ...prevData,
            ...result.data,
            punchSessions: result.data.punchSessions || prevData?.punchSessions || []
          }));
        }

        // Trigger data refresh as backup
        setTimeout(() => {
          setLastRefresh(Date.now());
        }, 1000);

      } else {
        console.error('Punch action failed:', result.message);
        alert(result.message || 'Punch action failed. Please try again.');
      }

    } catch (error) {
      console.error('Error during punch action:', error);

      if (error.name === 'AbortError') {
        alert('Request timed out. Please check your internet connection and try again.');
      } else if (error.message.includes('Failed to fetch')) {
        alert('Network error. Please check your internet connection and try again.');
      } else {
        alert(`Failed to record attendance: ${error.message}`);
      }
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
            My Attendance
          </h1>
          <p className="text-lg text-gray-600">
            Track your daily attendance and working hours
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Attendance Card */}
          <div className="xl:col-span-2">
            <AttendanceCard
              attendanceData={attendanceData}
              onPunchAction={handlePunchAction}
              isLoading={isLoading}
              isOnBreak={isOnBreak}
              cooldownRemaining={cooldownRemaining}
              user={user}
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
            <div className="text-2xl font-bold text-gray-900">{attendanceStats?.totalWorkingMinutes ? Math.round((attendanceStats.totalWorkingMinutes / 60) * 100) / 100 : 0}h</div>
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