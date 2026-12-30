import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('autointel_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const mlApi = {
  getMetadata: () => api.get('/ml/metadata').then((r) => r.data),
  getSegments: () => api.get('/ml/segments').then((r) => r.data),
  predictPrice: (data) => api.post('/ml/predict', data).then((r) => r.data),
  recommendCars: (data) => api.post('/ml/recommend', data).then((r) => r.data),
  similarCars: (data) => api.post('/ml/similar', data).then((r) => r.data),
};

export const historyApi = {
  getValuations: () => api.get('/history/valuations').then((r) => r.data),
  getRecommendations: () => api.get('/history/recommendations').then((r) => r.data),
};
