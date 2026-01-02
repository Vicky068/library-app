import { apiClient } from './apiClient';

export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: 'user' | 'plan' | 'payment' | 'invoice' | 'system';
  action: 'created' | 'updated' | 'deleted';
  referenceId?: string;
  adminId: string;
  adminName: string;
  isRead: boolean;
  metadata: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationsResponse {
  notifications: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  unreadCount: number;
}

class NotificationService {
  async getNotifications(page = 1, limit = 50, isRead?: boolean, type?: string) {
    try {
      const params: any = { page, limit };
      if (isRead !== undefined) params.isRead = isRead;
      if (type) params.type = type;

      const response = await apiClient.get<NotificationsResponse>('/notifications', { params });
      return response;
    } catch (error) {
      throw error;
    }
  }

  async getUnreadCount() {
    try {
      const response = await apiClient.get<{ unreadCount: number }>('/notifications/unread-count');
      return response.unreadCount;
    } catch (error) {
      throw error;
    }
  }

  async getNotificationById(id: string) {
    try {
      const response = await apiClient.get<Notification>(`/notifications/${id}`);
      return response;
    } catch (error) {
      throw error;
    }
  }

  async markAsRead(id: string) {
    try {
      const response = await apiClient.put<Notification>(`/notifications/${id}/read`);
      return response;
    } catch (error) {
      throw error;
    }
  }

  async markAllAsRead() {
    try {
      const response = await apiClient.put<{ message: string; modifiedCount: number }>('/notifications/mark-all-read');
      return response;
    } catch (error) {
      throw error;
    }
  }

  async deleteNotification(id: string) {
    try {
      const response = await apiClient.delete<{ message: string }>(`/notifications/${id}`);
      return response;
    } catch (error) {
      throw error;
    }
  }

  async deleteAllRead() {
    try {
      const response = await apiClient.delete<{ message: string; deletedCount: number }>('/notifications/delete-all-read');
      return response;
    } catch (error) {
      throw error;
    }
  }
}

export const notificationService = new NotificationService();
