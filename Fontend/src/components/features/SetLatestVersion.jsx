import React, { useState, useEffect } from 'react';
import { FiSave, FiLoader, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';

import { setLatestAppVersion, getLatestAppVersion } from '../../api/masterApi';

const SetLatestVersion = () => {
  const [latestVersion, setLatestVersion] = useState({
    latestVersion: '',
    releaseNotes: '',
    forceUpdate: false,
    minimumRequiredVersion: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Fetch current latest version on component mount
  useEffect(() => {
    const fetchLatestVersion = async () => {
      try {
        setFetching(true);
        const response = await getLatestAppVersion();
        if (response && response.data) {
          setLatestVersion({
            latestVersion: response.data.latestVersion || '',
            releaseNotes: response.data.releaseNotes || '',
            forceUpdate: response.data.forceUpdate || false,
            minimumRequiredVersion: response.data.minimumRequiredVersion || ''
          });
        }
      } catch (err) {
        console.error('Error fetching latest version:', err);
        // It's normal not to have a version config yet, so we don't show an error
        if (err.message !== 'No version configuration found') {
          setError('Failed to fetch current version settings');
        }
      } finally {
        setFetching(false);
      }
    };

    fetchLatestVersion();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLatestVersion(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);
    
    try {
      // Validate version format
      const versionRegex = /^\d+\.\d+\.\d+$/;
      if (!versionRegex.test(latestVersion.latestVersion)) {
        throw new Error('Version format must be X.Y.Z (e.g., 1.2.3)');
      }
      
      if (latestVersion.minimumRequiredVersion && !versionRegex.test(latestVersion.minimumRequiredVersion)) {
        throw new Error('Minimum required version format must be X.Y.Z (e.g., 1.2.3)');
      }
      
      const response = await setLatestAppVersion(latestVersion);
      toast.success('Latest version updated successfully');
      setSuccess(true);
      
      // Update the form with the new data
      if (response && response.data) {
        setLatestVersion({
          latestVersion: response.data.latestVersion,
          releaseNotes: response.data.releaseNotes || '',
          forceUpdate: response.data.forceUpdate || false,
          minimumRequiredVersion: response.data.minimumRequiredVersion || ''
        });
      }
    } catch (err) {
      console.error('Error setting latest version:', err);
      setError(err.message || 'Failed to update latest version');
      toast.error(err.message || 'Failed to update latest version');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="flex justify-center items-center h-32">
          <FiLoader className="w-6 h-6 text-blue-600 animate-spin" />
          <span className="ml-2 text-gray-600">Loading current version settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
      <h2 className="text-xl font-bold text-gray-900 mb-6">App Version Configuration</h2>
      
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <FiAlertCircle className="w-5 h-5 text-red-500 mr-2" />
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      )}
      
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center">
            <FiCheckCircle className="w-5 h-5 text-green-500 mr-2" />
            <span className="text-green-700">Latest version updated successfully!</span>
          </div>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="latestVersion" className="block text-sm font-medium text-gray-700 mb-1">
            Latest App Version *
          </label>
          <input
            type="text"
            id="latestVersion"
            name="latestVersion"
            value={latestVersion.latestVersion}
            onChange={handleChange}
            placeholder="e.g., 1.2.3"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
          <p className="mt-1 text-sm text-gray-500">The latest version of your app in X.Y.Z format</p>
        </div>
        
        <div>
          <label htmlFor="releaseNotes" className="block text-sm font-medium text-gray-700 mb-1">
            Release Notes
          </label>
          <textarea
            id="releaseNotes"
            name="releaseNotes"
            value={latestVersion.releaseNotes}
            onChange={handleChange}
            rows={4}
            placeholder="Describe the changes in this version..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="minimumRequiredVersion" className="block text-sm font-medium text-gray-700 mb-1">
              Minimum Required Version
            </label>
            <input
              type="text"
              id="minimumRequiredVersion"
              name="minimumRequiredVersion"
              value={latestVersion.minimumRequiredVersion}
              onChange={handleChange}
              placeholder="e.g., 1.0.0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="mt-1 text-sm text-gray-500">Minimum version users must have to use the app</p>
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="forceUpdate"
              name="forceUpdate"
              checked={latestVersion.forceUpdate}
              onChange={handleChange}
              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="forceUpdate" className="ml-2 block text-sm text-gray-700">
              Force Update Required
            </label>
          </div>
        </div>
        
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <FiLoader className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <FiSave className="w-4 h-4 mr-2" />
                Save Latest Version
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SetLatestVersion;