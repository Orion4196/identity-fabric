import React, { useState } from 'react';
import {
  PlayCircle,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Activity,
  CheckCircle2,
} from 'lucide-react';
import { useTenant } from '../../context/TenantStateContext';
import { EXPLAINER_MAP, type ExplainerId } from '../../data/explainersData';

interface ModuleGuideBannerProps {
  onOpenExplainer: (id: ExplainerId) => void;
}

export const ModuleGuideBanner: React.FC<ModuleGuideBannerProps> = ({ onOpenExplainer }) => {
  const { activeModule, state } = useTenant();
  const [expanded, setExpanded] = useState(true);

  const guide = EXPLAINER_MAP[activeModule];
  const latestLog = state.sysLogs[0];

  if (!guide) return null;

  return (
    <div className="no-print mb-5 rounded-xl border border-sky-200 dark:border-sky-500/30 bg-sky-50/70 dark:bg-[#132033] overflow-hidden shadow-xs">
      {/* Top Bar: What's Happening + Watch Explainer */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-sky-100 dark:border-sky-500/20">
        <div className="flex items-center gap-2 min-w-0">
          <Lightbulb className="w-4 h-4 text-[#007DC1] dark:text-sky-400 shrink-0" />
          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
            What’s Happening Here — {guide.shortTitle}
          </span>
          <span className="hidden sm:inline-block rounded-full bg-white/80 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 px-2 py-0.5 text-[10px] font-semibold text-[#007DC1] dark:text-sky-300">
            Guided Walkthrough
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenExplainer('intro')}
            className="hidden md:inline-flex items-center gap-1 rounded-lg border border-sky-300 dark:border-sky-500/40 bg-white dark:bg-slate-900/60 hover:bg-sky-50 dark:hover:bg-slate-800 text-[#007DC1] dark:text-sky-300 px-2.5 py-1 text-[11px] font-bold transition-colors"
          >
            Start-Here Tour
          </button>
          <button
            type="button"
            onClick={() => onOpenExplainer(activeModule)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#007DC1] hover:bg-[#0066A1] text-white px-3 py-1 text-[11px] font-bold shadow-xs transition-colors"
          >
            <PlayCircle className="w-3.5 h-3.5" />
            Watch Explainer ({guide.durationLabel})
          </button>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="p-1 rounded-md text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            title={expanded ? 'Collapse guide' : 'Expand guide'}
            aria-label="Toggle module guide"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Body: Plain-English Summary + Checklist + Live Narrator */}
      {expanded && (
        <div className="px-4 py-3 space-y-3">
          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            {guide.summary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
            {guide.quickSteps.map((step, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-lg bg-white/80 dark:bg-slate-900/50 border border-sky-100 dark:border-slate-700/70 px-2.5 py-1.5 text-[11px] text-slate-700 dark:text-slate-200"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#007DC1] dark:text-sky-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 dark:text-white">Step {idx + 1}:</strong> {step}
                </span>
              </div>
            ))}
          </div>

          {/* Live "Last Action Under the Hood" Narrator */}
          {latestLog && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-900 text-slate-100 px-3 py-2 text-[11px]">
              <span className="inline-flex items-center gap-1 font-bold text-emerald-400 shrink-0">
                <Activity className="w-3.5 h-3.5" />
                Live Narrator:
              </span>
              <span className="text-slate-200 flex-1 min-w-[200px]">
                {latestLog.displayMessage}
              </span>
              <span className="font-mono text-[10px] text-sky-300 bg-sky-500/15 px-1.5 py-0.5 rounded">
                {latestLog.eventType}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
