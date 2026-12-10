import { axiosClient } from './axiosClient';

// ─── RFQ & Quote Comparison ──────────────────────────────────────────────────

export async function createRfqPackageApi(projectId: string, title: string) {
  const res = await axiosClient.post('/v1/rfq/packages', { projectId, title });
  return res.data.data;
}

export async function getRfqComparisonApi(packageId: string) {
  const res = await axiosClient.get(`/v1/rfq/packages/${packageId}/comparison`);
  return res.data.data;
}

// ─── Prelims & Margin Simulation ─────────────────────────────────────────────

export async function addPrelimItemApi(
  projectId: string,
  payload: { description: string; costType: 'Fixed' | 'TimeRelated'; unitRate: number; durationMonths: number }
) {
  const res = await axiosClient.post(`/v1/commercial/projects/${projectId}/prelims`, payload);
  return res.data.data;
}

export async function simulateMarginApi(
  projectId: string,
  payload: {
    contingencyPercent: number;
    overheadAndProfitPercent: number;
    inflationPercent: number;
    fxAdjustmentFactor: number;
  }
) {
  const res = await axiosClient.post(`/v1/commercial/projects/${projectId}/simulate`, payload);
  return res.data.data;
}

export async function getTenderSummaryApi(projectId: string, gfaM2?: number) {
  const res = await axiosClient.get(`/v1/commercial/projects/${projectId}/tender-summary`, {
    params: gfaM2 ? { gfaM2 } : undefined,
  });
  return res.data.data;
}

// ─── Post-Contract Valuations & Variations ───────────────────────────────────

export async function createValuationApi(
  projectId: string,
  payload: { retentionPercent: number; lines: Array<{ boqLineId: string; percentComplete: number }> }
) {
  const res = await axiosClient.post(`/v1/post-contract/projects/${projectId}/valuations`, payload);
  return res.data.data;
}

export async function createVariationApi(
  projectId: string,
  payload: {
    referenceCode: string;
    description: string;
    linkedBoqLineId?: string;
    quantityDelta: number;
    unitRate: number;
  }
) {
  const res = await axiosClient.post(`/v1/post-contract/projects/${projectId}/variations`, payload);
  return res.data.data;
}
