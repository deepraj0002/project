import axios from 'axios';

const API_BASE_URL = '/api';

// Helper function to get full URL for images
export const getImageUrl = (imagePath) => {
  console.log('getImageUrl called with:', imagePath);
  
  if (!imagePath) {
    console.log('No image path, returning default');
    return '/default-course.png';
  }
  
  if (imagePath.startsWith('http')) {
    console.log('Image path is already a full URL:', imagePath);
    return imagePath;
  }
  
  if (imagePath.startsWith('/default-course.png')) {
    // Default course image is served from backend
    const url = `http://localhost:8080${imagePath}`;
    console.log('Default course image URL:', url);
    return url;
  }
  
  if (imagePath.startsWith('/')) {
    // For uploaded course cover images, serve from the backend
    const url = `http://localhost:8080${imagePath}`;
    console.log('Uploaded image URL:', url);
    return url;
  }
  
  const url = `http://localhost:8080${imagePath}`;
  console.log('Fallback image URL:', url);
  return url;
};

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Create separate axios instance for FormData requests
const formDataApi = axios.create({
  baseURL: API_BASE_URL,
});

// Function to check if token is expired
const isTokenExpired = (token) => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expirationTime = payload.exp * 1000; // Convert to milliseconds
    const currentTime = Date.now();
    return currentTime >= expirationTime;
  } catch (error) {
    return true; // If we can't parse the token, consider it expired
  }
};

// Function to refresh token
const refreshToken = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('No token available');
    }

    const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {}, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      return response.data.token;
    }
  } catch (error) {
    console.error('Token refresh failed:', error);
    localStorage.removeItem('token');
    window.location.href = '/login';
    throw error;
  }
};

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      // Check if token is expired before making request
      if (isTokenExpired(token)) {
        try {
          const newToken = await refreshToken();
          config.headers.Authorization = `Bearer ${newToken}`;
        } catch (error) {
          // If refresh fails, redirect to login
          window.location.href = '/login';
          return Promise.reject(error);
        }
      } else {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    console.log('API Request:', config.method?.toUpperCase(), config.url, config.data);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Request interceptor for FormData API
formDataApi.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      // Check if token is expired before making request
      if (isTokenExpired(token)) {
        try {
          const newToken = await refreshToken();
          config.headers.Authorization = `Bearer ${newToken}`;
        } catch (error) {
          // If refresh fails, redirect to login
          window.location.href = '/login';
          return Promise.reject(error);
        }
      } else {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    console.log('FormData API Request:', config.method?.toUpperCase(), config.url, config.data);
    return config;
  },
  (error) => {
    console.error('FormData API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    console.error('API Error:', error.response?.data || error.message);
    
    // Check if user is banned (403 with ACCOUNT_BANNED code)
    if (error.response?.status === 403 && error.response?.data?.code === 'ACCOUNT_BANNED') {
      console.log('=== USER ACCOUNT BANNED ===');
      console.log('Banned user detected, logging out...');
      
      // Clear all auth data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Show banned message and redirect
      alert('Your account has been banned. You will be redirected to the login page.');
      window.location.href = '/login';
      return Promise.reject(new Error('Account banned'));
    }
    
    // Handle 401 errors (unauthorized)
    if (error.response?.status === 401) {
      const originalRequest = error.config;
      
      // If this is not a retry attempt and we have a token
      if (!originalRequest._retry && localStorage.getItem('token')) {
        originalRequest._retry = true;
        
        try {
          // Try to refresh the token
          const newToken = await refreshToken();
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          
          // Retry the original request
          return api(originalRequest);
        } catch (refreshError) {
          // If refresh fails, redirect to login
          localStorage.removeItem('token');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      } else {
        // If we've already tried to refresh or don't have a token
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// Response interceptor for FormData API
formDataApi.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    console.error('FormData API Error:', error.response?.data || error.message);
    
    // Handle 401 errors (unauthorized)
    if (error.response?.status === 401) {
      const originalRequest = error.config;
      
      // If this is not a retry attempt and we have a token
      if (!originalRequest._retry && localStorage.getItem('token')) {
        originalRequest._retry = true;
        
        try {
          // Try to refresh the token
          const newToken = await refreshToken();
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          
          // Retry the original request
          return formDataApi(originalRequest);
        } catch (refreshError) {
          // If refresh fails, redirect to login
          localStorage.removeItem('token');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      } else {
        // If we've already tried to refresh or don't have a token
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  refresh: () => api.post('/auth/refresh'),
};

// Course API
export const courseAPI = {
  getAllCourses: () => api.get('/courses'),
  getCourses: () => api.get('/student/courses'),
  getCourseById: (id) => api.get(`/courses/${id}`),
  getCourseDetails: (courseId) => api.get(`/student/courses/${courseId}`),
  getCourseMaterials: (courseId) => api.get(`/student/courses/${courseId}/materials`),
  createCourse: (courseData) => {
    // Separate endpoints for JSON and FormData
    if (courseData instanceof FormData) {
      return formDataApi.post('/instructor/courses/with-files', courseData);
    }
    // For regular JSON data
    return api.post('/instructor/courses', courseData);
  },
  updateCourse: (id, courseData) => {
    // Separate endpoints for JSON and FormData
    if (courseData instanceof FormData) {
      return formDataApi.put(`/instructor/courses/${id}/with-files`, courseData);
    }
    // For regular JSON data
    return api.put(`/instructor/courses/${id}`, courseData);
  },
  deleteCourse: (id) => api.delete(`/instructor/courses/${id}`),
  getInstructorCourses: () => api.get('/instructor/courses'),
  getInstructorCourseById: (id) => api.get(`/instructor/courses/${id}`),
  enrollInCourse: (courseId) => api.post(`/student/courses/${courseId}/enroll`),
  unenrollFromCourse: (courseId) => api.delete(`/student/courses/${courseId}/unenroll`),
  getEnrolledCourses: () => api.get('/student/enrolled-courses'),
  getCompletedCourses: () => api.get('/student/completed-courses'),
  startLearningCourse: (courseId) => api.post(`/student/courses/${courseId}/start-learning`),
  getDebugEnrollmentStatus: () => api.get('/student/debug/enrollment-status'),
};

// Quiz API
export const quizAPI = {
  getQuizzes: () => api.get('/student/quizzes'),
  getInstructorQuizzes: () => api.get('/instructor/quizzes'),
  getQuizzesByCourse: (courseId) => api.get(`/instructor/quizzes/course/${courseId}`),
  createQuiz: (courseId, quizData) => api.post(`/instructor/quizzes/course/${courseId}`, quizData),
  updateQuiz: (quizId, quizData) => api.put(`/instructor/quizzes/${quizId}`, quizData),
  deleteQuiz: (quizId) => api.delete(`/instructor/quizzes/${quizId}`),
  getQuizById: (quizId) => api.get(`/instructor/quizzes/${quizId}`),
  getQuizResults: (quizId) => api.get(`/instructor/quizzes/${quizId}/results`),
  getStudentQuizById: (quizId) => api.get(`/student/quizzes/${quizId}`),
  submitQuiz: (quizId, submission) => api.post(`/student/quizzes/${quizId}/submit`, submission),
  getStudentQuizResults: () => api.get('/student/quiz-results'),
  getStudentQuizResult: (resultId) => api.get(`/student/quiz-results/${resultId}`),
  getDebugQuizResults: () => api.get('/student/debug/quiz-results'),
};

// Media API
export const mediaAPI = {
  uploadMedia: (courseId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return formDataApi.post(`/instructor/media/upload/${courseId}`, formData);
  },
  getCourseMedia: (courseId) => api.get(`/instructor/media/course/${courseId}`),
  downloadMedia: (mediaId) => api.get(`/instructor/media/download/${mediaId}`),
  deleteMedia: (mediaId) => api.delete(`/instructor/media/delete/${mediaId}`),
};

// Admin API
export const adminAPI = {
  getAllUsers: () => api.get('/admin/users'),
  getUserById: (userId) => api.get(`/admin/users/${userId}`),
  updateUser: (userId, updateData) => api.put(`/admin/users/${userId}`, updateData),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  changeUserRole: (userId, newRole) => api.put(`/admin/users/${userId}/role?newRole=${newRole}`),
  banUser: (userId) => api.put(`/admin/users/${userId}/ban`),
  unbanUser: (userId) => api.put(`/admin/users/${userId}/unban`),
  getUsersByRole: (role) => api.get(`/admin/users/role/${role}`),
  getPlatformStats: () => api.get('/admin/stats'),
  getAllCourses: () => api.get('/admin/courses'),
  deleteCourse: (courseId) => api.delete(`/admin/courses/${courseId}`),
  getAllQuizzes: () => api.get('/admin/quizzes'),
  deleteQuiz: (quizId) => api.delete(`/admin/quizzes/${quizId}`),
  getRecentActivity: () => api.get('/admin/activity'),
};

// User API for profile management
export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  changePassword: (passwordData) => api.post('/user/change-password', passwordData),
};

export default api; 