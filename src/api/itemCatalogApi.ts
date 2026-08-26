import { axiosClient, ApiResponseEnvelope } from './axiosClient';
import { ItemCatalogEntry } from '../types/itemCatalog';
import { ElementType, MeasurementUnit, BOQSection } from '../types/takingOff';

export interface ItemCatalogApiDto {
  id: string;
  tenantId: string;
  itemCode: string;
  description: string;
  element: string;
  unit: string;
  boqSection: string;
  defaultClassification: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

export const fetchItemCatalogApi = async (searchTerm?: string, element?: string): Promise<ItemCatalogEntry[]> => {
  const response = await axiosClient.get<ApiResponseEnvelope<PagedResult<ItemCatalogApiDto>>>('/item-catalog', {
    params: { searchTerm, element, pageNumber: 1, pageSize: 100 }
  });

  if (response.data?.success && response.data?.data?.items) {
    return response.data.data.items.map(e => ({
      id: e.id,
      code: e.itemCode,
      boqSection: (e.boqSection || 'Bill 4: Superstructure') as BOQSection,
      subCategory: e.element || 'General',
      element: (e.element || 'Blockwork') as ElementType,
      title: e.description?.slice(0, 40) || 'Work Item',
      standardDescription: e.description,
      defaultUnit: (e.unit || 'm²') as MeasurementUnit,
      categoryTags: [e.element || 'Work', e.itemCode || 'NRM2'],
      isCustom: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
  }
  return [];
};

export const createItemCatalogEntryApi = async (entry: Partial<ItemCatalogEntry>): Promise<ItemCatalogEntry | null> => {
  const payload = {
    itemCode: entry.code || 'NRM2-' + Math.floor(100 + Math.random() * 900),
    description: entry.standardDescription || entry.title || '',
    element: entry.element || 'Blockwork',
    unit: entry.defaultUnit || 'm²',
    boqSection: entry.boqSection || 'Bill 4: Superstructure',
    defaultClassification: entry.code || 'NRM2-10'
  };
  const response = await axiosClient.post<ApiResponseEnvelope<ItemCatalogApiDto>>('/item-catalog', payload);
  if (response.data?.success && response.data?.data) {
    const e = response.data.data;
    return {
      id: e.id,
      code: e.itemCode,
      boqSection: (e.boqSection || 'Bill 4: Superstructure') as BOQSection,
      subCategory: e.element || 'General',
      element: (e.element || 'Blockwork') as ElementType,
      title: e.description?.slice(0, 40) || 'Work Item',
      standardDescription: e.description,
      defaultUnit: (e.unit || 'm²') as MeasurementUnit,
      categoryTags: [e.element || 'Work', e.itemCode || 'NRM2'],
      isCustom: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }
  return null;
};

export const updateItemCatalogEntryApi = async (id: string, entry: Partial<ItemCatalogEntry>): Promise<ItemCatalogEntry | null> => {
  try {
    const payload = {
      itemCode: entry.code,
      description: entry.standardDescription || entry.title,
      element: entry.element,
      unit: entry.defaultUnit,
      boqSection: entry.boqSection,
      defaultClassification: entry.code
    };
    const response = await axiosClient.put<ApiResponseEnvelope<ItemCatalogApiDto>>(`/item-catalog/${id}`, payload);
    if (response.data?.success && response.data?.data) {
      const e = response.data.data;
      return {
        id: e.id,
        code: e.itemCode,
        boqSection: (e.boqSection || 'Bill 4: Superstructure') as BOQSection,
        subCategory: e.element || 'General',
        element: (e.element || 'Blockwork') as ElementType,
        title: e.description?.slice(0, 40) || 'Work Item',
        standardDescription: e.description,
        defaultUnit: (e.unit || 'm²') as MeasurementUnit,
        categoryTags: [e.element || 'Work', e.itemCode || 'NRM2'],
        isCustom: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    }
    return null;
  } catch (error) {
    console.error('Failed to update catalog entry:', error);
    return null;
  }
};

export const deleteItemCatalogEntryApi = async (id: string): Promise<boolean> => {
  try {
    const response = await axiosClient.delete<ApiResponseEnvelope<any>>(`/item-catalog/${id}`);
    return response.data?.success ?? false;
  } catch (error) {
    console.error('Failed to delete catalog entry:', error);
    return false;
  }
};

