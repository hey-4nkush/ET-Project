import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
};

// Admin
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getStudents: (params) => api.get('/admin/students', { params }),
  updateStudent: (id, data) => api.put(`/admin/students/${id}`, data),
  toggleBlacklist: (id) => api.patch(`/admin/students/${id}/blacklist`),
  getCompanies: (params) => api.get('/admin/companies', { params }),
  approveCompany: (id, action) => api.patch(`/admin/companies/${id}/approve`, { action }),
  getJobs: (params) => api.get('/admin/jobs', { params }),
  approveJob: (id, action) => api.patch(`/admin/jobs/${id}/approve`, { action }),
  getApplications: (params) => api.get('/admin/applications', { params }),
  getReports: () => api.get('/admin/reports'),
};

// Company
export const companyAPI = {
  getDashboard: () => api.get('/company/dashboard'),
  getProfile: () => api.get('/company/profile'),
  updateProfile: (data) => api.put('/company/profile', data),
  createJob: (data) => api.post('/company/jobs', data),
  getMyJobs: () => api.get('/company/jobs'),
  updateJob: (id, data) => api.put(`/company/jobs/${id}`, data),
  deleteJob: (id) => api.delete(`/company/jobs/${id}`),
  getJobApplications: (jobId) => api.get(`/company/jobs/${jobId}/applications`),
  updateApplicationStatus: (id, status) => api.patch(`/company/applications/${id}/status`, { status }),
  getShortlisted: () => api.get('/company/shortlisted'),
};

// Student
export const studentAPI = {
  getDashboard: () => api.get('/student/dashboard'),
  getProfile: () => api.get('/student/profile'),
  updateProfile: (data) => api.put('/student/profile', data),
  uploadResume: (data) => api.post('/student/resume', data),
  getAvailableJobs: () => api.get('/student/jobs'),
  applyToJob: (jobId) => api.post(`/student/jobs/${jobId}/apply`),
  getMyApplications: () => api.get('/student/applications'),
  getPlacementHistory: () => api.get('/student/history'),
};
