import client from './client';
import type { ScanRequest, VerificationResponse, Verification } from '@/types/penalty.types';
import type { PaginatedResponse } from '@/types/common.types';

export const verificationApi = {
  // Scan reservation (Attendant)
  scanReservation: async (data: ScanRequest): Promise<VerificationResponse> => {
    const response = await client.post<VerificationResponse>('/verification/scan', data);
    return response.data;
  },

  // Get today's report
  getTodayReport: async (): Promise<any> => {
    const response = await client.get<any>('/verification/today');
    return response.data;
  },

  // Get attendant schedule
  getSchedule: async (): Promise<any> => {
    const response = await client.get<any>('/verification/schedule');
    return response.data;
  },

  // Get verification history
  getHistory: async (page: number = 1, pageSize: number = 20): Promise<PaginatedResponse<Verification>> => {
    const response = await client.get<PaginatedResponse<Verification>>('/verification/history', {
      params: { page, pageSize },
    });
    return response.data;
  },
};

