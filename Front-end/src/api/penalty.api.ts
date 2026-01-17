import client from './client';
import type { 
  Penalty, 
  CreatePenaltyRequest, 
  WaivePenaltyRequest, 
  PenaltyStatistics 
} from '@/types/penalty.types';
import type { PaginatedResponse, PenaltyStatus } from '@/types/common.types';

export const penaltyApi = {
  // Get my penalties (Student)
  getMyPenalties: async (): Promise<Penalty[]> => {
    const response = await client.get<Penalty[]>('/penalty/my-penalties');
    return response.data;
  },

  // Get all penalties (Admin)
  getAllPenalties: async (
    status?: PenaltyStatus,
    startDate?: string,
    endDate?: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResponse<Penalty>> => {
    const response = await client.get<PaginatedResponse<Penalty>>('/penalty', {
      params: { status, startDate, endDate, page, pageSize },
    });
    return response.data;
  },

  // Create penalty (Attendant/Admin)
  createPenalty: async (data: CreatePenaltyRequest): Promise<any> => {
    const response = await client.post<any>('/penalty', data);
    return response.data;
  },

  // Get penalty by ID
  getPenaltyById: async (id: number): Promise<Penalty> => {
    const response = await client.get<Penalty>(`/penalty/${id}`);
    return response.data;
  },

  // Waive penalty (Admin)
  waivePenalty: async (id: number, data: WaivePenaltyRequest): Promise<{ message: string }> => {
    const response = await client.put<{ message: string }>(`/penalty/${id}/waive`, data);
    return response.data;
  },

  // Mark as paid (Admin)
  markAsPaid: async (id: number): Promise<{ message: string }> => {
    const response = await client.put<{ message: string }>(`/penalty/${id}/mark-paid`);
    return response.data;
  },

  // Get penalty statistics (Admin)
  getStatistics: async (): Promise<PenaltyStatistics> => {
    const response = await client.get<PenaltyStatistics>('/penalty/statistics');
    return response.data;
  },
};

