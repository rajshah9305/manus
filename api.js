import axios from 'axios';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging and auth
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    
    // Handle specific error cases
    if (error.response?.status === 429) {
      throw new Error('Too many requests. Please try again later.');
    } else if (error.response?.status >= 500) {
      throw new Error('Server error. Please try again later.');
    } else if (error.response?.status === 404) {
      throw new Error('Resource not found.');
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please check your connection.');
    }
    
    throw error;
  }
);

// API Methods
export const apiService = {
  // Health check
  async healthCheck() {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw new Error('Backend service is unavailable');
    }
  },

  // Start code generation
  async startGeneration(requirements) {
    if (!requirements || requirements.trim().length < 10) {
      throw new Error('Requirements must be at least 10 characters long');
    }

    try {
      const response = await api.post('/generate', {
        text: requirements.trim()
      });
      return response.data;
    } catch (error) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to start code generation');
    }
  },

  // Get session status
  async getSessionStatus(sessionId) {
    if (!sessionId) {
      throw new Error('Session ID is required');
    }

    try {
      const response = await api.get(`/session/${sessionId}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Session not found');
      }
      throw new Error('Failed to get session status');
    }
  },

  // Get generated app preview URL
  getPreviewUrl(sessionId, filename = 'preview.html') {
    if (!sessionId) {
      throw new Error('Session ID is required');
    }
    return `${API_BASE_URL}/generated_apps/${sessionId}/${filename}`;
  },

  // Get metrics (for monitoring)
  async getMetrics() {
    try {
      const response = await api.get('/metrics');
      return response.data;
    } catch (error) {
      console.warn('Failed to fetch metrics:', error.message);
      return null;
    }
  }
};

export default api;
