import { lazy, Suspense, useState, useCallback, useRef, useMemo } from 'react';
import {
  FlaskConical,
  RotateCcw,
  BookMarked,
  Award,
  Droplets,
  BookOpen,
  Camera,
} from 'lucide-react';
import Scene3D from './Scene3D';
import { evaluateLitmusTest } from './model';
import { SOLUTIONS_DATA } from '../../../components/experiments/chemistry/acidsBasesData';
import AcidsBasesSortingChallenge from '../../../components/experiments/chemistry/AcidsBasesSortingChallenge';
import LabSafetyOverlay from '../LabSafetyOverlay';
import { acidsBasesConfig } from '../../../learning/configs/chemistryConfigs';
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
import { useCameraPresetKeys } from '../../../core3d/hooks/useCameraPresetKeys';

const ACIDS_PRESET_KEYS = { 1: 'bench', 2: 'tube', 3: 'shelf' };

const LegacyAcidsBasesExperiment = lazy(() =>
  import('../../../components/experiments/chemistry/AcidsBasesExperiment')
);

const ACIDS_BEATS = [
  { at: 0, duration: 850, action: 'shelf', caption: '7 laboratory & household solutions ready on the reagent shelf.' },
  { at: 850, duration: 850, action: 'tube', caption: 'Pour a sample, add Universal Indicator or dip Litmus strips.' },
  { at: 1700, duration: 800, action: 'bench', caption: 'Match colors against the 0–14 pH scale and sort each sample!' },
];

export default function AcidsBasesExperiment3D() {
  const { canRender3D } = useQuality();

  const [currentSolution, setCurrentSolution] = useState(SOLUTIONS_DATA[0]);
  const [isFilled, setIsFilled] = useState(true);
  const [indicatorAdded, setIndicatorAdded] = useState(false);
  const [activeLitmus, setActiveLitmus] = useState(null);
  const [isDroppingIndicator, setIsDroppingIndicator] = useState(false);
  const [classifiedItems, setClassifiedItems] = useState({ acidic: [], neutral: [], basic: [] });
  const [feedbackAlert, setFeedbackAlert] = useState(null);
  const [selectedBottle, setSelectedBottle] = useState(null);

  const [activePreset, setActivePreset] = useState('bench');
  const [presetTrigger, setPresetTrigger] = useState(0);

  const selectPresetByKey = useCallback((p) => {
    setActivePreset(p);
    setPresetTrigger((n) => n + 1);
  }, []);
  useCameraPresetKeys(ACIDS_PRESET_KEYS, selectPresetByKey);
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
      title: '3D Acids & Bases Bench Ready',
      detail: '7 reagent solutions loaded. Universal indicator and litmus strips calibrated.',
      resultValue: 'pH Scale 0–14',
    },
  ]);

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

  const handleSelectSolution = useCallback(
    (sol) => {
      setCurrentSolution(sol);
      setIsFilled(true);
      setIndicatorAdded(false);
      setActiveLitmus(null);
      setSelectedBottle({ type: 'bottle', id: sol.id, data: sol, name: sol.name });
      showCaption(`Poured ${sol.name} (${sol.formula}) into test tube`);
      addNotebookEntry(`Poured ${sol.name}`, `${sol.formula} loaded into test tube.`, 'Ready to test');
    },
    [addNotebookEntry, showCaption]
  );

  const handleAddIndicator = () => {
    if (!isFilled) return;
    setIsDroppingIndicator(true);
    setTimeout(() => {
      setIsDroppingIndicator(false);
      setIndicatorAdded(true);
      showCaption(
        `${currentSolution.name} turned ${currentSolution.universalColorName} (pH ${currentSolution.ph.toFixed(1)})`
      );
      addNotebookEntry(
        `Universal Indicator: ${currentSolution.name}`,
        `Turned ${currentSolution.universalColorName}. ${currentSolution.hIonRatio}.`,
        `pH ${currentSolution.ph}`
      );
    }, 550);
  };

  const handleDipLitmus = (type) => {
    if (!isFilled) return;
    setActiveLitmus(type);
    const res = evaluateLitmusTest(currentSolution, type);
    showCaption(
      res.changed
        ? `${type === 'red' ? 'Red' : 'Blue'} litmus turned ${res.resultColor.toUpperCase()}!`
        : `${type === 'red' ? 'Red' : 'Blue'} litmus stayed ${res.resultColor.toUpperCase()}`
    );
    addNotebookEntry(
      `${type === 'red' ? 'Red' : 'Blue'} Litmus: ${currentSolution.name}`,
      `Strip result: ${res.resultColor.toUpperCase()}.`,
      `Litmus: ${res.resultColor.toUpperCase()}`
    );
  };

  const handleDropIntoCategory = useCallback(
    (targetCategoryId) => {
      if (!selectedBottle || selectedBottle.type !== 'bottle') {
        setFeedbackAlert({
          type: 'error',
          title: 'Select a Solution First',
          message: 'Click a reagent bottle above or in the 3D rack, then click a category bucket.',
        });
        return;
      }
      const sol = selectedBottle.data;
      const isCorrect = sol.category === targetCategoryId;
      if (isCorrect) {
        const exists = classifiedItems[targetCategoryId].some((s) => s.id === sol.id);
        if (!exists) {
          setClassifiedItems((prev) => ({
            ...prev,
            [targetCategoryId]: [...prev[targetCategoryId], sol],
          }));
        }
        setFeedbackAlert({
          type: 'success',
          title: `Correct! ${sol.name} is ${sol.categoryName}`,
          message: `pH ${sol.ph}. ${sol.explanation}`,
        });
        addNotebookEntry(`Classified ${sol.name}`, `Verified ${sol.categoryName} (pH ${sol.ph}).`, 'Correct ✓');
      } else {
        setFeedbackAlert({
          type: 'error',
          title: `Incorrect Category for ${sol.name}`,
          message: `${sol.name} has pH ${sol.ph}, which is ${sol.categoryName}, not ${targetCategoryId}.`,
        });
      }
      setSelectedBottle(null);
    },
    [selectedBottle, classifiedItems, addNotebookEntry]
  );

  const handleBeatAction = useCallback((action) => {
    if (['bench', 'tube', 'shelf'].includes(action)) {
      setActivePreset(action);
      setPresetTrigger((t) => t + 1);
    }
  }, []);

  const totalClassified =
    classifiedItems.acidic.length + classifiedItems.neutral.length + classifiedItems.basic.length;

  const autoCompletedSteps = useMemo(() => {
    const done = [];
    if (currentSolution.id === 'lemon' && isFilled) done.push(1);
    if (activeLitmus !== null) done.push(2);
    if (indicatorAdded) done.push(3);
    if (['baking-soda', 'soap', 'naoh'].includes(currentSolution.id) && (indicatorAdded || activeLitmus)) done.push(4);
    if (currentSolution.id === 'water' && indicatorAdded) done.push(5);
    if (totalClassified >= SOLUTIONS_DATA.length) done.push(6);
    return done;
  }, [currentSolution.id, isFilled, activeLitmus, indicatorAdded, totalClassified]);

  const proc = useProcedureStep({
    procedure: acidsBasesConfig.procedure,
    autoCompletedSteps,
  });

  const handleResetStep = useCallback(() => {
    setCurrentSolution(SOLUTIONS_DATA[0]);
    setIsFilled(true);
    setIndicatorAdded(false);
    setActiveLitmus(null);
    setFeedbackAlert(null);
  }, []);

  if (!canRender3D) {
    return (
      <div className="legacy-surface">
        <LabSafetyOverlay />
        <Suspense fallback={<div className="p-8 text-center text-xs">Loading 2D Classic Chemistry…</div>}>
          <LegacyAcidsBasesExperiment />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col space-y-4">
      <LabSafetyOverlay />

      <TermExplanationModal
        activeTermKey={activeTermKey}
        onClose={() => setActiveTermKey(null)}
        terms={acidsBasesConfig.terms}
        applications={acidsBasesConfig.applications}
        title="Acids & Bases Glossary"
        categoryLabel="Analytical Chemistry"
      />

      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        experimentId="acids-and-bases"
        experimentTitle="Acids, Bases & Indicators 3D"
        records={notebookRecords}
        onClearRecords={() => setNotebookRecords([])}
        currentState={{
          name: currentSolution.name,
          ph: currentSolution.ph,
          'Current Solution': currentSolution.name,
          'pH Value': currentSolution.ph.toFixed(1),
          'Classified Count': `${totalClassified} / ${SOLUTIONS_DATA.length}`,
        }}
        comparisonSchema={acidsBasesConfig.comparisonSchema}
      />

      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        config={acidsBasesConfig}
        reportBuilder={acidsBasesConfig.reportBuilder}
        reportState={{
          classifiedCount: totalClassified,
          total: SOLUTIONS_DATA.length,
          measurementsCount: notebookRecords.length,
        }}
      />

      <ResetConfirmationModal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={() => {
          setCurrentSolution(SOLUTIONS_DATA[0]);
          setIsFilled(true);
          setIndicatorAdded(false);
          setActiveLitmus(null);
          setClassifiedItems({ acidic: [], neutral: [], basic: [] });
          setFeedbackAlert(null);
        }}
        recordsCount={notebookRecords.length}
      />

      {/* Toolbar */}
      <div className="aurora-glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-chemistry)', color: '#070B14' }}>
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--aurora-text)' }}>
              What to observe: <strong style={{ color: 'var(--accent-chemistry)' }}>pH 0–14</strong> indicator colors &amp; litmus transitions
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LessonBeatsPlayer experimentId="acids-and-bases" beats={ACIDS_BEATS} onBeatAction={handleBeatAction} />
          <button
            type="button"
            onClick={() => setIsNotebookOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--accent-chemistry)', color: 'var(--accent-chemistry)' }}
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>Notebook ({notebookRecords.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setIsCompletionOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
              proc.activeControlHint === 'Report' ? 'procedure-control-active' : ''
            }`}
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--sem-success)' }}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTermKey('ph')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--accent-physics)' }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Terms</span>
          </button>
          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <ProcedureBar
        subject="Chemistry"
        procedure={acidsBasesConfig.procedure}
        currentStep={proc.currentStep}
        onStepChange={proc.setCurrentStep}
        completedStepIds={proc.completedStepIds}
        autoCompletedSteps={autoCompletedSteps}
        mode={proc.mode}
        onModeChange={proc.setMode}
        onResetStep={handleResetStep}
        takeaway={acidsBasesConfig.takeaway}
        onOpenReport={() => setIsCompletionOpen(true)}
      />

      {/* 3D Bench + Quick Action Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 aurora-card rounded-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
            <div className="flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" style={{ color: 'var(--accent-chemistry)' }} />
              {[
                { id: 'bench', label: '1. Bench' },
                { id: 'tube', label: '2. Tube Close-Up' },
                { id: 'shelf', label: '3. Reagent Shelf' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActivePreset(p.id);
                    setPresetTrigger((t) => t + 1);
                  }}
                  className="px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: activePreset === p.id ? 'var(--accent-chemistry)' : 'var(--aurora-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: activePreset === p.id ? '#070B14' : 'var(--aurora-text)',
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={handleAddIndicator}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                  proc.activeControlHint === '+ Universal Indicator' ? 'procedure-control-active' : ''
                }`}
                style={{ backgroundColor: 'var(--accent-chemistry)', color: '#070B14' }}
              >
                + Universal Indicator
              </button>
              <button
                type="button"
                onClick={() => handleDipLitmus('red')}
                className="px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer"
                style={{ backgroundColor: '#EF444422', borderColor: '#EF4444', color: 'var(--aurora-text)' }}
              >
                Dip Red Litmus
              </button>
              <button
                type="button"
                onClick={() => handleDipLitmus('blue')}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                  proc.activeControlHint === 'Dip Blue Litmus' ? 'procedure-control-active' : ''
                }`}
                style={{ backgroundColor: '#3B82F622', borderColor: '#3B82F6', color: 'var(--aurora-text)' }}
              >
                Dip Blue Litmus
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsFilled(false);
                  setIndicatorAdded(false);
                  setActiveLitmus(null);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] cursor-pointer ${
                  proc.activeControlHint === 'Rinse Tube' ? 'procedure-control-active' : ''
                }`}
                style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text-muted)' }}
              >
                <Droplets className="w-3 h-3" />
                <span>Rinse Tube</span>
              </button>
            </div>
          </div>

          <div className="relative h-[380px] w-full">
            <Scene3D
              currentSolution={currentSolution}
              isFilled={isFilled}
              indicatorAdded={indicatorAdded}
              activeLitmus={activeLitmus}
              isDroppingIndicator={isDroppingIndicator}
              onSelectSolution={handleSelectSolution}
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

        {/* Right: Reagent Selector Pills + Predict First */}
        <div className="lg:col-span-4 space-y-4">
          <div className="aurora-card rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-chemistry)' }}>
              Select Solution to Pour or Classify
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {SOLUTIONS_DATA.map((sol) => {
                const active = currentSolution.id === sol.id;
                return (
                  <button
                    key={sol.id}
                    type="button"
                    onClick={() => handleSelectSolution(sol)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      proc.activeControlHint === sol.name ? 'procedure-control-active' : ''
                    }`}
                    style={{
                      backgroundColor: active ? 'var(--aurora-surface-hover)' : 'var(--aurora-pill-bg)',
                      borderColor: active ? 'var(--accent-chemistry)' : 'var(--aurora-border)',
                      color: 'var(--aurora-text)',
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: sol.bottleColor }} />
                      <span className="text-xs font-bold truncate">{sol.name}</span>
                    </div>
                    <span className="text-[10px] font-mono block mt-0.5" style={{ color: 'var(--aurora-text-muted)' }}>
                      {sol.formula}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <PredictFirstPrompt
            question="When you dip Blue Litmus paper into Lemon Juice (pH 2.2), what happens?"
            correctChoice="down"
            reason="Wait — acids shift pH down (< 7) and turn Blue Litmus RED due to excess H⁺ ions! (Use 'Decreases' for pH < 7)."
          />
        </div>
      </div>

      {/* Preserved Sorting Challenge (inside legacy light scope for clean contrast) */}
      <div className="legacy-surface">
        <AcidsBasesSortingChallenge
          classifiedItems={classifiedItems}
          onDropIntoCategory={handleDropIntoCategory}
          onResetSorting={() => setClassifiedItems({ acidic: [], neutral: [], basic: [] })}
          draggingItem={selectedBottle}
          selectedItem={selectedBottle}
          feedbackAlert={feedbackAlert}
          onDismissFeedback={() => setFeedbackAlert(null)}
          totalSolutions={SOLUTIONS_DATA.length}
        />
      </div>

      <LiveReadoutRegion
        message={`${currentSolution.name} (${currentSolution.formula}), pH ${currentSolution.ph}, ${indicatorAdded ? 'indicator dyed' : 'untested'}`}
      />
    </div>
  );
}
