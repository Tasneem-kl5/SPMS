import client from './client';
import type { 
  ParkingSlotDto, 
  ParkingLot,
  CreateParkingSlotRequest, 
  UpdateParkingSlotRequest
} from '@/types/reservation.types';
import type { ParkingSlotStatus, ParkingSlotType } from '@/types/common.types';

export const parkingSlotApi = {
  // Get all slots with filters
  getAllSlots: async (
    status?: ParkingSlotStatus,
    type?: ParkingSlotType,
    lotId?: number
  ): Promise<ParkingSlotDto[]> => {
    const response = await client.get<ParkingSlotDto[]>('/parkingslot', {
      params: { status, type, lotId },
    });
    return response.data;
  },

  // Get slots for map
  getSlotsForMap: async (): Promise<any[]> => {
    const response = await client.get<any[]>('/parkingslot/map');
    return response.data;
  },

  // Get all parking lots with map info
  getParkingLots: async (): Promise<ParkingLot[]> => {
    const response = await client.get<ParkingLot[]>('/parkingslot/lots');
    return response.data;
  },

  // Get slots by parking lot ID
  getSlotsByLotId: async (lotId: number): Promise<ParkingSlotDto[]> => {
    const response = await client.get<ParkingSlotDto[]>(`/parkingslot/lot/${lotId}`);
    return response.data;
  },

  // Get nearest slot
  getNearestSlot: async (latitude: number, longitude: number): Promise<ParkingSlotDto> => {
    const response = await client.get<ParkingSlotDto>('/parkingslot/nearest', {
      params: { latitude, longitude },
    });
    return response.data;
  },

  // Add slot (Admin)
  addSlot: async (data: CreateParkingSlotRequest): Promise<ParkingSlotDto> => {
    const response = await client.post<ParkingSlotDto>('/parkingslot', data);
    return response.data;
  },

  // Get slot by ID
  getSlotById: async (id: number): Promise<ParkingSlotDto> => {
    const response = await client.get<ParkingSlotDto>(`/parkingslot/${id}`);
    return response.data;
  },

  // Update slot (Admin)
  updateSlot: async (id: number, data: UpdateParkingSlotRequest): Promise<{ message: string }> => {
    const response = await client.put<{ message: string }>(`/parkingslot/${id}`, data);
    return response.data;
  },

  // Delete/disable slot (Admin)
  deleteSlot: async (id: number): Promise<{ message: string }> => {
    const response = await client.delete<{ message: string }>(`/parkingslot/${id}`);
    return response.data;
  },
};

