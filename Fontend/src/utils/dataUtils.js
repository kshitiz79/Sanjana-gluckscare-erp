// Utility functions for safely accessing nested object properties

/**
 * Safely get a nested property value with fallback
 * @param {Object} obj - The object to access
 * @param {string} path - Dot notation path (e.g., 'user.name' or 'user._id')
 * @param {*} fallback - Fallback value if property doesn't exist
 * @returns {*} The property value or fallback
 */
export const safeGet = (obj, path, fallback = null) => {
  if (!obj || typeof obj !== 'object') return fallback;

  const keys = path.split('.');
  let current = obj;

  for (const key of keys) {
    if (current === null || current === undefined || !(key in current)) {
      return fallback;
    }
    current = current[key];
  }

  return current !== undefined ? current : fallback;
};

/**
 * Get user ID from visit object, handling both old and new data structures
 * @param {Object} visit - Visit object
 * @returns {string|null} User ID
 */
export const getUserId = (visit) => {
  return safeGet(visit, 'user.id') ||
    safeGet(visit, 'user._id') ||
    safeGet(visit, 'user_id') ||
    safeGet(visit, 'userId');
};

/**
 * Get user name from visit object, handling both old and new data structures
 * @param {Object} visit - Visit object
 * @returns {string} User name
 */
export const getUserName = (visit) => {
  return safeGet(visit, 'user.name', 'Unknown User') ||
    safeGet(visit, 'userName', 'Unknown User');
};

/**
 * Get doctor name from visit object, handling both old and new data structures
 * @param {Object} visit - Visit object
 * @returns {string} Doctor name
 */
export const getDoctorName = (visit) => {
  return safeGet(visit, 'doctor.name', 'Unknown Doctor');
};

/**
 * Get doctor specialization from visit object, handling both old and new data structures
 * @param {Object} visit - Visit object
 * @returns {string} Doctor specialization
 */
export const getDoctorSpecialization = (visit) => {
  return safeGet(visit, 'doctor.specialization', 'General');
};

/**
 * Get visit date from visit object, handling both old and new data structures
 * @param {Object} visit - Visit object
 * @returns {string|Date} Visit date
 */
export const getVisitDate = (visit) => {
  return safeGet(visit, 'date') || safeGet(visit, 'visitDate');
};

/**
 * Get visit confirmation status from visit object, handling both old and new data structures
 * @param {Object} visit - Visit object
 * @returns {boolean} Confirmation status
 */
export const getVisitConfirmed = (visit) => {
  return safeGet(visit, 'confirmed', false);
};

/**
 * Get visit notes from visit object, handling both old and new data structures
 * @param {Object} visit - Visit object
 * @returns {string} Visit notes
 */
export const getVisitNotes = (visit) => {
  return safeGet(visit, 'notes', '') || safeGet(visit, 'remark', '');
};

/**
 * Get visit ID from visit object, handling both old and new data structures
 * @param {Object} visit - Visit object
 * @returns {string} Visit ID
 */
export const getVisitId = (visit) => {
  return safeGet(visit, 'id') || safeGet(visit, '_id');
};