import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import {
  Dna,
  RotateCcw,
  BookMarked,
  Award,
  BookOpen,
  Eye,
  HelpCircle,
  Camera,
  Play,
  Layers,
  Columns,
  Sparkles,
} from 'lucide-react';
import Scene3D from './Scene3D';
import {
  FUNCTION_CATEGORIES,
  PROTEIN_JOURNEY_STEPS,
  CELL_COMPARISON_ROWS,
  getOrganellesForCellType,
} from './model';
import { cellExplorerConfig } from '../../../learning/configs/biologyConfigs';
import LabNotebookModal from '../../../learning/LabNotebook/LabNotebookModal';
import CompletionReportModal from '../../../learning/CompletionReport/CompletionReportModal';
import TermExplanationModal from '../../../learning/TermExplanation/TermExplanationModal';
import LessonBeatsPlayer from '../../../learning/LessonBeats/LessonBeatsPlayer';
import CauseEffectBanner from '../../../learning/CauseEffectBanner';
import PredictFirstPrompt from '../../../learning/PredictFirst/PredictFirstPrompt';
import LiveReadoutRegion from '../../../learning/LiveReadoutRegion';
import ProcedureBar from '../../../learning/ProcedureBar/ProcedureBar';
import { useProcedureStep } from '../../../learning/ProcedureBar/useProcedureStep';
import ConceptLens from '../../../core3d/ConceptLens';
import { useQuality } from '../../../core3d/hooks/useQuality';
import { useCameraPresetKeys } from '../../../core3d/hooks/useCameraPresetKeys';

const CELL_PRESET_KEYS = { 1: 'overview', 2: 'top', 3: 'side' };

const CELL_BEATS = [
  { at: 0, duration: 850, action: 'overview', caption: 'Cut-away eukaryotic cell showing internal membranes and organelles.' },
  { at: 850, duration: 850, action: 'org:nucleus', caption: 'Starting at the double-walled Nucleus — DNA blueprint center.' },
  { at: 1700, duration: 800, action: 'overview', caption: 'Click any organelle, animate its function, or run Protein’s Journey!' },
];

const QUIZ_TARGETS = ['nucleus', 'mitochondria', 'chloroplast', 'golgi', 'lysosome'];

export default function CellExplorerExperiment() {
  const { canRender3D } = useQuality();
  const [cellType, setCellType] = useState('plant');
  const [compareMode, setCompareMode] = useState(false);
  const [explode, setExplode] = useState(0);
  const [showLabels, setShowLabels] = useState(true);
  const [layers, setLayers] = useState({
    wall: true,
    membrane: true,
    cytoplasm: true,
    cytoskeleton: true,
  });

  const [selectedOrg, setSelectedOrg] = useState(null);
  const [hoveredOrg, setHoveredOrg] = useState(null);
  const [activeAnimId, setActiveAnimId] = useState(null);
  const [proteinJourneyStep, setProteinJourneyStep] = useState(null);
  const [activePreset, setActivePreset] = useState('overview');
  const [presetTrigger, setPresetTrigger] = useState(0);

  const [quizActive, setQuizActive] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizHits, setQuizHits] = useState(0);

  const [caption, setCaption] = useState('');
  const [activeTermKey, setActiveTermKey] = useState(null);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);

  const animTimerRef = useRef(null);
  const journeyTimersRef = useRef([]);

  const [records, setRecords] = useState([
    {
      id: 1,
      time: 'Initial',
      title: 'Cutaway Cell Explorer Ready',
      detail: 'Plant cutaway cell active (Cell Wall, Chloroplasts, Central Vacuole, Nucleus, ER, Golgi, Mitochondria).',
      resultValue: 'Plant Cell (8 structures)',
    },
  ]);

  const selectCellPreset = useCallback((p) => {
    setCompareMode(false);
    setActivePreset(p);
    setPresetTrigger((n) => n + 1);
  }, []);
  useCameraPresetKeys(CELL_PRESET_KEYS, selectCellPreset);

  useEffect(() => {
    const timers = journeyTimersRef.current;
    return () => {
      if (animTimerRef.current) clearTimeout(animTimerRef.current);
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  const organelles = useMemo(() => getOrganellesForCellType(cellType), [cellType]);

  const autoCompletedSteps = useMemo(() => {
    const done = [];
    if (selectedOrg) done.push(1);
    if (selectedOrg?.id === 'chloroplast' || selectedOrg?.id === 'vacuole' || !layers.wall) done.push(2);
    if (proteinJourneyStep !== null) done.push(3);
    if (compareMode || cellType === 'animal') done.push(4);
    if (quizHits >= 3) done.push(5);
    return done;
  }, [selectedOrg, layers.wall, proteinJourneyStep, compareMode, cellType, quizHits]);

  const proc = useProcedureStep({
    procedure: cellExplorerConfig.procedure,
    autoCompletedSteps,
  });

  const addRecord = useCallback((title, detail, resultValue) => {
    setRecords((prev) => [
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

  const triggerOrganelleAnimation = useCallback((org) => {
    if (!org) return;
    if (animTimerRef.current) clearTimeout(animTimerRef.current);
    setActiveAnimId(org.id);
    setCaption(org.animationCaption || org.functionSentence);
    animTimerRef.current = setTimeout(() => setActiveAnimId(null), 6500);
  }, []);

  const handleSelectOrg = useCallback(
    (org) => {
      setSelectedOrg(org);
      if (!compareMode) {
        setActivePreset(`org:${org.id}`);
        setPresetTrigger((n) => n + 1);
      }

      if (quizActive) {
        const expectedId = QUIZ_TARGETS[quizIdx];
        if (org.id === expectedId) {
          setQuizHits((h) => h + 1);
          setCaption(`Correct! Found ${org.name} (${org.sizeMicrons}).`);
          addRecord('Quiz Correct', `Identified ${org.name}`, `${quizIdx + 1}/${QUIZ_TARGETS.length}`);
          if (quizIdx + 1 < QUIZ_TARGETS.length) {
            setQuizIdx((i) => i + 1);
          } else {
            setQuizActive(false);
            setCaption('Organelle Mastery Quiz complete! View Report for score.');
          }
        } else {
          setCaption(`That is ${org.name}. Keep searching for ${QUIZ_TARGETS[quizIdx]}!`);
        }
        return;
      }

      triggerOrganelleAnimation(org);
      addRecord(`Inspected ${org.name}`, org.functionSentence, org.sizeMicrons);
    },
    [quizActive, quizIdx, compareMode, addRecord, triggerOrganelleAnimation]
  );

  const handleStartProteinJourney = () => {
    journeyTimersRef.current.forEach((t) => clearTimeout(t));
    journeyTimersRef.current = [];
    setCompareMode(false);
    setActiveAnimId(null);

    PROTEIN_JOURNEY_STEPS.forEach((step, idx) => {
      const t = setTimeout(() => {
        setProteinJourneyStep(step.step);
        setActivePreset(step.preset);
        setPresetTrigger((n) => n + 1);
        setCaption(step.caption);
        if (step.orgId) {
          const found = organelles.find((o) => o.id === step.orgId);
          if (found) setSelectedOrg(found);
        }
      }, idx * 2000);
      journeyTimersRef.current.push(t);
    });

    const endTimer = setTimeout(() => {
      setProteinJourneyStep(null);
      addRecord(
        'Completed Protein Journey Tour',
        'Traced Nucleus (mRNA) → Rough ER (Ribosome folding) → Golgi (vesicle sorting) → Plasma Membrane.',
        '4-Stage Secretion'
      );
    }, PROTEIN_JOURNEY_STEPS.length * 2000 + 400);
    journeyTimersRef.current.push(endTimer);
  };

  const handleReset = () => {
    journeyTimersRef.current.forEach((t) => clearTimeout(t));
    if (animTimerRef.current) clearTimeout(animTimerRef.current);
    setExplode(0);
    setCompareMode(false);
    setSelectedOrg(null);
    setActiveAnimId(null);
    setProteinJourneyStep(null);
    setLayers({ wall: true, membrane: true, cytoplasm: true, cytoskeleton: true });
    setActivePreset('overview');
    setPresetTrigger((n) => n + 1);
    setQuizActive(false);
    setQuizIdx(0);
    setQuizHits(0);
    setCaption('');
  };

  return (
    <div className="w-full flex flex-col space-y-4">
      <TermExplanationModal
        activeTermKey={activeTermKey}
        onClose={() => setActiveTermKey(null)}
        terms={cellExplorerConfig.terms}
        applications={cellExplorerConfig.applications}
        title="Cellular Organelles Glossary"
        categoryLabel="Virtual Science Lab • Cell Biology"
      />
      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        experimentId="cell-explorer"
        experimentTitle="Cutaway Cell Explorer 3D"
        records={records}
        onClearRecords={() => setRecords([])}
        currentState={{
          'Cell Type': compareMode ? 'Plant vs Animal Compare' : cellType === 'plant' ? 'Plant Cell' : 'Animal Cell',
          'Selected Organelle': selectedOrg ? `${selectedOrg.name} (${selectedOrg.sizeMicrons})` : 'None',
          'Explode View': `${Math.round(explode * 100)}%`,
        }}
      />
      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        config={cellExplorerConfig}
        reportBuilder={cellExplorerConfig.reportBuilder}
        reportState={{ quizHits, quizTotal: QUIZ_TARGETS.length, measurementsCount: records.length }}
        onRetry={handleReset}
      />

      {/* Top Toolbar */}
      <div className="aurora-glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--accent-biology)', color: '#070B14' }}>
            <Dna className="w-5 h-5" />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl border" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
            {['plant', 'animal'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setCompareMode(false);
                  setCellType(type);
                  setSelectedOrg(null);
                  setActiveAnimId(null);
                  setActivePreset('overview');
                  setPresetTrigger((n) => n + 1);
                  if (type === 'animal' && QUIZ_TARGETS[quizIdx] === 'chloroplast') setQuizIdx(0);
                }}
                className="px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-bold capitalize cursor-pointer"
                style={{
                  backgroundColor: !compareMode && cellType === type ? 'var(--accent-biology)' : 'transparent',
                  color: !compareMode && cellType === type ? '#070B14' : 'var(--aurora-text)',
                }}
              >
                {type} Cell
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setCompareMode((c) => !c);
                setPresetTrigger((n) => n + 1);
              }}
              className={`flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-bold cursor-pointer ${
                proc.activeControlHint === 'Compare Side-by-Side' ? 'procedure-control-active' : ''
              }`}
              style={{
                backgroundColor: compareMode ? 'var(--accent-biology-chloroplast)' : 'transparent',
                color: compareMode ? '#070B14' : 'var(--aurora-text)',
              }}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Compare Side-by-Side</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LessonBeatsPlayer
            experimentId="cell-explorer"
            beats={CELL_BEATS}
            onBeatAction={(act) => {
              setCompareMode(false);
              setActivePreset(act);
              setPresetTrigger((n) => n + 1);
            }}
          />

          <button
            type="button"
            onClick={handleStartProteinJourney}
            className={`flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs font-bold text-slate-950 cursor-pointer ${
              proc.activeControlHint === "Protein's Journey (8s)" ? 'procedure-control-active' : ''
            }`}
            style={{ backgroundColor: 'var(--accent-chemistry)' }}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Protein&apos;s Journey (8s)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCompareMode(false);
              setCellType(quizIdx === 4 ? 'animal' : 'plant');
              setQuizActive(true);
              setQuizIdx(0);
              setQuizHits(0);
              setCaption(`Find Organelle: Click the ${QUIZ_TARGETS[0]}!`);
            }}
            className={`flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer ${
              proc.activeControlHint === 'Quiz Mode' ? 'procedure-control-active' : ''
            }`}
            style={{
              backgroundColor: quizActive ? 'var(--accent-biology)' : 'var(--aurora-pill-bg)',
              borderColor: 'var(--accent-biology)',
              color: quizActive ? '#070B14' : 'var(--accent-biology)',
            }}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{quizActive ? `Find: ${QUIZ_TARGETS[quizIdx]}` : 'Quiz Mode'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsNotebookOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>Notebook ({records.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCompletionOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--sem-success)' }}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset cell view"
            className="flex items-center gap-1 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <ProcedureBar
        subject="Biology"
        procedure={cellExplorerConfig.procedure}
        currentStep={proc.currentStep}
        onStepChange={proc.setCurrentStep}
        completedStepIds={proc.completedStepIds}
        autoCompletedSteps={autoCompletedSteps}
        mode={proc.mode}
        onModeChange={proc.setMode}
        onResetStep={handleReset}
        takeaway={cellExplorerConfig.takeaway}
        onOpenReport={() => setIsCompletionOpen(true)}
        onOpenQuiz={() => {
          setCompareMode(false);
          setCellType('plant');
          setQuizActive(true);
          setQuizIdx(0);
          setQuizHits(0);
        }}
        quizLabel="Start Quiz"
      />

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 space-y-4">
          <div className="aurora-card rounded-2xl overflow-hidden flex flex-col">
            <div className="px-4 py-2.5 border-b flex items-center justify-between gap-2 flex-wrap" style={{ borderColor: 'var(--aurora-border)' }}>
              <div className="flex items-center gap-1.5 flex-wrap">
                <Camera className="w-3.5 h-3.5" style={{ color: 'var(--accent-biology)' }} />
                {[
                  { id: 'overview', label: '1. Cutaway' },
                  { id: 'top', label: '2. Top-Down' },
                  { id: 'side', label: '3. Profile' },
                ].map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => selectCellPreset(cam.id)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer"
                    style={{
                      backgroundColor: !compareMode && activePreset === cam.id ? 'var(--accent-biology)' : 'var(--aurora-pill-bg)',
                      borderColor: 'var(--aurora-border)',
                      color: !compareMode && activePreset === cam.id ? '#070B14' : 'var(--aurora-text)',
                    }}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer"
                style={{
                  backgroundColor: showLabels ? 'var(--accent-chemistry)' : 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: showLabels ? '#070B14' : 'var(--aurora-text)',
                }}
              >
                <Eye className="w-3 h-3" />
                <span>{showLabels ? 'Labels On' : 'Labels Off'}</span>
              </button>
            </div>

            <div className="relative h-[430px] w-full">
              {canRender3D ? (
                <Scene3D
                  cellType={cellType}
                  compareMode={compareMode}
                  explode={explode}
                  layers={layers}
                  selectedOrg={selectedOrg}
                  hoveredOrg={hoveredOrg}
                  onSelectOrg={handleSelectOrg}
                  onHoverOrg={setHoveredOrg}
                  showLabels={showLabels}
                  activeAnimId={activeAnimId}
                  proteinJourneyStep={proteinJourneyStep}
                  activePreset={activePreset}
                  presetTrigger={presetTrigger}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2" style={{ backgroundColor: 'var(--aurora-bg)' }}>
                  <p className="text-sm font-bold" style={{ color: 'var(--accent-biology)' }}>
                    2D Cell Comparison ({cellType === 'plant' ? 'Plant Cell' : 'Animal Cell'})
                  </p>
                  <p className="text-xs max-w-md" style={{ color: 'var(--aurora-text-muted)' }}>
                    Select any organelle pill on the right to review its function and size in micrometers.
                  </p>
                </div>
              )}

              {/* Hover Tooltip */}
              {hoveredOrg && (
                <div className="absolute bottom-3 left-3 z-20 aurora-glass px-3 py-1.5 rounded-xl border text-xs pointer-events-none" style={{ borderColor: hoveredOrg.color }}>
                  <span className="font-bold" style={{ color: hoveredOrg.color }}>{hoveredOrg.name}</span>
                  <span className="ml-2 font-mono text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>{hoveredOrg.sizeMicrons}</span>
                </div>
              )}

              {/* Realistic Scale Bar Overlay */}
              <div className="absolute bottom-3 right-3 z-20 aurora-glass px-3 py-1.5 rounded-xl border text-[11px] font-mono pointer-events-none flex items-center gap-2" style={{ borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}>
                <span className="inline-block w-14 h-1 rounded-full" style={{ backgroundColor: 'var(--accent-biology-chloroplast)' }} />
                <span>Scale: 10 µm</span>
              </div>

              {caption && (
                <div className="absolute top-3 left-3 z-20 pointer-events-none max-w-md">
                  <CauseEffectBanner caption={caption} />
                </div>
              )}
            </div>
          </div>

          {/* Plant vs Animal Comparison Card */}
          <ConceptLens
            title={compareMode ? 'Side-by-Side Comparison: Plant vs Animal' : 'Cell Function Legend & Size Scale'}
            badge={compareMode ? 'Compare Mode' : 'Color Legend'}
            accent="var(--accent-biology)"
            summary="Organelles are color-coded by role and measured in micrometers (1 µm = 0.001 mm)."
          >
            <div className="flex flex-wrap gap-2">
              {FUNCTION_CATEGORIES.map((cat) => (
                <span
                  key={cat.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold"
                  style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
                >
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span>{cat.label}</span>
                </span>
              ))}
            </div>

            {compareMode && (
              <div className="overflow-x-auto pt-2">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b" style={{ borderColor: 'var(--aurora-border)', color: 'var(--aurora-text-muted)' }}>
                      <th className="py-1.5 pr-3">Feature</th>
                      <th className="py-1.5 pr-3" style={{ color: 'var(--accent-biology-chloroplast)' }}>Plant Cell</th>
                      <th className="py-1.5" style={{ color: 'var(--accent-biology)' }}>Animal Cell</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CELL_COMPARISON_ROWS.map((row) => (
                      <tr key={row.feature} className="border-b last:border-0" style={{ borderColor: 'var(--aurora-border)' }}>
                        <td className="py-1.5 pr-3 font-bold" style={{ color: 'var(--aurora-text)' }}>{row.feature}</td>
                        <td className="py-1.5 pr-3" style={{ color: 'var(--aurora-text-muted)' }}>{row.plant}</td>
                        <td className="py-1.5" style={{ color: 'var(--aurora-text-muted)' }}>{row.animal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </ConceptLens>
        </div>

        {/* Right Controls */}
        <div className="lg:col-span-4 space-y-4">
          <div className="aurora-card rounded-2xl p-4 space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold" style={{ color: 'var(--aurora-text)' }}>Explode Organelles (Leader Lines)</span>
                <span className="font-mono font-bold" style={{ color: 'var(--accent-biology)' }}>{Math.round(explode * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                aria-label="Explode cell organelles"
                value={Math.round(explode * 100)}
                onChange={(e) => setExplode(Number(e.target.value) / 100)}
                className={`w-full accent-rose-400 cursor-pointer rounded ${
                  proc.activeControlHint === 'Explode Organelles (Leader Lines)' ? 'procedure-control-active' : ''
                }`}
              />
            </div>

            {/* Layer Visibility Toggles */}
            <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--aurora-border)' }}>
              <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--aurora-text-muted)' }}>
                <Layers className="w-3.5 h-3.5" style={{ color: 'var(--accent-chemistry)' }} />
                <span>Cutaway Layers</span>
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { key: 'wall', label: 'Cell Wall' },
                  { key: 'membrane', label: 'Membrane' },
                  { key: 'cytoplasm', label: 'Cytoplasm' },
                  { key: 'cytoskeleton', label: 'Cytoskeleton' },
                ].map((lyr) => {
                  const disabled = lyr.key === 'wall' && cellType === 'animal' && !compareMode;
                  return (
                    <button
                      key={lyr.key}
                      type="button"
                      disabled={disabled}
                      onClick={() => setLayers((prev) => ({ ...prev, [lyr.key]: !prev[lyr.key] }))}
                      className={`px-2.5 py-2 min-h-[40px] rounded-xl border text-[11px] font-bold cursor-pointer disabled:opacity-35 ${
                        proc.activeControlHint === lyr.label ? 'procedure-control-active' : ''
                      }`}
                      style={{
                        backgroundColor: layers[lyr.key] ? 'var(--aurora-surface-hover)' : 'var(--aurora-pill-bg)',
                        borderColor: layers[lyr.key] ? 'var(--accent-biology)' : 'var(--aurora-border)',
                        color: 'var(--aurora-text)',
                      }}
                    >
                      {layers[lyr.key] ? '✓ ' : ''}{lyr.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Selected Organelle Card */}
          <div className="aurora-card rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-biology)' }}>
              {selectedOrg ? selectedOrg.name : 'Click an Organelle'}
            </h3>
            {selectedOrg ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-mono" style={{ color: 'var(--aurora-text-muted)' }}>
                  <span>Typical Scale: <strong style={{ color: selectedOrg.color }}>{selectedOrg.sizeMicrons}</strong></span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--aurora-text)' }}>
                  {selectedOrg.functionSentence}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => triggerOrganelleAnimation(selectedOrg)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs font-bold text-slate-950 cursor-pointer"
                    style={{ backgroundColor: selectedOrg.color }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{selectedOrg.animationLabel || 'Animate Function'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTermKey(selectedOrg.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer"
                    style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: selectedOrg.color, color: selectedOrg.color }}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Deep Concept</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                Click any organelle in 3D (or select below) to fly in, animate its live process, and inspect its scale.
              </p>
            )}

            <div className="flex flex-wrap gap-1.5 pt-2 border-t" style={{ borderColor: 'var(--aurora-border)' }}>
              {organelles.map((org) => (
                <button
                  key={org.id}
                  type="button"
                  onClick={() => handleSelectOrg(org)}
                  className="px-2.5 py-1.5 min-h-[36px] rounded-lg border text-[11px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: selectedOrg?.id === org.id ? org.color : 'var(--aurora-pill-bg)',
                    borderColor: org.color,
                    color: selectedOrg?.id === org.id ? '#070B14' : 'var(--aurora-text)',
                  }}
                >
                  {org.name}
                </button>
              ))}
            </div>
          </div>

          <PredictFirstPrompt
            question="When comparing Plant and Animal cells, what happens to chloroplast and cellulose cell-wall counts?"
            correctChoice="down"
            reason="Animal cells lack chloroplasts and rigid cellulose walls, using lysosomes and paired centrioles instead."
          />
        </div>
      </div>

      <LiveReadoutRegion
        message={`${compareMode ? 'Side-by-side compare' : `${cellType} cell`}, ${organelles.length} organelles${selectedOrg ? `, inspecting ${selectedOrg.name} (${selectedOrg.sizeMicrons})` : ''}`}
      />
    </div>
  );
}
