import { lazy, Suspense, useState, useRef, useMemo, useCallback, useEffect } from 'react';
import {
  Zap,
  RotateCcw,
  BookMarked,
  Power,
  Award,
  Camera,
  BookOpen,
  Maximize2,
  Minimize2,
  Gauge,
} from 'lucide-react';
import Scene3D from './Scene3D';
import { computeOhmsState, computeOhmsMicroMetrics } from './model';
import ConceptLens from '../../../core3d/ConceptLens';
import { useReducedMotion } from '../../../core3d/hooks/useReducedMotion';
import { ohmsConfig } from '../../../learning/configs/ohmsConfig';
import OhmsGraph from '../../../components/experiments/physics/OhmsGraph';
import { OHMS_CHALLENGES } from '../../../components/experiments/physics/ohmsData';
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

const LegacyOhmsLawExperiment = lazy(() =>
  import('../../../components/experiments/physics/OhmsLawExperiment')
);

function ResistorParticleCanvas({ driftSpeedFactor, latticeVibration, resistorTempC, current, isSwitchClosed }) {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const electronsRef = useRef(
    Array.from({ length: 24 }, (_, idx) => ({
      x: ((idx * 37) % 300),
      y: 16 + ((idx * 29) % 86),
      phase: idx * 0.7,
    }))
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let lastTs = performance.now();

    const drawFrame = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now * 0.001;
      const W = canvas.width;
      const H = canvas.height;

      ctx.fillStyle = '#090F1E';
      ctx.fillRect(0, 0, W, H);

      // Conductor wire walls
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, 0, W, 10);
      ctx.fillRect(0, H - 10, W, 10);

      // Thermal glow tint in lattice when heated
      const heatAlpha = Math.min(0.32, Math.max(0, (resistorTempC - 25) / 220) * 0.35);
      if (heatAlpha > 0.01) {
        const g = ctx.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, 'rgba(249, 115, 22, 0.03)');
        g.addColorStop(0.5, `rgba(249, 115, 22, ${heatAlpha})`);
        g.addColorStop(1, 'rgba(249, 115, 22, 0.03)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 10, W, H - 20);
      }

      // Vibrating metallic cation lattice (+)
      const cols = 7;
      const rows = 3;
      const vibAmp = reducedMotion ? 0 : latticeVibration * 5.2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const baseX = 28 + c * 42;
          const baseY = 30 + r * 30;
          const vx = Math.sin(t * (10 + latticeVibration * 24) + c * 1.9 + r) * vibAmp;
          const vy = Math.cos(t * (12 + latticeVibration * 22) + r * 2.3 + c) * vibAmp;

          ctx.fillStyle = resistorTempC > 85 ? '#FB923C' : '#F59E0B';
          ctx.beginPath();
          ctx.arc(baseX + vx, baseY + vy, 6.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#070B14';
          ctx.font = 'bold 9px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('+', baseX + vx, baseY + vy + 0.5);
        }
      }

      // Free electrons (-) drifting faster with higher current I
      const pxPerSec = reducedMotion || !isSwitchClosed ? 0 : 18 + driftSpeedFactor * 52;
      for (const el of electronsRef.current) {
        el.x = (el.x + pxPerSec * dt) % W;
        const jiggle = !reducedMotion && isSwitchClosed ? Math.sin(t * 9 + el.phase) * (2.5 + latticeVibration * 4) : 0;
        const ey = Math.max(16, Math.min(H - 16, el.y + jiggle));

        if (isSwitchClosed && current > 0.05) {
          ctx.strokeStyle = 'rgba(94, 234, 212, 0.35)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(el.x - Math.min(14, 3 + driftSpeedFactor * 4), ey);
          ctx.lineTo(el.x, ey);
          ctx.stroke();
        }

        ctx.fillStyle = isSwitchClosed && current > 0 ? '#5EEAD4' : '#64748B';
        ctx.beginPath();
        ctx.arc(el.x, ey, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [driftSpeedFactor, latticeVibration, resistorTempC, current, isSwitchClosed, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={118}
      className="w-full h-[112px] rounded-xl border block"
      style={{ borderColor: 'var(--aurora-border)' }}
      aria-label="Particle view of electron drift and vibrating resistor lattice ions"
    />
  );
}

export default function OhmsLawExperiment3D() {
  const { canRender3D } = useQuality();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [voltage, setVoltage] = useState(10);
  const [resistance, setResistance] = useState(10);
  const [isSwitchClosed, setIsSwitchClosed] = useState(true);
  const [slowMo, setSlowMo] = useState(false);
  const [explainMode, setExplainMode] = useState(false);
  const [activePreset, setActivePreset] = useState('overview');
  const [presetTrigger, setPresetTrigger] = useState(0);

  const [activeTermKey, setActiveTermKey] = useState(null);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const [selectedChallengeIdx, setSelectedChallengeIdx] = useState(0);
  const [userPredictions, setUserPredictions] = useState({});
  const [submittedChallenges, setSubmittedChallenges] = useState({});

  const [causeCaption, setCauseCaption] = useState('');
  const captionTimerRef = useRef(null);

  const [notebookRecords, setNotebookRecords] = useState([
    {
      id: 1,
      time: 'Initial',
      title: '3D Circuit Setup Initialized',
      detail: 'DC bench calibrated to 10V across 10Ω resistor with switch closed (I = 1.00 A).',
      resultValue: 'I = 1.00 A, P = 10.0 W',
    },
  ]);

  const simState = useMemo(
    () => computeOhmsState({ voltage, resistance, isSwitchClosed }),
    [voltage, resistance, isSwitchClosed]
  );
  const micro = computeOhmsMicroMetrics({
    current: simState.current,
    powerWatts: simState.powerWatts,
    isSwitchClosed,
  });

  const showCaption = useCallback((text) => {
    setCauseCaption(text);
    if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
    captionTimerRef.current = setTimeout(() => setCauseCaption(''), 2500);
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

  const handleVoltageChange = (newV) => {
    const clamped = Math.max(0, Math.min(20, Math.round(newV)));
    if (clamped === voltage) return;
    const nextI = isSwitchClosed ? (clamped / resistance).toFixed(2) : '0.00';
    showCaption(`Voltage ${clamped > voltage ? '↑' : '↓'} ${clamped}V → Current ${nextI}A (I = V/R)`);
    addNotebookEntry(
      `Voltage Adjusted: ${voltage}V → ${clamped}V`,
      `With R = ${resistance}Ω, current updates to ${nextI} A.`,
      `I = ${nextI} A, V = ${clamped} V`
    );
    setVoltage(clamped);
  };

  const handleResistanceChange = (newR) => {
    const clamped = Math.max(1, Math.min(100, Math.round(newR)));
    if (clamped === resistance) return;
    const nextI = isSwitchClosed ? (voltage / clamped).toFixed(2) : '0.00';
    showCaption(`Resistance ${clamped > resistance ? '↑' : '↓'} ${clamped}Ω → Current ${nextI}A (I ∝ 1/R)`);
    addNotebookEntry(
      `Resistance Adjusted: ${resistance}Ω → ${clamped}Ω`,
      `At ${voltage}V, current adjusts inversely to ${nextI} A.`,
      `I = ${nextI} A, R = ${clamped} Ω`
    );
    setResistance(clamped);
  };

  const handleToggleSwitch = () => {
    const next = !isSwitchClosed;
    setIsSwitchClosed(next);
    const nextI = next ? (voltage / resistance).toFixed(2) : '0.00';
    showCaption(next ? `Switch CLOSED → current flows (${nextI} A)` : 'Switch OPEN → loop broken (0.00 A)');
    addNotebookEntry(
      next ? 'Circuit Closed (Switch ON)' : 'Circuit Open (Switch OFF)',
      next ? `Conducting loop complete: I = ${nextI} A.` : 'Open gap blocks charge flow: I = 0.00 A.',
      `I = ${nextI} A`
    );
  };

  const handleBeatAction = useCallback((action) => {
    if (action === 'camera:overview') {
      setActivePreset('overview');
      setPresetTrigger((t) => t + 1);
    } else if (action === 'meters:pulse') {
      setActivePreset('meters');
      setPresetTrigger((t) => t + 1);
    } else if (action === 'wires:energize') {
      setIsSwitchClosed(true);
    }
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return;
      if (e.key === '1') {
        setActivePreset('overview');
        setPresetTrigger((t) => t + 1);
      } else if (e.key === '2') {
        setActivePreset('meters');
        setPresetTrigger((t) => t + 1);
      } else if (e.key === '3') {
        setActivePreset('topdown');
        setPresetTrigger((t) => t + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const challengeScore = useMemo(() => {
    let correct = 0;
    OHMS_CHALLENGES.forEach((ch) => {
      const right = ch.options.find((o) => o.isCorrect)?.id;
      if (userPredictions[ch.id] === right) correct += 1;
    });
    return { correct, total: OHMS_CHALLENGES.length };
  }, [userPredictions]);

  const autoCompletedSteps = useMemo(() => {
    const done = [];
    if (!isSwitchClosed) done.push(2);
    if (voltage >= 15) done.push(3);
    if (resistance >= 20) done.push(4);
    if (Object.keys(submittedChallenges).length === OHMS_CHALLENGES.length) done.push(6);
    return done;
  }, [isSwitchClosed, voltage, resistance, submittedChallenges]);

  const proc = useProcedureStep({
    procedure: ohmsConfig.procedure,
    autoCompletedSteps,
  });

  const handleResetStep = useCallback(() => {
    setVoltage(10);
    setResistance(10);
    setIsSwitchClosed(true);
    setActivePreset('overview');
    setPresetTrigger((t) => t + 1);
  }, []);

  const executeReset = () => {
    setVoltage(10);
    setResistance(10);
    setIsSwitchClosed(true);
    setUserPredictions({});
    setSubmittedChallenges({});
    setActivePreset('overview');
    setPresetTrigger((t) => t + 1);
    setNotebookRecords([
      {
        id: Date.now(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        title: 'Experiment Reset to Defaults',
        detail: 'Restored 10V, 10Ω, switch closed (I = 1.00 A).',
        resultValue: 'I = 1.00 A',
      },
    ]);
  };

  // Fallback to legacy 2D SVG circuit when WebGL2 is unavailable or 2D Classic mode is selected
  if (!canRender3D) {
    return (
      <div className="legacy-surface">
        <Suspense fallback={<div className="p-8 text-center text-xs">Loading 2D Classic Circuit…</div>}>
          <LegacyOhmsLawExperiment />
        </Suspense>
      </div>
    );
  }

  const currentChallenge = OHMS_CHALLENGES[selectedChallengeIdx];
  const userOption = userPredictions[currentChallenge.id];
  const isSubmitted = submittedChallenges[currentChallenge.id];
  const correctOption = currentChallenge.options.find((o) => o.isCorrect);

  const currentStateObject = {
    'Voltage (V)': `${voltage} V`,
    'Resistance (R)': `${resistance} Ω`,
    'Current (I)': `${simState.current.toFixed(2)} A`,
    'Power (P)': `${simState.powerWatts.toFixed(2)} W`,
    'Switch State': isSwitchClosed ? 'CLOSED' : 'OPEN',
    voltage,
    resistance,
    current: simState.current,
  };

  return (
    <div
      className={`w-full flex flex-col space-y-4 ${
        isFullscreen ? 'fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6' : 'relative'
      }`}
      style={isFullscreen ? { backgroundColor: 'var(--aurora-bg)' } : undefined}
    >
      <TermExplanationModal
        activeTermKey={activeTermKey}
        onClose={() => setActiveTermKey(null)}
        terms={ohmsConfig.terms}
        applications={ohmsConfig.applications}
        laws={ohmsConfig.laws}
        title="Electrical Concepts Glossary"
        categoryLabel={ohmsConfig.categoryLabel}
      />

      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        experimentId="ohms-law"
        experimentTitle="Ohm's Law 3D Circuit Lab"
        records={notebookRecords}
        onClearRecords={() => setNotebookRecords([])}
        currentState={currentStateObject}
        comparisonSchema={ohmsConfig.comparisonSchema}
      />

      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        config={ohmsConfig}
        reportBuilder={ohmsConfig.reportBuilder}
        reportState={{ challengeScore, measurementsCount: notebookRecords.length }}
        onRetry={() => {
          setSubmittedChallenges({});
          setUserPredictions({});
        }}
      />

      <ResetConfirmationModal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={executeReset}
        recordsCount={notebookRecords.length}
      />

      {/* Top Toolbar */}
      <div className="aurora-glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
          >
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold leading-tight" style={{ color: 'var(--aurora-text)' }}>
              What to observe: bead speed scales with <strong style={{ color: 'var(--accent-physics)' }}>I = V / R</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LessonBeatsPlayer
            experimentId="ohms-law"
            beats={ohmsConfig.introBeats}
            onBeatAction={handleBeatAction}
          />
          <button
            type="button"
            onClick={() => setIsNotebookOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--accent-physics)',
              color: 'var(--accent-physics)',
            }}
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>Notebook ({notebookRecords.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setIsCompletionOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--sem-success)',
            }}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTermKey('ohms-law')}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-semibold cursor-pointer"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--accent-chemistry)',
            }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Terms</span>
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-xl border cursor-pointer"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text)',
            }}
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() =>
              notebookRecords.length > 2 ? setIsResetConfirmOpen(true) : executeReset()
            }
            className="flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-semibold cursor-pointer"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text)',
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <ProcedureBar
        subject="Physics"
        procedure={ohmsConfig.procedure}
        currentStep={proc.currentStep}
        onStepChange={proc.setCurrentStep}
        completedStepIds={proc.completedStepIds}
        autoCompletedSteps={autoCompletedSteps}
        mode={proc.mode}
        onModeChange={proc.setMode}
        onResetStep={handleResetStep}
        takeaway={ohmsConfig.takeaway}
        onOpenReport={() => setIsCompletionOpen(true)}
        onOpenQuiz={() => document.getElementById('ohms-challenges')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
        quizLabel="Go to Challenges"
      />

      {/* Main 3D Circuit + Docked Graph & Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: 3D Circuit Bench */}
        <div className="lg:col-span-7 aurora-card rounded-2xl flex flex-col overflow-hidden">
          <div
            className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
            }}
          >
            <div className="flex items-center gap-1.5 flex-wrap">
              <Camera className="w-3.5 h-3.5" style={{ color: 'var(--accent-physics)' }} />
              {Object.entries(ohmsConfig.cameraPresets).map(([key, pr], i) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setActivePreset(key);
                    setPresetTrigger((t) => t + 1);
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    proc.activeControlHint === 'Meter Close-Up' && key === 'meters' ? 'procedure-control-active' : ''
                  }`}
                  style={{
                    backgroundColor: activePreset === key ? 'var(--accent-physics)' : 'var(--aurora-bg)',
                    borderColor: activePreset === key ? 'var(--accent-physics)' : 'var(--aurora-border)',
                    color: activePreset === key ? '#070B14' : 'var(--aurora-text)',
                  }}
                >
                  {i + 1}. {pr.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setActivePreset('overview');
                  setPresetTrigger((t) => t + 1);
                }}
                className="px-2 py-1 rounded-lg border text-[11px] cursor-pointer"
                style={{
                  backgroundColor: 'var(--aurora-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: 'var(--aurora-text-muted)',
                }}
              >
                Reset View
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleSwitch}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                  proc.activeControlHint === 'Switch CLOSED' ? 'procedure-control-active' : ''
                }`}
                style={{
                  backgroundColor: isSwitchClosed ? 'var(--sem-success)' : 'var(--aurora-bg)',
                  borderColor: isSwitchClosed ? 'var(--sem-success)' : 'var(--aurora-border)',
                  color: isSwitchClosed ? '#070B14' : 'var(--sem-danger)',
                }}
              >
                <Power className="w-3 h-3" />
                <span>{isSwitchClosed ? 'Switch CLOSED' : 'Switch OPEN'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSlowMo((v) => !v);
                  setExplainMode((v) => !v);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: slowMo ? 'var(--accent-physics)' : 'var(--aurora-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: slowMo ? '#070B14' : 'var(--aurora-text)',
                }}
              >
                <Gauge className="w-3 h-3" />
                <span>Slow-mo / Explain</span>
              </button>
            </div>
          </div>

          <div className="relative h-[380px] sm:h-[420px] w-full">
            <Scene3D
              simState={simState}
              onToggleSwitch={handleToggleSwitch}
              slowMo={slowMo}
              explainMode={explainMode}
              activePreset={activePreset}
              presetTrigger={presetTrigger}
            />
            {causeCaption && (
              <div className="absolute top-3 left-3 z-20 pointer-events-none">
                <CauseEffectBanner caption={causeCaption} />
              </div>
            )}
            <div className="sr-only" aria-live="polite">
              Voltage {voltage} volts, resistance {resistance} ohms, current {simState.current.toFixed(2)} amperes.
            </div>
          </div>

          {/* Sliders & Live Readouts */}
          <div className="p-4 space-y-4 border-t" style={{ borderColor: 'var(--aurora-border)' }}>
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Voltage (V)', val: `${voltage} V`, color: 'var(--accent-physics)' },
                { label: 'Resistance (R)', val: `${resistance} Ω`, color: 'var(--aurora-text)' },
                { label: 'Current (I)', val: `${simState.current.toFixed(2)} A`, color: 'var(--accent-chemistry)' },
                { label: 'Power (P)', val: `${simState.powerWatts.toFixed(1)} W`, color: 'var(--sem-success)' },
              ].map((m) => (
                <div
                  key={m.label}
                  className="p-2 rounded-xl border"
                  style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}
                >
                  <span className="text-[10px] uppercase font-bold block" style={{ color: 'var(--aurora-text-muted)' }}>
                    {m.label}
                  </span>
                  <span className="text-sm sm:text-base font-extrabold" style={{ fontFamily: 'var(--font-mono)', color: m.color }}>
                    {m.val}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="ohms-voltage-slider" className="font-bold" style={{ color: 'var(--aurora-text)' }}>
                    Voltage (V)
                  </label>
                  <span className="font-bold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-physics)' }}>
                    {voltage} V
                  </span>
                </div>
                <input
                  id="ohms-voltage-slider"
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={voltage}
                  onChange={(e) => handleVoltageChange(Number(e.target.value))}
                  aria-label="Voltage in volts"
                  className={`w-full accent-amber-400 cursor-pointer rounded ${
                    proc.activeControlHint === 'Voltage (V)' ? 'procedure-control-active' : ''
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="ohms-resistance-slider" className="font-bold" style={{ color: 'var(--aurora-text)' }}>
                    Resistance (Ω)
                  </label>
                  <span className="font-bold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-chemistry)' }}>
                    {resistance} Ω
                  </span>
                </div>
                <input
                  id="ohms-resistance-slider"
                  type="range"
                  min="1"
                  max="100"
                  step="1"
                  value={resistance}
                  onChange={(e) => handleResistanceChange(Number(e.target.value))}
                  aria-label="Resistance in ohms"
                  className={`w-full accent-teal-400 cursor-pointer rounded ${
                    proc.activeControlHint === 'Resistance (Ω)' ? 'procedure-control-active' : ''
                  }`}
                />
              </div>
            </div>

            {/* Live Updating Ohm's Law Formula Strip */}
            <div
              className="px-3 py-2 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs font-mono"
              style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)' }}
            >
              <span style={{ color: 'var(--aurora-text)' }}>
                <strong style={{ color: 'var(--accent-physics)' }}>V = I × R</strong>
                <span className="ml-2" style={{ color: 'var(--aurora-text-muted)' }}>
                  {isSwitchClosed ? `${voltage} V = ${simState.current.toFixed(2)} A × ${resistance} Ω` : 'Open circuit (I = 0.00 A)'}
                </span>
              </span>
              <span style={{ color: '#FB923C' }}>
                P = I²R = {simState.powerWatts.toFixed(1)} W
              </span>
            </div>
          </div>
        </div>

        {/* Right: Docked I-V Graph + ConceptLens Particle View + Challenges + Predict First */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          <div className="legacy-surface">
            <OhmsGraph
              voltage={voltage}
              resistance={resistance}
              current={simState.current}
              isSwitchClosed={isSwitchClosed}
            />
          </div>

          <ConceptLens
            title="What's happening inside?"
            badge="Particle View"
            summary="Electrons (cyan) drift faster with higher current I; resistor ions (+) vibrate harder as P = I²R heats the lattice."
          >
            <ResistorParticleCanvas
              driftSpeedFactor={micro.driftSpeedFactor}
              latticeVibration={micro.latticeVibration}
              resistorTempC={micro.resistorTempC}
              current={simState.current}
              isSwitchClosed={isSwitchClosed}
            />
            <div className="flex items-center justify-between text-[11px] font-mono" style={{ color: 'var(--aurora-text-muted)' }}>
              <span>Drift speed: {micro.driftSpeedFactor.toFixed(2)}×</span>
              <span>Lattice temp: {micro.resistorTempC}°C</span>
            </div>
          </ConceptLens>

          <PredictFirstPrompt
            question="If you keep Voltage at 10V and double Resistance from 10Ω to 20Ω, what happens to Current?"
            correctChoice="down"
            reason="By Ohm's Law (I = V / R), current is inversely proportional to resistance, so doubling R halves I from 1.0 A to 0.5 A."
            onResult={({ isCorrect }) =>
              addNotebookEntry(
                "Predict-First Check (Ohm's Law)",
                'Predicted current response when doubling resistance.',
                isCorrect ? 'Correct ✓' : 'Reviewed'
              )
            }
          />

          {/* Guided Challenges */}
          <div id="ohms-challenges" className="aurora-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-physics)' }}>
                Guided Challenges ({Object.keys(submittedChallenges).length}/{OHMS_CHALLENGES.length})
              </span>
              <div className="flex gap-1">
                {OHMS_CHALLENGES.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChallengeIdx(idx)}
                    className="w-7 h-7 rounded-lg border text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor: selectedChallengeIdx === idx ? 'var(--accent-physics)' : 'var(--aurora-pill-bg)',
                      borderColor: 'var(--aurora-border)',
                      color: selectedChallengeIdx === idx ? '#070B14' : 'var(--aurora-text)',
                    }}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs font-semibold" style={{ color: 'var(--aurora-text)' }}>
              {currentChallenge.scenario}
            </p>

            <div className="space-y-1.5">
              {currentChallenge.options.map((opt) => {
                const picked = userOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      !isSubmitted &&
                      setUserPredictions((prev) => ({ ...prev, [currentChallenge.id]: opt.id }))
                    }
                    className="w-full p-2.5 rounded-xl border text-left text-xs cursor-pointer"
                    style={{
                      backgroundColor: picked ? 'var(--aurora-surface-hover)' : 'var(--aurora-pill-bg)',
                      borderColor: isSubmitted
                        ? opt.isCorrect
                          ? 'var(--sem-success)'
                          : picked
                          ? 'var(--sem-danger)'
                          : 'var(--aurora-border)'
                        : picked
                        ? 'var(--accent-physics)'
                        : 'var(--aurora-border)',
                      color: 'var(--aurora-text)',
                    }}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  if (currentChallenge.targetVoltage !== undefined) {
                    setVoltage(currentChallenge.targetVoltage);
                  }
                  if (currentChallenge.targetResistance !== undefined) {
                    setResistance(currentChallenge.targetResistance);
                  }
                  setIsSwitchClosed(true);
                }}
                className="px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: 'var(--accent-chemistry)',
                }}
              >
                Apply Preset
              </button>

              <button
                type="button"
                disabled={!userOption || isSubmitted}
                onClick={() => {
                  const updated = { ...submittedChallenges, [currentChallenge.id]: true };
                  setSubmittedChallenges(updated);
                  const ok = userOption === correctOption?.id;
                  addNotebookEntry(
                    `Challenge ${currentChallenge.id} Submitted`,
                    `${ok ? 'Correct' : 'Revised'}: ${currentChallenge.explanation}`,
                    ok ? 'Verified ✓' : 'Reviewed'
                  );
                  if (Object.keys(updated).length === OHMS_CHALLENGES.length) {
                    setTimeout(() => setIsCompletionOpen(true), 800);
                  }
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold disabled:opacity-40 cursor-pointer ${
                  proc.activeControlHint === 'Check Answer' ? 'procedure-control-active' : ''
                }`}
                style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
              >
                {isSubmitted ? 'Submitted' : 'Check Answer'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <LiveReadoutRegion
        message={`Switch ${isSwitchClosed ? 'closed' : 'open'}, Voltage ${voltage} volts, Resistance ${resistance} ohms, Current ${simState.current.toFixed(2)} amperes`}
      />
    </div>
  );
}
