import { useState, useMemo, useCallback, useEffect } from 'react';
import { Dna, RotateCcw, BookMarked, Award, BookOpen, Eye, HelpCircle, Camera } from 'lucide-react';
import Scene3D from './Scene3D';
import { getOrganellesForCellType } from './model';
import { cellExplorerConfig } from '../../../learning/configs/biologyConfigs';
import LabNotebookModal from '../../../learning/LabNotebook/LabNotebookModal';
import CompletionReportModal from '../../../learning/CompletionReport/CompletionReportModal';
import TermExplanationModal from '../../../learning/TermExplanation/TermExplanationModal';
import LessonBeatsPlayer from '../../../learning/LessonBeats/LessonBeatsPlayer';
import CauseEffectBanner from '../../../learning/CauseEffectBanner';
import PredictFirstPrompt from '../../../learning/PredictFirst/PredictFirstPrompt';
import LiveReadoutRegion from '../../../learning/LiveReadoutRegion';
import { useQuality } from '../../../core3d/hooks/useQuality';
import { useCameraPresetKeys } from '../../../core3d/hooks/useCameraPresetKeys';

const CELL_PRESET_KEYS = { 1: 'overview', 2: 'top', 3: 'side' };

const CELL_BEATS = [
  { at: 0, duration: 850, action: 'overview', caption: 'Cut-away eukaryotic cell ready on the Biology stage.' },
  { at: 850, duration: 850, action: 'org:nucleus', caption: 'Starting at the Nucleus — the cell’s DNA command center.' },
  { at: 1700, duration: 800, action: 'overview', caption: 'Click any organelle or drag the Explode slider to inspect!' },
];

const QUIZ_TARGETS = ['nucleus', 'mitochondria', 'chloroplast', 'golgi'];

export default function CellExplorerExperiment() {
  const { canRender3D } = useQuality();
  const [cellType, setCellType] = useState('plant');
  const [explode, setExplode] = useState(0);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [activePreset, setActivePreset] = useState('overview');
  const [presetTrigger, setPresetTrigger] = useState(0);

  const selectCellPreset = useCallback((p) => {
    setActivePreset(p);
    setPresetTrigger((n) => n + 1);
  }, []);
  useCameraPresetKeys(CELL_PRESET_KEYS, selectCellPreset);

  const [quizActive, setQuizActive] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizHits, setQuizHits] = useState(0);

  const [caption, setCaption] = useState('');
  const [activeTermKey, setActiveTermKey] = useState(null);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);
  const [records, setRecords] = useState([
    {
      id: 1,
      time: 'Initial',
      title: 'Cell Explorer Initialized',
      detail: 'Plant cell model active with cell wall, chloroplasts, central vacuole, and shared organelles.',
      resultValue: 'Plant Cell (7 Organelles)',
    },
  ]);

  const organelles = useMemo(() => getOrganellesForCellType(cellType), [cellType]);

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

  const handleSelectOrg = useCallback(
    (org) => {
      setSelectedOrg(org);
      setActivePreset(`org:${org.id}`);
      setPresetTrigger((t) => t + 1);

      if (quizActive) {
        const expectedId = QUIZ_TARGETS[quizIdx];
        if (org.id === expectedId) {
          const nextHits = quizHits + 1;
          setQuizHits(nextHits);
          setCaption(`Correct! Found ${org.name}!`);
          addRecord(`Quiz Match: ${org.name}`, org.functionSentence, 'Correct ✓');
          if (quizIdx + 1 >= QUIZ_TARGETS.length) {
            setQuizActive(false);
            setTimeout(() => setIsCompletionOpen(true), 600);
          } else {
            setQuizIdx((i) => i + 1);
          }
        } else {
          setCaption(`That is ${org.name}. Keep looking for the target organelle!`);
        }
        return;
      }

      setCaption(`${org.name}: ${org.functionSentence}`);
      addRecord(`Inspected ${org.name}`, org.functionSentence, cellType.toUpperCase());
    },
    [quizActive, quizIdx, quizHits, cellType, addRecord]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return;
      if (e.key === '1') {
        setActivePreset('overview');
        setPresetTrigger((t) => t + 1);
      } else if (e.key === '2') {
        setActivePreset('top');
        setPresetTrigger((t) => t + 1);
      } else if (e.key === '3') {
        setActivePreset('side');
        setPresetTrigger((t) => t + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const currentQuizTarget = QUIZ_TARGETS[quizIdx];
  const quizTargetName =
    organelles.find((o) => o.id === currentQuizTarget)?.name || 'Nucleus & Nucleolus';

  return (
    <div className="w-full flex flex-col space-y-4">
      <TermExplanationModal
        activeTermKey={activeTermKey}
        onClose={() => setActiveTermKey(null)}
        terms={cellExplorerConfig.terms}
        applications={cellExplorerConfig.applications}
        title="Cell Organelles Glossary"
        categoryLabel="Cell Biology"
      />

      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        experimentId="cell-explorer"
        experimentTitle="Plant & Animal Cell Explorer"
        records={records}
        onClearRecords={() => setRecords([])}
        currentState={{
          'Cell Type': cellType === 'plant' ? 'Plant Cell' : 'Animal Cell',
          'Visible Organelles': organelles.length,
          'Selected Organelle': selectedOrg?.name || 'None',
          'Explode View': `${Math.round(explode * 100)}%`,
        }}
        comparisonSchema={cellExplorerConfig.comparisonSchema}
      />

      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        reportBuilder={cellExplorerConfig.reportBuilder}
        reportState={{
          quizScore: { correct: Math.max(1, quizHits), total: QUIZ_TARGETS.length },
          measurementsCount: records.length,
        }}
      />

      {/* Toolbar */}
      <div className="aurora-glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-biology)', color: '#070B14' }}>
            <Dna className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
              Plant &amp; Animal Cell Explorer 3D
            </h2>
            <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
              What to observe: plant-exclusive <strong style={{ color: 'var(--accent-biology-chloroplast)' }}>cell wall, chloroplasts &amp; central vacuole</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LessonBeatsPlayer
            experimentId="cell-explorer"
            beats={CELL_BEATS}
            onBeatAction={(a) => {
              setActivePreset(a);
              setPresetTrigger((t) => t + 1);
            }}
          />
          <button
            type="button"
            onClick={() => {
              setCellType('plant');
              setQuizIdx(0);
              setQuizHits(0);
              setQuizActive((q) => !q);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: quizActive ? 'var(--accent-biology)' : 'var(--aurora-pill-bg)',
              borderColor: 'var(--accent-biology)',
              color: quizActive ? '#070B14' : 'var(--accent-biology)',
            }}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{quizActive ? 'Exit Quiz' : 'Find-Organelle Quiz'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsNotebookOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>Notebook ({records.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setIsCompletionOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--sem-success)' }}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTermKey('nucleus')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--accent-biology)' }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Glossary</span>
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 aurora-card rounded-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
            <div className="flex items-center gap-1.5">
              {['plant', 'animal'].map((t) => (
                <button
                  key={t}
                  type="button"
                  disabled={quizActive && t === 'animal'}
                  onClick={() => {
                    setCellType(t);
                    setSelectedOrg(null);
                    setCaption(`Switched to ${t === 'plant' ? 'Plant Cell (has Wall & Chloroplasts)' : 'Animal Cell (no Cell Wall)'}`);
                  }}
                  className="px-3 py-1 rounded-lg border text-xs font-bold cursor-pointer disabled:opacity-40"
                  style={{
                    backgroundColor: cellType === t ? (t === 'plant' ? 'var(--accent-biology-chloroplast)' : 'var(--accent-biology)') : 'var(--aurora-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: cellType === t ? '#070B14' : 'var(--aurora-text)',
                  }}
                >
                  {t === 'plant' ? 'Plant Cell' : 'Animal Cell'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <Camera className="w-3.5 h-3.5" style={{ color: 'var(--accent-biology)' }} />
              {[
                { id: 'overview', label: '1. Overview' },
                { id: 'top', label: '2. Top' },
                { id: 'side', label: '3. Side' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActivePreset(p.id);
                    setPresetTrigger((t) => t + 1);
                  }}
                  className="px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: activePreset === p.id ? 'var(--accent-biology)' : 'var(--aurora-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: activePreset === p.id ? '#070B14' : 'var(--aurora-text)',
                  }}
                >
                  {p.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] cursor-pointer"
                style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
              >
                <Eye className="w-3 h-3" />
                <span>{showLabels ? 'Labels On' : 'Labels Off'}</span>
              </button>
            </div>
          </div>

          {quizActive && (
            <div className="px-4 py-2 border-b text-xs font-bold flex items-center justify-between" style={{ backgroundColor: 'var(--aurora-surface-hover)', borderColor: 'var(--accent-biology)', color: 'var(--aurora-text)' }}>
              <span>
                Quiz ({quizIdx + 1}/{QUIZ_TARGETS.length}): Click the{' '}
                <strong style={{ color: 'var(--accent-biology)' }}>{quizTargetName}</strong> in 3D!
              </span>
              <span className="font-mono">Score: {quizHits}</span>
            </div>
          )}

          <div className="relative h-[400px] w-full">
            {canRender3D ? (
              <Scene3D
                cellType={cellType}
                explode={explode}
                selectedOrg={selectedOrg}
                onSelectOrg={handleSelectOrg}
                showLabels={showLabels && !quizActive}
                activePreset={activePreset}
                presetTrigger={presetTrigger}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-4 gap-2" style={{ backgroundColor: 'var(--aurora-bg)' }}>
                <p className="text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>
                  2D Classic {cellType === 'plant' ? 'Plant' : 'Animal'} Cell Diagram
                </p>
                <div className="flex flex-wrap gap-2 justify-center max-w-md">
                  {organelles.map((org) => (
                    <button
                      key={org.id}
                      type="button"
                      onClick={() => handleSelectOrg(org)}
                      className="px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
                      style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: org.color, color: org.color }}
                    >
                      {org.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {caption && (
              <div className="absolute top-3 left-3 z-20 pointer-events-none">
                <CauseEffectBanner caption={caption} />
              </div>
            )}
          </div>

          <div className="p-4 border-t flex flex-wrap items-center justify-between gap-4" style={{ borderColor: 'var(--aurora-border)' }}>
            <div className="flex-1 min-w-[200px]">
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="cell-explode" className="font-bold" style={{ color: 'var(--aurora-text)' }}>
                  Explode View Separation
                </label>
                <span className="font-mono font-bold" style={{ color: 'var(--accent-biology)' }}>
                  {Math.round(explode * 100)}%
                </span>
              </div>
              <input
                id="cell-explode"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={explode}
                onChange={(e) => setExplode(Number(e.target.value))}
                className="w-full accent-rose-400 cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setExplode(0);
                setSelectedOrg(null);
                setActivePreset('overview');
                setPresetTrigger((t) => t + 1);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset View</span>
            </button>
          </div>
        </div>

        {/* Right Inspector + Predict First */}
        <div className="lg:col-span-4 space-y-4">
          <div className="aurora-card rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-biology)' }}>
              Organelle Inspector
            </h3>
            {selectedOrg ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold" style={{ color: selectedOrg.color }}>
                    {selectedOrg.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTermKey(selectedOrg.id)}
                    className="text-xs underline font-semibold cursor-pointer"
                    style={{ color: 'var(--accent-biology)' }}
                  >
                    Term Details →
                  </button>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--aurora-text)' }}>
                  {selectedOrg.functionSentence}
                </p>
              </div>
            ) : (
              <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                Click any organelle in the 3D cell (or select below) to fly in and inspect its function.
              </p>
            )}

            <div className="flex flex-wrap gap-1.5 pt-2">
              {organelles.map((org) => (
                <button
                  key={org.id}
                  type="button"
                  onClick={() => handleSelectOrg(org)}
                  className="px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: selectedOrg?.id === org.id ? org.color : 'var(--aurora-pill-bg)',
                    borderColor: org.color,
                    color: selectedOrg?.id === org.id ? '#070B14' : 'var(--aurora-text)',
                  }}
                >
                  {org.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <PredictFirstPrompt
            question="When switching from a Plant Cell to an Animal Cell, what happens to the total count of organelles with chloroplasts & cell wall?"
            correctChoice="down"
            reason="Animal cells lack a rigid cellulose cell wall, chloroplasts, and a large central vacuole."
          />
        </div>
      </div>

      <LiveReadoutRegion
        message={`${cellType === 'plant' ? 'Plant' : 'Animal'} cell active (${organelles.length} organelles)${selectedOrg ? `, selected: ${selectedOrg.name}` : ''}`}
      />
    </div>
  );
}
