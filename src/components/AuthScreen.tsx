import React, { useState } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { loginApi, registerApi } from '../api/authApi';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import { User as UserType, ROLE_PERMISSIONS_PRESETS } from '../types/user';

interface AuthScreenProps {
  onLoginSuccess: (user: UserType) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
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
          fullName:
            apiData?.fullName ||
            `${apiData?.firstName || ''} ${apiData?.lastName || ''}`.trim() ||
            loginEmail.split('@')[0],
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
          createdAt: new Date().toISOString(),
        };
        onLoginSuccess(loggedUser);
      } else {
        setErrorMessage(response.message || 'Invalid email or password.');
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || err.message || 'Invalid email or password.');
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
        accountType: 'Individual',
        firstName,
        lastName,
        email,
        password,
      });
      if (response.success) {
        setMode('login');
        setLoginEmail(email);
        setErrorMessage(null);
      } else {
        setErrorMessage(response.message || 'Registration failed.');
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E9EFEA] flex items-center justify-center p-4 md:p-8 font-sans">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-[#DCE3DE]">
        {/* Left: Crisp Paper Login Form */}
        <div className="md:col-span-6 p-8 md:p-12 flex flex-col justify-center bg-white">
          <div className="max-w-xs w-full mx-auto space-y-6">
            <div className="text-center space-y-1">
              <h1 className="text-2xl font-bold text-[#18221C]">
                {mode === 'login' ? 'Log in' : 'Create account'}
              </h1>
              <p className="text-xs text-[#5C6E63]">Norro QS Workspace</p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-medium text-[#4A5A50] mb-1 ml-2">
                    Login, email or phone number
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-4 py-2.5 rounded-full border border-[#9FB0A5] bg-white text-[#18221C] text-sm focus:outline-none focus:ring-2 focus:ring-[#3B4D42]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#4A5A50] mb-1 ml-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 pr-10 rounded-full border border-[#9FB0A5] bg-white text-[#18221C] text-sm focus:outline-none focus:ring-2 focus:ring-[#3B4D42]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-2.5 text-[#5C6E63] hover:text-[#18221C]"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded-full bg-[#3B4D42] hover:bg-[#2A3B31] disabled:opacity-50 text-white text-sm font-semibold transition-colors shadow-sm"
                >
                  {isLoading ? 'Signing in...' : 'Log in'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    className="w-full px-4 py-2 rounded-full border border-[#9FB0A5] bg-white text-[#18221C] text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    className="w-full px-4 py-2 rounded-full border border-[#9FB0A5] bg-white text-[#18221C] text-sm"
                  />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full px-4 py-2 rounded-full border border-[#9FB0A5] bg-white text-[#18221C] text-sm"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full px-4 py-2 rounded-full border border-[#9FB0A5] bg-white text-[#18221C] text-sm"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded-full bg-[#3B4D42] hover:bg-[#2A3B31] text-white text-sm font-semibold transition-colors"
                >
                  {isLoading ? 'Creating...' : 'Create account'}
                </button>
              </form>
            )}

            <div className="text-center space-y-2 pt-2">
              <button
                type="button"
                onClick={() => setIsForgotPasswordOpen(true)}
                className="text-xs text-[#4E7A70] hover:underline block mx-auto"
              >
                Forgot login or password?
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setErrorMessage(null);
                }}
                className="text-xs text-[#5C6E63] hover:text-[#18221C]"
              >
                {mode === 'login' ? 'Need an account? Sign up' : 'Already have an account? Log in'}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Layered Paper-Cut Botanical Forest Panel */}
        <div className="hidden md:block md:col-span-6 relative bg-[#2A3B31] overflow-hidden">
          <svg
            viewBox="0 0 400 500"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            {/* Deep forest base */}
            <rect width="400" height="500" fill="#223228" />
            {/* Botanical leaf silhouettes */}
            <path d="M240,420 C260,300 320,220 390,150 C340,260 300,340 275,440 Z" fill="#3B4D42" />
            <path d="M180,380 C210,250 280,140 370,60 C310,170 255,270 220,400 Z" fill="#324439" />
            <path d="M290,460 C315,350 355,270 400,210 L400,480 Z" fill="#19261E" />
            {/* Layered paper-cut white/sage wave edge */}
            <path
              d="M0,0 L120,0 C175,90 85,170 130,250 C175,330 70,410 110,500 L0,500 Z"
              fill="#D5DDD8"
            />
            <path
              d="M0,0 L100,0 C155,90 65,170 110,250 C155,330 50,410 90,500 L0,500 Z"
              fill="#EDF1EE"
            />
            <path
              d="M0,0 L80,0 C135,90 45,170 90,250 C135,330 30,410 70,500 L0,500 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </div>

      <ForgotPasswordModal
        isOpen={isForgotPasswordOpen}
        onClose={() => setIsForgotPasswordOpen(false)}
      />
    </div>
  );
};
