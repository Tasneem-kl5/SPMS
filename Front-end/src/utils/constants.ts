export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5253/api';
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Smart Parking Management System';
export const APP_VERSION = import.meta.env.VITE_APP_VERSION || '1.0.0';

// Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'spms_token',
  USER: 'spms_user',
  THEME: 'spms_theme',
} as const;

// Time Constants
export const TIME_CONSTANTS = {
  CANCELLATION_WINDOW_MINUTES: 60,
  REMINDER_MINUTES_BEFORE: 30,
  NO_SHOW_GRACE_PERIOD_MINUTES: 15,
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
} as const;

// Status Colors
export const STATUS_COLORS = {
  RESERVATION: {
    Pending: 'orange',
    Confirmed: 'blue',
    Cancelled: 'red',
    Completed: 'green',
    NoShow: 'volcano',
  },
  PENALTY: {
    Active: 'red',
    Paid: 'green',
    Waived: 'blue',
  },
  SLOT: {
    Available: 'green',
    Reserved: 'orange',
    Occupied: 'red',
    Maintenance: 'volcano',
    Disabled: 'default',
  },
} as const;

// Roles
export const ROLE_NAMES = {
  0: 'Student',
  1: 'Attendant',
  2: 'Admin',
} as const;

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile',
  
  // Student Routes
  STUDENT_DASHBOARD: '/student/dashboard',
  BOOK_PARKING: '/student/book-parking',
  MY_RESERVATIONS: '/student/my-reservations',
  MY_PENALTIES: '/student/my-penalties',
  
  // Attendant Routes
  ATTENDANT_DASHBOARD: '/attendant/dashboard',
  ATTENDANT_SCANNER: '/attendant/scanner',
  ATTENDANT_VERIFICATION_HISTORY: '/attendant/verification-history',
  
  // Admin Routes
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_USERS: '/admin/users',
  ADMIN_PARKING_LOTS: '/admin/parking-lots',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_PENALTIES: '/admin/penalties',
  ADMIN_ACTIVITY_LOG: '/admin/activity-log',
} as const;

