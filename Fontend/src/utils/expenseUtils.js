// Utility functions for expense data handling

/**
 * Safely get expense ID from expense object
 * @param {Object} expense - Expense object
 * @returns {string} Expense ID
 */
export const getExpenseId = (expense) => {
  return expense?.id || expense?._id;
};

/**
 * Safely get user ID from expense object
 * @param {Object} expense - Expense object
 * @returns {string} User ID
 */
export const getExpenseUserId = (expense) => {
  return expense?.user_id || expense?.userId || expense?.user;
};

/**
 * Safely get user name from expense object
 * @param {Object} expense - Expense object
 * @returns {string} User name
 */
export const getExpenseUserName = (expense) => {
  return expense?.user_name || expense?.userName || 'Unknown User';
};

/**
 * Safely get expense status
 * @param {Object} expense - Expense object
 * @returns {string} Expense status
 */
export const getExpenseStatus = (expense) => {
  return expense?.status || 'pending';
};

/**
 * Safely get expense amount
 * @param {Object} expense - Expense object
 * @returns {number} Expense amount
 */
export const getExpenseAmount = (expense) => {
  return expense?.amount || 0;
};

/**
 * Safely get expense category
 * @param {Object} expense - Expense object
 * @returns {string} Expense category
 */
export const getExpenseCategory = (expense) => {
  return expense?.category || 'travel';
};

/**
 * Safely get expense description
 * @param {Object} expense - Expense object
 * @returns {string} Expense description
 */
export const getExpenseDescription = (expense) => {
  return expense?.description || '';
};

/**
 * Safely get expense date
 * @param {Object} expense - Expense object
 * @returns {string} Expense date
 */
export const getExpenseDate = (expense) => {
  return expense?.date || expense?.created_at || expense?.createdAt;
};

/**
 * Safely get expense bill
 * @param {Object} expense - Expense object
 * @returns {string} Expense bill URL
 */
export const getExpenseBill = (expense) => {
  return expense?.bill;
};

/**
 * Safely get travel details
 * @param {Object} expense - Expense object
 * @returns {Array} Travel details
 */
export const getTravelDetails = (expense) => {
  return expense?.travel_details || expense?.travelDetails || [];
};

/**
 * Safely get total distance
 * @param {Object} expense - Expense object
 * @returns {number} Total distance
 */
export const getTotalDistance = (expense) => {
  return expense?.total_distance_km || expense?.totalDistanceKm || 0;
};

/**
 * Safely get rate per km
 * @param {Object} expense - Expense object
 * @returns {number} Rate per km
 */
export const getRatePerKm = (expense) => {
  return expense?.rate_per_km || expense?.ratePerKm || 2.40;
};

/**
 * Safely get daily allowance type
 * @param {Object} expense - Expense object
 * @returns {string} Daily allowance type
 */
export const getDailyAllowanceType = (expense) => {
  return expense?.daily_allowance_type || expense?.dailyAllowanceType;
};

/**
 * Group expenses by user
 * @param {Array} expenses - Array of expense objects
 * @returns {Array} Grouped expenses by user
 */
export const groupExpensesByUser = (expenses) => {
  const groups = {};
  
  expenses.forEach((expense) => {
    const userId = getExpenseUserId(expense);
    const userName = getExpenseUserName(expense);
    
    if (userId) {
      if (!groups[userId]) {
        groups[userId] = { 
          userId, 
          userName, 
          expenses: [] 
        };
      }
      groups[userId].expenses.push(expense);
    }
  });
  
  return Object.values(groups);
};