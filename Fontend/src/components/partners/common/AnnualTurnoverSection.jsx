import React from 'react';

const AnnualTurnoverSection = ({ 
  formData, 
  onFormChange, 
  onAddTurnoverYear, 
  onRemoveTurnoverYear,
  gradientColor = 'blue',
  required = false 
}) => {
  return (
    <div>
      <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
        Annual Turnover {required && <span className="text-red-500">*</span>}
      </h4>
      <div className="space-y-4">
        {formData.annualTurnover?.map((turnover, index) => (
          <div key={index} className="flex gap-4 items-center">
            <div className="flex-1">
              <input
                type="number"
                name={`annualTurnover[${index}].year`}
                value={turnover.year || ''}
                onChange={onFormChange}
                placeholder="Year"
                className={`w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-${gradientColor}-500 focus:border-${gradientColor}-500 transition-all duration-200`}
                required={required && index < 2}
              />
            </div>
            <div className="flex-1">
              <input
                type="number"
                name={`annualTurnover[${index}].amount`}
                value={turnover.amount || ''}
                onChange={onFormChange}
                placeholder="Amount (₹)"
                className={`w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-${gradientColor}-500 focus:border-${gradientColor}-500 transition-all duration-200`}
                required={required && index < 2}
              />
            </div>
            {formData.annualTurnover.length > 1 && (
              <button
                type="button"
                onClick={() => onRemoveTurnoverYear(index)}
                className="px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all duration-200 font-medium"
              >
                Remove
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={onAddTurnoverYear}
          className={`mt-2 px-4 py-2 bg-${gradientColor}-50 text-${gradientColor}-600 rounded-xl hover:bg-${gradientColor}-100 transition-all duration-200 font-medium flex items-center gap-2`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Turnover Year
        </button>
        {required && (
          <p className="text-sm text-gray-500 mt-2">
            Last two years turnover data is mandatory for stockists
          </p>
        )}
      </div>
    </div>
  );
};

export default AnnualTurnoverSection;