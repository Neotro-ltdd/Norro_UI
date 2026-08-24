import React from 'react';
import { Bell, Settings, LogOut, ChevronDown } from 'lucide-react';
import { User } from '../types/user';

interface HeaderProps {
  currentUser?: User;
  onOpenProfileModal?: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onOpenProfileModal,
  onLogout
}) => {
  const getInitials = (name: string) => {
    if (!name) return 'QS';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return parts[0].substring(0, 2).toUpperCase();
  };

  return (
    <header className="h-16 bg-surface-dark/90 backdrop-blur-xl border-b border-surface-edge/30 px-6 flex items-center justify-between shadow-glass relative z-20 font-sans flex-shrink-0">
      
      {/* Left Side: Platform Title & Logo */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2.5">
          <img src="/src/assets/norro-logo.svg" alt="Norro QS" className="h-9 w-9 rounded-xl shadow-glow" />
          <div>
            <div className="text-xs font-black text-white tracking-tight uppercase">NORRO <span className="text-brand-500">QS</span></div>
            <div className="text-[10px] text-white/30 font-bold">Takeoff • Estimate • Analyze</div>
          </div>
        </div>
      </div>

      {/* Far Right Side: Actions & User Profile Pill */}
      <div className="flex items-center space-x-3 ml-auto">
        <button className="p-2 text-white/30 hover:text-white/60 rounded-xl hover:bg-surface-card/60 transition-colors relative">
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-brand-500/100 absolute top-2 right-2 ring-2 ring-surface-dark animate-pulse"></span>
        </button>

        <button className="p-2 text-white/30 hover:text-white/60 rounded-xl hover:bg-surface-card/60 transition-colors">
          <Settings className="w-4 h-4" />
        </button>

        <div className="h-6 w-px bg-surface-edge/30 mx-1"></div>

        {currentUser && (
          <div className="flex items-center space-x-3">
            {/* User Profile Pill at Far Right */}
            <button
              onClick={onOpenProfileModal}
              className="flex items-center space-x-3 bg-surface-card/70 hover:bg-surface-hover/80 text-white pl-1.5 pr-4 py-1.5 rounded-2xl shadow-card border border-surface-edge/30 transition-all group backdrop-blur-sm"
              title="Click to view and edit profile settings"
            >
              {currentUser.avatarUrl ? (
                <img 
                  src={currentUser.avatarUrl} 
                  alt={currentUser.fullName} 
                  className="w-8 h-8 rounded-xl object-cover ring-2 ring-brand-500/30" 
                />
              ) : (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white font-extrabold text-xs flex items-center justify-center ring-2 ring-brand-500/20 shadow-inner">
                  {getInitials(currentUser.fullName)}
                </div>
              )}

              <div className="text-left">
                <div className="text-xs font-bold text-white group-hover:text-brand-300 transition-colors">
                  {currentUser.fullName}
                </div>
                <div className="text-[10px] text-white/30 font-medium truncate max-w-[140px]">
                  {currentUser.jobTitle || 'Quantity Surveyor'}
                </div>
              </div>

              <ChevronDown className="w-3.5 h-3.5 text-white/30 group-hover:text-white/60 transition-colors" />
            </button>

            {/* Log Out Button */}
            {onLogout && (
              <button
                onClick={onLogout}
                className="flex items-center space-x-1.5 text-xs font-bold text-white/40 hover:text-red-400 bg-surface-card/50 hover:bg-red-500/10 px-3.5 py-2 rounded-xl border border-surface-edge/20 hover:border-red-500/20 transition-all shadow-sm"
                title="Log Out of Workspace"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
