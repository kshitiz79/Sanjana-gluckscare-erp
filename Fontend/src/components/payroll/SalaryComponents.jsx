// src/components/payroll/SalaryComponents.jsx
import React from 'react';
import { FiTrendingUp } from 'react-icons/fi';

const SalaryComponents = ({ settings, onSettingsChange, editingSettings }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center mb-6">
        <FiTrendingUp className="w-5 h-5 text-green-600 mr-2" />
        <h2 className="text-xl font-semibold text-gray-900">Salary Components (%)</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">HRA</label>
            <input
              type="checkbox"
              checked={settings.enableHRA || false}
              onChange={(e) => onSettingsChange('enableHRA', e.target.checked)}
              disabled={!editingSettings}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 disabled:opacity-50"
            />
          </div>
          <input
            type="number"
            value={settings.hra || 40}
            onChange={(e) => onSettingsChange('hra', e.target.value)}
            disabled={!editingSettings || !settings.enableHRA}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:bg-gray-50"
            min="0"
            max="100"
          />
          <p className="text-xs text-gray-500 mt-1">% of basic salary</p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">DA</label>
            <input
              type="checkbox"
              checked={settings.enableDA || false}
              onChange={(e) => onSettingsChange('enableDA', e.target.checked)}
              disabled={!editingSettings}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 disabled:opacity-50"
            />
          </div>
          <input
            type="number"
            value={settings.da || 12}
            onChange={(e) => onSettingsChange('da', e.target.value)}
            disabled={!editingSettings || !settings.enableDA}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:bg-gray-50"
            min="0"
            max="100"
          />
          <p className="text-xs text-gray-500 mt-1">% of basic salary</p>
        </div>
      </div>
    </div>
  );
};

export default SalaryComponents;