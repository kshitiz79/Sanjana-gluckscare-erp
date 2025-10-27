import React from 'react';
import { FiCalendar, FiHome, FiUser, FiPhone, FiBriefcase } from 'react-icons/fi';

const EmploymentInfoForm = ({ formData, errors, handleChange }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Salary Type */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Salary Type <span className="text-gray-500 text-xs">(Optional)</span>
        </label>
        <div className="flex space-x-4">
          <label className="inline-flex items-center">
            <input
              type="radio"
              name="salaryType"
              value="Monthly"
              checked={formData.salaryType === 'Monthly'}
              onChange={handleChange}
              className="form-radio h-5 w-5 text-indigo-600"
            />
            <span className="ml-2 text-gray-700">Monthly</span>
          </label>
          <label className="inline-flex items-center">
            <input
              type="radio"
              name="salaryType"
              value="Yearly"
              checked={formData.salaryType === 'Yearly'}
              onChange={handleChange}
              className="form-radio h-5 w-5 text-indigo-600"
            />
            <span className="ml-2 text-gray-700">Yearly</span>
          </label>
        </div>
      </div>

      {/* Salary Amount */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Salary Amount <span className="text-gray-500 text-xs">(Optional)</span>
        </label>
        <input
          name="salaryAmount"
          type="number"
          value={formData.salaryAmount}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.salaryAmount ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          placeholder="Enter salary amount"
        />
        {errors.salaryAmount && <p className="mt-1 text-sm text-red-600">{errors.salaryAmount}</p>}
      </div>

      {/* Address */}
      <div className="md:col-span-2">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiHome className="inline mr-2" />
          Address <span className="text-gray-500 text-xs">(Optional)</span>
        </label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.address ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          placeholder="Enter full address (optional)"
          rows={3}
        />
        {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
      </div>

      {/* Date of Birth */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiCalendar className="inline mr-2" />
          Date of Birth <span className="text-gray-500 text-xs">(Optional)</span>
        </label>
        <input
          name="dateOfBirth"
          type="date"
          value={formData.dateOfBirth}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.dateOfBirth ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
        />
        {errors.dateOfBirth && <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth}</p>}
      </div>

      {/* Date of Joining */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiCalendar className="inline mr-2" />
          Date of Joining <span className="text-gray-500 text-xs">(Optional)</span>
        </label>
        <input
          name="dateOfJoining"
          type="date"
          value={formData.dateOfJoining}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.dateOfJoining ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
        />
        {errors.dateOfJoining && <p className="mt-1 text-sm text-red-600">{errors.dateOfJoining}</p>}
      </div>

      {/* Reference Name */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiUser className="inline mr-2" />
          Reference Name (Optional)
        </label>
        <input
          name="reference.name"
          type="text"
          value={formData.reference.name}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
          placeholder="Enter reference name"
        />
      </div>

      {/* Reference Contact */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiPhone className="inline mr-2" />
          Reference Contact (Optional)
        </label>
        <input
          name="reference.contactNumber"
          type="tel"
          value={formData.reference.contactNumber}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
          placeholder="Enter reference contact number"
        />
      </div>
    </div>
  );
};

export default EmploymentInfoForm;