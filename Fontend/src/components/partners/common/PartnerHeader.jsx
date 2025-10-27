import React from 'react';
import { motion } from 'framer-motion';

const PartnerHeader = ({ 
  title, 
  subtitle, 
  icon, 
  totalCount, 
  userHeadOffices, 
  showForm, 
  onToggleForm,
  gradientFrom,
  gradientTo 
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-8 mb-8 border border-gray-100">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className={`text-4xl font-bold bg-gradient-to-r from-${gradientFrom} to-${gradientTo} bg-clip-text text-transparent flex items-center gap-3`}>
            <span className="text-4xl">{icon}</span>
            {title}
          </h1>
          <p className="text-gray-600 mt-2 text-lg">
            {subtitle} for your {userHeadOffices.length > 1 ? 'head offices' : 'head office'}
          </p>
          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <div className={`w-2 h-2 bg-${gradientFrom.split('-')[0]}-500 rounded-full`}></div>
              <span>{totalCount} {title.split(' ')[0]}s in Your Network</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>{userHeadOffices.length > 1 ? `${userHeadOffices.length} Head Offices` : 'Head Office Specific'}</span>
            </div>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onToggleForm}
          className={`px-8 py-4 bg-gradient-to-r from-${gradientFrom} to-${gradientTo} text-white rounded-xl shadow-lg hover:shadow-sm transition-all duration-300 flex items-center gap-3 font-semibold`}
        >
          {showForm ? (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Close Form
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add New {title.split(' ')[0]}
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
};

export default PartnerHeader;