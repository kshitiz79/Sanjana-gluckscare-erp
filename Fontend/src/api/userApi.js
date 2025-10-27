// src/api/userApi.js
import apiClient from './apiClient';

/**
 * Fetch all users
 * @returns {Promise<Array>} Array of user objects
 */
export async function fetchAllUsers() {
    const data = await apiClient.get('/api/users');
    return data.data || data; // Handle both response formats
}

/**
 * Fetch users by role
 * @param {string} role - Role to filter users by
 * @returns {Promise<Array>} Array of user objects with the specified role
 */
export async function fetchUsersByRole(role) {
    const data = await apiClient.get(`/api/users/role/${encodeURIComponent(role)}`);
    return data.data || data; // Handle both response formats
}

/**
 * Fetch user by ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User object
 */
export async function fetchUserById(userId) {
    const data = await apiClient.get(`/api/users/${userId}`);
    return data.data || data; // Handle both response formats
}

/**
 * Create a new user
 * @param {Object} userData - User data object
 * @returns {Promise<Object>} Created user object
 */
export async function createUser(userData) {
    return await apiClient.post('/api/users', userData);
}

/**
 * Update user by ID
 * @param {string} userId - User ID
 * @param {Object} userData - Updated user data
 * @returns {Promise<Object>} Updated user object
 */
export async function updateUser(userId, userData) {
    return await apiClient.put(`/api/users/${userId}`, userData);
}

/**
 * Update user profile (own profile)
 * @param {Object} profileData - Profile data to update
 * @returns {Promise<Object>} Updated user profile
 */
export async function updateProfile(profileData) {
    return await apiClient.patch('/api/users/profile', profileData);
}

/**
 * Change user status (active/inactive)
 * @param {string} userId - User ID
 * @param {boolean} isActive - Active status
 * @returns {Promise<Object>} Success message
 */
export async function changeUserStatus(userId, isActive) {
    return await apiClient.patch(`/api/users/${userId}/status`, { isActive });
}

/**
 * Change password (own password)
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @returns {Promise<Object>} Success message
 */
export async function changePassword(currentPassword, newPassword) {
    return await apiClient.patch('/api/users/change-password', { currentPassword, newPassword });
}

/**
 * Reset user password (admin only)
 * @param {string} userId - User ID
 * @param {string} password - New password
 * @returns {Promise<Object>} Success message
 */
export async function resetUserPassword(userId, password) {
    return await apiClient.put(`/api/users/${userId}/password`, { password });
}

/**
 * Delete user by ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Success message
 */
export async function deleteUser(userId) {
    return await apiClient.delete(`/api/users/${userId}`);
}

/**
 * Get current user's assigned head offices
 * @returns {Promise<Array>} Array of head office objects assigned to the current user
 */
export async function getUserHeadOffices() {
    const data = await apiClient.get('/api/users/my-head-offices');
    return data.data || data; // Handle both response formats
}

/**
 * Admin impersonation - Login as another user
 * @param {string} userId - User ID to impersonate
 * @returns {Promise<Object>} Impersonation token and user data
 */
export async function impersonateUser(userId) {
    return await apiClient.post('/api/auth/impersonate', { userId });
}