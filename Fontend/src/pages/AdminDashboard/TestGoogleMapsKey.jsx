import React, { useState, useEffect } from 'react';
import { testGoogleMapsApiKey, getGoogleMapsApiKey } from '../../utils/googleMapsUtils';

const TestGoogleMapsKey = () => {
  const [apiKeyStatus, setApiKeyStatus] = useState('unknown');
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    const testApiKey = async () => {
      setApiKeyStatus('testing');
      try {
        const apiKey = getGoogleMapsApiKey();
        const isValid = await testGoogleMapsApiKey(apiKey);
        setApiKeyStatus(isValid ? 'valid' : 'invalid');
        setTestResult({
          apiKey: apiKey.substring(0, 10) + '...' + apiKey.substring(apiKey.length - 5),
          isValid: isValid
        });
      } catch (error) {
        setApiKeyStatus('error');
        setTestResult({
          error: error.message
        });
      }
    };

    testApiKey();
  }, []);

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Google Maps API Key Test</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">API Key Status</h2>
        
        {apiKeyStatus === 'unknown' && (
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-500 mr-3"></div>
            <span>Checking API key...</span>
          </div>
        )}
        
        {apiKeyStatus === 'testing' && (
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mr-3"></div>
            <span>Testing API key connectivity...</span>
          </div>
        )}
        
        {apiKeyStatus === 'valid' && (
          <div className="flex items-center text-green-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>API key is valid and working!</span>
          </div>
        )}
        
        {apiKeyStatus === 'invalid' && (
          <div className="flex items-center text-red-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>API key is invalid or not working</span>
          </div>
        )}
        
        {apiKeyStatus === 'error' && (
          <div className="flex items-center text-red-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>Error testing API key</span>
          </div>
        )}
      </div>
      
      {testResult && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Test Results</h2>
          
          {testResult.isValid !== undefined && (
            <div className="space-y-2">
              <p><strong>API Key:</strong> {testResult.apiKey}</p>
              <p><strong>Status:</strong> {testResult.isValid ? 'Valid' : 'Invalid'}</p>
            </div>
          )}
          
          {testResult.error && (
            <div className="space-y-2">
              <p><strong>Error:</strong> {testResult.error}</p>
            </div>
          )}
        </div>
      )}
      
      <div className="mt-6 text-sm text-gray-600">
        <p><strong>Note:</strong> If the API key is invalid, please check:</p>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          <li>That the API key is correctly set in your environment variables</li>
          <li>That the API key has the necessary Google Maps permissions enabled</li>
          <li>That your internet connection is working properly</li>
        </ul>
      </div>
    </div>
  );
};

export default TestGoogleMapsKey;