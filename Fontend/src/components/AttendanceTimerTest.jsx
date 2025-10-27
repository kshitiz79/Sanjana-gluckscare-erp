// Test component for attendance timer fixes
import React, { useState, useEffect } from 'react';
import { FiPlay, FiPause, FiRotateCcw } from 'react-icons/fi';

const AttendanceTimerTest = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [totalWorkingMinutes, setTotalWorkingMinutes] = useState(0);
  const [currentSessionStart, setCurrentSessionStart] = useState(null);
  const [runningTime, setRunningTime] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [sessions, setSessions] = useState([]);

  // Timer logic - similar to the fixed attendance component
  useEffect(() => {
    let timer;
    
    if (isRunning && currentSessionStart) {
      const updateTimer = () => {
        const now = new Date();
        const currentSessionSeconds = Math.floor((now - currentSessionStart) / 1000);
        const currentSessionMinutes = Math.floor(currentSessionSeconds / 60);
        
        // Add previous working time to current session time
        const totalMinutes = totalWorkingMinutes + currentSessionMinutes;
        
        // Convert total working time to hours, minutes, seconds for display
        const totalSeconds = totalMinutes * 60 + (currentSessionSeconds % 60);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        
        setRunningTime({ hours, minutes, seconds });
      };
      
      updateTimer();
      timer = setInterval(updateTimer, 1000);
    } else {
      // When not running, show total working time as static display
      const hours = Math.floor(totalWorkingMinutes / 60);
      const minutes = Math.floor(totalWorkingMinutes % 60);
      
      setRunningTime({ hours, minutes, seconds: 0 });
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRunning, currentSessionStart, totalWorkingMinutes]);

  const handlePunchIn = () => {
    const now = new Date();
    setCurrentSessionStart(now);
    setIsRunning(true);
    // Punched in successfully
  };

  const handlePunchOut = () => {
    if (currentSessionStart) {
      const now = new Date();
      const sessionDuration = Math.floor((now - currentSessionStart) / (1000 * 60)); // in minutes
      
      // Add this session to total working time
      setTotalWorkingMinutes(prev => prev + sessionDuration);
      
      // Add session to history
      setSessions(prev => [...prev, {
        start: currentSessionStart,
        end: now,
        duration: sessionDuration
      }]);
      
      setCurrentSessionStart(null);
      setIsRunning(false);
      // Punched out successfully
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setTotalWorkingMinutes(0);
    setCurrentSessionStart(null);
    setRunningTime({ hours: 0, minutes: 0, seconds: 0 });
    setSessions([]);
  };

  const formatTime = (time) => {
    return `${String(time.hours).padStart(2, '0')}:${String(time.minutes).padStart(2, '0')}:${String(time.seconds).padStart(2, '0')}`;
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-md mx-auto">
      <h3 className="text-lg font-bold mb-4">Attendance Timer Test</h3>
      
      {/* Timer Display */}
      <div className="text-center mb-6">
        <div className={`text-3xl font-bold mb-2 ${isRunning ? 'text-green-600' : 'text-blue-600'}`}>
          {formatTime(runningTime)}
        </div>
        <div className="text-sm text-gray-600">
          {isRunning ? 'Total working time (live)' : 'Total working time today'}
        </div>
      </div>

      {/* Status Info */}
      <div className="mb-4 space-y-2">
        <div className="text-sm">
          <span className="text-gray-600">Status: </span>
          <span className={`font-medium ${isRunning ? 'text-green-600' : 'text-blue-600'}`}>
            {isRunning ? 'Currently Working' : 'On Break'}
          </span>
        </div>
        <div className="text-sm">
          <span className="text-gray-600">Sessions: </span>
          <span className="font-medium">{sessions.length}</span>
        </div>
        <div className="text-sm">
          <span className="text-gray-600">Total Minutes: </span>
          <span className="font-medium">{Math.floor(runningTime.hours * 60 + runningTime.minutes)}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        <button
          onClick={isRunning ? handlePunchOut : handlePunchIn}
          className={`w-full px-4 py-3 rounded-lg font-medium flex items-center justify-center ${
            isRunning 
              ? 'bg-red-500 text-white hover:bg-red-600' 
              : 'bg-green-500 text-white hover:bg-green-600'
          }`}
        >
          {isRunning ? (
            <>
              <FiPause className="w-4 h-4 mr-2" />
              Punch Out
            </>
          ) : (
            <>
              <FiPlay className="w-4 h-4 mr-2" />
              {sessions.length > 0 ? 'Punch In Again' : 'Punch In'}
            </>
          )}
        </button>
        
        <button
          onClick={handleReset}
          className="w-full px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 font-medium flex items-center justify-center"
        >
          <FiRotateCcw className="w-4 h-4 mr-2" />
          Reset Day
        </button>
      </div>

      {/* Session History */}
      {sessions.length > 0 && (
        <div className="mt-4">
          <h4 className="font-medium mb-2">Session History:</h4>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {sessions.map((session, index) => (
              <div key={index} className="text-xs bg-gray-100 p-2 rounded">
                <div>Session {index + 1}</div>
                <div>
                  {session.start.toLocaleTimeString()} - {session.end.toLocaleTimeString()}
                </div>
                <div>Duration: {session.duration} minutes</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceTimerTest;