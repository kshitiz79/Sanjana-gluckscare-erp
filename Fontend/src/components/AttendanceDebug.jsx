// src/components/AttendanceDebug.jsx
import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import BASE_URL from '../BaseUrl/baseUrl';

const AttendanceDebug = () => {
  const { user } = useContext(AuthContext);
  const [debugInfo, setDebugInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const testAttendanceAPI = async () => {
    if (!user?.id) {
      setDebugInfo({ error: 'No user ID available' });
      return;
    }

    setIsLoading(true);
    const results = {};

    try {
      // Test today's attendance
      console.log('Testing today\'s attendance API...');
      const todayResponse = await fetch(`${BASE_URL}/api/attendance/today/${user.id}`);
      const todayData = await todayResponse.json();
      results.todayAttendance = {
        status: todayResponse.status,
        success: todayData.success,
        data: todayData.data,
        error: todayData.message
      };

      // Test toggle punch
      console.log('Testing toggle punch API...');
      const punchResponse = await fetch(`${BASE_URL}/api/attendance/toggle-punch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId: user.id })
      });
      const punchData = await punchResponse.json();
      results.togglePunch = {
        status: punchResponse.status,
        success: punchData.success,
        action: punchData.action,
        data: punchData.data,
        error: punchData.message
      };

      // Test weekly data
      console.log('Testing weekly attendance API...');
      const weeklyResponse = await fetch(`${BASE_URL}/api/attendance/weekly/${user.id}`);
      const weeklyData = await weeklyResponse.json();
      results.weeklyAttendance = {
        status: weeklyResponse.status,
        success: weeklyData.success,
        dataLength: weeklyData.data?.length,
        error: weeklyData.message
      };

      setDebugInfo(results);
    } catch (error) {
      setDebugInfo({ error: error.message, results });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="p-4 bg-red-100 border border-red-300 rounded">
        <p className="text-red-700">No user logged in</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
      <h3 className="text-lg font-semibold mb-4">Attendance API Debug</h3>
      
      <div className="mb-4">
        <p><strong>User ID:</strong> {user.id}</p>
        <p><strong>User Name:</strong> {user.name}</p>
        <p><strong>Base URL:</strong> {BASE_URL}</p>
      </div>

      <button
        onClick={testAttendanceAPI}
        disabled={isLoading}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {isLoading ? 'Testing APIs...' : 'Test Attendance APIs'}
      </button>

      {debugInfo && (
        <div className="mt-6">
          <h4 className="font-semibold mb-2">API Test Results:</h4>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto max-h-96">
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default AttendanceDebug;