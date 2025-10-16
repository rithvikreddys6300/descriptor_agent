import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/profile'),
};

// Teams API
export const teamsAPI = {
  create: (teamData) => api.post('/teams', teamData),
  getMyTeams: () => api.get('/teams/my-teams'),
  getTeam: (teamId) => api.get(`/teams/${teamId}`),
  updateTeam: (teamId, updates) => api.put(`/teams/${teamId}`, updates),
  getMembers: (teamId) => api.get(`/teams/${teamId}/members`),
  inviteMember: (teamId, inviteData) => api.post(`/teams/${teamId}/invite`, inviteData),
  acceptInvite: (token) => api.post(`/teams/invite/${token}/accept`),
  updateMemberRole: (teamId, userId, role) => 
    api.put(`/teams/${teamId}/members/${userId}/role`, { role }),
  removeMember: (teamId, userId) => api.delete(`/teams/${teamId}/members/${userId}`),
  deleteTeam: (teamId) => api.delete(`/teams/${teamId}`),
};

// Billing API
export const billingAPI = {
  getAccount: (teamId) => api.get(`/billing/${teamId}/account`),
  createAccount: (teamId, accountData) => api.post(`/billing/${teamId}/account`, accountData),
  getCurrentUsage: (teamId) => api.get(`/billing/${teamId}/usage/current`),
  getUsage: (teamId, startDate, endDate) => 
    api.get(`/billing/${teamId}/usage`, { 
      params: { start_date: startDate, end_date: endDate } 
    }),
  getMemberUsage: (teamId, startDate, endDate) =>
    api.get(`/billing/${teamId}/usage/members`, {
      params: { start_date: startDate, end_date: endDate }
    }),
  trackUsage: (teamId, usageData) => api.post(`/billing/${teamId}/usage`, usageData),
};

export default api;
