import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  X,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  ArrowRight,
  Film,
  Sparkles,
} from 'lucide-react';
import { MODULE_EXPLAINERS, EXPLAINER_MAP, type ExplainerId } from '../../data/explainersData';
import { useTenant } from '../../context/TenantStateContext';

interface ExplainerModalProps {
  open: boolean;
  initialExplainerId: ExplainerId;
  onClose: () => void;
}

export const ExplainerModal: React.FC<ExplainerModalProps> = ({
  open,
  initialExplainerId,
  onClose,
}) => {
  const { setActiveModule } = useTenant();
  const [selectedId, setSelectedId] = useState<ExplainerId>(initialExplainerId);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [speed, setSpeed] = useState<1 | 1.5>(1);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  const timerRef = useRef<number | null>(null);
  const explainer = EXPLAINER_MAP[selectedId] || MODULE_EXPLAINERS[0];
  const scene = explainer.scenes[Math.min(sceneIdx, explainer.scenes.length - 1)];

  // Reset when modal opens with a new target module
  useEffect(() => {
    if (open) {
      setSelectedId(initialExplainerId);
      setSceneIdx(0);
      setElapsedSec(0);
      setPlaying(true);
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [open, initialExplainerId]);

  // Speak narration when voiceover is enabled
  useEffect(() => {
    if (!open || !voiceEnabled || !playing) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(scene.narration);
      utterance.rate = speed;
      window.speechSynthesis.speak(utterance);
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [open, voiceEnabled, playing, selectedId, sceneIdx, speed, scene.narration]);

  // Smooth playback timer
  useEffect(() => {
    if (!open || !playing) return;
    const tickMs = 100;
    timerRef.current = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + (tickMs / 1000) * speed;
        if (next >= scene.durationSec) {
          if (sceneIdx < explainer.scenes.length - 1) {
            setSceneIdx((idx) => idx + 1);
            return 0;
          }
          setPlaying(false);
          return scene.durationSec;
        }
        return next;
      });
    }, tickMs);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [open, playing, speed, scene.durationSec, sceneIdx, explainer.scenes.length]);

  const handleSelectExplainer = useCallback((id: ExplainerId) => {
    setSelectedId(id);
    setSceneIdx(0);
    setElapsedSec(0);
    setPlaying(true);
  }, []);

  const handleJumpToModule = () => {
    if (explainer.moduleId) {
      setActiveModule(explainer.moduleId);
    }
    onClose();
  };

  if (!open) return null;

  const progressPct = Math.min(100, (elapsedSec / Math.max(1, scene.durationSec)) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm no-print">
      <div className="relative w-full max-w-6xl max-h-[92vh] flex flex-col rounded-2xl border border-slate-700 bg-[#131822] text-slate-100 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-800 bg-[#0F141C]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#007DC1] shrink-0">
              <Film className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-sky-400">
                Help &amp; Interactive Explainer Studio
              </div>
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                {explainer.title}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {explainer.moduleId && (
              <button
                type="button"
                onClick={handleJumpToModule}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#007DC1] hover:bg-[#0066A1] text-white px-3 py-1.5 text-xs font-bold transition-colors"
              >
                Open This Module
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close explainer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body: Sidebar Chapters + Video Stage */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
          {/* Explainer Playlist Sidebar */}
          <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#10151E] overflow-x-auto lg:overflow-y-auto flex lg:flex-col p-2.5 gap-1.5">
            {MODULE_EXPLAINERS.map((item) => {
              const active = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectExplainer(item.id)}
                  className={`shrink-0 lg:w-full text-left rounded-lg px-3 py-2.5 transition-all border ${
                    active
                      ? 'bg-[#007DC1]/20 border-[#007DC1] text-white'
                      : 'border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold truncate">{item.shortTitle}</span>
                    <span className="text-[10px] font-mono text-slate-400">{item.durationLabel}</span>
                  </div>
                  <div className={`text-[10.5px] mt-0.5 truncate ${active ? 'text-sky-300' : 'text-slate-500'}`}>
                    {item.audienceTag}
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Animated Video-Style Stage */}
          <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
            {/* Stage Screen */}
            <div className="flex-1 p-5 sm:p-7 bg-gradient-to-br from-[#161D2A] via-[#121824] to-[#0B2239] relative flex flex-col justify-between gap-5">
              {/* Top Slide Meta */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 border border-sky-400/30 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider text-sky-300">
                  <Sparkles className="w-3 h-3" />
                  {scene.badge}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  Scene {sceneIdx + 1} of {explainer.scenes.length}
                </span>
              </div>

              {/* Headline & Plain-English Narration Script */}
              <div className="space-y-3">
                <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug">
                  {scene.headline}
                </h3>
                <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed max-w-3xl">
                  “{scene.narration}”
                </p>
              </div>

              {/* Animated Visual Flow Diagram */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
                {scene.flowDiagram.map((node, i) => (
                  <div
                    key={node.label}
                    className={`relative rounded-xl border p-4 flex flex-col justify-center transition-all ${
                      node.highlight
                        ? 'border-sky-400 bg-[#007DC1]/25 shadow-lg shadow-sky-900/30 scale-[1.02]'
                        : 'border-slate-700 bg-slate-900/70'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300 mb-1">
                      Step {i + 1}
                    </div>
                    <div className="text-sm font-bold text-white">{node.label}</div>
                    <div className="text-xs text-slate-300 mt-0.5">{node.sub}</div>
                  </div>
                ))}
              </div>

              {/* Key Takeaways + Action Tip */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2 rounded-xl border border-slate-700/80 bg-slate-950/60 p-4 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Key Things to Notice
                  </div>
                  <ul className="space-y-1.5">
                    {scene.keyPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-xs text-slate-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-col justify-center">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                    Try This Next
                  </div>
                  <p className="text-xs text-amber-100 leading-relaxed">{scene.actionTip}</p>
                </div>
              </div>
            </div>

            {/* Video Player Controls Bar */}
            <div className="px-5 py-3.5 border-t border-slate-800 bg-[#0D1118] space-y-2.5">
              {/* Scene Timeline Segments */}
              <div className="flex gap-1.5">
                {explainer.scenes.map((s, idx) => {
                  const pct =
                    idx < sceneIdx ? 100 : idx === sceneIdx ? progressPct : 0;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setSceneIdx(idx);
                        setElapsedSec(0);
                      }}
                      className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden hover:bg-slate-700 transition-colors"
                      title={`Jump to Scene ${idx + 1}: ${s.title}`}
                    >
                      <div
                        className="h-full bg-[#007DC1] transition-all duration-100"
                        style={{ width: `${pct}%` }}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSceneIdx(0);
                      setElapsedSec(0);
                      setPlaying(true);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                    title="Restart explainer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={sceneIdx === 0}
                    onClick={() => {
                      setSceneIdx((i) => Math.max(0, i - 1));
                      setElapsedSec(0);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30"
                    title="Previous scene"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#007DC1] hover:bg-[#0066A1] text-white px-4 py-1.5 text-xs font-bold transition-colors"
                  >
                    {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {playing ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    disabled={sceneIdx >= explainer.scenes.length - 1}
                    onClick={() => {
                      setSceneIdx((i) => Math.min(explainer.scenes.length - 1, i + 1));
                      setElapsedSec(0);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30"
                    title="Next scene"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSpeed((s) => (s === 1 ? 1.5 : 1))}
                    className="rounded-md border border-slate-700 px-2.5 py-1 text-[11px] font-mono font-bold text-slate-300 hover:text-white hover:border-slate-500"
                    title="Playback speed"
                  >
                    {speed}x
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceEnabled((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      voiceEnabled
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : 'border-slate-700 text-slate-300 hover:text-white hover:border-slate-500'
                    }`}
                    title="Toggle browser voiceover narration"
                  >
                    {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    Voiceover {voiceEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
