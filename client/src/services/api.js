import axios from 'axios';

// Create custom axios instance
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to add auth token to headers
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  login: (email, password) => API.post('/auth/login', { email, password }),
  registerStudent: (data) => API.post('/auth/register/student', data),
  registerCompany: (data) => API.post('/auth/register/company', data),
  getMe: () => API.get('/auth/me'),
  verifyEmail: (email, otp) => API.post('/auth/verify-email', { email, otp }),
  resendOTP: (email) => API.post('/auth/resend-otp', { email }),
  forgotPassword: (email) => API.post('/auth/forgot-password', { email }),
  resetPassword: (email, otp, newPassword) => API.post('/auth/reset-password', { email, otp, newPassword })
};

// Profile endpoints
export const userAPI = {
  updateStudent: (profileData) => API.put('/users/student/profile', profileData),
  updateCompany: (profileData) => API.put('/users/company/profile', profileData)
};

// Internship endpoints
export const internshipAPI = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val) params.append(key, val);
    });
    return API.get(`/internships?${params.toString()}`);
  },
  getById: (id) => API.get(`/internships/${id}`),
  create: (data) => API.post('/internships', data),
  update: (id, data) => API.put(`/internships/${id}`, data),
  delete: (id) => API.delete(`/internships/${id}`),
  getMyPostings: () => API.get('/internships/my/postings'),
  getRecommendations: () => API.get('/internships/my/recommendations'),
  save: (id) => API.post(`/internships/${id}/save`),
  unsave: (id) => API.post(`/internships/${id}/unsave`)
};

// Application endpoints
export const applicationAPI = {
  apply: (internshipId) => API.post(`/applications/${internshipId}`),
  getStudentApplications: () => API.get('/applications/my/applications'),
  getApplicants: (internshipId) => API.get(`/applications/internship/${internshipId}`),
  updateStatus: (appId, status) => API.put(`/applications/${appId}/status`, { status }),
  getCompanyStats: () => API.get('/applications/dashboard/company')
};

// Resume endpoints
export const resumeAPI = {
  upload: (formData) => API.post('/resumes/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }),
  getAnalysis: () => API.get('/resumes/my/analysis')
};

// Notification endpoints
export const notificationAPI = {
  getAll: () => API.get('/notifications'),
  markRead: (id) => API.put(`/notifications/${id}/read`),
  markAllRead: () => API.put('/notifications/read/all')
};

// Chatbot endpoints
export const chatbotAPI = {
  sendMessage: (message) => API.post('/chatbot/message', { message })
};

// Admin endpoints
export const adminAPI = {
  getAnalytics: () => API.get('/admin/analytics'),
  getUsers: () => API.get('/admin/users'),
  toggleApproval: (companyId) => API.put(`/admin/companies/${companyId}/approve`),
  deleteUser: (userId) => API.delete(`/admin/users/${userId}`),
  getInternships: () => API.get('/admin/internships'),
  deleteInternship: (internshipId) => API.delete(`/admin/internships/${internshipId}`),
  getReviews: () => API.get('/admin/reviews'),
  deleteReview: (reviewId) => API.delete(`/admin/reviews/${reviewId}`)
};

// Review endpoints
export const reviewAPI = {
  create: (companyId, data) => API.post(`/reviews/${companyId}`, data),
  getByCompany: (companyId) => API.get(`/reviews/company/${companyId}`)
};

export default API;
