import React from 'react';
import { FiUser, FiPhone, FiHome } from 'react-icons/fi';

const EmergencyContactForm = ({ formData, errors, handleChange }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Contact Person Name */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiUser className="inline mr-2" />
          Contact Person Name <span className="text-gray-500 text-xs">(Optional)</span>
        </label>
        <input
          name="emergencyContact.contactPersonName"
          type="text"
          value={formData.emergencyContact.contactPersonName}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['emergencyContact.contactPersonName'] ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          placeholder="Enter contact person name"
        />
        {errors['emergencyContact.contactPersonName'] && <p className="mt-1 text-sm text-red-600">{errors['emergencyContact.contactPersonName']}</p>}
      </div>

      {/* Contact Number */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiPhone className="inline mr-2" />
          Contact Number <span className="text-gray-500 text-xs">(Optional)</span>
        </label>
        <input
          name="emergencyContact.contactNumber"
          type="tel"
          value={formData.emergencyContact.contactNumber}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['emergencyContact.contactNumber'] ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          placeholder="Enter contact number"
        />
        {errors['emergencyContact.contactNumber'] && <p className="mt-1 text-sm text-red-600">{errors['emergencyContact.contactNumber']}</p>}
      </div>

      {/* Relation */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiUser className="inline mr-2" />
          Relation <span className="text-gray-500 text-xs">(Optional)</span>
        </label>
        <input
          name="emergencyContact.relation"
          type="text"
          value={formData.emergencyContact.relation}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['emergencyContact.relation'] ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          placeholder="E.g., Spouse, Parent, Sibling"
        />
        {errors['emergencyContact.relation'] && <p className="mt-1 text-sm text-red-600">{errors['emergencyContact.relation']}</p>}
      </div>

      {/* Address */}
      <div className="md:col-span-2">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiHome className="inline mr-2" />
          Address *
        </label>
        <textarea
          name="emergencyContact.address"
          value={formData.emergencyContact.address}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['emergencyContact.address'] ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          placeholder="Enter emergency contact address"
          rows={3}
        />
        {errors['emergencyContact.address'] && <p className="mt-1 text-sm text-red-600">{errors['emergencyContact.address']}</p>}
      </div>
    </div>
  );
};

export default EmergencyContactForm;