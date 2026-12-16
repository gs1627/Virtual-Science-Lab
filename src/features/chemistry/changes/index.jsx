import { lazy, Suspense, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Flame,
  Play,
  RotateCcw,
  BookMarked,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import Scene3D from './Scene3D';
import { CHANGE_STATIONS, evaluateChangeClassification } from './model';
import LabSafetyOverlay from '../LabSafetyOverlay';
import { changesConfig } from '../../../learning/configs/chemistryConfigs';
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

const LegacyChangesExperiment = lazy(() =>
  import('../../../components/experiments/chemistry/PhysicalChemicalChangesExperiment')
);

const CHANGES_BEATS = [
  { at: 0, duration: 850, action: 'bench', caption: 'Four lab stations ready: ice melting, sugar dissolving, iron rusting, paper burning.' },
  { at: 850, duration: 850, action: 'run', caption: 'Trigger each process and watch whether molecules stay intact or form new substances.' },
  { at: 1700, duration: 800, action: 'classify', caption: 'Classify all 4 transformations as Physical or Chemical!' },
];

export default function PhysicalChemicalChangesExperiment3D() {
  const { canRender3D } = useQuality();

  const [selectedStationId, setSelectedStationId] = useState(CHANGE_STATIONS[0].id);
  const [stationProgress, setStationProgress] = useState({
    'melting-ice': 0.1,
    'dissolving-sugar': 0.1,
    'rusting-nail': 0.1,
    'burning-paper': 0.1,
  });
  const [classifications, setClassifications] = useState({});
  const [feedback, setFeedback] = useState(null);

  const [activePreset, setActivePreset] = useState('bench');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [caption, setCaption] = useState('');
  const captionTimerRef = useRef(null);
  const animTimerRef = useRef(null);

  const [activeTermKey, setActiveTermKey] = useState(null);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [notebookRecords, setNotebookRecords] = useState([
    {
      id: 1,
      time: 'Initial',
      station: '4 Bench Stations Ready',
      title: 'Bench Calibration Complete',
      classification: 'Pending observation',
      detail: 'Run each reaction and classify Physical vs Chemical.',
    },
  ]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const presetKeys = { 1: 'bench', 2: 'physical', 3: 'chemical' };
      if (presetKeys[e.key]) {
        setActivePreset(presetKeys[e.key]);
        setPresetTrigger((n) => n + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
      if (animTimerRef.current) clearInterval(animTimerRef.current);
    };
  }, []);

  const showCaption = useCallback((text) => {
    setCaption(text);
    if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
    captionTimerRef.current = setTimeout(() => setCaption(''), 2600);
  }, []);

  const addNotebookEntry = useCallback((station, classification, detail) => {
    setNotebookRecords((prev) => [
      {
        id: Date.now(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        station,
        title: `${station} — ${classification}`,
        classification,
        detail,
      },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const selectedStation = CHANGE_STATIONS.find((s) => s.id === selectedStationId) || CHANGE_STATIONS[0];

  const handleSelectStation = useCallback(
    (id) => {
      setSelectedStationId(id);
      setActivePreset(id);
      setPresetTrigger((n) => n + 1);
      setFeedback(null);
      const st = CHANGE_STATIONS.find((s) => s.id === id);
      if (st) showCaption(`Focused on ${st.name}`);
    },
    [showCaption]
  );

  const handleRunStation = () => {
    if (animTimerRef.current) clearInterval(animTimerRef.current);
    setStationProgress((prev) => ({ ...prev, [selectedStationId]: 0.05 }));
    showCaption(`Running ${selectedStation.name}...`);

    let p = 0.05;
    animTimerRef.current = setInterval(() => {
      p = Math.min(1, p + 0.08);
      setStationProgress((prev) => ({ ...prev, [selectedStationId]: p }));
      if (p >= 1) {
        clearInterval(animTimerRef.current);
        animTimerRef.current = null;
        showCaption(selectedStation.observation);
      }
    }, 90);
  };

  const handleClassify = (guess) => {
    const res = evaluateChangeClassification(selectedStationId, guess);
    setFeedback(res);
    if (res.correct) {
      setClassifications((prev) => ({ ...prev, [selectedStationId]: guess }));
      addNotebookEntry(selectedStation.name, `${guess.toUpperCase()} Change`, selectedStation.formula);
    }
    showCaption(res.explanation);
  };

  const handleReset = () => {
    if (animTimerRef.current) clearInterval(animTimerRef.current);
    setStationProgress({
      'melting-ice': 0.1,
      'dissolving-sugar': 0.1,
      'rusting-nail': 0.1,
      'burning-paper': 0.1,
    });
    setClassifications({});
    setFeedback(null);
    setActivePreset('bench');
    setPresetTrigger((n) => n + 1);
    setIsResetConfirmOpen(false);
    showCaption('All 4 stations reset');
  };

  const classifiedCount = Object.keys(classifications).length;

  const autoCompletedSteps = useMemo(() => {
    const done = [];
    if (classifications['melting-ice']) done.push(1);
    if (classifications['dissolving-sugar']) done.push(2);
    if (classifications['rusting-nail']) done.push(3);
    if (classifications['burning-paper']) done.push(4);
    if (classifiedCount >= CHANGE_STATIONS.length) done.push(5);
    return done;
  }, [classifications, classifiedCount]);

  const proc = useProcedureStep({
    procedure: changesConfig.procedure,
    autoCompletedSteps,
  });

  const handleResetStep = useCallback(() => {
    if (animTimerRef.current) clearInterval(animTimerRef.current);
    setStationProgress({
      'melting-ice': 0.1,
      'dissolving-sugar': 0.1,
      'rusting-nail': 0.1,
      'burning-paper': 0.1,
    });
    setClassifications({});
    setFeedback(null);
    setActivePreset('bench');
    setPresetTrigger((n) => n + 1);
  }, []);

  if (!canRender3D) {
    return (
      <Suspense fallback={<div className="p-8 text-center text-sm">Loading Changes Lab...</div>}>
        <LegacyChangesExperiment />
      </Suspense>
    );
  }

  const reportData = changesConfig.reportBuilder({
    classifiedCount,
    total: CHANGE_STATIONS.length,
    measurementsCount: notebookRecords.length,
  });

  return (
    <div className="space-y-4">
      <LabSafetyOverlay />

      {/* Top Toolbar */}
      <div className="aurora-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--aurora-text)' }}>
            What to observe: whether molecules stay the same (physical) or form brand-new substances (chemical).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['physical-change', 'chemical-change'].map((k) => (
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
              <span>{changesConfig.terms[k]?.name}</span>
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
        procedure={changesConfig.procedure}
        currentStep={proc.currentStep}
        onStepChange={proc.setCurrentStep}
        completedStepIds={proc.completedStepIds}
        autoCompletedSteps={autoCompletedSteps}
        mode={proc.mode}
        onModeChange={proc.setMode}
        onResetStep={handleResetStep}
        takeaway={changesConfig.takeaway}
        onOpenReport={() => setIsCompletionOpen(true)}
      />

      {/* Intro Beats */}
      <LessonBeatsPlayer
        experimentId="physical-chemical-changes"
        beats={CHANGES_BEATS}
        accent="var(--accent-chemistry)"
        onBeatCaption={showCaption}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: 3D Four-Station Bench */}
        <div className="lg:col-span-8 aurora-card rounded-2xl overflow-hidden flex flex-col">
          <div
            className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2"
            style={{ borderColor: 'var(--aurora-border)' }}
          >
            <div className="flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" style={{ color: 'var(--aurora-text-muted)' }} />
              {['bench', 'physical', 'chemical'].map((p) => (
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
              Classified: {classifiedCount} / {CHANGE_STATIONS.length}
            </span>
          </div>

          <div className="relative h-[400px] w-full">
            <Scene3D
              stationProgress={stationProgress}
              selectedStationId={selectedStationId}
              onSelectStation={handleSelectStation}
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

        {/* Right: Station Runner + Physical vs Chemical Classifier */}
        <div className="lg:col-span-4 space-y-4">
          <div className="aurora-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-chemistry)' }}>
                Active Station
              </h3>
              <span className="text-xs font-mono font-bold" style={{ color: 'var(--aurora-text)' }}>
                {Math.round((stationProgress[selectedStationId] ?? 0) * 100)}%
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {CHANGE_STATIONS.map((s) => {
                const active = s.id === selectedStationId;
                const done = Boolean(classifications[s.id]);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectStation(s.id)}
                    className={`p-2 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${
                      proc.activeControlHint === s.name ? 'procedure-control-active' : ''
                    }`}
                    style={{
                      backgroundColor: active ? 'var(--aurora-surface-hover)' : 'var(--aurora-pill-bg)',
                      borderColor: active ? 'var(--accent-chemistry)' : 'var(--aurora-border)',
                      color: 'var(--aurora-text)',
                    }}
                  >
                    <span className="font-semibold truncate">{s.name}</span>
                    {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleRunStation}
              className="w-full py-2.5 rounded-xl font-bold text-xs text-slate-950 flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-chemistry)' }}
            >
              <Play className="w-4 h-4" />
              <span>Run Transformation: {selectedStation.name}</span>
            </button>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span style={{ color: 'var(--aurora-text-muted)' }}>Scrub Transformation</span>
                <span className="font-mono">{selectedStation.formula}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round((stationProgress[selectedStationId] ?? 0) * 100)}
                onChange={(e) =>
                  setStationProgress((prev) => ({
                    ...prev,
                    [selectedStationId]: Number(e.target.value) / 100,
                  }))
                }
                className="w-full accent-teal-400 cursor-pointer"
              />
            </label>

            <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--aurora-border)' }}>
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--aurora-text-muted)' }}>
                Classify {selectedStation.name}:
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleClassify('physical')}
                  className="py-2 rounded-xl border text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'rgba(56, 189, 248, 0.14)',
                    borderColor: '#38BDF8',
                    color: 'var(--aurora-text)',
                  }}
                >
                  Physical Change
                </button>
                <button
                  type="button"
                  onClick={() => handleClassify('chemical')}
                  className="py-2 rounded-xl border text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'rgba(249, 115, 22, 0.14)',
                    borderColor: '#F97316',
                    color: 'var(--aurora-text)',
                  }}
                >
                  <span className="inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-orange-400" />
                    Chemical Change
                  </span>
                </button>
              </div>

              {feedback && (
                <div
                  className="p-2.5 rounded-xl border text-xs flex items-start gap-2"
                  style={{
                    backgroundColor: feedback.correct ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                    borderColor: feedback.correct ? '#10B981' : '#EF4444',
                    color: 'var(--aurora-text)',
                  }}
                >
                  {feedback.correct ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <span>{feedback.explanation}</span>
                </div>
              )}
            </div>
          </div>

          <PredictFirstPrompt
            question="When white sugar crystals vanish into warm water, why is that still a Physical Change?"
            options={[
              'C₁₂H₂₂O₁₁ molecules remain intact and can be recovered by evaporation.',
              'The water turns acidic and destroys the sucrose rings.',
              'Heat turns sugar permanently into carbon ash.',
            ]}
            correctIndex={0}
            explanation="Spot on! Dissolving disperses intact sucrose molecules among water molecules — evaporating the water recovers the same sugar."
          />
        </div>
      </div>

      <TermExplanationModal
        isOpen={Boolean(activeTermKey)}
        onClose={() => setActiveTermKey(null)}
        term={activeTermKey ? changesConfig.terms[activeTermKey] : null}
        config={changesConfig}
      />

      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        records={notebookRecords}
        onClear={() => setNotebookRecords([])}
        config={changesConfig}
      />

      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        {...reportData}
        config={changesConfig}
      />

      <ResetConfirmationModal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={handleReset}
      />

      <LiveReadoutRegion
        message={`Selected station: ${selectedStation.name}, classified ${classifiedCount} of ${CHANGE_STATIONS.length}.`}
      />
    </div>
  );
}
