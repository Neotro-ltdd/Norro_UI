import { useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Project, TakingOffItem, MarketPriceItem, LaborRateItem } from '../types/takingOff';
import { ItemCatalogEntry } from '../types/itemCatalog';
import { User, UserRole, Department, ROLE_PERMISSIONS_PRESETS } from '../types/user';
import { fetchProjectsApi, createProjectApi, fetchTakingOffItemsApi, createTakingOffItemApi, CreateProjectPayload, CreateTakingOffPayload } from '../api/projectsApi';
import { fetchMarketPricesApi } from '../api/marketPricesApi';
import { fetchLaborRatesApi } from '../api/laborRatesApi';
import { fetchItemCatalogApi, updateItemCatalogEntryApi, deleteItemCatalogEntryApi } from '../api/itemCatalogApi';
import { fetchUsersApi, fetchUserActivityLogsApi, UserApiDto, UserActivityLogApiDto } from '../api/usersApi';
import { getMeApi, resendVerificationApi } from '../api/authApi';

// ─── Query Keys Registry ────────────────────────────────────────────────────
export const QUERY_KEYS = {
  SESSION: ['session'] as const,
  PROJECTS: ['projects'] as const,
  TAKING_OFF_ITEMS: (projectId: string) => ['takingOffItems', projectId] as const,
  ALL_TAKING_OFF_ITEMS: ['takingOffItems'] as const,
  MARKET_PRICES: ['marketPrices'] as const,
  LABOR_RATES: ['laborRates'] as const,
  ITEM_CATALOG: ['itemCatalog'] as const,
  USERS: ['users'] as const,
  USER_LOGS: ['userActivityLogs'] as const,
} as const;

const hasAuthToken = (): boolean => typeof window !== 'undefined' && !!localStorage.getItem('norro_auth_token');

// ─── Projects ───────────────────────────────────────────────────────────────
export function useProjectsQuery() {
  return useQuery<Project[]>({
    queryKey: QUERY_KEYS.PROJECTS,
    queryFn: fetchProjectsApi,
    enabled: hasAuthToken(),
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
    enabled: !!projectId && hasAuthToken(),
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
    enabled: hasAuthToken(),
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

// ─── Labor Rates ────────────────────────────────────────────────────────────
export function useLaborRatesQuery() {
  return useQuery<LaborRateItem[]>({
    queryKey: QUERY_KEYS.LABOR_RATES,
    queryFn: fetchLaborRatesApi,
    enabled: hasAuthToken(),
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

// ─── Item Catalog ───────────────────────────────────────────────────────────
export function useItemCatalogQuery() {
  return useQuery<ItemCatalogEntry[]>({
    queryKey: QUERY_KEYS.ITEM_CATALOG,
    queryFn: () => fetchItemCatalogApi(),
    enabled: hasAuthToken(),
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

export function useUpdateItemCatalogMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, entry }: { id: string; entry: Partial<ItemCatalogEntry> }) =>
      updateItemCatalogEntryApi(id, entry),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ITEM_CATALOG });
    },
  });
}

export function useDeleteItemCatalogMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteItemCatalogEntryApi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ITEM_CATALOG });
    },
  });
}

// ─── Users ──────────────────────────────────────────────────────────────────
export function useUsersQuery() {
  return useQuery<UserApiDto[]>({
    queryKey: QUERY_KEYS.USERS,
    queryFn: fetchUsersApi,
    enabled: hasAuthToken(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// ─── User Activity Logs ─────────────────────────────────────────────────────
export function useUserActivityLogsQuery() {
  return useQuery<UserActivityLogApiDto[]>({
    queryKey: QUERY_KEYS.USER_LOGS,
    queryFn: fetchUserActivityLogsApi,
    enabled: hasAuthToken(),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

// ─── Reports Summary ────────────────────────────────────────────────────────
import { fetchReportsSummaryApi, ReportsSummaryResponse } from '../api/reportsApi';

export function useReportsSummaryQuery() {
  return useQuery<ReportsSummaryResponse>({
    queryKey: ['reportsSummary'] as const,
    queryFn: fetchReportsSummaryApi,
    enabled: hasAuthToken(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// ─── Session / Auth ─────────────────────────────────────────────────────────
// Calls GET /api/auth/me on app load to validate the JWT and fetch the profile.
// Returns a fully mapped User object derived from the server response.
export function useSessionQuery() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('norro_auth_token') : null;

  const query = useQuery({
    queryKey: QUERY_KEYS.SESSION,
    queryFn: async () => {
      const res = await getMeApi();
      const profile = res.data as any;
      if (!profile) throw new Error('No profile data');

      const firstName = profile.firstName || profile.fullName?.split(' ')[0] || 'Quantity';
      const lastName = profile.lastName || profile.fullName?.split(' ').slice(1).join(' ') || 'Surveyor';
      const fullName = profile.fullName || `${firstName} ${lastName}`.trim();
      const userRole = (profile.role as UserRole) || 'Quantity Surveyor';

      const user: User = {
        id: profile.id || '',
        userCode: `USR-${(profile.id || '').substring(0, 8).toUpperCase()}`,
        fullName,
        email: profile.email,
        phone: profile.phoneNumber || '',
        jobTitle: userRole === 'SystemAdministrator' ? 'System Administrator' : 'Quantity Surveyor',
        role: userRole,
        department: (userRole === 'SystemAdministrator' ? 'Executive Leadership' : 'Commercial & Cost Management') as Department,
        avatarUrl: profile.avatarUrl || '',
        status: 'Active',
        authProvider: 'Local Account (Password)',
        assignedProjectIds: [],
        mfaEnabled: true,
        permissions: ROLE_PERMISSIONS_PRESETS[userRole] || ROLE_PERMISSIONS_PRESETS['Quantity Surveyor'],
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        isEmailVerified: profile.isEmailVerified ?? true,
      };

      return user;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // 5 minutes — revalidate session periodically
    refetchOnWindowFocus: true, // revalidate when user returns to tab
    retry: false, // don't retry on 401 — just fail
    meta: { onError: () => { localStorage.removeItem('norro_auth_token'); } },
  });

  return query;
}

// ─── Resend Email Verification ─────────────────────────────────────────────
export function useResendVerificationMutation() {
  return useMutation({
    mutationFn: (email: string) => resendVerificationApi(email),
  });
}
