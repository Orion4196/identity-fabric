import React from 'react';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  FileCheck2,
  Radar,
  KeyRound,
  TerminalSquare,
  X,
  Building2,
  PlayCircle,
} from 'lucide-react';
import { useTenant } from '../../context/TenantStateContext';
import type { ModuleId } from '../../types/iam';

interface NavItem {
  id: ModuleId;
  label: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
  badgeTone?: 'red' | 'amber' | 'blue';
}

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
  onOpenHelp: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onClose, onOpenHelp }) => {
  const { activeModule, setActiveModule, kris, state } = useTenant();

  const activeThreats = state.threatEvents.filter((t) => !t.contained).length;
  const shadowAgents = state.aiAgents.filter((a) => a.status === 'UNMANAGED_SHADOW').length;

  const navItems: NavItem[] = [
    {
      id: 'executive',
      label: 'Executive KRI Command',
      subtitle: 'Posture & Config Drift',
      icon: LayoutDashboard,
      badge: kris.activeDrifts > 0 ? kris.activeDrifts : undefined,
      badgeTone: 'red',
    },
    {
      id: 'directory',
      label: 'Universal Directory & JML',
      subtitle: 'Workday + SCIM 2.0 Lab',
      icon: Users,
      badge: kris.orphanedCount > 0 ? kris.orphanedCount : undefined,
      badgeTone: 'red',
    },
    {
      id: 'sso',
      label: 'SSO & Zero-Trust Policy',
      subtitle: 'SAML / OIDC + Device Posture',
      icon: ShieldCheck,
    },
    {
      id: 'governance',
      label: 'OIG & SOX Compliance',
      subtitle: 'SoD, Exceptions & UAR',
      icon: FileCheck2,
      badge: kris.overdueReviews > 0 ? kris.overdueReviews : undefined,
      badgeTone: 'amber',
    },
    {
      id: 'threat',
      label: 'Threat Protection (ITP)',
      subtitle: 'SSF/CAEP & Universal Logout',
      icon: Radar,
      badge: activeThreats > 0 ? activeThreats : undefined,
      badgeTone: 'red',
    },
    {
      id: 'privileged',
      label: 'Privileged (OPA) & AI',
      subtitle: 'JIT Vault & Agent Gateway',
      icon: KeyRound,
      badge: shadowAgents > 0 ? shadowAgents : undefined,
      badgeTone: 'amber',
    },
    {
      id: 'syslog',
      label: 'SysLog & Mastery Labs',
      subtitle: 'Events, 8 Labs, Glossary, Quiz',
      icon: TerminalSquare,
      badge: 8 - state.completedLabs.length > 0 ? 8 - state.completedLabs.length : undefined,
      badgeTone: 'blue',
    },
  ];

  const handleSelect = (id: ModuleId) => {
    setActiveModule(id);
    onClose();
  };

  const badgeColors = {
    red: 'bg-rose-500/20 text-rose-300 border border-rose-500/40',
    amber: 'bg-amber-500/20 text-amber-300 border border-amber-500/40',
    blue: 'bg-sky-500/20 text-sky-300 border border-sky-500/40',
  };

  const sidebarContent = (
    <aside className="flex flex-col h-full w-72 bg-[#1D222D] text-slate-200 border-r border-slate-800/80 select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800/90">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#007DC1] shadow-md shadow-sky-900/40">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="3.5" fill="currentColor" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold tracking-tight text-white truncate">IdentityFabric</div>
            <div className="text-[11px] text-slate-400 truncate">Banking IAM Admin Console</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden p-1 text-slate-400 hover:text-white rounded-md"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tenant Context Pill */}
      <div className="px-4 py-2.5 border-b border-slate-800/70 bg-[#171B24]">
        <div className="flex items-center gap-2 text-[11px] text-slate-300">
          <Building2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span className="truncate font-medium">meridianbank.okta.com</span>
          <span className="ml-auto rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
            PROD
          </span>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        <div className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Workforce Identity Modules
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-lg text-left transition-all ${
                isActive
                  ? 'bg-[#007DC1] text-white shadow-sm'
                  : 'text-slate-300 hover:bg-[#272E3D] hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-semibold leading-tight truncate">{item.label}</div>
                <div className={`text-[10.5px] truncate mt-0.5 ${isActive ? 'text-sky-100' : 'text-slate-400'}`}>
                  {item.subtitle}
                </div>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : badgeColors[item.badgeTone || 'blue']
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Help & Explainer Videos Button */}
      <div className="px-2.5 pb-2">
        <button
          type="button"
          onClick={() => {
            onOpenHelp();
            onClose();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-[#007DC1]/15 hover:bg-[#007DC1]/25 border border-[#007DC1]/40 text-sky-200 transition-colors"
        >
          <PlayCircle className="w-4 h-4 text-sky-400 shrink-0" />
          <div className="text-left min-w-0">
            <div className="text-xs font-bold text-white leading-tight truncate">
              Help &amp; Explainer Videos
            </div>
            <div className="text-[10px] text-sky-300 truncate">
              8 guided walkthroughs + audio
            </div>
          </div>
        </button>
      </div>

      {/* Footer Info */}
      <div className="px-4 py-3 border-t border-slate-800/80 text-[11px] text-slate-400 space-y-1">
        <div className="flex items-center justify-between">
          <span>Client-Side Sandbox</span>
          <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            LocalStorage
          </span>
        </div>
        <div className="text-[10px] text-slate-500">
          Zero backend · Zero API keys · MIT License
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:shrink-0 no-print">{sidebarContent}</div>

      {/* Mobile overlay drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
          <div className="relative z-10 flex h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
