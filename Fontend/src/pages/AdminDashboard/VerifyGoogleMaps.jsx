import React, { useState, useEffect } from 'react';

const VerifyGoogleMaps = () => {
  const [apiKeyInfo, setApiKeyInfo] = useState({
    key: '',
    status: 'loading'
  });

  useEffect(() => {
    // This will run in the browser environment where Vite has loaded the env variables
    const checkApiKey = () => {
      try {
        const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
        
        setApiKeyInfo({
          key: apiKey ? `${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 5)}` : 'Not found',
          status: apiKey ? 'found' : 'missing'
        });
      } catch (error) {
        setApiKeyInfo({
          key: `Error: ${error.message}`,
          status: 'error'
        });
      }
    };

    checkApiKey();
  }, []);

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Google Maps API Key Verification</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">API Key Status</h2>
        
        {apiKeyInfo.status === 'loading' && (
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-500 mr-3"></div>
            <span>Loading API key information...</span>
          </div>
        )}
        
        {apiKeyInfo.status === 'found' && (
          <div className="space-y-4">
            <div className="flex items-center text-green-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>API key found!</span>
            </div>
            <div>
              <p className="text-gray-700"><strong>API Key:</strong> {apiKeyInfo.key}</p>
            </div>
          </div>
        )}
        
        {apiKeyInfo.status === 'missing' && (
          <div className="flex items-center text-yellow-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>API key not found in environment variables</span>
          </div>
        )}
        
        {apiKeyInfo.status === 'error' && (
          <div className="flex items-center text-red-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>Error accessing API key: {apiKeyInfo.key}</span>
          </div>
        )}
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Troubleshooting Steps</h2>
        <ul className="list-disc pl-5 space-y-2 text-gray-700">
          <li>Ensure the <code className="bg-gray-100 px-1 rounded">.env</code> file is in the root of your frontend project</li>
          <li>Verify that the file contains: <code className="bg-gray-100 px-1 rounded">VITE_GOOGLE_MAPS_API_KEY=your_api_key_here</code></li>
          <li>Restart your development server after making changes to the .env file</li>
          <li>Check that your API key has the necessary Google Maps permissions enabled</li>
          <li>Ensure you have an active internet connection</li>
        </ul>
      </div>
    </div>
  );
};

export default VerifyGoogleMaps;