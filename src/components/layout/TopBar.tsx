import React from 'react';
import {
  Menu,
  Sun,
  Moon,
  RotateCcw,
  Sparkles,
  Award,
  PlayCircle,
} from 'lucide-react';
import { useTenant } from '../../context/TenantStateContext';

interface TopBarProps {
  onOpenMobileMenu: () => void;
  onOpenExplainer: () => void;
}

const MODULE_TITLES: Record<string, string> = {
  executive: 'Executive IAM Posture & KRI Command',
  directory: 'Universal Directory & Lifecycle Management',
  sso: 'SSO, Protocols & Zero-Trust Policy Simulator',
  governance: 'Okta Identity Governance (OIG) & SOX Workbench',
  threat: 'Identity Threat Protection (ITP) & Universal Logout',
  privileged: 'Privileged Access (OPA) & AI Agent Registry',
  syslog: 'System Log Inspector & Senior Manager Mastery Labs',
};

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu, onOpenExplainer }) => {
  const {
    activeModule,
    theme,
    toggleTheme,
    explainMode,
    setExplainMode,
    xp,
    maxXp,
    masteryRank,
    state,
    resetTenant,
    setActiveModule,
  } = useTenant();

  const progressPct = maxXp > 0 ? Math.min(100, Math.round((xp / maxXp) * 100)) : 0;

  return (
    <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 px-4 lg:px-6 py-3 bg-white/95 dark:bg-[#141821]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      {/* Left: Hamburger + Module title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
            {MODULE_TITLES[activeModule]}
          </h1>
          <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400">
            Meridian Global Bank (Tier-1) · Simulated Okta Workforce Identity Cloud Tenant
          </p>
        </div>
      </div>

      {/* Right: Explain Mode, Mastery Progress, Theme Toggle, Reset */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Mastery Progress pill */}
        <button
          type="button"
          onClick={() => setActiveModule('syslog')}
          className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#1D222D] hover:border-[#007DC1] transition-colors"
          title="View Mastery Labs & XP"
        >
          <Award className="w-4 h-4 text-[#007DC1] dark:text-sky-400 shrink-0" />
          <div className="text-left">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100 leading-none">
              <span>{masteryRank}</span>
              <span className="text-[#007DC1] dark:text-sky-400">{xp} XP</span>
            </div>
            <div className="mt-1 h-1.5 w-28 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#007DC1] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            {state.completedLabs.length}/8
          </span>
        </button>

        {/* Watch Explainer Button */}
        <button
          type="button"
          onClick={onOpenExplainer}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#007DC1] hover:bg-[#0066A1] text-white shadow-xs transition-colors"
          title="Watch interactive explainer for this module"
        >
          <PlayCircle className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Help / Explainer</span>
        </button>

        {/* Explain Mode Toggle */}
        <button
          type="button"
          onClick={() => setExplainMode(!explainMode)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            explainMode
              ? 'bg-[#007DC1]/10 text-[#007DC1] border-[#007DC1]/40 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/40'
              : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
          }`}
          title="Toggle interactive IAM explanations on highlighted terms"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Explain Mode:</span>
          <span>{explainMode ? 'ON' : 'OFF'}</span>
        </button>

        {/* Light / Dark Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle theme"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Reset Tenant Button */}
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Reset tenant state and all lab progress back to the initial Tier-1 banking baseline?')) {
              resetTenant();
            }
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 dark:hover:bg-rose-500/10 dark:hover:text-rose-300 dark:hover:border-rose-500/30 transition-colors"
          title="Restore initial demo tenant state"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset Tenant</span>
        </button>
      </div>
    </header>
  );
};
