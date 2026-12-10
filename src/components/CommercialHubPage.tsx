import React, { useState } from 'react';
import { Briefcase, Sliders, FileCheck2, AlertTriangle, Plus, Loader2 } from 'lucide-react';
import { Project } from '../types/takingOff';
import {
  createRfqPackageApi,
  getRfqComparisonApi,
  addPrelimItemApi,
  simulateMarginApi,
  createVariationApi,
} from '../api/commercialApi';

interface CommercialHubPageProps {
  projects: Project[];
  activeProjectId: string;
}

export const CommercialHubPage: React.FC<CommercialHubPageProps> = ({
  projects,
  activeProjectId,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState(activeProjectId || projects[0]?.id || '');
  const [tab, setTab] = useState<'rfq' | 'margin' | 'post'>('margin');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  // RFQ State
  const [rfqTitle, setRfqTitle] = useState('Package 01: Masonry & Partitions');
  const [rfqId, setRfqId] = useState('');
  const [comparison, setComparison] = useState<any>(null);

  // Prelims & Margin State
  const [prelimDesc, setPrelimDesc] = useState('Site Supervision & Hoarding');
  const [prelimType, setPrelimType] = useState<'Fixed' | 'TimeRelated'>('TimeRelated');
  const [prelimRate, setPrelimRate] = useState(500000);
  const [prelimMonths, setPrelimMonths] = useState(6);
  const [contingencyPct, setContingencyPct] = useState(5);
  const [marginPct, setMarginPct] = useState(15);
  const [inflationPct, setInflationPct] = useState(3);
  const [fxFactor, setFxFactor] = useState(1.0);
  const [simResult, setSimResult] = useState<any>(null);

  // Variation State
  const [varCode, setVarCode] = useState('VO-001');
  const [varDesc, setVarDesc] = useState('');
  const [varQty, setVarQty] = useState(0);
  const [varRate, setVarRate] = useState(0);

  const handleCreateRfq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return setErrorMsg('Select a project first.');
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const pkg = await createRfqPackageApi(selectedProjectId, rfqTitle);
      setRfqId(pkg.id);
      setStatusMsg(`RFQ Package created (${pkg.id}).`);
      const comp = await getRfqComparisonApi(pkg.id);
      setComparison(comp);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to create RFQ package.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddPrelim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return setErrorMsg('Select a project first.');
    setErrorMsg(null);
    setIsBusy(true);
    try {
      await addPrelimItemApi(selectedProjectId, {
        description: prelimDesc,
        costType: prelimType,
        unitRate: prelimRate,
        durationMonths: prelimMonths,
      });
      setStatusMsg('Preliminaries item added.');
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to add prelim item.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleSimulate = async () => {
    if (!selectedProjectId) return setErrorMsg('Select a project first.');
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const res = await simulateMarginApi(selectedProjectId, {
        contingencyPercent: contingencyPct,
        overheadAndProfitPercent: marginPct,
        inflationPercent: inflationPct,
        fxAdjustmentFactor: fxFactor,
      });
      setSimResult(res);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to run margin simulation.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreateVariation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return setErrorMsg('Select a project first.');
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const res = await createVariationApi(selectedProjectId, {
        referenceCode: varCode,
        description: varDesc,
        quantityDelta: varQty,
        unitRate: varRate,
      });
      setStatusMsg(`Variation ${res.referenceCode} recorded.`);
      setVarDesc('');
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to record variation.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-700 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Commercial & Post-Contract Hub</h1>
          <p className="text-sm text-slate-300">
            Wave 2 & 3: Vendor RFQ Matrix, Prelims & Margin Modeling, and Variations Register.
          </p>
        </div>

        <select
          value={selectedProjectId}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          className="px-3 py-2 rounded-lg bg-white text-slate-900 border border-slate-300 text-sm font-medium"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('margin')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
            tab === 'margin' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <Sliders className="w-4 h-4" /> Prelims & Margin Simulator
        </button>
        <button
          type="button"
          onClick={() => setTab('rfq')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
            tab === 'rfq' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <Briefcase className="w-4 h-4" /> Vendor RFQ Matrix
        </button>
        <button
          type="button"
          onClick={() => setTab('post')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
            tab === 'post' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <FileCheck2 className="w-4 h-4" /> Valuations & Variations
        </button>
      </div>

      {errorMsg && (
        <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {statusMsg}
        </div>
      )}

      {/* Tab 1: Prelims & Margin Simulator */}
      {tab === 'margin' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleAddPrelim} className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Add Preliminaries Item</h2>
            <input
              type="text"
              value={prelimDesc}
              onChange={(e) => setPrelimDesc(e.target.value)}
              placeholder="Description"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
            />
            <div className="grid grid-cols-3 gap-3">
              <select
                value={prelimType}
                onChange={(e) => setPrelimType(e.target.value as 'Fixed' | 'TimeRelated')}
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
              >
                <option value="Fixed">Fixed</option>
                <option value="TimeRelated">Time-Related</option>
              </select>
              <input
                type="number"
                value={prelimRate}
                onChange={(e) => setPrelimRate(Number(e.target.value))}
                placeholder="Rate"
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
              />
              <input
                type="number"
                value={prelimMonths}
                onChange={(e) => setPrelimMonths(Number(e.target.value))}
                placeholder="Months"
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium"
            >
              <Plus className="w-4 h-4" /> Add Prelim
            </button>
          </form>

          <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Margin & FX Sensitivity</h2>
            <div className="grid grid-cols-2 gap-4 text-sm text-slate-700">
              <label>
                Contingency (%)
                <input
                  type="number"
                  value={contingencyPct}
                  onChange={(e) => setContingencyPct(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                />
              </label>
              <label>
                Overhead & Profit (%)
                <input
                  type="number"
                  value={marginPct}
                  onChange={(e) => setMarginPct(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                />
              </label>
              <label>
                Inflation (%)
                <input
                  type="number"
                  value={inflationPct}
                  onChange={(e) => setInflationPct(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                />
              </label>
              <label>
                FX Factor
                <input
                  type="number"
                  step="0.01"
                  value={fxFactor}
                  onChange={(e) => setFxFactor(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={handleSimulate}
              disabled={isBusy}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium"
            >
              {isBusy && <Loader2 className="w-4 h-4 animate-spin" />}
              Run Simulation
            </button>

            {simResult && (
              <div className="p-4 rounded-lg bg-slate-900 text-slate-100 text-sm space-y-1 font-mono">
                <div>BOQ Base: {simResult.boqBaseCost?.toLocaleString()}</div>
                <div>Total Prelims: {simResult.totalPrelims?.toLocaleString()}</div>
                <div>Contingency: {simResult.contingencyAmount?.toLocaleString()}</div>
                <div>Margin: {simResult.marginAmount?.toLocaleString()}</div>
                <div className="text-emerald-400 font-bold pt-1 border-t border-slate-700">
                  Tender Total: {simResult.tenderTotal?.toLocaleString()}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Vendor RFQ Matrix */}
      {tab === 'rfq' && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
          <form onSubmit={handleCreateRfq} className="flex flex-wrap gap-3">
            <input
              type="text"
              value={rfqTitle}
              onChange={(e) => setRfqTitle(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
              placeholder="RFQ Package Title"
            />
            <button
              type="submit"
              disabled={isBusy}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium"
            >
              Create RFQ Package
            </button>
          </form>

          {rfqId && (
            <div className="text-xs text-slate-500">Active RFQ ID: {rfqId}</div>
          )}

          {comparison?.matrix && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Code</th>
                    <th className="px-3 py-2">Description</th>
                    <th className="px-3 py-2">Qty</th>
                    <th className="px-3 py-2">Est. Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {comparison.matrix.map((row: any) => (
                    <tr key={row.id}>
                      <td className="px-3 py-2 font-mono text-xs">{row.itemCode}</td>
                      <td className="px-3 py-2">{row.description}</td>
                      <td className="px-3 py-2">{row.netQuantity} {row.unit}</td>
                      <td className="px-3 py-2">{row.estimatedRate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Post-Contract Variations */}
      {tab === 'post' && (
        <form onSubmit={handleCreateVariation} className="bg-white rounded-xl p-6 border border-slate-200 space-y-4 max-w-2xl">
          <h2 className="text-lg font-semibold text-slate-900">Record Variation Order</h2>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={varCode}
              onChange={(e) => setVarCode(e.target.value)}
              placeholder="VO-001"
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
            />
            <input
              type="text"
              value={varDesc}
              onChange={(e) => setVarDesc(e.target.value)}
              placeholder="Variation Description"
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
            />
            <input
              type="number"
              value={varQty}
              onChange={(e) => setVarQty(Number(e.target.value))}
              placeholder="Quantity Delta"
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
            />
            <input
              type="number"
              value={varRate}
              onChange={(e) => setVarRate(Number(e.target.value))}
              placeholder="Unit Rate"
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={isBusy}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium"
          >
            Record Variation
          </button>
        </form>
      )}
    </div>
  );
};
