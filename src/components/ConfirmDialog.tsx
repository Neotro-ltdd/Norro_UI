import React from 'react';
import { AlertTriangle, Info, AlertCircle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel
}) => {
  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      icon: <AlertCircle className="w-6 h-6 text-red-400" />,
      iconBg: 'bg-red-500/10 border-red-500/20',
      confirmBg: 'bg-red-600 hover:bg-red-500 border-red-500/30',
    },
    warning: {
      icon: <AlertTriangle className="w-6 h-6 text-amber-400" />,
      iconBg: 'bg-amber-500/10 border-amber-500/20',
      confirmBg: 'bg-amber-600 hover:bg-amber-500/100 border-amber-500/30',
    },
    info: {
      icon: <Info className="w-6 h-6 text-brand-400" />,
      iconBg: 'bg-brand-500/10 border-brand-500/20',
      confirmBg: 'bg-brand-600 hover:bg-brand-500/100 border-brand-500/30',
    }
  };

  const style = variantStyles[variant];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onCancel}
      />
      
      {/* Dialog */}
      <div className="relative bg-surface-card/95 backdrop-blur-xl rounded-2xl shadow-glass border border-surface-edge/40 p-6 max-w-md w-full duration-200">
        {/* Close button */}
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 text-white/30 hover:text-white/60 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Icon */}
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center border mb-4 ${style.iconBg}`}>
          {style.icon}
        </div>

        {/* Title */}
        <h3 className="text-lg font-extrabold text-white mb-2">{title}</h3>
        
        {/* Message */}
        <p className="text-sm text-white/40 mb-6">{message}</p>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-3">
          <button
            onClick={onCancel}
            className="px-4 py-2.5 text-xs font-bold text-white/50 hover:text-white/80 bg-surface-dark/60 hover:bg-surface-dark border border-surface-edge/30 rounded-xl transition-all"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2.5 text-xs font-bold text-white rounded-xl shadow-lg transition-all border ${style.confirmBg}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
