import BASE_URL from '../BaseUrl/baseUrl';

/**
 * Upload file to server using FormData
 * @param {File} file - File object to upload
 * @returns {Promise<string>} - Promise that resolves to the uploaded image URL
 */
export const uploadFileToServer = async (file) => {
  const formData = new FormData();
  formData.append('bill', file);

  try {
    const response = await fetch(`${BASE_URL}/api/expenses/upload-bill`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Failed to upload file');
    }

    const data = await response.json();
    return data.imageUrl;
  } catch (error) {
    console.error('File upload error:', error);
    throw error;
  }
};

/**
 * Convert file to base64 string
 * @param {File} file - File object to convert
 * @returns {Promise<string>} - Promise that resolves to base64 string
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Handle file upload with fallback methods
 * @param {File} file - File object to upload
 * @param {string} method - Upload method: 'server' or 'base64'
 * @returns {Promise<string>} - Promise that resolves to the image URL or base64 string
 */
export const handleFileUpload = async (file, method = 'base64') => {
  if (!file) return '';

  try {
    if (method === 'server') {
      // Upload to server first, then get URL
      return await uploadFileToServer(file);
    } else {
      // Convert to base64 for direct submission
      return await fileToBase64(file);
    }
  } catch (error) {
    console.error('File handling error:', error);
    // Fallback to base64 if server upload fails
    if (method === 'server') {
      console.log('Falling back to base64 method');
      return await fileToBase64(file);
    }
    throw error;
  }
};

/**
 * Validate file before upload
 * @param {File} file - File to validate
 * @returns {Object} - Validation result with isValid and message
 */
export const validateFile = (file) => {
  if (!file) {
    return { isValid: false, message: 'No file selected' };
  }

  // Check file type
  if (!file.type.startsWith('image/')) {
    return { isValid: false, message: 'Only image files are allowed' };
  }

  // Check file size (10MB limit)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    return { isValid: false, message: 'File size must be less than 10MB' };
  }

  return { isValid: true, message: 'File is valid' };
};