import React, { useState } from 'react';
import { Mail, Lock, KeyRound, ArrowRight, CheckCircle2, AlertCircle, X, ShieldCheck } from 'lucide-react';
import { forgotPasswordApi, resetPasswordApi } from '../api/authApi';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState<'email' | 'reset' | 'success'>('email');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen) return null;

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsLoading(true);
    setErrorMessage('');
    try {
      await forgotPasswordApi(email);
      setStep('reset');
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Failed to send reset code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim() || !newPassword.trim()) return;
    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMessage('Password must be at least 8 characters.');
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    try {
      await resetPasswordApi(email, token, newPassword);
      setStep('success');
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Password reset failed. Please check your code and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setStep('email');
    setEmail('');
    setToken('');
    setNewPassword('');
    setConfirmPassword('');
    setErrorMessage('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-surface-card border border-surface-edge/50 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-surface-edge/30">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-brand-500/15 border border-brand-500/20 rounded-xl flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-brand-500" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white">Reset Password</h3>
              <p className="text-[10px] text-white/40 font-medium">Norro QS Account Recovery</p>
            </div>
          </div>
          <button onClick={handleClose} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
            <X className="w-4 h-4 text-white/40" />
          </button>
        </div>

        {/* Step 1: Enter Email */}
        {step === 'email' && (
          <form onSubmit={handleSendCode} className="p-5 space-y-4">
            <p className="text-xs text-white/50 font-medium">
              Enter the email address associated with your account. We'll send you a verification code.
            </p>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-white/25 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="input-field pl-10"
                />
              </div>
            </div>
            {errorMessage && (
              <div className="flex items-center space-x-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <p className="text-[11px] text-red-400 font-medium">{errorMessage}</p>
              </div>
            )}
            <button
              type="submit"
              disabled={isLoading || !email.trim()}
              className="w-full py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-bold text-xs shadow-glow transition-all flex items-center justify-center space-x-2 disabled:opacity-50 border border-brand-500/30"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Send Verification Code</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Step 2: Enter Code + New Password */}
        {step === 'reset' && (
          <form onSubmit={handleResetPassword} className="p-5 space-y-4">
            <p className="text-xs text-white/50 font-medium">
              Check your inbox for <span className="text-brand-400">{email}</span> and enter the verification code below.
            </p>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1.5">Verification Code</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-white/25 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste your reset code"
                  className="input-field pl-10"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1.5">New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-white/25 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="input-field pl-10"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1.5">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-white/25 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="input-field pl-10"
                />
              </div>
            </div>
            {errorMessage && (
              <div className="flex items-center space-x-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <p className="text-[11px] text-red-400 font-medium">{errorMessage}</p>
              </div>
            )}
            <button
              type="submit"
              disabled={isLoading || !token.trim() || !newPassword.trim() || !confirmPassword.trim()}
              className="w-full py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-bold text-xs shadow-glow transition-all flex items-center justify-center space-x-2 disabled:opacity-50 border border-brand-500/30"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Reset Password</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Step 3: Success */}
        {step === 'success' && (
          <div className="p-5 space-y-4 text-center">
            <div className="w-14 h-14 bg-emerald-500/15 border border-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-white mb-1">Password Reset Successful</h4>
              <p className="text-xs text-white/50 font-medium">
                Your password has been updated. You can now sign in with your new password.
              </p>
            </div>
            <button
              onClick={handleClose}
              className="w-full py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-bold text-xs shadow-glow transition-all border border-brand-500/30"
            >
              Return to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
