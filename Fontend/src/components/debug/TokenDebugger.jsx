// Fontend/src/components/debug/TokenDebugger.jsx
import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import BASE_URL from '../../BaseUrl/baseUrl';

const TokenDebugger = () => {
  const { token, user, isAuthenticated } = useAuthStore();
  const [debugInfo, setDebugInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const testToken = async () => {
    if (!token) {
      setError('No token available');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Test token validation
      const response = await fetch(`${BASE_URL}/api/debug/test-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token })
      });

      const data = await response.json();
      
      if (response.ok) {
        setDebugInfo(data);
      } else {
        setError(data.message || 'Token test failed');
      }
    } catch (err) {
      setError(`Network error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testAuthMiddleware = async () => {
    if (!token) {
      setError('No token available');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Test auth middleware
      const response = await fetch(`${BASE_URL}/api/debug/test-auth`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      
      if (response.ok) {
        setDebugInfo(prev => ({
          ...prev,
          authMiddlewareTest: data
        }));
      } else {
        setError(data.message || 'Auth middleware test failed');
      }
    } catch (err) {
      setError(`Network error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testEnvironment = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${BASE_URL}/api/debug/test-env`);
      const data = await response.json();
      
      if (response.ok) {
        setDebugInfo(prev => ({
          ...prev,
          environment: data.environment
        }));
      } else {
        setError('Environment test failed');
      }
    } catch (err) {
      setError(`Network error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    testEnvironment();
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Token Debugger</h2>
      
      {/* Current State */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">Current Auth State</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p><strong>Authenticated:</strong> {isAuthenticated ? 'Yes' : 'No'}</p>
            <p><strong>Has Token:</strong> {token ? 'Yes' : 'No'}</p>
            <p><strong>Token Length:</strong> {token ? token.length : 0}</p>
            <p><strong>User ID:</strong> {user?.id || user?._id || 'N/A'}</p>
          </div>
          <div>
            <p><strong>User Role:</strong> {user?.role || 'N/A'}</p>
            <p><strong>User Name:</strong> {user?.name || 'N/A'}</p>
            <p><strong>LocalStorage Token:</strong> {localStorage.getItem('token') ? 'Present' : 'Missing'}</p>
          </div>
        </div>
      </div>

      {/* Test Buttons */}
      <div className="mb-6 flex flex-wrap gap-3">
        <button
          onClick={testToken}
          disabled={loading || !token}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          Test Token Validation
        </button>
        <button
          onClick={testAuthMiddleware}
          disabled={loading || !token}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400"
        >
          Test Auth Middleware
        </button>
        <button
          onClick={testEnvironment}
          disabled={loading}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400"
        >
          Test Environment
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg">
          Testing...
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Debug Results */}
      {debugInfo && (
        <div className="space-y-4">
          {debugInfo.environment && (
            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold mb-2">Environment Test</h4>
              <pre className="text-sm overflow-x-auto">
                {JSON.stringify(debugInfo.environment, null, 2)}
              </pre>
            </div>
          )}

          {debugInfo.decoded && (
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold mb-2">Token Validation Result</h4>
              <pre className="text-sm overflow-x-auto">
                {JSON.stringify(debugInfo, null, 2)}
              </pre>
            </div>
          )}

          {debugInfo.authMiddlewareTest && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold mb-2">Auth Middleware Test</h4>
              <pre className="text-sm overflow-x-auto">
                {JSON.stringify(debugInfo.authMiddlewareTest, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Raw Token Display */}
      {token && (
        <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
          <h4 className="font-semibold mb-2">Raw Token (First 50 chars)</h4>
          <p className="text-sm font-mono break-all">
            {token.substring(0, 50)}...
          </p>
        </div>
      )}
    </div>
  );
};

export default TokenDebugger;