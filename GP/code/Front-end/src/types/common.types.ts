// Using const objects instead of enums for better compatibility
export const UserRole = {
  Student: 0,
  Attendant: 1,
  Admin: 2,
} as const;
export type UserRole = typeof UserRole[keyof typeof UserRole];

export const ReservationStatus = {
  Pending: 0,
  Confirmed: 1,
  Active: 2,      // Verified/Checked-in
  Completed: 3,
  Cancelled: 4,
  NoShow: 5,
} as const;
export type ReservationStatus = typeof ReservationStatus[keyof typeof ReservationStatus];

export const ParkingSlotStatus = {
  Available: 0,
  Reserved: 1,
  Occupied: 2,
  Maintenance: 3,
  Disabled: 4,
} as const;
export type ParkingSlotStatus = typeof ParkingSlotStatus[keyof typeof ParkingSlotStatus];

export const ParkingSlotType = {
  Standard: 0,
  Handicap: 1,
  EVCharging: 2,
} as const;
export type ParkingSlotType = typeof ParkingSlotType[keyof typeof ParkingSlotType];

export const PenaltyStatus = {
  Active: 0,
  Paid: 1,
  Waived: 2,
} as const;
export type PenaltyStatus = typeof PenaltyStatus[keyof typeof PenaltyStatus];

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export interface PaginatedResponse<T> {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  data: T[];
}

export type PaginationResponse<T> = PaginatedResponse<T>;
