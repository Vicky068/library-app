import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { ENV } from '../config/env';
import { storageService } from '../utils/storage';


class ApiClient {
  private client: AxiosInstance;

  constructor() {
    console.log('API_BASE_URL:', ENV.API_BASE_URL);
    console.log('API_TIMEOUT:', ENV.API_TIMEOUT);
    
    this.client = axios.create({
      baseURL: ENV.API_BASE_URL || 'http://147.93.159.78:5000/api',
      timeout: parseInt(ENV.API_TIMEOUT) || 30000,
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
    });

    console.log('ApiClient initialized with baseURL:', this.client.defaults.baseURL);

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      async (config) => {
        const token = await storageService.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          await storageService.clearAll();
          // You can emit an event here to navigate to login
        }
        return Promise.reject(this.handleError(error));
      }
    );
  }

  private handleError(error: AxiosError): Error {
    console.error('API Error:', error);
    console.error('Error Response:', error.response);
    console.error('Error Request:', error.request);
    console.error('Error Message:', error.message);
    console.error('Error Config:', error.config);
    
    if (error.response) {
      // Server responded with error
      const message = (error.response.data as any)?.message || 'Server error occurred';
      console.error('Server Error Message:', message);
      return new Error(message);
    } else if (error.request) {
      // Request made but no response
      console.error('No response received. Request details:', error.request);
      return new Error('No response from server. Please check your connection.');
    } else {
      // Something else happened
      console.error('Unexpected error:', error.message);
      return new Error(error.message || 'An unexpected error occurred');
    }
  }

  // HTTP methods
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.get(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.post(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.put(url, data, config);
    return response.data;
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.patch(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.delete(url, config);
    return response.data;
  }

  // Update base URL dynamically if needed
  setBaseURL(baseURL: string) {
    this.client.defaults.baseURL = baseURL;
  }

  // Get current base URL
  getBaseURL(): string | undefined {
    return this.client.defaults.baseURL;
  }
}

export const apiClient = new ApiClient();
