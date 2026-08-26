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

// Registration response — no longer returns a token
export interface RegisterResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  requiresEmailVerification: boolean;
}

// Verify email response — returns a JWT token
export interface VerifyEmailResponse {
  token: string;
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber: string;
  avatarUrl: string;
  role: string;
}

export const loginApi = async (payload: LoginPayload): Promise<ApiResponseEnvelope<{ token: string }>> => {
  const response = await axiosClient.post<ApiResponseEnvelope<{ token: string }>>('/auth/login', payload);
  if (response.data?.data?.token) {
    localStorage.setItem('norro_auth_token', response.data.data.token);
  }
  return response.data;
};

export const registerApi = async (payload: RegisterPayload): Promise<ApiResponseEnvelope<RegisterResponse>> => {
  const response = await axiosClient.post<ApiResponseEnvelope<RegisterResponse>>('/auth/register', payload);
  // No token returned — user must verify email first
  return response.data;
};

export const verifyEmailApi = async (email: string, otp: string): Promise<ApiResponseEnvelope<VerifyEmailResponse>> => {
  const response = await axiosClient.post<ApiResponseEnvelope<VerifyEmailResponse>>('/auth/verify-email', { email, otp });
  if (response.data?.data?.token) {
    localStorage.setItem('norro_auth_token', response.data.data.token);
  }
  return response.data;
};

export const resendVerificationApi = async (email: string): Promise<ApiResponseEnvelope<string>> => {
  const response = await axiosClient.post<ApiResponseEnvelope<string>>('/auth/resend-verification', { email });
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

export const forgotPasswordApi = async (email: string): Promise<ApiResponseEnvelope<string>> => {
  const response = await axiosClient.post<ApiResponseEnvelope<string>>('/auth/forgot-password', { email });
  return response.data;
};

export const resetPasswordApi = async (email: string, token: string, newPassword: string): Promise<ApiResponseEnvelope<string>> => {
  const response = await axiosClient.post<ApiResponseEnvelope<string>>('/auth/reset-password', {
    email,
    token,
    newPassword
  });
  return response.data;
};
