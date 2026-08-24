import React, { useState } from 'react';
import { 
  BarChart3, 
  FileText, 
  Download, 
  CheckCircle2, 
  Building2, 
  Calendar, 
  DollarSign, 
  Printer, 
  Layers, 
  Wrench, 
  Box, 
  Eye, 
  Sparkles, 
  Search, 
  Filter,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { Project, TakingOffItem, MarketPriceItem, LaborRateItem } from '../types/takingOff';
import { BOQTemplateModal } from './BOQTemplateModal';
import { useReportsSummaryQuery } from '../hooks/useEstimatingQueries';
import { downloadProjectScheduleApi } from '../api/projectsApi';

interface ReportsPageProps {
  projects: Project[];
  items: TakingOffItem[];
  marketPrices: MarketPriceItem[];
  laborRates: LaborRateItem[];
  isOffline?: boolean;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  projects: fallbackProjects,
  items: fallbackItems,
  marketPrices,
  laborRates,
  isOffline = false
}) => {
  const [selectedProjectForBOQ, setSelectedProjectForBOQ] = useState<Project | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Fetch server-aggregated reports data
  const { data: summary, isLoading, isError } = useReportsSummaryQuery();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Loader2 className="w-10 h-10 text-brand-600 animate-spin" />
        <p className="text-xs text-white/40 font-bold">Loading live portfolio summary reports from C# SQL database...</p>
      </div>
    );
  }

  // Fallback to client-side calculation if server is offline or fails
  const totalProjects = summary?.totalProjects ?? fallbackProjects.length;
  const portfolioValue = summary?.totalMeasuredPortfolioValue ?? fallbackProjects.reduce((acc, p) => acc + (p.budget || 0), 0);
  const projectReportsList = summary?.projectReports || fallbackProjects.map(p => {
    const pItems = fallbackItems.filter(i => i.projectId === p.id);
    return {
      projectId: p.id,
      projectCode: p.projectCode,
      projectName: p.name,
      clientName: p.clientName,
      location: p.location,
      status: p.status,
      itemCount: pItems.length,
      boqNetAmount: p.budget
    };
  });

  const categoryBreakdown = summary?.categoryBreakdown || [];

  // Filter projects in list
  const filteredProjects = projectReportsList.filter(p => {
    const matchesSearch = 
      p.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.projectCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.clientName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleDownload = async (projectId: string, projectCode: string, type: 'material' | 'procurement', label: string) => {
    setDownloadingId(`${projectId}-${type}`);
    const fileName = `${projectCode}_${label}_Schedule.csv`;
    try {
      await downloadProjectScheduleApi(projectId, type, fileName);
    } catch (err) {
      console.error('Download failed:', err);
    }
    setDownloadingId(null);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 duration-200">
      
      {isOffline && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-bold rounded-2xl flex items-center space-x-2">
          <span>⚠️ Network Offline: Displaying read-only local cached data. Please check your backend connection.</span>
        </div>
      )}

      {/* Top Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-surface-edge/30 pb-6">
        <div>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-lg shadow-brand-600/30">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-black text-white tracking-tight">Reports & Completed BOQ Projects Repository</h1>
                <span className="px-2.5 py-0.5 bg-emerald-500/15 text-emerald-800 text-[10px] font-extrabold rounded-full border border-emerald-500/20 uppercase tracking-wider">
                  Audit Ready
                </span>
              </div>
              <p className="text-xs text-white/40 font-medium">Access past projects, inspect taking-off schedules, and download print-ready BOQ bills</p>
            </div>
          </div>
        </div>

        {/* Global Summary Stats */}
        <div className="flex items-center space-x-3">
          <div className="bg-surface-card px-4 py-2 rounded-2xl border border-surface-edge/30 text-right shadow-sm">
            <span className="text-[10px] font-bold text-white/40 uppercase block">Accessible Projects</span>
            <span className="text-base font-black text-white">{totalProjects} Projects</span>
          </div>

          <div className="bg-surface-dark text-white px-4 py-2 rounded-2xl text-right shadow-md">
            <span className="text-[10px] font-bold text-white/30 uppercase block">Total Measured Portfolio</span>
            <span className="text-base font-black text-amber-400 font-mono">
              ₦{(portfolioValue / 1000000).toFixed(1)}M
            </span>
          </div>
        </div>
      </div>

      {/* Live Category Breakdown Chart panel */}
      {categoryBreakdown.length > 0 && (
        <div className="bg-surface-card p-6 rounded-3xl border border-surface-edge/30 shadow-sm space-y-4">
          <h3 className="font-extrabold text-white text-sm flex items-center space-x-1.5">
            <Layers className="w-4 h-4 text-brand-600" />
            <span>Measured Element Category Breakdown</span>
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categoryBreakdown.map((c) => (
              <div key={c.categoryName} className="p-4 bg-surface-dark/40 border border-surface-edge/20 rounded-2xl space-y-1">
                <span className="text-[10px] font-extrabold text-white/40 uppercase">{c.categoryName}</span>
                <div className="text-xs font-black text-white font-mono">₦{c.totalAmount.toLocaleString()}</div>
                <div className="text-[10px] text-white/30 font-semibold">{c.totalQuantity.toFixed(1)} units</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Toolbar & Search */}
      <div className="bg-surface-card p-4 rounded-2xl border border-surface-edge/30 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-white/30 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search past projects by name, code, or client..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center space-x-2">
          <Filter className="w-3.5 h-3.5 text-white/30" />
          <span className="text-xs font-bold text-white/50">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface-dark/40 border border-surface-edge/30 text-xs font-bold px-3 py-1.5 rounded-xl focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Planning">Planning</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

      </div>

      {/* Projects Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => {
          const isDownloadingMat = downloadingId === `${project.projectId}-material`;
          const isDownloadingLab = downloadingId === `${project.projectId}-procurement`;

          return (
            <div 
              key={project.projectId}
              className="bg-surface-card rounded-3xl border border-surface-edge/30 p-6 shadow-sm hover:shadow-xl transition-all space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-brand-600 bg-brand-500/10 px-2.5 py-1 rounded-lg border border-brand-500/20">
                    {project.projectCode}
                  </span>
                  <span className={`px-2.5 py-1 text-[10px] font-extrabold rounded-full border ${
                    project.status === 'Active' ? 'bg-emerald-500/15 text-emerald-800 border-emerald-500/20' :
                    project.status === 'Planning' ? 'bg-blue-500/15 text-blue-800 border-blue-500/20' :
                    'bg-surface-dark/60 text-white/90 border-surface-edge/30'
                  }`}>
                    {project.status}
                  </span>
                </div>

                <div>
                  <h3 className="font-black text-white text-base leading-tight">{project.projectName}</h3>
                  <p className="text-xs text-white/40 font-medium mt-1">Client: {project.clientName}</p>
                </div>

                <div className="pt-2 text-xs space-y-1.5 border-t border-surface-edge/20 font-medium text-white/50">
                  <div className="flex items-center justify-between">
                    <span>Location:</span>
                    <strong className="text-white">{project.location}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Taking-off Items:</span>
                    <strong className="text-brand-600">{project.itemCount} Measured Items</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>BOQ Net Amount:</span>
                    <strong className="text-white font-mono">₦{project.boqNetAmount.toLocaleString()}</strong>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-surface-edge/20 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    const matchedProj = fallbackProjects.find(p => p.id === project.projectId) || {
                      id: project.projectId,
                      projectCode: project.projectCode,
                      name: project.projectName,
                      clientName: project.clientName,
                      location: project.location,
                      status: project.status as any,
                      budget: project.boqNetAmount,
                      description: '',
                      startDate: '',
                      completionDate: '',
                      createdByUserId: '',
                      createdByUserName: '',
                      drawings: []
                    };
                    setSelectedProjectForBOQ(matchedProj);
                  }}
                  className="w-full py-2.5 bg-surface-dark hover:bg-surface-dark/80 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center justify-center space-x-2 transition-all"
                >
                  <Printer className="w-4 h-4 text-amber-400" />
                  <span>Open & Download BOQ Bill</span>
                </button>

                <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-white/70">
                  <button
                    type="button"
                    disabled={isDownloadingMat}
                    onClick={() => handleDownload(project.projectId, project.projectCode, 'material', 'Material')}
                    className="py-1.5 bg-surface-dark/60 hover:bg-surface-edge/40 rounded-lg text-center border border-surface-edge/30 transition-all flex items-center justify-center space-x-1 disabled:opacity-50"
                  >
                    {isDownloadingMat ? (
                      <Loader2 className="w-3 h-3 animate-spin text-white/40" />
                    ) : (
                      <Box className="w-3 h-3 text-white/40" />
                    )}
                    <span>Materials</span>
                  </button>

                  <button
                    type="button"
                    disabled={isDownloadingLab}
                    onClick={() => handleDownload(project.projectId, project.projectCode, 'procurement', 'Procurement')}
                    className="py-1.5 bg-surface-dark/60 hover:bg-surface-edge/40 rounded-lg text-center border border-surface-edge/30 transition-all flex items-center justify-center space-x-1 disabled:opacity-50"
                  >
                    {isDownloadingLab ? (
                      <Loader2 className="w-3 h-3 animate-spin text-white/40" />
                    ) : (
                      <Wrench className="w-3 h-3 text-white/40" />
                    )}
                    <span>Procurement</span>
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* BOQ PRINTABLE MODAL */}
      {selectedProjectForBOQ && (
        <BOQTemplateModal 
          project={selectedProjectForBOQ}
          items={fallbackItems}
          marketPrices={marketPrices}
          laborRates={laborRates}
          onClose={() => setSelectedProjectForBOQ(null)}
        />
      )}

    </div>
  );
};
