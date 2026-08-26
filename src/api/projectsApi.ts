import { axiosClient, ApiResponseEnvelope } from './axiosClient';
import { Project, TakingOffItem, ProjectDrawing } from '../types/takingOff';

export interface CreateProjectPayload {
  projectCode: string;
  name: string;
  clientName: string;
  location: string;
  budget: number;
  description: string;
  startDate: string;
  completionDate: string;
}

export interface CreateTakingOffPayload {
  boqSection: string;
  itemReference: string;
  element: string;
  description: string;
  location: string;
  classificationCode: string;
  unit: string;
  timesing: number;
  length?: number;
  width?: number;
  height?: number;
  barDiameterMm?: number;
  massPerMeterKg?: number;
  wastePercentage?: number;
}

export interface CreateProjectDrawingPayload {
  fileName: string;
  sheetNumber: string;
  title: string;
  drawingType: string;
  fileUrl: string;
}

export interface BoqItemSummaryDto {
  itemReference: string;
  description: string;
  element: string;
  unit: string;
  classificationCode: string;
  totalGrossQuantity: number;
  totalDeductions: number;
  netQuantity: number;
  estimatedRate: number;
  totalAmount: number;
}

export interface BoqSectionSummaryDto {
  boqSection: string;
  items: BoqItemSummaryDto[];
  sectionTotalAmount: number;
}

export interface ProjectBoqSummaryDto {
  projectId: string;
  projectCode: string;
  projectName: string;
  sections: BoqSectionSummaryDto[];
  grandTotalAmount: number;
}

export const fetchProjectsApi = async (): Promise<Project[]> => {
  const response = await axiosClient.get<ApiResponseEnvelope<{ items: any[] }>>('/projects');
  const items = response.data.data?.items || [];
  return items.map((p: any) => ({
    id: p.id,
    projectCode: p.projectCode,
    name: p.name,
    clientName: p.clientName,
    location: p.location,
    startDate: p.startDate ? p.startDate.split('T')[0] : '2026-03-01',
    completionDate: p.completionDate ? p.completionDate.split('T')[0] : '2027-09-30',
    status: p.status || 'Active',
    budget: p.budget || 0,
    description: p.description || '',
    createdByUserId: p.createdByUserId,
    createdByUserName: p.createdByUserName,
    drawings: (p.drawings || []).map((d: any) => ({
      id: d.id,
      projectId: d.projectId || p.id,
      drawingNumber: d.sheetNumber || d.drawingNumber || 'DWG-101',
      title: d.title || 'Architectural Blueprint',
      category: d.drawingType || 'Architectural',
      scale: '1:100',
      fileName: d.fileName,
      fileUrl: d.fileUrl,
      fileType: d.fileName?.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image',
      uploadedAt: d.uploadedAt || new Date().toISOString()
    }))
  }));
};

export const createProjectApi = async (payload: CreateProjectPayload): Promise<Project> => {
  const response = await axiosClient.post<ApiResponseEnvelope<any>>('/projects', {
    projectCode: payload.projectCode,
    name: payload.name,
    clientName: payload.clientName,
    location: payload.location,
    budget: payload.budget,
    description: payload.description,
    startDate: payload.startDate ? new Date(payload.startDate).toISOString() : new Date().toISOString(),
    completionDate: payload.completionDate ? new Date(payload.completionDate).toISOString() : new Date().toISOString()
  });

  const p = response.data.data;
  return {
    id: p.id,
    projectCode: p.projectCode,
    name: p.name,
    clientName: p.clientName,
    location: p.location,
    startDate: p.startDate ? p.startDate.split('T')[0] : payload.startDate,
    completionDate: p.completionDate ? p.completionDate.split('T')[0] : payload.completionDate,
    status: p.status || 'Active',
    budget: p.budget || payload.budget,
    description: p.description || payload.description,
    createdByUserId: p.createdByUserId,
    createdByUserName: p.createdByUserName,
    drawings: []
  };
};

export const fetchTakingOffItemsApi = async (projectId: string): Promise<TakingOffItem[]> => {
  const response = await axiosClient.get<ApiResponseEnvelope<any[]>>(`/projects/${projectId}/taking-off`);
  const items = response.data.data || [];
  return items.map((i: any) => ({
    id: i.id,
    projectId: i.projectId,
    boqSection: i.boqSection,
    itemReference: i.itemReference,
    element: i.element,
    description: i.description,
    location: i.location,
    classificationCode: i.classificationCode,
    unit: i.unit,
    timesing: i.timesing,
    length: i.length,
    width: i.width,
    height: i.height,
    deductions: [],
    wastePercentage: i.wastePercentage,
    createdAt: i.createdAt || new Date().toISOString(),
    updatedAt: i.updatedAt || new Date().toISOString()
  }));
};

export const createTakingOffItemApi = async (projectId: string, payload: CreateTakingOffPayload): Promise<TakingOffItem> => {
  const response = await axiosClient.post<ApiResponseEnvelope<any>>(`/projects/${projectId}/taking-off`, payload);
  const i = response.data.data;
  return {
    id: i.id || 'tak-' + Date.now(),
    projectId: i.projectId || projectId,
    boqSection: i.boqSection || payload.boqSection,
    itemReference: i.itemReference || payload.itemReference,
    element: i.element || payload.element,
    description: i.description || payload.description,
    location: i.location || payload.location,
    classificationCode: i.classificationCode || payload.classificationCode,
    unit: i.unit || payload.unit,
    timesing: i.timesing || payload.timesing,
    length: i.length || payload.length,
    width: i.width || payload.width,
    height: i.height || payload.height,
    deductions: [],
    wastePercentage: i.wastePercentage || payload.wastePercentage,
    createdAt: i.createdAt || new Date().toISOString(),
    updatedAt: i.updatedAt || new Date().toISOString()
  };
};

export const fetchProjectDrawingsApi = async (projectId: string): Promise<ProjectDrawing[]> => {
  const response = await axiosClient.get<ApiResponseEnvelope<any[]>>(`/projects/${projectId}/drawings`);
  const drawings = response.data.data || [];
  return drawings.map((d: any) => ({
    id: d.id,
    projectId: d.projectId,
    drawingNumber: d.sheetNumber || d.drawingNumber || 'DWG-101',
    title: d.title || 'Architectural Blueprint',
    category: d.drawingType || 'Architectural',
    scale: '1:100',
    fileName: d.fileName,
    fileUrl: d.fileUrl,
    fileType: d.fileName?.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image',
    uploadedAt: d.uploadedAt || new Date().toISOString()
  }));
};

export const saveProjectDrawingsBatchApi = async (projectId: string, payloads: CreateProjectDrawingPayload[]): Promise<ProjectDrawing[]> => {
  const response = await axiosClient.post<ApiResponseEnvelope<any[]>>(`/projects/${projectId}/drawings`, payloads);
  const drawings = response.data.data || [];
  return drawings.map((d: any) => ({
    id: d.id,
    projectId: d.projectId,
    drawingNumber: d.sheetNumber || d.drawingNumber || 'DWG-101',
    title: d.title || 'Architectural Blueprint',
    category: d.drawingType || 'Architectural',
    scale: '1:100',
    fileName: d.fileName,
    fileUrl: d.fileUrl,
    fileType: d.fileName?.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image',
    uploadedAt: d.uploadedAt || new Date().toISOString()
  }));
};

export const fetchProjectBoqSummaryApi = async (projectId: string): Promise<ProjectBoqSummaryDto> => {
  const response = await axiosClient.get<ApiResponseEnvelope<any>>(`/projects/${projectId}/boq-summary`);
  const raw = response.data.data;
  
  if (!raw) {
    throw new Error("No BOQ summary data returned");
  }

  return {
    projectId: raw.projectId,
    projectCode: raw.projectCode,
    projectName: raw.projectName,
    sections: (raw.sections || []).map((sec: any) => ({
      boqSection: sec.boqSection,
      sectionTotalAmount: sec.sectionTotalAmount,
      items: (sec.items || []).map((item: any) => ({
        itemReference: item.itemReference,
        description: item.description,
        element: item.element,
        unit: item.unit,
        classificationCode: item.classificationCode,
        totalGrossQuantity: item.grossQuantity ?? item.totalGrossQuantity ?? 0,
        totalDeductions: item.totalDeductions ?? 0,
        netQuantity: item.netQuantity ?? 0,
        estimatedRate: item.estimatedUnitRate ?? item.estimatedRate ?? 0,
        totalAmount: item.totalAmount ?? 0
      }))
    })),
    grandTotalAmount: raw.grandTotalAmount
  };
};

export const downloadProjectScheduleApi = async (
  projectId: string, 
  type: 'boq' | 'material' | 'project' | 'procurement', 
  fileName: string
): Promise<void> => {
  const response = await axiosClient.get(`/projects/${projectId}/export/${type}`, {
    responseType: 'blob'
  });
  
  const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const uploadProjectDrawingApi = async (
  projectId: string,
  file: File,
  sheetNumber: string,
  title: string,
  drawingType: string
): Promise<ProjectDrawing> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('sheetNumber', sheetNumber);
  formData.append('title', title);
  formData.append('drawingType', drawingType);

  const response = await axiosClient.post<ApiResponseEnvelope<any>>(
    `/projects/${projectId}/drawings/upload`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  );
  
  const d = response.data.data;
  return {
    id: d.id,
    projectId: d.projectId,
    drawingNumber: d.sheetNumber || d.drawingNumber || 'DWG-101',
    title: d.title || 'Architectural Blueprint',
    category: d.drawingType || 'Architectural',
    scale: '1:100',
    fileName: d.fileName,
    fileUrl: d.fileUrl,
    fileType: d.fileName?.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image',
    uploadedAt: d.uploadedAt || new Date().toISOString()
  };
};

export const updateProjectApi = async (id: string, payload: Partial<CreateProjectPayload> & { status?: string }): Promise<Project | null> => {
  try {
    const response = await axiosClient.put<ApiResponseEnvelope<any>>(`/projects/${id}`, payload);
    if (response.data?.success && response.data?.data) {
      const p = response.data.data;
      return {
        id: p.id,
        projectCode: p.projectCode,
        name: p.name,
        clientName: p.clientName,
        location: p.location,
        startDate: p.startDate ? p.startDate.split('T')[0] : payload.startDate || '2026-03-01',
        completionDate: p.completionDate ? p.completionDate.split('T')[0] : payload.completionDate || '2027-09-30',
        status: p.status || payload.status || 'Active',
        budget: p.budget || payload.budget || 0,
        description: p.description || payload.description || '',
        createdByUserId: p.createdByUserId,
        createdByUserName: p.createdByUserName,
        drawings: []
      };
    }
    return null;
  } catch (error) {
    console.error('Failed to update project:', error);
    return null;
  }
};

export const deleteProjectApi = async (id: string): Promise<boolean> => {
  try {
    const response = await axiosClient.delete<ApiResponseEnvelope<any>>(`/projects/${id}`);
    return response.data?.success ?? false;
  } catch (error) {
    console.error('Failed to delete project:', error);
    return false;
  }
};

export const updateTakingOffItemApi = async (projectId: string, itemId: string, payload: Partial<CreateTakingOffPayload>): Promise<TakingOffItem | null> => {
  try {
    const response = await axiosClient.put<ApiResponseEnvelope<any>>(`/projects/${projectId}/taking-off/${itemId}`, payload);
    if (response.data?.success && response.data?.data) {
      const i = response.data.data;
      return {
        id: i.id || itemId,
        projectId: i.projectId || projectId,
        boqSection: i.boqSection,
        itemReference: i.itemReference,
        element: i.element,
        description: i.description,
        location: i.location,
        classificationCode: i.classificationCode,
        unit: i.unit,
        timesing: i.timesing,
        length: i.length,
        width: i.width,
        height: i.height,
        deductions: [],
        wastePercentage: i.wastePercentage,
        createdAt: i.createdAt || new Date().toISOString(),
        updatedAt: i.updatedAt || new Date().toISOString()
      };
    }
    return null;
  } catch (error) {
    console.error('Failed to update taking-off item:', error);
    return null;
  }
};

export const deleteTakingOffItemApi = async (projectId: string, itemId: string): Promise<boolean> => {
  try {
    const response = await axiosClient.delete<ApiResponseEnvelope<any>>(`/projects/${projectId}/taking-off/${itemId}`);
    return response.data?.success ?? false;
  } catch (error) {
    console.error('Failed to delete taking-off item:', error);
    return false;
  }
};

