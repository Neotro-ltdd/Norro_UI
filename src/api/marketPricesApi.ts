import { axiosClient, ApiResponseEnvelope } from './axiosClient';
import { MarketPriceItem, MarketCategory } from '../types/takingOff';

export interface MarketPriceApiDto {
  id: string;
  tenantId: string;
  materialCode: string;
  name: string;
  category: string;
  currentPrice: number;
  unit: string;
  supplier: string;
  location: string;
  lastUpdated: string;
}

export const fetchMarketPricesApi = async (category?: string, searchTerm?: string): Promise<MarketPriceItem[]> => {
  const response = await axiosClient.get<ApiResponseEnvelope<MarketPriceApiDto[]>>('/market-prices', {
    params: { category, searchTerm }
  });
  if (response.data?.success && Array.isArray(response.data?.data)) {
    return response.data.data.map(m => ({
      id: m.id,
      code: m.materialCode,
      name: m.name,
      category: (m.category || 'Binders & Aggregates') as MarketCategory,
      currentPrice: m.currentPrice,
      unit: m.unit,
      supplierSource: m.supplier || 'Dangote Cement PLC',
      marketLocation: m.location || 'Lagos, Nigeria',
      lastUpdated: m.lastUpdated
    }));
  }
  return [];
};

export const createMarketPriceApi = async (item: Partial<MarketPriceItem>): Promise<MarketPriceItem | null> => {
  const payload = {
    materialCode: item.code || 'MAT-' + Math.floor(100 + Math.random() * 900),
    name: item.name,
    category: item.category,
    currentPrice: item.currentPrice,
    unit: item.unit,
    supplier: item.supplierSource || 'Dangote Cement PLC',
    location: item.marketLocation || 'Lagos, Nigeria'
  };
  const response = await axiosClient.post<ApiResponseEnvelope<MarketPriceApiDto>>('/market-prices', payload);
  if (response.data?.success && response.data?.data) {
    const m = response.data.data;
    return {
      id: m.id,
      code: m.materialCode,
      name: m.name,
      category: (m.category || 'Binders & Aggregates') as MarketCategory,
      currentPrice: m.currentPrice,
      unit: m.unit,
      supplierSource: m.supplier,
      marketLocation: m.location,
      lastUpdated: m.lastUpdated
    };
  }
  return null;
};

export const updateMarketPriceApi = async (id: string, newPrice: number): Promise<boolean> => {
  const response = await axiosClient.put<ApiResponseEnvelope<MarketPriceApiDto>>(`/market-prices/${id}`, newPrice);
  return response.data?.success ?? false;
};

export const deleteMarketPriceApi = async (id: string): Promise<boolean> => {
  const response = await axiosClient.delete<ApiResponseEnvelope<any>>(`/market-prices/${id}`);
  return response.data?.success ?? false;
};
