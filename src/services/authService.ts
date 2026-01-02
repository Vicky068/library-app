import { apiClient } from './apiClient';
import { API_ENDPOINTS } from '../constants';
import { LoginRequest, LoginResponse, Admin, ApiResponse } from '../types';
import { storageService } from '../utils/storage';

export const authService = {
  // Register
  async register(data: { name: string; email: string; password: string }): Promise<Admin> {
    const response = await apiClient.post<ApiResponse<any>>(
      API_ENDPOINTS.REGISTER,
      data
    );
    
    // Backend returns { _id, name, email, role, token } in data
    const { _id, name, email, role } = response.data;
    
    return {
      _id,
      name,
      email,
      role
    };
  },

  // Login
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    console.log('Login Request:', credentials);
    
    const response = await apiClient.post<ApiResponse<any>>(
      API_ENDPOINTS.LOGIN,
      credentials
    );
    
    console.log('Login Response:', response);
    console.log('Login Response Data:', response.data);
    
    // Backend returns { _id, name, email, role, token } in data
    const { token, _id, name, email, role } = response.data;
    
    const admin: Admin = {
      _id,
      name,
      email,
      role
    };
    
    console.log('Token:', token);
    console.log('Admin:', admin);
    
    // Save token and user data
    await storageService.saveToken(token);
    await storageService.saveUserData(admin);
    
    return { token, admin };
  },

  // Get Profile
  async getProfile(): Promise<Admin> {
    const response = await apiClient.get<ApiResponse<Admin>>(API_ENDPOINTS.PROFILE);
    return response.data;
  },

  // Update Profile
  async updateProfile(data: Partial<Admin>): Promise<Admin> {
    const response = await apiClient.put<ApiResponse<Admin>>(API_ENDPOINTS.PROFILE, data);
    return response.data;
  },

  // Logout
  async logout(): Promise<void> {
    await storageService.clearAll();
  },

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    const token = await storageService.getToken();
    return !!token;
  },

  // Get current user
  async getCurrentUser(): Promise<Admin | null> {
    return await storageService.getUserData();
  },
};
