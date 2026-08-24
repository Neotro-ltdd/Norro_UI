import { axiosClient, ApiResponseEnvelope } from './axiosClient';
import { LaborRateItem, TradeCategory, MeasurementUnit } from '../types/takingOff';

export interface LaborRateApiDto {
  id: string;
  tenantId: string;
  tradeTitle: string;
  dailyGangRate: number;
  skillLevel: string;
  dailyOutputUnitArea: number;
  unit: string;
  lastUpdated: string;
}

export const fetchLaborRatesApi = async (): Promise<LaborRateItem[]> => {
  const response = await axiosClient.get<ApiResponseEnvelope<LaborRateApiDto[]>>('/labor-rates');
  if (response.data?.success && Array.isArray(response.data?.data)) {
    return response.data.data.map(l => ({
      id: l.id,
      code: 'LAB-' + l.id.slice(0, 4),
      tradeTitle: l.tradeTitle,
      category: 'Masonry & Bricklaying' as TradeCategory,
      skillLevel: (l.skillLevel as any) || 'Skilled Gang',
      dailyGangRate: l.dailyGangRate,
      dailyOutputUnitArea: l.dailyOutputUnitArea,
      derivedLaborRatePerUnit: l.dailyOutputUnitArea > 0 ? Math.round(l.dailyGangRate / l.dailyOutputUnitArea) : 0,
      unit: (l.unit || 'm²') as MeasurementUnit,
      lastUpdated: l.lastUpdated
    }));
  }
  return [];
};

export const createLaborRateApi = async (item: Partial<LaborRateItem>): Promise<LaborRateItem | null> => {
  const payload = {
    tradeTitle: item.tradeTitle,
    dailyGangRate: item.dailyGangRate,
    skillLevel: item.skillLevel || 'Skilled Gang',
    dailyOutputUnitArea: item.dailyOutputUnitArea,
    unit: item.unit || 'm²'
  };
  const response = await axiosClient.post<ApiResponseEnvelope<LaborRateApiDto>>('/labor-rates', payload);
  if (response.data?.success && response.data?.data) {
    const l = response.data.data;
    return {
      id: l.id,
      code: 'LAB-' + l.id.slice(0, 4),
      tradeTitle: l.tradeTitle,
      category: 'Masonry & Bricklaying' as TradeCategory,
      skillLevel: (l.skillLevel as any) || 'Skilled Gang',
      dailyGangRate: l.dailyGangRate,
      dailyOutputUnitArea: l.dailyOutputUnitArea,
      derivedLaborRatePerUnit: l.dailyOutputUnitArea > 0 ? Math.round(l.dailyGangRate / l.dailyOutputUnitArea) : 0,
      unit: (l.unit || 'm²') as MeasurementUnit,
      lastUpdated: l.lastUpdated
    };
  }
  return null;
};

export const updateLaborRateApi = async (id: string, dailyGangRate: number, dailyOutputUnitArea: number): Promise<boolean> => {
  const response = await axiosClient.put<ApiResponseEnvelope<LaborRateApiDto>>(`/labor-rates/${id}`, {
    dailyGangRate,
    dailyOutputUnitArea
  });
  return response.data?.success ?? false;
};

export const deleteLaborRateApi = async (id: string): Promise<boolean> => {
  const response = await axiosClient.delete<ApiResponseEnvelope<any>>(`/labor-rates/${id}`);
  return response.data?.success ?? false;
};
