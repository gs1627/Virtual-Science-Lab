import { lazy, Suspense, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Droplets,
  Filter,
  Flame,
  RotateCcw,
  BookMarked,
  Award,
  BookOpen,
  Camera,
  Lock,
  CheckCircle2,
} from 'lucide-react';
import Scene3D from './Scene3D';
import { SEPARATION_STEPS, canPerformSeparationStep, getStageProgressIndex } from './model';
import LabSafetyOverlay from '../LabSafetyOverlay';
import { separationConfig } from '../../../learning/configs/chemistryConfigs';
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

const LegacySeparationExperiment = lazy(() =>
  import('../../../components/experiments/chemistry/SeparationExperiment')
);

const SEPARATION_BEATS = [
  { at: 0, duration: 850, action: 'dissolve', caption: 'Water dissolves ionic NaCl while silica sand stays insoluble.' },
  { at: 850, duration: 850, action: 'filter', caption: 'Porous filter paper traps sand residue and lets saltwater filtrate drip through.' },
  { at: 1700, duration: 800, action: 'evaporate', caption: 'Heating boils away water vapor, crystallizing pure salt in the dish.' },
];

export default function SeparationExperiment3D() {
  const { canRender3D } = useQuality();

  const [stage, setStage] = useState('initial');
  const [crystalGrowth, setCrystalGrowth] = useState(0);
  const [activePreset, setActivePreset] = useState('bench');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [caption, setCaption] = useState('');
  const captionTimerRef = useRef(null);
  const timersRef = useRef([]);

  const [activeTermKey, setActiveTermKey] = useState(null);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [notebookRecords, setNotebookRecords] = useState([
    {
      id: 1,
      time: 'Initial',
      title: 'Sand + Salt Mixture Prepared',
      detail: 'Dry SiO₂ sand + NaCl crystals weighed in dissolving beaker.',
      resultValue: '0 / 3 stages',
    },
  ]);

  useEffect(() => {
    const timers = timersRef.current;
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const presetKeys = { 1: 'bench', 2: 'filtration', 3: 'evaporation' };
      if (presetKeys[e.key]) {
        setActivePreset(presetKeys[e.key]);
        setPresetTrigger((n) => n + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      timers.forEach((t) => clearTimeout(t));
      if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
    };
  }, []);

  const showCaption = useCallback((text) => {
    setCaption(text);
    if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
    captionTimerRef.current = setTimeout(() => setCaption(''), 2800);
  }, []);

  const addNotebookEntry = useCallback((stageTitle, detail, resultValue) => {
    setNotebookRecords((prev) => [
      {
        id: Date.now(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        stage: stageTitle,
        title: stageTitle,
        detail,
        resultValue,
      },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const handleAction = (stepId) => {
    const check = canPerformSeparationStep(stage, stepId);
    if (!check.allowed) {
      showCaption(check.reason);
      return;
    }

    if (stepId === 'dissolve') {
      setStage('stirring');
      setActivePreset('bench');
      setPresetTrigger((n) => n + 1);
      showCaption('Adding water & stirring — NaCl ions dissolve into solution...');
      const t = setTimeout(() => {
        setStage('dissolved');
        showCaption('Salt dissolved! Insoluble sand settled at the bottom.');
        addNotebookEntry('Stage 1: Dissolve', 'Added water & stirred. NaCl dissolved; SiO₂ sand remained insoluble.', 'Saltwater + Sand');
      }, 1500);
      timersRef.current.push(t);
    } else if (stepId === 'filter') {
      setStage('filtering');
      setActivePreset('filtration');
      setPresetTrigger((n) => n + 1);
      showCaption('Pouring through filter paper — sand trapped as residue, brine drips...');
      const t = setTimeout(() => {
        setStage('filtered');
        showCaption('Gravity filtration complete! Clear NaCl(aq) filtrate collected.');
        addNotebookEntry('Stage 2: Filtration', 'Sand trapped in filter cone; clear brine passed into conical flask.', 'Filtrate Isolated');
      }, 1800);
      timersRef.current.push(t);
    } else if (stepId === 'evaporate') {
      setStage('heating');
      setActivePreset('evaporation');
      setPresetTrigger((n) => n + 1);
      showCaption('Heating filtrate with Bunsen burner — water vaporizing...');
      const t1 = setTimeout(() => setCrystalGrowth(0.45), 900);
      const t2 = setTimeout(() => setCrystalGrowth(0.8), 1600);
      const t3 = setTimeout(() => {
        setCrystalGrowth(1);
        setStage('evaporated');
        showCaption('Evaporation complete! Pure white NaCl crystals recovered.');
        addNotebookEntry('Stage 3: Evaporation', 'Boiled off H₂O vapor at 100 °C, leaving dry cubic NaCl crystals.', 'Salt Recovered');
      }, 2300);
      timersRef.current.push(t1, t2, t3);
    }
  };

  const handleReset = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    setStage('initial');
    setCrystalGrowth(0);
    setActivePreset('bench');
    setPresetTrigger((n) => n + 1);
    setIsResetConfirmOpen(false);
    showCaption('Reset sand + salt mixture to initial state');
  };

  const stagesCompleted = getStageProgressIndex(stage);

  const autoCompletedSteps = useMemo(() => {
    const done = [];
    if (stagesCompleted >= 1) done.push(2);
    if (stagesCompleted >= 2) done.push(3);
    if (stagesCompleted >= 3) done.push(4);
    return done;
  }, [stagesCompleted]);

  const proc = useProcedureStep({
    procedure: separationConfig.procedure,
    autoCompletedSteps,
  });

  const handleResetStep = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    setStage('initial');
    setCrystalGrowth(0);
    setActivePreset('bench');
    setPresetTrigger((n) => n + 1);
  }, []);

  if (!canRender3D) {
    return (
      <Suspense fallback={<div className="p-8 text-center text-sm">Loading Separation Lab...</div>}>
        <LegacySeparationExperiment />
      </Suspense>
    );
  }

  const reportData = separationConfig.reportBuilder({
    stagesCompleted,
    totalStages: 3,
    measurementsCount: notebookRecords.length,
  });

  const stepIcons = { dissolve: Droplets, filter: Filter, evaporate: Flame };

  return (
    <div className="space-y-4">
      <LabSafetyOverlay />

      {/* Top Toolbar */}
      <div className="aurora-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--aurora-text)' }}>
            What to observe: dissolve salt in water, filter out sand, then boil away water to collect pure salt crystals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['solubility', 'filtration', 'evaporation'].map((k) => (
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
              <BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--accent-chemistry)' }} />
              <span>{separationConfig.terms[k]?.name}</span>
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
            <BookMarked className="w-3.5 h-3.5" style={{ color: 'var(--accent-chemistry)' }} />
            <span>Notebook ({notebookRecords.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCompletionOpen(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-950 cursor-pointer ${
              proc.activeControlHint === 'Report' ? 'procedure-control-active' : ''
            }`}
            style={{ backgroundColor: 'var(--accent-chemistry)' }}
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
        subject="Chemistry"
        procedure={separationConfig.procedure}
        currentStep={proc.currentStep}
        onStepChange={proc.setCurrentStep}
        completedStepIds={proc.completedStepIds}
        autoCompletedSteps={autoCompletedSteps}
        mode={proc.mode}
        onModeChange={proc.setMode}
        onResetStep={handleResetStep}
        takeaway={separationConfig.takeaway}
        onOpenReport={() => setIsCompletionOpen(true)}
      />

      {/* Intro Beats */}
      <LessonBeatsPlayer
        experimentId="separation-of-mixtures"
        beats={SEPARATION_BEATS}
        accent="var(--accent-chemistry)"
        onBeatCaption={showCaption}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: 3D Apparatus Bench */}
        <div className="lg:col-span-8 aurora-card rounded-2xl overflow-hidden flex flex-col">
          <div
            className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2"
            style={{ borderColor: 'var(--aurora-border)' }}
          >
            <div className="flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" style={{ color: 'var(--aurora-text-muted)' }} />
              {['bench', 'filtration', 'evaporation'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setActivePreset(p);
                    setPresetTrigger((n) => n + 1);
                  }}
                  className="px-2 py-0.5 rounded text-[11px] capitalize font-medium border cursor-pointer"
                  style={{
                    backgroundColor: activePreset === p ? 'var(--accent-chemistry)' : 'var(--aurora-pill-bg)',
                    borderColor: activePreset === p ? 'var(--accent-chemistry)' : 'var(--aurora-border)',
                    color: activePreset === p ? '#0F172A' : 'var(--aurora-text-muted)',
                  }}
                >
                  {p}
                </button>
              ))}
            </div>

            <span className="text-[11px] font-mono" style={{ color: 'var(--accent-chemistry)' }}>
              Progress: {stagesCompleted} / 3 stages complete
            </span>
          </div>

          <div className="relative h-[400px] w-full">
            <Scene3D
              stage={stage}
              crystalGrowth={crystalGrowth}
              activePreset={activePreset}
              presetTrigger={presetTrigger}
            />
            {caption && (
              <div className="absolute top-3 left-3 z-20 pointer-events-none">
                <CauseEffectBanner caption={caption} />
              </div>
            )}
          </div>
        </div>

        {/* Right: Step-locked Procedure Controls + Predict First */}
        <div className="lg:col-span-4 space-y-4">
          <div className="aurora-card rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-chemistry)' }}>
              Step-Locked Separation Procedure
            </h3>
            <div className="space-y-2.5">
              {SEPARATION_STEPS.map((step) => {
                const Icon = stepIcons[step.id] || Droplets;
                const check = canPerformSeparationStep(stage, step.id);
                const done = stagesCompleted >= step.stepNumber;
                const stepLabel = `Step ${step.stepNumber}: ${step.title}`;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => handleAction(step.id)}
                    className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                      proc.activeControlHint === stepLabel ? 'procedure-control-active' : ''
                    }`}
                    style={{
                      backgroundColor: done
                        ? 'rgba(16, 185, 129, 0.12)'
                        : check.allowed
                          ? 'var(--aurora-surface-hover)'
                          : 'var(--aurora-pill-bg)',
                      borderColor: done
                        ? '#10B981'
                        : check.allowed
                          ? 'var(--accent-chemistry)'
                          : 'var(--aurora-border)',
                      opacity: !done && !check.allowed ? 0.65 : 1,
                    }}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                      style={{
                        backgroundColor: done ? '#10B981' : check.allowed ? 'var(--accent-chemistry)' : 'var(--aurora-bg)',
                        color: done || check.allowed ? '#0F172A' : 'var(--aurora-text-muted)',
                      }}
                    >
                      {done ? <CheckCircle2 className="w-4 h-4" /> : check.allowed ? <Icon className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>
                        Step {step.stepNumber}: {step.title}
                      </div>
                      <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--aurora-text-muted)' }}>
                        {step.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <PredictFirstPrompt
            question="Why must we filter BEFORE evaporating if we want pure dry salt crystals?"
            options={[
              'Evaporation removes water first, leaving sand and salt mixed together.',
              'Sand evaporates into steam at 100 °C.',
              'Filter paper chemically decomposes NaCl.',
            ]}
            correctIndex={0}
            explanation="Right! Filtration removes insoluble SiO₂ sand first so only dissolved NaCl remains in the filtrate to crystallize."
          />
        </div>
      </div>

      <TermExplanationModal
        isOpen={Boolean(activeTermKey)}
        onClose={() => setActiveTermKey(null)}
        term={activeTermKey ? separationConfig.terms[activeTermKey] : null}
        config={separationConfig}
      />

      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        records={notebookRecords}
        onClear={() => setNotebookRecords([])}
        config={separationConfig}
      />

      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        {...reportData}
        config={separationConfig}
      />

      <ResetConfirmationModal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={handleReset}
      />

      <LiveReadoutRegion
        message={`Separation stage: ${stage}, progress ${stagesCompleted} of 3 complete.`}
      />
    </div>
  );
}
