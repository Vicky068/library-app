export interface Document {
  _id: string;
  filename: string;
  originalName: string;
  path: string;
  size: number;
  mimetype: string;
  uploadedAt: string;
}

export interface User {
  _id: string;
  name: string;
  contact: string;
  email?: string;
  parentName?: string;
  parentContact?: string;
  permanentAddress?: string;
  localAddress?: string;
  documentNumber?: string;
  photo?: string;
  documents?: Document[];
  seatNumber?: string;
  planId?: Plan | string;
  planStartDate?: string;
  planEndDate?: string;
  currentPlanPrice?: number;
  currentPlanDiscount?: number;
  currentPlanFinalPrice?: number;
  currentPlanOffer?: string;
  currentPlanDuration?: number;
  isActive: boolean;
  joinDate?: string;
  shift?: string;
  createdAt: string;
}

export interface Admin {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
}

export interface Plan {
  _id: string;
  planName: string;
  seatType: 'REGULAR' | 'PREMIUM' | 'SILENT';
  durationInDays: number;
  price: number;
  totalSeats: number;
  availableSeats: number;
  createdAt: string;
}

export interface Payment {
  _id: string;
  userId: User | string;
  planId: Plan | string;
  amount: number;
  originalPrice?: number;
  discount?: number;
  finalAmount?: number;
  offerDescription?: string;
  durationMonths?: number;
  paymentMode: 'CASH' | 'UPI' | 'CARD';
  status: 'PAID' | 'PENDING';
  invoiceId: Invoice | string;
  paidAt: string;
}

export interface Invoice {
  _id: string;
  invoiceNumber: string;
  userId: User | string;
  planId: Plan | string;
  amount: number;
  originalPrice?: number;
  discount?: number;
  finalAmount?: number;
  offerDescription?: string;
  durationMonths?: number;
  issuedDate: string;
}

export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: 'payment' | 'invoice' | 'plan' | 'user' | 'system';
  isRead: boolean;
  relatedId?: string;
  relatedModel?: 'Payment' | 'Invoice' | 'Plan' | 'User';
  adminId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  admin: Admin;
}

export interface ApiError {
  message: string;
  status?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  count?: number;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
