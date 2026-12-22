import React, { useState, useMemo } from 'react';
import {
  TerminalSquare,
  FlaskConical,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Search,
  ArrowRight,
  XCircle,
} from 'lucide-react';
import { useTenant } from '../../context/TenantStateContext';
import { MASTERY_LABS, QUIZ_QUESTIONS } from '../../data/labsData';
import { GLOSSARY_ENTRIES } from '../../data/glossaryData';
import { StatusPill } from '../../components/common/StatusPill';
import { JsonViewer } from '../../components/common/JsonViewer';

type TabId = 'syslog' | 'labs' | 'glossary' | 'quiz';

export const SysLogLabsModule: React.FC = () => {
  const { state, setActiveModule, answerQuiz, xp, maxXp, masteryRank } = useTenant();
  const [tab, setTab] = useState<TabId>('labs');
  const [eventFilter, setEventFilter] = useState('ALL');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [glossaryQuery, setGlossaryQuery] = useState('');

  const filterChips = [
    'ALL',
    'policy.config_drift',
    'user.lifecycle',
    'policy.evaluate_sign_on',
    'governance.',
    'security.',
    'opa.jit_access',
  ];

  const filteredLogs = useMemo(() => {
    if (eventFilter === 'ALL') return state.sysLogs;
    return state.sysLogs.filter((l) => l.eventType.includes(eventFilter));
  }, [state.sysLogs, eventFilter]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
    );
  }, [glossaryQuery]);

  const quizCorrect = useMemo(
    () =>
      QUIZ_QUESTIONS.filter((q) => state.quizAnswers[q.id] === q.correctIndex).length,
    [state.quizAnswers]
  );
  const quizAnswered = Object.keys(state.quizAnswers).length;

  return (
    <div className="space-y-5">
      {/* Tab Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-2.5 shadow-xs">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['labs', `8 Mastery Labs (${state.completedLabs.length}/8)`, FlaskConical],
              ['syslog', `Live SysLog (${state.sysLogs.length})`, TerminalSquare],
              ['glossary', `A–Z Glossary (${GLOSSARY_ENTRIES.length})`, BookOpen],
              ['quiz', `Architect Quiz (${quizCorrect}/${QUIZ_QUESTIONS.length})`, GraduationCap],
            ] as [TabId, string, React.FC<{ className?: string }>][]
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                tab === id
                  ? 'bg-[#007DC1] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
        <div className="px-3 text-xs font-bold text-slate-700 dark:text-slate-200">
          Rank: <span className="text-[#007DC1] dark:text-sky-400">{masteryRank}</span> · {xp}/{maxXp} XP
        </div>
      </div>

      {/* TAB 1: 8 Hands-On Mastery Labs */}
      {tab === 'labs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MASTERY_LABS.map((lab) => {
            const done = state.completedLabs.includes(lab.id);
            return (
              <div
                key={lab.id}
                className={`rounded-xl border p-4 shadow-xs flex flex-col justify-between gap-3 ${
                  done
                    ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-500/5'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
                        LAB {lab.number}
                      </span>
                      <StatusPill
                        status={done ? 'green' : lab.difficulty === 'Principal' ? 'red' : lab.difficulty === 'Advanced' ? 'amber' : 'info'}
                        label={done ? 'COMPLETED' : lab.difficulty}
                      />
                    </div>
                    <span className="text-xs font-extrabold text-[#007DC1] dark:text-sky-400">
                      +{lab.xp} XP
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{lab.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{lab.scenario}</p>
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-2.5 text-[11px] text-slate-700 dark:text-slate-300">
                    <span className="font-bold">Objective: </span>
                    {lab.objective}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate" title={lab.hint}>
                    Hint: {lab.hint}
                  </span>
                  {done ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Validated
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveModule(lab.moduleId)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#007DC1] hover:bg-[#0066A1] text-white px-3 py-1.5 text-[11px] font-bold shrink-0"
                    >
                      Launch Module
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: Live System Log (SysLog) Inspector */}
      {tab === 'syslog' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] shadow-xs overflow-hidden">
          <div className="flex flex-wrap items-center gap-1.5 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
            {filterChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setEventFilter(chip)}
                className={`px-2.5 py-1 rounded-full font-mono text-[10.5px] font-semibold transition-colors ${
                  eventFilter === chip
                    ? 'bg-[#007DC1] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredLogs.map((log) => {
              const expanded = expandedLogId === log.id;
              return (
                <div key={log.id} className="px-4 py-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <button
                    type="button"
                    onClick={() => setExpandedLogId(expanded ? null : log.id)}
                    className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill
                          status={log.severity === 'ERROR' ? 'red' : log.severity === 'WARN' ? 'amber' : 'green'}
                          label={log.outcome}
                        />
                        <span className="font-mono text-[11px] font-bold text-[#007DC1] dark:text-sky-400">
                          {log.eventType}
                        </span>
                        <span className="text-[10.5px] text-slate-400 font-mono">
                          {new Date(log.published).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {log.displayMessage}
                      </div>
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                        Actor: {log.actor} · Target: {log.target} · IP: {log.clientIp}
                      </div>
                    </div>
                    <div className="text-slate-400 shrink-0">
                      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>
                  {expanded && (
                    <div className="mt-3">
                      <JsonViewer title={`SysLog JSON Payload (${log.id})`} data={log} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Searchable A-Z Glossary */}
      {tab === 'glossary' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder="Search Okta & banking IAM terms..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#171C26] text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#007DC1]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredGlossary.map((g) => (
              <div
                key={g.key}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-4 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{g.term}</h3>
                  <StatusPill status="info" label={g.category} />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{g.definition}</p>
                <div className="text-[11px] text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-lg p-2">
                  <strong>Banking Risk:</strong> {g.bankingRiskImpact}
                </div>
                <div className="text-[11px] text-[#007DC1] dark:text-sky-300 bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/20 rounded-lg p-2">
                  <strong>Senior Manager Talking Point:</strong> {g.interviewTalkingPoint}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: 15-Question Senior Manager & Architect Assessment */}
      {tab === 'quiz' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Senior Manager &amp; Principal IAM Architect Assessment
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                15 scenario-based questions covering Root Cause Analysis, SOX Audit Response, Executive KRIs, and Zero-Trust Architecture.
              </p>
            </div>
            <StatusPill
              status={quizCorrect >= 12 ? 'green' : quizAnswered > 0 ? 'amber' : 'info'}
              label={`Score: ${quizCorrect} / ${QUIZ_QUESTIONS.length} (${quizAnswered} answered)`}
              size="md"
            />
          </div>

          <div className="space-y-3.5">
            {QUIZ_QUESTIONS.map((q, idx) => {
              const selected = state.quizAnswers[q.id];
              const answered = selected !== undefined;
              const isCorrect = selected === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171C26] p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-slate-500">QUESTION {idx + 1}</span>
                    <StatusPill status="info" label={q.category} />
                  </div>
                  <p className="text-xs italic text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 rounded-lg p-2.5 border border-slate-200 dark:border-slate-800">
                    Scenario: {q.scenario}
                  </p>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{q.question}</h4>

                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const picked = selected === optIdx;
                      const correctOpt = optIdx === q.correctIndex;
                      let cls = 'border-slate-200 dark:border-slate-700 hover:border-[#007DC1]';
                      if (answered && correctOpt) {
                        cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200';
                      } else if (answered && picked && !correctOpt) {
                        cls = 'border-rose-500 bg-rose-50 dark:bg-rose-500/15 text-rose-900 dark:text-rose-200';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => answerQuiz(q.id, optIdx)}
                          className={`w-full text-left rounded-lg border px-3 py-2 text-xs font-medium transition-colors flex items-center justify-between gap-2 ${cls}`}
                        >
                          <span>{opt}</span>
                          {answered && correctOpt && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                          {answered && picked && !correctOpt && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <div
                      className={`rounded-lg p-2.5 text-xs ${
                        isCorrect
                          ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-500/30'
                          : 'bg-amber-50 dark:bg-amber-500/10 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-500/30'
                      }`}
                    >
                      <strong>Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
