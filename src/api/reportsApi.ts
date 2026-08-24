import { axiosClient, ApiResponseEnvelope } from './axiosClient';

export interface ProjectReportDto {
  projectId: string;
  projectCode: string;
  projectName: string;
  clientName: string;
  location: string;
  status: string;
  itemCount: number;
  boqNetAmount: number;
}

export interface CategoryBreakdownDto {
  categoryName: string;
  totalQuantity: number;
  totalAmount: number;
}

export interface ReportsSummaryResponse {
  totalProjects: number;
  totalMeasuredPortfolioValue: number;
  projectReports: ProjectReportDto[];
  categoryBreakdown: CategoryBreakdownDto[];
}

export const fetchReportsSummaryApi = async (): Promise<ReportsSummaryResponse> => {
  const response = await axiosClient.get<ApiResponseEnvelope<ReportsSummaryResponse>>('/reports/summary');
  return response.data.data;
};
