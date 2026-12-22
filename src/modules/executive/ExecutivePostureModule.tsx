import React from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Wrench,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { useTenant } from '../../context/TenantStateContext';
import { StatusPill } from '../../components/common/StatusPill';
import { ExplainTerm } from '../../components/common/ExplainTerm';
import type { KRIStatus } from '../../types/iam';

export const ExecutivePostureModule: React.FC = () => {
  const { state, kris, remediateDrift, setActiveModule } = useTenant();

  const mfaStatus: KRIStatus =
    kris.phishingResistantMfaPct >= 85 ? 'green' : kris.phishingResistantMfaPct >= 60 ? 'amber' : 'red';
  const leaverStatus: KRIStatus =
    kris.leaverSlaPct >= 98 ? 'green' : kris.leaverSlaPct >= 90 ? 'amber' : 'red';
  const orphanStatus: KRIStatus =
    kris.orphanedCount === 0 ? 'green' : kris.orphanedCount === 1 ? 'amber' : 'red';
  const jitStatus: KRIStatus =
    kris.jitRatioPct >= 75 ? 'green' : kris.jitRatioPct >= 50 ? 'amber' : 'red';
  const sodStatus: KRIStatus =
    kris.openSodViolations === 0 && kris.overdueReviews <= 2 ? 'green' : kris.overdueReviews > 4 ? 'red' : 'amber';

  const kriCards = [
    {
      label: 'Phishing-Resistant MFA',
      value: `${kris.phishingResistantMfaPct}%`,
      target: 'Target: ≥ 85% FIDO2 / FastPass',
      status: mfaStatus,
      detail: 'Human workforce on WebAuthn / FastPass',
      term: 'fido2',
    },
    {
      label: 'Leaver SLA Compliance',
      value: `${kris.leaverSlaPct}%`,
      target: 'Target: 100% < 24h Deprovisioning',
      status: leaverStatus,
      detail: 'SOX-scoped HR termination propagation',
      term: 'sox itgc',
    },
    {
      label: 'Orphaned & Dormant Accounts',
      value: `${kris.orphanedCount}`,
      target: 'Risk Appetite: 0 active',
      status: orphanStatus,
      detail: 'Terminated contractors still active in apps',
      term: 'scim 2.0',
    },
    {
      label: 'JIT vs. Standing Privilege',
      value: `${kris.jitRatioPct}%`,
      target: 'Target: ≥ 75% Just-in-Time',
      status: jitStatus,
      detail: 'Eliminating standing Tier-0 admin roles',
      term: 'jit',
    },
    {
      label: 'Open SoD / Pending UAR',
      value: `${kris.openSodViolations} / ${kris.overdueReviews}`,
      target: 'Target: 0 SoD · 0 Overdue UAR',
      status: sodStatus,
      detail: 'Quarterly SOX certification queue',
      term: 'sod',
    },
  ];

  // Dynamic chart data reflecting current tenant state
  const mfaChartData = [
    {
      name: 'FIDO2 / FastPass',
      count: state.users.filter((u) => u.status === 'ACTIVE' && u.mfaMethod === 'FIDO2 / FastPass').length,
    },
    {
      name: 'Okta Push',
      count: state.users.filter((u) => u.status === 'ACTIVE' && u.mfaMethod === 'Okta Verify Push').length,
    },
    {
      name: 'SMS / OTP',
      count: state.users.filter((u) => u.status === 'ACTIVE' && u.mfaMethod === 'SMS / OTP').length,
    },
    {
      name: 'None (Svc)',
      count: state.users.filter((u) => u.status === 'ACTIVE' && u.mfaMethod === 'None').length,
    },
  ];

  const postureTrendData = [
    { month: 'Jul', score: 68, target: 90 },
    { month: 'Aug', score: 72, target: 90 },
    { month: 'Sep', score: 76, target: 90 },
    { month: 'Oct', score: 74, target: 90 },
    { month: 'Nov', score: 81, target: 90 },
    {
      month: 'Now',
      score: Math.min(
        100,
        Math.round(
          64 +
            state.configDrifts.filter((d) => d.remediated).length * 7 +
            (kris.orphanedCount === 0 ? 12 : (2 - kris.orphanedCount) * 6) +
            (state.completedLabs.length * 1.5)
        )
      ),
      target: 90,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Executive Header Banner */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-gradient-to-r from-[#1D222D] via-[#223047] to-[#007DC1]/90 text-white p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-200">
              <TrendingUp className="w-4 h-4" />
              Banking Board &amp; CISO Identity Command
            </div>
            <h2 className="text-lg sm:text-xl font-bold">
              Meridian Global Bank — Workforce Identity Risk Posture
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 max-w-3xl">
              Monitor real-time <span className="font-semibold text-white">SOX ITGC</span> risk appetite thresholds, detect unauthorized{' '}
              <span className="font-semibold text-white">Configuration Drift</span>, and remediate critical control gaps directly inside this simulated Okta tenant.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveModule('syslog')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white text-[#1D222D] hover:bg-slate-100 px-3.5 py-2 text-xs font-bold transition-colors"
            >
              Open 8 Mastery Labs ({state.completedLabs.length}/8)
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* KRI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {kriCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-4 shadow-xs flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 leading-snug">
                <ExplainTerm term={card.term}>{card.label}</ExplainTerm>
              </div>
              <StatusPill
                status={card.status}
                label={card.status.toUpperCase()}
              />
            </div>
            <div>
              <div className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {card.value}
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
                {card.target}
              </div>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
              {card.detail}
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Configuration Drift Monitor */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] shadow-xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                IAM <ExplainTerm term="config drift">Configuration Drift</ExplainTerm> Monitor
              </h3>
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                Real-time baseline comparison against Tier-1 banking FFIEC &amp; SOX ITGC policies.
              </p>
            </div>
          </div>
          <StatusPill
            status={kris.activeDrifts === 0 ? 'green' : 'red'}
            label={kris.activeDrifts === 0 ? 'ALL BASELINES ALIGNED' : `${kris.activeDrifts} ACTIVE DRIFT ITEM(S)`}
            size="md"
          />
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {state.configDrifts.map((drift) => (
            <div
              key={drift.id}
              className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill
                    status={drift.remediated ? 'green' : drift.severity === 'CRITICAL' ? 'red' : 'amber'}
                    label={drift.remediated ? 'REMEDIATED' : drift.severity}
                  />
                  <span className="text-xs font-semibold text-[#007DC1] dark:text-sky-400">
                    {drift.appName}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {drift.title}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 px-3 py-1.5">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">Approved Baseline: </span>
                    <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">{drift.baseline}</span>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 px-3 py-1.5">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">Detected Value: </span>
                    <span className={`font-mono text-[11px] ${drift.remediated ? 'line-through text-slate-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {drift.detectedValue}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-semibold">Risk Impact:</span> {drift.impact}
                </p>
              </div>

              <div className="shrink-0">
                {drift.remediated ? (
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30">
                    <CheckCircle2 className="w-4 h-4" />
                    Baseline Restored
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => remediateDrift(drift.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#007DC1] hover:bg-[#0066A1] text-white px-4 py-2 text-xs font-bold shadow-xs transition-colors"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    Remediate Drift
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Identity Control Maturity Trend
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Composite score updates live as you remediate drift &amp; orphans
              </p>
            </div>
            <AlertTriangle className="w-4 h-4 text-slate-400" />
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={postureTrendData}>
                <defs>
                  <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#007DC1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#007DC1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1D222D',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#fff',
                  }}
                />
                <Area type="monotone" dataKey="target" stroke="#10b981" strokeDasharray="4 4" fill="none" name="Board Target (90)" />
                <Area type="monotone" dataKey="score" stroke="#007DC1" strokeWidth={2.5} fill="url(#scoreFill)" name="Posture Score" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-4 shadow-xs">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Active Directory MFA Assurance Breakdown
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Live distribution across active Meridian Bank workforce identities
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mfaChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1D222D',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="count" fill="#007DC1" radius={[6, 6, 0, 0]} name="Active Identities" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
