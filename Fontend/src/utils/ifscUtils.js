// Browser-compatible IFSC validation and bank details fetching

/**
 * Validates IFSC code format
 * @param {string} ifscCode - IFSC code to validate
 * @returns {boolean} - True if valid format
 */
export const validateIFSC = (ifscCode) => {
  if (!ifscCode || typeof ifscCode !== 'string') {
    return false;
  }
  
  // Basic format validation: 4 letters + 0 + 6 alphanumeric
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
  return ifscRegex.test(ifscCode.toUpperCase());
};

/**
 * Fetches bank details from IFSC code using RazorPay's public API
 * @param {string} ifscCode - IFSC code
 * @returns {Promise<Object>} - Bank details object
 */
export const fetchBankDetails = async (ifscCode) => {
  try {
    if (!validateIFSC(ifscCode)) {
      throw new Error('Invalid IFSC code format');
    }
    
    // Use RazorPay's public IFSC API
    const response = await fetch(`https://ifsc.razorpay.com/${ifscCode.toUpperCase()}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('IFSC code not found');
      }
      throw new Error('Failed to fetch bank details');
    }
    
    const details = await response.json();
    
    return {
      bankName: details.BANK || '',
      branchName: details.BRANCH || '',
      address: details.ADDRESS || '',
      city: details.CITY || '',
      district: details.DISTRICT || '',
      state: details.STATE || '',
      contact: details.CONTACT || '',
      rtgs: details.RTGS || false,
      bankCode: details.BANKCODE || '',
      ifscCode: details.IFSC || ifscCode.toUpperCase()
    };
  } catch (error) {
    console.error('Error fetching bank details:', error);
    throw error;
  }
};

/**
 * Formats IFSC code to uppercase
 * @param {string} ifscCode - IFSC code to format
 * @returns {string} - Formatted IFSC code
 */
export const formatIFSC = (ifscCode) => {
  if (!ifscCode || typeof ifscCode !== 'string') {
    return '';
  }
  return ifscCode.toUpperCase().replace(/\s/g, '');
};

/**
 * Alternative bank details fetcher (fallback)
 * Uses a different public API if RazorPay fails
 * @param {string} ifscCode - IFSC code
 * @returns {Promise<Object>} - Bank details object
 */
export const fetchBankDetailsAlternative = async (ifscCode) => {
  try {
    if (!validateIFSC(ifscCode)) {
      throw new Error('Invalid IFSC code format');
    }
    
    // Alternative API endpoint
    const response = await fetch(`https://bank-apis.justinclicks.com/API/V1/IFSC/${ifscCode.toUpperCase()}/`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch bank details from alternative source');
    }
    
    const details = await response.json();
    
    return {
      bankName: details.BANK || '',
      branchName: details.BRANCH || '',
      address: details.ADDRESS || '',
      city: details.CITY || '',
      district: details.DISTRICT || '',
      state: details.STATE || '',
      contact: details.CONTACT || '',
      rtgs: details.RTGS || false,
      bankCode: details.BANKCODE || '',
      ifscCode: details.IFSC || ifscCode.toUpperCase()
    };
  } catch (error) {
    console.error('Error fetching bank details from alternative source:', error);
    throw error;
  }
};