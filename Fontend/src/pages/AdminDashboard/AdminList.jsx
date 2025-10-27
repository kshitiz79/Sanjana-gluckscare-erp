import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchUsersByRole } from '../../api/userApi';
import { getRoleColors } from '../../utils/roleColors';
import { 
  FiUsers, 
  FiMail, 
  FiPhone, 
  FiSearch,
  FiRefreshCw,
  FiAlertCircle,
  FiUser,
  FiLock
} from 'react-icons/fi';
import { BsFillBuildingFill } from 'react-icons/bs';

const AdminList = () => {
  const [admins, setAdmins] = useState([]);
  const [filteredAdmins, setFilteredAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const roleColors = getRoleColors('Admin');

  useEffect(() => {
    fetchAdmins();
  }, []);

  useEffect(() => {
    // Filter admins based on search term
    const filtered = admins.filter(admin =>
      admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      admin.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (admin.headOffice && admin.headOffice.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredAdmins(filtered);
  }, [admins, searchTerm]);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchUsersByRole('Admin');
      setAdmins(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch admins. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center mb-4">
          <div className={`${roleColors.bg} p-3 rounded-lg mr-4`}>
            <FiLock className={`w-8 h-8 ${roleColors.text}`} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Administrators</h1>
            <p className="text-gray-600">Manage and view all system administrators</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="flex items-center">
              <FiUsers className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{admins.length}</p>
                <p className="text-gray-600">Total Admins</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="flex items-center">
              <FiUser className="w-8 h-8 text-green-600 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {admins.filter(admin => admin.isActive).length}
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
                  {admins.filter(admin => !admin.isActive).length}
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
              placeholder="Search administrators..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg ${roleColors.focus} transition-all`}
            />
          </div>
          <button
            onClick={fetchAdmins}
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

      {/* Admins Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAdmins.map((admin, index) => (
          <motion.div
            key={admin._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border"
          >
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${roleColors.gradient} rounded-full flex items-center justify-center text-white font-bold text-lg`}>
                  {admin.name.charAt(0).toUpperCase()}
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{admin.name}</h3>
                  <p className={`text-sm ${roleColors.text} font-medium`}>Administrator</p>
                </div>
                <div className={`w-3 h-3 rounded-full ${admin.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center text-gray-600">
                  <FiMail className="w-4 h-4 mr-3" />
                  <span className="text-sm truncate">{admin.email}</span>
                </div>
                
                {admin.phoneNumber && (
                  <div className="flex items-center text-gray-600">
                    <FiPhone className="w-4 h-4 mr-3" />
                    <span className="text-sm">{admin.phoneNumber}</span>
                  </div>
                )}

                {admin.headOffice && (
                  <div className="flex items-center text-gray-600">
                    <BsFillBuildingFill className="w-4 h-4 mr-3" />
                    <span className="text-sm truncate">{admin.headOffice.name}</span>
                  </div>
                )}

                {admin.employeeCode && (
                  <div className="flex items-center text-gray-600">
                    <FiUser className="w-4 h-4 mr-3" />
                    <span className="text-sm">ID: {admin.employeeCode}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Joined: {new Date(admin.createdAt).toLocaleDateString()}</span>
                  <span className={`px-2 py-1 rounded-full ${admin.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {admin.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {filteredAdmins.length === 0 && !loading && (
        <div className="text-center py-12">
          <FiLock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Administrators Found</h3>
          <p className="text-gray-500">
            {searchTerm ? 'Try adjusting your search criteria.' : 'No administrators have been created yet.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default AdminList;