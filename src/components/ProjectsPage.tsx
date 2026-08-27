import React, { useState, useMemo } from 'react';
import { ConfirmDialog } from './ConfirmDialog';

import { 
  Building2, 
  FileSpreadsheet, 
  Calendar, 
  MapPin, 
  User, 
  Download, 
  Plus, 
  FileText, 
  Package, 
  ShoppingCart, 
  Clock, 
  ChevronRight, 
  ArrowLeft,
  DollarSign,
  Calculator,
  FolderTree,
  Upload,
  ArrowRightLeft,
  Layers,
  Filter,
  Eye,
  EyeOff,
  CheckCircle2,
  Pencil,
  Trash2,
  X,
  Save
} from 'lucide-react';
import { 
  Project, 
  ProjectDrawing,
  TakingOffItem, 
  MarketPriceItem,
  LaborRateItem,
  BOQSection,
  BOQ_SECTION_LIST,
  calculateNetQuantity, 
  calculatePayableQuantity 
} from '../types/takingOff';
import { TakingOffModal } from './TakingOffModal';
import { ProjectDrawingsModal } from './ProjectDrawingsModal';
import { SplitScreenTakingOff } from './SplitScreenTakingOff';
import { ActiveCategoriesModal } from './ActiveCategoriesModal';
import { BOQTemplateModal } from './BOQTemplateModal';
import { MaterialScheduleModal } from './MaterialScheduleModal';
import { downloadProjectScheduleApi } from '../api/projectsApi';

interface ProjectsPageProps {
  projects: Project[];
  items: TakingOffItem[];
  marketPrices?: MarketPriceItem[];
  laborRates?: LaborRateItem[];
  onSaveItem: (item: TakingOffItem) => void;
  onDeleteItem: (id: string) => void;
  onDuplicateItem: (item: TakingOffItem) => void;
  onUpdateProjectDrawings?: (projectId: string, drawings: ProjectDrawing[]) => void;
  onOpenCreateProjectModal?: () => void;
  onUpdateProject?: (id: string, payload: any) => Promise<void>;
  onDeleteProject?: (id: string) => Promise<void>;
  activeProjectId?: string;
  setActiveProjectId?: (id: string) => void;
  onRefreshProjects?: () => void;
  onNavigateTab?: (tab: string) => void;
  isOffline?: boolean;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  projects: initialProjects,
  items,
  marketPrices = [],
  laborRates = [],
  onSaveItem,
  onDeleteItem,
  onDuplicateItem,
  onUpdateProjectDrawings,
  onOpenCreateProjectModal,
  onUpdateProject,
  onDeleteProject,
  activeProjectId,
  setActiveProjectId,
  onRefreshProjects,
  onNavigateTab,
  isOffline = false
}) => {
  // Projects come from React Query via App.tsx — no internal fetch needed
  const projects = initialProjects;

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(activeProjectId || null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [itemToEdit, setItemToEdit] = useState<TakingOffItem | null>(null);
  // Modal & View States
  const [drawingModalProjectId, setDrawingModalProjectId] = useState<string | null>(null);
  const [isSplitScreenOpen, setIsSplitScreenOpen] = useState<boolean>(false);
  const [isBOQTemplateModalOpen, setIsBOQTemplateModalOpen] = useState<boolean>(false);
  const [isMaterialScheduleOpen, setIsMaterialScheduleOpen] = useState<boolean>(false);
  const [isProjectScheduleOpen, setIsProjectScheduleOpen] = useState<boolean>(false);
  const [activePreviewSchedule, setActivePreviewSchedule] = useState<'material' | 'project' | 'procurement' | null>(null);
  const [downloadNotification, setDownloadNotification] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; description: string } | null>(null);
  const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);
  const [deleteProjectTarget, setDeleteProjectTarget] = useState<Project | null>(null);

  // Category Filtering States
  const [hideUnmeasuredCategories, setHideUnmeasuredCategories] = useState<boolean>(true);
  const [isActiveCategoriesModalOpen, setIsActiveCategoriesModalOpen] = useState<boolean>(false);
  const [projectActiveSections, setProjectActiveSections] = useState<Record<string, BOQSection[]>>({});

  const selectedProject = projects.find(p => p.id === (activeProjectId || null));
  const projectItems = items.filter(i => i.projectId === (activeProjectId || null));

  const activeSectionsForProject = selectedProjectId && projectActiveSections[selectedProjectId] 
    ? projectActiveSections[selectedProjectId] 
    : BOQ_SECTION_LIST;

  // Group project items by BOQ Section, respecting active category selection
  const projectItemsBySection = useMemo(() => {
    const map = new Map<BOQSection, TakingOffItem[]>();
    
    activeSectionsForProject.forEach(sec => map.set(sec, []));

    projectItems.forEach(item => {
      const sec = item.boqSection || 'Bill 4: Superstructure';
      if (activeSectionsForProject.includes(sec)) {
        if (!map.has(sec)) {
          map.set(sec, []);
        }
        map.get(sec)?.push(item);
      }
    });

    return map;
  }, [projectItems, activeSectionsForProject]);

  const handleDownloadSchedule = async (scheduleType: string) => {
    if (!selectedProject) return;

    if (scheduleType === 'Bill of Quantities (BOQ)') {
      setIsBOQTemplateModalOpen(true);
      return;
    }

    if (scheduleType === 'Material Schedule') {
      setActivePreviewSchedule('material');
    } else if (scheduleType === 'Project Schedule') {
      setActivePreviewSchedule('project');
    } else if (scheduleType === 'Procurement Schedule') {
      setActivePreviewSchedule('procurement');
    }
  };

  const handleOpenNewTakeOff = (projId: string) => {
    setSelectedProjectId(projId);
    setItemToEdit(null);
    setIsModalOpen(true);
  };

  const handleEditItem = (item: TakingOffItem) => {
    setItemToEdit(item);
    setIsModalOpen(true);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 duration-200 text-white">
      
      {isOffline && (
        <div className="p-4 bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-bold rounded-2xl flex items-center space-x-2">
          <span>⚠️ Network Offline: Displaying read-only local cached data. Please check your backend connection.</span>
        </div>
      )}
      
      {/* Download Toast Notification */}
      {downloadNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-surface-card/95 backdrop-blur-xl text-white px-5 py-3.5 rounded-2xl shadow-glass border border-surface-edge/40 flex items-center space-x-3">
          <Download className="w-5 h-5 text-emerald-400 animate-bounce" />
          <div>
            <span className="text-xs font-bold block">{downloadNotification}</span>
            <span className="text-[10px] text-white/30">File compilation ready for export.</span>
          </div>
        </div>
      )}

      <div className="space-y-8 projects-detail-content print:hidden">
        {/* VIEW A: PROJECTS GRID */}
        {!selectedProject ? (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 bg-brand-500/10 text-brand-400 font-extrabold text-[11px] rounded-lg uppercase tracking-wider border border-brand-500/20">
                  Portfolio Directory
                </span>
                <span className="text-xs text-white/30 font-medium">Enterprise Quantity Surveying</span>
              </div>
              <h1 className="text-3xl font-black text-white mt-1 tracking-tight">Construction Projects</h1>
              <p className="mt-1 text-xs text-white/30 max-w-2xl">
                All quantity taking-offs belong under a project. Select a project below to manage take-off sheets and download BOQs & procurement schedules.
              </p>
            </div>

            <button 
              type="button" 
              onClick={onOpenCreateProjectModal}
              className="btn-primary flex items-center space-x-2 shadow-lg shadow-brand-600/20"
            >
              <Plus className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">New Project</span>
            </button>
          </div>

          {/* Project Cards Grid / Empty State */}
          {projects.length === 0 ? (
            <div className="glass-panel p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mx-auto text-brand-400">
                <Building2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white">No Construction Projects Yet</h3>
                <p className="text-xs text-white/30 max-w-md mx-auto mt-1">
                  You have not created any projects yet. Create your first Quantity Surveying project to start taking off measurements, uploading drawings, and downloading BOQs.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onOpenCreateProjectModal}
                  className="btn-primary inline-flex items-center space-x-2 shadow-lg shadow-brand-600/20"
                >
                  <Plus className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">Create First Project</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
              {projects.map((proj) => {
                const pItems = items.filter(i => i.projectId === proj.id);

                return (
                  <div 
                    key={proj.id}
                    className="glass-card rounded-3xl hover:-translate-y-1 overflow-hidden flex flex-col justify-between group"
                  >
                    <div className="p-6 space-y-4">
                      {/* Header: Code & Status & Actions */}
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-1 bg-surface-dark/60 text-brand-400 font-mono font-bold text-[11px] rounded-lg border border-surface-edge/30">
                          {proj.projectCode}
                        </span>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2.5 py-0.5 text-[10px] font-extrabold rounded-full ${
                            proj.status === 'Active' ? 'bg-brand-500/15 text-brand-400 border border-brand-500/20' :
                            proj.status === 'Planning' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20' :
                            'bg-surface-edge/20 text-white/40'
                          }`}>
                            {proj.status}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setProjectToEdit(proj); }}
                            className="p-1 text-white/40 hover:text-brand-400 rounded-lg hover:bg-surface-dark/60 transition-all"
                            title="Edit Project"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setDeleteProjectTarget(proj); }}
                            className="p-1 text-white/40 hover:text-rose-400 rounded-lg hover:bg-surface-dark/60 transition-all"
                            title="Delete Project"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Name & Client */}
                      <div>
                        <h3 
                          onClick={() => setSelectedProjectId(proj.id)}
                          className="text-lg font-extrabold text-white group-hover:text-brand-400 cursor-pointer transition-colors line-clamp-1"
                        >
                          {proj.name}
                        </h3>
                        <div className="flex items-center space-x-1.5 text-xs text-white/30 mt-1">
                          <User className="w-3.5 h-3.5 text-white/25" />
                          <span className="truncate">{proj.clientName}</span>
                        </div>
                      </div>

                      {/* Location */}
                      <div className="flex items-center space-x-1.5 text-xs text-white/50 bg-surface-dark/40 p-2.5 rounded-xl border border-surface-edge/20">
                        <MapPin className="w-4 h-4 text-brand-400 flex-shrink-0" />
                        <span className="truncate font-medium">{proj.location}</span>
                      </div>

                      {/* Financial & Items Stats */}
                      <div className="grid grid-cols-2 gap-3 pt-1">
                        <div className="bg-surface-dark/40 p-3 rounded-xl border border-surface-edge/20">
                          <span className="text-[10px] text-white/30 font-bold uppercase tracking-wider block">Take-Off Items</span>
                          <span className="text-lg font-black text-white mt-0.5 block">{pItems.length} Items</span>
                        </div>
                        <div className="bg-brand-500/10 p-3 rounded-xl border border-brand-500/20">
                          <span className="text-[10px] text-brand-400 font-bold uppercase tracking-wider block">Project Budget</span>
                          <span className="text-sm font-black text-brand-400 mt-0.5 block truncate">
                            ₦{proj.budget.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Action Bar */}
                    <div className="px-6 py-4 bg-surface-dark/40 border-t border-surface-edge/20 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleOpenNewTakeOff(proj.id)}
                        className="text-xs font-bold text-brand-400 hover:text-brand-300 flex items-center space-x-1"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Take-Off</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedProjectId(proj.id)}
                        className="px-4 py-2 bg-brand-600 hover:bg-brand-500/100 text-white rounded-xl font-bold text-xs shadow-glow transition-all flex items-center space-x-1"
                      >
                        <span>View Project Page</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      ) : (
        /* VIEW B: PROJECT DETAIL PAGE */
        <div className="space-y-8 duration-200">
          

          {/* Project Details Banner */}
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-surface-edge/20 pb-6">
              <div>
                <div className="flex items-center space-x-3">
                  <span className="px-3 py-1 bg-surface-dark/60 text-brand-400 font-mono font-bold text-xs rounded-lg border border-surface-edge/30">
                    {selectedProject.projectCode}
                  </span>
                  <span className="px-3 py-1 bg-brand-500/15 text-brand-400 font-extrabold text-xs rounded-full border border-brand-500/20">
                    {selectedProject.status} Project
                  </span>
                </div>
                <h1 className="text-3xl font-black text-white mt-2 tracking-tight">{selectedProject.name}</h1>
                <div className="flex flex-wrap items-center gap-4 text-xs text-white/40 mt-2">
                  <div className="flex items-center space-x-1.5">
                    <User className="w-4 h-4 text-white/25" />
                    <span>Client: <strong className="text-white">{selectedProject.clientName}</strong></span>
                  </div>
                  <span className="text-white/20">•</span>
                  <div className="flex items-center space-x-1.5">
                    <MapPin className="w-4 h-4 text-white/25" />
                    <span>Location: <strong className="text-white">{selectedProject.location}</strong></span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setProjectToEdit(selectedProject)}
                  className="px-3.5 py-2.5 bg-surface-card/60 hover:bg-surface-hover text-white/80 font-bold text-xs rounded-xl border border-surface-edge/30 flex items-center space-x-1.5 transition-all"
                  title="Edit Project Details"
                >
                  <Pencil className="w-4 h-4 text-brand-400" />
                  <span>Edit Details</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteProjectTarget(selectedProject)}
                  className="px-3.5 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold text-xs rounded-xl border border-rose-500/20 flex items-center space-x-1.5 transition-all"
                  title="Delete Project"
                >
                  <Trash2 className="w-4 h-4 text-rose-400" />
                  <span>Delete</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDrawingModalProjectId(selectedProject.id)}
                  className="px-3.5 py-2.5 bg-surface-card/60 hover:bg-surface-hover text-white/70 font-bold text-xs rounded-xl border border-surface-edge/30 flex items-center space-x-1.5 transition-all"
                >
                  <Upload className="w-4 h-4 text-brand-400" />
                  <span>PDF Drawings ({selectedProject.drawings?.length || 0})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsSplitScreenOpen(true)}
                  className="px-3.5 py-2.5 bg-surface-card/80 hover:bg-surface-hover text-brand-300 font-bold text-xs rounded-xl border border-surface-edge/30 flex items-center space-x-1.5 shadow-glow transition-all"
                >
                  <ArrowRightLeft className="w-4 h-4 text-brand-400" />
                  <span>📐 Split-Screen Dual Take-Off</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (onNavigateTab) {
                      onNavigateTab('taking-off');
                    } else {
                      handleOpenNewTakeOff(selectedProject.id);
                    }
                  }}
                  className="btn-primary flex items-center space-x-2 shadow-lg shadow-brand-600/20"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">New Take-Off Entry</span>
                </button>
              </div>
            </div>

            {/* DOWNLOAD SCHEDULE ACTION BUTTONS SECTION */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-extrabold text-white/60 uppercase tracking-wider flex items-center space-x-2">
                  <Download className="w-4 h-4 text-brand-400" />
                  <span>Project Schedules & Export Downloads</span>
                </h3>
                <span className="text-[11px] text-white/25">Automated QS & Procurement Exports</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                
                {/* 1. Bill of Quantities (BOQ) */}
                <button
                  type="button"
                  onClick={() => handleDownloadSchedule('Bill of Quantities (BOQ)')}
                  className="p-4 bg-gradient-to-br from-brand-600/10 to-brand-800/10 hover:from-brand-500/15 hover:to-brand-700/15 border border-brand-500/20 rounded-2xl text-left transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-brand-600 text-white rounded-xl shadow-glow group-hover:scale-105 transition-transform">
                      <FileText className="w-5 h-5" />
                    </div>
                    <Download className="w-4 h-4 text-brand-400 opacity-60 group-hover:opacity-100" />
                  </div>
                  <h4 className="text-xs font-black text-white mt-3">Download BOQ</h4>
                  <p className="text-[10px] text-white/30 mt-0.5">Bill of Quantities document with 10-section breakdown</p>
                </button>

                {/* 2. Material Schedule */}
                <button
                  type="button"
                  onClick={() => handleDownloadSchedule('Material Schedule')}
                  className="p-4 bg-gradient-to-br from-surface-card to-surface-dark hover:bg-surface-hover border border-surface-edge/30 rounded-2xl text-left transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-surface-edge/40 text-white/60 rounded-xl group-hover:scale-105 transition-transform">
                      <Package className="w-5 h-5" />
                    </div>
                    <Download className="w-4 h-4 text-white/30 opacity-60 group-hover:opacity-100" />
                  </div>
                  <h4 className="text-xs font-black text-white mt-3">Material Schedule</h4>
                  <p className="text-[10px] text-white/30 mt-0.5">Consolidated bill of materials, blocks, rebar & cement</p>
                </button>

                {/* 3. Project Schedule */}
                <button
                  type="button"
                  onClick={() => handleDownloadSchedule('Project Schedule')}
                  className="p-4 bg-gradient-to-br from-surface-card to-surface-dark hover:bg-surface-hover border border-surface-edge/30 rounded-2xl text-left transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-surface-edge/40 text-white/60 rounded-xl group-hover:scale-105 transition-transform">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <Download className="w-4 h-4 text-white/30 opacity-60 group-hover:opacity-100" />
                  </div>
                  <h4 className="text-xs font-black text-white mt-3">Project Schedule</h4>
                  <p className="text-[10px] text-white/30 mt-0.5">Phased execution timeline & work sequencing</p>
                </button>

                {/* 4. Procurement Schedule */}
                <button
                  type="button"
                  onClick={() => handleDownloadSchedule('Procurement Schedule')}
                  className="p-4 bg-gradient-to-br from-surface-card to-surface-dark hover:bg-surface-hover border border-surface-edge/30 rounded-2xl text-left transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-surface-edge/40 text-white/60 rounded-xl group-hover:scale-105 transition-transform">
                      <ShoppingCart className="w-5 h-5" />
                    </div>
                    <Download className="w-4 h-4 text-white/30 opacity-60 group-hover:opacity-100" />
                  </div>
                  <h4 className="text-xs font-black text-white mt-3">Procurement Schedule</h4>
                  <p className="text-[10px] text-white/30 mt-0.5">Chronological materials purchase queue</p>
                </button>

              </div>
            </div>
          </div>

          {/* Project Take-Off Sheet Items Table Grouped by BOQ Section */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-white">Project BOQ & Taking-Off Sheets</h3>
                <p className="text-xs text-white/30">Items grouped according to standard BOQ Bill Sections for {selectedProject.name}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Active Category Configurator Button */}
                <button
                  type="button"
                  onClick={() => setIsActiveCategoriesModalOpen(true)}
                  className="px-3 py-1.5 bg-surface-card/60 hover:bg-surface-hover text-white/70 font-extrabold text-xs rounded-xl border border-surface-edge/30 flex items-center space-x-1.5 transition-all"
                >
                  <Filter className="w-3.5 h-3.5 text-brand-400" />
                  <span>Configure Active Bills ({activeSectionsForProject.length} / 10 Active)</span>
                </button>

                {/* Hide/Show Unmeasured Categories Toggle */}
                <button
                  type="button"
                  onClick={() => setHideUnmeasuredCategories(!hideUnmeasuredCategories)}
                  className={`px-3 py-1.5 font-extrabold text-xs rounded-xl border flex items-center space-x-1.5 transition-all ${
                    hideUnmeasuredCategories
                      ? 'bg-brand-500/15 text-brand-400 border-brand-500/20'
                      : 'bg-surface-card/60 text-white/50 border-surface-edge/30'
                  }`}
                >
                  {hideUnmeasuredCategories ? <EyeOff className="w-3.5 h-3.5 text-brand-400" /> : <Eye className="w-3.5 h-3.5 text-white/40" />}
                  <span>{hideUnmeasuredCategories ? 'Hiding Unmeasured Bills' : 'Showing All Bills'}</span>
                </button>

                <span className="px-3 py-1 bg-surface-card/80 text-white font-mono font-bold text-xs rounded-xl border border-surface-edge/30">
                  {projectItems.length} Total Items
                </span>
              </div>
            </div>

            {projectItems.length === 0 ? (
              <div className="glass-panel rounded-3xl p-12 text-center">
                <div className="w-12 h-12 bg-surface-edge/30 text-white/30 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Calculator className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-white">No Take-Off Sheets for this Project</h3>
                <p className="text-xs text-white/30 mt-1">
                  Start adding quantity measurements for {selectedProject.name}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (onNavigateTab) {
                      onNavigateTab('taking-off');
                    } else {
                      handleOpenNewTakeOff(selectedProject.id);
                    }
                  }}
                  className="mt-4 btn-primary text-xs"
                >
                  + New Take-Off Entry
                </button>
              </div>
            ) : (
              Array.from(projectItemsBySection.entries()).map(([sectionName, sectionItems]) => {
                if (hideUnmeasuredCategories && sectionItems.length === 0) return null;

                return (
                  <div key={sectionName} className="glass-panel rounded-3xl overflow-hidden space-y-2">
                    
                    {/* BOQ Section Header */}
                    <div className="px-6 py-3.5 bg-surface-dark text-white flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="p-1.5 bg-indigo-500/15 text-indigo-300 rounded-lg border border-indigo-500/30">
                          <FolderTree className="w-4 h-4" />
                        </div>
                        <h4 className="text-xs font-black text-white/90 uppercase tracking-wider">{sectionName}</h4>
                      </div>
                      <span className="px-2.5 py-0.5 bg-surface-edge/30 text-white/50 font-mono text-[11px] rounded-md font-bold">
                        {sectionItems.length} items
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-surface-dark/40 text-white/40 uppercase tracking-wider font-extrabold border-b border-surface-edge/20">
                          <tr>
                            <th className="py-3 px-4">Item Ref</th>
                            <th className="py-3 px-4">Element / Unit</th>
                            <th className="py-3 px-4">Description & Location</th>
                            <th className="py-3 px-4 text-right">Net Qty</th>
                            <th className="py-3 px-4 text-right">Payable Qty (+Waste)</th>
                            <th className="py-3 px-4 text-right">Rate Status</th>
                            <th className="py-3 px-4 text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-surface-edge/15 bg-transparent">
                          {sectionItems.map((item) => {
                            const netQty = calculateNetQuantity(item);
                            const payableQty = calculatePayableQuantity(item);

                            return (
                              <tr key={item.id} className="hover:bg-surface-card/30 transition-colors">
                                <td className="py-3.5 px-4 font-mono font-bold text-brand-400 whitespace-nowrap">
                                  {item.itemReference}
                                  <div className="text-[10px] text-white/25 font-normal">{item.classificationCode}</div>
                                </td>

                                <td className="py-3.5 px-4 whitespace-nowrap">
                                  <div className="flex items-center space-x-2">
                                    <span className="px-2.5 py-0.5 bg-surface-dark/60 text-white/60 font-bold rounded-lg text-[11px] border border-surface-edge/20">
                                      {item.element}
                                    </span>
                                    <span className="px-2 py-0.5 bg-brand-500/15 text-brand-300 font-extrabold rounded-md text-[10px] border border-brand-500/20">
                                      {item.unit}
                                    </span>
                                  </div>
                                </td>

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
                                  <div className="text-[10px] text-white/30 truncate">Loc: {item.location}</div>
                                </td>

                                <td className="py-3.5 px-4 text-right font-mono font-bold text-white/70 whitespace-nowrap">
                                  {netQty.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {item.unit}
                                </td>

                                <td className="py-3.5 px-4 text-right font-mono font-bold text-white whitespace-nowrap">
                                  {payableQty.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {item.unit}
                                  <div className="text-[9px] text-brand-400 font-semibold">+{item.wastePercentage}% waste</div>
                                </td>

                                <td className="py-3.5 px-4 text-right font-sans whitespace-nowrap">
                                  <span className="px-2.5 py-1 bg-brand-500/10 text-brand-400 font-extrabold text-[10px] rounded-lg border border-brand-500/20">
                                    Picks in Billing / BOQ
                                  </span>
                                </td>

                                <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                  <div className="flex items-center justify-center space-x-1.5">
                                    <button 
                                      type="button"
                                      onClick={() => handleEditItem(item)}
                                      className="px-2 py-1 text-[11px] font-bold text-brand-400 bg-brand-500/10 hover:bg-brand-500/15 rounded-lg border border-brand-500/20"
                                    >
                                      Edit
                                    </button>
                                    <button 
                                      type="button"
                                      onClick={() => setDeleteTarget({ id: item.id, description: item.description })}
                                      className="px-2 py-1 text-[11px] font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg border border-red-500/20"
                                    >
                                      Delete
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
        </div>
      )}

      {/* Slide Show Modal Wizard Component */}
      <TakingOffModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={onSaveItem}
        itemToEdit={itemToEdit}
        projects={projects}
        defaultProjectId={selectedProjectId || undefined}
      />

      {/* Project Drawings Management Modal */}
      {drawingModalProjectId && (
        <ProjectDrawingsModal
          projectId={drawingModalProjectId}
          projectName={projects.find(p => p.id === drawingModalProjectId)?.name || 'Project'}
          existingDrawings={projects.find(p => p.id === drawingModalProjectId)?.drawings || []}
          onSaveDrawings={(updatedDrawings) => {
            if (onUpdateProjectDrawings) {
              onUpdateProjectDrawings(drawingModalProjectId, updatedDrawings);
            }
          }}
          onClose={() => setDrawingModalProjectId(null)}
        />
      )}

      {/* Side-by-Side Split Screen Dual View Workspace */}
      {isSplitScreenOpen && selectedProject && (
        <SplitScreenTakingOff
          project={selectedProject}
          items={items}
          onSaveItem={onSaveItem}
          onOpenUploadDrawings={() => setDrawingModalProjectId(selectedProject.id)}
          onCloseSplitScreen={() => setIsSplitScreenOpen(false)}
          onUpdateProjectDrawings={onUpdateProjectDrawings}
        />
      )}

      {/* Active BOQ Bill Categories Configurator Modal */}
      {isActiveCategoriesModalOpen && selectedProject && (
        <ActiveCategoriesModal
          projectName={selectedProject.name}
          activeSections={activeSectionsForProject}
          onSaveActiveSections={(updatedSections) => {
            setProjectActiveSections(prev => ({
              ...prev,
              [selectedProject.id]: updatedSections
            }));
          }}
          onClose={() => setIsActiveCategoriesModalOpen(false)}
        />
      )}
      </div>

      {/* BOQ Template Modal (Exact User Design Images 1 & 2 Match) */}
      {isBOQTemplateModalOpen && selectedProject && (
        <BOQTemplateModal
          project={selectedProject}
          items={items}
          marketPrices={marketPrices}
          laborRates={laborRates}
          onClose={() => setIsBOQTemplateModalOpen(false)}
        />
      )}

      {activePreviewSchedule && selectedProject && (
        <MaterialScheduleModal
          project={selectedProject}
          items={items.filter(i => i.projectId === selectedProject.id)}
          isOpen={activePreviewSchedule !== null}
          type={activePreviewSchedule}
          onClose={() => setActivePreviewSchedule(null)}
        />
      )}

      {/* Delete Taking-Off Item Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Take-Off Item"
        message={`Are you sure you want to delete "${deleteTarget?.description || 'this item'}"? This action cannot be undone and the item will be permanently removed from the project BOQ.`}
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

      {/* Delete Construction Project Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteProjectTarget}
        title="Delete Construction Project"
        message={`Are you sure you want to delete project "${deleteProjectTarget?.name || 'this project'}" (${deleteProjectTarget?.projectCode})? All associated take-off sheets, drawings, and BOQ estimates will be soft-deleted.`}
        confirmLabel="Delete Project"
        variant="danger"
        onConfirm={async () => {
          if (deleteProjectTarget && onDeleteProject) {
            await onDeleteProject(deleteProjectTarget.id);
            if (selectedProjectId === deleteProjectTarget.id) {
              setSelectedProjectId(null);
            }
            setDeleteProjectTarget(null);
          }
        }}
        onCancel={() => setDeleteProjectTarget(null)}
      />

      {/* Edit Construction Project Modal */}
      {projectToEdit && (
        <EditProjectModal
          project={projectToEdit}
          onClose={() => setProjectToEdit(null)}
          onSave={async (updatedPayload) => {
            if (onUpdateProject) {
              await onUpdateProject(projectToEdit.id, updatedPayload);
            }
            setProjectToEdit(null);
          }}
        />
      )}
    </div>
  );
};

interface EditProjectModalProps {
  project: Project;
  onClose: () => void;
  onSave: (payload: any) => Promise<void>;
}

const EditProjectModal: React.FC<EditProjectModalProps> = ({ project, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: project.name || '',
    clientName: project.clientName || '',
    location: project.location || '',
    budget: project.budget || 0,
    status: project.status || 'Active',
    description: project.description || '',
    startDate: project.startDate || new Date().toISOString().split('T')[0],
    completionDate: project.completionDate || new Date().toISOString().split('T')[0]
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSave(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className="bg-surface-card rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 border border-surface-edge/20 font-sans text-white">
        <div className="flex items-center justify-between border-b border-surface-edge/20 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <Pencil className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-white text-base">Edit Project Metadata</h3>
              <p className="text-xs text-white/40 font-semibold">{project.projectCode}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-white/30 hover:text-white/50 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-white/70 mb-1">Project Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 bg-surface-dark border border-surface-edge/30 rounded-xl text-xs text-white font-semibold focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Client Name *</label>
              <input
                type="text"
                required
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                className="w-full px-3 py-2 bg-surface-dark border border-surface-edge/30 rounded-xl text-xs text-white font-semibold focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as typeof formData.status })}
                className="w-full px-3 py-2 bg-surface-dark border border-surface-edge/30 rounded-xl text-xs text-white font-semibold focus:ring-2 focus:ring-brand-500"
              >
                <option value="Active">Active</option>
                <option value="Planning">Planning</option>
                <option value="Completed">Completed</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Location *</label>
              <input
                type="text"
                required
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3 py-2 bg-surface-dark border border-surface-edge/30 rounded-xl text-xs text-white font-semibold focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Budget (₦) *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-surface-dark border border-surface-edge/30 rounded-xl text-xs text-white font-semibold focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-white/70 mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 bg-surface-dark border border-surface-edge/30 rounded-xl text-xs text-white font-semibold focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-surface-edge/20">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-white/60 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex items-center space-x-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving Changes...' : 'Save Project Details'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
