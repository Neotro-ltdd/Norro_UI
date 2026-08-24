import React, { useState } from 'react';
import { ShieldCheck, UserCheck, Key, Lock, Mail, User, Building2, Check, Sparkles, X, ArrowRight, UserPlus } from 'lucide-react';
import { User as UserType, UserRole, AuthProviderType, ROLE_PERMISSIONS_PRESETS } from '../types/user';

interface AuthModalProps {
  isOpen: boolean;
  users: UserType[];
  onLoginSuccess: (user: UserType) => void;
  onRegisterUser: (newUser: UserType) => void;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  users,
  onLoginSuccess,
  onRegisterUser,
  onClose
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  
  // Login State
  const [loginEmail, setLoginEmail] = useState('admin@norro.com');
  const [loginPassword, setLoginPassword] = useState('SuperAdmin2026!');

  // Register State
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('Quantity Surveyor');
  const [regJobTitle, setRegJobTitle] = useState('Commercial Quantity Surveyor');

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const existing = users.find(u => u.email.toLowerCase() === loginEmail.toLowerCase());
    if (existing) {
      onLoginSuccess(existing);
      onClose();
    } else {
      // Seed default Superadmin if not found
      const superAdmin: UserType = {
        id: 'usr-001',
        userCode: 'USR-ADM-01',
        fullName: 'Otoabasi Nenty',
        email: loginEmail,
        phone: '+234 803 123 4567',
        jobTitle: 'Executive Commercial Director & Superadmin',
        role: 'Superadmin',
        department: 'Executive Leadership',
        status: 'Active',
        authProvider: 'Microsoft Entra ID (Azure AD)',
        assignedProjectIds: ['prj-101', 'prj-102', 'prj-103'],
        mfaEnabled: true,
        permissions: ROLE_PERMISSIONS_PRESETS['Superadmin'],
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };
      onLoginSuccess(superAdmin);
      onClose();
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regFullName || !regEmail) return;

    const newUser: UserType = {
      id: 'usr-' + Date.now(),
      userCode: `USR-QS-${Math.floor(10 + Math.random() * 90)}`,
      fullName: regFullName,
      email: regEmail,
      phone: '+234 800 000 0000',
      jobTitle: regJobTitle || 'Quantity Surveyor',
      role: regRole,
      department: 'Commercial & Cost Management',
      status: 'Active',
      authProvider: 'Local Account (Password)',
      assignedProjectIds: [],
      mfaEnabled: true,
      permissions: ROLE_PERMISSIONS_PRESETS[regRole],
      lastLogin: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    onRegisterUser(newUser);
    onLoginSuccess(newUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-surface-card rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6 border border-surface-edge/20 duration-200 relative overflow-hidden">
        
        {/* Top Decorative Gradient Line */}
        <div className="h-2 w-full bg-gradient-to-r from-brand-600 via-indigo-600 to-teal-400 absolute top-0 left-0"></div>

        {/* Modal Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-teal-500 text-white flex items-center justify-center font-black text-lg shadow-md shadow-brand-500/30">
              N
            </div>
            <div>
              <h2 className="text-xl font-black text-white tracking-tight">NORRO <span className="text-brand-500">QS</span> Platform</h2>
              <p className="text-xs text-white/40 font-medium">Quantity Surveying & Commercial Cost Estimation</p>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 text-white/30 hover:text-white/50 rounded-xl hover:bg-surface-dark/60">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Login / Register Tab Switches */}
        <div className="grid grid-cols-2 p-1 bg-surface-dark/60 rounded-2xl text-xs font-bold">
          <button
            onClick={() => setMode('login')}
            className={`py-2 rounded-xl transition-all ${mode === 'login' ? 'bg-surface-dark text-white shadow-sm' : 'text-white/50 hover:text-white'}`}
          >
            Sign In (Superadmin / QS)
          </button>
          <button
            onClick={() => setMode('register')}
            className={`py-2 rounded-xl transition-all ${mode === 'register' ? 'bg-surface-dark text-white shadow-sm' : 'text-white/50 hover:text-white'}`}
          >
            Register / Create Account
          </button>
        </div>

        {/* MODE 1: LOGIN */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            
            <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/20 text-xs text-amber-400 space-y-1">
              <div className="font-extrabold flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Seeded Superadmin Credentials:</span>
              </div>
              <div className="font-mono text-[11px]">Email: <strong>admin@norro.com</strong></div>
              <div className="font-mono text-[11px]">Password: <strong>SuperAdmin2026!</strong></div>
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-white/30 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-white/30 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <button type="submit" className="w-full py-3 bg-surface-dark hover:bg-surface-dark/80 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all">
              <span>Sign In & Access Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* MODE 2: REGISTER ACCOUNT */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            
            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Full Name *</label>
              <div className="relative">
                <User className="w-4 h-4 text-white/30 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Babajide Adeleke"
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Work Email Address *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-white/30 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="b.adeleke@norro.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">Account Role</label>
                <select
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2.5 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-xs font-bold focus:outline-none"
                >
                  <option value="Quantity Surveyor">Quantity Surveyor (Isolated Workspace)</option>
                  <option value="Client Auditor / Consultant">Client Auditor (Read Only)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">Job Title</label>
                <input
                  type="text"
                  placeholder="Senior Estimator"
                  value={regJobTitle}
                  onChange={(e) => setRegJobTitle(e.target.value)}
                  className="w-full px-3 py-2.5 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-xs font-semibold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-white/30 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-xs font-semibold focus:outline-none"
                />
              </div>
            </div>

            <button type="submit" className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all">
              <UserPlus className="w-4 h-4" />
              <span>Create Isolated Account & Enter Platform</span>
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
