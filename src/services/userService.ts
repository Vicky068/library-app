import { apiClient } from './apiClient';
import { API_ENDPOINTS } from '../constants';
import { User, ApiResponse } from '../types';

export const userService = {
  // Get all users
  async getUsers(): Promise<User[]> {
    const response = await apiClient.get<ApiResponse<User[]>>(API_ENDPOINTS.USERS);
    return response.data;
  },

  // Get user by ID
  async getUserById(id: string): Promise<User> {
    const response = await apiClient.get<ApiResponse<User>>(API_ENDPOINTS.USER_BY_ID(id));
    return response.data;
  },

  // Search users by name
  async searchUsers(query: string): Promise<User[]> {
    const response = await apiClient.get<ApiResponse<User[]>>(
      `${API_ENDPOINTS.USERS_SEARCH}?name=${encodeURIComponent(query)}`
    );
    return response.data;
  },

  // Create user
  async createUser(userData: Partial<User>, photoUri?: string): Promise<User> {
    const formData = new FormData();
    
    // Append text fields
    if (userData.name) formData.append('name', userData.name);
    if (userData.contact) formData.append('contact', userData.contact);
    if (userData.email) formData.append('email', userData.email);
    if (userData.address) formData.append('address', userData.address);
    if (userData.seatNumber) formData.append('seatNumber', userData.seatNumber);
    if (userData.planId) formData.append('planId', userData.planId as string);
    
    // Append photo if provided
    if (photoUri) {
      const filename = photoUri.split('/').pop() || 'photo.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      
      formData.append('photo', {
        uri: photoUri,
        name: filename,
        type: type,
      } as any);
    }
    
    const response = await apiClient.post<ApiResponse<User>>(
      API_ENDPOINTS.USERS_CREATE, 
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  // Update user
  async updateUser(id: string, userData: Partial<User>, photoUri?: string): Promise<User> {
    const formData = new FormData();
    
    // Append text fields
    if (userData.name) formData.append('name', userData.name);
    if (userData.contact) formData.append('contact', userData.contact);
    if (userData.email !== undefined) formData.append('email', userData.email || '');
    if (userData.parentName !== undefined) formData.append('parentName', userData.parentName || '');
    if (userData.parentContact !== undefined) formData.append('parentContact', userData.parentContact || '');
    if (userData.permanentAddress !== undefined) formData.append('permanentAddress', userData.permanentAddress || '');
    if (userData.localAddress !== undefined) formData.append('localAddress', userData.localAddress || '');
    if (userData.documentNumber !== undefined) formData.append('documentNumber', userData.documentNumber || '');
    if (userData.seatNumber !== undefined) formData.append('seatNumber', userData.seatNumber || '');
    if (userData.joinDate) formData.append('joinDate', userData.joinDate);
    if (userData.shift) formData.append('shift', userData.shift);
    
    // Append photo if provided
    if (photoUri) {
      const filename = photoUri.split('/').pop() || 'photo.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      
      formData.append('photo', {
        uri: photoUri,
        name: filename,
        type: type,
      } as any);
    }
    
    const response = await apiClient.put<ApiResponse<User>>(
      API_ENDPOINTS.USER_BY_ID(id), 
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  // Delete user
  async deleteUser(id: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.USER_BY_ID(id));
  },
  
  // Set user active/inactive
  async setActive(id: string, isActive: boolean): Promise<User> {
    const response = await apiClient.put<ApiResponse<User>>(API_ENDPOINTS.USER_BY_ID(id), { isActive });
    return response.data;
  },

  // Assign plan to user
  async assignPlan(
    userId: string, 
    planId: string, 
    paymentMode: string = 'CASH',
    customPrice?: number,
    discount?: number,
    offerDescription?: string,
    durationMonths?: number
  ): Promise<User> {
    const response = await apiClient.post<ApiResponse<User>>(
      `/users/${userId}/assign-plan`,
      { 
        planId, 
        paymentMode,
        customPrice,
        discount,
        offerDescription,
        durationMonths
      }
    );
    return response.data;
  },

  // Get user's plan history
  async getPlanHistory(userId: string): Promise<any[]> {
    const response = await apiClient.get<ApiResponse<any[]>>(
      `/users/${userId}/plan-history`
    );
    return response.data;
  },

  // Get user's payment history
  async getUserPayments(userId: string): Promise<any[]> {
    const response = await apiClient.get<ApiResponse<any[]>>(
      `/users/${userId}/payments`
    );
    return response.data;
  },

  // Upload document for user
  async uploadDocument(userId: string, documentUri: string): Promise<any> {
    const formData = new FormData();
    
    const filename = documentUri.split('/').pop() || 'document';
    const fileExtension = filename.split('.').pop() || 'pdf';
    
    formData.append('document', {
      uri: documentUri,
      name: filename,
      type: `application/${fileExtension}`,
    } as any);

    const response = await apiClient.post<ApiResponse<any>>(
      `/users/${userId}/documents`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  // Get user documents
  async getUserDocuments(userId: string): Promise<any[]> {
    const response = await apiClient.get<ApiResponse<any[]>>(
      `/users/${userId}/documents`
    );
    return response.data;
  },

  // Delete user document
  async deleteDocument(userId: string, documentId: string): Promise<void> {
    await apiClient.delete(`/users/${userId}/documents/${documentId}`);
  },
};
