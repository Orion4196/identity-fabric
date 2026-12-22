import React from 'react';
import type { KRIStatus } from '../../types/iam';

interface StatusPillProps {
  status: KRIStatus | 'neutral' | 'info';
  label: string;
  size?: 'sm' | 'md';
}

const STYLES: Record<StatusPillProps['status'], string> = {
  green: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  amber: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  red: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  info: 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:border-slate-600/40',
};

const DOTS: Record<StatusPillProps['status'], string> = {
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-rose-500',
  info: 'bg-sky-500',
  neutral: 'bg-slate-400',
};

export const StatusPill: React.FC<StatusPillProps> = ({ status, label, size = 'sm' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${
      size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
    } ${STYLES[status]}`}
  >
    <span className={`h-1.5 w-1.5 rounded-full ${DOTS[status]}`} />
    {label}
  </span>
);
