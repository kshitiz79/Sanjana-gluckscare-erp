// api/masterApi.js
import apiClient from './apiClient';

// ============ BRANCH API ============
export const fetchBranches = async () => {
    try {
        const response = await apiClient.get('/api/branches');
        return response.data || response;
    } catch (error) {
        console.error('Error fetching branches:', error);
        throw error;
    }
};

export const createBranch = async (branchData) => {
    try {
        return await apiClient.post('/api/branches', branchData);
    } catch (error) {
        console.error('Error creating branch:', error);
        throw error;
    }
};

export const updateBranch = async (id, branchData) => {
    try {
        return await apiClient.put(`/api/branches/${id}`, branchData);
    } catch (error) {
        console.error('Error updating branch:', error);
        throw error;
    }
};

export const deleteBranch = async (id) => {
    try {
        return await apiClient.delete(`/api/branches/${id}`);
    } catch (error) {
        console.error('Error deleting branch:', error);
        throw error;
    }
};

// ============ DEPARTMENT API ============
export const fetchDepartments = async () => {
    try {
        const response = await apiClient.get('/api/departments');
        return response.data || response;
    } catch (error) {
        console.error('Error fetching departments:', error);
        throw error;
    }
};

export const createDepartment = async (departmentData) => {
    try {
        return await apiClient.post('/api/departments', departmentData);
    } catch (error) {
        console.error('Error creating department:', error);
        throw error;
    }
};

export const updateDepartment = async (id, departmentData) => {
    try {
        return await apiClient.put(`/api/departments/${id}`, departmentData);
    } catch (error) {
        console.error('Error updating department:', error);
        throw error;
    }
};

export const deleteDepartment = async (id) => {
    try {
        return await apiClient.delete(`/api/departments/${id}`);
    } catch (error) {
        console.error('Error deleting department:', error);
        throw error;
    }
};

// ============ EMPLOYMENT TYPE API ============
export const fetchEmploymentTypes = async () => {
    try {
        const response = await apiClient.get('/api/employment-types');
        return response.data || response;
    } catch (error) {
        console.error('Error fetching employment types:', error);
        throw error;
    }
};

export const createEmploymentType = async (employmentTypeData) => {
    try {
        return await apiClient.post('/api/employment-types', employmentTypeData);
    } catch (error) {
        console.error('Error creating employment type:', error);
        throw error;
    }
};

export const updateEmploymentType = async (id, employmentTypeData) => {
    try {
        return await apiClient.put(`/api/employment-types/${id}`, employmentTypeData);
    } catch (error) {
        console.error('Error updating employment type:', error);
        throw error;
    }
};

export const deleteEmploymentType = async (id) => {
    try {
        return await apiClient.delete(`/api/employment-types/${id}`);
    } catch (error) {
        console.error('Error deleting employment type:', error);
        throw error;
    }
};

// ============ HEAD OFFICE API ============
export const fetchHeadOffices = async () => {
    try {
        const response = await apiClient.get('/api/headoffices');
        return response.data || response;
    } catch (error) {
        console.error('Error fetching head offices:', error);
        throw error;
    }
};

export const createHeadOffice = async (headOfficeData) => {
    try {
        return await apiClient.post('/api/headoffices', headOfficeData);
    } catch (error) {
        console.error('Error creating head office:', error);
        throw error;
    }
};

export const updateHeadOffice = async (id, headOfficeData) => {
    try {
        return await apiClient.put(`/api/headoffices/${id}`, headOfficeData);
    } catch (error) {
        console.error('Error updating head office:', error);
        throw error;
    }
};

export const deleteHeadOffice = async (id) => {
    try {
        return await apiClient.delete(`/api/headoffices/${id}`);
    } catch (error) {
        console.error('Error deleting head office:', error);
        throw error;
    }
};

// ============ STATE API ============
export const fetchStates = async () => {
    try {
        const response = await apiClient.get('/api/states');
        return response.data || response;
    } catch (error) {
        console.error('Error fetching states:', error);
        throw error;
    }
};

export const createState = async (stateData) => {
    try {
        return await apiClient.post('/api/states', stateData);
    } catch (error) {
        console.error('Error creating state:', error);
        throw error;
    }
};

export const updateState = async (id, stateData) => {
    try {
        return await apiClient.put(`/api/states/${id}`, stateData);
    } catch (error) {
        console.error('Error updating state:', error);
        throw error;
    }
};

export const deleteState = async (id) => {
    try {
        return await apiClient.delete(`/api/states/${id}`);
    } catch (error) {
        console.error('Error deleting state:', error);
        throw error;
    }
};

// ============ DESIGNATION API ============
export const fetchDesignations = async () => {
    try {
        const response = await apiClient.get('/api/designations');
        return response.data || response;
    } catch (error) {
        console.error('Error fetching designations:', error);
        throw error;
    }
};

export const createDesignation = async (designationData) => {
    try {
        return await apiClient.post('/api/designations', designationData);
    } catch (error) {
        console.error('Error creating designation:', error);
        throw error;
    }
};

export const updateDesignation = async (id, designationData) => {
    try {
        return await apiClient.put(`/api/designations/${id}`, designationData);
    } catch (error) {
        console.error('Error updating designation:', error);
        throw error;
    }
};

export const deleteDesignation = async (id) => {
    try {
        return await apiClient.delete(`/api/designations/${id}`);
    } catch (error) {
        console.error('Error deleting designation:', error);
        throw error;
    }
};

// ============ VERSION CHECK API ============
export const getAllVersionChecks = async (page = 1, limit = 20, filters = {}) => {
    try {
        // Build query parameters
        const params = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString(),
            ...filters
        });

        return await apiClient.get(`/api/version/admin/users?${params.toString()}`);
    } catch (error) {
        console.error('Error fetching version checks:', error);
        // If the endpoint doesn't exist, return mock data or empty array
        if (error.status === 404) {
            console.warn('Version endpoint not found, returning empty data');
            return { 
                success: true,
                data: { 
                    versions: [], 
                    statistics: {
                        totalUsers: 0,
                        updateRequired: 0,
                        criticalUpdates: 0,
                        recommendedUpdates: 0,
                        optionalUpdates: 0,
                        upToDate: 0
                    },
                    pagination: {
                        currentPage: 1,
                        totalPages: 1,
                        totalRecords: 0,
                        hasNext: false,
                        hasPrev: false
                    }
                }
            };
        }
        throw error;
    }
};

// Submit version check (upsert - update if exists, create if not)
export const submitVersionCheck = async (versionData) => {
    try {
        return await apiClient.post('/api/version/check', versionData);
    } catch (error) {
        console.error('Error submitting version check:', error);
        throw error;
    }
};

// Get user's current version status
export const getUserVersionStatus = async (userId) => {
    try {
        return await apiClient.get(`/api/version/admin/user/${userId}`);
    } catch (error) {
        console.error('Error fetching user version status:', error);
        throw error;
    }
};

// Additional version management APIs
export const getVersionStatistics = async () => {
    try {
        return await apiClient.get('/api/version/admin/statistics');
    } catch (error) {
        console.error('Error fetching version statistics:', error);
        throw error;
    }
};

export const forceUpdateUser = async (userId, versionId) => {
    try {
        return await apiClient.post(`/api/version/admin/force-update`, {
            userId,
            versionId
        });
    } catch (error) {
        console.error('Error forcing update:', error);
        throw error;
    }
};

export const sendUpdateNotification = async (userIds, message) => {
    try {
        return await apiClient.post(`/api/version/admin/notify-update`, {
            userIds,
            message
        });
    } catch (error) {
        console.error('Error sending update notification:', error);
        throw error;
    }
};

// Add these missing API functions for version management
export const setLatestAppVersion = async (versionData) => {
    try {
        return await apiClient.post('/api/version/admin/set-latest-version', versionData);
    } catch (error) {
        console.error('Error setting latest app version:', error);
        throw error;
    }
};

export const getLatestAppVersion = async () => {
    try {
        return await apiClient.get('/api/version/admin/get-latest-version');
    } catch (error) {
        console.error('Error fetching latest app version:', error);
        throw error;
    }
};
