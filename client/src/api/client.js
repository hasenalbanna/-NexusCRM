import axios from 'axios';
import { useAuthStore } from '../store/authStore';

// In production (Vercel), VITE_API_URL points to the Render backend.
// In development, Vite's proxy forwards /api to localhost:5000.
const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const login         = (data)       => api.post('/auth/login', data);
export const getMe         = ()           => api.get('/auth/me');
export const getLeads      = (params)     => api.get('/leads', { params });
export const getLead       = (id)         => api.get(`/leads/${id}`);
export const createLead    = (data)       => api.post('/leads', data);
export const updateLead    = (id, data)   => api.put(`/leads/${id}`, data);
export const deleteLead    = (id)         => api.delete(`/leads/${id}`);
export const getLeadNotes  = (leadId)     => api.get(`/leads/${leadId}/notes`);
export const addNote       = (leadId, d)  => api.post(`/leads/${leadId}/notes`, d);
export const deleteNote    = (noteId)     => api.delete(`/notes/${noteId}`);
export const getDashboard  = ()           => api.get('/dashboard');
export const getUsers      = ()           => api.get('/users');

export default api;
