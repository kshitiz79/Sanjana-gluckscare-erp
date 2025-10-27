import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchUsersByRole } from '../../api/userApi';
import { getRoleColors } from '../../utils/roleColors';
import { 
  FiUsers, 
  FiMail, 
  FiPhone, 
  FiUser,
  FiSearch,
  FiRefreshCw,
  FiAlertCircle,
  FiMap,
  FiChevronDown,
  FiChevronUp
} from 'react-icons/fi';
import { BsFillBuildingFill } from 'react-icons/bs';

const ZonalManagerList = () => {
  const [zonalManagers, setZonalManagers] = useState([]);
  const [filteredZonalManagers, setFilteredZonalManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCards, setExpandedCards] = useState({});
  const roleColors = getRoleColors('Zonal Manager');

  useEffect(() => {
    fetchZonalManagers();
  }, []);

  useEffect(() => {
    // Filter zonal managers based on search term
    const filtered = zonalManagers.filter(zonalManager =>
      zonalManager.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      zonalManager.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (zonalManager.areaManagers && zonalManager.areaManagers.some(am => 
        am.name.toLowerCase().includes(searchTerm.toLowerCase())
      ))
    );
    setFilteredZonalManagers(filtered);
  }, [zonalManagers, searchTerm]);

  const fetchZonalManagers = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchUsersByRole('Zonal Manager');
      setZonalManagers(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch zonal managers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchZonalManagers();
  };

  const toggleCardExpansion = (managerId) => {
    setExpandedCards(prev => ({
      ...prev,
      [managerId]: !prev[managerId]
    }));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center mb-4">
          <div className={`${roleColors.bg} p-3 rounded-lg mr-4`}>
            <FiMap className={`w-8 h-8 ${roleColors.text}`} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Zonal Managers</h1>
            <p className="text-gray-600">Manage and view all zonal managers</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="flex items-center">
              <FiUsers className="w-8 h-8 text-pink-600 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{zonalManagers.length}</p>
                <p className="text-gray-600">Total Zonal Managers</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="flex items-center">
              <FiUser className="w-8 h-8 text-green-600 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {zonalManagers.filter(zm => zm.isActive).length}
                </p>
                <p className="text-gray-600">Active</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="flex items-center">
              <FiAlertCircle className="w-8 h-8 text-red-600 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {zonalManagers.filter(zm => !zm.isActive).length}
                </p>
                <p className="text-gray-600">Inactive</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search zonal managers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg ${roleColors.focus} transition-all`}
            />
          </div>
          <button
            onClick={fetchZonalManagers}
            className={`flex items-center px-4 py-2 ${roleColors.button} text-white rounded-lg transition-colors`}
          >
            <FiRefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {/* Zonal Manager Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredZonalManagers.map((zonalManager, index) => (
          <motion.div
            key={zonalManager._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border"
          >
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${roleColors.gradient} rounded-full flex items-center justify-center text-white font-bold text-lg`}>
                  {zonalManager.name.charAt(0).toUpperCase()}
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{zonalManager.name}</h3>
                  <p className={`text-sm ${roleColors.text} font-medium`}>Zonal Manager</p>
                </div>
                <div className={`w-3 h-3 rounded-full ${zonalManager.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center text-gray-600">
                  <FiMail className="w-4 h-4 mr-3" />
                  <span className="text-sm truncate">{zonalManager.email}</span>
                </div>

                {zonalManager.phoneNumber && (
                  <div className="flex items-center text-gray-600">
                    <FiPhone className="w-4 h-4 mr-3" />
                    <span className="text-sm">{zonalManager.phoneNumber}</span>
                  </div>
                )}

                {zonalManager.headOffice && (
                  <div className="flex items-center text-gray-600">
                    <BsFillBuildingFill className="w-4 h-4 mr-3" />
                    <span className="text-sm truncate">{zonalManager.headOffice.name}</span>
                  </div>
                )}

                {zonalManager.employeeCode && (
                  <div className="flex items-center text-gray-600">
                    <FiUser className="w-4 h-4 mr-3" />
                    <span className="text-sm">ID: {zonalManager.employeeCode}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Joined: {new Date(zonalManager.createdAt).toLocaleDateString()}</span>
                  <span className={`px-2 py-1 rounded-full ${zonalManager.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {zonalManager.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {filteredZonalManagers.length === 0 && !loading && (
        <div className="text-center py-12">
          <FiMap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Zonal Managers Found</h3>
          <p className="text-gray-500">
            {searchTerm ? 'Try adjusting your search criteria.' : 'No zonal managers have been created yet.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default ZonalManagerList;