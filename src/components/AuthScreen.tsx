import React, { useState } from 'react';
import { 
  Building2, 
  User, 
  Mail, 
  Lock, 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2, 
  Sparkles, 
  AlertCircle,
  Eye,
  EyeOff,
  Briefcase
} from 'lucide-react';
import { loginApi, registerApi } from '../api/authApi';
import { User as UserType, UserRole, ROLE_PERMISSIONS_PRESETS } from '../types/user';

interface AuthScreenProps {
  onLoginSuccess: (user: UserType) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  
  // Registration Form State
  const [accountType, setAccountType] = useState<'Individual' | 'Company'>('Individual');
  const [companyName, setCompanyName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // UI Controls
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const response = await loginApi({ email: loginEmail, password: loginPassword });
      if (response.success) {
        const apiData = response.data as any;
        const loggedUser: UserType = {
          id: apiData?.id || 'usr-' + Date.now(),
          userCode: 'USR-QS-' + Math.floor(10 + Math.random() * 90),
          fullName: apiData?.fullName || `${apiData?.firstName || ''} ${apiData?.lastName || ''}`.trim() || loginEmail.split('@')[0],
          email: apiData?.email || loginEmail,
          phone: apiData?.phoneNumber || '+234 800 000 0000',
          jobTitle: 'Quantity Surveyor',
          role: 'Quantity Surveyor',
          department: 'Commercial & Cost Management',
          avatarUrl: apiData?.avatarUrl || '',
          status: 'Active',
          authProvider: 'Local Account (Password)',
          assignedProjectIds: [],
          mfaEnabled: true,
          permissions: ROLE_PERMISSIONS_PRESETS['Quantity Surveyor'],
          lastLogin: new Date().toISOString(),
          createdAt: new Date().toISOString()
        };
        onLoginSuccess(loggedUser);
      } else {
        setErrorMessage(response.message || 'Invalid email or password.');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Invalid email or password. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const response = await registerApi({
        accountType,
        companyName: accountType === 'Company' ? companyName : undefined,
        firstName,
        lastName,
        email,
        password
      });

      if (response.success) {
        const apiData = response.data as any;
        const registeredUser: UserType = {
          id: apiData?.id || 'usr-' + Date.now(),
          userCode: 'USR-QS-' + Math.floor(10 + Math.random() * 90),
          fullName: apiData?.fullName || `${firstName} ${lastName}`.trim() || email.split('@')[0],
          email: apiData?.email || email,
          phone: '+234 800 000 0000',
          jobTitle: 'Quantity Surveyor',
          role: 'Quantity Surveyor',
          department: 'Commercial & Cost Management',
          avatarUrl: apiData?.avatarUrl || '',
          status: 'Active',
          authProvider: 'Local Account (Password)',
          assignedProjectIds: [],
          mfaEnabled: true,
          permissions: ROLE_PERMISSIONS_PRESETS['Quantity Surveyor'],
          lastLogin: new Date().toISOString(),
          createdAt: new Date().toISOString()
        };
        onLoginSuccess(registeredUser);
      } else {
        setErrorMessage(response.message || 'Registration failed.');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Registration failed. Please check your credentials.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-dark flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
      {/* Star field background */}
      <div className="star-field" />

      {/* Radial glow decorations */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-brand-500/[0.07] rounded-full blur-[150px] pointer-events-none animate-glow-pulse" />
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[400px] bg-navy-700/[0.05] rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-10 right-1/4 w-[300px] h-[300px] bg-brand-400/[0.04] rounded-full blur-[100px] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-md bg-surface-card/70 backdrop-blur-xl rounded-3xl shadow-glass border border-surface-edge/30 p-8 z-10 duration-500">
        
        {/* Brand Header */}
        <div className="text-center space-y-3 mb-8">
          <img src="/src/assets/norro-logo.svg" alt="Norro QS" className="w-16 h-16 mx-auto rounded-2xl shadow-glow" />
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">NORRO <span className="text-brand-500">QS</span></h1>
            <p className="text-xs text-white/40 font-semibold mt-1 tracking-wider uppercase">Takeoff • Estimate • Analyze</p>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex bg-surface-dark/60 p-1 rounded-2xl mb-6 border border-surface-edge/20">
          <button
            type="button"
            onClick={() => { setMode('login'); setErrorMessage(null); }}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
              mode === 'login' 
                ? 'bg-surface-card text-white shadow-md border border-surface-edge/30' 
                : 'text-white/40 hover:text-white/60'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setErrorMessage(null); }}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
              mode === 'register' 
                ? 'bg-surface-card text-white shadow-md border border-surface-edge/30' 
                : 'text-white/40 hover:text-white/60'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs font-bold flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-extrabold text-red-300">Authentication Alert</div>
              <div className="text-red-400/80 mt-0.5">{errorMessage}</div>
            </div>
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-white/25 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40">
                  Password
                </label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Please contact your administrator to reset password.'); }} className="text-[11px] font-bold text-brand-400 hover:text-brand-300 transition-colors">
                  Forgot?
                </a>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-white/25 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-white/25 hover:text-white/50 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-brand-600 hover:bg-brand-500/100 text-white rounded-xl font-bold text-xs shadow-glow transition-all flex items-center justify-center space-x-2 disabled:opacity-50 mt-4 border border-brand-500/30"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In to Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* REGISTER FORM */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            
            {/* Account Type Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-surface-dark/60 rounded-xl text-xs font-bold border border-surface-edge/20">
              <button
                type="button"
                onClick={() => setAccountType('Individual')}
                className={`py-1.5 rounded-lg transition-all ${accountType === 'Individual' ? 'bg-surface-card text-brand-400 shadow-sm border border-surface-edge/30' : 'text-white/40 hover:text-white/60'}`}
              >
                Individual
              </button>
              <button
                type="button"
                onClick={() => setAccountType('Company')}
                className={`py-1.5 rounded-lg transition-all ${accountType === 'Company' ? 'bg-surface-card text-brand-400 shadow-sm border border-surface-edge/30' : 'text-white/40 hover:text-white/60'}`}
              >
                Corporate
              </button>
            </div>

            {accountType === 'Company' && (
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40 mb-2">
                  Company / Firm Name *
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-white/25 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Vatebra Cost Engineering"
                    className="input-field pl-10"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40 mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40 mb-2">
                  Last Name *
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40 mb-2">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-white/25 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@company.com"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40 mb-2">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-white/25 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="input-field pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-white/25 hover:text-white/50 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-brand-600 hover:bg-brand-500/100 text-white rounded-xl font-bold text-xs shadow-glow transition-all flex items-center justify-center space-x-2 disabled:opacity-50 mt-4 border border-brand-500/30"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Security Footer Note */}
        <div className="mt-6 pt-4 border-t border-surface-edge/20 flex items-center justify-center space-x-2 text-[10px] text-white/25 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-brand-500/60" />
          <span>Encrypted with TLS 1.3 & Enterprise Security</span>
        </div>
      </div>
    </div>
  );
};
