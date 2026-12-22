import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { useTenant } from '../../context/TenantStateContext';
import { ModuleGuideBanner } from '../common/ModuleGuideBanner';
import { ExplainerModal } from '../common/ExplainerModal';
import type { ExplainerId } from '../../data/explainersData';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [explainerOpen, setExplainerOpen] = useState(false);
  const [explainerId, setExplainerId] = useState<ExplainerId>('intro');
  const { toast, activeModule } = useTenant();

  const openExplainer = (id: ExplainerId) => {
    setExplainerId(id);
    setExplainerOpen(true);
  };

  const toastStyles = {
    success: 'bg-emerald-600 text-white border-emerald-500',
    warn: 'bg-amber-600 text-white border-amber-500',
    danger: 'bg-rose-600 text-white border-rose-500',
    info: 'bg-[#007DC1] text-white border-sky-400',
  };

  const ToastIcon = {
    success: CheckCircle2,
    warn: AlertTriangle,
    danger: XCircle,
    info: Info,
  }[toast?.tone || 'info'];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[#0F131A]">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onOpenHelp={() => openExplainer('intro')}
      />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <TopBar
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenExplainer={() => openExplainer(activeModule)}
        />

        <main className="flex-1 overflow-y-auto px-4 lg:px-6 py-5 print-area">
          <div className="mx-auto max-w-7xl">
            <ModuleGuideBanner onOpenExplainer={openExplainer} />
            {children}
          </div>
        </main>
      </div>

      {/* Interactive Explainer Video-Style Studio */}
      <ExplainerModal
        open={explainerOpen}
        initialExplainerId={explainerId}
        onClose={() => setExplainerOpen(false)}
      />

      {/* Live Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`no-print fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold shadow-2xl transition-all max-w-md ${
            toastStyles[toast.tone]
          }`}
        >
          <ToastIcon className="w-4 h-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
};
