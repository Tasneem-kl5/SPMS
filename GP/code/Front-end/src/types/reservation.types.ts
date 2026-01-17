import type { ReservationStatus, ParkingSlotStatus, ParkingSlotType } from './common.types';

export interface Reservation {
  id: number;
  reservationId: string;
  studentId: number;
  parkingSlotId: number;
  slotLocation: string;
  startTime: string;
  endTime: string;
  status: ReservationStatus;
  qrCode: string;
  isVerified: boolean;
  createdAt: string;
  lastModifiedAt?: string;
}

export interface CreateReservationRequest {
  parkingSlotId: number;
  startTime: string;
  endTime: string;
}

export interface ReservationResponseDto {
  id: number;
  reservationId: string;
  parkingSlotId: number;
  slotLocation: string;
  startTime: string;
  endTime: string;
  status: ReservationStatus;
  qrCode: string;
  isVerified: boolean;
  createdAt: string;
}

export interface ParkingSlot {
  id: number;
  slotId: string;
  parkingLotId: number;
  parkingLotName: string;
  location: string;
  type: ParkingSlotType;
  status: ParkingSlotStatus;
  floor: number;
  section: string;
  isActive: boolean;
}

export interface ParkingSlotDto {
  id: number;
  slotId: string;
  location: string;
  type: ParkingSlotType;
  status: ParkingSlotStatus;
  floor: number;
  section: string;
  parkingLotName: string;
  parkingLotId: number;
  // Map coordinates
  mapX: number;
  mapY: number;
  mapWidth: number;
  mapHeight: number;
  mapRotation: number;
}

export interface ParkingLot {
  id: number;
  lotId: string;
  name: string;
  location: string;
  latitude: number;
  longitude: number;
  totalSlots: number;
  description?: string;
  isActive: boolean;
  createdAt: string;
  availableSlots?: number;
  occupiedSlots?: number;
  // Map dimensions
  mapWidth: number;
  mapHeight: number;
  mapBackgroundColor?: string;
}

export interface CreateParkingSlotRequest {
  slotId: string;
  parkingLotId: number;
  location: string;
  type: ParkingSlotType;
  floor: number;
  section: string;
}

export interface UpdateParkingSlotRequest {
  status?: ParkingSlotStatus;
  isActive?: boolean;
}

