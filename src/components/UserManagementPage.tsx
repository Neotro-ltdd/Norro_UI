import React, { useState, useMemo } from 'react';
import { ConfirmDialog } from './ConfirmDialog';
import { 
  Users, 
  ShieldCheck, 
  Key, 
  Plus, 
  Search, 
  Filter, 
  Mail, 
  Phone, 
  Building2, 
  Lock, 
  Unlock, 
  Edit3, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Activity, 
  ShieldAlert, 
  Check, 
  X, 
  ChevronRight,
  UserPlus,
  Sliders,
  Database
} from 'lucide-react';
import { User, UserRole, UserStatus, Department, AuthProviderType, UserActivityLog, ROLE_PERMISSIONS_PRESETS } from '../types/user';
import { Project } from '../types/takingOff';

interface UserManagementPageProps {
  users: User[];
  projects: Project[];
  activityLogs: UserActivityLog[];
  isOffline?: boolean;
  onAddUser: (newUser: User) => void;
  onUpdateUser: (id: string, updatedFields: Partial<User>) => void;
  onDeleteUser: (id: string) => void;
}

export const UserManagementPage: React.FC<UserManagementPageProps> = ({
  users,
  projects,
  activityLogs,
  isOffline = false,
  onAddUser,
  onUpdateUser,
  onDeleteUser
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'security' | 'audit'>('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('All');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('All');

  // Modals state
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [permissionsUser, setPermissionsUser] = useState<User | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<User | null>(null);

  // Form State for New User
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    jobTitle: '',
    role: 'Quantity Surveyor' as UserRole,
    department: 'Commercial & Cost Management' as Department,
    authProvider: 'Microsoft Entra ID (Azure AD)' as AuthProviderType,
    assignedProjectIds: [] as string[],
    mfaEnabled: true
  });

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch = 
        user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.userCode.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRole = selectedRoleFilter === 'All' || user.role === selectedRoleFilter;
      const matchesStatus = selectedStatusFilter === 'All' || user.status === selectedStatusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, selectedRoleFilter, selectedStatusFilter]);

  // Metric Stats
  const activeCount = users.filter(u => u.status === 'Active').length;
  const pendingCount = users.filter(u => u.status === 'Pending Invite').length;
  const mfaPercent = Math.round((users.filter(u => u.mfaEnabled).length / (users.length || 1)) * 100);

  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email) return;

    const newUser: User = {
      id: 'usr-' + Date.now(),
      userCode: `USR-QS-${Math.floor(10 + Math.random() * 90)}`,
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone || '+234 800 000 0000',
      jobTitle: formData.jobTitle || 'Quantity Surveyor',
      role: formData.role,
      department: formData.department,
      status: 'Active',
      authProvider: formData.authProvider,
      assignedProjectIds: formData.assignedProjectIds.length > 0 ? formData.assignedProjectIds : ['prj-101'],
      mfaEnabled: formData.mfaEnabled,
      permissions: ROLE_PERMISSIONS_PRESETS[formData.role],
      lastLogin: 'Never',
      createdAt: new Date().toISOString()
    };

    onAddUser(newUser);
    setIsAddUserModalOpen(false);
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      jobTitle: '',
      role: 'Quantity Surveyor',
      department: 'Commercial & Cost Management',
      authProvider: 'Microsoft Entra ID (Azure AD)',
      assignedProjectIds: [],
      mfaEnabled: true
    });
  };

  const handleToggleUserStatus = (user: User) => {
    const nextStatus: UserStatus = user.status === 'Active' ? 'Suspended' : 'Active';
    onUpdateUser(user.id, { status: nextStatus });
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 duration-200">
      
      {/* Top Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-surface-edge/30 pb-6">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2 flex-wrap gap-y-2">
                <h1 className="text-2xl font-black text-white tracking-tight">Enterprise User Management & Identity</h1>
                <span className="px-2.5 py-0.5 bg-indigo-500/15 text-indigo-800 text-[10px] font-extrabold rounded-full border border-indigo-500/20 uppercase tracking-wider">
                  RBAC & Claims Active
                </span>
                {isOffline ? (
                  <span className="px-2.5 py-0.5 bg-rose-100 text-rose-800 text-[10px] font-extrabold rounded-full border border-rose-200 uppercase tracking-wider flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse"></span>
                    <span>Database Offline</span>
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 bg-emerald-500/15 text-emerald-800 text-[10px] font-extrabold rounded-full border border-emerald-500/20 uppercase tracking-wider flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                    <span>Live DB Connected</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-white/40 font-medium">Manage Commercial QS estimators, client auditors, roles, permissions, and security audit logs</p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => setIsAddUserModalOpen(true)}
            className="btn-primary flex items-center space-x-2 shadow-lg shadow-brand-600/20"
          >
            <UserPlus className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">+ Invite / Add User</span>
          </button>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1 */}
        <div className="bg-surface-card p-5 rounded-3xl border border-surface-edge/30 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-extrabold text-white/40 uppercase tracking-wider block">Total Users</span>
            <span className="text-2xl font-black text-white mt-1 block">{users.length}</span>
            <span className="text-[10px] font-bold text-emerald-600 mt-0.5 block">{activeCount} Active • {pendingCount} Pending</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-surface-card p-5 rounded-3xl border border-surface-edge/30 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-extrabold text-white/40 uppercase tracking-wider block">Commercial QS Leads</span>
            <span className="text-2xl font-black text-white mt-1 block">
              {users.filter(u => u.role.includes('Quantity Surveyor') || u.role.includes('Commercial')).length}
            </span>
            <span className="text-[10px] font-bold text-brand-600 mt-0.5 block">Full Taking-Off Access</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-600 flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-surface-card p-5 rounded-3xl border border-surface-edge/30 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-extrabold text-white/40 uppercase tracking-wider block">MFA Enforcement</span>
            <span className="text-2xl font-black text-white mt-1 block">{mfaPercent}%</span>
            <span className="text-[10px] font-bold text-emerald-600 mt-0.5 block">2FA Enabled</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-surface-card p-5 rounded-3xl border border-surface-edge/30 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-extrabold text-white/40 uppercase tracking-wider block">System Audit Trail</span>
            <span className="text-2xl font-black text-white mt-1 block">{activityLogs.length} Events</span>
            <span className="text-[10px] font-bold text-purple-600 mt-0.5 block">Logged Security Activity</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
            <Activity className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex items-center space-x-2 border-b border-surface-edge/30 pb-3">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 font-extrabold text-xs rounded-xl transition-all flex items-center space-x-2 ${
            activeTab === 'users' ? 'bg-surface-dark text-white shadow-md' : 'bg-surface-card text-white/50 hover:bg-surface-dark/60 border border-surface-edge/30'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Directory & Access Control ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`px-4 py-2 font-extrabold text-xs rounded-xl transition-all flex items-center space-x-2 ${
            activeTab === 'security' ? 'bg-surface-dark text-white shadow-md' : 'bg-surface-card text-white/50 hover:bg-surface-dark/60 border border-surface-edge/30'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Security & SSO Auth Providers</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 font-extrabold text-xs rounded-xl transition-all flex items-center space-x-2 ${
            activeTab === 'audit' ? 'bg-surface-dark text-white shadow-md' : 'bg-surface-card text-white/50 hover:bg-surface-dark/60 border border-surface-edge/30'
          }`}
        >
          <Activity className="w-4 h-4 text-purple-400" />
          <span>System Audit Trail & Logs ({activityLogs.length})</span>
        </button>
      </div>

      {isOffline && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-bold rounded-2xl flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
          <span>⚠️ Network Offline: Displaying read-only local cached data. Please check your backend connection.</span>
        </div>
      )}

      {/* TAB 1: USER DIRECTORY & ACCESS CONTROL */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          
          {/* Search & Filter Toolbar */}
          <div className="bg-surface-card p-4 rounded-2xl border border-surface-edge/30 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            
            {/* Live Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-white/30 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search user by name, email, job title, or user code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            {/* Filter Dropdowns */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1.5">
                <Filter className="w-3.5 h-3.5 text-white/30" />
                <span className="text-xs font-bold text-white/50">Role:</span>
                <select
                  value={selectedRoleFilter}
                  onChange={(e) => setSelectedRoleFilter(e.target.value)}
                  className="bg-surface-dark/40 border border-surface-edge/30 text-xs font-bold px-2.5 py-1.5 rounded-xl focus:outline-none"
                >
                  <option value="All">All Roles</option>
                  <option value="Superadmin">Superadmin</option>
                  <option value="Quantity Surveyor">Quantity Surveyor (QS)</option>
                  <option value="Client Auditor / Consultant">Client Auditor / Consultant</option>
                </select>
              </div>

              <div className="flex items-center space-x-1.5">
                <span className="text-xs font-bold text-white/50">Status:</span>
                <select
                  value={selectedStatusFilter}
                  onChange={(e) => setSelectedStatusFilter(e.target.value)}
                  className="bg-surface-dark/40 border border-surface-edge/30 text-xs font-bold px-2.5 py-1.5 rounded-xl focus:outline-none"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Pending Invite">Pending Invite</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
            </div>

          </div>

          {/* User Cards / Table */}
          <div className="bg-surface-card rounded-3xl border border-surface-edge/30 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-dark text-white uppercase text-[11px] font-black border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">User Details</th>
                    <th className="py-3.5 px-4">Role & Department</th>
                    <th className="py-3.5 px-4">Auth & Security</th>
                    <th className="py-3.5 px-4">Assigned Projects</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-surface-edge/20">
                  {filteredUsers.map((user) => {
                    const assignedProjs = projects.filter(p => user.assignedProjectIds.includes(p.id));

                    return (
                      <tr key={user.id} className="hover:bg-surface-dark/40 transition-colors">
                        
                        {/* User Details */}
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-3">
                            {user.avatarUrl ? (
                              <img src={user.avatarUrl} alt={user.fullName} className="w-10 h-10 rounded-full object-cover border border-surface-edge/30" />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-surface-dark text-white flex items-center justify-center font-bold text-xs">
                                {user.fullName.substring(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <div className="font-extrabold text-white text-xs flex items-center space-x-2">
                                <span>{user.fullName}</span>
                                <span className="font-mono text-[10px] text-white/40 bg-surface-dark/60 px-1.5 py-0.5 rounded border border-surface-edge/30">
                                  {user.userCode}
                                </span>
                              </div>
                              <div className="text-[11px] text-white/40 font-medium flex items-center space-x-2 mt-0.5">
                                <span className="flex items-center space-x-1">
                                  <Mail className="w-3 h-3 text-white/30" />
                                  <span>{user.email}</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Role & Department */}
                        <td className="py-4 px-4">
                          <div className="space-y-1">
                            <span className={`inline-block px-2.5 py-1 text-[10px] font-extrabold rounded-lg border ${
                              user.role.includes('Super Admin') ? 'bg-purple-500/15 text-purple-800 border-purple-500/20' :
                              user.role.includes('Chief') ? 'bg-brand-500/15 text-brand-400 border-brand-500/20' :
                              user.role.includes('Senior') ? 'bg-teal-500/15 text-teal-800 border-teal-500/20' :
                              user.role.includes('Client') ? 'bg-amber-500/15 text-amber-300 border-amber-500/20' :
                              'bg-surface-dark/60 text-white/90 border-surface-edge/30'
                            }`}>
                              {user.role}
                            </span>
                            <div className="text-[10px] font-bold text-white/40">{user.jobTitle}</div>
                            <div className="text-[10px] text-white/30 font-medium">{user.department}</div>
                          </div>
                        </td>

                        {/* Auth & Security */}
                        <td className="py-4 px-4">
                          <div className="space-y-1 text-[11px]">
                            <div className="font-bold text-white/70">{user.authProvider}</div>
                            <div className="flex items-center space-x-1.5">
                              <span className={`w-2 h-2 rounded-full ${user.mfaEnabled ? 'bg-emerald-500/100' : 'bg-amber-500/100'}`}></span>
                              <span className="text-[10px] font-semibold text-white/40">
                                {user.mfaEnabled ? '2FA Active' : '2FA Disabled'}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Assigned Projects */}
                        <td className="py-4 px-4">
                          <div className="flex flex-wrap gap-1">
                            {assignedProjs.map(p => (
                              <span key={p.id} className="px-2 py-0.5 bg-surface-dark/60 text-white/70 text-[10px] font-bold rounded border border-surface-edge/30">
                                {p.projectCode}
                              </span>
                            ))}
                            {assignedProjs.length === 0 && (
                              <span className="text-[10px] text-white/30 italic">All System Projects</span>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-4 px-4 text-center">
                          <span className={`px-2.5 py-1 text-[10px] font-extrabold rounded-full border ${
                            user.status === 'Active' ? 'bg-emerald-500/15 text-emerald-800 border-emerald-500/20' :
                            user.status === 'Pending Invite' ? 'bg-amber-500/15 text-amber-300 border-amber-500/20' :
                            'bg-rose-100 text-rose-800 border-rose-200'
                          }`}>
                            {user.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-4 text-center">
                          <div className="flex items-center justify-center space-x-1.5">
                            <button
                              type="button"
                              onClick={() => setPermissionsUser(user)}
                              className="p-1.5 text-indigo-600 hover:bg-indigo-500/10 rounded-lg transition-all"
                              title="Edit Permissions Matrix"
                            >
                              <Sliders className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setSuspendTarget(user)}
                              className={`p-1.5 rounded-lg transition-all ${
                                user.status === 'Active' 
                                  ? 'text-rose-600 hover:bg-rose-50' 
                                  : 'text-emerald-600 hover:bg-emerald-500/10'
                              }`}
                              title={user.status === 'Active' ? 'Suspend User' : 'Activate User'}
                            >
                              {user.status === 'Active' ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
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

        </div>
      )}

      {/* TAB 2: SECURITY & SSO AUTH PROVIDERS */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          
          <div className="bg-surface-card p-6 rounded-3xl border border-surface-edge/30 shadow-sm space-y-6">
            <div>
              <h3 className="text-base font-extrabold text-white">Enterprise Authentication Providers & SSO</h3>
              <p className="text-xs text-white/40">Configured single sign-on providers and security policies for Norro Quantity Surveying</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Provider 1: Microsoft Entra ID */}
              <div className="p-5 bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl border border-slate-800 space-y-3 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-emerald-500/15 text-emerald-300 rounded border border-emerald-500/30">
                    Active Primary Provider
                  </span>
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">Microsoft Entra ID (Azure AD)</h4>
                  <p className="text-[11px] text-slate-300 mt-1">Enterprise SSO for corporate Quantity Surveyors & management staff</p>
                </div>
                <div className="pt-2 text-[10px] font-mono text-white/30">
                  Tenant ID: vatebra-ent-azure-01
                </div>
              </div>

              {/* Provider 2: Local Username/Password */}
              <div className="p-5 bg-surface-card border border-surface-edge/30 rounded-2xl space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-blue-500/15 text-blue-800 rounded border border-blue-500/20">
                    Development & Fallback
                  </span>
                  <Key className="w-5 h-5 text-white/50" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">Local Account (Password)</h4>
                  <p className="text-[11px] text-white/40 mt-1">Encrypted bcrypt password storage with FluentValidation server validation</p>
                </div>
                <div className="pt-2 text-[10px] font-mono text-white/40">
                  Password Rotation: 90 Days
                </div>
              </div>

              {/* Provider 3: Google Workspace OAuth */}
              <div className="p-5 bg-surface-card border border-surface-edge/30 rounded-2xl space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-purple-500/15 text-purple-800 rounded border border-purple-500/20">
                    External Client Portal
                  </span>
                  <ShieldAlert className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">Google Workspace OAuth</h4>
                  <p className="text-[11px] text-white/40 mt-1">Secure OAuth 2.0 access for external Client Auditors and Consultants</p>
                </div>
                <div className="pt-2 text-[10px] font-mono text-white/40">
                  OAuth Client ID: Active
                </div>
              </div>

            </div>
          </div>

          {/* Security Rules */}
          <div className="bg-surface-card p-6 rounded-3xl border border-surface-edge/30 shadow-sm space-y-4">
            <h4 className="text-xs font-black text-white uppercase tracking-wider">Enterprise OWASP Security Controls</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-surface-dark/40 rounded-xl border border-surface-edge/30 flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-bold text-white/70">Account Lockout (5 Failed Attempts)</span>
              </div>
              <div className="p-3 bg-surface-dark/40 rounded-xl border border-surface-edge/30 flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-bold text-white/70">JWT Token & Sliding Refresh Claims</span>
              </div>
              <div className="p-3 bg-surface-dark/40 rounded-xl border border-surface-edge/30 flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-bold text-white/70">Azure Key Vault Secrets Integration</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB 3: SYSTEM AUDIT TRAIL & LOG */}
      {activeTab === 'audit' && (
        <div className="bg-surface-card p-6 rounded-3xl border border-surface-edge/30 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-white">Security Audit Trail & User Activity Logs</h3>
              <p className="text-xs text-white/40">Immutable chronological log of all taking-off, rate approvals, drawing uploads, and user administration actions</p>
            </div>
            <span className="px-3 py-1 bg-surface-dark text-white font-mono font-bold text-xs rounded-xl">
              {activityLogs.length} Events Recorded
            </span>
          </div>

          <div className="space-y-2">
            {activityLogs.map((log) => (
              <div key={log.id} className="p-3.5 bg-surface-dark/40 hover:bg-surface-dark/60/80 border border-surface-edge/30 rounded-2xl flex items-center justify-between text-xs transition-all">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-xl bg-surface-dark text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {log.userName.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-extrabold text-white flex items-center space-x-2">
                      <span>{log.userName}</span>
                      <span className="text-[10px] font-normal text-white/40">({log.userRole})</span>
                    </div>
                    <div className="text-[11px] text-white/70 font-medium mt-0.5">{log.action}</div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="px-2 py-0.5 bg-indigo-500/15 text-indigo-800 text-[10px] font-bold rounded border border-indigo-500/20">
                    {log.module}
                  </span>
                  <div className="text-[10px] font-mono text-white/30 mt-1">
                    IP: {log.ipAddress} • {new Date(log.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL 1: ADD / INVITE USER */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-card rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 border border-surface-edge/20 duration-150">
            <div className="flex items-center justify-between border-b border-surface-edge/20 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-white text-base">Invite New Team Member / Estimator</h3>
                  <p className="text-xs text-white/40 font-semibold">Assign role and project permissions</p>
                </div>
              </div>

              <button onClick={() => setIsAddUserModalOpen(false)} className="p-1.5 text-white/30 hover:text-white/50 rounded-lg hover:bg-surface-dark/60">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUserSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Babatunde Johnson"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="input-field text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">Work Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="b.johnson@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input-field text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">Role & Authority Level *</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                    className="input-field text-xs font-bold"
                  >
                    <option value="Superadmin">Superadmin (System Oversight)</option>
                    <option value="Quantity Surveyor">Quantity Surveyor (Isolated Workspace)</option>
                    <option value="Client Auditor / Consultant">Client Auditor / Consultant (Read Only)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value as Department })}
                    className="input-field text-xs font-semibold"
                  >
                    <option value="Commercial & Cost Management">Commercial & Cost Management</option>
                    <option value="Estimating & Pre-Contracts">Estimating & Pre-Contracts</option>
                    <option value="Procurement & Supply Chain">Procurement & Supply Chain</option>
                    <option value="Site Operations & Project Management">Site Operations</option>
                    <option value="Executive Leadership">Executive Leadership</option>
                    <option value="External Client / Consultant">External Client / Consultant</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">Job Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Commercial QS"
                    value={formData.jobTitle}
                    onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                    className="input-field text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">Authentication Provider</label>
                  <select
                    value={formData.authProvider}
                    onChange={(e) => setFormData({ ...formData, authProvider: e.target.value as AuthProviderType })}
                    className="input-field text-xs font-semibold"
                  >
                    <option value="Microsoft Entra ID (Azure AD)">Microsoft Entra ID (Azure AD SSO)</option>
                    <option value="Local Account (Password)">Local Password Account</option>
                    <option value="Google Workspace OAuth">Google Workspace OAuth</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-surface-edge/20">
                <button type="submit" className="btn-primary text-xs flex items-center space-x-1.5">
                  <Check className="w-4 h-4" />
                  <span>Send Invitation & Create User</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: PERMISSIONS MATRIX EDITOR */}
      {permissionsUser && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-card rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 border border-surface-edge/20">
            <div className="flex items-center justify-between border-b border-surface-edge/20 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-white text-base">Permissions Matrix</h3>
                  <p className="text-xs text-white/40 font-semibold">{permissionsUser.fullName} ({permissionsUser.role})</p>
                </div>
              </div>

              <button onClick={() => setPermissionsUser(null)} className="p-1.5 text-white/30 hover:text-white/50 rounded-lg hover:bg-surface-dark/60">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {Object.entries(permissionsUser.permissions).map(([permKey, permVal]) => (
                <div key={permKey} className="p-3 bg-surface-dark/40 rounded-xl border border-surface-edge/30 flex items-center justify-between">
                  <span className="font-bold text-white/70 capitalize">
                    {permKey.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <span className={`px-2.5 py-0.5 font-extrabold text-[10px] rounded-full ${
                    permVal ? 'bg-emerald-500/15 text-emerald-800' : 'bg-surface-edge/40 text-white/50'
                  }`}>
                    {permVal ? 'GRANTED' : 'DENIED'}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-3 border-t border-surface-edge/20">
              <button onClick={() => setPermissionsUser(null)} className="btn-primary text-xs">
                Save & Close Matrix
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Suspend/Activate Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!suspendTarget}
        title={suspendTarget?.status === 'Active' ? 'Suspend User' : 'Activate User'}
        message={
          suspendTarget?.status === 'Active'
            ? `Are you sure you want to suspend ${suspendTarget?.fullName || 'this user'}? They will be unable to access the platform until reactivated.`
            : `Are you sure you want to reactivate ${suspendTarget?.fullName || 'this user'}? They will regain access to the platform.`
        }
        confirmLabel={suspendTarget?.status === 'Active' ? 'Suspend User' : 'Reactivate User'}
        variant={suspendTarget?.status === 'Active' ? 'danger' : 'info'}
        onConfirm={() => {
          if (suspendTarget) {
            handleToggleUserStatus(suspendTarget);
            setSuspendTarget(null);
          }
        }}
        onCancel={() => setSuspendTarget(null)}
      />

    </div>
  );
};
