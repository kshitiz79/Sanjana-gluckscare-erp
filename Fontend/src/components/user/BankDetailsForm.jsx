import React from 'react';
import { FiCreditCard } from 'react-icons/fi';
import IFSCInput from '../../components/IFSCInput';

const BankDetailsForm = ({ formData, errors, handleChange }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Bank Name */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiCreditCard className="inline mr-2" />
          Bank Name <span className="text-gray-500 text-xs">(Optional)</span>
        </label>
        <input
          name="bankDetails.bankName"
          type="text"
          value={formData.bankDetails.bankName}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['bankDetails.bankName'] ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          placeholder="Enter bank name"
        />
        {errors['bankDetails.bankName'] && <p className="mt-1 text-sm text-red-600">{errors['bankDetails.bankName']}</p>}
      </div>

      {/* Branch Name */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiCreditCard className="inline mr-2" />
          Branch Name <span className="text-gray-500 text-xs">(Optional)</span>
        </label>
        <input
          name="bankDetails.branchName"
          type="text"
          value={formData.bankDetails.branchName}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['bankDetails.branchName'] ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          placeholder="Enter branch name"
        />
        {errors['bankDetails.branchName'] && <p className="mt-1 text-sm text-red-600">{errors['bankDetails.branchName']}</p>}
      </div>

      {/* Account Number */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiCreditCard className="inline mr-2" />
          Account Number <span className="text-gray-500 text-xs">(Optional)</span>
        </label>
        <input
          name="bankDetails.accountNo"
          type="text"
          value={formData.bankDetails.accountNo}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['bankDetails.accountNo'] ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          placeholder="Enter account number"
        />
        {errors['bankDetails.accountNo'] && <p className="mt-1 text-sm text-red-600">{errors['bankDetails.accountNo']}</p>}
      </div>

      {/* IFSC Code */}
      <div className="md:col-span-2">
        <IFSCInput
          value={formData.bankDetails.ifscCode}
          onChange={(ifscCode) => handleChange({ target: { name: 'bankDetails.ifscCode', value: ifscCode } })}
          onBankDetailsChange={(bankDetails) => {
            if (bankDetails) {
              handleChange({ target: { name: 'bankDetails.bankName', value: bankDetails.bankName } });
              handleChange({ target: { name: 'bankDetails.branchName', value: bankDetails.branchName } });
              handleChange({ target: { name: 'bankDetails.ifscCode', value: bankDetails.ifscCode } });
            }
          }}
          label="IFSC Code"
          required={false}
          error={errors['bankDetails.ifscCode']}
        />
      </div>
    </div>
  );
};

export default BankDetailsForm;