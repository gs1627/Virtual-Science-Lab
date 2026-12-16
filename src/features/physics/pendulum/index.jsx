import { lazy, Suspense, useState, useRef, useMemo, useCallback, useEffect } from 'react';
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  BookMarked,
  Award,
  Camera,
  BookOpen,
  Maximize2,
  Minimize2,
  Gauge,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import Scene3D from './Scene3D';
import {
  PLANET_GRAVITIES,
  smallAnglePeriod,
  largeAnglePeriodApprox,
  buildPeriodLengthCurve,
} from './model';
import { pendulumConfig } from '../../../learning/configs/pendulumConfig';
import { PENDULUM_TASKS } from '../../../components/experiments/physics/pendulumData';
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

const LegacyPendulumExperiment = lazy(() =>
  import('../../../components/experiments/physics/SimplePendulumExperiment')
);

export default function SimplePendulumExperiment3D() {
  const { canRender3D } = useQuality();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lengthCm, setLengthCm] = useState(50);
  const [initialAngleDeg, setInitialAngleDeg] = useState(15);
  const [gravityKey, setGravityKey] = useState('earth');
  const [isRunning, setIsRunning] = useState(true);
  const [slowMo, setSlowMo] = useState(false);
  const [explainMode, setExplainMode] = useState(false);
  const [showVectors, setShowVectors] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);

  const [telemetry, setTelemetry] = useState({
    stopwatch: 0,
    thetaDeg: 15,
    cycles: 0,
    kePct: 0,
    pePct: 100,
    ke: 0,
    pe: 0,
  });
  const [tenCycleTimer, setTenCycleTimer] = useState({
    status: 'idle', // 'idle' | 'timing' | 'done'
    startCycles: 0,
    startTime: 0,
    measuredT10: null,
  });
  const [activePreset, setActivePreset] = useState('front');
  const [presetTrigger, setPresetTrigger] = useState(0);

  const [activeTermKey, setActiveTermKey] = useState(null);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const [selectedTaskIdx, setSelectedTaskIdx] = useState(0);
  const [userPredictions, setUserPredictions] = useState({});
  const [submittedTasks, setSubmittedTasks] = useState({});

  const [causeCaption, setCauseCaption] = useState('');
  const captionTimerRef = useRef(null);

  const [notebookRecords, setNotebookRecords] = useState([
    {
      id: 1,
      time: 'Initial',
      title: '3D Pendulum Apparatus Calibrated',
      detail: 'Length 50 cm on Earth (g = 9.80 m/s²), release amplitude 15°.',
      resultValue: 'T = 1.42 s',
    },
  ]);

  const gravity = PLANET_GRAVITIES[gravityKey] || PLANET_GRAVITIES.earth;
  const periodT0 = useMemo(() => smallAnglePeriod(lengthCm / 100, gravity.value), [lengthCm, gravity.value]);
  const periodExact = useMemo(
    () => largeAnglePeriodApprox(lengthCm / 100, gravity.value, initialAngleDeg),
    [lengthCm, gravity.value, initialAngleDeg]
  );
  const curveData = useMemo(() => buildPeriodLengthCurve(gravity.value), [gravity.value]);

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

  const handleTelemetryTick = useCallback(
    (next) => {
      setTelemetry(next);
      setTenCycleTimer((prev) => {
        if (prev.status !== 'timing') return prev;
        const completed = next.cycles - prev.startCycles;
        if (completed >= 10) {
          const t10 = Math.max(0.01, next.stopwatch - prev.startTime);
          return { ...prev, status: 'done', measuredT10: t10 };
        }
        return prev;
      });
    },
    []
  );

  const handleLengthChange = (newLen) => {
    const clamped = Math.max(10, Math.min(100, Math.round(newLen)));
    if (clamped === lengthCm) return;
    const nextT = smallAnglePeriod(clamped / 100, gravity.value);
    showCaption(`Length ${clamped > lengthCm ? '↑' : '↓'} ${clamped}cm → Period T = ${nextT.toFixed(2)}s (T ∝ √L)`);
    addNotebookEntry(
      `Length Adjusted: ${lengthCm}cm → ${clamped}cm`,
      `Period updated to ${nextT.toFixed(2)}s on ${gravity.name}.`,
      `L = ${clamped}cm, T = ${nextT.toFixed(2)}s`
    );
    setLengthCm(clamped);
  };

  const handleGravityChange = (nextKey) => {
    if (nextKey === gravityKey) return;
    const nextG = PLANET_GRAVITIES[nextKey];
    const nextT = smallAnglePeriod(lengthCm / 100, nextG.value);
    showCaption(`Gravity → ${nextG.name} (${nextG.value} m/s²) → T = ${nextT.toFixed(2)}s`);
    addNotebookEntry(
      `Gravity Changed: ${nextG.name}`,
      `g = ${nextG.value} m/s². Period is now ${nextT.toFixed(2)}s.`,
      `T = ${nextT.toFixed(2)}s`
    );
    setGravityKey(nextKey);
  };

  const handleAngleChange = (newDeg) => {
    const clamped = Math.max(5, Math.min(45, Math.round(newDeg)));
    if (clamped === initialAngleDeg) return;
    showCaption(
      clamped > 15
        ? `Amplitude ${clamped}° (>15°) → Exact RK4 period slightly exceeds small-angle T₀`
        : `Amplitude ${clamped}° → Isochronous small-angle regime`
    );
    addNotebookEntry(
      `Amplitude Changed: ${initialAngleDeg}° → ${clamped}°`,
      `Exact period ≈ ${largeAnglePeriodApprox(lengthCm / 100, gravity.value, clamped).toFixed(2)}s.`,
      `θ₀ = ${clamped}°`
    );
    setInitialAngleDeg(clamped);
    setResetSignal((s) => s + 1);
  };

  const handleBeatAction = useCallback((action) => {
    if (action === 'camera:front') {
      setActivePreset('front');
      setPresetTrigger((t) => t + 1);
    } else if (action === 'bob:release') {
      setIsRunning(true);
    }
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return;
      if (e.key === '1') {
        setActivePreset('front');
        setPresetTrigger((t) => t + 1);
      } else if (e.key === '2') {
        setActivePreset('side');
        setPresetTrigger((t) => t + 1);
      } else if (e.key === '3') {
        setActivePreset('top');
        setPresetTrigger((t) => t + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const taskScore = useMemo(() => {
    let correct = 0;
    PENDULUM_TASKS.forEach((tk) => {
      const right = tk.options.find((o) => o.isCorrect)?.id;
      if (userPredictions[tk.id] === right) correct += 1;
    });
    return { correct, total: PENDULUM_TASKS.length };
  }, [userPredictions]);

  const autoCompletedSteps = useMemo(() => {
    const done = [];
    if (tenCycleTimer.status === 'done') done.push(2);
    if (lengthCm >= 90) done.push(3);
    if (initialAngleDeg >= 30) done.push(4);
    if (gravityKey !== 'earth') done.push(5);
    if (Object.keys(submittedTasks).length === PENDULUM_TASKS.length) done.push(6);
    return done;
  }, [tenCycleTimer.status, lengthCm, initialAngleDeg, gravityKey, submittedTasks]);

  const proc = useProcedureStep({
    procedure: pendulumConfig.procedure,
    autoCompletedSteps,
  });

  const handleResetStep = useCallback(() => {
    setLengthCm(50);
    setInitialAngleDeg(15);
    setGravityKey('earth');
    setIsRunning(true);
    setResetSignal((s) => s + 1);
    setTenCycleTimer({ status: 'idle', startCycles: 0, startTime: 0, measuredT10: null });
    setActivePreset('front');
    setPresetTrigger((t) => t + 1);
  }, []);

  const executeReset = () => {
    setIsRunning(false);
    setResetSignal((s) => s + 1);
    setTelemetry({ stopwatch: 0, thetaDeg: initialAngleDeg, cycles: 0 });
    setActivePreset('front');
    setPresetTrigger((t) => t + 1);
    setNotebookRecords([
      {
        id: Date.now(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        title: 'Pendulum Reset',
        detail: `Stopwatch cleared and bob returned to ${initialAngleDeg}°.`,
        resultValue: `L = ${lengthCm}cm, T = ${periodT0.toFixed(2)}s`,
      },
    ]);
  };

  if (!canRender3D) {
    return (
      <div className="legacy-surface">
        <Suspense fallback={<div className="p-8 text-center text-xs">Loading 2D Classic Pendulum…</div>}>
          <LegacyPendulumExperiment />
        </Suspense>
      </div>
    );
  }

  const currentTask = PENDULUM_TASKS[selectedTaskIdx];
  const userOption = userPredictions[currentTask.id];
  const isSubmitted = submittedTasks[currentTask.id];
  const correctOption = currentTask.options.find((o) => o.isCorrect);

  const currentStateObject = {
    'Suspension Length': `${lengthCm} cm`,
    'Gravitational Field': `${gravity.value.toFixed(2)} m/s² (${gravity.name})`,
    'Release Amplitude': `${initialAngleDeg}°`,
    'Small-Angle Period (T₀)': `${periodT0.toFixed(2)} s`,
    'Exact Period (T)': `${periodExact.toFixed(2)} s`,
    lengthCm,
    g: gravity.value,
    timePeriod: periodExact,
    planet: gravity.name,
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
        terms={pendulumConfig.terms}
        applications={pendulumConfig.applications}
        laws={pendulumConfig.laws}
        title="Pendulum Mechanics Glossary"
        categoryLabel={pendulumConfig.categoryLabel}
      />

      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        experimentId="simple-pendulum"
        experimentTitle="Simple Pendulum 3D Lab"
        records={notebookRecords}
        onClearRecords={() => setNotebookRecords([])}
        currentState={currentStateObject}
        comparisonSchema={pendulumConfig.comparisonSchema}
      />

      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        config={pendulumConfig}
        reportBuilder={pendulumConfig.reportBuilder}
        reportState={{ taskScore, measurementsCount: notebookRecords.length }}
        onRetry={() => {
          setSubmittedTasks({});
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
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold leading-tight" style={{ color: 'var(--aurora-text)' }}>
              What to observe: <strong style={{ color: 'var(--accent-physics)' }}>T = 2π√(L/g)</strong> as string length or gravity changes
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LessonBeatsPlayer
            experimentId="simple-pendulum"
            beats={pendulumConfig.introBeats}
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
            onClick={() => setActiveTermKey('simple-pendulum')}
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
        procedure={pendulumConfig.procedure}
        currentStep={proc.currentStep}
        onStepChange={proc.setCurrentStep}
        completedStepIds={proc.completedStepIds}
        autoCompletedSteps={autoCompletedSteps}
        mode={proc.mode}
        onModeChange={proc.setMode}
        onResetStep={handleResetStep}
        takeaway={pendulumConfig.takeaway}
        onOpenReport={() => setIsCompletionOpen(true)}
        onOpenQuiz={() => document.getElementById('pendulum-tasks')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
        quizLabel="Go to Tasks"
      />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: 3D Stage & Controls */}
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
              {Object.entries(pendulumConfig.cameraPresets).map(([key, pr], i) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setActivePreset(key);
                    setPresetTrigger((t) => t + 1);
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    proc.activeControlHint === '1. Front View' && key === 'front' ? 'procedure-control-active' : ''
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
            </div>

            {/* Live Kinetic vs Potential Energy Bar + Vector Legend */}
            <div className="p-3 rounded-xl border space-y-2" style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)' }}>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold" style={{ color: '#5EEAD4' }}>
                  Kinetic Energy (Eₖ): {telemetry.kePct}%
                </span>
                <span className="text-[10px]" style={{ color: 'var(--aurora-text-muted)' }}>
                  Vectors: <strong style={{ color: '#5EEAD4' }}>v</strong> tangent • <strong style={{ color: '#FB7185' }}>a</strong> restoring
                </span>
                <span className="font-bold" style={{ color: '#F6B73C' }}>
                  Potential Energy (Eₚ): {telemetry.pePct}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full overflow-hidden flex border" style={{ borderColor: 'var(--aurora-border)' }}>
                <div
                  className="h-full transition-all duration-75"
                  style={{ width: `${telemetry.kePct}%`, backgroundColor: '#5EEAD4' }}
                />
                <div
                  className="h-full transition-all duration-75"
                  style={{ width: `${telemetry.pePct}%`, backgroundColor: '#F6B73C' }}
                />
              </div>
            </div>

            {/* Dedicated 10-Oscillation Stopwatch */}
            <div className="p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>
                  <Clock className="w-3.5 h-3.5" style={{ color: 'var(--accent-physics)' }} />
                  <span>10-Oscillation Lab Stopwatch</span>
                </div>
                <p className="text-[11px] font-mono mt-0.5" style={{ color: 'var(--aurora-text-muted)' }}>
                  {tenCycleTimer.status === 'idle' && 'Click Start to time 10 complete swings and reduce reaction error.'}
                  {tenCycleTimer.status === 'timing' &&
                    `Timing: ${Math.min(10, telemetry.cycles - tenCycleTimer.startCycles)} / 10 swings (${Math.max(0, telemetry.stopwatch - tenCycleTimer.startTime).toFixed(2)} s)`}
                  {tenCycleTimer.status === 'done' &&
                    `t₁₀ = ${tenCycleTimer.measuredT10.toFixed(2)} s → T_avg = ${(tenCycleTimer.measuredT10 / 10).toFixed(3)} s (theory ${periodExact.toFixed(3)} s)`}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {tenCycleTimer.status !== 'timing' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsRunning(true);
                      setTenCycleTimer({
                        status: 'timing',
                        startCycles: telemetry.cycles,
                        startTime: telemetry.stopwatch,
                        measuredT10: null,
                      });
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-slate-950 cursor-pointer ${
                      proc.activeControlHint === 'Start 10 Cycles' ? 'procedure-control-active' : ''
                    }`}
                    style={{ backgroundColor: 'var(--accent-physics)' }}
                  >
                    {tenCycleTimer.status === 'done' ? 'Re-time 10' : 'Start 10 Cycles'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTenCycleTimer({ status: 'idle', startCycles: 0, startTime: 0, measuredT10: null })}
                    className="px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer"
                    style={{ borderColor: 'var(--aurora-border)', color: 'var(--aurora-text-muted)' }}
                  >
                    Cancel
                  </button>
                )}
                {tenCycleTimer.status === 'done' && (
                  <button
                    type="button"
                    onClick={() =>
                      addNotebookEntry(
                        '10-Oscillation Timing Trial',
                        `L = ${lengthCm}cm on ${gravity.name}: t₁₀ = ${tenCycleTimer.measuredT10.toFixed(2)}s`,
                        `T_avg = ${(tenCycleTimer.measuredT10 / 10).toFixed(3)}s`
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer"
                    style={{ borderColor: '#5EEAD4', color: '#5EEAD4' }}
                  >
                    Log T_avg
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer"
                style={{
                  backgroundColor: isRunning ? 'var(--accent-physics)' : 'var(--sem-success)',
                  borderColor: 'var(--aurora-border)',
                  color: '#070B14',
                }}
              >
                {isRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isRunning ? 'Pause' : 'Release'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowVectors((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: showVectors ? 'rgba(94, 234, 212, 0.2)' : 'var(--aurora-bg)',
                  borderColor: showVectors ? '#5EEAD4' : 'var(--aurora-border)',
                  color: showVectors ? '#5EEAD4' : 'var(--aurora-text-muted)',
                }}
              >
                <span>Vectors (v, a)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSlowMo((v) => !v);
                  setExplainMode((v) => !v);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: slowMo ? 'var(--accent-chemistry)' : 'var(--aurora-bg)',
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
              lengthCm={lengthCm}
              initialAngleDeg={initialAngleDeg}
              gravityValue={gravity.value}
              isRunning={isRunning}
              slowMo={slowMo}
              explainMode={explainMode}
              showVectors={showVectors}
              resetSignal={resetSignal}
              onTelemetryTick={handleTelemetryTick}
              activePreset={activePreset}
              presetTrigger={presetTrigger}
            />
            {causeCaption && (
              <div className="absolute top-3 left-3 z-20 pointer-events-none">
                <CauseEffectBanner caption={causeCaption} />
              </div>
            )}
            <div className="sr-only" aria-live="polite">
              Pendulum length {lengthCm} cm, gravity {gravity.name}, period {periodExact.toFixed(2)} seconds.
            </div>
          </div>

          <div className="p-4 space-y-4 border-t" style={{ borderColor: 'var(--aurora-border)' }}>
            {/* Telemetry Readouts */}
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Period (T)', val: `${periodExact.toFixed(2)} s`, color: 'var(--accent-physics)' },
                { label: 'Stopwatch', val: `${telemetry.stopwatch.toFixed(1)} s`, color: 'var(--accent-chemistry)' },
                { label: 'Angle (θ)', val: `${telemetry.thetaDeg.toFixed(1)}°`, color: 'var(--aurora-text)' },
                { label: 'Cycles', val: `${telemetry.cycles}`, color: 'var(--sem-success)' },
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

            {/* Live Kinetic vs Potential Energy Bar + Vector Legend */}
            <div className="p-3 rounded-xl border space-y-2" style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)' }}>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold" style={{ color: '#5EEAD4' }}>
                  Kinetic Energy (Eₖ): {telemetry.kePct}%
                </span>
                <span className="text-[10px]" style={{ color: 'var(--aurora-text-muted)' }}>
                  Vectors: <strong style={{ color: '#5EEAD4' }}>v</strong> tangent • <strong style={{ color: '#FB7185' }}>a</strong> restoring
                </span>
                <span className="font-bold" style={{ color: '#F6B73C' }}>
                  Potential Energy (Eₚ): {telemetry.pePct}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full overflow-hidden flex border" style={{ borderColor: 'var(--aurora-border)' }}>
                <div
                  className="h-full transition-all duration-75"
                  style={{ width: `${telemetry.kePct}%`, backgroundColor: '#5EEAD4' }}
                />
                <div
                  className="h-full transition-all duration-75"
                  style={{ width: `${telemetry.pePct}%`, backgroundColor: '#F6B73C' }}
                />
              </div>
            </div>

            {/* Dedicated 10-Oscillation Stopwatch */}
            <div className="p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>
                  <Clock className="w-3.5 h-3.5" style={{ color: 'var(--accent-physics)' }} />
                  <span>10-Oscillation Lab Stopwatch</span>
                </div>
                <p className="text-[11px] font-mono mt-0.5" style={{ color: 'var(--aurora-text-muted)' }}>
                  {tenCycleTimer.status === 'idle' && 'Click Start to time 10 complete swings and reduce reaction error.'}
                  {tenCycleTimer.status === 'timing' &&
                    `Timing: ${Math.min(10, telemetry.cycles - tenCycleTimer.startCycles)} / 10 swings (${Math.max(0, telemetry.stopwatch - tenCycleTimer.startTime).toFixed(2)} s)`}
                  {tenCycleTimer.status === 'done' &&
                    `t₁₀ = ${tenCycleTimer.measuredT10.toFixed(2)} s → T_avg = ${(tenCycleTimer.measuredT10 / 10).toFixed(3)} s (theory ${periodExact.toFixed(3)} s)`}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {tenCycleTimer.status !== 'timing' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsRunning(true);
                      setTenCycleTimer({
                        status: 'timing',
                        startCycles: telemetry.cycles,
                        startTime: telemetry.stopwatch,
                        measuredT10: null,
                      });
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-slate-950 cursor-pointer ${
                      proc.activeControlHint === 'Start 10 Cycles' ? 'procedure-control-active' : ''
                    }`}
                    style={{ backgroundColor: 'var(--accent-physics)' }}
                  >
                    {tenCycleTimer.status === 'done' ? 'Re-time 10' : 'Start 10 Cycles'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTenCycleTimer({ status: 'idle', startCycles: 0, startTime: 0, measuredT10: null })}
                    className="px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer"
                    style={{ borderColor: 'var(--aurora-border)', color: 'var(--aurora-text-muted)' }}
                  >
                    Cancel
                  </button>
                )}
                {tenCycleTimer.status === 'done' && (
                  <button
                    type="button"
                    onClick={() =>
                      addNotebookEntry(
                        '10-Oscillation Timing Trial',
                        `L = ${lengthCm}cm on ${gravity.name}: t₁₀ = ${tenCycleTimer.measuredT10.toFixed(2)}s`,
                        `T_avg = ${(tenCycleTimer.measuredT10 / 10).toFixed(3)}s`
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer"
                    style={{ borderColor: '#5EEAD4', color: '#5EEAD4' }}
                  >
                    Log T_avg
                  </button>
                )}
              </div>
            </div>

            {/* Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="pendulum-length" className="font-bold" style={{ color: 'var(--aurora-text)' }}>
                    String Length (cm)
                  </label>
                  <span className="font-bold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-physics)' }}>
                    {lengthCm} cm
                  </span>
                </div>
                <input
                  id="pendulum-length"
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={lengthCm}
                  onChange={(e) => handleLengthChange(Number(e.target.value))}
                  aria-label="String length in centimeters"
                  className={`w-full accent-amber-400 cursor-pointer rounded ${
                    proc.activeControlHint === 'String Length (cm)' ? 'procedure-control-active' : ''
                  }`}
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="pendulum-angle" className="font-bold" style={{ color: 'var(--aurora-text)' }}>
                    Release Angle (θ₀)
                  </label>
                  <span className="font-bold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-chemistry)' }}>
                    {initialAngleDeg}°
                  </span>
                </div>
                <input
                  id="pendulum-angle"
                  type="range"
                  min="5"
                  max="45"
                  step="1"
                  value={initialAngleDeg}
                  onChange={(e) => handleAngleChange(Number(e.target.value))}
                  aria-label="Release angle in degrees"
                  className={`w-full accent-teal-400 cursor-pointer rounded ${
                    proc.activeControlHint === 'Release Angle (θ₀)' ? 'procedure-control-active' : ''
                  }`}
                />
              </div>
            </div>

            {/* Gravity Selector */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>
                Gravity Environment:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {Object.values(PLANET_GRAVITIES).map((gItem) => (
                  <button
                    key={gItem.id}
                    type="button"
                    onClick={() => handleGravityChange(gItem.id)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer ${
                      proc.activeControlHint === 'Moon (1.62)' && gItem.id === 'moon' ? 'procedure-control-active' : ''
                    }`}
                    style={{
                      backgroundColor: gravityKey === gItem.id ? 'var(--accent-physics)' : 'var(--aurora-pill-bg)',
                      borderColor: gravityKey === gItem.id ? 'var(--accent-physics)' : 'var(--aurora-border)',
                      color: gravityKey === gItem.id ? '#070B14' : 'var(--aurora-text)',
                    }}
                  >
                    {gItem.name.split(' ')[0]} ({gItem.value})
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Period vs Length Graph + Predict First + Tasks */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          <div className="aurora-card rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--aurora-text)' }}>
                Period (T) vs String Length (L)
              </h3>
              <span className="text-[11px] font-mono" style={{ color: 'var(--accent-physics)' }}>
                {gravity.name}
              </span>
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={curveData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--aurora-border)" />
                  <XAxis
                    dataKey="lengthCm"
                    tick={{ fill: 'var(--aurora-text-muted)', fontSize: 11 }}
                    unit="cm"
                  />
                  <YAxis tick={{ fill: 'var(--aurora-text-muted)', fontSize: 11 }} unit="s" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--aurora-surface)',
                      borderColor: 'var(--aurora-border)',
                      color: 'var(--aurora-text)',
                      fontSize: '11px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="period"
                    stroke="var(--accent-physics)"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: 'var(--accent-chemistry)' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <PredictFirstPrompt
            question="If you quadruple string length from 25 cm to 100 cm on Earth, what happens to the time period?"
            correctChoice="up"
            reason="Because T ∝ √L, quadrupling the length doubles the time period (√4 = 2×)."
            onResult={({ isCorrect }) =>
              addNotebookEntry(
                'Predict-First Check (Pendulum)',
                'Predicted period response to 4× length increase.',
                isCorrect ? 'Correct ✓' : 'Reviewed'
              )
            }
          />

          {/* Guided Tasks */}
          <div id="pendulum-tasks" className="aurora-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-physics)' }}>
                Guided Tasks ({Object.keys(submittedTasks).length}/{PENDULUM_TASKS.length})
              </span>
              <div className="flex gap-1">
                {PENDULUM_TASKS.map((tk, idx) => (
                  <button
                    key={tk.id}
                    type="button"
                    onClick={() => setSelectedTaskIdx(idx)}
                    className="w-7 h-7 rounded-lg border text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor: selectedTaskIdx === idx ? 'var(--accent-physics)' : 'var(--aurora-pill-bg)',
                      borderColor: 'var(--aurora-border)',
                      color: selectedTaskIdx === idx ? '#070B14' : 'var(--aurora-text)',
                    }}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs font-semibold" style={{ color: 'var(--aurora-text)' }}>
              {currentTask.prompt}
            </p>

            <div className="space-y-1.5">
              {currentTask.options.map((opt) => {
                const picked = userOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      !isSubmitted &&
                      setUserPredictions((prev) => ({ ...prev, [currentTask.id]: opt.id }))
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
                  if (currentTask.targetLength) setLengthCm(currentTask.targetLength);
                  if (currentTask.targetGravity) setGravityKey(currentTask.targetGravity);
                  if (currentTask.targetAngle) setInitialAngleDeg(currentTask.targetAngle);
                  setResetSignal((s) => s + 1);
                  setIsRunning(true);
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
                  const updated = { ...submittedTasks, [currentTask.id]: true };
                  setSubmittedTasks(updated);
                  const ok = userOption === correctOption?.id;
                  addNotebookEntry(
                    `Task ${currentTask.id} Submitted`,
                    `${ok ? 'Correct' : 'Revised'}: ${currentTask.explanation}`,
                    ok ? 'Verified ✓' : 'Reviewed'
                  );
                  if (Object.keys(updated).length === PENDULUM_TASKS.length) {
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
        message={`Length ${lengthCm} cm, Angle ${initialAngleDeg} degrees, ${gravityObj.name} gravity, Period ${theoreticalPeriod.toFixed(2)} seconds`}
      />
    </div>
  );
}
