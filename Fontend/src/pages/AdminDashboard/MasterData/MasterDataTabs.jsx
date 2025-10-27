import React, { useState, useEffect } from 'react';
import {
  FiHome,
  FiBriefcase,
  FiUsers,
  FiMapPin,
  FiSettings
} from 'react-icons/fi';
import { ImFileOpenoffice } from 'react-icons/im';

// Import all Master Data components - using lazy loading to prevent import errors
const Branches = React.lazy(() => import('./Branches'));
const Departments = React.lazy(() => import('./Departments'));
const EmploymentTypes = React.lazy(() => import('./EmploymentTypes'));
const HeadOffices = React.lazy(() => import('./HeadOffices'));
const States = React.lazy(() => import('./States'));
const DesignationManagement = React.lazy(() => import('../DesignationManagement'));

const MasterDataTabs = () => {
  const [activeTab, setActiveTab] = useState('branches');

  useEffect(() => {
    console.log('🔍 MasterDataTabs component mounted');
    console.log('🔍 Current URL:', window.location.href);
    console.log('🔍 Current pathname:', window.location.pathname);
  }, []);

  const tabs = [
    {
      id: 'branches',
      label: 'Branches',
      icon: FiHome,
      component: Branches,
      description: 'Manage company branches and locations',
      color: 'bg-blue-500'
    },
    {
      id: 'departments',
      label: 'Departments',
      icon: FiBriefcase,
      component: Departments,
      description: 'Manage organizational departments',
      color: 'bg-green-500'
    },
    {
      id: 'designations',
      label: 'Designations',
      icon: FiBriefcase,
      component: DesignationManagement,
      description: 'Manage employee designations and job titles',
      color: 'bg-indigo-500'
    },
    {
      id: 'employment-types',
      label: 'Employment Types',
      icon: FiUsers,
      component: EmploymentTypes,
      description: 'Manage employment types (Full-time, Part-time, etc.)',
      color: 'bg-purple-500'
    },
    {
      id: 'head-offices',
      label: 'Head Offices',
      icon: ImFileOpenoffice,
      component: HeadOffices,
      description: 'Manage head office locations',
      color: 'bg-red-500'
    },
    {
      id: 'states',
      label: 'States',
      icon: FiMapPin,
      component: States,
      description: 'Manage states and regions',
      color: 'bg-orange-500'
    }
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component;
  const activeTabData = tabs.find(tab => tab.id === activeTab);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="flex items-center mb-6">
          <div className="bg-purple-100 p-3 rounded-lg mr-4">
            <FiSettings className="w-8 h-8 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Master Data Management</h1>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">Manage all core system data from one unified interface</p>
          </div>
        </div>

        {/* Tab Navigation - Responsive */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-1 overflow-x-auto">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`group relative min-w-0 flex-1 overflow-hidden py-3 px-4 text-center text-sm font-medium hover:text-gray-700 focus:z-10 whitespace-nowrap transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                      : 'text-gray-500 hover:text-gray-700 border-b-2 border-transparent hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-center">
                    <IconComponent className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Active Tab Indicator */}
      {activeTabData && (
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border-b border-gray-200 px-4 sm:px-6 py-3">
          <div className="flex items-center text-sm text-purple-800">
            <div className={`${activeTabData.color} p-2 rounded-md mr-3`}>
              <activeTabData.icon className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-semibold">{activeTabData.label}</span>
              <span className="mx-2 text-purple-600">•</span>
              <span className="text-purple-700">{activeTabData.description}</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content */}
      <div className="flex-1">
        <div 
          key={activeTab}
          className="animate-fadeIn"
        >
          {ActiveComponent && (
            <React.Suspense fallback={
              <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                <span className="ml-2 text-gray-600">Loading...</span>
              </div>
            }>
              <ActiveComponent />
            </React.Suspense>
          )}
        </div>
      </div>

      {/* Info Footer */}
      <div className="bg-purple-50 border-t border-purple-200 px-4 sm:px-6 py-3">
        <div className="flex flex-col sm:flex-row sm:items-center text-sm text-purple-800">
          <div className="flex items-center mb-2 sm:mb-0">
            <FiSettings className="w-4 h-4 mr-2" />
            <span className="font-medium">Master Data Management</span>
          </div>
          <span className="hidden sm:inline mx-2">•</span>
          <span className="text-purple-700">Changes to master data affect all users and system operations</span>
        </div>
      </div>
    </div>
  );
};

export default MasterDataTabs;