import client from './client';
import type { PaginatedResponse, UserRole } from '@/types/common.types';
import type { ParkingLot } from '@/types/reservation.types';

export const adminApi = {
  // Dashboard stats
  getDashboardStats: async (): Promise<any> => {
    const response = await client.get<any>('/admin/dashboard-stats');
    return response.data;
  },

  // Users management
  getAllUsers: async (role?: UserRole, page: number = 1, pageSize: number = 20): Promise<PaginatedResponse<any>> => {
    const response = await client.get<PaginatedResponse<any>>('/admin/users', {
      params: { role, page, pageSize },
    });
    return response.data;
  },

  updateUserStatus: async (id: string, isActive: boolean): Promise<{ message: string }> => {
    const response = await client.put<{ message: string }>(`/admin/users/${id}/status`, { isActive });
    return response.data;
  },

  // Reports
  getUsageReport: async (startDate?: string, endDate?: string): Promise<any> => {
    const response = await client.get<any>('/admin/reports/usage', {
      params: { startDate, endDate },
    });
    return response.data;
  },

  getPeakHoursReport: async (startDate?: string, endDate?: string): Promise<any> => {
    const response = await client.get<any>('/admin/reports/peak-hours', {
      params: { startDate, endDate },
    });
    return response.data;
  },

  getViolationsReport: async (startDate?: string, endDate?: string): Promise<any> => {
    const response = await client.get<any>('/admin/reports/violations', {
      params: { startDate, endDate },
    });
    return response.data;
  },

  // Parking lots management
  createParkingLot: async (data: any): Promise<ParkingLot> => {
    const response = await client.post<ParkingLot>('/admin/parking-lots', data);
    return response.data;
  },

  getAllParkingLots: async (): Promise<ParkingLot[]> => {
    const response = await client.get<ParkingLot[]>('/admin/parking-lots');
    return response.data;
  },

  getParkingLotById: async (id: number): Promise<any> => {
    const response = await client.get<any>(`/admin/parking-lots/${id}`);
    return response.data;
  },

  updateParkingLot: async (id: number, data: any): Promise<{ message: string }> => {
    const response = await client.put<{ message: string }>(`/admin/parking-lots/${id}`, data);
    return response.data;
  },

  // Attendants
  createAttendant: async (data: any): Promise<any> => {
    const response = await client.post<any>('/admin/attendants', data);
    return response.data;
  },

  // Activity log
  getActivityLog: async (page: number = 1, pageSize: number = 50): Promise<any> => {
    const response = await client.get<any>('/admin/activity-log', {
      params: { page, pageSize },
    });
    return response.data;
  },
};

