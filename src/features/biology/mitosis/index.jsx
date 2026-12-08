import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  BookMarked,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  XCircle,
  Split,
} from 'lucide-react';
import Scene3D from './Scene3D';
import {
  MITOSIS_STAGES,
  getMitosisStageFromTimeline,
  checkMitosisOrder,
} from './model';
import { mitosisConfig } from '../../../learning/configs/biologyConfigs';
import LabNotebookModal from '../../../learning/LabNotebook/LabNotebookModal';
import CompletionReportModal from '../../../learning/CompletionReport/CompletionReportModal';
import ResetConfirmationModal from '../../../learning/ResetConfirmationModal';
import TermExplanationModal from '../../../learning/TermExplanation/TermExplanationModal';
import LessonBeatsPlayer from '../../../learning/LessonBeats/LessonBeatsPlayer';
import CauseEffectBanner from '../../../learning/CauseEffectBanner';
import PredictFirstPrompt from '../../../learning/PredictFirst/PredictFirstPrompt';
import LiveReadoutRegion from '../../../learning/LiveReadoutRegion';
import { useQuality } from '../../../core3d/hooks/useQuality';

const MITOSIS_BEATS = [
  { at: 0, duration: 850, action: 'prophase', caption: 'Prophase: DNA condenses into sister chromatids and nuclear membrane dissolves.' },
  { at: 850, duration: 850, action: 'metaphase', caption: 'Metaphase: Spindle fibers align every chromosome along the cell equator.' },
  { at: 1700, duration: 850, action: 'anaphase', caption: 'Anaphase & Telophase: Sister chromatids pull apart and pinch into 2 identical cells!' },
];

const SHUFFLED_STAGE_BUTTONS = [
  MITOSIS_STAGES[2],
  MITOSIS_STAGES[0],
  MITOSIS_STAGES[3],
  MITOSIS_STAGES[1],
];

export default function MitosisExperiment3D() {
  const { canRender3D } = useQuality();

  const [timeline, setTimeline] = useState(38);
  const [isPlaying, setIsPlaying] = useState(false);
  const [orderSequence, setOrderSequence] = useState([]);
  const [orderResult, setOrderResult] = useState(null);

  const [activePreset, setActivePreset] = useState('overview');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [caption, setCaption] = useState('');
  const captionTimerRef = useRef(null);

  const [activeTermKey, setActiveTermKey] = useState(null);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [notebookRecords, setNotebookRecords] = useState([
    {
      id: 1,
      time: 'Initial',
      title: 'Cell Cycle Timeline Loaded',
      detail: 'Diploid parent cell (2n) ready for PMAT division scrub.',
      resultValue: 'Metaphase (38%)',
    },
  ]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const map = { 1: 'overview', 2: 'equator', 3: 'top' };
      if (map[e.key]) {
        setActivePreset(map[e.key]);
        setPresetTrigger((n) => n + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const id = setInterval(() => {
      setTimeline((prev) => (prev >= 100 ? 0 : prev + 1.2));
    }, 60);
    return () => clearInterval(id);
  }, [isPlaying]);

  const showCaption = useCallback((text) => {
    setCaption(text);
    if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
    captionTimerRef.current = setTimeout(() => setCaption(''), 2500);
  }, []);

  const addNotebookEntry = useCallback((title, detail, resultValue) => {
    setNotebookRecords((prev) => [
      {
        id: Date.now(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        title,
        detail,
        resultValue,
      },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const { stage } = getMitosisStageFromTimeline(timeline);

  const handleStageSelect = (s) => {
    setIsPlaying(false);
    setTimeline(s.midpoint);
    showCaption(`${s.name}: ${s.summary}`);
    addNotebookEntry(`Inspected ${s.name}`, s.summary, `${s.midpoint}%`);
  };

  const handleToggleOrderStage = (stageId) => {
    setOrderResult(null);
    setOrderSequence((prev) => {
      if (prev.includes(stageId)) {
        return prev.filter((id) => id !== stageId);
      }
      if (prev.length >= 4) return prev;
      return [...prev, stageId];
    });
  };

  const handleCheckOrder = () => {
    const res = checkMitosisOrder(orderSequence);
    setOrderResult(res);
    if (res.correct) {
      addNotebookEntry('PMAT Order Challenge Solved', 'Correctly sequenced Prophase → Metaphase → Anaphase → Telophase.', '4 / 4');
    }
    showCaption(res.message);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setTimeline(12);
    setOrderSequence([]);
    setOrderResult(null);
    setActivePreset('overview');
    setPresetTrigger((n) => n + 1);
    setIsResetConfirmOpen(false);
    showCaption('Reset cell cycle back to Prophase');
  };

  const quizScore = orderResult?.correct ? { correct: 4, total: 4 } : { correct: orderSequence.length, total: 4 };
  const reportData = mitosisConfig.reportBuilder({
    quizScore,
    measurementsCount: notebookRecords.length,
  });

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="aurora-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent-biology)' }}>
            Biology • Cell Cycle Choreography
          </span>
          <h2 className="text-lg font-display font-bold" style={{ color: 'var(--aurora-text)' }}>
            Mitosis Stages 3D (PMAT)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['prophase', 'metaphase', 'anaphase', 'telophase'].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setActiveTermKey(k)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text-muted)',
              }}
            >
              <BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--accent-biology)' }} />
              <span>{mitosisConfig.terms[k]?.name}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => setIsNotebookOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text)',
            }}
          >
            <BookMarked className="w-3.5 h-3.5" style={{ color: 'var(--accent-biology)' }} />
            <span>Notebook ({notebookRecords.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCompletionOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-950 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-biology)' }}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>

          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer"
            style={{
              backgroundColor: 'var(--aurora-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text-muted)',
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Intro Beats */}
      <LessonBeatsPlayer
        experimentId="mitosis-stages"
        beats={MITOSIS_BEATS}
        accent="var(--accent-biology)"
        onBeatCaption={showCaption}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: 3D Cell Division Viewport (or 2D Fallback SVG diagram) */}
        <div className="lg:col-span-8 aurora-card rounded-2xl overflow-hidden flex flex-col">
          <div
            className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2"
            style={{ borderColor: 'var(--aurora-border)' }}
          >
            <div className="flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" style={{ color: 'var(--aurora-text-muted)' }} />
              {['overview', 'equator', 'top'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setActivePreset(p);
                    setPresetTrigger((n) => n + 1);
                  }}
                  className="px-2 py-0.5 rounded text-[11px] capitalize font-medium border cursor-pointer"
                  style={{
                    backgroundColor: activePreset === p ? 'var(--accent-biology)' : 'var(--aurora-pill-bg)',
                    borderColor: activePreset === p ? 'var(--accent-biology)' : 'var(--aurora-border)',
                    color: activePreset === p ? '#0F172A' : 'var(--aurora-text-muted)',
                  }}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold" style={{ color: stage.color }}>
                {stage.name}
              </span>
              <span className="text-[11px] font-mono" style={{ color: 'var(--aurora-text-muted)' }}>
                {Math.round(timeline)}%
              </span>
            </div>
          </div>

          <div className="relative h-[390px] w-full">
            {canRender3D ? (
              <Scene3D
                timeline={timeline}
                activePreset={activePreset}
                presetTrigger={presetTrigger}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-4">
                <div className="w-20 h-20 rounded-full border-4 flex items-center justify-center" style={{ borderColor: stage.color }}>
                  <Split className="w-9 h-9" style={{ color: stage.color }} />
                </div>
                <div>
                  <h3 className="text-lg font-bold" style={{ color: 'var(--aurora-text)' }}>
                    2D Stage View: {stage.name} ({Math.round(timeline)}%)
                  </h3>
                  <p className="text-xs max-w-md mt-1" style={{ color: 'var(--aurora-text-muted)' }}>
                    {stage.summary}
                  </p>
                </div>
              </div>
            )}

            {caption && (
              <div className="absolute top-3 left-3 z-20 pointer-events-none">
                <CauseEffectBanner caption={caption} />
              </div>
            )}
          </div>

          {/* Scrubbable Timeline Bar */}
          <div className="p-4 border-t space-y-3" style={{ borderColor: 'var(--aurora-border)' }}>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-950 flex items-center gap-1.5 cursor-pointer shrink-0"
                style={{ backgroundColor: 'var(--accent-biology)' }}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Play PMAT'}</span>
              </button>

              <input
                type="range"
                min={0}
                max={100}
                step={0.5}
                value={timeline}
                onChange={(e) => {
                  setIsPlaying(false);
                  setTimeline(Number(e.target.value));
                }}
                className="w-full accent-rose-400 cursor-pointer"
                aria-label="Mitosis timeline scrubber"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MITOSIS_STAGES.map((s) => {
                const active = s.id === stage.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleStageSelect(s)}
                    className="p-2 rounded-xl border text-left transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--aurora-surface-hover)' : 'var(--aurora-pill-bg)',
                      borderColor: active ? s.color : 'var(--aurora-border)',
                    }}
                  >
                    <div className="text-xs font-bold" style={{ color: active ? s.color : 'var(--aurora-text)' }}>
                      {s.name}
                    </div>
                    <div className="text-[10px]" style={{ color: 'var(--aurora-text-muted)' }}>
                      {s.range[0]}–{s.range[1]}% • {s.badge}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Order-the-Stages Challenge + Predict First */}
        <div className="lg:col-span-4 space-y-4">
          <div className="aurora-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-biology)' }}>
                Order-the-Stages Challenge
              </h3>
              <button
                type="button"
                onClick={() => {
                  setOrderSequence([]);
                  setOrderResult(null);
                }}
                className="text-[11px] underline cursor-pointer"
                style={{ color: 'var(--aurora-text-muted)' }}
              >
                Clear
              </button>
            </div>

            <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
              Click the stages below in correct chronological division order (1st → 4th):
            </p>

            <div className="grid grid-cols-2 gap-2">
              {SHUFFLED_STAGE_BUTTONS.map((s) => {
                const rankIdx = orderSequence.indexOf(s.id);
                const selected = rankIdx !== -1;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleToggleOrderStage(s.id)}
                    className="p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between"
                    style={{
                      backgroundColor: selected ? 'var(--aurora-surface-hover)' : 'var(--aurora-pill-bg)',
                      borderColor: selected ? 'var(--accent-biology)' : 'var(--aurora-border)',
                      color: 'var(--aurora-text)',
                    }}
                  >
                    <span className="font-semibold">{s.name.split(' ')[0]}</span>
                    <span
                      className="w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center"
                      style={{
                        backgroundColor: selected ? 'var(--accent-biology)' : 'var(--aurora-bg)',
                        color: selected ? '#0F172A' : 'var(--aurora-text-muted)',
                      }}
                    >
                      {selected ? rankIdx + 1 : '?'}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleCheckOrder}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-slate-950 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-biology)' }}
            >
              Verify Sequence ({orderSequence.length}/4)
            </button>

            {orderResult && (
              <div
                className="p-2.5 rounded-xl border text-xs flex items-start gap-2"
                style={{
                  backgroundColor: orderResult.correct ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                  borderColor: orderResult.correct ? '#10B981' : '#EF4444',
                  color: 'var(--aurora-text)',
                }}
              >
                {orderResult.correct ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <span>{orderResult.message}</span>
              </div>
            )}
          </div>

          <PredictFirstPrompt
            question="Why do chromosomes line up along the equator in Metaphase before separating?"
            options={[
              'So each daughter cell receives exactly one identical copy of every chromatid.',
              'To dissolve the mitochondria before division.',
              'To shrink the cell membrane faster.',
            ]}
            correctIndex={0}
            explanation="Exactly! Metaphase plate alignment verifies equal sister-chromatid tension before Anaphase separation."
          />
        </div>
      </div>

      <TermExplanationModal
        isOpen={Boolean(activeTermKey)}
        onClose={() => setActiveTermKey(null)}
        term={activeTermKey ? mitosisConfig.terms[activeTermKey] : null}
        config={mitosisConfig}
      />

      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        records={notebookRecords}
        onClear={() => setNotebookRecords([])}
        config={mitosisConfig}
      />

      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        {...reportData}
        config={mitosisConfig}
      />

      <ResetConfirmationModal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={handleReset}
      />

      <LiveReadoutRegion
        message={`Mitosis stage: ${stage.name} at ${Math.round(timeline)} percent.`}
      />
    </div>
  );
}
