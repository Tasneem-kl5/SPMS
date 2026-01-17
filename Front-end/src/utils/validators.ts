export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): { valid: boolean; message?: string } => {
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one special character' };
  }
  return { valid: true };
};

export const validateStudentId = (studentId: string): boolean => {
  // Student ID should be numeric and 6 digits
  return /^\d{6}$/.test(studentId);
};

export const validateVehicleNumber = (vehicleNumber: string): boolean => {
  // Simple validation - at least 4 characters
  return vehicleNumber.length >= 4;
};

export const validatePhoneNumber = (phone: string): boolean => {
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');
  // Check if it's 10 digits
  return cleaned.length === 10;
};

export const validateTimeRange = (startTime: Date | string, endTime: Date | string): { valid: boolean; message?: string } => {
  const start = new Date(startTime);
  const end = new Date(endTime);
  const now = new Date();
  
  if (start >= end) {
    return { valid: false, message: 'End time must be after start time' };
  }
  
  if (start < now) {
    return { valid: false, message: 'Start time cannot be in the past' };
  }
  
  const minDuration = 30 * 60 * 1000; // 30 minutes in milliseconds
  if (end.getTime() - start.getTime() < minDuration) {
    return { valid: false, message: 'Reservation must be at least 30 minutes' };
  }
  
  const maxDuration = 24 * 60 * 60 * 1000; // 24 hours
  if (end.getTime() - start.getTime() > maxDuration) {
    return { valid: false, message: 'Reservation cannot exceed 24 hours' };
  }
  
  return { valid: true };
};

export const validateAmount = (amount: number): { valid: boolean; message?: string } => {
  if (amount <= 0) {
    return { valid: false, message: 'Amount must be greater than 0' };
  }
  if (amount > 1000) {
    return { valid: false, message: 'Amount cannot exceed $1000' };
  }
  return { valid: true };
};

