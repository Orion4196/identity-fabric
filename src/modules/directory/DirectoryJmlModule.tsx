import React, { useState, useMemo } from 'react';
import {
  UserPlus,
  ArrowLeftRight,
  UserMinus,
  Search,
  Layers,
  Webhook,
} from 'lucide-react';
import { useTenant } from '../../context/TenantStateContext';
import { StatusPill } from '../../components/common/StatusPill';
import { JsonViewer } from '../../components/common/JsonViewer';
import { ExplainTerm } from '../../components/common/ExplainTerm';

export const DirectoryJmlModule: React.FC = () => {
  const {
    state,
    triggerJoinerTreasury,
    triggerMoverDevToWire,
    deprovisionUser,
  } = useTenant();

  const [query, setQuery] = useState('');
  const [buFilter, setBuFilter] = useState<string>('ALL');
  const [selectedScimId, setSelectedScimId] = useState<string>(state.scimLogs[0]?.id || '');

  const filteredUsers = useMemo(() => {
    return state.users.filter((u) => {
      const matchesBU = buFilter === 'ALL' || u.businessUnit === buFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.title.toLowerCase().includes(q) ||
        u.employeeId.toLowerCase().includes(q);
      return matchesBU && matchesQuery;
    });
  }, [state.users, buFilter, query]);

  const activeScimLog = useMemo(
    () => state.scimLogs.find((s) => s.id === selectedScimId) || state.scimLogs[0],
    [state.scimLogs, selectedScimId]
  );

  const firstOrphan = state.users.find((u) => u.orphaned && u.status === 'ACTIVE');

  return (
    <div className="space-y-5">
      {/* Live JML Simulator Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Live <ExplainTerm term="workday/xaas">Workday/XaaS</ExplainTerm> JML Lifecycle Simulator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Trigger HR events and inspect live <ExplainTerm term="group rules">Group Rules</ExplainTerm> updates plus outbound <ExplainTerm term="scim 2.0">SCIM 2.0</ExplainTerm> JSON payloads.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={triggerJoinerTreasury}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#007DC1] hover:bg-[#0066A1] text-white px-3.5 py-2 text-xs font-bold transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              (a) Onboard Treasury Analyst
            </button>
            <button
              type="button"
              onClick={triggerMoverDevToWire}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 text-xs font-bold transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              (b) Move Dev → Wire Ops
            </button>
            <button
              type="button"
              onClick={() => firstOrphan && deprovisionUser(firstOrphan.id)}
              disabled={!firstOrphan}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-45 disabled:cursor-not-allowed text-white px-3.5 py-2 text-xs font-bold transition-colors"
            >
              <UserMinus className="w-3.5 h-3.5" />
              (c) Terminate Orphaned Contractor
            </button>
          </div>
        </div>

        {/* Active Group Rules summary strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {state.groupRules.map((rule) => (
            <div
              key={rule.id}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100">
                <Layers className="w-3.5 h-3.5 text-[#007DC1] dark:text-sky-400 shrink-0" />
                <span className="truncate">{rule.name}</span>
              </div>
              <code className="block mt-1.5 text-[10px] font-mono text-slate-600 dark:text-slate-400 truncate" title={rule.expression}>
                {rule.expression}
              </code>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {rule.provisionedApps.map((app) => (
                  <span
                    key={app}
                    className="rounded bg-sky-100 dark:bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800 dark:text-sky-300"
                  >
                    {app}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Directory Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] shadow-xs overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, employee ID..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#007DC1]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'Treasury & Wire Ops', 'Core Engineering', 'Retail Banking', 'Wealth Management'].map((bu) => (
              <button
                key={bu}
                type="button"
                onClick={() => setBuFilter(bu)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  buFilter === bu
                    ? 'bg-[#007DC1] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {bu === 'ALL' ? 'All BUs' : bu}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 uppercase text-[10.5px] font-bold">
              <tr>
                <th className="px-4 py-2.5">Identity</th>
                <th className="px-4 py-2.5">Type &amp; BU</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">MFA Method</th>
                <th className="px-4 py-2.5">Apps / Entitlements</th>
                <th className="px-4 py-2.5 text-right">Lifecycle Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      {u.displayName}
                      {u.orphaned && u.status === 'ACTIVE' && (
                        <StatusPill status="red" label="ORPHANED" />
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{u.email}</div>
                    <div className="text-[10.5px] text-slate-400 font-mono">{u.employeeId}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{u.userType}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{u.businessUnit}</div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill
                      status={u.status === 'ACTIVE' ? 'green' : 'neutral'}
                      label={u.status}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill
                      status={
                        u.mfaMethod === 'FIDO2 / FastPass'
                          ? 'green'
                          : u.mfaMethod === 'Okta Verify Push'
                          ? 'amber'
                          : 'red'
                      }
                      label={u.mfaMethod}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {u.appAssignments.map((a, idx) => (
                        <span
                          key={`${u.id}-${a.appId}-${idx}`}
                          className="rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-1.5 py-0.5 text-[10px] text-slate-700 dark:text-slate-300"
                          title={a.entitlement}
                        >
                          {a.appName}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.status === 'ACTIVE' && u.userType !== 'Service / Non-Human' ? (
                      <button
                        type="button"
                        onClick={() => deprovisionUser(u.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-500/20 px-2.5 py-1 text-[11px] font-bold transition-colors"
                      >
                        <UserMinus className="w-3 h-3" />
                        Deprovision
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        {u.status === 'DEPROVISIONED' ? 'SLA Met (<5m)' : 'Service Acct'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspectable SCIM 2.0 Payload Console */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <Webhook className="w-4 h-4 text-[#007DC1] dark:text-sky-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Outbound <ExplainTerm term="scim 2.0">SCIM 2.0</ExplainTerm> Provisioning Payloads
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
            {state.scimLogs.map((scim) => {
              const isSelected = activeScimLog?.id === scim.id;
              const methodTone =
                scim.method === 'POST'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : scim.method === 'PATCH'
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300';
              return (
                <button
                  key={scim.id}
                  type="button"
                  onClick={() => setSelectedScimId(scim.id)}
                  className={`w-full text-left rounded-lg border p-2.5 transition-all ${
                    isSelected
                      ? 'border-[#007DC1] bg-sky-50 dark:bg-sky-500/10'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold ${methodTone}`}>
                      {scim.method}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">HTTP {scim.statusCode}</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white mt-1 truncate">
                    {scim.appName}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {scim.userEmail}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="lg:col-span-2">
            {activeScimLog && (
              <JsonViewer
                title={`${activeScimLog.method} ${activeScimLog.endpoint} → ${activeScimLog.appName} (HTTP ${activeScimLog.statusCode})`}
                data={activeScimLog.payload}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
