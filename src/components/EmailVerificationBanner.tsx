import React, { useState } from 'react';
import { Mail, X, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useResendVerificationMutation } from '../hooks/useEstimatingQueries';

interface EmailVerificationBannerProps {
  email: string;
  onDismiss?: () => void;
}

export const EmailVerificationBanner: React.FC<EmailVerificationBannerProps> = ({ email, onDismiss }) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const resendMutation = useResendVerificationMutation();

  if (isDismissed) return null;

  const handleResend = () => {
    resendMutation.mutate(email);
  };

  return (
    <div className="bg-brand-500/10 border-b border-brand-500/20 px-4 py-2.5 flex items-center justify-between gap-3 z-50 relative">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-7 h-7 bg-brand-500/15 rounded-lg flex items-center justify-center flex-shrink-0 border border-brand-500/20">
          <Mail className="w-3.5 h-3.5 text-brand-400" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-brand-300 truncate">
            Your email is not verified
          </p>
          <p className="text-[10px] text-brand-400/60 font-medium truncate">
            Check <span className="text-brand-400/80">{email}</span> for the verification code
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={handleResend}
          disabled={resendMutation.isPending}
          className="text-[10px] font-bold text-brand-400 hover:text-brand-300 transition-colors inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-brand-500/10 border border-brand-500/15 hover:bg-brand-500/15 disabled:opacity-50"
        >
          {resendMutation.isPending ? (
            <RefreshCw className="w-3 h-3 animate-spin" />
          ) : resendMutation.isSuccess ? (
            <CheckCircle2 className="w-3 h-3 text-green-400" />
          ) : (
            <RefreshCw className="w-3 h-3" />
          )}
          <span>{resendMutation.isSuccess ? 'Sent!' : 'Resend Code'}</span>
        </button>

        <button
          onClick={() => {
            setIsDismissed(true);
            onDismiss?.();
          }}
          className="text-brand-400/40 hover:text-brand-400/70 transition-colors p-1 rounded-lg hover:bg-brand-500/10"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
