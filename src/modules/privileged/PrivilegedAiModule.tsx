import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  Clock,
  Bot,
  ShieldCheck,
  PowerOff,
  CheckCircle2,
} from 'lucide-react';
import { useTenant } from '../../context/TenantStateContext';
import { StatusPill } from '../../components/common/StatusPill';
import { ExplainTerm } from '../../components/common/ExplainTerm';

function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const totalSec = Math.floor(ms / 1000);
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export const PrivilegedAiModule: React.FC = () => {
  const { state, grantJitAccess, revokeJitAccess, onboardAiAgent, killSwitchAiAgent } = useTenant();

  const [ticketRef, setTicketRef] = useState('CHG-99421');
  const [reason, setReason] = useState('Emergency PostgreSQL failover validation');
  const [requestorName, setRequestorName] = useState('Jordan Mercer (Tier-0 Admin)');
  const [ownerEmail, setOwnerEmail] = useState('elena.vance@meridianbank.com');
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="space-y-5">
      {/* Privileged Access (OPA) JIT Vault */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-5 shadow-xs">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#007DC1] dark:text-sky-400" />
            Okta Privileged Access (OPA) — <ExplainTerm term="jit">JIT</ExplainTerm> Vault
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Replace standing Tier-0 admin privileges with ticket-backed, manager-approved, 2-hour auto-expiring elevated grants.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Requestor</label>
            <input
              type="text"
              value={requestorName}
              onChange={(e) => setRequestorName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Mandatory Change Ticket</label>
            <input
              type="text"
              value={ticketRef}
              onChange={(e) => setTicketRef(e.target.value)}
              placeholder="e.g., CHG-99421"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Justification</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
          {state.privilegedResources.map((res) => {
            const grant = res.activeGrant;
            const remaining = grant ? grant.expiresAt - nowMs : 0;
            return (
              <div
                key={res.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <StatusPill status={res.standingAdmins > 0 ? 'amber' : 'green'} label={`${res.standingAdmins} Standing Admin(s)`} />
                    <span className="text-[10.5px] font-semibold text-slate-500">{res.environment}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {res.name}
                  </h3>
                </div>

                {grant ? (
                  <div className="rounded-lg border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                        Active JIT Grant
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                        <Clock className="w-3.5 h-3.5" />
                        {formatCountdown(remaining)}
                      </span>
                    </div>
                    <div className="text-[11px] text-emerald-900 dark:text-emerald-200">
                      Ticket: <span className="font-mono font-bold">{grant.ticketRef}</span> · {grant.userName}
                    </div>
                    <button
                      type="button"
                      onClick={() => revokeJitAccess(res.id)}
                      className="w-full rounded-md bg-rose-600 hover:bg-rose-700 text-white py-1.5 text-[11px] font-bold"
                    >
                      Revoke Early
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!ticketRef.trim()}
                    onClick={() => grantJitAccess(res.id, requestorName, ticketRef.trim(), reason)}
                    className="w-full rounded-lg bg-[#007DC1] hover:bg-[#0066A1] disabled:opacity-45 text-white py-2 text-xs font-bold transition-colors"
                  >
                    Request &amp; Approve {res.maxJitHours}h JIT Access
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Non-Human & AI Agent Registry */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-[#007DC1] dark:text-sky-400" />
              Non-Human &amp; AI Agent Registry (<ExplainTerm term="agent gateway">Agent Gateway</ExplainTerm>)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Discover unmanaged Shadow AI Agents, assign a mandatory Verified Human Owner, replace static API keys with short-lived Agent SSO tokens, or activate the runtime kill-switch.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <label className="font-semibold text-slate-600 dark:text-slate-300 shrink-0">Assign Owner:</label>
            <input
              type="text"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 w-64 sm:w-72"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {state.aiAgents.map((agent) => {
            const isShadow = agent.status === 'UNMANAGED_SHADOW';
            const isKilled = agent.status === 'REVOKED_KILL_SWITCH';
            return (
              <div
                key={agent.id}
                className={`rounded-xl border p-4 space-y-3 ${
                  isShadow
                    ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50/50 dark:bg-amber-500/5'
                    : isKilled
                    ? 'border-rose-300 dark:border-rose-500/40 bg-rose-50/50 dark:bg-rose-500/5'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{agent.name}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{agent.purpose}</p>
                  </div>
                  <StatusPill
                    status={isShadow ? 'amber' : isKilled ? 'red' : 'green'}
                    label={
                      isShadow
                        ? 'SHADOW AI'
                        : isKilled
                        ? 'KILLED'
                        : 'GOVERNED'
                    }
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5">
                    <span className="text-slate-500">Human Owner: </span>
                    <span className={`font-semibold ${agent.humanOwner ? 'text-slate-900 dark:text-white' : 'text-rose-600 dark:text-rose-400'}`}>
                      {agent.humanOwner || 'UNASSIGNED'}
                    </span>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5">
                    <span className="text-slate-500">Auth: </span>
                    <span className={`font-semibold ${agent.authMethod.includes('Static') ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                      {agent.authMethod}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap gap-1">
                    {agent.dataAccess.map((d) => (
                      <span key={d} className="rounded bg-slate-200/70 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                        {d}
                      </span>
                    ))}
                  </div>
                  <span className="text-[10.5px] font-mono text-slate-500">
                    {agent.requestsPerHour} req/hr
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  {isShadow && (
                    <button
                      type="button"
                      onClick={() => onboardAiAgent(agent.id, ownerEmail.trim() || 'elena.vance@meridianbank.com')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#007DC1] hover:bg-[#0066A1] text-white px-3 py-1.5 text-xs font-bold"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Onboard &amp; Migrate to Agent SSO
                    </button>
                  )}
                  {!isKilled && (
                    <button
                      type="button"
                      onClick={() => killSwitchAiAgent(agent.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 text-xs font-bold"
                    >
                      <PowerOff className="w-3.5 h-3.5" />
                      Agent Gateway Kill-Switch
                    </button>
                  )}
                  {!isShadow && !isKilled && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      Scoped OIDC Active
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
