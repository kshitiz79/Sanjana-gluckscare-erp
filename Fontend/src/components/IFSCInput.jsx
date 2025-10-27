import React, { useState, useEffect } from 'react';
import { validateIFSC, fetchBankDetails, formatIFSC } from '../utils/ifscUtils';
import { FiCreditCard, FiCheck, FiX, FiLoader, FiRefreshCw } from 'react-icons/fi';

const IFSCInput = ({ 
  value = '', 
  onChange, 
  onBankDetailsChange,
  disabled = false,
  error = '',
  label = 'IFSC Code',
  required = false,
  placeholder = 'Enter IFSC Code (e.g., HDFC0000001)'
}) => {
  const [ifscCode, setIfscCode] = useState(value);
  const [isValidating, setIsValidating] = useState(false);
  const [validationStatus, setValidationStatus] = useState(null); // null, 'valid', 'invalid'
  const [bankDetails, setBankDetails] = useState(null);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    setIfscCode(value);
  }, [value]);

  const handleIFSCChange = (e) => {
    const newValue = formatIFSC(e.target.value);
    setIfscCode(newValue);
    onChange && onChange(newValue);
    
    // Reset validation status when user types
    setValidationStatus(null);
    setBankDetails(null);
    setValidationError('');
    
    // Clear bank details when IFSC is cleared
    if (!newValue) {
      onBankDetailsChange && onBankDetailsChange(null);
    }
  };

  const validateAndFetchDetails = async () => {
    if (!ifscCode || ifscCode.length < 11) {
      setValidationError('IFSC code must be 11 characters');
      setValidationStatus('invalid');
      return;
    }

    if (!validateIFSC(ifscCode)) {
      setValidationError('Invalid IFSC code format');
      setValidationStatus('invalid');
      return;
    }

    setIsValidating(true);
    setValidationError('');

    try {
      const details = await fetchBankDetails(ifscCode);
      setBankDetails(details);
      setValidationStatus('valid');
      onBankDetailsChange && onBankDetailsChange(details);
    } catch (error) {
      setValidationError(error.message || 'Failed to fetch bank details');
      setValidationStatus('invalid');
      setBankDetails(null);
      onBankDetailsChange && onBankDetailsChange(null);
    } finally {
      setIsValidating(false);
    }
  };

  const handleBlur = () => {
    if (ifscCode && ifscCode.length >= 11) {
      validateAndFetchDetails();
    }
  };

  const handleRefresh = () => {
    if (ifscCode) {
      validateAndFetchDetails();
    }
  };

  const getInputBorderColor = () => {
    if (error || validationError) return 'border-red-300 bg-red-50';
    if (validationStatus === 'valid') return 'border-green-300 bg-green-50';
    if (validationStatus === 'invalid') return 'border-red-300 bg-red-50';
    return 'border-gray-300';
  };

  const getStatusIcon = () => {
    if (isValidating) {
      return <FiLoader className="animate-spin text-blue-500" size={20} />;
    }
    if (validationStatus === 'valid') {
      return <FiCheck className="text-green-500" size={20} />;
    }
    if (validationStatus === 'invalid') {
      return <FiX className="text-red-500" size={20} />;
    }
    return null;
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        <FiCreditCard className="inline mr-1" />
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      
      <div className="relative">
        <input
          type="text"
          value={ifscCode}
          onChange={handleIFSCChange}
          onBlur={handleBlur}
          disabled={disabled}
          maxLength={11}
          className={`w-full px-4 py-3 pr-20 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${getInputBorderColor()} ${
            disabled ? 'bg-gray-100 cursor-not-allowed' : ''
          }`}
          placeholder={placeholder}
        />
        
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
          {getStatusIcon()}
          {ifscCode && !isValidating && (
            <button
              type="button"
              onClick={handleRefresh}
              disabled={disabled}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              title="Refresh bank details"
            >
              <FiRefreshCw size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Error Messages */}
      {(error || validationError) && (
        <p className="text-sm text-red-600">
          {error || validationError}
        </p>
      )}

      {/* Bank Details Display */}
      {bankDetails && validationStatus === 'valid' && (
        <div className="mt-3 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h4 className="text-sm font-semibold text-green-800 mb-2">Bank Details</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            <div>
              <span className="font-medium text-gray-700">Bank:</span>
              <span className="ml-2 text-gray-900">{bankDetails.bankName}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Branch:</span>
              <span className="ml-2 text-gray-900">{bankDetails.branchName}</span>
            </div>
            <div className="md:col-span-2">
              <span className="font-medium text-gray-700">Address:</span>
              <span className="ml-2 text-gray-900">{bankDetails.address}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">City:</span>
              <span className="ml-2 text-gray-900">{bankDetails.city}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">State:</span>
              <span className="ml-2 text-gray-900">{bankDetails.state}</span>
            </div>
            {bankDetails.contact && (
              <div>
                <span className="font-medium text-gray-700">Contact:</span>
                <span className="ml-2 text-gray-900">{bankDetails.contact}</span>
              </div>
            )}
            <div>
              <span className="font-medium text-gray-700">RTGS:</span>
              <span className={`ml-2 ${bankDetails.rtgs ? 'text-green-600' : 'text-red-600'}`}>
                {bankDetails.rtgs ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Format Help */}
      <p className="text-xs text-gray-500">
        IFSC format: 4 letters (bank code) + 0 + 6 characters (branch code)
      </p>
    </div>
  );
};

export default IFSCInput;