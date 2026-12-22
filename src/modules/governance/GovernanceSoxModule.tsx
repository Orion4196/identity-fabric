import React, { useState } from 'react';
import {
  FileCheck2,
  ShieldAlert,
  Printer,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Send,
} from 'lucide-react';
import { useTenant } from '../../context/TenantStateContext';
import { StatusPill } from '../../components/common/StatusPill';
import { ExplainTerm } from '../../components/common/ExplainTerm';

export const GovernanceSoxModule: React.FC = () => {
  const { state, submitAccessRequest, reviewUarItem } = useTenant();

  // Access Request form state
  const [selectedUserId, setSelectedUserId] = useState('u-2'); // Priya Nair holds Wire Payment Initiator!
  const [selectedBundleId, setSelectedBundleId] = useState('ent-wire-approve'); // Toxic pair!
  const [justification, setJustification] = useState('Quarter-end wire transfer backup coverage');
  const [showExceptionForm, setShowExceptionForm] = useState(false);
  const [exceptionReason, setExceptionReason] = useState('Temporary dual-control backup during VP PTO');
  const [compensatingControl, setCompensatingControl] = useState('Daily CFO dual-ledger sign-off & Splunk alert on wires >$25k');
  const [expiryDate, setExpiryDate] = useState('2027-01-05');
  const [lastOutcome, setLastOutcome] = useState<{
    decision: 'APPROVED' | 'BLOCKED_SOD' | 'EXCEPTION_APPROVED';
    conflictName?: string;
  } | null>(null);

  const handleRequestSubmit = (withException: boolean) => {
    const res = submitAccessRequest({
      userId: selectedUserId,
      bundleId: selectedBundleId,
      justification,
      exceptionReason: withException ? exceptionReason : undefined,
      compensatingControl: withException ? compensatingControl : undefined,
      expiryDate: withException ? expiryDate : undefined,
    });
    setLastOutcome(res);
    setShowExceptionForm(res.decision === 'BLOCKED_SOD');
  };

  const reviewedCount = state.uarItems.filter((i) => i.decision !== 'PENDING').length;

  return (
    <div className="space-y-5">
      {/* Self-Service Access Request & SoD Engine */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-5 shadow-xs no-print">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#007DC1] dark:text-sky-400" />
            Self-Service Access Request &amp; Preventive{' '}
            <ExplainTerm term="sod">SoD</ExplainTerm> Engine
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Default test pre-selects <strong>Priya Nair</strong> (Wire Initiator) requesting <strong>Wire Payment Approver</strong> to demonstrate a toxic banking SoD block.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Request For User</label>
            <select
              value={selectedUserId}
              onChange={(e) => {
                setSelectedUserId(e.target.value);
                setShowExceptionForm(false);
                setLastOutcome(null);
              }}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
            >
              {state.users
                .filter((u) => u.status === 'ACTIVE' && u.userType !== 'Service / Non-Human')
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.displayName} ({u.businessUnit})
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Entitlement Bundle</label>
            <select
              value={selectedBundleId}
              onChange={(e) => {
                setSelectedBundleId(e.target.value);
                setShowExceptionForm(false);
                setLastOutcome(null);
              }}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
            >
              {state.entitlements.map((ent) => (
                <option key={ent.id} value={ent.id}>
                  {ent.name} — {ent.appName} ({ent.riskLevel})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Business Justification</label>
            <input
              type="text"
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleRequestSubmit(false)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#007DC1] hover:bg-[#0066A1] text-white px-4 py-2 text-xs font-bold transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          Submit Access Request
        </button>

        {/* Result & Time-Bound Exception Workflow */}
        {lastOutcome?.decision === 'BLOCKED_SOD' && (
          <div className="mt-4 rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-rose-900 dark:text-rose-200">
                  BLOCKED — Separation of Duties (SoD) Toxic Combination
                </h4>
                <p className="text-xs text-rose-800 dark:text-rose-300 mt-0.5">
                  Conflicts with existing entitlement: <strong>{lastOutcome.conflictName}</strong>.
                  To proceed for an emergency, complete the time-bound exception form below.
                </p>
              </div>
            </div>

            {showExceptionForm && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-rose-200 dark:border-rose-500/30">
                <div>
                  <label className="block text-[11px] font-bold text-rose-900 dark:text-rose-200 mb-1">Exception Reason</label>
                  <input
                    type="text"
                    value={exceptionReason}
                    onChange={(e) => setExceptionReason(e.target.value)}
                    className="w-full rounded-lg border border-rose-300 dark:border-rose-500/40 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-rose-900 dark:text-rose-200 mb-1">Compensating Control (Required)</label>
                  <input
                    type="text"
                    value={compensatingControl}
                    onChange={(e) => setCompensatingControl(e.target.value)}
                    className="w-full rounded-lg border border-rose-300 dark:border-rose-500/40 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-rose-900 dark:text-rose-200 mb-1">Strict Expiry Date</label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full rounded-lg border border-rose-300 dark:border-rose-500/40 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="md:col-span-3">
                  <button
                    type="button"
                    onClick={() => handleRequestSubmit(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white px-4 py-1.5 text-xs font-bold"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Approve Time-Bound Exception (Logged to SysLog)
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Recent Requests Log */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Recent Access Decisions
          </h4>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {state.accessRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">{req.userName}</span>
                  <span className="text-slate-400 mx-1.5">→</span>
                  <span className="font-semibold text-[#007DC1] dark:text-sky-400">{req.bundleName}</span>
                  {req.expiryDate && (
                    <span className="ml-2 text-[10.5px] text-amber-600 dark:text-amber-400">
                      (Expires {req.expiryDate})
                    </span>
                  )}
                </div>
                <StatusPill
                  status={
                    req.decision === 'APPROVED'
                      ? 'green'
                      : req.decision === 'EXCEPTION_APPROVED'
                      ? 'amber'
                      : 'red'
                  }
                  label={req.decision.replace('_', ' ')}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SOX ITGC User Access Review (UAR) Campaign — Printable Evidence */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] shadow-xs overflow-hidden print-break-avoid">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#007DC1] dark:text-sky-400" />
              Q4 <ExplainTerm term="sox itgc">SOX ITGC</ExplainTerm> User Access Review (UAR) Campaign
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Governance Analyzer risk signals highlight terminated contractors, 90+ day dormant access, and standing privilege. ({reviewedCount}/{state.uarItems.length} reviewed)
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-1.5 rounded-lg bg-[#1D222D] dark:bg-slate-700 hover:bg-slate-800 text-white px-3.5 py-2 text-xs font-bold transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Export Audit Evidence (PDF / Print)
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 uppercase text-[10.5px] font-bold">
              <tr>
                <th className="px-4 py-2.5">User &amp; BU</th>
                <th className="px-4 py-2.5">Application &amp; Entitlement</th>
                <th className="px-4 py-2.5">Risk Signals</th>
                <th className="px-4 py-2.5">Decision</th>
                <th className="px-4 py-2.5 text-right no-print">Reviewer Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {state.uarItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900 dark:text-white">{item.userName}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.businessUnit} · {item.userType}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{item.appName}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.entitlement}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {item.riskSignals.map((sig) => (
                        <StatusPill
                          key={sig}
                          status={sig === 'None' ? 'green' : sig.includes('Terminated') ? 'red' : 'amber'}
                          label={sig}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill
                      status={
                        item.decision === 'APPROVED'
                          ? 'green'
                          : item.decision === 'REVOKED'
                          ? 'red'
                          : item.decision === 'ESCALATED'
                          ? 'amber'
                          : 'neutral'
                      }
                      label={item.decision}
                    />
                  </td>
                  <td className="px-4 py-3 text-right no-print">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => reviewUarItem(item.id, 'APPROVED')}
                        className="rounded-md bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 text-[11px] font-bold"
                        title="Approve entitlement"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 inline mr-0.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewUarItem(item.id, 'REVOKED')}
                        className="rounded-md bg-rose-600/15 hover:bg-rose-600/25 text-rose-700 dark:text-rose-300 px-2.5 py-1 text-[11px] font-bold"
                        title="Revoke entitlement"
                      >
                        <XCircle className="w-3.5 h-3.5 inline mr-0.5" />
                        Revoke
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewUarItem(item.id, 'ESCALATED')}
                        className="rounded-md bg-amber-600/15 hover:bg-amber-600/25 text-amber-700 dark:text-amber-300 px-2.5 py-1 text-[11px] font-bold"
                        title="Escalate to Risk"
                      >
                        Escalate
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Print-only attestation footer */}
        <div className="hidden print-only px-5 py-4 border-t border-slate-300 text-xs text-slate-700">
          <div className="font-bold">Meridian Global Bank — SOX ITGC / ISO 27001 Audit Evidence Summary</div>
          <div className="mt-1">Generated: {new Date().toLocaleString()} · Tenant: meridianbank.okta.com · Total Items: {state.uarItems.length} · Reviewed: {reviewedCount}</div>
        </div>
      </div>
    </div>
  );
};
