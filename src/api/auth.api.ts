import axiosInstance from '@/config/axios.config';
import { API } from '@/constants/apiEndpoints';
import type { ApiResponse, User } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export const authApi = {
  login: async (payload: LoginPayload): Promise<ApiResponse<AuthTokens>> => {
    const { data } = await axiosInstance.post(API.AUTH.LOGIN, payload);
    return data;
  },

  logout: async (): Promise<void> => {
    await axiosInstance.post(API.AUTH.LOGOUT);
  },

  refreshToken: async (refreshToken: string): Promise<ApiResponse<AuthTokens>> => {
    const { data } = await axiosInstance.post(API.AUTH.REFRESH_TOKEN, { refreshToken });
    return data;
  },

  getMe: async (): Promise<ApiResponse<User>> => {
    const { data } = await axiosInstance.get(API.AUTH.ME);
    return data;
  },
};
