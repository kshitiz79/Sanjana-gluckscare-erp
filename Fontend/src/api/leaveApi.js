// src/api/leaveApi.js
import axios from 'axios';
import BASE_URL from '../BaseUrl/BaseUrl';

const API_BASE = `${BASE_URL}/api`;

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const leaveApi = {
  // Leave Types
  getAllLeaveTypes: (params = {}) => api.get('/leave-types', { params }),
  getLeaveTypeById: (id) => api.get(`/leave-types/${id}`),
  createLeaveType: (data) => api.post('/leave-types', data),
  updateLeaveType: (id, data) => api.put(`/leave-types/${id}`, data),
  deleteLeaveType: (id) => api.delete(`/leave-types/${id}`),
  toggleLeaveTypeStatus: (id) => api.post(`/leave-types/${id}/toggle-status`),

  // Holidays
  getAllHolidays: (params = {}) => api.get('/holidays', { params }),
  getHolidayById: (id) => api.get(`/holidays/${id}`),
  createHoliday: (data) => api.post('/holidays', data),
  updateHoliday: (id, data) => api.put(`/holidays/${id}`, data),
  deleteHoliday: (id) => api.delete(`/holidays/${id}`),
  getHolidaysForCalendar: (params = {}) => api.get('/holidays/calendar', { params }),
  checkHoliday: (date, params = {}) => api.get(`/holidays/check/${date}`, { params }),

  // Leave Applications
  applyLeave: (data) => api.post('/leaves/apply', data),
  getMyLeaves: (params = {}) => api.get('/leaves/my-leaves', { params }),
  getLeaveBalance: (params = {}) => api.get('/leaves/balance', { params }),
  getPendingApprovals: () => api.get('/leaves/pending-approvals'),
  approveRejectLeave: (id, data) => api.put(`/leaves/${id}/approve`, data),
  cancelLeave: (id) => api.put(`/leaves/${id}/cancel`),
  getAllLeaves: (params = {}) => api.get('/leaves', { params }),
};

export default leaveApi;