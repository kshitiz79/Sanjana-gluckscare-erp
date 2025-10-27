// src/pages/AdminDashboard/GoogleMapsTest.jsx
import React, { useState } from 'react';
import GoogleMapsDebug from '../../components/Maps/GoogleMapsDebug';
import PolylineTest from '../../components/Maps/PolylineTest';
import { FiMap, FiActivity, FiInfo } from 'react-icons/fi';

const GoogleMapsTest = () => {
  const [activeTab, setActiveTab] = useState('debug');

  const tabs = [
    { id: 'debug', label: 'Debug Info', icon: FiInfo },
    { id: 'polyline', label: 'Polyline Test', icon: FiActivity },
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center gap-3">
            <FiMap className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Google Maps Test Page</h1>
              <p className="text-gray-600">Debug and test Google Maps integration</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'debug' && (
              <div>
                <GoogleMapsDebug />
              </div>
            )}

            {activeTab === 'polyline' && (
              <div>
                <div className="mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">Polyline Drawing Test</h2>
                  <p className="text-gray-600">
                    This test draws a simple polyline with directional arrows to verify that coordinate-based 
                    polylines are working correctly. You should see a red line with arrows connecting several points.
                  </p>
                </div>
                <div className="border rounded-lg overflow-hidden">
                  <PolylineTest />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">How to Use This Test Page</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Debug Info Tab</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Check if Google Maps API is properly loaded</li>
                <li>• Verify API key configuration</li>
                <li>• Monitor for duplicate script loading</li>
                <li>• View any loading errors</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Polyline Test Tab</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Test coordinate-based polyline drawing</li>
                <li>• Verify directional arrows display</li>
                <li>• Check line visibility and styling</li>
                <li>• Ensure proper map rendering</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GoogleMapsTest;