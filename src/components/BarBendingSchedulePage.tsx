import React, { useState, useMemo, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Printer, 
  RefreshCw, 
  Send, 
  Sparkles, 
  Scissors, 
  Info, 
  Layers, 
  CheckCircle2, 
  ChevronDown, 
  FileText
} from 'lucide-react';
import { BarBendingScheduleItem } from '../types/takingOffTypes';
import { fetchBbsItemsApi, saveBbsItemApi, deleteBbsItemApi } from '../api/bbsApi';
import { fetchRateAnalysisRecordsApi, saveRateAnalysisRecordApi } from '../api/rateAnalysisApi';
import { REBAR_WEIGHTS_BS4466, TRADE_SECTIONS } from './RateAnalysisPage';

interface BarBendingSchedulePageProps {
  activeProjectId: string | null;
  isOffline: boolean;
  onNavigateTab: (tab: string) => void;
}

export const BarBendingSchedulePage: React.FC<BarBendingSchedulePageProps> = ({
  activeProjectId,
  isOffline,
  onNavigateTab
}) => {
  // --- States ---
  const [items, setItems] = useState<BarBendingScheduleItem[]>([]);
  const [activeScheduleName, setActiveScheduleName] = useState<string>('GB 1-2');
  const [newScheduleName, setNewScheduleName] = useState<string>('');
  const [stockBarLength, setStockBarLength] = useState<number>(12);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // --- Form States ---
  const [formBarMark, setFormBarMark] = useState<string>('');
  const [formShapeLabel, setFormShapeLabel] = useState<string>('L-shape');
  const [formBarDiameter, setFormBarDiameter] = useState<number>(16);
  const [formCutLength, setFormCutLength] = useState<number>(7);
  const [formTotalQty, setFormTotalQty] = useState<number>(10);
  const [formActualNoPerStockBar, setFormActualNoPerStockBar] = useState<number>(1);
  const [isManualActual, setIsManualActual] = useState<boolean>(false);

  // --- Toast helper ---
  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // --- Load Items ---
  const loadBbsItems = async () => {
    if (!activeProjectId) return;
    setIsLoading(true);
    const data = await fetchBbsItemsApi(activeProjectId);
    setItems(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadBbsItems();
  }, [activeProjectId]);

  // --- Dynamic Auto-Increment for Bar Mark ---
  const activeItems = useMemo(() => {
    return items.filter(i => i.scheduleName === activeScheduleName);
  }, [items, activeScheduleName]);

  useEffect(() => {
    if (!formBarMark) {
      const nextNum = activeItems.length + 1;
      setFormBarMark(nextNum < 10 ? `0${nextNum}` : `${nextNum}`);
    }
  }, [activeItems, formBarMark]);

  // --- Dynamic defaults for Actual No. per Stock Bar ---
  useEffect(() => {
    if (!isManualActual && formCutLength > 0) {
      const realNo = stockBarLength / formCutLength;
      const approxNo = Math.round(realNo);
      setFormActualNoPerStockBar(approxNo > 0 ? approxNo : 1);
    }
  }, [formCutLength, stockBarLength, isManualActual]);

  // --- Available Named Schedules List ---
  const scheduleNames = useMemo(() => {
    const names = new Set<string>(['GB 1-2', 'GB 3-4', 'Columns', 'First Floor Slab']);
    items.forEach(i => {
      if (i.scheduleName) names.add(i.scheduleName);
    });
    return Array.from(names);
  }, [items]);

  // --- Calculations for a single item ---
  const computeRowCalculations = (item: {
    stockBarLength: number;
    cutLength: number;
    totalBars: number;
    actualNoPerStockBar: number;
  }) => {
    const stock = item.stockBarLength || 12;
    const cut = item.cutLength || 0;
    const qty = item.totalBars || 0;
    const actual = item.actualNoPerStockBar || 1;

    // Divide-by-zero guards
    if (cut <= 0 || actual <= 0) {
      return {
        realNoPerBar: 0,
        approxNoPerBar: 0,
        realNoOfBars: 0,
        approxNoOfBars: 0,
        offcutLengthPerBar: 0,
        noOfBarsRequired: 0,
        endOffcut: 0,
        noOfOffcuts: 0,
        totalLength: 0
      };
    }

    const realNoPerBar = stock / cut;
    const approxNoPerBar = Math.round(realNoPerBar);
    const realNoOfBars = qty / actual;
    const approxNoOfBars = Math.round(realNoOfBars);
    const offcutLengthPerBar = (realNoPerBar - actual) * cut;
    
    const noOfBarsRequired = approxNoOfBars >= realNoOfBars ? approxNoOfBars : approxNoOfBars + 1;
    const endOffcut = ((noOfBarsRequired - realNoOfBars) * (cut * actual)) + offcutLengthPerBar;
    const noOfOffcuts = approxNoOfBars < realNoOfBars ? approxNoOfBars : approxNoOfBars - 1;
    const totalLength = cut * qty;

    return {
      realNoPerBar,
      approxNoPerBar,
      realNoOfBars,
      approxNoOfBars,
      offcutLengthPerBar,
      noOfBarsRequired,
      endOffcut,
      noOfOffcuts,
      totalLength
    };
  };

  // --- Add Entry ---
  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProjectId) {
      showToast('Please select a project first', 'error');
      return;
    }
    if (formCutLength <= 0 || formTotalQty <= 0) {
      showToast('Cut Length and Quantity must be greater than zero', 'error');
      return;
    }

    const saved = await saveBbsItemApi(activeProjectId, {
      barMark: formBarMark,
      shapeLabel: formShapeLabel,
      barDiameter: formBarDiameter,
      shapeCode: 0, // General shape code placeholder
      numberOfMembers: 1,
      barsPerMember: formTotalQty,
      dimensionA: formCutLength,
      dimensionB: 0,
      dimensionC: 0,
      dimensionD: 0,
      dimensionE: 0,
      scheduleName: activeScheduleName,
      actualNoPerStockBar: formActualNoPerStockBar,
      stockBarLength: stockBarLength
    });

    if (saved) {
      showToast('Bar mark added successfully');
      loadBbsItems();
      // Reset form mark for auto-incrementing
      setFormBarMark('');
      setIsManualActual(false);
    } else {
      showToast('Failed to save BBS entry', 'error');
    }
  };

  // --- Delete Entry ---
  const handleDeleteEntry = async (id: string) => {
    if (!activeProjectId) return;
    const ok = await deleteBbsItemApi(activeProjectId, id);
    if (ok) {
      showToast('Bar mark deleted');
      loadBbsItems();
    } else {
      showToast('Failed to delete BBS entry', 'error');
    }
  };

  // --- Add New Named Schedule ---
  const handleCreateSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScheduleName.trim()) return;
    setActiveScheduleName(newScheduleName.trim());
    setNewScheduleName('');
    showToast(`Active schedule switched to: ${newScheduleName.trim()}`);
  };

  // --- Active Schedule rollup by diameter ---
  const activeScheduleRollup = useMemo(() => {
    const rollupMap: Record<number, number> = {};
    
    // Initialize standard sizes
    REBAR_WEIGHTS_BS4466.forEach(w => {
      rollupMap[w.diameter] = 0;
    });

    activeItems.forEach(item => {
      const calcs = computeRowCalculations({
        stockBarLength: item.stockBarLength,
        cutLength: item.totalCutLength,
        totalBars: item.totalBars,
        actualNoPerStockBar: item.actualNoPerStockBar
      });
      if (rollupMap[item.barDiameter] !== undefined) {
        rollupMap[item.barDiameter] += calcs.totalLength;
      }
    });

    return REBAR_WEIGHTS_BS4466.map(w => {
      const totalLength = rollupMap[w.diameter] || 0;
      const totalWeightKg = totalLength * w.weight;
      const totalWeightTon = totalWeightKg / 1000;
      return {
        diameter: w.diameter,
        weightPerM: w.weight,
        totalLength,
        totalWeightKg,
        totalWeightTon
      };
    }).filter(row => row.totalLength > 0);
  }, [activeItems]);

  const activeScheduleTotalTons = useMemo(() => {
    return activeScheduleRollup.reduce((sum, r) => sum + r.totalWeightTon, 0);
  }, [activeScheduleRollup]);

  // --- Project-Wide Rollup (Rolls up tonnage across all schedules) ---
  const projectWideRollup = useMemo(() => {
    const rollupMap: Record<number, number> = {};
    
    REBAR_WEIGHTS_BS4466.forEach(w => {
      rollupMap[w.diameter] = 0;
    });

    items.forEach(item => {
      const calcs = computeRowCalculations({
        stockBarLength: item.stockBarLength,
        cutLength: item.totalCutLength,
        totalBars: item.totalBars,
        actualNoPerStockBar: item.actualNoPerStockBar
      });
      if (rollupMap[item.barDiameter] !== undefined) {
        rollupMap[item.barDiameter] += calcs.totalLength;
      }
    });

    return REBAR_WEIGHTS_BS4466.map(w => {
      const totalLength = rollupMap[w.diameter] || 0;
      const totalWeightKg = totalLength * w.weight;
      const totalWeightTon = totalWeightKg / 1000;
      return {
        diameter: w.diameter,
        weightPerM: w.weight,
        totalLength,
        totalWeightKg,
        totalWeightTon
      };
    }).filter(row => row.totalLength > 0);
  }, [items]);

  const projectWideTotalTons = useMemo(() => {
    return projectWideRollup.reduce((sum, r) => sum + r.totalWeightTon, 0);
  }, [projectWideRollup]);

  // --- Send to Rate Analysis Action ---
  const handleSendToRateAnalysis = async (diameter: number, tonnage: number) => {
    if (tonnage <= 0) return;
    
    try {
      // 1. Fetch existing records for active project/location (using Default "Lagos, Nigeria" or first matched)
      const location = "Lagos, Nigeria";
      const existingRecords = await fetchRateAnalysisRecordsApi(location);
      
      // 2. Look for matching rebar item.
      // Rebar items: High-Tensile rebar has calculatorType === 'rebar'
      // Find if we have a rate analysis record specifically matching this rebar size or rebar item (item-2-6 or rebar category)
      let record = existingRecords.find(r => r.rebarDiameterMm === diameter);
      
      // Fallback: search for item-2-6 (High-Tensile Steel Reinforcement)
      if (!record) {
        record = existingRecords.find(r => r.itemId === 'item-2-6');
      }

      // If still not found, let's create a new record envelope
      const basePrice = 1250000; // default 1.25M per ton
      const laborCost = 85000;
      const netRate = basePrice * 1.05; // default 5% waste
      const profitPct = 15;
      const compositeRate = (netRate + laborCost) * (1 + profitPct / 100);

      const payload: any = {
        location,
        sectionId: 'sec-2',
        itemId: record?.itemId || 'item-2-6',
        element: 'Concrete',
        unit: 'ton',
        title: record?.title || `High-Tensile Steel Reinforcement (Y${diameter} Rebar)`,
        rawMaterialBasePrice: record?.rawMaterialBasePrice || basePrice,
        itemLengthM: 1,
        itemWidthM: 1,
        laborCostPerUnitArea: record?.laborCostPerUnitArea || laborCost,
        plantCostPerUnitArea: record?.plantCostPerUnitArea || 0,
        wasteAllowancePercent: record?.wasteAllowancePercent || 5,
        overheadProfitPercent: record?.overheadProfitPercent || profitPct,
        derivedMaterialRate: record?.derivedMaterialRate || netRate,
        analyzedCompositeRate: record?.analyzedCompositeRate || compositeRate,
        calculationDetailsJson: record?.calculationDetailsJson || '{}',
        rebarDiameterMm: diameter,
        rebarWeightFactorKgM: REBAR_WEIGHTS_BS4466.find(w => w.diameter === diameter)?.weight || 1.577,
        quantityTons: tonnage
      };

      if (record?.id) {
        payload.id = record.id;
      }

      const saved = await saveRateAnalysisRecordApi(payload);
      if (saved) {
        showToast(`Successfully pushed ${tonnage.toFixed(4)} tons of Y${diameter} rebar to Lagos Rate Analysis!`);
        // Navigate back to rate-analysis tab
        setTimeout(() => {
          onNavigateTab('rate-analysis');
        }, 1200);
      } else {
        showToast('Failed to send tonnage to Rate Analysis page.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error executing Rate Analysis synchronization.', 'error');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!activeProjectId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 bg-surface-dark/95 text-white/50 min-h-screen">
        <Info className="w-16 h-16 text-emerald-400 mb-4 animate-pulse" />
        <h2 className="text-xl font-black text-white mb-2">No Active Project Selected</h2>
        <p className="text-xs text-white/30 max-w-sm text-center">
          Select or open a project first in the Projects tab to build a Bar Bending Schedule.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-6 space-y-6 bg-slate-950 text-white min-h-screen font-sans select-text overflow-y-auto">
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed top-6 right-6 px-5 py-3 rounded-2xl border flex items-center space-x-3 shadow-glow transition-all duration-300 z-50 ${
          toastMessage.type === 'success' 
            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' 
            : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
        }`}>
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-xs font-bold font-mono">{toastMessage.text}</span>
        </div>
      )}

      {/* Header section (Hidden on print) */}
      <div className="flex items-center justify-between border-b border-surface-edge/20 pb-4 print:hidden">
        <div>
          <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest bg-emerald-500/10 px-2.5 py-1 rounded-md">
            Steel Estimation Engine
          </span>
          <h1 className="text-3xl font-black text-white mt-1.5 tracking-tight flex items-center space-x-3">
            <Scissors className="w-8 h-8 text-emerald-400 animate-pulse" />
            <span>Bar Bending Schedule (BBS) Workspace</span>
          </h1>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={loadBbsItems}
            className="p-2.5 bg-surface-dark hover:bg-surface-card rounded-xl border border-surface-edge/20 text-white/70 hover:text-white transition-all"
            title="Refresh database records"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button 
            onClick={handlePrint}
            className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold text-xs text-white shadow-glow transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Export PDF</span>
          </button>
        </div>
      </div>

      {/* Project details & schedule selection cards (Hidden on print) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 print:hidden">
        {/* Named Schedule Switcher */}
        <div className="bg-surface-dark/95 border border-surface-edge/20 p-5 rounded-3xl backdrop-blur-xl flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-3">
              1. Select Schedule Tab
            </h2>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {scheduleNames.map((name) => (
                <button
                  key={name}
                  onClick={() => {
                    setActiveScheduleName(name);
                    setFormBarMark('');
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeScheduleName === name 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 shadow-glow' 
                      : 'text-white/40 hover:text-white/70 hover:bg-surface-card/35'
                  }`}
                >
                  <span>{name}</span>
                  <span className="text-[10px] text-white/30 font-mono">
                    {items.filter(i => i.scheduleName === name).length} marks
                  </span>
                </button>
              ))}
            </div>
          </div>
          
          <form onSubmit={handleCreateSchedule} className="mt-4 border-t border-surface-edge/15 pt-3 flex space-x-1.5">
            <input
              type="text"
              placeholder="New schedule..."
              value={newScheduleName}
              onChange={(e) => setNewScheduleName(e.target.value)}
              className="flex-1 input-field bg-slate-900/60 text-white text-[11px] font-bold border-surface-edge/25 focus:ring-emerald-500 py-1.5 px-3 rounded-lg"
            />
            <button 
              type="submit" 
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white font-bold text-[11px] transition-all shrink-0"
            >
              Add
            </button>
          </form>
        </div>

        {/* Project setup inputs */}
        <div className="col-span-2 bg-surface-dark/95 border border-surface-edge/20 p-5 rounded-3xl backdrop-blur-xl">
          <h2 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-3">
            2. Project Schedule References
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] text-white/40 font-bold mb-1">Structure Description</label>
              <input
                type="text"
                placeholder="e.g. Ground Floor Beams / Slabs"
                className="w-full input-field bg-slate-900/60 text-white text-[11px] font-semibold border-surface-edge/25 py-2 px-3 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[10px] text-white/40 font-bold mb-1">Schedule Reference No.</label>
              <input
                type="text"
                defaultValue="BBS/CIV/GF-B1"
                className="w-full input-field bg-slate-900/60 text-white text-[11px] font-mono font-semibold border-surface-edge/25 py-2 px-3 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[10px] text-white/40 font-bold mb-1">Project Stock Length (m)</label>
              <input
                type="number"
                step="0.1"
                min="1"
                value={stockBarLength}
                onChange={(e) => {
                  setStockBarLength(Number(e.target.value));
                  setIsManualActual(false); // Recalculate defaults
                }}
                className="w-full input-field bg-slate-900/60 text-white text-[11px] font-mono font-bold border-surface-edge/25 focus:ring-emerald-500 py-2 px-3 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[10px] text-white/40 font-bold mb-1">Active Named Section</label>
              <div className="text-[11px] font-black text-emerald-400 py-2 bg-emerald-500/5 border border-emerald-500/10 px-3 rounded-lg text-center uppercase tracking-widest">
                {activeScheduleName}
              </div>
            </div>
          </div>
        </div>

        {/* Project Rollup Summary */}
        <div className="bg-surface-dark/95 border border-surface-edge/20 p-5 rounded-3xl backdrop-blur-xl flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-1.5 flex items-center space-x-1.5">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Project Rollup</span>
            </h2>
            <p className="text-[10px] text-white/30 mb-3">Combined schedules tonnage</p>
            <div className="text-center py-2 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
              <span className="text-2xl font-black text-emerald-400 font-mono">
                {projectWideTotalTons.toFixed(4)}
              </span>
              <span className="text-[10px] text-emerald-400 font-bold block uppercase tracking-wider">
                Total Tons
              </span>
            </div>
          </div>
          <div className="text-[10px] text-white/40 font-semibold border-t border-surface-edge/15 pt-2 text-center">
            {scheduleNames.length} named schedules active
          </div>
        </div>
      </div>

      {/* Main Schedule Input Form (Hidden on print) */}
      <form onSubmit={handleAddEntry} className="bg-surface-dark/95 border border-surface-edge/20 p-5 rounded-3xl backdrop-blur-xl space-y-4 print:hidden">
        <h2 className="text-xs font-black text-emerald-400 uppercase tracking-widest flex items-center space-x-2">
          <Plus className="w-4 h-4 text-emerald-400" />
          <span>Add New Bar Mark Row</span>
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div>
            <label className="block text-[10px] text-white/40 font-bold mb-1">Bar Mark *</label>
            <input
              type="text"
              required
              placeholder="e.g. 01"
              value={formBarMark}
              onChange={(e) => setFormBarMark(e.target.value)}
              className="w-full input-field bg-slate-900/60 text-white text-xs font-bold font-mono border-surface-edge/25 py-2 px-3 rounded-lg"
            />
          </div>
          
          <div>
            <label className="block text-[10px] text-white/40 font-bold mb-1">Shape Description *</label>
            <input
              type="text"
              required
              placeholder="e.g. L-shape"
              value={formShapeLabel}
              onChange={(e) => setFormShapeLabel(e.target.value)}
              className="w-full input-field bg-slate-900/60 text-white text-xs font-bold border-surface-edge/25 py-2 px-3 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-[10px] text-white/40 font-bold mb-1">Size / Diameter (mm) *</label>
            <select
              value={formBarDiameter}
              onChange={(e) => setFormBarDiameter(Number(e.target.value))}
              className="w-full input-field bg-slate-900/60 text-white text-xs font-bold border-surface-edge/25 py-2 px-3 rounded-lg"
            >
              {REBAR_WEIGHTS_BS4466.map((w) => (
                <option key={w.diameter} value={w.diameter}>
                  Y{w.diameter} ({w.weight} kg/m)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-white/40 font-bold mb-1">Cut Length (m) *</label>
            <input
              type="number"
              step="0.001"
              min="0.1"
              required
              value={formCutLength}
              onChange={(e) => setFormCutLength(Number(e.target.value))}
              className="w-full input-field bg-slate-900/60 text-white text-xs font-bold font-mono border-surface-edge/25 py-2 px-3 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-[10px] text-white/40 font-bold mb-1">Nos Required (Qty) *</label>
            <input
              type="number"
              min="1"
              required
              value={formTotalQty}
              onChange={(e) => setFormTotalQty(Number(e.target.value))}
              className="w-full input-field bg-slate-900/60 text-white text-xs font-bold font-mono border-surface-edge/25 py-2 px-3 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-[10px] text-white/40 font-bold mb-1">
              Actual No. / Stock Bar *
            </label>
            <input
              type="number"
              min="1"
              required
              value={formActualNoPerStockBar}
              onChange={(e) => {
                setFormActualNoPerStockBar(Number(e.target.value));
                setIsManualActual(true);
              }}
              className="w-full input-field bg-slate-900/60 text-white text-xs font-bold font-mono border-surface-edge/25 py-2 px-3 rounded-lg"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="flex items-center space-x-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold text-xs text-white shadow-glow transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Row to Schedule</span>
          </button>
        </div>
      </form>

      {/* Printable Sheet Wrapper */}
      <div className="bg-surface-dark/95 border border-surface-edge/20 p-6 rounded-3xl backdrop-blur-xl space-y-6 print:bg-white print:text-black print:border-none print:p-0 print:m-0">
        
        {/* Printable Header */}
        <div className="hidden print:block border-b-2 border-black pb-4 mb-4">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-xl font-black uppercase tracking-tight text-black">Bar Bending Schedule (BS 4466)</h1>
              <p className="text-xs font-bold mt-1">Project Ref: {activeProjectId}</p>
            </div>
            <div className="text-right text-xs">
              <div>Schedule: <strong className="uppercase">{activeScheduleName}</strong></div>
              <div>Stock Bar Length: <strong>{stockBarLength}m</strong></div>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4 print:hidden">
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center space-x-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>Active Schedule Table ({activeScheduleName})</span>
            </h3>
            <span className="text-[10px] text-white/30 font-semibold uppercase tracking-wider">
              {activeItems.length} active entries
            </span>
          </div>

          {/* MAIN SCHEDULE TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 border-b border-surface-edge/25 text-white/40 font-extrabold uppercase tracking-wider print:bg-slate-200 print:text-black print:border-b-2 print:border-black">
                  <th className="py-2.5 px-3">Mark</th>
                  <th className="py-2.5 px-3">Shape Description</th>
                  <th className="py-2.5 px-3 text-center">Dia (mm)</th>
                  <th className="py-2.5 px-3 text-right">Cut Length (m)</th>
                  <th className="py-2.5 px-3 text-right">Nos Used</th>
                  <th className="py-2.5 px-3 text-right">Act/Stock</th>
                  <th className="py-2.5 px-3 text-right">Real No/Bar</th>
                  <th className="py-2.5 px-3 text-right">Approx No/Bar</th>
                  <th className="py-2.5 px-3 text-right">Real No/Bars</th>
                  <th className="py-2.5 px-3 text-right">Approx No/Bars</th>
                  <th className="py-2.5 px-3 text-right">Off-cut (m)</th>
                  <th className="py-2.5 px-3 text-right font-black text-emerald-400 print:text-black">Stock Bars Req</th>
                  <th className="py-2.5 px-3 text-right">End Off-cut (m)</th>
                  <th className="py-2.5 px-3 text-right">No. Off-cuts</th>
                  <th className="py-2.5 px-3 text-right">Total Length (m)</th>
                  <th className="py-2.5 px-3 text-center print:hidden">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-edge/10">
                {activeItems.length === 0 ? (
                  <tr>
                    <td colSpan={16} className="py-8 text-center text-white/30 font-semibold uppercase tracking-wider">
                      No bar marks in this schedule yet.
                    </td>
                  </tr>
                ) : (
                  activeItems.map((item) => {
                    const calcs = computeRowCalculations({
                      stockBarLength: item.stockBarLength,
                      cutLength: item.totalCutLength,
                      totalBars: item.totalBars,
                      actualNoPerStockBar: item.actualNoPerStockBar
                    });

                    return (
                      <tr key={item.id} className="hover:bg-slate-900/40 print:hover:bg-transparent">
                        <td className="py-2 px-3 font-mono font-bold text-emerald-400 print:text-black">{item.barMark}</td>
                        <td className="py-2 px-3 font-medium text-white/70 print:text-black truncate max-w-[120px]" title={item.shapeLabel}>
                          {item.shapeLabel}
                        </td>
                        <td className="py-2 px-3 text-center font-bold">Y{item.barDiameter}</td>
                        <td className="py-2 px-3 text-right font-mono">{item.totalCutLength.toFixed(3)}</td>
                        <td className="py-2 px-3 text-right font-mono">{item.totalBars}</td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-amber-400 print:text-black">{item.actualNoPerStockBar}</td>
                        <td className="py-2 px-3 text-right font-mono text-white/40 print:text-black">{calcs.realNoPerBar.toFixed(4)}</td>
                        <td className="py-2 px-3 text-right font-mono text-white/40 print:text-black">{calcs.approxNoPerBar}</td>
                        <td className="py-2 px-3 text-right font-mono text-white/40 print:text-black">{calcs.realNoOfBars.toFixed(4)}</td>
                        <td className="py-2 px-3 text-right font-mono text-white/40 print:text-black">{calcs.approxNoOfBars}</td>
                        <td className="py-2 px-3 text-right font-mono text-white/40 print:text-black">{calcs.offcutLengthPerBar.toFixed(2)}</td>
                        <td className="py-2 px-3 text-right font-mono font-black text-emerald-400 print:text-black">{calcs.noOfBarsRequired}</td>
                        <td className="py-2 px-3 text-right font-mono text-white/40 print:text-black">{calcs.endOffcut.toFixed(2)}</td>
                        <td className="py-2 px-3 text-right font-mono text-white/40 print:text-black">{calcs.noOfOffcuts}</td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-white print:text-black">{calcs.totalLength.toFixed(2)}</td>
                        <td className="py-2 px-3 text-center print:hidden">
                          <button
                            onClick={() => handleDeleteEntry(item.id)}
                            className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg transition-all"
                            title="Delete entry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* BOTTOM METADATA TABLES */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-surface-edge/20 pt-6">
          
          {/* Active Schedule Rollup table */}
          <div>
            <h4 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-3 flex items-center space-x-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Weight rollup ({activeScheduleName})</span>
            </h4>
            
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 border-b border-surface-edge/20 text-white/40 font-extrabold uppercase tracking-wider print:bg-slate-100 print:text-black">
                  <th className="py-2 px-3">Size (mm)</th>
                  <th className="py-2 px-3 text-right">kg/m Factor</th>
                  <th className="py-2 px-3 text-right">Total Length (m)</th>
                  <th className="py-2 px-3 text-right">Total Weight (kg)</th>
                  <th className="py-2 px-3 text-right font-black text-emerald-400 print:text-black">Tonnage (tons)</th>
                  <th className="py-2 px-3 text-center print:hidden">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-edge/10">
                {activeScheduleRollup.map((row) => (
                  <tr key={row.diameter} className="hover:bg-slate-900/30">
                    <td className="py-2 px-3 font-bold">Y{row.diameter}</td>
                    <td className="py-2 px-3 text-right font-mono">{row.weightPerM.toFixed(3)}</td>
                    <td className="py-2 px-3 text-right font-mono">{row.totalLength.toFixed(2)}</td>
                    <td className="py-2 px-3 text-right font-mono">{row.totalWeightKg.toFixed(2)}</td>
                    <td className="py-2 px-3 text-right font-mono font-black text-emerald-400 print:text-black">
                      {row.totalWeightTon.toFixed(5)}
                    </td>
                    <td className="py-2 px-3 text-center print:hidden">
                      <button
                        onClick={() => handleSendToRateAnalysis(row.diameter, row.totalWeightTon)}
                        className="flex items-center space-x-1 px-2.5 py-1 bg-brand-600/15 hover:bg-brand-600/25 border border-brand-500/35 text-brand-300 font-bold rounded-lg text-[10px] transition-all"
                        title="Send weight to Rate Analysis tab"
                      >
                        <Send className="w-3 h-3" />
                        <span>Send to Rate</span>
                      </button>
                    </td>
                  </tr>
                ))}
                
                {/* Total row */}
                <tr className="bg-slate-900/60 font-black border-t border-surface-edge/20 print:bg-slate-100">
                  <td colSpan={4} className="py-2 px-3 text-right font-extrabold uppercase">Active Schedule Total:</td>
                  <td className="py-2 px-3 text-right font-mono text-emerald-400 print:text-black text-sm">
                    {activeScheduleTotalTons.toFixed(4)} tons
                  </td>
                  <td className="print:hidden"></td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Project-wide rollup table */}
          <div>
            <h4 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-3 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>Project Grand Totals (All Schedules)</span>
            </h4>
            
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 border-b border-surface-edge/20 text-white/40 font-extrabold uppercase tracking-wider print:bg-slate-100 print:text-black">
                  <th className="py-2 px-3">Size (mm)</th>
                  <th className="py-2 px-3 text-right">kg/m Factor</th>
                  <th className="py-2 px-3 text-right">Total Length (m)</th>
                  <th className="py-2 px-3 text-right">Total Weight (kg)</th>
                  <th className="py-2 px-3 text-right font-black text-emerald-400 print:text-black">Tonnage (tons)</th>
                  <th className="py-2 px-3 text-center print:hidden">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-edge/10">
                {projectWideRollup.map((row) => (
                  <tr key={row.diameter} className="hover:bg-slate-900/30">
                    <td className="py-2 px-3 font-bold">Y{row.diameter}</td>
                    <td className="py-2 px-3 text-right font-mono">{row.weightPerM.toFixed(3)}</td>
                    <td className="py-2 px-3 text-right font-mono">{row.totalLength.toFixed(2)}</td>
                    <td className="py-2 px-3 text-right font-mono">{row.totalWeightKg.toFixed(2)}</td>
                    <td className="py-2 px-3 text-right font-mono font-black text-emerald-400 print:text-black">
                      {row.totalWeightTon.toFixed(5)}
                    </td>
                    <td className="py-2 px-3 text-center print:hidden">
                      <button
                        onClick={() => handleSendToRateAnalysis(row.diameter, row.totalWeightTon)}
                        className="flex items-center space-x-1 px-2.5 py-1 bg-brand-600/15 hover:bg-brand-600/25 border border-brand-500/35 text-brand-300 font-bold rounded-lg text-[10px] transition-all"
                        title="Send combined weight to Rate Analysis tab"
                      >
                        <Send className="w-3 h-3" />
                        <span>Send to Rate</span>
                      </button>
                    </td>
                  </tr>
                ))}
                
                {/* Grand Total row */}
                <tr className="bg-slate-900/60 font-black border-t border-surface-edge/20 print:bg-slate-100">
                  <td colSpan={4} className="py-2 px-3 text-right font-extrabold uppercase">Project Grand Total:</td>
                  <td className="py-2 px-3 text-right font-mono text-emerald-400 print:text-black text-sm">
                    {projectWideTotalTons.toFixed(4)} tons
                  </td>
                  <td className="print:hidden"></td>
                </tr>
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </div>
  );
};
