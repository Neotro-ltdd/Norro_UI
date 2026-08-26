import React from 'react';
import { 
  Building2, 
  Calculator, 
  BookOpen, 
  Plus, 
  ArrowRight, 
  DollarSign, 
  FileText, 
  Zap
} from 'lucide-react';
import { Skeleton, KpiCardSkeleton, ProjectCardSkeleton } from './Skeleton';
import { Project, TakingOffItem, calculatePayableQuantity } from '../types/takingOff';
import { User } from '../types/user';
import { useProjectsQuery, useTakingOffItemsQuery } from '../hooks/useEstimatingQueries';

interface DashboardPageProps {
  currentUser: User;
  projects?: Project[];
  items?: TakingOffItem[];
  isOffline?: boolean;
  onOpenCreateProjectModal: () => void;
  onNavigateTab: (tab: string) => void;
  onSelectProject: (projectId: string) => void;
  onOpenBOQModal: (project: Project) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  currentUser,
  projects: initialProjects = [],
  items: initialItems = [],
  isOffline = false,
  onOpenCreateProjectModal,
  onNavigateTab,
  onSelectProject,
  onOpenBOQModal
}) => {
  const { data: projects = initialProjects, isLoading: projectsLoading } = useProjectsQuery();
  
  const accessibleProjects = projects.filter(p => 
    p.createdByUserId === currentUser.id || currentUser.assignedProjectIds?.includes(p.id)
  );
  
  const primaryProjectId = accessibleProjects[0]?.id;
  const { data: items = initialItems, isLoading: itemsLoading } = useTakingOffItemsQuery(primaryProjectId);
  
  const loading = projectsLoading || itemsLoading;
  const activeProjects = accessibleProjects;

  const totalMeasuredSum = activeProjects.reduce((acc, p) => {
    const pItems = items.filter(i => i.projectId === p.id);
    const sum = pItems.reduce((s, item) => {
      const qty = calculatePayableQuantity(item);
      const rate = item.element === 'Blockwork' ? 6800 : item.element === 'Concrete' ? 115000 : 9600;
      return s + (qty * rate);
    }, 0);
    return acc + (sum || p.budget || 0);
  }, 0);

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6 md:space-y-8 font-sans">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-white/30 font-medium">Quantity Surveying Workspace</span>
          </div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white mt-1.5 tracking-tight break-words">
            Welcome back, {currentUser.fullName}!
          </h1>
          <p className="mt-1 text-xs text-white/30 max-w-2xl leading-relaxed">
            {currentUser.jobTitle} • {currentUser.department} — Live cost estimation, taking-off sheets & BOQ analytics.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={onOpenCreateProjectModal}
            className="btn-primary text-xs flex items-center space-x-1.5 py-2.5 px-4 shadow-glow font-extrabold"
          >
            <Plus className="w-4 h-4" />
            <span>New QS Project</span>
          </button>
        </div>
      </div>

      {isOffline && (
        <div className="p-4 bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-bold rounded-2xl flex items-center space-x-2">
          <span>⚠️ Network Offline: Displaying cached data. Check your backend connection.</span>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* KPI 1 */}
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-white/40 uppercase tracking-wider">Active Projects</span>
            <div className="p-2 bg-brand-500/10 rounded-xl text-brand-400 border border-brand-500/20">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-black text-white">
              {loading ? <Skeleton className="h-8 w-12 bg-white/10" /> : activeProjects.length}
            </span>
            <span className="text-xs text-brand-400 font-bold">Live</span>
          </div>
          <p className="text-[11px] text-white/25">Assigned and created projects</p>
        </div>

        {/* KPI 2 */}
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-white/40 uppercase tracking-wider">Measured Items</span>
            <div className="p-2 bg-brand-500/10 rounded-xl text-brand-400 border border-brand-500/20">
              <Calculator className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-black text-white">
              {loading ? <Skeleton className="h-8 w-12 bg-white/10" /> : items.length}
            </span>
            <span className="text-xs text-brand-400 font-bold">Dimensions</span>
          </div>
          <p className="text-[11px] text-white/25">Taking-off items recorded</p>
        </div>

        {/* KPI 3 */}
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-white/40 uppercase tracking-wider">Estimated Value</span>
            <div className="p-2 bg-brand-500/10 rounded-xl text-brand-400 border border-brand-500/20">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-white font-mono">
              ₦{(totalMeasuredSum / 1000000).toFixed(1)}M
            </span>
          </div>
          <p className="text-[11px] text-white/25">Total estimated BOQ sum</p>
        </div>

        {/* KPI 4 */}
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-white/40 uppercase tracking-wider">NRM2 Compliance</span>
            <div className="p-2 bg-brand-500/10 rounded-xl text-brand-400 border border-brand-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-black text-white">100%</span>
            <span className="text-xs text-brand-400 font-bold">BESMM4</span>
          </div>
          <p className="text-[11px] text-white/25">Standard rules of measurement</p>
        </div>

      </div>

      {/* Quick Action Navigation Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <button
          onClick={() => onNavigateTab('projects')}
          className="bg-gradient-to-br from-brand-600/20 to-brand-800/20 text-white p-6 rounded-3xl shadow-glow hover:shadow-glow-lg border border-brand-500/20 transition-all text-left group space-y-3 backdrop-blur-sm"
        >
          <div className="p-2.5 bg-brand-500/15 rounded-2xl w-fit text-brand-300 border border-brand-500/20">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold flex items-center justify-between">
              <span>View All Projects</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform text-brand-400" />
            </h3>
            <p className="text-xs text-white/30 mt-1">Manage drawings, BOQ bills, and taking-off sheets</p>
          </div>
        </button>

        <button
          onClick={() => onNavigateTab('rate-analysis')}
          className="bg-gradient-to-br from-surface-card to-surface-dark text-white p-6 rounded-3xl shadow-card border border-surface-edge/30 hover:shadow-card-hover transition-all text-left group space-y-3"
        >
          <div className="p-2.5 bg-white/5 rounded-2xl w-fit text-white/60 border border-surface-edge/30">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold flex items-center justify-between">
              <span>Build Unit Rates</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform text-white/40" />
            </h3>
            <p className="text-xs text-white/30 mt-1">Concrete mixes, mortar & material waste calculations</p>
          </div>
        </button>

        <button
          onClick={() => onNavigateTab('taking-off')}
          className="bg-gradient-to-br from-brand-700/20 to-navy-800/20 text-white p-6 rounded-3xl shadow-glow hover:shadow-glow-lg border border-brand-500/15 transition-all text-left group space-y-3 backdrop-blur-sm"
        >
          <div className="p-2.5 bg-brand-500/15 rounded-2xl w-fit text-brand-300 border border-brand-500/15">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold flex items-center justify-between">
              <span>Taking-Off Measurement</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform text-brand-400" />
            </h3>
            <p className="text-xs text-white/30 mt-1">Record timesing, deductions, and dimensions</p>
          </div>
        </button>
      </div>

      {/* Recent Active Projects List */}
      <div className="glass-panel p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-surface-edge/20 pb-4">
          <div>
            <h3 className="text-base font-extrabold text-white">Active Projects</h3>
            <p className="text-xs text-white/30">Projects from shared cache</p>
          </div>
          <button 
            onClick={() => onNavigateTab('projects')}
            className="text-xs font-extrabold text-brand-400 hover:text-brand-300 flex items-center space-x-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="py-8 text-center text-white/30">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProjectCardSkeleton key={i} />
              ))}
            </div>
          </div>
        ) : activeProjects.length === 0 ? (
          <div className="py-8 text-center text-white/20 font-medium text-xs">
            No projects created yet. Click "New QS Project" to get started.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeProjects.slice(0, 4).map(p => (
              <div 
                key={p.id} 
                className="p-4 rounded-2xl border border-surface-edge/30 hover:border-brand-500/30 transition-all bg-surface-card/40 flex flex-col justify-between space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-brand-400 px-2 py-0.5 bg-brand-500/10 rounded-md border border-brand-500/20">
                      {p.projectCode}
                    </span>
                    <h4 className="text-sm font-extrabold text-white mt-1">{p.name}</h4>
                    <p className="text-xs text-white/30">{p.clientName} • {p.location}</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    p.status === 'Active' ? 'bg-brand-500/15 text-brand-400 border border-brand-500/20' : 'bg-surface-edge/20 text-white/40'
                  }`}>
                    {p.status}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-surface-edge/20 text-xs">
                  <button
                    onClick={() => {
                      onSelectProject(p.id);
                      onNavigateTab('taking-off');
                    }}
                    className="font-bold text-brand-400 hover:text-brand-300 flex items-center space-x-1"
                  >
                    <span>Open Taking-Off</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onOpenBOQModal(p)}
                    className="btn-secondary text-[11px] py-1 px-3"
                  >
                    Generate BOQ
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
