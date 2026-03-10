import axios from 'axios';
import { getStoredToken } from '@/store/authStore';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token from single Zustand persisted store
apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Only redirect on true 401 (token expired/missing), never on 400/403/500
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url ?? '';
    const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthEndpoint && typeof window !== 'undefined') {
      try { localStorage.removeItem('auth-storage'); } catch {}
      window.location.href = '/auth';
    }
    // 403 = forbidden (wrong role) — just reject, don't logout
    return Promise.reject(error);
  },
);

export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }).then((r) => r.data),
  register: (email: string, password: string, name: string) =>
    apiClient.post('/auth/register', { email, password, name }).then((r) => r.data),
};

export const menuApi = {
  getItems: (params?: Record<string, any>) =>
    apiClient.get('/menu', { params }).then((r) => r.data),
  getItem: (id: string) =>
    apiClient.get(`/menu/${id}`).then((r) => r.data),
  getCategories: () =>
    apiClient.get('/menu/categories').then((r) => r.data),
};

export const ordersApi = {
  createOrder: (data: any) =>
    apiClient.post('/orders', data).then((r) => r.data),
  getMyOrders: () =>
    apiClient.get('/orders/my-orders').then((r) => r.data),
  getAllOrders: () =>
    apiClient.get('/orders').then((r) => r.data),
  getOrder: (id: string) =>
    apiClient.get(`/orders/${id}`).then((r) => r.data),
  updateOrderStatus: (id: string, status: string, note?: string) =>
    apiClient.patch(`/orders/${id}/status`, { status, note }).then((r) => r.data),
  processPayment: (data: any) =>
    apiClient.post('/orders/payment', data).then((r) => r.data),
};
