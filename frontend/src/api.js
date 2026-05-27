import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}`,
});

// This runs BEFORE every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('warehouse_token');
  if (token) {
    config.headers.authorization = `Basic ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;