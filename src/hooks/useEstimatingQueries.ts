import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Project, TakingOffItem, MarketPriceItem, LaborRateItem } from '../types/takingOff';
import { ItemCatalogEntry } from '../types/itemCatalog';
import { fetchProjectsApi, createProjectApi, fetchTakingOffItemsApi, createTakingOffItemApi, CreateProjectPayload, CreateTakingOffPayload } from '../api/projectsApi';
import { fetchMarketPricesApi } from '../api/marketPricesApi';
import { fetchLaborRatesApi } from '../api/laborRatesApi';
import { fetchItemCatalogApi } from '../api/itemCatalogApi';
import { fetchUsersApi, fetchUserActivityLogsApi, UserApiDto, UserActivityLogApiDto } from '../api/usersApi';

// ─── Query Keys Registry ────────────────────────────────────────────────────
export const QUERY_KEYS = {
  PROJECTS: ['projects'] as const,
  TAKING_OFF_ITEMS: (projectId: string) => ['takingOffItems', projectId] as const,
  ALL_TAKING_OFF_ITEMS: ['takingOffItems'] as const,
  MARKET_PRICES: ['marketPrices'] as const,
  LABOR_RATES: ['laborRates'] as const,
  ITEM_CATALOG: ['itemCatalog'] as const,
  USERS: ['users'] as const,
  USER_LOGS: ['userActivityLogs'] as const,
} as const;

// ─── Projects ───────────────────────────────────────────────────────────────
export function useProjectsQuery() {
  return useQuery<Project[]>({
    queryKey: QUERY_KEYS.PROJECTS,
    queryFn: fetchProjectsApi,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

export function useCreateProjectMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProjectPayload) => createProjectApi(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROJECTS });
    },
  });
}

// ─── Taking-Off Items (per project) ─────────────────────────────────────────
export function useTakingOffItemsQuery(projectId: string | undefined) {
  return useQuery<TakingOffItem[]>({
    queryKey: projectId ? QUERY_KEYS.TAKING_OFF_ITEMS(projectId) : QUERY_KEYS.ALL_TAKING_OFF_ITEMS,
    queryFn: async () => {
      if (!projectId) return [];
      return fetchTakingOffItemsApi(projectId);
    },
    enabled: !!projectId,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

export function useCreateTakingOffItemMutation(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTakingOffPayload) => createTakingOffItemApi(projectId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TAKING_OFF_ITEMS(projectId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ALL_TAKING_OFF_ITEMS });
    },
  });
}

// ─── Market Prices ──────────────────────────────────────────────────────────
export function useMarketPricesQuery() {
  return useQuery<MarketPriceItem[]>({
    queryKey: QUERY_KEYS.MARKET_PRICES,
    queryFn: () => fetchMarketPricesApi(),
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

// ─── Labor Rates ────────────────────────────────────────────────────────────
export function useLaborRatesQuery() {
  return useQuery<LaborRateItem[]>({
    queryKey: QUERY_KEYS.LABOR_RATES,
    queryFn: fetchLaborRatesApi,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

// ─── Item Catalog ───────────────────────────────────────────────────────────
export function useItemCatalogQuery() {
  return useQuery<ItemCatalogEntry[]>({
    queryKey: QUERY_KEYS.ITEM_CATALOG,
    queryFn: () => fetchItemCatalogApi(),
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

// ─── Users ──────────────────────────────────────────────────────────────────
export function useUsersQuery() {
  return useQuery<UserApiDto[]>({
    queryKey: QUERY_KEYS.USERS,
    queryFn: fetchUsersApi,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// ─── User Activity Logs ─────────────────────────────────────────────────────
export function useUserActivityLogsQuery() {
  return useQuery<UserActivityLogApiDto[]>({
    queryKey: QUERY_KEYS.USER_LOGS,
    queryFn: fetchUserActivityLogsApi,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

// ─── Reports Summary ────────────────────────────────────────────────────────
import { fetchReportsSummaryApi, ReportsSummaryResponse } from '../api/reportsApi';

export function useReportsSummaryQuery() {
  return useQuery<ReportsSummaryResponse>({
    queryKey: ['reportsSummary'] as const,
    queryFn: fetchReportsSummaryApi,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
