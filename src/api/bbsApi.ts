import { axiosClient, ApiResponseEnvelope } from './axiosClient';
import { BarBendingScheduleItem } from '../types/takingOffTypes';

export interface CreateBbsItemRequest {
  takingOffItemId?: string;
  barMark: string;
  barDiameter: number;
  shapeCode: number;
  numberOfMembers: number;
  barsPerMember: number;
  dimensionA: number;
  dimensionB: number;
  dimensionC: number;
  dimensionD: number;
  dimensionE: number;
  scheduleName: string;
  shapeLabel: string;
  actualNoPerStockBar: number;
  stockBarLength: number;
}

export const fetchBbsItemsApi = async (projectId: string): Promise<BarBendingScheduleItem[]> => {
  try {
    const response = await axiosClient.get<ApiResponseEnvelope<any>>(`/projects/${projectId}/bbs`);
    if (response.data?.success && response.data?.data) {
      if (Array.isArray(response.data.data)) {
        return response.data.data;
      }
      if (Array.isArray(response.data.data.items)) {
        return response.data.data.items;
      }
    }
    return [];
  } catch (error) {
    console.error('Failed to fetch BBS items:', error);
    return [];
  }
};

export const saveBbsItemApi = async (projectId: string, request: CreateBbsItemRequest): Promise<BarBendingScheduleItem | null> => {
  try {
    const response = await axiosClient.post<ApiResponseEnvelope<BarBendingScheduleItem>>(`/projects/${projectId}/bbs`, request);
    if (response.data?.success && response.data?.data) {
      return response.data.data;
    }
    return null;
  } catch (error) {
    console.error('Failed to save BBS item:', error);
    return null;
  }
};

export const deleteBbsItemApi = async (projectId: string, id: string): Promise<boolean> => {
  try {
    const response = await axiosClient.delete<ApiResponseEnvelope<any>>(`/projects/${projectId}/bbs/${id}`);
    return response.data?.success ?? false;
  } catch (error) {
    console.error('Failed to delete BBS item:', error);
    return false;
  }
};

export const fetchCuttingOptimizationHistoryApi = async (projectId: string): Promise<any[]> => {
  try {
    const response = await axiosClient.get<ApiResponseEnvelope<any[]>>(`/projects/${projectId}/bbs/optimize/history`);
    if (response.data?.success && Array.isArray(response.data?.data)) {
      return response.data.data;
    }
    return [];
  } catch (error) {
    console.error('Failed to fetch cutting optimization history:', error);
    return [];
  }
};

