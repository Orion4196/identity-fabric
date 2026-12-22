import React from 'react';
import {
  Radar,
  ShieldAlert,
  LogOut,
  Globe,
  Laptop,
  Cookie,
  CheckCircle2,
} from 'lucide-react';
import { useTenant } from '../../context/TenantStateContext';
import { StatusPill } from '../../components/common/StatusPill';
import { ExplainTerm } from '../../components/common/ExplainTerm';

export const ThreatProtectionModule: React.FC = () => {
  const { state, triggerThreatEvent, executeUniversalLogout } = useTenant();

  const targetUser = state.users.find((u) => u.id === 'u-1') || state.users[0];
  const activeThreats = state.threatEvents.filter((t) => !t.contained);

  const riskTone =
    targetUser.riskScore >= 80 ? 'red' : targetUser.riskScore >= 40 ? 'amber' : 'green';
  const riskBarColor =
    targetUser.riskScore >= 80
      ? 'bg-rose-500'
      : targetUser.riskScore >= 40
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  return (
    <div className="space-y-5">
      {/* Live Risk & Universal Logout Header */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Radar className="w-5 h-5 text-[#007DC1] dark:text-sky-400" />
              Continuous Risk Evaluation (<ExplainTerm term="ssf/caep">SSF/CAEP</ExplainTerm>) &amp;{' '}
              <ExplainTerm term="universal logout">Universal Logout</ExplainTerm>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Simulate mid-session banking threats on <strong>{targetUser.displayName}</strong> and revoke active sessions across Okta, Core Banking, Wire Portal, and SAP simultaneously.
            </p>
          </div>
          <button
            type="button"
            onClick={() => executeUniversalLogout()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 text-xs font-extrabold shadow-sm transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
            Execute Universal Logout (All Apps)
          </button>
        </div>

        {/* User Risk Meter & Active Sessions */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Live User Risk Score</span>
              <StatusPill status={riskTone} label={targetUser.riskLevel} />
            </div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {targetUser.riskScore} <span className="text-sm font-medium text-slate-400">/ 100</span>
            </div>
            <div className="mt-2 h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${riskBarColor}`}
                style={{ width: `${Math.max(4, targetUser.riskScore)}%` }}
              />
            </div>
            <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              Identity: {targetUser.email}
            </div>
          </div>

          <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-3">
              Connected Application Sessions ({targetUser.displayName})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {targetUser.appAssignments.map((a) => (
                <div
                  key={a.appId}
                  className={`rounded-lg border p-3 ${
                    a.activeSession
                      ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                      : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{a.appName}</div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{a.entitlement}</div>
                  <div className="mt-2">
                    <StatusPill
                      status={a.activeSession ? 'green' : 'neutral'}
                      label={a.activeSession ? 'ACTIVE SESSION' : 'TERMINATED'}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Threat Simulator Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={() => triggerThreatEvent('SESSION_HIJACK')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] hover:border-rose-400 dark:hover:border-rose-500/60 p-4 shadow-xs transition-all group"
        >
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
            <Cookie className="w-5 h-5" />
            (a) Session Cookie Hijacking
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            Replay Elena’s session cookie from an unrecognized Frankfurt residential proxy (ASN-49505).
          </p>
          <div className="mt-3 text-[11px] font-bold text-[#007DC1] dark:text-sky-400 group-hover:underline">
            Trigger Threat Signal →
          </div>
        </button>

        <button
          type="button"
          onClick={() => triggerThreatEvent('IMPOSSIBLE_TRAVEL')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] hover:border-amber-400 dark:hover:border-amber-500/60 p-4 shadow-xs transition-all group"
        >
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
            <Globe className="w-5 h-5" />
            (b) Impossible Travel Anomaly
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            New login attempt from Tokyo, JP 9 minutes after a FIDO2 sign-in from New York, US.
          </p>
          <div className="mt-3 text-[11px] font-bold text-[#007DC1] dark:text-sky-400 group-hover:underline">
            Trigger Threat Signal →
          </div>
        </button>

        <button
          type="button"
          onClick={() => triggerThreatEvent('EDR_COMPROMISE')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] hover:border-rose-400 dark:hover:border-rose-500/60 p-4 shadow-xs transition-all group"
        >
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
            <Laptop className="w-5 h-5" />
            (c) EDR Compromise (SSF / CAEP)
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            CrowdStrike Falcon streams a high-severity credential dumping alert via SSF/CAEP into Okta ITP.
          </p>
          <div className="mt-3 text-[11px] font-bold text-[#007DC1] dark:text-sky-400 group-hover:underline">
            Trigger Threat Signal →
          </div>
        </button>
      </div>

      {/* Live Threat Stream */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Identity Threat Events Stream
            </h3>
          </div>
          <StatusPill
            status={activeThreats.length > 0 ? 'red' : 'green'}
            label={activeThreats.length > 0 ? `${activeThreats.length} UNCONTAINED` : 'ALL CONTAINED'}
          />
        </div>

        {state.threatEvents.length === 0 ? (
          <div className="px-5 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No threat signals triggered yet. Click one of the three simulators above to watch real-time risk escalation.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {state.threatEvents.map((ev) => (
              <div key={ev.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill
                      status={ev.contained ? 'green' : 'red'}
                      label={ev.contained ? 'CONTAINED (UNIVERSAL LOGOUT)' : ev.severity}
                    />
                    <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300">{ev.type}</span>
                    <span className="text-[11px] text-slate-400">{ev.source}</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200">{ev.details}</p>
                </div>
                {ev.contained ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Contained
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => executeUniversalLogout(ev.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 text-xs font-bold shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Contain &amp; Logout
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
