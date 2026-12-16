import { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import {
  Compass,
  Power,
  RotateCcw,
  BookMarked,
  Maximize2,
  Minimize2,
  Eye,
  Layers,
  Award,
  Gauge,
  Camera,
  BookOpen,
} from 'lucide-react';
import Scene3D from './Scene3D';
import { clampIncidentAngle, isReflectionTargetHit } from './model';
import ConceptLens from '../../../core3d/ConceptLens';
import WavefrontViewCanvas from '../WavefrontViewCanvas';
import { reflectionConfig } from '../../../learning/configs/reflectionConfig';
import ExperimentGuidePanel from '../../../learning/GuidePanel/ExperimentGuidePanel';
import LabAssistantPanel from '../../../learning/LabAssistant/LabAssistantPanel';
import TermExplanationModal from '../../../learning/TermExplanation/TermExplanationModal';
import LabNotebookModal from '../../../learning/LabNotebook/LabNotebookModal';
import CompletionReportModal from '../../../learning/CompletionReport/CompletionReportModal';
import ResetConfirmationModal from '../../../learning/ResetConfirmationModal';
import LessonBeatsPlayer from '../../../learning/LessonBeats/LessonBeatsPlayer';
import CauseEffectBanner from '../../../learning/CauseEffectBanner';
import PredictFirstPrompt from '../../../learning/PredictFirst/PredictFirstPrompt';
import LiveReadoutRegion from '../../../learning/LiveReadoutRegion';
import ProcedureBar from '../../../learning/ProcedureBar/ProcedureBar';
import { useProcedureStep } from '../../../learning/ProcedureBar/useProcedureStep';
import { useQuality } from '../../../core3d/hooks/useQuality';

function LegacyReflection2DFallback({ angle, laserPower, targetHit }) {
  const rad = (angle * Math.PI) / 180;
  const r = 110;
  const cx = 200;
  const cy = 200;
  const ix = cx - r * Math.sin(rad);
  const iy = cy - r * Math.cos(rad);
  const rx = cx + r * Math.sin(rad);
  const ry = cy - r * Math.cos(rad);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4" style={{ backgroundColor: 'var(--aurora-bg)' }}>
      <p className="text-[11px] mb-2" style={{ color: 'var(--aurora-text-muted)' }}>
        2D Optics Classic View (WebGL2 disabled or 2D Classic active)
      </p>
      <svg viewBox="0 0 400 240" className="w-full max-w-md h-auto">
        <rect x="40" y="200" width="320" height="10" rx="3" fill="#C89B3C" />
        <line x1={cx} y1="30" x2={cx} y2="200" stroke="#7DD3FC" strokeDasharray="4 4" strokeWidth="1.5" />
        {laserPower && (
          <>
            <line x1={ix} y1={iy} x2={cx} y2={cy} stroke="#5EEAD4" strokeWidth="3" />
            <line x1={cx} y1={cy} x2={rx} y2={ry} stroke="#F6B73C" strokeWidth="3" />
          </>
        )}
        <circle cx={cx + r * Math.sin((55 * Math.PI) / 180)} cy={cy - r * Math.cos((55 * Math.PI) / 180)} r="7" fill={targetHit ? '#4ADE80' : '#475569'} />
        <text x={cx - 48} y="135" fill="#5EEAD4" fontSize="12" fontWeight="bold">∠i = {angle}°</text>
        <text x={cx + 14} y="135" fill="#F6B73C" fontSize="12" fontWeight="bold">∠r = {angle}°</text>
      </svg>
    </div>
  );
}

export default function ReflectionExperiment3D() {
  const { canRender3D } = useQuality();
  const [experimentMode, setExperimentMode] = useState('guided');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [angle, setAngle] = useState(45);
  const [currentStep, setCurrentStep] = useState(1);
  const [laserPower, setLaserPower] = useState(true);
  const [preConceptAnswer, setPreConceptAnswer] = useState(null);
  const [predictionAnswer, setPredictionAnswer] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizCompleted, setQuizCompleted] = useState(false);

  // 3D Stage & Pedagogical Toggles
  const [showNormal, setShowNormal] = useState(true);
  const [showAngles, setShowAngles] = useState(true);
  const [showCoplanarPlane, setShowCoplanarPlane] = useState(false);
  const [showProtractor] = useState(true);
  const [slowMo, setSlowMo] = useState(false);
  const [explainMode, setExplainMode] = useState(false);
  const [activePreset, setActivePreset] = useState('student');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [causeCaption, setCauseCaption] = useState('');
  const captionTimerRef = useRef(null);

  // Modals
  const [activeTermKey, setActiveTermKey] = useState(null);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const [notebookRecords, setNotebookRecords] = useState([
    {
      id: 1,
      time: 'Initial',
      title: '3D Optics Bench Initialized',
      detail: 'Plane mirror positioned at origin with normal line at 90°. Laser incident at 45°.',
      resultValue: '∠i = 45°, ∠r = 45° (∠i = ∠r)',
    },
  ]);

  const prevAngleRef = useRef(45);
  const targetAngle = 55;
  const targetHit = isReflectionTargetHit(angle, targetAngle, laserPower);

  const autoCompletedSteps = useMemo(() => {
    const done = [];
    if (preConceptAnswer) done.push(2);
    if (targetHit) done.push(5);
    if (showCoplanarPlane) done.push(7);
    if (quizCompleted) done.push(8);
    return done;
  }, [preConceptAnswer, targetHit, showCoplanarPlane, quizCompleted]);

  const proc = useProcedureStep({
    procedure: reflectionConfig.procedure,
    controlledStep: currentStep,
    onStepChange: setCurrentStep,
    controlledMode: experimentMode,
    onModeChange: setExperimentMode,
    autoCompletedSteps,
  });

  const handleResetStep = useCallback(() => {
    setAngle(45);
    prevAngleRef.current = 45;
    setLaserPower(true);
    setShowNormal(true);
    setShowCoplanarPlane(false);
    setActivePreset('student');
    setPresetTrigger((t) => t + 1);
  }, []);

  const showCaption = useCallback((text) => {
    setCauseCaption(text);
    if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
    captionTimerRef.current = setTimeout(() => setCauseCaption(''), 2500);
  }, []);

  const addNotebookEntry = useCallback((title, detail, resultValue) => {
    const entry = {
      id: Date.now(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      title,
      detail,
      resultValue,
    };
    setNotebookRecords((prev) => [entry, ...prev.slice(0, 49)]);
  }, []);

  const handleAngleChange = useCallback(
    (newAngle) => {
      const clamped = clampIncidentAngle(newAngle);
      const prev = prevAngleRef.current;
      if (clamped === prev) return;

      const delta = clamped - prev;
      const sign = delta > 0 ? `+${delta}` : `${delta}`;
      showCaption(
        clamped === targetAngle
          ? '∠i = 55° → ∠r = 55° (Target Sensor Hit!)'
          : `Incident ∠i ${delta > 0 ? '↑' : '↓'} ${clamped}° → Reflected ∠r = ${clamped}°`
      );
      addNotebookEntry(
        `Angle Adjusted: ${prev}° → ${clamped}° (${sign}°)`,
        `By the 1st Law of Reflection (∠i = ∠r), reflected ray aligns to ${clamped}°.`,
        `∠i = ${clamped}°, ∠r = ${clamped}°`
      );
      prevAngleRef.current = clamped;
      setAngle(clamped);
    },
    [addNotebookEntry, showCaption]
  );

  const handleToggleLaser = () => {
    const next = !laserPower;
    setLaserPower(next);
    showCaption(next ? 'Laser ON → tracing incident & reflected rays' : 'Laser OFF → standby');
    addNotebookEntry(
      `Laser Source ${next ? 'Powered ON' : 'Powered OFF'}`,
      `532nm laser diode ${next ? 'active' : 'suspended'}.`,
      next ? 'Laser Active' : 'Standby'
    );
  };

  const handleBeatAction = useCallback((action) => {
    if (action === 'camera:cinematic') {
      setActivePreset('cinematic');
      setPresetTrigger((t) => t + 1);
    } else if (action === 'camera:student') {
      setActivePreset('student');
      setPresetTrigger((t) => t + 1);
    } else if (action === 'laser:on') {
      setLaserPower(true);
    } else if (action === 'normal:highlight') {
      setShowNormal(true);
      setShowAngles(true);
    }
  }, []);

  // Keyboard shortcuts 1-3 for camera presets
  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return;
      if (e.key === '1') {
        setActivePreset('student');
        setPresetTrigger((t) => t + 1);
      } else if (e.key === '2') {
        setActivePreset('topdown');
        setPresetTrigger((t) => t + 1);
      } else if (e.key === '3') {
        setActivePreset('cinematic');
        setPresetTrigger((t) => t + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const quizScore = useMemo(() => {
    const quizStep = reflectionConfig.steps.find((s) => s.id === 8);
    if (!quizStep?.quizQuestions) return { correct: 0, total: 3 };
    let correct = 0;
    quizStep.quizQuestions.forEach((q) => {
      const right = q.options.find((o) => o.isCorrect)?.id;
      if (quizAnswers[q.id] === right) correct += 1;
    });
    return { correct, total: quizStep.quizQuestions.length };
  }, [quizAnswers]);

  const handleQuizCompleted = useCallback(
    (completed) => {
      setQuizCompleted(completed);
      if (completed) {
        addNotebookEntry(
          'Optics Mastery Quiz Completed',
          `Scored ${quizScore.correct}/${quizScore.total} on the Laws of Reflection assessment.`,
          'Evaluation Completed'
        );
        setTimeout(() => setIsCompletionOpen(true), 900);
      }
    },
    [addNotebookEntry, quizScore]
  );

  const executeReset = () => {
    setAngle(45);
    prevAngleRef.current = 45;
    setCurrentStep(1);
    setLaserPower(true);
    setPreConceptAnswer(null);
    setPredictionAnswer(null);
    setQuizAnswers({});
    setQuizCompleted(false);
    setActivePreset('student');
    setPresetTrigger((t) => t + 1);
    setNotebookRecords([
      {
        id: Date.now(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        title: '3D Optics Bench Re-calibrated',
        detail: 'Laser reset to 45°, normal at 90°, instructions reset to Step 1.',
        resultValue: '∠i = 45°, ∠r = 45°',
      },
    ]);
  };

  const currentStateObject = {
    'Angle of Incidence (∠i)': `${angle}°`,
    'Angle of Reflection (∠r)': `${angle}°`,
    'Deviation Angle (δ)': `${180 - 2 * angle}°`,
    'Laser Status': laserPower ? 'ACTIVE (ON)' : 'STANDBY (OFF)',
    'Target Sensor (55°)': targetHit ? 'SENSOR HIT (ALIGNED)' : 'NOT ALIGNED',
    angle,
  };

  return (
    <div
      className={`w-full flex flex-col space-y-4 ${
        isFullscreen ? 'fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6' : 'relative'
      }`}
      style={isFullscreen ? { backgroundColor: 'var(--aurora-bg)' } : undefined}
    >
      <TermExplanationModal activeTermKey={activeTermKey} onClose={() => setActiveTermKey(null)} />

      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        experimentId="reflection-of-light"
        experimentTitle="Reflection of Light 3D Optics Lab"
        records={notebookRecords}
        onClearRecords={() => setNotebookRecords([])}
        currentState={currentStateObject}
        comparisonSchema={reflectionConfig.comparisonSchema}
      />

      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        config={reflectionConfig}
        reportBuilder={reflectionConfig.reportBuilder}
        reportState={{ quizScore, measurementsCount: notebookRecords.length }}
        onRetry={() => {
          setQuizAnswers({});
          setQuizCompleted(false);
          setCurrentStep(8);
        }}
        onSwitchFreeMode={() => setExperimentMode('free')}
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
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold leading-tight" style={{ color: 'var(--aurora-text)' }}>
              What to observe: <strong style={{ color: 'var(--accent-physics)' }}>∠i = ∠r</strong> relative to the 90° Normal line
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LessonBeatsPlayer
            experimentId="reflection-of-light"
            beats={reflectionConfig.introBeats}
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
            className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border text-xs font-bold cursor-pointer ${
              proc.activeControlHint === 'Report' ? 'procedure-control-active' : ''
            }`}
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
              notebookRecords.length > 1 ? setIsResetConfirmOpen(true) : executeReset()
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
        procedure={reflectionConfig.procedure}
        currentStep={proc.currentStep}
        onStepChange={proc.setCurrentStep}
        completedStepIds={proc.completedStepIds}
        autoCompletedSteps={autoCompletedSteps}
        mode={proc.mode}
        onModeChange={proc.setMode}
        onResetStep={handleResetStep}
        takeaway={reflectionConfig.takeaway}
        onOpenReport={() => setIsCompletionOpen(true)}
        onOpenQuiz={() => {
          setExperimentMode('guided');
          setCurrentStep(8);
        }}
        quizLabel="Go to Quiz"
      />

      {/* Main 3-Column Grid (Guide + 3D Bench + Assistant) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {experimentMode === 'guided' && (
          <div className="xl:col-span-3 min-h-[420px]">
            <ExperimentGuidePanel
              config={reflectionConfig}
              currentStep={currentStep}
              setCurrentStep={setCurrentStep}
              targetHit={targetHit}
              quizCompleted={quizCompleted}
              onReset={() => setIsResetConfirmOpen(true)}
              onOpenGuide={() => setActiveTermKey('first-law')}
              onSelectTerm={(k) => setActiveTermKey(k)}
            />
          </div>
        )}

        {/* Center 3D Optics Bench */}
        <div
          className={`${
            experimentMode === 'guided' ? 'xl:col-span-6' : 'xl:col-span-12'
          } aurora-card rounded-2xl flex flex-col overflow-hidden`}
        >
          {/* Camera Presets & Stage Controls */}
          <div
            className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
            }}
          >
            <div className="flex items-center gap-1.5 flex-wrap">
              <Camera className="w-3.5 h-3.5" style={{ color: 'var(--accent-physics)' }} />
              {Object.entries(reflectionConfig.cameraPresets).map(([key, pr], i) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setActivePreset(key);
                    setPresetTrigger((t) => t + 1);
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    proc.activeControlHint === 'Student View' && key === 'student' ? 'procedure-control-active' : ''
                  }`}
                  style={{
                    backgroundColor: activePreset === key ? 'var(--accent-physics)' : 'var(--aurora-bg)',
                    borderColor: activePreset === key ? 'var(--accent-physics)' : 'var(--aurora-border)',
                    color: activePreset === key ? '#070B14' : 'var(--aurora-text)',
                  }}
                  title={`Shortcut ${i + 1}`}
                >
                  {i + 1}. {pr.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setActivePreset('student');
                  setPresetTrigger((t) => t + 1);
                }}
                className="px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--aurora-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: 'var(--aurora-text-muted)',
                }}
              >
                Reset View
              </button>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={handleToggleLaser}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer"
                style={{
                  backgroundColor: laserPower ? 'var(--sem-success)' : 'var(--aurora-bg)',
                  borderColor: laserPower ? 'var(--sem-success)' : 'var(--aurora-border)',
                  color: laserPower ? '#070B14' : 'var(--aurora-text)',
                }}
              >
                <Power className="w-3 h-3" />
                <span>{laserPower ? 'Laser ON' : 'Laser OFF'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCoplanarPlane((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                  proc.activeControlHint === 'Coplanar' ? 'procedure-control-active' : ''
                }`}
                style={{
                  backgroundColor: showCoplanarPlane ? 'var(--accent-chemistry)' : 'var(--aurora-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: showCoplanarPlane ? '#070B14' : 'var(--aurora-text)',
                }}
              >
                <Layers className="w-3 h-3" />
                <span>Coplanar</span>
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

          {/* 3D Viewport */}
          <div className="relative h-[380px] sm:h-[430px] w-full">
            <Scene3D
              angle={angle}
              onAngleChange={handleAngleChange}
              laserPower={laserPower}
              targetAngle={targetAngle}
              targetHit={targetHit}
              showNormal={showNormal}
              showAngles={showAngles}
              showCoplanarPlane={showCoplanarPlane}
              showProtractor={showProtractor}
              explainMode={explainMode}
              slowMo={slowMo}
              activePreset={activePreset}
              presetTrigger={presetTrigger}
              fallback={
                <LegacyReflection2DFallback
                  angle={angle}
                  laserPower={laserPower}
                  targetHit={targetHit}
                />
              }
            />

            {causeCaption && (
              <div className="absolute top-3 left-3 z-20 pointer-events-none">
                <CauseEffectBanner caption={causeCaption} />
              </div>
            )}

            {/* Screen-reader live readout */}
            <div className="sr-only" aria-live="polite">
              Angle of incidence {angle} degrees, angle of reflection {angle} degrees.
            </div>
          </div>

          {/* Controls & Live Telemetry */}
          <div className="p-4 space-y-4 border-t" style={{ borderColor: 'var(--aurora-border)' }}>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl border" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
                <span className="text-[10px] uppercase font-bold block" style={{ color: 'var(--aurora-text-muted)' }}>
                  Incident (∠i)
                </span>
                <span className="text-lg font-extrabold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-physics-ray)' }}>
                  {angle}°
                </span>
              </div>
              <div className="p-2.5 rounded-xl border" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
                <span className="text-[10px] uppercase font-bold block" style={{ color: 'var(--aurora-text-muted)' }}>
                  Reflected (∠r)
                </span>
                <span className="text-lg font-extrabold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-physics)' }}>
                  {angle}°
                </span>
              </div>
              <div className="p-2.5 rounded-xl border" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
                <span className="text-[10px] uppercase font-bold block" style={{ color: 'var(--aurora-text-muted)' }}>
                  Deviation (δ)
                </span>
                <span className="text-lg font-extrabold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text)' }}>
                  {180 - 2 * angle}°
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="reflection-angle-slider" className="font-bold" style={{ color: 'var(--aurora-text)' }}>
                  Angle of Incidence (degrees from Normal)
                </label>
                <span className="font-bold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-physics)' }}>
                  {angle}°
                </span>
              </div>
              <input
                id="reflection-angle-slider"
                type="range"
                min="0"
                max="85"
                step="1"
                value={angle}
                onChange={(e) => handleAngleChange(Number(e.target.value))}
                aria-label="Angle of incidence in degrees"
                className={`w-full accent-amber-400 cursor-pointer rounded ${
                  proc.activeControlHint === 'Angle of Incidence (degrees from Normal)' ? 'procedure-control-active' : ''
                }`}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {[0, 30, 45, 55, 60, 75].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handleAngleChange(p)}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer ${
                        proc.activeControlHint === `${p}°` ? 'procedure-control-active' : ''
                      }`}
                      style={{
                        backgroundColor: angle === p ? 'var(--accent-physics)' : 'var(--aurora-pill-bg)',
                        borderColor: angle === p ? 'var(--accent-physics)' : 'var(--aurora-border)',
                        color: angle === p ? '#070B14' : 'var(--aurora-text)',
                      }}
                    >
                      {p}°
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNormal((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs cursor-pointer ${
                      proc.activeControlHint === 'Normal On' ? 'procedure-control-active' : ''
                    }`}
                    style={{
                      backgroundColor: 'var(--aurora-pill-bg)',
                      borderColor: 'var(--aurora-border)',
                      color: 'var(--aurora-text)',
                    }}
                  >
                    <Eye className="w-3 h-3" />
                    <span>{showNormal ? 'Normal On' : 'Normal Off'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTermKey('first-law')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--aurora-pill-bg)',
                      borderColor: 'var(--aurora-border)',
                      color: 'var(--accent-chemistry)',
                    }}
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>Glossary</span>
                  </button>
                </div>
              </div>
            </div>

            <PredictFirstPrompt
              question="If you increase the angle of incidence from 30° to 60°, what happens to the angle of reflection?"
              correctChoice="up"
              reason="By the First Law of Reflection (∠i = ∠r), increasing ∠i causes ∠r to increase by the exact same amount."
              onResult={({ isCorrect }) =>
                addNotebookEntry(
                  'Predict-First Check (Reflection)',
                  'Predicted reflected angle response when incident angle increases.',
                  isCorrect ? 'Correct ✓' : 'Reviewed'
                )
              }
            />

            <ConceptLens
              title="What's happening inside?"
              badge="Wavefront View"
              summary="Each flat wavefront reflects off the mirror symmetrically, keeping wavelength λ and speed v = c/n constant."
            >
              <WavefrontViewCanvas mode="reflection" incidentDeg={angle} refractedDeg={angle} n1={1.0} n2={1.0} />
              <div
                className="px-3 py-2 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs font-mono"
                style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)' }}
              >
                <span style={{ color: 'var(--aurora-text)' }}>
                  <strong style={{ color: 'var(--accent-physics)' }}>θᵢ = θᵣ</strong>
                  <span className="ml-2" style={{ color: 'var(--aurora-text-muted)' }}>
                    {angle}° = {angle}°
                  </span>
                </span>
                <span style={{ color: '#5EEAD4' }}>v = 3.00 × 10⁸ m/s</span>
              </div>
            </ConceptLens>

            {!canRender3D && (
              <p className="text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
                Showing 2D Classic fallback (switch 2D Classic off in Settings if your device supports WebGL2).
              </p>
            )}
          </div>
        </div>

        {experimentMode === 'guided' && (
          <div className="xl:col-span-3 min-h-[420px]">
            <LabAssistantPanel
              config={reflectionConfig}
              currentStep={currentStep}
              setCurrentStep={setCurrentStep}
              angle={angle}
              laserPower={laserPower}
              targetHit={targetHit}
              preConceptAnswer={preConceptAnswer}
              setPreConceptAnswer={setPreConceptAnswer}
              predictionAnswer={predictionAnswer}
              setPredictionAnswer={setPredictionAnswer}
              quizAnswers={quizAnswers}
              setQuizAnswers={setQuizAnswers}
              quizCompleted={quizCompleted}
              setQuizCompleted={handleQuizCompleted}
              onReset={executeReset}
              onOpenGuide={() => setActiveTermKey('first-law')}
              onSelectTerm={(k) => setActiveTermKey(k)}
            />
          </div>
        )}
      </div>

      <LiveReadoutRegion
        message={`Incident angle ${angle} degrees, reflected angle ${angle} degrees${targetHit ? ', Target sensor hit!' : ''}`}
      />
    </div>
  );
}
