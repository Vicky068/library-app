import { apiClient } from './apiClient';
import { API_ENDPOINTS } from '../constants';
import { Plan, ApiResponse } from '../types';

export const planService = {
  // Get all plans
  async getPlans(): Promise<Plan[]> {
    const response = await apiClient.get<ApiResponse<Plan[]>>(API_ENDPOINTS.PLANS);
    return response.data;
  },

  // Get plan by ID
  async getPlanById(id: string): Promise<Plan> {
    const response = await apiClient.get<ApiResponse<Plan>>(API_ENDPOINTS.PLAN_BY_ID(id));
    return response.data;
  },

  // Create plan
  async createPlan(planData: Partial<Plan>): Promise<Plan> {
    const response = await apiClient.post<ApiResponse<Plan>>(API_ENDPOINTS.PLANS_CREATE, planData);
    return response.data;
  },

  // Update plan
  async updatePlan(id: string, planData: Partial<Plan>): Promise<Plan> {
    const response = await apiClient.put<ApiResponse<Plan>>(API_ENDPOINTS.PLAN_BY_ID(id), planData);
    return response.data;
  },

  // Delete plan
  async deletePlan(id: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.PLAN_BY_ID(id));
  },
};
