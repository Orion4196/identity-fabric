import React, { useState, useRef, useEffect } from 'react';
import { BookOpen, ShieldAlert, Briefcase, X } from 'lucide-react';
import { useTenant } from '../../context/TenantStateContext';
import { EXPLAIN_TERM_MAP } from '../../data/glossaryData';

interface ExplainTermProps {
  term: string;
  children?: React.ReactNode;
}

export const ExplainTerm: React.FC<ExplainTermProps> = ({ term, children }) => {
  const { explainMode } = useTenant();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  const entry = EXPLAIN_TERM_MAP[term.toLowerCase()];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  if (!explainMode || !entry) {
    return <>{children ?? term}</>;
  }

  return (
    <span
      ref={containerRef}
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="explain-term-active font-medium text-[#007DC1] dark:text-sky-400 hover:text-[#0066A1] dark:hover:text-sky-300 transition-colors text-left"
      >
        {children ?? term}
      </button>

      {open && (
        <div
          role="tooltip"
          className="absolute z-50 left-0 top-full mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1A202C] shadow-2xl p-3.5 text-left text-xs font-normal text-slate-700 dark:text-slate-200"
        >
          <div className="flex items-start justify-between gap-2 pb-2 mb-2 border-b border-slate-100 dark:border-slate-700/80">
            <div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#007DC1] dark:text-sky-400">
                {entry.category}
              </span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">{entry.term}</h4>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5 leading-relaxed">
            <div className="flex gap-2">
              <BookOpen className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-900 dark:text-white">Definition: </span>
                {entry.definition}
              </div>
            </div>
            <div className="flex gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-900 dark:text-white">Banking Risk: </span>
                {entry.bankingRiskImpact}
              </div>
            </div>
            <div className="flex gap-2 rounded-lg bg-sky-50 dark:bg-sky-500/10 border border-sky-100 dark:border-sky-500/20 p-2">
              <Briefcase className="w-3.5 h-3.5 text-[#007DC1] dark:text-sky-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#007DC1] dark:text-sky-300">Senior Manager Pitch: </span>
                {entry.interviewTalkingPoint}
              </div>
            </div>
          </div>
        </div>
      )}
    </span>
  );
};
