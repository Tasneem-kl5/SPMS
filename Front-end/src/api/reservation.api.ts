import client from './client';
import type { 
  CreateReservationRequest, 
  ReservationResponseDto,
  ParkingSlotDto 
} from '@/types/reservation.types';

export const reservationApi = {
  // Get available slots
  getAvailableSlots: async (startTime: string, endTime: string): Promise<ParkingSlotDto[]> => {
    const response = await client.get<ParkingSlotDto[]>('/reservation/available', {
      params: { startTime, endTime },
    });
    return response.data;
  },

  // Create reservation
  createReservation: async (data: CreateReservationRequest): Promise<ReservationResponseDto> => {
    const response = await client.post<ReservationResponseDto>('/reservation', data);
    return response.data;
  },

  // Get my reservations
  getMyReservations: async (): Promise<ReservationResponseDto[]> => {
    const response = await client.get<ReservationResponseDto[]>('/reservation/my-reservations');
    return response.data;
  },

  // Get reservation by ID
  getReservationById: async (id: number): Promise<ReservationResponseDto> => {
    const response = await client.get<ReservationResponseDto>(`/reservation/${id}`);
    return response.data;
  },

  // Cancel reservation
  cancelReservation: async (id: number, reason?: string): Promise<{ message: string }> => {
    const response = await client.delete<{ message: string }>(`/reservation/${id}`, {
      data: { reason },
    });
    return response.data;
  },

  // Get active reservations (Admin/Attendant)
  getActiveReservations: async (): Promise<any[]> => {
    const response = await client.get<any[]>('/reservation/active');
    return response.data;
  },
};

