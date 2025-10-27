import React from 'react';
import { useNavigate } from 'react-router-dom';
import {

  FiBriefcase,
  FiUsers,
  FiMapPin,
  FiHome,
  FiSettings,

} from 'react-icons/fi';
import { BsFillBuildingFill } from 'react-icons/bs';

const MasterDataIndex = () => {
  const navigate = useNavigate();

  const masterDataItems = [
    {
      title: 'Branches',
      description: 'Manage company branches and locations',
      icon: BsFillBuildingFill,
      path: '/admin-dashboard/master-data/branches',
      color: 'bg-blue-500'
    },
    {
      title: 'Departments',
      description: 'Manage organizational departments',
      icon: FiBriefcase,
      path: '/admin-dashboard/master-data/departments',
      color: 'bg-green-500'
    },
    {
      title: 'Employment Types',
      description: 'Manage employment types (Full-time, Part-time, etc.)',
      icon: FiUsers,
      path: '/admin-dashboard/master-data/employment-types',
      color: 'bg-purple-500'
    },
    {
      title: 'States',
      description: 'Manage states and regions',
      icon: FiMapPin,
      path: '/admin-dashboard/master-data/states',
      color: 'bg-orange-500'
    },
    {
      title: 'Head Offices',
      description: 'Manage head office locations',
      icon: FiHome,
      path: '/admin-dashboard/master-data/head-offices',
      color: 'bg-red-500'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <FiSettings className="mr-3 text-indigo-600" />
            Master Data Management
          </h1>
          <p className="mt-2 text-gray-600">
            Manage all master data for the system including branches, departments, and more
          </p>
        </div>

        {/* Grid of Master Data Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {masterDataItems.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <div
                key={index}
                onClick={() => navigate(item.path)}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 cursor-pointer border border-gray-200 hover:border-indigo-300"
              >
                <div className="p-6">
                  <div className="flex items-center mb-4">
                    <div className={`${item.color} p-3 rounded-lg text-white mr-4`}>
                      <IconComponent size={24} />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-gray-600 text-sm">
                    {item.description}
                  </p>
                  <div className="mt-4 flex justify-end">
                    <span className="text-indigo-600 text-sm font-medium hover:text-indigo-800">
                      Manage →
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Info Box */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start">
            <FiSettings className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">Master Data Information:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Master data is used throughout the system for user management</li>
                <li>Changes to master data will affect existing users and new registrations</li>
                <li>Deleted items are marked as inactive and won't appear in new selections</li>
                <li>Ensure data accuracy as it impacts reporting and user assignments</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MasterDataIndex;