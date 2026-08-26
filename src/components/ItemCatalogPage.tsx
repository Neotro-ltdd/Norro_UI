import React, { useState, useMemo, useEffect } from 'react';
import { 
  BookOpen, 
  Search, 
  Plus, 
  Filter, 
  Layers, 
  Tag, 
  CheckCircle2, 
  Info,
  ChevronRight,
  Sparkles,
  Zap,
  Loader2,
  Pencil,
  Trash2
} from 'lucide-react';
import { ElementType, MeasurementUnit } from '../types/takingOff';
import { ItemCatalogEntry } from '../types/itemCatalog';
import { fetchItemCatalogApi, createItemCatalogEntryApi } from '../api/itemCatalogApi';
import { useUpdateItemCatalogMutation, useDeleteItemCatalogMutation } from '../hooks/useEstimatingQueries';


interface ItemCatalogPageProps {
  catalogItems?: ItemCatalogEntry[];
  isOffline?: boolean;
  onAddCatalogEntry?: (newEntry: ItemCatalogEntry) => void;
}

const ELEMENT_CATEGORIES: ElementType[] = [
  'Substructure',
  'Concrete',
  'Blockwork',
  'Roofing',
  'Doors',
  'Windows',
  'Finishes',
  'Plumbing',
  'Electrical',
  'External Works'
];

export const ItemCatalogPage: React.FC<ItemCatalogPageProps> = ({
  catalogItems: initialCatalogItems = [],
  isOffline = false,
  onAddCatalogEntry
}) => {
  const [items, setItems] = useState<ItemCatalogEntry[]>(initialCatalogItems);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedElement, setSelectedElement] = useState<string>('All');
  
  // React Query Mutations
  const updateMutation = useUpdateItemCatalogMutation();
  const deleteMutation = useDeleteItemCatalogMutation();

  // Create Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [newEntry, setNewEntry] = useState<Partial<ItemCatalogEntry>>({
    code: 'NRM2-' + Math.floor(100 + Math.random() * 900),
    title: '',
    standardDescription: '',
    element: 'Blockwork',
    defaultUnit: 'm²',
    boqSection: 'Bill 4: Superstructure'
  });


  // 🌟 FETCH LIVE ITEM CATALOG FROM C# BACKEND API ON MOUNT
  const loadItemCatalog = async () => {
    setLoading(true);
    const apiItems = await fetchItemCatalogApi();
    if (apiItems.length > 0) {
      setItems(apiItems);
    } else if (initialCatalogItems.length > 0) {
      setItems(initialCatalogItems);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadItemCatalog();
  }, []);

  const handleCreateCatalogItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.standardDescription && !newEntry.title) return;

    // 🌟 HTTP POST /api/item-catalog OVER NETWORK
    const created = await createItemCatalogEntryApi(newEntry);
    if (created) {
      setItems(prev => [created, ...prev]);
      if (onAddCatalogEntry) onAddCatalogEntry(created);
    } else {
      const fallback: ItemCatalogEntry = {
        id: 'cat-' + Date.now(),
        code: newEntry.code || 'NRM2-00',
        boqSection: (newEntry.boqSection || 'Bill 4: Superstructure') as any,
        subCategory: newEntry.element || 'General',
        element: (newEntry.element || 'Blockwork') as ElementType,
        title: (newEntry.title || newEntry.standardDescription || 'Custom Work Item').slice(0, 40),
        standardDescription: newEntry.standardDescription || newEntry.title || '',
        defaultUnit: (newEntry.defaultUnit || 'm²') as MeasurementUnit,
        categoryTags: [newEntry.element || 'Work', newEntry.code || 'NRM2'],
        isCustom: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setItems(prev => [fallback, ...prev]);
      if (onAddCatalogEntry) onAddCatalogEntry(fallback);
    }

    setIsModalOpen(false);
    setNewEntry({
      code: 'NRM2-' + Math.floor(100 + Math.random() * 900),
      title: '',
      standardDescription: '',
      element: 'Blockwork',
      defaultUnit: 'm²',
      boqSection: 'Bill 4: Superstructure'
    });
  };

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const desc = item.standardDescription || item.title || '';
      const matchesSearch = desc.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            item.boqSection.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesElement = selectedElement === 'All' || item.element === selectedElement;
      return matchesSearch && matchesElement;
    });
  }, [items, searchQuery, selectedElement]);


  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 font-sans duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>

          <h1 className="text-3xl font-black text-white mt-1 tracking-tight">NRM2 / BESMM4 Standard Item Catalog</h1>
          <p className="mt-1 text-xs text-white/40 max-w-2xl">
            Pre-defined standardized work descriptions and measurement units for automated Bill of Quantities (BOQ) generation. Updates sync over HTTP network tab to SQL database.
          </p>
        </div>

        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary text-xs flex items-center space-x-1.5 py-2.5 px-4 shadow-lg shadow-brand-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom Catalog Item</span>
        </button>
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
            placeholder="Search catalog code, description or BOQ section (e.g. NRM2-14, Sandcrete block)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-10 text-xs font-medium"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setSelectedElement('All')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
              selectedElement === 'All' ? 'bg-surface-dark text-white shadow-sm' : 'bg-surface-dark/60 text-white/50 hover:bg-surface-edge/40'
            }`}
          >
            All Elements
          </button>
          {ELEMENT_CATEGORIES.map(elem => (
            <button
              key={elem}
              onClick={() => setSelectedElement(elem)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                selectedElement === elem ? 'bg-surface-dark text-white shadow-sm' : 'bg-surface-dark/60 text-white/50 hover:bg-surface-edge/40'
              }`}
            >
              {elem}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Table */}
      <div className="bg-surface-card rounded-3xl border border-surface-edge/30 shadow-sm overflow-hidden space-y-4">
        <div className="p-6 border-b border-surface-edge/20 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-white">Standard Work Descriptions Library</h3>
            <p className="text-xs text-white/40">Items available for one-click import into taking-off sheets</p>
          </div>
          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-500/20">
            {filteredItems.length} Entries Listed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-dark/60/90 text-white/70 uppercase tracking-wider font-extrabold border-b border-surface-edge/30">
              <tr>
                <th className="py-3.5 px-4">Item Code</th>
                <th className="py-3.5 px-4">Work Description</th>
                <th className="py-3.5 px-4">Element Category</th>
                <th className="py-3.5 px-4">Unit</th>
                <th className="py-3.5 px-4">BOQ Section</th>
                <th className="py-3.5 px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-edge/20 bg-surface-card">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-white/30">
                    <div className="flex items-center justify-center space-x-2">
                      <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
                      <span className="font-bold">Fetching catalog entries from C# SQL database...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-white/30 font-medium">
                    No catalog items match your search query.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-dark/40/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-white whitespace-nowrap">
                      {item.code}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-white/90 max-w-md">
                      {item.standardDescription || item.title}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 bg-surface-dark/60 text-white/70 font-extrabold rounded-lg text-[10px]">
                        {item.element}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 bg-brand-500/15 text-brand-300 font-black rounded-md text-[10px]">
                        {item.defaultUnit}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-white/50 font-medium whitespace-nowrap">
                      {item.boqSection}
                    </td>                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => {
                            const newDesc = prompt('Update work description:', item.standardDescription || item.title);
                            if (newDesc && newDesc.trim()) {
                              updateMutation.mutate({
                                id: item.id,
                                entry: { ...item, standardDescription: newDesc.trim() }
                              });
                            }
                          }}
                          className="p-1.5 hover:bg-brand-500/15 rounded-lg transition-colors group"
                          title="Edit entry"
                        >
                          <Pencil className="w-3.5 h-3.5 text-white/30 group-hover:text-brand-400" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete catalog entry "${item.code}"? This cannot be undone.`)) {
                              deleteMutation.mutate(item.id);
                            }
                          }}
                          className="p-1.5 hover:bg-red-500/15 rounded-lg transition-colors group"
                          title="Delete entry"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-white/30 group-hover:text-red-400" />
                        </button>
                      </div>
                    </td>



                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE CATALOG ENTRY MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-surface-dark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-card rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl border border-surface-edge/20">
            <div className="flex items-center justify-between border-b border-surface-edge/20 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-white">Add Custom Standard Catalog Item</h3>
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

            <form onSubmit={handleCreateCatalogItem} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-white/70 mb-1">Catalog Item Code *</label>
                  <input 
                    type="text" 
                    required 
                    value={newEntry.code} 
                    onChange={(e) => setNewEntry(prev => ({ ...prev, code: e.target.value }))}
                    className="input-field font-mono font-bold text-xs" 
                  />
                </div>
                <div>
                  <label className="block font-bold text-white/70 mb-1">Element Category *</label>
                  <select 
                    value={newEntry.element}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, element: e.target.value as any }))}
                    className="input-field font-bold text-xs"
                  >
                    {ELEMENT_CATEGORIES.map(elem => <option key={elem} value={elem}>{elem}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-white/70 mb-1">Standard Work Description *</label>
                <textarea 
                  required 
                  rows={3}
                  placeholder="e.g. 225mm thick sandcrete block walling in 1:4 cement sand mortar..."
                  value={newEntry.standardDescription || ''} 
                  onChange={(e) => setNewEntry(prev => ({ ...prev, standardDescription: e.target.value, title: e.target.value.slice(0, 40) }))}
                  className="input-field font-bold text-xs resize-none" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-white/70 mb-1">Measurement Unit *</label>
                  <input 
                    type="text" 
                    required 
                    value={newEntry.defaultUnit || 'm²'} 
                    onChange={(e) => setNewEntry(prev => ({ ...prev, defaultUnit: e.target.value as any }))}
                    className="input-field font-bold text-xs" 
                  />
                </div>
                <div>
                  <label className="block font-bold text-white/70 mb-1">Sub-Category</label>
                  <input 
                    type="text" 
                    value={newEntry.subCategory || ''} 
                    onChange={(e) => setNewEntry(prev => ({ ...prev, subCategory: e.target.value }))}
                    className="input-field font-bold text-xs" 
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-white/70 mb-1">BOQ Section / Bill Title</label>
                <input 
                  type="text" 
                  value={newEntry.boqSection || ''} 
                  onChange={(e) => setNewEntry(prev => ({ ...prev, boqSection: e.target.value as any }))}
                  className="input-field font-bold text-xs" 
                />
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
                  Save Item to Catalog DB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
