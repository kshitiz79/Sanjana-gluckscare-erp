// src/components/payroll/DeductionsSettings.jsx
import React from 'react';
import { FiTrendingDown } from 'react-icons/fi';

const DeductionsSettings = ({ settings, onSettingsChange, editingSettings }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center mb-6">
        <FiTrendingDown className="w-5 h-5 text-red-600 mr-2" />
        <h2 className="text-xl font-semibold text-gray-900">Deductions</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">PF (%)</label>
            <input
              type="checkbox"
              checked={settings.enablePF || false}
              onChange={(e) => onSettingsChange('enablePF', e.target.checked)}
              disabled={!editingSettings}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 disabled:opacity-50"
            />
          </div>
          <input
            type="number"
            value={settings.pf || 12}
            onChange={(e) => onSettingsChange('pf', e.target.value)}
            disabled={!editingSettings || !settings.enablePF}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:bg-gray-50"
            min="0"
            max="100"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">ESI (%)</label>
            <input
              type="checkbox"
              checked={settings.enableESI || false}
              onChange={(e) => onSettingsChange('enableESI', e.target.checked)}
              disabled={!editingSettings}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 disabled:opacity-50"
            />
          </div>
          <input
            type="number"
            step="0.01"
            value={settings.esi || 0.75}
            onChange={(e) => onSettingsChange('esi', e.target.value)}
            disabled={!editingSettings || !settings.enableESI}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:bg-gray-50"
            min="0"
            max="10"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">Half Day Deduction (%)</label>
            <input
              type="checkbox"
              checked={settings.enableHalfDayDeduction || false}
              onChange={(e) => onSettingsChange('enableHalfDayDeduction', e.target.checked)}
              disabled={!editingSettings}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 disabled:opacity-50"
            />
          </div>
          <input
            type="number"
            value={settings.halfDayDeduction || 50}
            onChange={(e) => onSettingsChange('halfDayDeduction', e.target.value)}
            disabled={!editingSettings || !settings.enableHalfDayDeduction}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:bg-gray-50"
            min="0"
            max="100"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">Absent Deduction (%)</label>
            <input
              type="checkbox"
              checked={settings.enableAbsentDeduction || false}
              onChange={(e) => onSettingsChange('enableAbsentDeduction', e.target.checked)}
              disabled={!editingSettings}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 disabled:opacity-50"
            />
          </div>
          <input
            type="number"
            value={settings.absentDeduction || 100}
            onChange={(e) => onSettingsChange('absentDeduction', e.target.value)}
            disabled={!editingSettings || !settings.enableAbsentDeduction}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:bg-gray-50"
            min="0"
            max="100"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">Leave Deduction (%)</label>
            <input
              type="checkbox"
              checked={settings.enableLeaveDeduction || false}
              onChange={(e) => onSettingsChange('enableLeaveDeduction', e.target.checked)}
              disabled={!editingSettings}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 disabled:opacity-50"
            />
          </div>
          <input
            type="number"
            value={settings.leaveDeduction || 0}
            onChange={(e) => onSettingsChange('leaveDeduction', e.target.value)}
            disabled={!editingSettings || !settings.enableLeaveDeduction}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:bg-gray-50"
            min="0"
            max="100"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">Late Coming (₹/hour)</label>
            <input
              type="checkbox"
              checked={settings.enableLateComingDeduction || false}
              onChange={(e) => onSettingsChange('enableLateComingDeduction', e.target.checked)}
              disabled={!editingSettings}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 disabled:opacity-50"
            />
          </div>
          <input
            type="number"
            value={settings.lateComingDeduction || 10}
            onChange={(e) => onSettingsChange('lateComingDeduction', e.target.value)}
            disabled={!editingSettings || !settings.enableLateComingDeduction}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all disabled:bg-gray-50"
            min="0"
          />
        </div>
      </div>
    </div>
  );
};

export default DeductionsSettings;