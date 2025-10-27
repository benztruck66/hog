import axios, { AxiosResponse } from 'axios';
import { 
  User, 
  University, 
  Program, 
  Application, 
  AuthResponse, 
  PaginationResponse,
  UniversityFilters,
  ProgramFilters 
} from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email: string, password: string): Promise<AxiosResponse<AuthResponse>> =>
    api.post('/auth/login', { email, password }),
  
  register: (userData: any): Promise<AxiosResponse<AuthResponse>> =>
    api.post('/auth/register', userData),
  
  getProfile: (): Promise<AxiosResponse<{ user: User }>> =>
    api.get('/auth/me'),
  
  updateProfile: (userData: Partial<User>): Promise<AxiosResponse<{ user: User }>> =>
    api.put('/auth/profile', userData),
  
  changePassword: (currentPassword: string, newPassword: string): Promise<AxiosResponse<{ message: string }>> =>
    api.put('/auth/change-password', { currentPassword, newPassword }),
};

// Universities API
export const universitiesAPI = {
  getAll: (filters?: UniversityFilters): Promise<AxiosResponse<PaginationResponse<University>>> =>
    api.get('/universities', { params: filters }),
  
  getById: (id: string): Promise<AxiosResponse<{ university: University }>> =>
    api.get(`/universities/${id}`),
  
  create: (universityData: Partial<University>): Promise<AxiosResponse<{ university: University }>> =>
    api.post('/universities', universityData),
  
  update: (id: string, universityData: Partial<University>): Promise<AxiosResponse<{ university: University }>> =>
    api.put(`/universities/${id}`, universityData),
  
  delete: (id: string): Promise<AxiosResponse<{ message: string }>> =>
    api.delete(`/universities/${id}`),
  
  getPrograms: (id: string, filters?: any): Promise<AxiosResponse<{ programs: Program[] }>> =>
    api.get(`/universities/${id}/programs`, { params: filters }),
};

// Programs API
export const programsAPI = {
  getAll: (filters?: ProgramFilters): Promise<AxiosResponse<PaginationResponse<Program>>> =>
    api.get('/programs', { params: filters }),
  
  getById: (id: string): Promise<AxiosResponse<{ program: Program }>> =>
    api.get(`/programs/${id}`),
  
  create: (programData: Partial<Program>): Promise<AxiosResponse<{ program: Program }>> =>
    api.post('/programs', programData),
  
  update: (id: string, programData: Partial<Program>): Promise<AxiosResponse<{ program: Program }>> =>
    api.put(`/programs/${id}`, programData),
  
  delete: (id: string): Promise<AxiosResponse<{ message: string }>> =>
    api.delete(`/programs/${id}`),
  
  addToFavorites: (id: string): Promise<AxiosResponse<{ message: string }>> =>
    api.post(`/programs/${id}/favorite`),
  
  removeFromFavorites: (id: string): Promise<AxiosResponse<{ message: string }>> =>
    api.delete(`/programs/${id}/favorite`),
};

// Users API
export const usersAPI = {
  getAll: (filters?: any): Promise<AxiosResponse<PaginationResponse<User>>> =>
    api.get('/users', { params: filters }),
  
  getById: (id: string): Promise<AxiosResponse<{ user: User }>> =>
    api.get(`/users/${id}`),
  
  updateRole: (id: string, role: string): Promise<AxiosResponse<{ user: User }>> =>
    api.put(`/users/${id}/role`, { role }),
  
  deactivate: (id: string): Promise<AxiosResponse<{ message: string }>> =>
    api.delete(`/users/${id}`),
  
  getApplications: (): Promise<AxiosResponse<{ applications: Application[] }>> =>
    api.get('/users/applications'),
  
  submitApplication: (applicationData: any): Promise<AxiosResponse<{ application: Application }>> =>
    api.post('/users/applications', applicationData),
  
  updateApplicationStatus: (applicationId: string, status: string): Promise<AxiosResponse<{ application: Application }>> =>
    api.put(`/users/applications/${applicationId}`, { status }),
  
  getFavorites: (): Promise<AxiosResponse<{ favorites: Program[] }>> =>
    api.get('/users/favorites'),
};

export default api;
