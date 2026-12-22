import React, { useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Play,
  Code2,
} from 'lucide-react';
import {
  SAML_SP_INITIATED_STEPS,
  SAML_IDP_INITIATED_STEPS,
  OIDC_PKCE_STEPS,
} from '../../data/protocolTemplates';
import { useTenant } from '../../context/TenantStateContext';
import { JsonViewer } from '../../components/common/JsonViewer';
import { StatusPill } from '../../components/common/StatusPill';
import { ExplainTerm } from '../../components/common/ExplainTerm';

type FlowType = 'SAML_SP' | 'SAML_IDP' | 'OIDC_PKCE';

export const SsoZeroTrustModule: React.FC = () => {
  const { recordZeroTrustEval } = useTenant();

  const [flow, setFlow] = useState<FlowType>('SAML_SP');
  const steps =
    flow === 'SAML_SP'
      ? SAML_SP_INITIATED_STEPS
      : flow === 'SAML_IDP'
      ? SAML_IDP_INITIATED_STEPS
      : OIDC_PKCE_STEPS;
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const currentStep = steps[Math.min(activeStepIdx, steps.length - 1)];

  // Zero-Trust Policy Sandbox state
  const [userRole, setUserRole] = useState('Treasury VP / Wire Approver');
  const [targetApp, setTargetApp] = useState('Wire/Payment Portal (SOX)');
  const [networkZone, setNetworkZone] = useState('Corporate Managed Network');
  const [posture, setPosture] = useState('Managed + Disk Encrypted + FastPass');
  const [riskLevel, setRiskLevel] = useState('Low');
  const [evalResult, setEvalResult] = useState<{
    outcome: 'ALLOW' | 'CHALLENGE' | 'DENY';
    ruleMatched: string;
    reasoning: string;
  } | null>(null);

  const handleEvaluate = () => {
    const isSoxApp = targetApp.includes('SOX');
    const isUnmanaged = posture.includes('BYOD');
    const isBadNetwork = networkZone.includes('Impossible') || networkZone.includes('Proxy');
    const isHighRisk = riskLevel === 'High';

    let outcome: 'ALLOW' | 'CHALLENGE' | 'DENY' = 'ALLOW';
    let ruleMatched = 'Rule 1 — Passwordless FastPass (Low Risk)';
    let reasoning = 'Trusted managed device with disk encryption inside corporate zone satisfies baseline.';

    if (isBadNetwork || (isSoxApp && isUnmanaged && isHighRisk)) {
      outcome = 'DENY';
      ruleMatched = 'Rule 0 — Zero-Trust Block (Critical Anomaly / Unmanaged SOX)';
      reasoning = isBadNetwork
        ? `Blocked due to ${networkZone}. Zero-Trust policy denies high-risk network origins regardless of password validity.`
        : 'Blocked access to SOX-scoped Wire Portal from an unmanaged BYOD device under High risk.';
    } else if (isSoxApp && (isUnmanaged || isHighRisk || riskLevel === 'Medium')) {
      outcome = 'CHALLENGE';
      ruleMatched = 'Rule 2 — Step-Up Phishing-Resistant FIDO2 Hardware Key';
      reasoning = 'SOX-scoped application with elevated risk or non-standard posture mandates hardware-bound WebAuthn FIDO2 assertion + 15-min session cap.';
    } else if (isHighRisk || isUnmanaged) {
      outcome = 'CHALLENGE';
      ruleMatched = 'Rule 3 — Adaptive MFA Step-Up';
      reasoning = 'Non-SOX app accessed from unmanaged device or elevated risk requires fresh MFA challenge.';
    }

    setEvalResult({ outcome, ruleMatched, reasoning });
    recordZeroTrustEval({ userRole, targetApp, networkZone, posture, riskLevel, outcome, ruleMatched });
  };

  return (
    <div className="space-y-5">
      {/* Protocol Deep-Dive Visualizer */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[#007DC1] dark:text-sky-400" />
              Federation Protocol Visualizer:{' '}
              <ExplainTerm term="saml assertion">SAML 2.0</ExplainTerm> vs.{' '}
              <ExplainTerm term="oidc id token">OIDC + PKCE</ExplainTerm>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Click any step below to inspect real XML Assertions, AuthnRequests, and decoded JWT Claims.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['SAML_SP', 'SAML 2.0 (SP-Initiated)'],
                ['SAML_IDP', 'SAML 2.0 (IdP-Initiated)'],
                ['OIDC_PKCE', 'OIDC Auth Code + PKCE'],
              ] as [FlowType, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setFlow(key);
                  setActiveStepIdx(0);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  flow === key
                    ? 'bg-[#007DC1] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Horizontal Step Flow */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 mb-4">
          {steps.map((step, idx) => {
            const active = idx === activeStepIdx;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStepIdx(idx)}
                className={`text-left rounded-xl border p-3 transition-all relative ${
                  active
                    ? 'border-[#007DC1] bg-sky-50 dark:bg-sky-500/10 shadow-sm ring-1 ring-[#007DC1]'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold ${
                      active ? 'bg-[#007DC1] text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {step.stepNumber}
                  </span>
                  {idx < steps.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 hidden lg:block" />
                  )}
                </div>
                <div className="mt-2 text-xs font-bold text-slate-900 dark:text-white leading-snug">
                  {step.label}
                </div>
                <div className="mt-1 text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                  {step.actorFrom} → {step.actorTo}
                </div>
              </button>
            );
          })}
        </div>

        {/* Step Detail + Artifact */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <StatusPill status="info" label={`Step ${currentStep.stepNumber} of ${steps.length}`} />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {currentStep.label}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {currentStep.description}
              </p>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                <span className="font-semibold text-slate-700 dark:text-slate-200">From:</span> {currentStep.actorFrom}
                <br />
                <span className="font-semibold text-slate-700 dark:text-slate-200">To:</span> {currentStep.actorTo}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={activeStepIdx === 0}
                onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
                className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={activeStepIdx === steps.length - 1}
                onClick={() => setActiveStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                className="flex-1 rounded-lg bg-[#007DC1] hover:bg-[#0066A1] text-white px-3 py-1.5 text-xs font-bold disabled:opacity-40"
              >
                Next Step
              </button>
            </div>
          </div>

          <div className="lg:col-span-3">
            <JsonViewer
              title={currentStep.artifactTitle}
              data={currentStep.artifactContent}
              maxHeight="max-h-80"
            />
          </div>
        </div>
      </div>

      {/* Zero-Trust Authentication & Device Assurance Sandbox */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-5 shadow-xs">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Zero-Trust Authentication &amp;{' '}
            <ExplainTerm term="device assurance">Device Assurance</ExplainTerm> Sandbox
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Simulate Okta Authentication Policy rule evaluation based on role, app sensitivity, network zone, endpoint posture, and risk signals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">User Role</label>
            <select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
            >
              <option>Treasury VP / Wire Approver</option>
              <option>Core Engineering Developer</option>
              <option>External Contractor</option>
              <option>Privileged Tier-0 Admin</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Target App</label>
            <select
              value={targetApp}
              onChange={(e) => setTargetApp(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
            >
              <option>Wire/Payment Portal (SOX)</option>
              <option>Core Banking Ledger (SOX)</option>
              <option>SAP Finance (SOX)</option>
              <option>Internal Corporate Intranet</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Network Zone</label>
            <select
              value={networkZone}
              onChange={(e) => setNetworkZone(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
            >
              <option>Corporate Managed Network</option>
              <option>Remote Home Broadband</option>
              <option>Impossible Travel (NY → Tokyo)</option>
              <option>Anonymous Proxy / Tor Exit</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Endpoint Posture</label>
            <select
              value={posture}
              onChange={(e) => setPosture(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
            >
              <option>Managed + Disk Encrypted + FastPass</option>
              <option>Unmanaged BYOD Laptop</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Risk Level</label>
            <select
              value={riskLevel}
              onChange={(e) => setRiskLevel(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleEvaluate}
          className="inline-flex items-center gap-2 rounded-lg bg-[#007DC1] hover:bg-[#0066A1] text-white px-4 py-2 text-xs font-bold shadow-xs transition-colors"
        >
          <Play className="w-3.5 h-3.5" />
          Evaluate Policy
        </button>

        {evalResult && (
          <div
            className={`mt-4 rounded-xl border p-4 flex items-start gap-3 ${
              evalResult.outcome === 'ALLOW'
                ? 'border-emerald-200 bg-emerald-50 dark:bg-emerald-500/10 dark:border-emerald-500/30'
                : evalResult.outcome === 'CHALLENGE'
                ? 'border-amber-200 bg-amber-50 dark:bg-amber-500/10 dark:border-amber-500/30'
                : 'border-rose-200 bg-rose-50 dark:bg-rose-500/10 dark:border-rose-500/30'
            }`}
          >
            {evalResult.outcome === 'ALLOW' && <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />}
            {evalResult.outcome === 'CHALLENGE' && <ShieldAlert className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />}
            {evalResult.outcome === 'DENY' && <ShieldX className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Outcome: {evalResult.outcome}
                </span>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  ({evalResult.ruleMatched})
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200">{evalResult.reasoning}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
