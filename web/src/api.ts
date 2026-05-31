import axios from 'axios';

export const api = axios.create({ baseURL: '/' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('qqmiq_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Admin so'rovlari uchun alohida instance (admin tokenidan foydalanadi)
export const adminApi = axios.create({ baseURL: '/' });

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('qqmiq_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
