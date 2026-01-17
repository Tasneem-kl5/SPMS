import client from './client';
import type { 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse, 
  User, 
  UpdateProfileRequest 
} from '@/types/auth.types';

export const authApi = {
  // Login
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await client.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  // Register
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await client.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  // Get current user profile
  getProfile: async (): Promise<User> => {
    const response = await client.get<User>('/auth/profile');
    return response.data;
  },

  // Update profile
  updateProfile: async (data: UpdateProfileRequest): Promise<{ message: string }> => {
    const response = await client.put<{ message: string }>('/auth/profile', data);
    return response.data;
  },

  // Logout
  logout: async (): Promise<{ message: string }> => {
    const response = await client.post<{ message: string }>('/auth/logout');
    return response.data;
  },
};

