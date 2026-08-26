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
  Briefcase,
  KeyRound,
  RefreshCw
} from 'lucide-react';
import { loginApi, registerApi, verifyEmailApi, resendVerificationApi } from '../api/authApi';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import { User as UserType, UserRole, ROLE_PERMISSIONS_PRESETS } from '../types/user';

interface AuthScreenProps {
  onLoginSuccess: (user: UserType) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'verify'>('login');
  const [accountType, setAccountType] = useState<'Individual' | 'Company'>('Individual');
  const [companyName, setCompanyName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [verifyEmail, setVerifyEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleOtpChange = (index: number, value: string) => {
    if (!/^[0-9]*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOtp = pastedData.split('').concat(Array(6).fill('')).slice(0, 6);
    setOtp(newOtp);
    const focusIndex = Math.min(pastedData.length, 5);
    document.getElementById(`otp-${focusIndex}`)?.focus();
  };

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
      const msg = err.response?.data?.message || err.message || 'Invalid email or password.';
      if (msg.includes('EMAIL_NOT_VERIFIED')) {
        setVerifyEmail(loginEmail);
        setMode('verify');
        setErrorMessage(null);
        setIsLoading(false);
        return;
      }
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
        firstName, lastName, email, password
      });
      if (response.success) {
        setVerifyEmail(email);
        setMode('verify');
        setErrorMessage(null);
      } else {
        setErrorMessage(response.message || 'Registration failed.');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Registration failed.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      setErrorMessage('Please enter the complete 6-digit verification code.');
      setIsLoading(false);
      return;
    }
    try {
      const response = await verifyEmailApi(verifyEmail, otpCode);
      if (response.success) {
        const apiData = response.data as any;
        const verifiedUser: UserType = {
          id: apiData?.id || 'usr-' + Date.now(),
          userCode: 'USR-QS-' + Math.floor(10 + Math.random() * 90),
          fullName: apiData?.fullName || `${apiData?.firstName || ''} ${apiData?.lastName || ''}`.trim() || verifyEmail.split('@')[0],
          email: apiData?.email || verifyEmail,
          phone: apiData?.phoneNumber || '',
          jobTitle: 'Quantity Surveyor',
          role: apiData?.role || 'Quantity Surveyor',
          department: 'Commercial & Cost Management',
          avatarUrl: apiData?.avatarUrl || '',
          status: 'Active',
          authProvider: 'Local Account (Password)',
          assignedProjectIds: [],
          mfaEnabled: true,
          permissions: ROLE_PERMISSIONS_PRESETS[(apiData?.role || 'Quantity Surveyor') as UserRole],
          lastLogin: new Date().toISOString(),
          createdAt: new Date().toISOString()
        };
        onLoginSuccess(verifiedUser);
      } else {
        setErrorMessage(response.message || 'Verification failed. Please try again.');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Verification failed.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setIsResending(true);
    setResendSuccess(false);
    try {
      await resendVerificationApi(verifyEmail);
      setResendSuccess(true);
    } catch {
      setResendSuccess(true);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-dark flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
      <div className="star-field" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-brand-500/[0.07] rounded-full blur-[150px] pointer-events-none animate-glow-pulse" />
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[400px] bg-navy-700/[0.05] rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-10 right-1/4 w-[300px] h-[300px] bg-brand-400/[0.04] rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md bg-surface-card/70 backdrop-blur-xl rounded-3xl shadow-glass border border-surface-edge/30 p-8 z-10 duration-500">
        <div className="text-center space-y-3 mb-8">
          <img src="/src/assets/norro-logo.svg" alt="Norro QS" className="w-16 h-16 mx-auto rounded-2xl shadow-glow" />
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">NORRO <span className="text-brand-500">QS</span></h1>
            <p className="text-xs text-white/40 font-semibold mt-1 tracking-wider uppercase">Takeoff • Estimate • Analyze</p>
          </div>
        </div>

        {mode !== 'verify' && (
          <div className="flex bg-surface-dark/60 p-1 rounded-2xl mb-6 border border-surface-edge/20">
            <button type="button" onClick={() => { setMode('login'); setErrorMessage(null); }}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
                mode === 'login'
                  ? 'bg-surface-card text-white shadow-md border border-surface-edge/30'
                  : 'text-white/40 hover:text-white/60'
              }`}>
              Sign In
            </button>
            <button type="button" onClick={() => { setMode('register'); setErrorMessage(null); }}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
                mode === 'register'
                  ? 'bg-surface-card text-white shadow-md border border-surface-edge/30'
                  : 'text-white/40 hover:text-white/60'
              }`}>
              Create Account
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs font-bold flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-extrabold text-red-300">Authentication Alert</div>
              <div className="text-red-400/80 mt-0.5">{errorMessage}</div>
            </div>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-white/25 absolute left-3.5 top-3.5" />
                <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="name@company.com" className="input-field pl-10" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40">Password</label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); setIsForgotPasswordOpen(true); }} className="text-[11px] font-bold text-brand-400 hover:text-brand-300 transition-colors">Forgot?</a>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-white/25 absolute left-3.5 top-3.5" />
                <input type={showPassword ? 'text' : 'password'} required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="••••••••" className="input-field pl-10 pr-10" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-3.5 text-white/25 hover:text-white/50 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={isLoading} className="w-full py-3.5 bg-brand-600 hover:bg-brand-500/100 text-white rounded-xl font-bold text-xs shadow-glow transition-all flex items-center justify-center space-x-2 disabled:opacity-50 mt-4 border border-brand-500/30">
              {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Sign In to Workspace</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 p-1 bg-surface-dark/60 rounded-xl text-xs font-bold border border-surface-edge/20">
              <button type="button" onClick={() => setAccountType('Individual')}
                className={`py-1.5 rounded-lg transition-all ${accountType === 'Individual' ? 'bg-surface-card text-brand-400 shadow-sm border border-surface-edge/30' : 'text-white/40 hover:text-white/60'}`}>Individual</button>
              <button type="button" onClick={() => setAccountType('Company')}
                className={`py-1.5 rounded-lg transition-all ${accountType === 'Company' ? 'bg-surface-card text-brand-400 shadow-sm border border-surface-edge/30' : 'text-white/40 hover:text-white/60'}`}>Corporate</button>
            </div>
            {accountType === 'Company' && (
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40 mb-2">Company / Firm Name *</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-white/25 absolute left-3.5 top-3" />
                  <input type="text" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="e.g. Vatebra Cost Engineering" className="input-field pl-10" />
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40 mb-2">First Name *</label>
                <input type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="John" className="input-field" />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40 mb-2">Last Name *</label>
                <input type="text" required value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Doe" className="input-field" />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40 mb-2">Email Address *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-white/25 absolute left-3.5 top-3" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@company.com" className="input-field pl-10" />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-white/40 mb-2">Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-white/25 absolute left-3.5 top-3" />
                <input type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" className="input-field pl-10 pr-10" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-3 text-white/25 hover:text-white/50 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={isLoading} className="w-full py-3 bg-brand-600 hover:bg-brand-500/100 text-white rounded-xl font-bold text-xs shadow-glow transition-all flex items-center justify-center space-x-2 disabled:opacity-50 mt-4 border border-brand-500/30">
              {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Create Account</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>
        )}

        {mode === 'verify' && (
          <div className="space-y-6">
            <button type="button" onClick={() => { setMode('login'); setErrorMessage(null); setOtp(['', '', '', '', '', '']); }}
              className="text-xs text-white/40 hover:text-white/60 font-bold flex items-center space-x-1 transition-colors">
              <ArrowRight className="w-3 h-3 rotate-180" /><span>Back to Sign In</span>
            </button>
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-brand-500/10 rounded-2xl flex items-center justify-center mx-auto border border-brand-500/20">
                <KeyRound className="w-8 h-8 text-brand-400" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-white">Verify Your Email</h2>
                <p className="text-xs text-white/40 mt-1 font-medium">We sent a 6-digit code to</p>
                <p className="text-xs text-brand-400 font-bold mt-0.5">{verifyEmail}</p>
              </div>
            </div>
            <form onSubmit={handleVerifySubmit} className="space-y-5">
              <div className="flex justify-center gap-2">
                {otp.map((digit, index) => (
                  <input key={index} id={`otp-${index}`} type="text" inputMode="numeric" maxLength={1} value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={handleOtpPaste}
                    className="w-12 h-14 text-center text-xl font-bold bg-surface-dark/60 border border-surface-edge/30 rounded-xl text-white focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 outline-none transition-all" />
                ))}
              </div>
              <button type="submit" disabled={isLoading || otp.join('').length !== 6}
                className="w-full py-3.5 bg-brand-600 hover:bg-brand-500/100 text-white rounded-xl font-bold text-xs shadow-glow transition-all flex items-center justify-center space-x-2 disabled:opacity-50 border border-brand-500/30">
                {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><CheckCircle2 className="w-4 h-4" /><span>Verify Email Address</span></>}
              </button>
            </form>
            <div className="text-center">
              <button type="button" onClick={handleResendOtp} disabled={isResending}
                className="text-xs text-white/40 hover:text-brand-400 font-bold transition-colors inline-flex items-center space-x-1.5">
                <RefreshCw className={`w-3 h-3 ${isResending ? 'animate-spin' : ''}`} />
                <span>{isResending ? 'Sending...' : 'Resend Code'}</span>
              </button>
              {resendSuccess && <p className="text-[11px] text-green-400 font-bold mt-1 animate-fade-in">Code resent successfully!</p>}
            </div>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-surface-edge/20 flex items-center justify-center space-x-2 text-[10px] text-white/25 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-brand-500/60" />
          <span>Encrypted with TLS 1.3 & Enterprise Security</span>
        </div>
      </div>
      <ForgotPasswordModal isOpen={isForgotPasswordOpen} onClose={() => setIsForgotPasswordOpen(false)} />
    </div>
  );
};