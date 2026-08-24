import React, { useState, useMemo, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Edit3, 
  Check, 
  RefreshCw, 
  MapPin, 
  Clock, 
  Award, 
  HardHat, 
  Briefcase,
  Zap,
  Loader2,
  Trash2
} from 'lucide-react';
import { LaborRateItem } from '../types/takingOff';

import { fetchLaborRatesApi, createLaborRateApi, updateLaborRateApi, deleteLaborRateApi } from '../api/laborRatesApi';

interface LaborRatesPageProps {
  rates?: LaborRateItem[];
  isOffline?: boolean;
  onUpdateRate?: (id: string, newDailyGangRate: number, newDailyOutput: number) => void;
  onAddRateItem?: (newItem: LaborRateItem) => void;
}

const SKILL_LEVELS: string[] = [
  'Master Artisan',
  'Skilled Gang',
  'Semi-Skilled',
  'Helper'
];

export const LaborRatesPage: React.FC<LaborRatesPageProps> = ({
  rates: initialRates = [],
  isOffline = false,
  onUpdateRate,
  onAddRateItem
}) => {
  const [items, setItems] = useState<LaborRateItem[]>(initialRates);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSkill, setSelectedSkill] = useState<string>('All');
  
  // Editing inline state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editGangRate, setEditGangRate] = useState<number>(0);
  const [editOutput, setEditOutput] = useState<number>(0);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [newItemData, setNewItemData] = useState<Partial<LaborRateItem>>({
    code: 'LAB-' + Math.floor(100 + Math.random() * 900),
    tradeTitle: '',
    skillLevel: 'Skilled Gang',
    dailyGangRate: 15000,
    dailyOutputUnitArea: 10,
    unit: 'm²'
  });


  // 🌟 FETCH LIVE LABOR RATES FROM C# BACKEND API ON MOUNT
  const loadLaborRates = async () => {
    setLoading(true);
    const apiRates = await fetchLaborRatesApi();
    if (apiRates.length > 0) {
      setItems(apiRates);
    } else if (initialRates.length > 0) {
      setItems(initialRates);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadLaborRates();
  }, []);

  const handleEditClick = (item: LaborRateItem) => {
    setEditingId(item.id);
    setEditGangRate(item.dailyGangRate);
    setEditOutput(item.dailyOutputUnitArea);
  };

  const handleSaveRate = async (id: string) => {
    // 🌟 HTTP PUT /api/labor-rates/{id} OVER NETWORK
    await updateLaborRateApi(id, editGangRate, editOutput);
    
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        const derived = editOutput > 0 ? Math.round(editGangRate / editOutput) : 0;
        return {
          ...item,
          dailyGangRate: editGangRate,
          dailyOutputUnitArea: editOutput,
          derivedLaborRatePerUnit: derived,
          lastUpdated: new Date().toISOString()
        };
      }
      return item;
    }));

    if (onUpdateRate) onUpdateRate(id, editGangRate, editOutput);
    setEditingId(null);
  };

  const handleDeleteRate = async (id: string) => {
    // 🌟 HTTP DELETE /api/labor-rates/{id} OVER NETWORK
    await deleteLaborRateApi(id);
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const handleCreateLaborRate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemData.tradeTitle || !newItemData.dailyGangRate) return;

    // 🌟 HTTP POST /api/labor-rates OVER NETWORK
    const created = await createLaborRateApi(newItemData);
    if (created) {
      setItems(prev => [created, ...prev]);
      if (onAddRateItem) onAddRateItem(created);
    } else {
      const derived = (newItemData.dailyOutputUnitArea || 0) > 0 
        ? Math.round((newItemData.dailyGangRate || 0) / (newItemData.dailyOutputUnitArea || 1))
        : 0;

      const fallback: LaborRateItem = {
        id: 'lab-' + Date.now(),
        code: newItemData.code || 'LAB-000',
        tradeTitle: newItemData.tradeTitle || '',
        category: 'Masonry & Blockwork',


        skillLevel: (newItemData.skillLevel || 'Skilled Gang') as any,
        dailyGangRate: newItemData.dailyGangRate || 0,
        dailyOutputUnitArea: newItemData.dailyOutputUnitArea || 1,
        derivedLaborRatePerUnit: derived,
        unit: (newItemData.unit || 'm²') as any,
        lastUpdated: new Date().toISOString()
      };

      setItems(prev => [fallback, ...prev]);
      if (onAddRateItem) onAddRateItem(fallback);
    }

    setIsModalOpen(false);
    setNewItemData({
      code: 'LAB-' + Math.floor(100 + Math.random() * 900),
      tradeTitle: '',
      skillLevel: 'Skilled Gang',
      dailyGangRate: 15000,
      dailyOutputUnitArea: 10,
      unit: 'm²'
    });
  };


  const filteredRates = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.tradeTitle.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.code.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSkill = selectedSkill === 'All' || item.skillLevel === selectedSkill;
      return matchesSearch && matchesSkill;
    });
  }, [items, searchQuery, selectedSkill]);

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 font-sans duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>

          <h1 className="text-3xl font-black text-white mt-1 tracking-tight">Labor & Skilled Craft Rates Directory</h1>
          <p className="mt-1 text-xs text-white/40 max-w-2xl">
            Standard daily gang wages, daily output rates, and derived unit labor costs. Updates sync live over the HTTP network tab to SQL database.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={loadLaborRates} 
            className="btn-secondary text-xs flex items-center space-x-1.5 py-2.5 px-4"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Rates</span>
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="btn-primary text-xs flex items-center space-x-1.5 py-2.5 px-4 shadow-lg shadow-brand-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Skilled Trade Rate</span>
          </button>
        </div>
      </div>

      {isOffline && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-bold rounded-2xl flex items-center space-x-2">
          <span>⚠️ Network Offline: Displaying read-only local cached data. Please check your backend connection.</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-surface-card p-4 rounded-2xl border border-surface-edge/30 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
          <input 
            type="text" 
            placeholder="Search trade title or code (e.g. Masonry Gang, Steel Fixer, LAB-MSO-01)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-10 text-xs font-medium"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setSelectedSkill('All')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
              selectedSkill === 'All' ? 'bg-surface-dark text-white shadow-sm' : 'bg-surface-dark/60 text-white/50 hover:bg-surface-edge/40'
            }`}
          >
            All Skill Levels
          </button>
          {SKILL_LEVELS.map(skill => (
            <button
              key={skill}
              onClick={() => setSelectedSkill(skill)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                selectedSkill === skill ? 'bg-surface-dark text-white shadow-sm' : 'bg-surface-dark/60 text-white/50 hover:bg-surface-edge/40'
              }`}
            >
              {skill}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface-card rounded-3xl border border-surface-edge/30 shadow-sm overflow-hidden space-y-4">
        <div className="p-6 border-b border-surface-edge/20 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-white">Active Labor & Skilled Trade Rates</h3>
            <p className="text-xs text-white/40">Derived labor rates feed directly into Quantity Surveying composite rate build-ups</p>
          </div>
          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-500/20">
            {filteredRates.length} Trades Active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-dark/60/90 text-white/70 uppercase tracking-wider font-extrabold border-b border-surface-edge/30">
              <tr>
                <th className="py-3.5 px-4">Trade Code & Title</th>
                <th className="py-3.5 px-4">Skill Classification</th>
                <th className="py-3.5 px-4 text-right">Daily Gang Wage (₦/day)</th>
                <th className="py-3.5 px-4 text-right">Daily Gang Output</th>
                <th className="py-3.5 px-4 text-right">Derived Unit Labor Rate (₦)</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-edge/20 bg-surface-card">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-white/30">
                    <div className="flex items-center justify-center space-x-2">
                      <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
                      <span className="font-bold">Fetching labor rates from C# SQL database...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredRates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-white/30 font-medium">
                    No trade rates match your search query.
                  </td>
                </tr>
              ) : (
                filteredRates.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-dark/40/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">{item.tradeTitle}</div>
                      <span className="text-[10px] font-mono text-white/40">{item.code}</span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 bg-brand-500/10 text-brand-400 font-extrabold rounded-lg text-[10px]">
                        {item.skillLevel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-white/90">
                      {editingId === item.id ? (
                        <input 
                          type="number"
                          step="500"
                          value={editGangRate}
                          onChange={(e) => setEditGangRate(parseFloat(e.target.value) || 0)}
                          className="input-field py-1 px-2 text-right font-mono font-bold text-xs w-28 border-emerald-500"
                        />
                      ) : (
                        <span>₦{item.dailyGangRate.toLocaleString()} / day</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-white/70">
                      {editingId === item.id ? (
                        <input 
                          type="number"
                          step="0.5"
                          value={editOutput}
                          onChange={(e) => setEditOutput(parseFloat(e.target.value) || 1)}
                          className="input-field py-1 px-2 text-right font-mono font-bold text-xs w-20 border-emerald-500"
                        />
                      ) : (
                        <span>{item.dailyOutputUnitArea} {item.unit}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-black text-emerald-600 text-sm">
                      ₦{item.derivedLaborRatePerUnit.toLocaleString()} / {item.unit.split('/')[0]}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {editingId === item.id ? (
                        <button
                          type="button"
                          onClick={() => handleSaveRate(item.id)}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-lg text-[11px] shadow-sm flex items-center space-x-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                      ) : (
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            type="button"
                            onClick={() => handleEditClick(item)}
                            className="p-1.5 text-white/50 hover:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition-colors"
                            title="Edit Rate"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRate(item.id)}
                            className="p-1.5 text-white/30 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Rate"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE NEW LABOR RATE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-surface-dark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-card rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl border border-surface-edge/20">
            <div className="flex items-center justify-between border-b border-surface-edge/20 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-white">Add New Skilled Trade Labor Rate</h3>
                <p className="text-xs text-white/40">Creates record in SQL Server database over HTTP network</p>
              </div>
              <button 
                type="button" 
                onClick={() => setIsModalOpen(false)}
                className="text-white/30 hover:text-white/50 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateLaborRate} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-white/70 mb-1">Trade Title & Gang Composition *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Masonry Gang (1 Master Mason + 2 Helpers)"
                  value={newItemData.tradeTitle} 
                  onChange={(e) => setNewItemData(prev => ({ ...prev, tradeTitle: e.target.value }))}
                  className="input-field font-bold text-xs" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-white/70 mb-1">Skill Level *</label>
                  <select 
                    value={newItemData.skillLevel}
                    onChange={(e) => setNewItemData(prev => ({ ...prev, skillLevel: e.target.value as any }))}
                    className="input-field font-bold text-xs"
                  >
                    {SKILL_LEVELS.map(skill => <option key={skill} value={skill}>{skill}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-white/70 mb-1">Output Unit *</label>
                  <input 
                    type="text" 
                    required 
                    value={newItemData.unit} 
                    onChange={(e) => setNewItemData(prev => ({ ...prev, unit: e.target.value as any }))}
                    className="input-field font-bold text-xs" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-white/70 mb-1">Daily Gang Wage (₦/day) *</label>
                  <input 
                    type="number" 
                    required 
                    step="500"
                    value={newItemData.dailyGangRate} 
                    onChange={(e) => setNewItemData(prev => ({ ...prev, dailyGangRate: parseFloat(e.target.value) || 0 }))}
                    className="input-field font-bold text-xs" 
                  />
                </div>
                <div>
                  <label className="block font-bold text-white/70 mb-1">Daily Output per Gang *</label>
                  <input 
                    type="number" 
                    required 
                    step="0.5"
                    value={newItemData.dailyOutputUnitArea} 
                    onChange={(e) => setNewItemData(prev => ({ ...prev, dailyOutputUnitArea: parseFloat(e.target.value) || 1 }))}
                    className="input-field font-bold text-xs" 
                  />
                </div>
              </div>

              <div className="p-3 bg-surface-dark/40 rounded-xl text-xs border border-surface-edge/30">
                <span className="text-white/40 font-bold block">Derived Unit Rate Preview:</span>
                <span className="text-sm font-black text-emerald-600 font-mono">
                  ₦{((newItemData.dailyOutputUnitArea || 0) > 0 ? Math.round((newItemData.dailyGangRate || 0) / (newItemData.dailyOutputUnitArea || 1)) : 0).toLocaleString()} / {newItemData.unit?.split('/')[0]}
                </span>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-surface-edge/20">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary text-xs py-2.5 px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary text-xs py-2.5 px-5 font-extrabold shadow-lg shadow-brand-500/20"
                >
                  Save Labor Rate to DB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
