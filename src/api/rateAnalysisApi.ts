import { axiosClient, ApiResponseEnvelope } from './axiosClient';
import { RateAnalysisItem } from '../types/takingOff';

export interface RateAnalysisRecordApiDto {
  id: string;
  location: string;
  sectionId: string;
  itemId: string;
  element: string;
  unit: string;
  title: string;
  rawMaterialBasePrice: number;
  itemLengthM: number;
  itemWidthM: number;
  laborCostPerUnitArea: number;
  plantCostPerUnitArea: number;
  wasteAllowancePercent: number;
  overheadProfitPercent: number;
  derivedMaterialRate: number;
  analyzedCompositeRate: number;
  calculationDetailsJson: string;
  createdAt: string;
  lastUpdated: string;
  rebarDiameterMm?: number;
  rebarWeightFactorKgM?: number;
  quantityTons?: number;
}

export const fetchRateAnalysisRecordsApi = async (location?: string): Promise<RateAnalysisRecordApiDto[]> => {
  try {
    const response = await axiosClient.get<ApiResponseEnvelope<RateAnalysisRecordApiDto[]>>('/rate-analysis/records', {
      params: { location }
    });
    if (response.data?.success && Array.isArray(response.data?.data)) {
      return response.data.data;
    }
    return [];
  } catch (error) {
    console.error('Failed to fetch rate analysis records from API:', error);
    return [];
  }
};

export const saveRateAnalysisRecordApi = async (record: Partial<RateAnalysisRecordApiDto>): Promise<RateAnalysisRecordApiDto | null> => {
  try {
    const response = await axiosClient.post<ApiResponseEnvelope<RateAnalysisRecordApiDto>>('/rate-analysis/records', record);
    if (response.data?.success && response.data?.data) {
      return response.data.data;
    }
    return null;
  } catch (error) {
    console.error('Failed to save rate analysis record to API:', error);
    return null;
  }
};

export const deleteRateAnalysisRecordApi = async (id: string): Promise<boolean> => {
  try {
    const response = await axiosClient.delete<ApiResponseEnvelope<any>>(`/rate-analysis/records/${id}`);
    return response.data?.success ?? false;
  } catch (error) {
    console.error('Failed to delete rate analysis record via API:', error);
    return false;
  }
};
