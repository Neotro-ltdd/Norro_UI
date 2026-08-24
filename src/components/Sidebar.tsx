import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  Ticket, 
  Calculator, 
  BarChart3, 
  LogOut,
  Sparkles,
  Store,
  Wrench,
  BookOpen,
  Scissors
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
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  currentUser,
  projectCount,
  userCount,
  marketPriceCount,
  laborRateCount
}) => {
  const isAdmin = currentUser?.role === 'SystemAdministrator' || 
                  currentUser?.role === 'Superadmin' || 
                  currentUser?.permissions?.canManageUsers === true;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: 'Home' },
    { id: 'projects', label: 'Projects', icon: Building2, badge: projectCount !== undefined ? `${projectCount}` : 'Main' },
    { id: 'taking-off', label: 'Taking Off', icon: Calculator },
    { id: 'item-catalog', label: 'Item Catalog', icon: BookOpen, badge: 'Setup' },
    ...(isAdmin ? [{ id: 'user-management', label: 'User Management', icon: Users, badge: userCount !== undefined ? `${userCount}` : 'RBAC' }] : []),
    { id: 'rate-analysis', label: 'Rate Analysis', icon: Sparkles, badge: 'Engine' },
    { id: 'bbs', label: 'Bar Bending', icon: Scissors, badge: 'BBS' },
    { id: 'market-prices', label: 'Market Prices', icon: Store, badge: marketPriceCount !== undefined ? `${marketPriceCount}` : 'Live' },
    { id: 'labor-rates', label: 'Labor Rates', icon: Wrench, badge: laborRateCount !== undefined ? `${laborRateCount}` : 'Trades' },
    { id: 'reports', label: 'Reports', icon: BarChart3, badge: 'Archive' }
  ];

  return (
    <aside className="w-64 bg-surface-dark/95 text-white/60 flex flex-col min-h-screen border-r border-surface-edge/20 shadow-glass select-none font-sans backdrop-blur-xl">
      {/* Navigation Menu */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-widest text-white/20">
          Main Workspace
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all ${
                isActive 
                  ? 'bg-brand-600/20 text-brand-300 border border-brand-500/20 shadow-glow' 
                  : 'text-white/40 hover:text-white/70 hover:bg-surface-card/40'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-brand-400' : 'text-white/30'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded-full ${
                  isActive ? 'bg-brand-500/15 text-brand-300 border border-brand-500/30' : 'bg-surface-edge/30 text-white/30'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / User Profile */}
      <div className="p-4 border-t border-surface-edge/20 bg-surface-dark/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 truncate">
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
            <div className="truncate">
              <div className="text-xs font-bold text-white truncate">{currentUser?.fullName || 'Quantity Surveyor'}</div>
              <div className="text-[10px] text-brand-400/60 font-semibold truncate">{currentUser?.role || 'Quantity Surveyor'}</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
