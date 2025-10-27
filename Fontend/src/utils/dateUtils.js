// src/utils/dateUtils.js

/**
 * Get current date in IST (India Standard Time)
 * @returns {Date} Current date in IST
 */
export const getISTDate = () => {
    const now = new Date();
    // Use toLocaleString to get IST date components properly
    const istDateString = now.toLocaleString('en-CA', { 
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    
    // Parse the IST date string to create a proper Date object
    return new Date(istDateString);
};

/**
 * Format date for IST display
 * @param {Date} date - Date to format
 * @param {Object} options - Intl.DateTimeFormat options
 * @returns {string} Formatted date string
 */
export const formatISTDate = (date, options = {}) => {
    return date.toLocaleDateString('en-IN', {
        timeZone: 'Asia/Kolkata',
        ...options
    });
};

/**
 * Format time for IST display
 * @param {Date} date - Date to format
 * @param {Object} options - Intl.DateTimeFormat options
 * @returns {string} Formatted time string
 */
export const formatISTTime = (date, options = {}) => {
    return date.toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour12: true,
        hour: '2-digit',
        minute: '2-digit',
        ...options
    });
};

/**
 * Check if a date is today in IST
 * @param {Date} date - Date to check
 * @returns {boolean} True if date is today in IST
 */
export const isToday = (date) => {
    const istNow = getISTDate();
    return date.getDate() === istNow.getDate() &&
        date.getMonth() === istNow.getMonth() &&
        date.getFullYear() === istNow.getFullYear();
};

/**
 * Get today's date string in YYYY-MM-DD format (IST)
 * @returns {string} Today's date in YYYY-MM-DD format
 */
export const getTodayIST = () => {
    const now = new Date();
    // Get IST date string directly
    return now.toLocaleDateString('en-CA', { 
        timeZone: 'Asia/Kolkata'
    });
};

/**
 * Calculate total working time including current active session
 * @param {number} totalWorkingMinutes - Previous sessions total minutes
 * @param {Object} activeSession - Current active session object
 * @returns {Object} Object with totalMinutes, hours, minutes, seconds, and formatted display
 */
export const calculateWorkingTime = (totalWorkingMinutes = 0, activeSession = null) => {
    let currentSessionMinutes = 0;
    
    // If there's an active session (punched in), calculate current session time
    if (activeSession && activeSession.punchIn && !activeSession.punchOut) {
        const sessionStart = new Date(activeSession.punchIn);
        const now = new Date();
        const currentSessionMs = Math.max(0, now - sessionStart);
        currentSessionMinutes = currentSessionMs / (1000 * 60);
    }
    
    const totalMinutes = totalWorkingMinutes + currentSessionMinutes;
    const totalSeconds = Math.floor(totalMinutes * 60);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    return {
        totalMinutes: Math.floor(totalMinutes),
        currentSessionMinutes: Math.floor(currentSessionMinutes),
        hours,
        minutes,
        seconds,
        display: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    };
};

/**
 * Format duration in minutes to HH:MM:SS format
 * @param {number} minutes - Duration in minutes
 * @returns {string} Formatted time string
 */
export const formatDuration = (minutes) => {
    const totalSeconds = Math.floor(minutes * 60);
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};