import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export default function Toast() {
  const { toast, hideToast } = useApp();

  if (!toast) return null;

  const iconMap = {
    success: <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-[#1769E0] shrink-0" />
  };

  const borderMap = {
    success: 'border-teal-500/40 bg-[#101B2D]/95 shadow-[0_10px_30px_rgba(32,191,169,0.2)]',
    error: 'border-rose-500/40 bg-[#101B2D]/95 shadow-[0_10px_30px_rgba(244,63,94,0.2)]',
    warning: 'border-amber-500/40 bg-[#101B2D]/95 shadow-[0_10px_30px_rgba(245,158,11,0.2)]',
    info: 'border-[#1769E0]/40 bg-[#101B2D]/95 shadow-[0_10px_30px_rgba(23,105,224,0.25)]'
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md animate-in slide-in-from-bottom-5 duration-300">
      <div className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border backdrop-blur-md text-white text-sm ${borderMap[toast.type] || borderMap.info}`}>
        {iconMap[toast.type] || iconMap.info}
        <p className="flex-1 font-medium text-slate-200">{toast.message}</p>
        <button
          onClick={hideToast}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
