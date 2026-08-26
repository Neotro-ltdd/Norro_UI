import { axiosClient, ApiResponseEnvelope } from './axiosClient';

export interface UpdateProfilePayload {
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  jobTitle?: string;
  department?: string;
  avatarUrl?: string;
}

export interface UserApiDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  tenantId: string;
  avatarUrl?: string;
  lockoutEnabled: boolean;
  lockoutEnd?: string;
}

export interface UserActivityLogApiDto {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  module: string;
  ipAddress: string;
  timestamp: string;
}

export interface CreateUserPayload {
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export const fetchCurrentUserProfileApi = async (): Promise<UserApiDto | null> => {
  try {
    const response = await axiosClient.get<ApiResponseEnvelope<any>>('/auth/me');
    if (response.data?.success && response.data?.data) {
      const d = response.data.data;
      return {
        id: d.id,
        firstName: d.firstName || '',
        lastName: d.lastName || '',
        email: d.email || '',
        role: d.role || 'QuantitySurveyor',
        tenantId: d.tenantId || '',
        avatarUrl: d.avatarUrl || '',
        lockoutEnabled: false
      };
    }
    return null;
  } catch (error) {
    console.error('Failed to fetch current user profile via /auth/me:', error);
    return null;
  }
};

export const updateUserProfileApi = async (payload: UpdateProfilePayload): Promise<any> => {
  const response = await axiosClient.put<ApiResponseEnvelope<any>>('/users/profile', payload);
  return response.data.data;
};

export const uploadProfilePictureApi = async (file: File): Promise<{ userId: string; avatarUrl: string }> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await axiosClient.post<ApiResponseEnvelope<{ userId: string; avatarUrl: string }>>(
    '/users/profile-picture',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  );

  return response.data.data;
};

export const fetchUsersApi = async (): Promise<UserApiDto[]> => {
  const response = await axiosClient.get<ApiResponseEnvelope<{ items: UserApiDto[] }>>('/users');
  return response.data.data?.items || [];
};

export const createUserApi = async (payload: CreateUserPayload): Promise<any> => {
  const response = await axiosClient.post<ApiResponseEnvelope<any>>('/users', payload);
  return response.data.data;
};

export const updateUserApi = async (id: string, payload: { firstName: string; lastName: string; role: string }): Promise<any> => {
  const response = await axiosClient.put<ApiResponseEnvelope<any>>(`/users/${id}`, payload);
  return response.data.data;
};

export const toggleUserStatusApi = async (id: string, lockout: boolean): Promise<boolean> => {
  const response = await axiosClient.post<ApiResponseEnvelope<string>>(`/users/${id}/toggle-status`, { lockout });
  return response.data?.success ?? false;
};

export const fetchUserActivityLogsApi = async (): Promise<UserActivityLogApiDto[]> => {
  const response = await axiosClient.get<ApiResponseEnvelope<UserActivityLogApiDto[]>>('/users/activity-logs');
  return response.data.data || [];
};

export const createUserActivityLogApi = async (payload: {
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  module: string;
  ipAddress?: string;
}): Promise<UserActivityLogApiDto> => {
  const response = await axiosClient.post<ApiResponseEnvelope<UserActivityLogApiDto>>('/users/activity-logs', payload);
  return response.data.data;
};
