// Test component to verify attendance functionality
import React, { useState } from 'react';

const AttendanceTest = () => {
  const [testData, setTestData] = useState({
    status: 'not_started',
    punchSessions: [],
    currentSession: -1,
    activeSession: null,
    totalWorkingMinutes: 0,
    totalBreakMinutes: 0,
    autoBreaks: []
  });

  const simulatePunchIn = () => {
    const now = new Date();
    const newSession = {
      punchIn: now,
      punchOut: null
    };
    
    setTestData(prev => ({
      ...prev,
      status: 'punched_in',
      punchSessions: [...prev.punchSessions, newSession],
      currentSession: prev.punchSessions.length,
      activeSession: newSession,
      firstPunchIn: prev.punchSessions.length === 0 ? now : prev.firstPunchIn
    }));
  };

  const simulatePunchOut = () => {
    const now = new Date();
    
    setTestData(prev => {
      const updatedSessions = [...prev.punchSessions];
      if (prev.currentSession >= 0) {
        updatedSessions[prev.currentSession].punchOut = now;
        
        // Calculate working time for this session
        const sessionStart = new Date(updatedSessions[prev.currentSession].punchIn);
        const sessionMinutes = (now - sessionStart) / (1000 * 60);
        
        return {
          ...prev,
          status: 'punched_out',
          punchSessions: updatedSessions,
          currentSession: -1,
          activeSession: null,
          lastPunchOut: now,
          totalWorkingMinutes: prev.totalWorkingMinutes + sessionMinutes
        };
      }
      return prev;
    });
  };

  const resetTest = () => {
    setTestData({
      status: 'not_started',
      punchSessions: [],
      currentSession: -1,
      activeSession: null,
      totalWorkingMinutes: 0,
      totalBreakMinutes: 0,
      autoBreaks: []
    });
  };

  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-md mx-auto">
      <h3 className="text-lg font-bold mb-4">Attendance System Test</h3>
      
      <div className="mb-4">
        <div className="text-sm text-gray-600">Status: <span className="font-medium">{testData.status}</span></div>
        <div className="text-sm text-gray-600">Sessions: <span className="font-medium">{testData.punchSessions.length}</span></div>
        <div className="text-sm text-gray-600">Working Time: <span className="font-medium">{formatTime(testData.totalWorkingMinutes)}</span></div>
        <div className="text-sm text-gray-600">Current Session: <span className="font-medium">{testData.currentSession >= 0 ? testData.currentSession + 1 : 'None'}</span></div>
      </div>

      <div className="space-y-2">
        <button
          onClick={testData.status === 'punched_in' ? simulatePunchOut : simulatePunchIn}
          className={`w-full px-4 py-2 rounded font-medium ${
            testData.status === 'punched_in' 
              ? 'bg-red-500 text-white hover:bg-red-600' 
              : 'bg-green-500 text-white hover:bg-green-600'
          }`}
        >
          {testData.status === 'punched_in' ? 'Punch Out' : 
           (testData.punchSessions.length > 0 ? 'Punch In Again' : 'Punch In')}
        </button>
        
        <button
          onClick={resetTest}
          className="w-full px-4 py-2 rounded font-medium bg-gray-500 text-white hover:bg-gray-600"
        >
          Reset Test
        </button>
      </div>

      {testData.punchSessions.length > 0 && (
        <div className="mt-4">
          <h4 className="font-medium mb-2">Sessions:</h4>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {testData.punchSessions.map((session, index) => (
              <div key={index} className={`text-xs p-2 rounded ${
                index === testData.currentSession ? 'bg-green-100' : 'bg-gray-100'
              }`}>
                <div>Session {index + 1}</div>
                <div>In: {new Date(session.punchIn).toLocaleTimeString()}</div>
                <div>Out: {session.punchOut ? new Date(session.punchOut).toLocaleTimeString() : 'Active'}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceTest;