import React, { useState, useMemo } from 'react';
import { ConfirmDialog } from './ConfirmDialog';

import { 
  Plus, 
  Search, 
  Filter, 
  Box, 
  Ruler, 
  DollarSign, 
  Edit3, 
  Copy, 
  Trash2, 
  Calculator,
  RefreshCw,
  FileSpreadsheet,
  Building2,
  FolderTree,
  ChevronDown,
  ChevronRight,
  ArrowRightLeft
} from 'lucide-react';
import { 
  Project,
  TakingOffItem, 
  ElementType, 
  MeasurementUnit, 
  BOQSection,
  BOQ_SECTION_LIST,
  calculateNetQuantity,
  calculatePayableQuantity
} from '../types/takingOff';
import { TakingOffModal } from './TakingOffModal';
import { SplitScreenTakingOff } from './SplitScreenTakingOff';
import { useTakingOffItemsQuery } from '../hooks/useEstimatingQueries';

interface TakingOffPageProps {
  projects: Project[];
  items: TakingOffItem[];
  onSaveItem: (item: TakingOffItem) => void;
  onDeleteItem: (id: string) => void;
  onDuplicateItem: (item: TakingOffItem) => void;
  activeProjectId?: string;
  isOffline?: boolean;
}

const ALL_ELEMENTS: ElementType[] = [
  'Blockwork',
  'Concrete',
  'Roofing',
  'Finishes',
  'Windows',
  'Doors',
  'Excavation',
  'Steelwork',
  'Plumbing',
  'Electrical',
  'Painting',
  'Flooring',
  'Other'
];

const ALL_UNITS: MeasurementUnit[] = ['m³', 'm²', 'm', 'nr', 'kg', 'ton', 'sum'];

export const TakingOffPage: React.FC<TakingOffPageProps> = ({
  projects: initialProjects,
  items: initialItems,
  onSaveItem,
  onDeleteItem,
  onDuplicateItem,
  activeProjectId,
  isOffline = false
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(activeProjectId || '');
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [selectedElement, setSelectedElement] = useState<string>('');
  const [selectedUnit, setSelectedUnit] = useState<string>('');

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isSplitScreenOpen, setIsSplitScreenOpen] = useState<boolean>(false);
  const [itemToEdit, setItemToEdit] = useState<TakingOffItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; description: string } | null>(null);

  // Use React Query for taking-off items — auto-fetches when selectedProjectId changes
  const targetProjId = selectedProjectId || activeProjectId || (initialProjects[0]?.id);
  const { data: apiItems = [] } = useTakingOffItemsQuery(targetProjId);

  const projects = initialProjects;
  const items = apiItems.length > 0 ? apiItems : initialItems;


  // Filtered items
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = 
        !searchQuery ||
        item.itemReference.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.classificationCode.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesProject = !selectedProjectId || item.projectId === selectedProjectId;
      const matchesSection = !selectedSection || item.boqSection === selectedSection;
      const matchesElement = !selectedElement || item.element === selectedElement;
      const matchesUnit = !selectedUnit || item.unit === selectedUnit;

      return matchesSearch && matchesProject && matchesSection && matchesElement && matchesUnit;
    });
  }, [items, searchQuery, selectedProjectId, selectedSection, selectedElement, selectedUnit]);

  // Group items by BOQ Section
  const groupedBySection = useMemo(() => {
    const map = new Map<BOQSection, TakingOffItem[]>();

    BOQ_SECTION_LIST.forEach(sec => map.set(sec, []));

    filteredItems.forEach(item => {
      const sec = item.boqSection || 'Bill 4: Superstructure';
      if (!map.has(sec)) {
        map.set(sec, []);
      }
      map.get(sec)?.push(item);
    });

    return map;
  }, [filteredItems]);

  // Dashboard summary stats
  const stats = useMemo(() => {
    const totalItems = filteredItems.length;
    const totalVolume = filteredItems.filter(i => i.unit === 'm³').reduce((sum, i) => sum + calculatePayableQuantity(i), 0);
    const totalArea = filteredItems.filter(i => i.unit === 'm²').reduce((sum, i) => sum + calculatePayableQuantity(i), 0);
    const totalLength = filteredItems.filter(i => i.unit === 'm').reduce((sum, i) => sum + calculatePayableQuantity(i), 0);
    const totalCount = filteredItems.filter(i => i.unit === 'nr').reduce((sum, i) => sum + calculatePayableQuantity(i), 0);

    return { totalItems, totalVolume, totalArea, totalLength, totalCount };
  }, [filteredItems]);

  const handleOpenNewModal = () => {
    setItemToEdit(null);
    setIsModalOpen(true);
  };

  const handleEditItem = (item: TakingOffItem) => {
    setItemToEdit(item);
    setIsModalOpen(true);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      
      {isOffline && (
        <div className="p-4 bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-bold rounded-2xl flex items-center space-x-2">
          <span>⚠️ Network Offline: Displaying read-only local cached data. Please check your backend connection.</span>
        </div>
      )}
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 bg-brand-500/15 text-brand-400 font-extrabold text-[11px] rounded-lg uppercase tracking-wider">
              Construction Quantity Surveying
            </span>
            <span className="text-xs text-white/30 font-medium">SMM7 / NRM2 BOQ Structure</span>
          </div>
          <h1 className="text-3xl font-black text-white mt-1 tracking-tight">Quantity Taking-Off Module</h1>
          <p className="mt-1 text-xs text-white/40 max-w-2xl">
            Taking-off entries are grouped according to the standard 10 BOQ Bill Sections (Preliminaries $\rightarrow$ Substructure $\rightarrow$ Superstructure $\rightarrow$ Finishes $\rightarrow$ MEP Services $\rightarrow$ External Works).
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button 
            type="button" 
            onClick={() => {
              if (targetProjId) setIsSplitScreenOpen(true);
            }}
            className="px-3.5 py-2.5 bg-surface-card/80 hover:bg-surface-hover text-brand-300 font-bold text-xs rounded-xl border border-surface-edge/30 flex items-center space-x-1.5 shadow-glow transition-all"
          >
            <ArrowRightLeft className="w-4 h-4 text-brand-400" />
            <span>📐 Split-Screen Dual Take-Off</span>
          </button>
          <button 
            type="button" 
            onClick={handleOpenNewModal}
            className="btn-primary flex items-center space-x-2 shadow-lg shadow-brand-600/20 hover:shadow-brand-600/30"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span className="text-xs font-bold uppercase tracking-wider">New Take-Off Entry</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Items */}
        <div className="glass-panel p-5 overflow-hidden transition-all hover:shadow-lg hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-white/40 uppercase tracking-wider block">Total Items</span>
              <span className="text-3xl font-black text-white mt-1 block">{stats.totalItems}</span>
            </div>
            <div className="p-3 bg-brand-500/15 text-brand-300 rounded-2xl">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Volume & Area */}
        <div className="glass-panel p-5 overflow-hidden transition-all hover:shadow-lg hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-white/40 uppercase tracking-wider block">Volume & Area</span>
              <div className="flex items-baseline space-x-2 mt-1">
                <span className="text-lg font-extrabold text-white">{stats.totalVolume.toFixed(1)} m³</span>
                <span className="text-xs text-slate-300">|</span>
                <span className="text-lg font-extrabold text-emerald-300">{stats.totalArea.toFixed(1)} m²</span>
              </div>
            </div>
            <div className="p-3 bg-emerald-500/15 text-emerald-300 rounded-2xl">
              <Box className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Count & Linear */}
        <div className="glass-panel p-5 overflow-hidden transition-all hover:shadow-lg hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-white/40 uppercase tracking-wider block">Itemized & Linear</span>
              <div className="flex items-baseline space-x-2 mt-1">
                <span className="text-lg font-extrabold text-white">{stats.totalCount} nr</span>
                <span className="text-xs text-slate-300">|</span>
                <span className="text-lg font-extrabold text-indigo-300">{stats.totalLength.toFixed(0)} m</span>
              </div>
            </div>
            <div className="p-3 bg-indigo-500/15 text-indigo-300 rounded-2xl">
              <Ruler className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Billing Integration Status */}
        <div className="glass-panel p-5 overflow-hidden transition-all hover:shadow-lg hover:-translate-y-0.5 bg-gradient-to-br from-slate-900 via-slate-900 to-brand-950 text-white border-brand-900/50">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-brand-300 uppercase tracking-wider block">BOQ Section Flow</span>
              <span className="text-sm font-bold text-emerald-400 mt-1 block">
                Standard 10 Bills
              </span>
              <span className="text-[10px] text-white/30 block mt-0.5">Matches BOQ & Procurement structure</span>
            </div>
            <div className="p-3 bg-emerald-500/15 text-emerald-400 rounded-2xl border border-emerald-500/30">
              <FolderTree className="w-6 h-6" />
            </div>
          </div>
        </div>

      </div>

      {/* Filter Bar */}
      <div className="bg-surface-card p-4 rounded-2xl border border-surface-edge/30 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-white/30 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ref, description, code..." 
            className="input-field pl-9 text-xs" 
          />
        </div>

        {/* Filters: Project, Section, Element, Unit */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          
          {/* Project Filter */}
          <div className="flex items-center space-x-1">
            <Building2 className="w-4 h-4 text-brand-600" />
            <select 
              value={selectedProjectId} 
              onChange={(e) => setSelectedProjectId(e.target.value)} 
              className="input-field text-xs font-bold text-white/90"
            >
              <option value="">All Projects ({projects.length})</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* BOQ Bill Section Filter */}
          <div className="flex items-center space-x-1">
            <FolderTree className="w-4 h-4 text-indigo-600" />
            <select 
              value={selectedSection} 
              onChange={(e) => setSelectedSection(e.target.value)} 
              className="input-field text-xs font-bold text-indigo-400 bg-indigo-500/10"
            >
              <option value="">All BOQ Bill Sections</option>
              {BOQ_SECTION_LIST.map(sec => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
          </div>

          <select 
            value={selectedElement} 
            onChange={(e) => setSelectedElement(e.target.value)} 
            className="input-field text-xs"
          >
            <option value="">All Elements</option>
            {ALL_ELEMENTS.map(e => <option key={e} value={e}>{e}</option>)}
          </select>

          <button 
            type="button" 
            onClick={() => { setSearchQuery(''); setSelectedProjectId(''); setSelectedSection(''); setSelectedElement(''); setSelectedUnit(''); }}
            className="p-2 text-white/40 hover:text-white border border-surface-edge/30 rounded-xl hover:bg-surface-dark/40 transition-colors"
            title="Reset Filters"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* TAKE-OFF SHEET DATA TABLE GROUPED BY BOQ BILL SECTION */}
      <div className="space-y-6">
        {filteredItems.length === 0 ? (
          <div className="bg-surface-card rounded-3xl p-12 text-center border border-surface-edge/30 shadow-sm">
            <div className="w-12 h-12 bg-surface-dark/60 text-white/30 rounded-full flex items-center justify-center mx-auto mb-3">
              <Calculator className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-white/90">No Take-Off Items Found</h3>
            <p className="text-xs text-white/40 mt-1">
              Create a new quantity take-off entry using the slide show modal wizard.
            </p>
            <button 
              type="button" 
              onClick={handleOpenNewModal} 
              className="mt-4 btn-primary text-xs"
            >
              + New Take-Off Entry
            </button>
          </div>
        ) : (
          Array.from(groupedBySection.entries()).map(([sectionName, sectionItems]) => {
            if (sectionItems.length === 0) return null;

            return (
              <div key={sectionName} className="bg-surface-card rounded-3xl border border-surface-edge/30 shadow-sm overflow-hidden space-y-2">
                
                {/* BOQ Section Accordion Header */}
                <div className="px-6 py-4 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-indigo-500/15 text-indigo-300 rounded-xl border border-indigo-500/30">
                      <FolderTree className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white tracking-tight">{sectionName}</h3>
                      <span className="text-[10px] text-indigo-300">BOQ Bill Section • {sectionItems.length} Taking-Off Items</span>
                    </div>
                  </div>

                  <span className="px-3 py-1 bg-indigo-900/60 border border-indigo-700/60 text-indigo-200 rounded-full font-mono text-xs font-bold">
                    {sectionItems.length} Items Listed
                  </span>
                </div>

                {/* Section Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface-dark/60/90 text-white/70 uppercase tracking-wider font-extrabold border-b border-surface-edge/30">
                      <tr>
                        <th className="py-3 px-4">Item Ref</th>
                        <th className="py-3 px-4">Project</th>
                        <th className="py-3 px-4">Element / Unit</th>
                        <th className="py-3 px-4">Description & Location</th>
                        <th className="py-3 px-4 text-right">Net Quantity</th>
                        <th className="py-3 px-4 text-right">Payable Quantity (+Waste)</th>
                        <th className="py-3 px-4 text-right">Rate Status</th>
                        <th className="py-3 px-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-edge/20 bg-surface-card">
                      {sectionItems.map((item) => {
                        const netQty = calculateNetQuantity(item);
                        const payableQty = calculatePayableQuantity(item);
                        const itemProject = projects.find(p => p.id === item.projectId);

                        return (
                          <tr key={item.id} className="hover:bg-surface-dark/40/80 transition-colors group">
                            
                            {/* Ref & Code */}
                            <td className="py-3.5 px-4 font-mono font-bold text-brand-300 whitespace-nowrap">
                              {item.itemReference}
                              <div className="text-[10px] text-white/30 font-normal">{item.classificationCode}</div>
                            </td>

                            {/* Project Tag */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="px-2.5 py-1 bg-surface-dark/60 text-white/90 font-bold text-[10px] rounded-lg border border-surface-edge/30 truncate max-w-[120px] block" title={itemProject?.name}>
                                {itemProject?.name || 'Unassigned'}
                              </span>
                            </td>

                            {/* Element & Unit Badges */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="flex items-center space-x-2">
                                <span className="px-2.5 py-0.5 bg-surface-dark/60 text-white/90 font-bold rounded-lg text-[11px]">
                                  {item.element}
                                </span>
                                <span className="px-2 py-0.5 bg-brand-500/15 text-brand-300 font-extrabold rounded-md text-[10px]">
                                  {item.unit}
                                </span>
                              </div>
                            </td>

                             {/* Description & Sub-Category */}
                            <td className="py-3.5 px-4 max-w-xs">
                              {item.preliminariesSubCategory && (
                                <span className="inline-block px-2 py-0.5 bg-brand-500/15 text-brand-400 font-extrabold text-[9px] rounded-md mb-1 border border-brand-500/20">
                                  {item.preliminariesSubCategory}
                                </span>
                              )}
                              {item.substructureSubCategory && (
                                <span className="inline-block px-2 py-0.5 bg-emerald-500/15 text-emerald-400 font-extrabold text-[9px] rounded-md mb-1 border border-emerald-500/20">
                                  {item.substructureSubCategory}
                                </span>
                              )}
                              {item.superstructureSubCategory && (
                                <span className="inline-block px-2 py-0.5 bg-indigo-500/15 text-indigo-400 font-extrabold text-[9px] rounded-md mb-1 border border-indigo-500/20">
                                  {item.superstructureSubCategory}
                                </span>
                              )}
                              {item.finishesSubCategory && (
                                <span className="inline-block px-2 py-0.5 bg-teal-500/15 text-teal-400 font-extrabold text-[9px] rounded-md mb-1 border border-teal-500/20">
                                  {item.finishesSubCategory}
                                </span>
                              )}
                              {item.fittingsSubCategory && (
                                <span className="inline-block px-2 py-0.5 bg-purple-500/15 text-purple-400 font-extrabold text-[9px] rounded-md mb-1 border border-purple-500/20">
                                  {item.fittingsSubCategory}
                                </span>
                              )}
                              {item.servicesSubCategory && (
                                <span className="inline-block px-2 py-0.5 bg-cyan-500/15 text-cyan-400 font-extrabold text-[9px] rounded-md mb-1 border border-cyan-500/20">
                                  {item.servicesSubCategory}
                                </span>
                              )}
                              {item.externalSubCategory && (
                                <span className="inline-block px-2 py-0.5 bg-emerald-500/15 text-emerald-950 font-extrabold text-[9px] rounded-md mb-1 border border-emerald-500/30">
                                  {item.externalSubCategory}
                                </span>
                              )}
                              {item.provisionalSubCategory && (
                                <span className="inline-block px-2 py-0.5 bg-brand-500/15 text-brand-950 font-extrabold text-[9px] rounded-md mb-1 border border-brand-500/30">
                                  {item.provisionalSubCategory}
                                </span>
                              )}
                              <div className="font-bold text-white line-clamp-1">{item.description}</div>
                              <div className="text-[10px] text-white/40 truncate">Loc: {item.location}</div>
                            </td>

                            {/* Net Qty */}
                            <td className="py-3.5 px-4 text-right font-mono font-bold text-white/90 whitespace-nowrap">
                              {netQty.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {item.unit}
                            </td>

                            {/* Payable Qty */}
                            <td className="py-3.5 px-4 text-right font-mono font-bold text-white whitespace-nowrap">
                              {payableQty.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {item.unit}
                              <div className="text-[9px] text-brand-400 font-semibold">+{item.wastePercentage}% waste</div>
                            </td>

                            {/* Rate Status */}
                            <td className="py-3.5 px-4 text-right font-sans whitespace-nowrap">
                              <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-300 font-extrabold text-[10px] rounded-lg border border-emerald-500/20">
                                Picks in Billing / BOQ
                              </span>
                            </td>

                            {/* Action Buttons */}
                            <td className="py-3.5 px-4 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center space-x-1.5">
                                <button 
                                  type="button"
                                  onClick={() => handleEditItem(item)}
                                  className="p-1.5 text-white/30 hover:text-brand-600 hover:bg-brand-500/10 rounded-lg transition-colors"
                                  title="Edit Item"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>

                                <button 
                                  type="button"
                                  onClick={() => onDuplicateItem(item)}
                                  className="p-1.5 text-white/30 hover:text-indigo-600 hover:bg-indigo-500/10 rounded-lg transition-colors"
                                  title="Duplicate Item"
                                >
                                  <Copy className="w-4 h-4" />
                                </button>

                                <button 
                                  type="button"
                                  onClick={() => setDeleteTarget({ id: item.id, description: item.description })}
                                  className="p-1.5 text-white/30 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                  title="Delete Item"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Slide Show Modal Component */}
      <TakingOffModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={onSaveItem}
        itemToEdit={itemToEdit}
        projects={projects}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Take-Off Item"
        message={`Are you sure you want to delete "${deleteTarget?.description || 'this item'}"? This action cannot be undone.`}
        confirmLabel="Delete Item"
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteItem(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Split-Screen Dual Take-Off Workspace */}
      {isSplitScreenOpen && targetProjId && (
        <SplitScreenTakingOff
          project={projects.find(p => p.id === targetProjId) || projects[0]}
          items={items}
          onSaveItem={onSaveItem}
          onOpenUploadDrawings={() => {}}
          onCloseSplitScreen={() => setIsSplitScreenOpen(false)}
        />
      )}
    </div>
  );
};
