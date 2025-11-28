import axios from 'axios';
import { tokenStorage } from './auth-functions';
import { useAuth } from './store';


const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
});

// Request interceptor
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response interceptor - İYİLEŞTİRİLMİŞ
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // verify-password endpoint'i için redirect yapma
      if (error.config?.url?.includes('verify-password')) {
        return Promise.reject(error);
      }
      
      // Token'ları temizle
      tokenStorage.removeToken();
      
      // User state'i temizle
      if (typeof window !== 'undefined') {
        const { logout } = useAuth();
        logout();
      }
      
      // Sadece bir kere redirect yap
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api; 