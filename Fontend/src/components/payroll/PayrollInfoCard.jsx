// src/components/payroll/PayrollInfoCard.jsx
import React from 'react';
import { FiInfo } from 'react-icons/fi';

const PayrollInfoCard = () => {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
      <div className="flex items-start">
        <FiInfo className="w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
        <div>
          <h3 className="text-lg font-semibold text-blue-900 mb-2">Payroll Calculation Info</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Settings are applied per shift and can be customized individually</li>
            <li>• Percentage-based deductions are calculated on gross salary</li>
            <li>• Overtime is calculated beyond the defined full day hours</li>
            <li>• Half day is marked when hours worked is less than full day but more than half day threshold</li>
            <li>• All changes are saved automatically when you click "Save Settings"</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PayrollInfoCard;