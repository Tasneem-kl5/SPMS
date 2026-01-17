import client from './client';

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  relatedEntityType?: string;
  relatedEntityId?: number;
}

export interface UnreadCountResponse {
  count: number;
}

export const notificationApi = {
  // Get notifications with pagination
  getNotifications: async (page: number = 1, pageSize: number = 20): Promise<Notification[]> => {
    const response = await client.get<Notification[]>('/notification', {
      params: { page, pageSize }
    });
    return response.data;
  },

  // Get unread count
  getUnreadCount: async (): Promise<UnreadCountResponse> => {
    const response = await client.get<UnreadCountResponse>('/notification/unread-count');
    return response.data;
  },

  // Mark notification as read
  markAsRead: async (id: number): Promise<{ message: string }> => {
    const response = await client.put<{ message: string }>(`/notification/${id}/read`);
    return response.data;
  },

  // Mark all notifications as read
  markAllAsRead: async (): Promise<{ message: string }> => {
    const response = await client.put<{ message: string }>('/notification/mark-all-read');
    return response.data;
  },

  // Delete notification
  deleteNotification: async (id: number): Promise<{ message: string }> => {
    const response = await client.delete<{ message: string }>(`/notification/${id}`);
    return response.data;
  },
};

