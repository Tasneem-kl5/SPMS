import { PenaltyStatus } from './common.types';

export interface Penalty {
  id: number;
  penaltyId: string;
  studentId: number;
  reservationId?: number;
  reason: string;
  amount: number;
  date: string;
  status: PenaltyStatus;
  paidAt?: string;
  waivedAt?: string;
  waivedReason?: string;
  waivedBy?: string;
  notes?: string;
}

export interface CreatePenaltyRequest {
  studentId: string;
  reservationId?: number;
  reason: string;
  amount: number;
  notes?: string;
}

export interface WaivePenaltyRequest {
  reason: string;
}

export interface PenaltyStatistics {
  totalPenalties: number;
  activePenalties: number;
  paidPenalties: number;
  waivedPenalties: number;
  totalAmount: number;
  totalPaid: number;
  topOffenders: Array<{
    studentId: string;
    name: string;
    penaltyCount: number;
    totalAmount: number;
  }>;
}

export interface Verification {
  verificationId: string;
  timestamp: string;
  method: string;
  isSuccessful: boolean;
  notes?: string;
  reservation: {
    reservationId: string;
    studentName: string;
    studentId: string;
    vehicleNumber: string;
    slotLocation: string;
  };
}

export interface ScanRequest {
  code: string;
  method: 'QR' | 'ID' | 'Manual';
}

export interface VerificationResponse {
  success: boolean;
  message: string;
  alreadyVerified?: boolean;
  verifiedAt?: string;
  reservation?: {
    reservationId: string;
    studentName: string;
    studentId: string;
    vehicleNumber: string;
    vehicleModel?: string;
    vehicleColor?: string;
    slotLocation: string;
    startTime: string;
    endTime: string;
  };
}

