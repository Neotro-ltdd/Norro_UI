import React from 'react';
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  Calculator, 
  BarChart3, 
  Sparkles,
  Store,
  Wrench,
  BookOpen,
  Scissors,
  Bot,
  Briefcase,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { User } from '../types/user';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser?: User | null;
  projectCount?: number;
  userCount?: number;
  marketPriceCount?: number;
  laborRateCount?: number;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  currentUser,
  projectCount,
  userCount,
  marketPriceCount,
  laborRateCount,
  isCollapsed = false,
  onToggleCollapse,
  isMobileOpen = false,
  onCloseMobile
}) => {
  const isAdmin = currentUser?.role === 'SystemAdministrator' || 
                  currentUser?.role === 'Superadmin' || 
                  currentUser?.permissions?.canManageUsers === true;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: 'Home' },
    { id: 'projects', label: 'Projects', icon: Building2, badge: projectCount !== undefined ? `${projectCount}` : 'Main' },
    { id: 'taking-off', label: 'Taking Off', icon: Calculator },
    { id: 'neoppe-ai', label: 'Neoppe AI', icon: Bot, badge: 'CAD' },
    { id: 'commercial-hub', label: 'Commercial Hub', icon: Briefcase, badge: 'W2/3' },
    { id: 'item-catalog', label: 'Item Catalog', icon: BookOpen, badge: 'Setup' },
    ...(isAdmin ? [{ id: 'user-management', label: 'User Management', icon: Users, badge: userCount !== undefined ? `${userCount}` : 'RBAC' }] : []),
    { id: 'rate-analysis', label: 'Rate Analysis', icon: Sparkles, badge: 'Engine' },
    { id: 'bbs', label: 'Bar Bending', icon: Scissors, badge: 'BBS' },
    { id: 'market-prices', label: 'Market Prices', icon: Store, badge: marketPriceCount !== undefined ? `${marketPriceCount}` : 'Live' },
    { id: 'labor-rates', label: 'Labor Rates', icon: Wrench, badge: laborRateCount !== undefined ? `${laborRateCount}` : 'Trades' },
    { id: 'reports', label: 'Reports', icon: BarChart3, badge: 'Archive' }
  ];

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div 
          onClick={onCloseMobile} 
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      <aside className={`
        fixed md:static top-0 bottom-0 left-0 z-50
        h-full bg-surface-dark/95 text-white/60 flex flex-col border-r border-surface-edge/20 shadow-glass select-none font-sans backdrop-blur-xl transition-all duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'}
        ${isCollapsed ? 'md:w-16' : 'md:w-64'}
      `}>
        {/* Mobile Header / Close Button */}
        <div className="flex items-center justify-between p-4 border-b border-surface-edge/20 md:hidden">
          <div className="flex items-center space-x-2">
            <img src="/norro-logo.svg" alt="Norro QS" className="h-7 w-7 rounded-lg" />
            <span className="text-xs font-black text-white uppercase tracking-wider">NORRO QS</span>
          </div>
          <button 
            onClick={onCloseMobile}
            className="p-1.5 text-white/40 hover:text-white rounded-lg hover:bg-surface-card/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          {!isCollapsed && (
            <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-widest text-white/20 hidden md:block">
              Main Workspace
            </div>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0 py-3' : 'justify-between px-3 py-2.5'} rounded-xl font-bold text-xs transition-all ${
                  isActive 
                    ? 'bg-brand-600/20 text-brand-300 border border-brand-500/20 shadow-glow' 
                    : 'text-white/40 hover:text-white/70 hover:bg-surface-card/40'
                }`}
              >
                <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-3'}`}>
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-brand-400' : 'text-white/30'}`} />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </div>
                {!isCollapsed && item.badge && (
                  <span className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded-full shrink-0 ${
                    isActive ? 'bg-brand-500/15 text-brand-300 border border-brand-500/30' : 'bg-surface-edge/30 text-white/30'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer / User Profile & Desktop Toggle */}
        <div className="p-3 border-t border-surface-edge/20 bg-surface-dark/60 flex items-center justify-between">
          <div className={`flex items-center ${isCollapsed ? 'justify-center w-full' : 'space-x-3 truncate'}`}>
            {currentUser?.avatarUrl ? (
              <img 
                src={currentUser.avatarUrl} 
                alt={currentUser.fullName} 
                className="w-8 h-8 rounded-full object-cover ring-2 ring-brand-500/20 shrink-0" 
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-brand-700/30 text-brand-300 font-bold flex items-center justify-center text-xs shrink-0 border border-brand-500/20">
                {currentUser?.fullName ? currentUser.fullName.substring(0, 2).toUpperCase() : 'QS'}
              </div>
            )}
            {!isCollapsed && (
              <div className="truncate">
                <div className="text-xs font-bold text-white truncate">{currentUser?.fullName || 'Quantity Surveyor'}</div>
                <div className="text-[10px] text-brand-400/60 font-semibold truncate">{currentUser?.role || 'Quantity Surveyor'}</div>
              </div>
            )}
          </div>

          {onToggleCollapse && !isCollapsed && (
            <button
              onClick={onToggleCollapse}
              className="hidden md:flex p-1.5 text-white/30 hover:text-white rounded-lg hover:bg-surface-card/60 transition-colors"
              title="Collapse Sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          {onToggleCollapse && isCollapsed && (
            <button
              onClick={onToggleCollapse}
              className="hidden md:flex p-1.5 text-white/30 hover:text-white rounded-lg hover:bg-surface-card/60 transition-colors mt-2"
              title="Expand Sidebar"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
