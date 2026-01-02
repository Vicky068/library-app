import { apiClient } from './apiClient';
import { API_ENDPOINTS } from '../constants';
import { Payment, Invoice, ApiResponse } from '../types';

export const paymentService = {
  // Get all payments
  async getPayments(): Promise<Payment[]> {
    const response = await apiClient.get<ApiResponse<Payment[]>>(API_ENDPOINTS.PAYMENTS);
    return response.data;
  },

  // Get payment by ID
  async getPaymentById(id: string): Promise<Payment> {
    const response = await apiClient.get<ApiResponse<Payment>>(API_ENDPOINTS.PAYMENT_BY_ID(id));
    return response.data;
  },

  // Get payments by user
  async getPaymentsByUser(userId: string): Promise<Payment[]> {
    const response = await apiClient.get<ApiResponse<Payment[]>>(API_ENDPOINTS.PAYMENTS_BY_USER(userId));
    return response.data;
  },

  // Create payment
  async createPayment(paymentData: {
    userId: string;
    planId: string;
    paymentMode: 'CASH' | 'UPI' | 'CARD';
    customPrice?: number;
    discount?: number;
    offerDescription?: string;
    durationMonths?: number;
  }): Promise<Payment> {
    const response = await apiClient.post<ApiResponse<Payment>>(API_ENDPOINTS.PAYMENTS_CREATE, paymentData);
    return response.data;
  },

  // Delete payment
  async deletePayment(id: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.PAYMENT_BY_ID(id));
  },

  // Get all invoices
  async getInvoices(): Promise<Invoice[]> {
    const response = await apiClient.get<ApiResponse<Invoice[]>>(API_ENDPOINTS.INVOICES);
    return response.data;
  },

  // Get invoice by ID
  async getInvoiceById(id: string): Promise<Invoice> {
    const response = await apiClient.get<ApiResponse<Invoice>>(API_ENDPOINTS.INVOICE_BY_ID(id));
    return response.data;
  },

  // Get invoices by user
  async getInvoicesByUser(userId: string): Promise<Invoice[]> {
    const response = await apiClient.get<ApiResponse<Invoice[]>>(API_ENDPOINTS.INVOICES_BY_USER(userId));
    return response.data;
  },

  // Create invoice for next month (only requires userId)
  async createInvoice(userId: string): Promise<Invoice> {
    const response = await apiClient.post<ApiResponse<Invoice>>(API_ENDPOINTS.INVOICES_CREATE, { userId });
    return response.data;
  },

  // Delete invoice
  async deleteInvoice(id: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.INVOICE_BY_ID(id));
  },
};
