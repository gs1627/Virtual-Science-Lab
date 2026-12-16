import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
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
  Gauge,
  HelpCircle,
  Microscope,
} from 'lucide-react';
import Scene3D from './Scene3D';
import {
  MITOSIS_STAGES,
  getDnaMetrics,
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
import ProcedureBar from '../../../learning/ProcedureBar/ProcedureBar';
import { useProcedureStep } from '../../../learning/ProcedureBar/useProcedureStep';
import { useQuality } from '../../../core3d/hooks/useQuality';

const MITOSIS_BEATS = [
  {
    at: 0,
    duration: 850,
    action: 'interphase',
    caption: 'Interphase (S phase): Chromatin replicates quietly inside the intact nucleus (2C → 4C).',
  },
  {
    at: 850,
    duration: 850,
    action: 'prophase',
    caption: 'Prophase & Prometaphase: DNA condenses into X-chromosomes as the nuclear envelope breaks down.',
  },
  {
    at: 1700,
    duration: 850,
    action: 'metaphase',
    caption: 'Metaphase: Spindle fibers align every chromosome cleanly at the equator plate.',
  },
  {
    at: 2550,
    duration: 850,
    action: 'anaphase',
    caption: 'Anaphase → Cytokinesis: Sister chromatids separate and the cell divides into 2 identical cells.',
  },
];

const CAMERA_PRESETS = [
  { id: 'side', label: '1 Side' },
  { id: 'pole', label: '2 Pole' },
  { id: 'cross', label: '3 Cross' },
  { id: 'follow', label: '4 Follow' },
];

const SHUFFLED_PMAT_STAGES = [
  MITOSIS_STAGES.find((s) => s.id === 'metaphase'),
  MITOSIS_STAGES.find((s) => s.id === 'prophase'),
  MITOSIS_STAGES.find((s) => s.id === 'telophase'),
  MITOSIS_STAGES.find((s) => s.id === 'anaphase'),
].filter(Boolean);

const IDENTIFY_CANDIDATES = [
  { timeline: 12, answerId: 'interphase', clue: 'Intact circular stained nucleus with diffuse chromatin.' },
  { timeline: 33, answerId: 'prophase', clue: 'Thick tangled chromosomes condensing inside a fading nuclear rim.' },
  { timeline: 59, answerId: 'metaphase', clue: 'Condensed chromosomes tightly lined along the cell midline.' },
  { timeline: 73, answerId: 'anaphase', clue: 'Two V-shaped chromatid sets pulling toward opposite cell poles.' },
  { timeline: 86, answerId: 'telophase', clue: 'Two distinct daughter nuclei re-forming at opposite ends.' },
  { timeline: 96, answerId: 'cytokinesis', clue: 'A dividing wall or pinch completely separating twin daughter cells.' },
];

function MicrographCanvas({ timeline, cellKind, width = 240, height = 122 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const info = getMitosisStageFromTimeline(timeline);
    const { separation, alignFactor, divisionProgress, parentNucleusOpacity, daughterNucleusOpacity } = info;
    const cx = width / 2;
    const cy = height / 2;

    // Brightfield stained microscopy background
    const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, width * 0.65);
    grad.addColorStop(0, '#FDF2F8');
    grad.addColorStop(1, '#E2E8F0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle cell boundary (rectangular plant cell wall or rounded animal membrane)
    const pinchPx = cellKind === 'animal' ? divisionProgress * 22 : 0;
    const stretchPx = separation * 18;
    const cellW = 148 + stretchPx;
    const cellH = 88;

    ctx.save();
    ctx.strokeStyle = cellKind === 'plant' ? '#7E22CE' : '#64748B';
    ctx.lineWidth = cellKind === 'plant' ? 3 : 2;
    ctx.fillStyle = 'rgba(244, 114, 182, 0.14)';

    if (cellKind === 'plant') {
      ctx.beginPath();
      ctx.roundRect(cx - cellW / 2, cy - cellH / 2, cellW, cellH, 8);
      ctx.fill();
      ctx.stroke();
    } else {
      // Twin lobes pinching during cytokinesis
      ctx.beginPath();
      const leftX = cx - stretchPx * 0.45;
      const rightX = cx + stretchPx * 0.45;
      ctx.moveTo(leftX, cy - cellH / 2);
      ctx.bezierCurveTo(cx - 10, cy - cellH / 2 + pinchPx, cx + 10, cy - cellH / 2 + pinchPx, rightX, cy - cellH / 2);
      ctx.bezierCurveTo(cx + cellW / 2 + 8, cy - cellH / 2, cx + cellW / 2 + 8, cy + cellH / 2, rightX, cy + cellH / 2);
      ctx.bezierCurveTo(cx + 10, cy + cellH / 2 - pinchPx, cx - 10, cy + cellH / 2 - pinchPx, leftX, cy + cellH / 2);
      ctx.bezierCurveTo(cx - cellW / 2 - 8, cy + cellH / 2, cx - cellW / 2 - 8, cy - cellH / 2, leftX, cy - cellH / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Plant cell plate line during cytokinesis
    if (cellKind === 'plant' && divisionProgress > 0.05) {
      ctx.strokeStyle = '#6B21A8';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, cy - (cellH / 2 - 4) * divisionProgress);
      ctx.lineTo(cx, cy + (cellH / 2 - 4) * divisionProgress);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Parent nucleus circle (Interphase / early Prophase)
    if (parentNucleusOpacity > 0.02) {
      ctx.fillStyle = `rgba(126, 34, 206, ${parentNucleusOpacity * 0.55})`;
      ctx.strokeStyle = `rgba(88, 28, 135, ${parentNucleusOpacity * 1.6})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Twin daughter nuclei (Telophase / Cytokinesis)
    if (daughterNucleusOpacity > 0.02) {
      for (const dir of [-1, 1]) {
        const nx = cx + dir * (34 + separation * 8);
        ctx.fillStyle = `rgba(126, 34, 206, ${daughterNucleusOpacity * 0.65})`;
        ctx.strokeStyle = `rgba(88, 28, 135, ${daughterNucleusOpacity * 1.7})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(nx, cy, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Stained dark-violet chromosomes
    ctx.strokeStyle = '#4C1D95';
    ctx.lineCap = 'round';
    ctx.lineWidth = timeline < 25 ? 1.2 : 2.6;

    if (timeline < 24) {
      // Diffuse chromatin threads
      for (let i = 0; i < 10; i++) {
        const a = i * 0.62;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a * 1.3) * 12);
        ctx.quadraticCurveTo(cx + Math.sin(i) * 8, cy + Math.cos(i) * 8, cx - Math.cos(a) * 12, cy - Math.sin(a) * 10);
        ctx.stroke();
      }
    } else if (separation < 0.05) {
      // 4 condensed chromosomes (aligned if alignFactor -> 1)
      const offsets = [-18, -6, 6, 18];
      offsets.forEach((yOff, i) => {
        const xJit = (1 - alignFactor) * ((i % 2 === 0 ? -1 : 1) * 10);
        const rot = (1 - alignFactor) * (i * 0.4 - 0.5);
        ctx.save();
        ctx.translate(cx + xJit, cy + yOff);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.moveTo(-4, -5);
        ctx.lineTo(4, 5);
        ctx.moveTo(4, -5);
        ctx.lineTo(-4, 5);
        ctx.stroke();
        ctx.restore();
      });
    } else {
      // V-shaped separating chromatid sets
      const offsets = [-16, -5, 5, 16];
      const pullX = 8 + separation * 32;
      for (const dir of [-1, 1]) {
        offsets.forEach((yOff) => {
          const px = cx + dir * pullX;
          const py = cy + yOff * (1 - divisionProgress * 0.3);
          ctx.beginPath();
          ctx.moveTo(px - dir * 6, py - 4);
          ctx.lineTo(px, py);
          ctx.lineTo(px - dir * 6, py + 4);
          ctx.stroke();
        });
      }
    }
    ctx.restore();
  }, [timeline, cellKind, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="w-full h-[112px] rounded-xl border block"
      style={{ borderColor: 'var(--aurora-border)' }}
      aria-label="Procedural stained micrograph preview of current mitosis stage"
    />
  );
}

function DnaContentSvgGraph({ timeline }) {
  // Maps timeline 0..100 -> SVG x 14..226, DNA 2C..4C -> y 54..14
  const xAt = (t) => 14 + (t / 100) * 212;
  const pathPoints = [
    [0, 54],
    [8, 54],
    [18, 16],
    [91, 16],
    [94, 54],
    [100, 54],
  ]
    .map(([t, y]) => `${xAt(t).toFixed(1)},${y}`)
    .join(' ');
  const cursorX = xAt(timeline);
  const dna = getDnaMetrics(timeline);
  const cursorY = 54 - ((dna.dnaC - 2.0) / 2.0) * 38;

  return (
    <svg viewBox="0 0 240 72" className="w-full h-[72px] rounded-lg" style={{ backgroundColor: 'var(--aurora-bg)' }}>
      {/* Reference grid lines 4C and 2C */}
      <line x1="14" y1="16" x2="226" y2="16" stroke="rgba(148,163,184,0.22)" strokeDasharray="3 3" />
      <line x1="14" y1="54" x2="226" y2="54" stroke="rgba(148,163,184,0.22)" strokeDasharray="3 3" />
      <text x="2" y="19" fill="#94A3B8" fontSize="8" fontFamily="monospace">4C</text>
      <text x="2" y="57" fill="#94A3B8" fontSize="8" fontFamily="monospace">2C</text>
      <text x="28" y="67" fill="#94A3B8" fontSize="7.5">S</text>
      <text x="122" y="67" fill="#94A3B8" fontSize="7.5">Mitosis (PMAT)</text>
      <text x="206" y="67" fill="#94A3B8" fontSize="7.5">Cyto</text>

      {/* DNA content curve */}
      <polyline fill="none" stroke="#FB7185" strokeWidth="2.2" points={pathPoints} />

      {/* Current timeline needle */}
      <line x1={cursorX} y1="8" x2={cursorX} y2="60" stroke="#38BDF8" strokeWidth="1.2" />
      <circle cx={cursorX} cy={cursorY} r="3.6" fill="#38BDF8" stroke="#0F172A" strokeWidth="1" />
    </svg>
  );
}

export default function MitosisExperiment3D() {
  const { canRender3D } = useQuality();

  const [timeline, setTimeline] = useState(59);
  const [cellKind, setCellKind] = useState('animal');
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  const [challengeTab, setChallengeTab] = useState('identify');
  const [identifyIdx, setIdentifyIdx] = useState(2);
  const [identifyChoice, setIdentifyChoice] = useState(null);
  const [identifyScore, setIdentifyScore] = useState({ correct: 0, attempts: 0 });

  const [orderSequence, setOrderSequence] = useState([]);
  const [orderResult, setOrderResult] = useState(null);

  const [activePreset, setActivePreset] = useState('side');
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
      detail: 'Diploid parent cell (2n = 4, human 2n = 46) paused at Metaphase equator.',
      resultValue: '4 chr • 8 chromatids (4C)',
    },
  ]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const map = { 1: 'side', 2: 'pole', 3: 'cross', 4: 'follow' };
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
      setTimeline((prev) => (prev >= 100 ? 0 : prev + 0.85 * playbackSpeed));
    }, 60);
    return () => clearInterval(id);
  }, [isPlaying, playbackSpeed]);

  const showCaption = useCallback((text) => {
    setCaption(text);
    if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
    captionTimerRef.current = setTimeout(() => setCaption(''), 3000);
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

  const stageInfo = getMitosisStageFromTimeline(timeline);
  const { stage, dna } = stageInfo;
  const mysteryFrame = IDENTIFY_CANDIDATES[identifyIdx % IDENTIFY_CANDIDATES.length];

  const autoCompletedSteps = useMemo(() => {
    const done = [];
    if (stage.id === 'interphase') done.push(1);
    if (stage.id === 'metaphase') done.push(2);
    if (stage.id === 'anaphase') done.push(3);
    if (cellKind === 'plant' && (stage.id === 'telophase' || stage.id === 'cytokinesis')) done.push(4);
    if (orderResult?.correct || identifyScore.correct >= 2) done.push(5);
    return done;
  }, [stage.id, cellKind, orderResult?.correct, identifyScore.correct]);

  const proc = useProcedureStep({
    procedure: mitosisConfig.procedure,
    autoCompletedSteps,
  });

  const handleResetStep = useCallback(() => {
    setIsPlaying(false);
    setTimeline(14);
    setActivePreset('side');
    setPresetTrigger((n) => n + 1);
  }, []);

  const handleStageSelect = (s) => {
    setIsPlaying(false);
    setTimeline(s.midpoint);
    showCaption(`${s.shortName}: ${s.whatHappens}`);
    const m = getDnaMetrics(s.midpoint);
    addNotebookEntry(`Inspected ${s.shortName}`, s.whatHappens, `${m.chromosomes} chr • ${m.dnaC}C`);
  };

  const handleAnswerIdentify = (stageId) => {
    setIdentifyChoice(stageId);
    const correct = stageId === mysteryFrame.answerId;
    setIdentifyScore((prev) => ({
      correct: prev.correct + (correct ? 1 : 0),
      attempts: prev.attempts + 1,
    }));
    const targetStage = MITOSIS_STAGES.find((s) => s.id === mysteryFrame.answerId);
    if (correct) {
      addNotebookEntry(
        `Identified ${targetStage?.shortName || stageId}`,
        'Matched micrograph morphology to cell cycle stage.',
        `${cellKind} cell`
      );
      showCaption(`Correct! ${targetStage?.shortName}: ${targetStage?.whatHappens}`);
    } else {
      showCaption(`Not quite — look closely at chromosome alignment and nuclei (${targetStage?.shortName}).`);
    }
  };

  const handleNextMystery = () => {
    setIdentifyChoice(null);
    setIdentifyIdx((n) => (n + 1) % IDENTIFY_CANDIDATES.length);
  };

  const handleToggleOrderStage = (stageId) => {
    setOrderResult(null);
    setOrderSequence((prev) => {
      if (prev.includes(stageId)) return prev.filter((id) => id !== stageId);
      if (prev.length >= 4) return prev;
      return [...prev, stageId];
    });
  };

  const handleCheckOrder = () => {
    const res = checkMitosisOrder(orderSequence);
    setOrderResult(res);
    if (res.correct) {
      addNotebookEntry(
        'PMAT Order Challenge Solved',
        'Correctly sequenced Prophase → Metaphase → Anaphase → Telophase.',
        '4 / 4'
      );
    }
    showCaption(res.message);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setTimeline(14);
    setOrderSequence([]);
    setOrderResult(null);
    setIdentifyChoice(null);
    setActivePreset('side');
    setPresetTrigger((n) => n + 1);
    setIsResetConfirmOpen(false);
    showCaption('Reset cell cycle back to Interphase');
  };

  const quizScore = orderResult?.correct
    ? { correct: 4, total: 4 }
    : identifyScore.attempts > 0
      ? { correct: identifyScore.correct, total: identifyScore.attempts }
      : { correct: orderSequence.length, total: 4 };
  const reportData = mitosisConfig.reportBuilder({
    quizScore,
    measurementsCount: notebookRecords.length,
  });

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="aurora-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--aurora-text)' }}>
            What to observe: how one cell copies its DNA and splits chromosomes evenly into two identical cells.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['interphase', 'prophase', 'prometaphase', 'metaphase', 'anaphase', 'telophase', 'cytokinesis'].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setActiveTermKey(k)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-medium cursor-pointer"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text-muted)',
              }}
            >
              <BookOpen className="w-3 h-3" style={{ color: 'var(--accent-biology)' }} />
              <span>{mitosisConfig.terms[k]?.name || k}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => setIsNotebookOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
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

      <ProcedureBar
        subject="Biology"
        procedure={mitosisConfig.procedure}
        currentStep={proc.currentStep}
        onStepChange={proc.setCurrentStep}
        completedStepIds={proc.completedStepIds}
        autoCompletedSteps={autoCompletedSteps}
        mode={proc.mode}
        onModeChange={proc.setMode}
        onResetStep={handleResetStep}
        takeaway={mitosisConfig.takeaway}
        onOpenReport={() => setIsCompletionOpen(true)}
        onOpenQuiz={() => {
          setChallengeTab('order');
          document.getElementById('mitosis-challenges')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }}
        quizLabel="Order PMAT"
      />

      {/* Intro Beats */}
      <LessonBeatsPlayer
        experimentId="mitosis-stages"
        beats={MITOSIS_BEATS}
        accent="var(--accent-biology)"
        onBeatCaption={showCaption}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: 3D Viewport + Timeline */}
        <div className="lg:col-span-8 aurora-card rounded-2xl overflow-hidden flex flex-col">
          <div
            className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2"
            style={{ borderColor: 'var(--aurora-border)' }}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" style={{ color: 'var(--aurora-text-muted)' }} />
              {CAMERA_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActivePreset(p.id);
                    setPresetTrigger((n) => n + 1);
                  }}
                  className="px-2 py-0.5 rounded text-[11px] font-medium border cursor-pointer"
                  style={{
                    backgroundColor: activePreset === p.id ? 'var(--accent-biology)' : 'var(--aurora-pill-bg)',
                    borderColor: activePreset === p.id ? 'var(--accent-biology)' : 'var(--aurora-border)',
                    color: activePreset === p.id ? '#0F172A' : 'var(--aurora-text-muted)',
                  }}
                >
                  {p.label}
                </button>
              ))}

              {/* Animal vs Plant Cytokinesis Toggle */}
              <div className="inline-flex rounded-lg border overflow-hidden ml-1" style={{ borderColor: 'var(--aurora-border)' }}>
                {[
                  { id: 'animal', label: 'Animal (Furrow)' },
                  { id: 'plant', label: 'Plant (Cell Plate)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setCellKind(opt.id);
                      showCaption(
                        opt.id === 'plant'
                          ? 'Plant cell mode: rigid cellulose wall forms an interior cell plate during Cytokinesis.'
                          : 'Animal cell mode: contractile actin ring pinches a cleavage furrow inward.'
                      );
                    }}
                    className={`px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                      proc.activeControlHint === opt.label ? 'procedure-control-active' : ''
                    }`}
                    style={{
                      backgroundColor: cellKind === opt.id ? 'rgba(251, 113, 133, 0.22)' : 'var(--aurora-bg)',
                      color: cellKind === opt.id ? 'var(--accent-biology)' : 'var(--aurora-text-muted)',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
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
                cellKind={cellKind}
                activePreset={activePreset}
                presetTrigger={presetTrigger}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-full border-4 flex items-center justify-center" style={{ borderColor: stage.color }}>
                  <Split className="w-8 h-8" style={{ color: stage.color }} />
                </div>
                <div className="w-full max-w-xs">
                  <MicrographCanvas timeline={timeline} cellKind={cellKind} />
                </div>
                <div>
                  <h3 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
                    2D Stage View: {stage.name} ({Math.round(timeline)}%)
                  </h3>
                  <p className="text-xs max-w-md mt-1" style={{ color: 'var(--aurora-text-muted)' }}>
                    {stage.whatHappens}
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

          {/* Scrubbable Timeline + What Is Happening + 7 Stage Buttons */}
          <div className="p-4 border-t space-y-3" style={{ borderColor: 'var(--aurora-border)' }}>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-950 flex items-center gap-1.5 cursor-pointer shrink-0"
                style={{ backgroundColor: 'var(--accent-biology)' }}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Play Cycle'}</span>
              </button>

              <button
                type="button"
                onClick={() => setPlaybackSpeed((s) => (s === 1 ? 0.5 : 1))}
                className="px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                style={{
                  backgroundColor: playbackSpeed === 0.5 ? 'rgba(56, 189, 248, 0.16)' : 'var(--aurora-pill-bg)',
                  borderColor: playbackSpeed === 0.5 ? '#38BDF8' : 'var(--aurora-border)',
                  color: playbackSpeed === 0.5 ? '#38BDF8' : 'var(--aurora-text-muted)',
                }}
              >
                <Gauge className="w-3.5 h-3.5" />
                <span>{playbackSpeed === 0.5 ? '0.5× Slow' : '1× Normal'}</span>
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
                className="flex-1 min-w-[160px] accent-rose-400 cursor-pointer"
                aria-label="Cell cycle timeline scrubber"
              />
            </div>

            {/* One-sentence What Is Happening strip */}
            <div
              className="px-3 py-2 rounded-xl border text-xs"
              style={{
                backgroundColor: 'var(--aurora-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              <span className="font-bold mr-1.5" style={{ color: stage.color }}>
                What is happening:
              </span>
              <span style={{ color: 'var(--aurora-text-muted)' }}>{stage.whatHappens}</span>
            </div>

            {/* 7-Stage Jump Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
              {MITOSIS_STAGES.map((s) => {
                const active = s.id === stage.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleStageSelect(s)}
                    className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                      proc.activeControlHint === s.shortName ? 'procedure-control-active' : ''
                    }`}
                    style={{
                      backgroundColor: active ? 'var(--aurora-surface-hover)' : 'var(--aurora-pill-bg)',
                      borderColor: active ? s.color : 'var(--aurora-border)',
                    }}
                  >
                    <div className="text-[11px] font-bold truncate" style={{ color: active ? s.color : 'var(--aurora-text)' }}>
                      {s.shortName}
                    </div>
                    <div className="text-[10px] truncate" style={{ color: 'var(--aurora-text-muted)' }}>
                      {s.range[0]}–{s.range[1]}%
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: DNA Counter + Graph + Micrograph + Challenges + Predict */}
        <div className="lg:col-span-4 space-y-4">
          {/* Live Chromosomes / Chromatids / DNA Content + Graph */}
          <div className="aurora-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-biology)' }}>
                DNA &amp; Chromosome Tracker
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border" style={{ borderColor: 'var(--aurora-border)', color: 'var(--aurora-text-muted)' }}>
                {dna.phaseLabel}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl border" style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)' }}>
                <div className="text-base font-mono font-bold" style={{ color: 'var(--aurora-text)' }}>
                  {dna.chromosomes}
                </div>
                <div className="text-[10px]" style={{ color: 'var(--aurora-text-muted)' }}>
                  Chromosomes{dna.perDaughter ? '/cell' : ''}
                </div>
              </div>
              <div className="p-2 rounded-xl border" style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)' }}>
                <div className="text-base font-mono font-bold" style={{ color: '#FBBF24' }}>
                  {dna.chromatids}
                </div>
                <div className="text-[10px]" style={{ color: 'var(--aurora-text-muted)' }}>
                  Chromatids{dna.perDaughter ? '/cell' : ''}
                </div>
              </div>
              <div className="p-2 rounded-xl border" style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)' }}>
                <div className="text-base font-mono font-bold" style={{ color: '#38BDF8' }}>
                  {dna.dnaC}C
                </div>
                <div className="text-[10px]" style={{ color: 'var(--aurora-text-muted)' }}>
                  DNA Content
                </div>
              </div>
            </div>

            <DnaContentSvgGraph timeline={timeline} />

            <p className="text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
              Model uses 2n = 4 chromosomes for clarity. <strong style={{ color: 'var(--aurora-text)' }}>In humans: 46 → 92 → 46</strong> chromatids across S phase and Cytokinesis.
            </p>
          </div>

          {/* Real Cell 2D Micrograph Card */}
          <div className="aurora-card rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--accent-biology)' }}>
                <Microscope className="w-3.5 h-3.5" />
                <span>Real Cell Micrograph ({cellKind})</span>
              </span>
              <span className="text-[10px] font-mono" style={{ color: 'var(--aurora-text-muted)' }}>
                Stained 400×
              </span>
            </div>
            <MicrographCanvas timeline={timeline} cellKind={cellKind} />
          </div>

          {/* Challenges: Identify Stage / Order PMAT */}
          <div id="mitosis-challenges" className="aurora-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border overflow-hidden" style={{ borderColor: 'var(--aurora-border)' }}>
                {[
                  { id: 'identify', label: 'Identify Stage' },
                  { id: 'order', label: 'Order PMAT' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setChallengeTab(t.id)}
                    className={`px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                      proc.activeControlHint === t.label ? 'procedure-control-active' : ''
                    }`}
                    style={{
                      backgroundColor: challengeTab === t.id ? 'var(--accent-biology)' : 'var(--aurora-bg)',
                      color: challengeTab === t.id ? '#0F172A' : 'var(--aurora-text-muted)',
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {challengeTab === 'identify' ? (
                <span className="text-[11px] font-mono" style={{ color: 'var(--aurora-text-muted)' }}>
                  {identifyScore.correct}/{identifyScore.attempts}
                </span>
              ) : (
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
              )}
            </div>

            {challengeTab === 'identify' ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                  <span className="flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5" style={{ color: 'var(--accent-biology)' }} />
                    Which stage is this mystery micrograph?
                  </span>
                  <button
                    type="button"
                    onClick={handleNextMystery}
                    className="text-[11px] font-semibold underline cursor-pointer"
                    style={{ color: '#38BDF8' }}
                  >
                    Next slide
                  </button>
                </div>

                <MicrographCanvas timeline={mysteryFrame.timeline} cellKind={cellKind} />
                <p className="text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
                  Clue: {mysteryFrame.clue}
                </p>

                <div className="grid grid-cols-2 gap-1.5">
                  {MITOSIS_STAGES.filter((s) => s.id !== 'prometaphase').map((s) => {
                    const picked = identifyChoice === s.id;
                    const isAns = s.id === mysteryFrame.answerId;
                    const showOutcome = identifyChoice !== null;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={showOutcome}
                        onClick={() => handleAnswerIdentify(s.id)}
                        className="px-2.5 py-2 rounded-xl border text-left text-xs font-semibold cursor-pointer disabled:cursor-default"
                        style={{
                          backgroundColor:
                            showOutcome && isAns
                              ? 'rgba(16, 185, 129, 0.16)'
                              : picked
                                ? 'rgba(239, 68, 68, 0.16)'
                                : 'var(--aurora-pill-bg)',
                          borderColor:
                            showOutcome && isAns
                              ? '#10B981'
                              : picked
                                ? '#EF4444'
                                : 'var(--aurora-border)',
                          color: 'var(--aurora-text)',
                        }}
                      >
                        {s.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                  Click the 4 core mitosis stages in chronological division order (1st → 4th):
                </p>

                <div className="grid grid-cols-2 gap-2">
                  {SHUFFLED_PMAT_STAGES.map((s) => {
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
                        <span className="font-semibold">{s.shortName}</span>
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
                  className="w-full py-2 rounded-xl text-xs font-bold text-slate-950 cursor-pointer"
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
            )}
          </div>

          <PredictFirstPrompt
            question="In Anaphase, what happens if one pair of sister chromatids fails to separate?"
            options={[
              'One daughter cell gets an extra chromosome and the other loses one (aneuploidy).',
              'Both cells simply pause at Metaphase indefinitely with no DNA change.',
              'The extra chromosome turns into a mitochondrion during Cytokinesis.',
            ]}
            correctIndex={0}
            explanation="Correct! Nondisjunction during Anaphase gives daughter cells unequal chromosome counts — which is why Metaphase alignment checks are critical."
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
        message={`Cell cycle: ${stage.name} at ${Math.round(timeline)} percent, ${dna.chromosomes} chromosomes, ${dna.chromatids} chromatids, ${dna.dnaC}C DNA.`}
      />
    </div>
  );
}
