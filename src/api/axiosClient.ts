import axios from 'axios';

export interface ApiResponseEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://norroapi.runasp.net/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Axios Request Interceptor for JWT Auth Header
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('norro_auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Axios Response Interceptor for API Error Handling
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token on 401
      localStorage.removeItem('norro_auth_token');
    }
    return Promise.reject(error);
  }
);
