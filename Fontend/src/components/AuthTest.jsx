import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useAuthStore } from '../store/authStore';

const AuthTest = () => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const [storeState, setStoreState] = useState({});

  useEffect(() => {
    // Get auth store state
    const state = useAuthStore.getState();
    setStoreState(state);
  }, []);

  return (
    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <h2 className="text-lg font-bold text-blue-800 mb-2">Authentication Test</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h3 className="font-semibold text-blue-700">AuthContext State</h3>
          <pre className="text-xs bg-white p-2 rounded overflow-auto">
            {JSON.stringify({ user, isAuthenticated }, null, 2)}
          </pre>
        </div>
        
        <div>
          <h3 className="font-semibold text-blue-700">AuthStore State</h3>
          <pre className="text-xs bg-white p-2 rounded overflow-auto">
            {JSON.stringify(storeState, null, 2)}
          </pre>
        </div>
      </div>
      
      <div className="mt-4">
        <button 
          onClick={() => {
            console.log('AuthContext:', { user, isAuthenticated });
            console.log('AuthStore:', useAuthStore.getState());
          }}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 mr-2"
        >
          Log to Console
        </button>
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          Reload Page
        </button>
      </div>
    </div>
  );
};

export default AuthTest;