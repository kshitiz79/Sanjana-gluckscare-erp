import React from 'react';

const BusinessInfoSection = ({ 
  formData, 
  onFormChange, 
  fields, 
  gradientColor = 'blue' 
}) => {
  return (
    <div>
      <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
        Business Information
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields.map((field) => (
          <div key={field.name} className={field.fullWidth ? "md:col-span-2" : ""}>
            <label htmlFor={field.name} className="block text-sm font-semibold text-gray-700 mb-2">
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </label>
            {field.type === 'select' ? (
              <select
                id={field.name}
                name={field.name}
                value={formData[field.name] || ''}
                onChange={onFormChange}
                required={field.required}
                className={`w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-${gradientColor}-500 focus:border-${gradientColor}-500 transition-all duration-200`}
              >
                <option value="">{field.placeholder || `Select ${field.label}`}</option>
                {field.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : field.type === 'checkbox' ? (
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id={field.name}
                  name={field.name}
                  checked={formData[field.name] || false}
                  onChange={onFormChange}
                  className={`w-5 h-5 text-${gradientColor}-600 bg-gray-100 border-gray-300 rounded focus:ring-${gradientColor}-500 focus:ring-2`}
                />
                <label htmlFor={field.name} className="text-sm text-gray-700">
                  {field.label}
                </label>
              </div>
            ) : field.type === 'textarea' ? (
              <textarea
                id={field.name}
                name={field.name}
                value={formData[field.name] || ''}
                onChange={onFormChange}
                required={field.required}
                rows={field.rows || 3}
                className={`w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-${gradientColor}-500 focus:border-${gradientColor}-500 transition-all duration-200`}
                placeholder={field.placeholder}
              />
            ) : (
              <input
                type={field.type || 'text'}
                id={field.name}
                name={field.name}
                value={formData[field.name] || ''}
                onChange={onFormChange}
                required={field.required}
                min={field.min}
                max={field.max}
                className={`w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-${gradientColor}-500 focus:border-${gradientColor}-500 transition-all duration-200`}
                placeholder={field.placeholder}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BusinessInfoSection;