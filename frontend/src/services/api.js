import axios from 'axios';

// Create Axios instance with base URL
const api = axios.create({
  baseURL: 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token management functions
const TOKEN_KEY = 'access_token';

export const setToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const removeToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

// Request interceptor to add JWT token from localStorage
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      // Ensure Authorization header is set correctly
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Log for debugging (remove in production)
    if (process.env.NODE_ENV === 'development') {
      console.log('API Request:', config.method?.toUpperCase(), config.url, token ? '✓ Token attached' : '✗ No token');
    }
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Helper function to extract error message as string
const extractErrorMessage = (error) => {
  if (!error.response?.data) {
    return error.message || 'An error occurred';
  }
  
  const errorData = error.response.data;
  
  // FastAPI validation errors return detail as array of objects
  if (Array.isArray(errorData.detail)) {
    return errorData.detail
      .map((item) => {
        if (typeof item === 'string') return item;
        if (item.msg) {
          const location = item.loc ? item.loc.slice(1).join('.') : '';
          return location ? `${location}: ${item.msg}` : item.msg;
        }
        return JSON.stringify(item);
      })
      .join(', ');
  }
  
  // Single detail string
  if (typeof errorData.detail === 'string') {
    return errorData.detail;
  }
  
  // Other error formats
  if (errorData.message) {
    return String(errorData.message);
  }
  
  return 'An error occurred';
};

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    // Log successful responses in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`API Response: ${response.config.method?.toUpperCase()} ${response.config.url} - ${response.status} OK`);
    }
    return response;
  },
  (error) => {
    // Handle network errors (CORS, connection refused, etc.)
    if (!error.response) {
      const isNetworkError = error.code === 'ERR_NETWORK' || error.message === 'Network Error';
      if (isNetworkError) {
        console.error('Network Error:', {
          message: error.message,
          code: error.code,
          url: error.config?.url,
          baseURL: error.config?.baseURL
        });
        // Don't show multiple network errors - prevent infinite retries
        if (!error.config?._retry) {
          error.config = error.config || {};
          error.config._retry = true;
        }
      }
    }
    
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      console.warn('401 Unauthorized - Token expired or invalid');
      removeToken();
      // Redirect to login if not already there
      if (window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
        window.location.href = '/login';
      }
    }
    
    // Handle 500 Internal Server Error
    if (error.response?.status === 500) {
      const errorMsg = extractErrorMessage(error);
      console.error('500 Internal Server Error:', errorMsg);
      // Don't retry 500 errors automatically
      if (!error.config?._retry) {
        error.config = error.config || {};
        error.config._retry = true;
      }
    }
    
    // Log other errors for debugging
    if (process.env.NODE_ENV === 'development' && error.response) {
      const errorMsg = extractErrorMessage(error);
      console.error(`API Error: ${error.response.status}`, errorMsg);
    }
    
    return Promise.reject(error);
  }
);

// API functions

/**
 * Sign up a new user
 * @param {Object} userData - User registration data
 * @param {string} userData.email - User email
 * @param {string} userData.username - Username
 * @param {string} userData.password - Password
 * @param {string} userData.role - User role (default: "recruiter")
 * @returns {Promise} User response data
 */
export const signup = async (userData) => {
  const response = await api.post('/auth/signup', userData);
  return response.data;
};

/**
 * Login user and get JWT token
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise} Token data with access_token
 */
export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  const { access_token } = response.data;
  // Automatically store token
  setToken(access_token);
  return response.data;
};

/**
 * Get current authenticated user information
 * @returns {Promise} Current user data
 */
export const getCurrentUser = async () => {
  const response = await api.get('/user/me');
  return response.data;
};

/**
 * Get all applications with interview details (paginated)
 * @param {number} [page=1] - Page number
 * @param {number} [perPage=10] - Items per page
 * @param {string} [status] - Optional status filter
 * @param {string} [search] - Optional search term
 * @returns {Promise} Paginated applications response
 */
export const getApplications = async (page = 1, perPage = 10, status = null, search = null) => {
  const params = {
    page,
    per_page: perPage,
    ...(status && { status }),
    ...(search && { search })
  };
  const response = await api.get('/api/applications', { params });
  return response.data;
};

/**
 * Get resume file for an application
 * @param {number} applicationId - Application ID
 * @returns {Promise} Resume file data (base64 encoded)
 */
export const getResume = async (applicationId) => {
  const response = await api.get(`/api/applications/${applicationId}/resume`);
  return response.data;
};

/**
 * Create a new application
 * @param {Object} applicationData - Application data including base64 resume
 * @returns {Promise} Created application
 */
export const createApplication = async (applicationData) => {
  const response = await api.post('/api/applications', applicationData);
  return response.data;
};

/**
 * Shortlist a candidate (update application status to "shortlisted")
 * @param {number} applicationId - Application ID to shortlist
 * @returns {Promise} Updated application data
 */
export const shortlistCandidate = async (applicationId) => {
  const response = await api.post('/api/shortlist', {
    application_id: applicationId,
  });
  return response.data;
};

/**
 * Reject a candidate (update application status to "rejected")
 * @param {number} applicationId - Application ID to reject
 * @returns {Promise} Updated application data
 */
export const rejectCandidate = async (applicationId) => {
  const response = await api.post('/api/reject', {
    application_id: applicationId,
  });
  return response.data;
};

/**
 * Hire a candidate (update application status to "hired")
 * @param {number} applicationId - Application ID to hire
 * @returns {Promise} Updated application data
 */
export const hireCandidate = async (applicationId) => {
  const response = await api.post('/api/hire', {
    application_id: applicationId,
  });
  return response.data;
};

/**
 * Put candidate on hold (update application status to "on-hold")
 * @param {number} applicationId - Application ID to put on hold
 * @returns {Promise} Updated application data
 */
export const putOnHold = async (applicationId) => {
  const response = await api.post('/api/on-hold', {
    application_id: applicationId,
  });
  return response.data;
};

/**
 * Upload resume for an application
 * @param {number} applicationId - Application ID
 * @param {File} file - Resume file to upload
 * @param {Function} onProgress - Optional progress callback (percent: number) => void
 * @returns {Promise} Updated application data
 */
export const uploadResume = async (applicationId, file, onProgress = null) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const config = {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      }
    },
  };
  
  const response = await api.post(
    `/api/applications/${applicationId}/upload-resume`,
    formData,
    config
  );
  return response.data;
};

/**
 * Create a new application with resume upload
 * @param {Object} formData - FormData object with candidate_name, candidate_email, and resume file
 * @param {Function} onProgress - Optional progress callback (percent: number) => void
 * @returns {Promise} Created application data
 */
export const createApplicationWithResume = async (formData, onProgress = null) => {
  const config = {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      }
    },
  };
  
  const response = await api.post('/api/applications', formData, config);
  return response.data;
};

/**
 * Download resume for an application
 * @param {number} applicationId - Application ID
 * @returns {Promise} Blob data for the resume file
 */
export const downloadResume = async (applicationId) => {
  const response = await api.get(`/api/applications/${applicationId}/resume`, {
    responseType: 'blob',
  });
  return response.data;
};

/**
 * Schedule an interview for an application
 * @param {Object} interviewData - Interview data
 * @param {number} interviewData.application_id - Application ID
 * @param {string} interviewData.scheduled_datetime - ISO datetime string
 * @param {string} [interviewData.notes] - Optional interview notes
 * @returns {Promise} Created interview data
 */
export const scheduleInterview = async (interviewData) => {
  const response = await api.post('/api/schedule-interview', interviewData);
  return response.data;
};

// Admin API functions
/**
 * Get all users with activity statistics (Admin only)
 * @returns {Promise} List of users with statistics
 */
export const getAllUsers = async () => {
  const response = await api.get('/admin/users');
  return response.data;
};

/**
 * Get detailed activities for a specific user (Admin only)
 * @param {number} userId - User ID
 * @returns {Promise} User activities
 */
export const getUserActivities = async (userId) => {
  const response = await api.get(`/admin/users/${userId}/activities`);
  return response.data;
};

// Export the axios instance for custom requests if needed
export default api;

