import { UserRole } from './common.types';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  studentId: string;
  vehicleNumber: string;
  vehicleModel?: string;
  vehicleColor?: string;
  phoneNumber?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  userId?: string;
  fullName?: string;
  email?: string;
  role?: UserRole;
  expiresAt?: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
  roleData?: StudentProfile | AttendantProfile | AdminProfile;
}

export interface StudentProfile {
  id: number;
  userId: string;
  studentId: string;
  vehicleNumber: string;
  vehicleModel?: string;
  vehicleColor?: string;
  totalReservations: number;
  noShowCount: number;
}

export interface AttendantProfile {
  id: number;
  userId: string;
  attendantId: string;
  shift: string;
  assignedZone?: string;
  hireDate: string;
}

export interface AdminProfile {
  id: number;
  userId: string;
  adminId: string;
  accessLevel: number;
  lastModifiedAt: string;
}

export interface UpdateProfileRequest {
  fullName?: string;
  phoneNumber?: string;
}

