// src/components/payroll/ShiftSelector.jsx
import React from 'react';
import { FiSettings, FiClock } from 'react-icons/fi';

const ShiftSelector = ({ shifts, selectedShift, onShiftChange }) => {
  if (!shifts || shifts.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center mb-4">
          <FiSettings className="w-5 h-5 text-indigo-600 mr-2" />
          <h2 className="text-xl font-semibold text-gray-900">Select Shift</h2>
        </div>
        <div className="text-center py-8">
          <p className="text-gray-500 text-lg">No shifts available</p>
          <p className="text-gray-400 text-sm mt-2">Please create shifts first to configure payroll settings</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center mb-6">
        <FiSettings className="w-5 h-5 text-indigo-600 mr-2" />
        <h2 className="text-xl font-semibold text-gray-900">Configure Payroll by Shift</h2>
      </div>
      
      <p className="text-gray-600 mb-6">
        Select a shift to configure its specific payroll settings. Different shifts can have different working hours, 
        salary components, and deduction rules.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {shifts.map(shift => {
          const isSelected = selectedShift === shift.id;
          return (
            <div
              key={String(shift.id)}
              onClick={() => onShiftChange(shift.id)}
              className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-50 shadow-md'
                  : 'border-gray-200 hover:border-indigo-300 hover:shadow-sm'
              }`}
            >
              <div className="flex items-start">
                <div className={`p-2 rounded-lg mr-3 ${
                  isSelected ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-600'
                }`}>
                  <FiClock className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className={`font-semibold ${
                    isSelected ? 'text-indigo-700' : 'text-gray-900'
                  }`}>
                    {shift.name}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {shift.startTime} - {shift.endTime}
                  </p>
                  <div className="flex items-center mt-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      shift.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {shift.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-4 text-sm text-gray-500 flex items-center">
        <FiSettings className="w-4 h-4 mr-1" />
        <span>Different shifts can have different payroll settings</span>
      </div>
    </div>
  );
};

export default ShiftSelector;