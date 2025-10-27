// src/components/payroll/WorkingHoursSettings.jsx
import React from 'react';
import { FiBarChart2 } from 'react-icons/fi';

const WorkingHoursSettings = ({ settings, onSettingsChange, editingSettings }) => {
  console.log('WorkingHoursSettings props:', { settings, editingSettings });
  
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <FiBarChart2 className="w-5 h-5 text-indigo-600 mr-2" />
          <h2 className="text-xl font-semibold text-gray-900">Working Hours & Attendance</h2>
        </div>
        <div className="text-sm text-gray-500">
          {editingSettings ? '✏️ Editing Mode' : '🔒 Read Only'}
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Day Hours
          </label>
          <input
            type="number"
            value={settings.fullDayHours || 8}
            onChange={(e) => onSettingsChange('fullDayHours', e.target.value)}
            disabled={!editingSettings}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:bg-gray-50"
            min="1"
            max="24"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Half Day Hours
          </label>
          <input
            type="number"
            value={settings.halfDayHours || 4}
            onChange={(e) => onSettingsChange('halfDayHours', e.target.value)}
            disabled={!editingSettings}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:bg-gray-50"
            min="1"
            max="12"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Working Days/Month
          </label>
          <input
            type="number"
            value={settings.workingDaysPerMonth || 26}
            onChange={(e) => onSettingsChange('workingDaysPerMonth', e.target.value)}
            disabled={!editingSettings}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:bg-gray-50"
            min="20"
            max="31"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Overtime Rate (multiplier)
          </label>
          <input
            type="number"
            step="0.1"
            value={settings.overtimeRate || 1.5}
            onChange={(e) => onSettingsChange('overtimeRate', e.target.value)}
            disabled={!editingSettings}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:bg-gray-50"
            min="1"
            max="3"
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="enableOvertime"
            checked={settings.enableOvertime || false}
            onChange={(e) => onSettingsChange('enableOvertime', e.target.checked)}
            disabled={!editingSettings}
            className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 disabled:opacity-50"
          />
          <label htmlFor="enableOvertime" className="ml-2 text-sm font-medium text-gray-700">
            Enable Overtime Calculation
          </label>
        </div>
      </div>
    </div>
  );
};

export default WorkingHoursSettings;