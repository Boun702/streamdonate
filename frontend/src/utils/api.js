import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth tokens if needed
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API functions
export const getStreamer = async (streamerId) => {
  try {
    const response = await api.get(`/api/streamer/${streamerId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Failed to fetch streamer');
  }
};

export const createDonation = async (donationData) => {
  try {
    const response = await api.post('/api/donate/create', donationData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Failed to create donation');
  }
};

export const getStreamerDonations = async (streamerId, options = {}) => {
  try {
    const { limit = 10, offset = 0 } = options;
    const response = await api.get(`/api/streamer/${streamerId}/donations`, {
      params: { limit, offset }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Failed to fetch donations');
  }
};

export const updateStreamerSettings = async (streamerId, settings) => {
  try {
    const response = await api.put(`/api/streamer/${streamerId}/settings`, settings);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Failed to update settings');
  }
};

export const disconnectStreamlabs = async (streamerId) => {
  try {
    const response = await api.post('/auth/streamlabs/disconnect', { streamerId });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Failed to disconnect Streamlabs');
  }
};

export default api;

