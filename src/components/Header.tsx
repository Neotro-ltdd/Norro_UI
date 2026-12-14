import React, { useState, useEffect } from 'react';
import { Bell, Settings, LogOut, ChevronDown, Menu, PanelLeftClose, PanelLeftOpen, Sun, Moon } from 'lucide-react';
import { User } from '../types/user';

interface HeaderProps {
  currentUser?: User;
  onOpenProfileModal?: () => void;
  onLogout?: () => void;
  onToggleMobileSidebar?: () => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onOpenProfileModal,
  onLogout,
  onToggleMobileSidebar,
  isSidebarCollapsed,
  onToggleSidebar
}) => {
  const [isDark, setIsDark] = useState<boolean>(() => localStorage.getItem('norro-theme') === 'dark');

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('norro-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('norro-theme', 'light');
    }
  }, [isDark]);
  const getInitials = (name: string) => {
    if (!name) return 'QS';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return parts[0].substring(0, 2).toUpperCase();
  };

  return (
    <header className="h-16 bg-surface-dark/90 backdrop-blur-xl border-b border-surface-edge/30 px-3 sm:px-6 flex items-center justify-between shadow-glass relative z-20 font-sans flex-shrink-0">
      
      {/* Left Side: Mobile Menu Button + Desktop Collapse Toggle + Logo */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Mobile Hamburger Toggle Button */}
        <button
          onClick={onToggleMobileSidebar}
          className="md:hidden p-2 text-white/60 hover:text-white bg-surface-card/60 hover:bg-surface-card rounded-xl border border-surface-edge/30 transition-colors"
          title="Toggle Navigation Menu"
          aria-label="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5 text-brand-400" />
        </button>

        {/* Desktop Sidebar Collapse Toggle Button */}
        <button
          onClick={onToggleSidebar}
          className="hidden md:flex p-2 text-white/40 hover:text-white bg-surface-card/40 hover:bg-surface-card rounded-xl border border-surface-edge/20 transition-colors"
          title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          aria-label={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isSidebarCollapsed ? (
            <PanelLeftOpen className="w-4 h-4 text-brand-400" />
          ) : (
            <PanelLeftClose className="w-4 h-4 text-white/40" />
          )}
        </button>

        {/* Brand Logo & Title */}
        <div className="flex items-center space-x-2">
          <img src="/norro-logo.svg" alt="Norro QS" className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl shadow-glow shrink-0" />
          <div>
            <div className="text-xs sm:text-sm font-black text-white tracking-tight uppercase leading-none">NORRO <span className="text-brand-500">QS</span></div>
            <div className="hidden sm:block text-[10px] text-white/40 font-semibold mt-0.5">Takeoff • Estimate • Analyze</div>
          </div>
        </div>
      </div>

      {/* Far Right Side: Actions & User Profile Pill */}
      <div className="flex items-center space-x-1.5 sm:space-x-3 ml-auto">
        <button 
          className="p-2 text-white/40 hover:text-white rounded-xl hover:bg-surface-card/60 transition-colors relative"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-brand-500 absolute top-2 right-2 ring-2 ring-surface-dark animate-pulse"></span>
        </button>

        <button 
          className="p-2 text-white/40 hover:text-white rounded-xl hover:bg-surface-card/60 transition-colors"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setIsDark((prev) => !prev)}
          className="p-2 rounded-xl bg-surface-card/60 hover:bg-surface-card border border-surface-edge/30 text-brand-500 transition-colors"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <div className="h-5 w-px bg-surface-edge/30 mx-0.5 sm:mx-1"></div>

        {currentUser && (
          <div className="flex items-center space-x-2">
            {/* User Profile Pill at Far Right */}
            <button
              onClick={onOpenProfileModal}
              className="flex items-center space-x-2 bg-surface-card/70 hover:bg-surface-hover/80 text-white pl-1 pr-2 sm:pl-1.5 sm:pr-3.5 py-1 sm:py-1.5 rounded-2xl shadow-card border border-surface-edge/30 transition-all group backdrop-blur-sm"
              title="Click to view and edit profile settings"
            >
              {currentUser.avatarUrl ? (
                <img 
                  src={currentUser.avatarUrl} 
                  alt={currentUser.fullName} 
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl object-cover ring-2 ring-brand-500/30 shrink-0" 
                />
              ) : (
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white font-extrabold text-xs flex items-center justify-center ring-2 ring-brand-500/20 shadow-inner shrink-0">
                  {getInitials(currentUser.fullName)}
                </div>
              )}

              <div className="text-left hidden md:block">
                <div className="text-xs font-bold text-white group-hover:text-brand-300 transition-colors truncate max-w-[110px]">
                  {currentUser.fullName}
                </div>
                <div className="text-[10px] text-white/40 font-medium truncate max-w-[110px]">
                  {currentUser.jobTitle || 'Quantity Surveyor'}
                </div>
              </div>

              <ChevronDown className="w-3.5 h-3.5 text-white/30 group-hover:text-white/60 transition-colors shrink-0" />
            </button>

            {/* Log Out Button */}
            {onLogout && (
              <button
                onClick={onLogout}
                className="flex items-center space-x-1.5 text-xs font-bold text-white/40 hover:text-red-400 bg-surface-card/50 hover:bg-red-500/10 p-2 sm:px-3 sm:py-2 rounded-xl border border-surface-edge/20 hover:border-red-500/20 transition-all shadow-sm"
                title="Log Out of Workspace"
              >
                <LogOut className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
