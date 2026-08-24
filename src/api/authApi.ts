import { axiosClient, ApiResponseEnvelope } from './axiosClient';

// Re-export ApiResponseEnvelope as ApiResponse for backward compatibility
export type ApiResponse<T> = ApiResponseEnvelope<T>;

export interface RegisterPayload {
  accountType: 'Individual' | 'Company';
  companyName?: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UserProfileData {
  email: string;
  role: string;
  tenantId: string;
  claims: Array<{ type: string; value: string }>;
}

export const loginApi = async (payload: LoginPayload): Promise<ApiResponseEnvelope<{ token: string }>> => {
  const response = await axiosClient.post<ApiResponseEnvelope<{ token: string }>>('/auth/login', payload);
  if (response.data?.data?.token) {
    localStorage.setItem('norro_auth_token', response.data.data.token);
  }
  return response.data;
};

export const registerApi = async (payload: RegisterPayload): Promise<ApiResponseEnvelope<{ token: string }>> => {
  const response = await axiosClient.post<ApiResponseEnvelope<{ token: string }>>('/auth/register', payload);
  if (response.data?.data?.token) {
    localStorage.setItem('norro_auth_token', response.data.data.token);
  }
  return response.data;
};

export const logoutApi = async (): Promise<ApiResponseEnvelope<string>> => {
  localStorage.removeItem('norro_auth_token');
  const response = await axiosClient.post<ApiResponseEnvelope<string>>('/auth/logout');
  return response.data;
};

export const getMeApi = async (): Promise<ApiResponseEnvelope<UserProfileData>> => {
  // No need to manually set Authorization header — axiosClient interceptor handles it
  const response = await axiosClient.get<ApiResponseEnvelope<UserProfileData>>('/auth/me');
  return response.data;
};
