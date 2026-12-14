import { axiosClient } from './axiosClient';

export interface TakeOffSegmentDto {
  id: string;
  floorLevel: string;
  cadHandle: string;
  wallType: string;
  thicknessMm: number;
  roomName: string;
  roomCode: string;
  gridRef: string;
  coordX: number;
  coordY: number;
  grossLm: number;
  openingDeductedTag?: string | null;
  openingDeductedMm: number;
  netLm: number;
  flaggedAmbiguity?: string | null;
}

export interface TakeOffUploadResponse {
  id: string;
  fileName: string;
  status: string;
  totalSegments: number;
  totalNetLm: number;
  ambiguities: string[];
}

export interface TakeOffJobDetail {
  id: string;
  fileName: string;
  status: string;
  createdAtUtc: string;
  completedAtUtc?: string | null;
  auditSummaryJson?: string | null;
  segments: TakeOffSegmentDto[];
}

export interface ExplainFigureResponse {
  question: string;
  totalSegments: number;
  totalNetLm: number;
  formula: string;
  segments: Array<{
    id: string;
    cadHandle: string;
    wallType: string;
    floorLevel: string;
    gridRef: string;
    grossLm: number;
    openingDeductedMm: number;
    netLm: number;
    calculationTrace: Record<string, unknown>;
    flaggedAmbiguity?: string | null;
  }>;
}

export async function uploadDxfTakeOffApi(
  file: File,
  floorLevel = 'Ground Floor',
  defaultThicknessMm = 200,
  options?: {
    clearHeightM?: number;
    slabThicknessM?: number;
    elementCategory?: string;
    materialFilter?: string;
    mixRatio?: string;
  }
): Promise<TakeOffUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('floorLevel', floorLevel);
  formData.append('defaultThicknessMm', String(defaultThicknessMm));
  if (options?.clearHeightM) formData.append('clearHeightM', String(options.clearHeightM));
  if (options?.slabThicknessM) formData.append('slabThicknessM', String(options.slabThicknessM));
  if (options?.elementCategory) formData.append('elementCategory', options.elementCategory);
  if (options?.materialFilter) formData.append('materialFilter', options.materialFilter);
  if (options?.mixRatio) formData.append('mixRatio', options.mixRatio);

  const res = await axiosClient.post('/v1/neoppe-ai/takeoffs', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}

export async function getTakeOffJobApi(jobId: string): Promise<TakeOffJobDetail> {
  const res = await axiosClient.get(`/v1/neoppe-ai/takeoffs/${jobId}`);
  return res.data.data;
}

export async function explainTakeOffFigureApi(
  jobId: string,
  payload: { segmentId?: string; wallType?: string; question?: string }
): Promise<ExplainFigureResponse> {
  const res = await axiosClient.post(`/v1/neoppe-ai/takeoffs/${jobId}/explain`, payload);
  return res.data.data;
}

export async function syncTakeOffToBoqApi(
  jobId: string,
  projectId: string
): Promise<{ boqNodeId: string; linesCreated: number }> {
  const res = await axiosClient.post(`/v1/neoppe-ai/takeoffs/${jobId}/sync-boq`, { projectId });
  return res.data.data;
}

export async function getTakeOffTaxonomyApi(): Promise<{
  categories: Array<{ id: string; name: string }>;
  presets: Array<{ id: string; name: string; tradeCategoryId?: string }>;
  mixPresets: Array<{ id: string; name: string; category: string }>;
}> {
  const res = await axiosClient.get('/v1/neoppe-ai/taxonomy');
  return res.data.data;
}

export async function downloadTakeOffExcelApi(jobId: string, fileName: string): Promise<void> {
  const res = await axiosClient.get(`/v1/neoppe-ai/takeoffs/${jobId}/export`, {
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${fileName.replace(/\.[^/.]+$/, '')}_BOQ.xlsx`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
