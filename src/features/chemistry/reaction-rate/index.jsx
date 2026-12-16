import { lazy, Suspense, useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Gauge,
  Play,
  Pause,
  RotateCcw,
  BookMarked,
  Award,
  BookOpen,
  Camera,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import Scene3D from './Scene3D';
import { stepReactionVessel, buildRateCurvePoints, calculateRateMultiplier } from './model';
import {
  INITIAL_VESSEL_STATE,
  INVESTIGATION_PRESETS,
} from '../../../components/experiments/chemistry/reactionRateData';
import ReactionRateComparison from '../../../components/experiments/chemistry/ReactionRateComparison';
import LabSafetyOverlay from '../LabSafetyOverlay';
import { reactionRateConfig } from '../../../learning/configs/chemistryConfigs';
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

const RATE_PRESET_KEYS = { 1: 'bench', 2: 'particles', 3: 'vessels' };

const LegacyReactionRateExperiment = lazy(() =>
  import('../../../components/experiments/chemistry/ReactionRateExperiment')
);

const RATE_BEATS = [
  { at: 0, duration: 850, action: 'bench', caption: 'Dual reaction flasks on hot plates with gas syringes.' },
  { at: 850, duration: 850, action: 'particles', caption: 'Microscopic particle speed scales with √T and concentration.' },
  { at: 1700, duration: 750, action: 'bench', caption: 'Start both flasks and compare CO₂ evolution curves!' },
];

export default function ReactionRateExperiment3D() {
  const { canRender3D } = useQuality();

  const [vesselA, setVesselA] = useState({ ...INITIAL_VESSEL_STATE });
  const [vesselB, setVesselB] = useState({
    ...INITIAL_VESSEL_STATE,
    temperature: 45,
    surfaceArea: 'powder',
  });
  const [activePresetId, setActivePresetId] = useState('temp');
  const [particleVesselId, setParticleVesselId] = useState('A');
  const [activeCamPreset, setActiveCamPreset] = useState('bench');
  const [presetTrigger, setPresetTrigger] = useState(0);

  const selectRatePreset = useCallback((p) => {
    setActiveCamPreset(p);
    setPresetTrigger((n) => n + 1);
  }, []);
  useCameraPresetKeys(RATE_PRESET_KEYS, selectRatePreset);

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
      title: '3D Reaction Kinetics Ready',
      detail: 'Flask A (20°C, Lumps) vs Flask B (45°C, Powder).',
      resultValue: 'Dual Vessels Ready',
    },
  ]);

  const showCaption = useCallback((text) => {
    setCaption(text);
    if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
    captionTimerRef.current = setTimeout(() => setCaption(''), 2500);
  }, []);

  const addRecord = useCallback((title, detail, resultValue) => {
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

  const isAnyRunning = vesselA.isRunning || vesselB.isRunning;

  useEffect(() => {
    if (!isAnyRunning) return undefined;
    let last = performance.now();
    let rafId;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setVesselA((prev) => stepReactionVessel(prev, dt));
      setVesselB((prev) => stepReactionVessel(prev, dt));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAnyRunning]);

  const curveData = useMemo(() => buildRateCurvePoints(vesselA, vesselB), [vesselA, vesselB]);

  const autoCompletedSteps = useMemo(() => {
    const done = [];
    if (activePresetId === 'temp' && (vesselA.elapsedTime > 0.5 || vesselB.elapsedTime > 0.5)) done.push(1);
    if (activeCamPreset === 'particles') done.push(2);
    if (activePresetId === 'conc' && vesselB.elapsedTime > 0.5) done.push(3);
    if (activePresetId === 'surface' && vesselB.elapsedTime > 0.5) done.push(4);
    if ((activePresetId === 'catalyst' || vesselB.hasCatalyst) && vesselB.elapsedTime > 0.5) done.push(5);
    return done;
  }, [activePresetId, activeCamPreset, vesselA.elapsedTime, vesselB.elapsedTime, vesselB.hasCatalyst]);

  const proc = useProcedureStep({
    procedure: reactionRateConfig.procedure,
    autoCompletedSteps,
  });

  const handleResetStep = useCallback(() => {
    setVesselA({ ...INITIAL_VESSEL_STATE });
    setVesselB({ ...INITIAL_VESSEL_STATE, temperature: 45, surfaceArea: 'powder' });
    setActivePresetId('temp');
    setActiveCamPreset('bench');
    setPresetTrigger((t) => t + 1);
  }, []);

  const handleApplyPreset = (preset) => {
    setActivePresetId(preset.id);
    setVesselA((p) => ({ ...p, ...preset.vesselA, gasVolume: 0, elapsedTime: 0, isRunning: false, isCompleted: false }));
    setVesselB((p) => ({ ...p, ...preset.vesselB, gasVolume: 0, elapsedTime: 0, isRunning: false, isCompleted: false }));
    showCaption(`Loaded ${preset.title}`);
    addRecord(`Preset: ${preset.title}`, preset.desc, 'Vessels Configured');
  };

  if (!canRender3D) {
    return (
      <div className="legacy-surface">
        <LabSafetyOverlay />
        <Suspense fallback={<div className="p-8 text-center text-xs">Loading 2D Reaction Rate…</div>}>
          <LegacyReactionRateExperiment />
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
        terms={reactionRateConfig.terms}
        applications={reactionRateConfig.applications}
        title="Collision Theory Glossary"
        categoryLabel="Chemical Kinetics"
      />

      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        experimentId="reaction-rate"
        experimentTitle="Reaction Rate 3D Kinetics"
        records={notebookRecords}
        onClearRecords={() => setNotebookRecords([])}
        currentState={{
          'Flask A Conditions': `${vesselA.temperature}°C, ${vesselA.concentration}M, ${vesselA.surfaceArea}`,
          'Flask A Gas Volume': `${vesselA.gasVolume.toFixed(1)} mL`,
          'Flask B Conditions': `${vesselB.temperature}°C, ${vesselB.concentration}M, ${vesselB.surfaceArea}`,
          'Flask B Gas Volume': `${vesselB.gasVolume.toFixed(1)} mL`,
          'Rate Multiplier Ratio': `${(calculateRateMultiplier(vesselB) / calculateRateMultiplier(vesselA)).toFixed(2)}×`,
        }}
        comparisonSchema={reactionRateConfig.comparisonSchema}
      />

      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        config={reactionRateConfig}
        reportBuilder={reactionRateConfig.reportBuilder}
        reportState={{ measurementsCount: notebookRecords.length }}
      />

      <ResetConfirmationModal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={() => {
          setVesselA({ ...INITIAL_VESSEL_STATE });
          setVesselB({ ...INITIAL_VESSEL_STATE, temperature: 45, surfaceArea: 'powder' });
        }}
        recordsCount={notebookRecords.length}
      />

      {/* Toolbar */}
      <div className="aurora-glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-chemistry)', color: '#070B14' }}>
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--aurora-text)' }}>
              What to observe: <span style={{ color: 'var(--accent-chemistry)' }}>CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑</span> speed with heat, strength, powder &amp; catalyst
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LessonBeatsPlayer
            experimentId="reaction-rate"
            beats={RATE_BEATS}
            onBeatAction={(a) => {
              if (['bench', 'particles', 'vessels'].includes(a)) {
                setActiveCamPreset(a);
                setPresetTrigger((t) => t + 1);
              }
            }}
          />
          <button
            type="button"
            onClick={() => {
              const next = !isAnyRunning;
              setVesselA((p) => ({ ...p, isRunning: next }));
              setVesselB((p) => ({ ...p, isRunning: next }));
              showCaption(next ? 'Both reactions running!' : 'Paused reactions');
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--accent-chemistry)', color: '#070B14' }}
          >
            {isAnyRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isAnyRunning ? 'Pause Both' : 'Start Both Vessels'}</span>
          </button>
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
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--sem-success)' }}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTermKey('collision-theory')}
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
        procedure={reactionRateConfig.procedure}
        currentStep={proc.currentStep}
        onStepChange={proc.setCurrentStep}
        completedStepIds={proc.completedStepIds}
        autoCompletedSteps={autoCompletedSteps}
        mode={proc.mode}
        onModeChange={proc.setMode}
        onResetStep={handleResetStep}
        takeaway={reactionRateConfig.takeaway}
        onOpenReport={() => setIsCompletionOpen(true)}
      />

      {/* Investigation Presets */}
      <div className="aurora-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-chemistry)' }}>
          Investigation Presets:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {INVESTIGATION_PRESETS.map((pr) => {
            const label = pr.title.split(':')[1]?.trim() || pr.title;
            return (
              <button
                key={pr.id}
                type="button"
                onClick={() => handleApplyPreset(pr)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  proc.activeControlHint === label ? 'procedure-control-active' : ''
                }`}
                style={{
                  backgroundColor: activePresetId === pr.id ? 'var(--accent-chemistry)' : 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: activePresetId === pr.id ? '#070B14' : 'var(--aurora-text)',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Bench + Controls & Rate Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 aurora-card rounded-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
            <div className="flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" style={{ color: 'var(--accent-chemistry)' }} />
              {[
                { id: 'bench', label: '1. Dual Bench' },
                { id: 'particles', label: '2. Particle Chamber' },
                { id: 'vessels', label: '3. Flasks' },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setActiveCamPreset(c.id);
                    setPresetTrigger((t) => t + 1);
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    proc.activeControlHint === c.label ? 'procedure-control-active' : ''
                  }`}
                  style={{
                    backgroundColor: activeCamPreset === c.id ? 'var(--accent-chemistry)' : 'var(--aurora-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: activeCamPreset === c.id ? '#070B14' : 'var(--aurora-text)',
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <span style={{ color: 'var(--aurora-text-muted)' }}>Inspect:</span>
              {['A', 'B'].map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setParticleVesselId(id)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    proc.activeControlHint === c.label ? 'procedure-control-active' : ''
                  }`}
                  style={{
                    backgroundColor: particleVesselId === id ? 'var(--accent-physics)' : 'var(--aurora-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: particleVesselId === id ? '#070B14' : 'var(--aurora-text)',
                  }}
                >
                  Flask {id}
                </button>
              ))}
            </div>
          </div>

          <div className="relative h-[380px] w-full">
            <Scene3D
              vesselA={vesselA}
              vesselB={vesselB}
              particleVesselId={particleVesselId}
              onSelectParticleVessel={setParticleVesselId}
              activePreset={activeCamPreset}
              presetTrigger={presetTrigger}
            />
            {caption && (
              <div className="absolute top-3 left-3 z-20 pointer-events-none">
                <CauseEffectBanner caption={caption} />
              </div>
            )}
          </div>

          {/* Controls for Vessel A & Vessel B */}
          <div className="p-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-4" style={{ borderColor: 'var(--aurora-border)' }}>
            {[
              { id: 'A', state: vesselA, setter: setVesselA, title: 'Flask A (Control)' },
              { id: 'B', state: vesselB, setter: setVesselB, title: 'Flask B (Comparison)' },
            ].map((v) => (
              <div key={v.id} className="p-3 rounded-xl border space-y-2.5" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>{v.title}</span>
                  <span className="text-[11px] font-mono" style={{ color: 'var(--accent-chemistry)' }}>
                    {v.state.gasVolume.toFixed(0)} mL
                  </span>
                </div>
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span style={{ color: 'var(--aurora-text-muted)' }}>Temperature</span>
                    <span className="font-mono font-bold" style={{ color: 'var(--aurora-text)' }}>{v.state.temperature}°C</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="75"
                    step="5"
                    value={v.state.temperature}
                    onChange={(e) => {
                      const t = Number(e.target.value);
                      v.setter((p) => ({ ...p, temperature: t }));
                      showCaption(`Flask ${v.id} Temp → ${t}°C (particle speed ∝ √T)`);
                    }}
                    className="w-full accent-teal-400 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span style={{ color: 'var(--aurora-text-muted)' }}>[HCl] Concentration</span>
                    <span className="font-mono font-bold" style={{ color: 'var(--aurora-text)' }}>{v.state.concentration.toFixed(1)} M</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="3.0"
                    step="0.5"
                    value={v.state.concentration}
                    onChange={(e) => {
                      const c = Number(e.target.value);
                      v.setter((p) => ({ ...p, concentration: c }));
                      showCaption(`Flask ${v.id} [HCl] → ${c.toFixed(1)}M`);
                    }}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>
                <div className="flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      v.setter((p) => ({
                        ...p,
                        surfaceArea: p.surfaceArea === 'lumps' ? 'powder' : 'lumps',
                      }))
                    }
                    className="px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer"
                    style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
                  >
                    Solid: {v.state.surfaceArea === 'powder' ? 'Powder (2.6×)' : 'Lumps'}
                  </button>
                  <button
                    type="button"
                    onClick={() => v.setter((p) => ({ ...p, hasCatalyst: !p.hasCatalyst }))}
                    className="px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer"
                    style={{
                      backgroundColor: v.state.hasCatalyst ? 'var(--accent-physics)' : 'var(--aurora-bg)',
                      borderColor: 'var(--aurora-border)',
                      color: v.state.hasCatalyst ? '#070B14' : 'var(--aurora-text)',
                    }}
                  >
                    {v.state.hasCatalyst ? 'Catalyst ON' : '+ Catalyst'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Live Rate Curve + Predict First */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          <div className="aurora-card rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--aurora-text)' }}>
              Projected CO₂ Gas Evolution Curve
            </h3>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={curveData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--aurora-border)" />
                  <XAxis dataKey="time" tick={{ fill: 'var(--aurora-text-muted)', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'var(--aurora-text-muted)', fontSize: 11 }} unit="mL" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--aurora-surface)',
                      borderColor: 'var(--aurora-border)',
                      color: 'var(--aurora-text)',
                      fontSize: '11px',
                    }}
                  />
                  <Line type="monotone" dataKey="flaskA" name="Flask A" stroke="var(--accent-physics)" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="flaskB" name="Flask B" stroke="var(--accent-chemistry)" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <PredictFirstPrompt
            question="If you raise temperature from 20°C to 50°C while keeping [HCl] constant, what happens to the reaction rate?"
            correctChoice="up"
            reason="Higher temperature increases particle speeds (∝ √T) and doubles the fraction exceeding activation energy roughly every +10°C."
          />
        </div>
      </div>

      {/* Preserved Comparative Analysis */}
      <div className="legacy-surface">
        <ReactionRateComparison vesselA={vesselA} vesselB={vesselB} />
      </div>

      <LiveReadoutRegion
        message={`Flask A: ${vesselA.gasVolume.toFixed(0)} mL at ${vesselA.temperature}°C; Flask B: ${vesselB.gasVolume.toFixed(0)} mL at ${vesselB.temperature}°C`}
      />
    </div>
  );
}
