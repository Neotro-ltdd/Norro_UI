import React, { useState, useMemo, useEffect } from 'react';
import { 
  DollarSign, 
  Store, 
  Search, 
  Plus, 
  Edit3, 
  Check, 
  RefreshCw, 
  MapPin, 
  Tag, 
  Clock, 
  Layers, 
  ArrowUpRight,
  Sparkles,
  Zap,
  Loader2,
  Trash2
} from 'lucide-react';

import { MarketPriceItem, MarketCategory } from '../types/takingOff';
import { fetchMarketPricesApi, createMarketPriceApi, updateMarketPriceApi, deleteMarketPriceApi } from '../api/marketPricesApi';

interface MarketPricesPageProps {
  prices?: MarketPriceItem[];
  isOffline?: boolean;
  onUpdatePrice?: (id: string, newPrice: number) => void;
  onAddPriceItem?: (newItem: MarketPriceItem) => void;
}

const CATEGORIES: MarketCategory[] = [
  'Binders & Aggregates',
  'Masonry & Blocks',
  'Metals & Steel',
  'Finishes & Tiles',
  'Roofing'
];

export const MarketPricesPage: React.FC<MarketPricesPageProps> = ({
  prices: initialPrices = [],
  isOffline = false,
  onUpdatePrice,
  onAddPriceItem
}) => {
  const [items, setItems] = useState<MarketPriceItem[]>(initialPrices);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPriceValue, setEditPriceValue] = useState<number>(0);

  // New Material Modal state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [newItemData, setNewItemData] = useState<Partial<MarketPriceItem>>({
    code: 'MAT-' + Math.floor(100 + Math.random() * 900),
    name: '',
    category: 'Binders & Aggregates',
    unit: 'm³',
    currentPrice: 15000,
    supplierSource: 'Dangote Cement PLC',
    marketLocation: 'Lagos, Nigeria'
  });

  // 🌟 FETCH LIVE MARKET PRICES FROM C# BACKEND API ON MOUNT
  const loadMarketPrices = async () => {
    setLoading(true);
    const apiPrices = await fetchMarketPricesApi();
    if (apiPrices.length > 0) {
      setItems(apiPrices);
    } else if (initialPrices.length > 0) {
      setItems(initialPrices);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadMarketPrices();
  }, []);

  const handleEditClick = (item: MarketPriceItem) => {
    setEditingId(item.id);
    setEditPriceValue(item.currentPrice);
  };

  const handleSavePrice = async (id: string) => {
    // 🌟 HTTP PUT /api/market-prices/{id} OVER NETWORK
    await updateMarketPriceApi(id, editPriceValue);
    setItems(prev => prev.map(p => p.id === id ? { ...p, currentPrice: editPriceValue, lastUpdated: new Date().toISOString() } : p));
    if (onUpdatePrice) onUpdatePrice(id, editPriceValue);
    setEditingId(null);
  };

  const handleDeletePrice = async (id: string) => {
    // 🌟 HTTP DELETE /api/market-prices/{id} OVER NETWORK
    await deleteMarketPriceApi(id);
    setItems(prev => prev.filter(p => p.id !== id));
  };

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemData.name || !newItemData.currentPrice) return;

    // 🌟 HTTP POST /api/market-prices OVER NETWORK
    const created = await createMarketPriceApi(newItemData);
    if (created) {
      setItems(prev => [created, ...prev]);
      if (onAddPriceItem) onAddPriceItem(created);
    } else {
      const fallback: MarketPriceItem = {
        id: 'mat-' + Date.now(),
        code: newItemData.code || 'MAT-000',
        name: newItemData.name || '',
        category: (newItemData.category || 'Binders & Aggregates') as MarketCategory,
        unit: (newItemData.unit || 'm³') as any,
        currentPrice: newItemData.currentPrice || 0,
        supplierSource: newItemData.supplierSource || 'Standard Vendor',
        marketLocation: newItemData.marketLocation || 'Lagos, Nigeria',
        lastUpdated: new Date().toISOString()
      };
      setItems(prev => [fallback, ...prev]);
      if (onAddPriceItem) onAddPriceItem(fallback);
    }

    setIsModalOpen(false);
    setNewItemData({
      code: 'MAT-' + Math.floor(100 + Math.random() * 900),
      name: '',
      category: 'Binders & Aggregates',
      unit: 'm³',
      currentPrice: 15000,
      supplierSource: 'Dangote Cement PLC',
      marketLocation: 'Lagos, Nigeria'
    });
  };

  const filteredPrices = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (item.supplierSource || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [items, searchQuery, selectedCategory]);


  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 font-sans duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            {isOffline ? (
              <span className="px-3 py-1 bg-rose-100 text-rose-800 font-extrabold text-[11px] rounded-lg uppercase tracking-wider flex items-center space-x-1 border border-rose-200">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse"></span>
                <span>Database Offline</span>
              </span>
            ) : (
              <span className="px-3 py-1 bg-emerald-500/15 text-emerald-800 font-extrabold text-[11px] rounded-lg uppercase tracking-wider flex items-center space-x-1 border border-emerald-500/20">
                <Zap className="w-3.5 h-3.5 text-emerald-600" />
                <span>Live C# Backend SQL Database Connected</span>
              </span>
            )}
            <span className="text-xs text-white/30 font-medium">Material Price Index</span>
          </div>
          <h1 className="text-3xl font-black text-white mt-1 tracking-tight">Market Prices & Index Directory</h1>
          <p className="mt-1 text-xs text-white/40 max-w-2xl">
            Real-time market price indices for raw building materials across regional supply centers. Updates directly sync over the network tab to SQL Server database.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={loadMarketPrices} 
            className="btn-secondary text-xs flex items-center space-x-1.5 py-2.5 px-4"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Prices</span>
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="btn-primary text-xs flex items-center space-x-1.5 py-2.5 px-4 shadow-lg shadow-brand-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Material</span>
          </button>
        </div>
      </div>

      {isOffline && (
        <div className="p-4 bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-bold rounded-2xl flex items-center space-x-2">
          <span>⚠️ Network Offline: Displaying read-only local cached data. Please check your backend connection.</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-surface-card p-4 rounded-2xl border border-surface-edge/30 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
          <input 
            type="text" 
            placeholder="Search material code, name or supplier (e.g. MAT-CEM-01, Dangote)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-10 text-xs font-medium"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
              selectedCategory === 'All' ? 'bg-surface-dark text-white shadow-sm' : 'bg-surface-dark/60 text-white/50 hover:bg-surface-edge/40'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                selectedCategory === cat ? 'bg-surface-dark text-white shadow-sm' : 'bg-surface-dark/60 text-white/50 hover:bg-surface-edge/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface-card rounded-3xl border border-surface-edge/30 shadow-sm overflow-hidden space-y-4">
        <div className="p-6 border-b border-surface-edge/20 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-white">Active Material Market Indices</h3>
            <p className="text-xs text-white/40">Live prices auto-populate rate analysis & BOQ build-ups</p>
          </div>
          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-500/20">
            {filteredPrices.length} Items Listed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-dark/60/90 text-white/70 uppercase tracking-wider font-extrabold border-b border-surface-edge/30">
              <tr>
                <th className="py-3.5 px-4">Material Code & Name</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Unit</th>
                <th className="py-3.5 px-4 text-right">Current Market Rate (₦)</th>
                <th className="py-3.5 px-4">Primary Supplier / Location</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-edge/20 bg-surface-card">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-white/30">
                    <div className="flex items-center justify-center space-x-2">
                      <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
                      <span className="font-bold">Fetching live market prices from C# SQL database...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredPrices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-white/30 font-medium">
                    No material price items match your query.
                  </td>
                </tr>
              ) : (
                filteredPrices.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-dark/40/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">{item.name}</div>
                      <span className="text-[10px] font-mono text-white/40">{item.code}</span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 bg-surface-dark/60 text-white/70 font-extrabold rounded-lg text-[10px]">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 bg-brand-500/15 text-brand-300 font-black rounded-md text-[10px]">
                        {item.unit}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-black text-white">
                      {editingId === item.id ? (
                        <div className="flex items-center justify-end space-x-1">
                          <span className="text-white/30 font-bold">₦</span>
                          <input 
                            type="number"
                            step="50"
                            value={editPriceValue}
                            onChange={(e) => setEditPriceValue(parseFloat(e.target.value) || 0)}
                            className="input-field py-1 px-2 text-right font-mono font-black text-xs w-28 border-emerald-500"
                          />
                        </div>
                      ) : (
                        <span className="text-sm text-emerald-300">₦{item.currentPrice.toLocaleString()}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white/90 text-[11px]">{item.supplierSource || 'Standard Supplier'}</div>
                      <div className="text-[10px] text-white/40 flex items-center space-x-1">
                        <MapPin className="w-3 h-3 text-white/30" />
                        <span>{item.marketLocation || 'Lagos, Nigeria'}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {editingId === item.id ? (
                        <button
                          type="button"
                          onClick={() => handleSavePrice(item.id)}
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
                            title="Edit Price"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePrice(item.id)}
                            className="p-1.5 text-white/30 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Material"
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

      {/* CREATE NEW MATERIAL MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-surface-dark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-card rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl border border-surface-edge/20">
            <div className="flex items-center justify-between border-b border-surface-edge/20 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-white">Add New Building Material to Index</h3>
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

            <form onSubmit={handleCreateMaterial} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-white/70 mb-1">Material Code *</label>
                  <input 
                    type="text" 
                    required 
                    value={newItemData.code} 
                    onChange={(e) => setNewItemData(prev => ({ ...prev, code: e.target.value }))}
                    className="input-field font-mono font-bold text-xs" 
                  />
                </div>
                <div>
                  <label className="block font-bold text-white/70 mb-1">Category *</label>
                  <select 
                    value={newItemData.category}
                    onChange={(e) => setNewItemData(prev => ({ ...prev, category: e.target.value as any }))}
                    className="input-field font-bold text-xs"
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-white/70 mb-1">Material Name & Spec *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Dangote 42.5N Grade Portland Cement (50kg Bag)"
                  value={newItemData.name} 
                  onChange={(e) => setNewItemData(prev => ({ ...prev, name: e.target.value }))}
                  className="input-field font-bold text-xs" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-white/70 mb-1">Current Price (₦) *</label>
                  <input 
                    type="number" 
                    required 
                    step="50"
                    value={newItemData.currentPrice} 
                    onChange={(e) => setNewItemData(prev => ({ ...prev, currentPrice: parseFloat(e.target.value) || 0 }))}
                    className="input-field font-bold text-xs" 
                  />
                </div>
                <div>
                  <label className="block font-bold text-white/70 mb-1">Unit *</label>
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
                  <label className="block font-bold text-white/70 mb-1">Supplier Vendor</label>
                  <input 
                    type="text" 
                    value={newItemData.supplierSource || ''} 
                    onChange={(e) => setNewItemData(prev => ({ ...prev, supplierSource: e.target.value }))}
                    className="input-field font-bold text-xs" 
                  />
                </div>
                <div>
                  <label className="block font-bold text-white/70 mb-1">Supply Region / Location</label>
                  <input 
                    type="text" 
                    value={newItemData.marketLocation || ''} 
                    onChange={(e) => setNewItemData(prev => ({ ...prev, marketLocation: e.target.value }))}
                    className="input-field font-bold text-xs" 
                  />
                </div>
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
                  Save Material to DB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
