import { lazy, Suspense, useState, useMemo, useCallback } from 'react';
import { Compass, RotateCcw, BookMarked, Award, Sparkles } from 'lucide-react';
import Scene3D from './Scene3D';
import { OPTICAL_MEDIA, computeSnellRefraction, computeWaveSpeed } from './model';
import ConceptLens from '../../../core3d/ConceptLens';
import WavefrontViewCanvas from '../WavefrontViewCanvas';
import LabNotebookModal from '../../../learning/LabNotebook/LabNotebookModal';
import CompletionReportModal from '../../../learning/CompletionReport/CompletionReportModal';
import CauseEffectBanner from '../../../learning/CauseEffectBanner';
import LessonBeatsPlayer from '../../../learning/LessonBeats/LessonBeatsPlayer';
import PredictFirstPrompt from '../../../learning/PredictFirst/PredictFirstPrompt';
import LiveReadoutRegion from '../../../learning/LiveReadoutRegion';
import ProcedureBar from '../../../learning/ProcedureBar/ProcedureBar';
import { useProcedureStep } from '../../../learning/ProcedureBar/useProcedureStep';
import { refractionConfig } from '../../../learning/configs/physicsConfigs';
import { useQuality } from '../../../core3d/hooks/useQuality';
import { useCameraPresetKeys } from '../../../core3d/hooks/useCameraPresetKeys';

const REFRACTION_PRESET_KEYS = { 1: 'student', 2: 'topdown', 3: 'student' };

const LegacyRefractionExperiment = lazy(() =>
  import('../../../components/experiments/physics/RefractionExperiment')
);

const REFRACTION_BEATS = [
  { at: 0, duration: 900, action: 'camera:student', caption: 'Inspecting optical boundary between Medium 1 and Medium 2.' },
  { at: 900, duration: 900, action: 'camera:student', caption: 'Light bends toward or away from the normal by Snell’s Law.' },
];

export default function RefractionExperiment3D() {
  const { canRender3D, isHigh } = useQuality();
  const [m1Idx, setM1Idx] = useState(0);
  const [m2Idx, setM2Idx] = useState(1);
  const [incidentAngle, setIncidentAngle] = useState(45);
  const [showDispersion, setShowDispersion] = useState(true);
  const [activePreset, setActivePreset] = useState('student');
  const [presetTrigger, setPresetTrigger] = useState(0);

  const selectRefrPreset = useCallback((p) => {
    setActivePreset(p);
    setPresetTrigger((n) => n + 1);
  }, []);
  useCameraPresetKeys(REFRACTION_PRESET_KEYS, selectRefrPreset);
  const [caption, setCaption] = useState('');
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);
  const [records, setRecords] = useState([
    {
      id: 1,
      time: 'Initial',
      title: 'Refraction Bench Ready',
      detail: 'Air (n=1.0) → Water (n=1.333) at 45° incidence.',
      resultValue: 'θ₂ = 32.0°',
    },
  ]);

  const m1 = OPTICAL_MEDIA[m1Idx];
  const m2 = OPTICAL_MEDIA[m2Idx];
  const snell = useMemo(
    () => computeSnellRefraction(m1.n, m2.n, incidentAngle),
    [m1.n, m2.n, incidentAngle]
  );
  const v1 = computeWaveSpeed(m1.n);
  const v2 = computeWaveSpeed(m2.n);

  const autoCompletedSteps = useMemo(() => {
    const done = [];
    if (m2Idx >= 2) done.push(2);
    if (m1Idx > m2Idx) done.push(3);
    if (snell.isTIR) done.push(4);
    return done;
  }, [m1Idx, m2Idx, snell.isTIR]);

  const proc = useProcedureStep({
    procedure: refractionConfig.procedure,
    autoCompletedSteps,
  });

  const handleResetStep = useCallback(() => {
    setM1Idx(0);
    setM2Idx(1);
    setIncidentAngle(45);
  }, []);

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

  if (!canRender3D) {
    return (
      <div className="legacy-surface">
        <Suspense fallback={<div className="p-8 text-center text-xs">Loading 2D Refraction…</div>}>
          <LegacyRefractionExperiment />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col space-y-4">
      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        experimentId="refraction-of-light"
        experimentTitle="Refraction & Snell's Law 3D"
        records={records}
        onClearRecords={() => setRecords([])}
        currentState={{
          'Medium 1': `${m1.name} (n=${m1.n})`,
          'Medium 2': `${m2.name} (n=${m2.n})`,
          'Incident Angle (θ₁)': `${incidentAngle}°`,
          'Refracted Angle (θ₂)': snell.isTIR ? 'TIR' : `${snell.refractedDeg.toFixed(1)}°`,
        }}
      />

      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        experimentId="refraction-of-light"
        experimentTitle="Refraction & Snell's Law Mastery"
        principles={[
          'Snell’s Law: n₁ sin(θ₁) = n₂ sin(θ₂).',
          'Light bends toward the normal when entering a denser medium (n₂ > n₁).',
          'Total Internal Reflection occurs when n₁ > n₂ and θ₁ exceeds critical angle θ_c.',
        ]}
        formulas={['n₁ sin(θ₁) = n₂ sin(θ₂)', 'θ_c = arcsin(n₂ / n₁)']}
        measurementsCount={records.length}
        score={{ correct: 1, total: 1 }}
        realWorldApp="Optical fibers, diamond brilliance, and camera lenses rely on Snell's Law and Total Internal Reflection."
      />

      <div className="aurora-glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}>
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--aurora-text)' }}>
              What to observe: <strong style={{ color: 'var(--accent-physics)' }}>n₁ sin(θ₁) = n₂ sin(θ₂)</strong> and Total Internal Reflection
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LessonBeatsPlayer
            experimentId="refraction-of-light"
            beats={REFRACTION_BEATS}
            onBeatAction={() => {
              setActivePreset('student');
              setPresetTrigger((t) => t + 1);
            }}
          />
          <button
            type="button"
            onClick={() => setIsNotebookOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--accent-physics)', color: 'var(--accent-physics)' }}
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>Notebook ({records.length})</span>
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
            onClick={() => {
              setM1Idx(0);
              setM2Idx(1);
              setIncidentAngle(45);
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <ProcedureBar
        subject="Physics"
        procedure={refractionConfig.procedure}
        currentStep={proc.currentStep}
        onStepChange={proc.setCurrentStep}
        completedStepIds={proc.completedStepIds}
        autoCompletedSteps={autoCompletedSteps}
        mode={proc.mode}
        onModeChange={proc.setMode}
        onResetStep={handleResetStep}
        takeaway={refractionConfig.takeaway}
        onOpenReport={() => setIsCompletionOpen(true)}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 aurora-card rounded-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
            <div className="flex items-center gap-2 text-xs flex-wrap">
              <label className="font-semibold" style={{ color: 'var(--aurora-text-muted)' }}>
                Medium 1:
                <select
                  value={m1Idx}
                  onChange={(e) => setM1Idx(Number(e.target.value))}
                  className={`ml-1.5 px-2 py-1 rounded-lg border text-xs ${
                    proc.activeControlHint === 'Medium 1:' ? 'procedure-control-active' : ''
                  }`}
                  style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
                >
                  {OPTICAL_MEDIA.map((m, i) => (
                    <option key={m.id} value={i}>{m.name} ({m.n})</option>
                  ))}
                </select>
              </label>
              <label className="font-semibold" style={{ color: 'var(--aurora-text-muted)' }}>
                Medium 2:
                <select
                  value={m2Idx}
                  onChange={(e) => setM2Idx(Number(e.target.value))}
                  className={`ml-1.5 px-2 py-1 rounded-lg border text-xs ${
                    proc.activeControlHint === 'Medium 2:' ? 'procedure-control-active' : ''
                  }`}
                  style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
                >
                  {OPTICAL_MEDIA.map((m, i) => (
                    <option key={m.id} value={i}>{m.name} ({m.n})</option>
                  ))}
                </select>
              </label>
            </div>
            {isHigh && (
              <button
                type="button"
                onClick={() => setShowDispersion((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer"
                style={{
                  backgroundColor: showDispersion ? 'var(--accent-physics)' : 'var(--aurora-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: showDispersion ? '#070B14' : 'var(--aurora-text)',
                }}
              >
                <Sparkles className="w-3 h-3" />
                <span>Dispersion (High)</span>
              </button>
            )}
          </div>

          <div className="relative h-[360px] w-full">
            <Scene3D
              m1={m1}
              m2={m2}
              incidentAngle={incidentAngle}
              snell={snell}
              showDispersion={showDispersion}
              activePreset={activePreset}
              presetTrigger={presetTrigger}
            />
            {caption && (
              <div className="absolute top-3 left-3 z-20 pointer-events-none">
                <CauseEffectBanner caption={caption} />
              </div>
            )}
          </div>

          <div className="p-4 border-t space-y-2" style={{ borderColor: 'var(--aurora-border)' }}>
            <div className="flex justify-between text-xs">
              <label htmlFor="refraction-angle" className="font-bold" style={{ color: 'var(--aurora-text)' }}>
                Angle of Incidence (θ₁)
              </label>
              <span className="font-bold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-physics)' }}>
                {incidentAngle}°
              </span>
            </div>
            <input
              id="refraction-angle"
              type="range"
              min="0"
              max="85"
              value={incidentAngle}
              onChange={(e) => {
                const v = Number(e.target.value);
                setIncidentAngle(v);
                const res = computeSnellRefraction(m1.n, m2.n, v);
                setCaption(
                  res.isTIR
                    ? `θ₁ = ${v}° > θ_c → Total Internal Reflection!`
                    : `θ₁ = ${v}° → refracted θ₂ = ${res.refractedDeg.toFixed(1)}°`
                );
                addRecord(
                  `Incident Angle ${v}°`,
                  `${m1.name} → ${m2.name}`,
                  res.isTIR ? 'TIR Active' : `θ₂ = ${res.refractedDeg.toFixed(1)}°`
                );
              }}
              className={`w-full accent-amber-400 cursor-pointer rounded ${
                proc.activeControlHint === 'Angle of Incidence (θ₁)' ? 'procedure-control-active' : ''
              }`}
            />
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="aurora-card rounded-2xl p-4 space-y-3">
            <h3 className="text-sm font-bold" style={{ color: 'var(--aurora-text)' }}>
              Refraction Metrics
            </h3>
            <div className="p-3 rounded-xl border" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
              <span className="text-[10px] font-bold uppercase" style={{ color: 'var(--aurora-text-muted)' }}>
                Refracted Angle (θ₂)
              </span>
              <div className="text-2xl font-extrabold mt-0.5" style={{ fontFamily: 'var(--font-mono)', color: snell.isTIR ? 'var(--sem-danger)' : 'var(--accent-chemistry)' }}>
                {snell.isTIR ? 'TIR (100% Reflected)' : `${snell.refractedDeg.toFixed(1)}°`}
              </div>
            </div>
            {snell.criticalDeg !== null && (
              <div className="p-3 rounded-xl border" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--accent-physics)' }}>
                <span className="text-[10px] font-bold uppercase" style={{ color: 'var(--accent-physics)' }}>
                  Critical Angle (θ_c)
                </span>
                <div className="text-lg font-extrabold mt-0.5" style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text)' }}>
                  {snell.criticalDeg.toFixed(1)}°
                </div>
              </div>
            )}
          </div>

          <ConceptLens
            title="What's happening inside?"
            badge="Wavefront View"
            summary="Light slows down in optically denser media (v = c/n), pivoting wavefronts toward the normal."
          >
            <WavefrontViewCanvas
              mode="refraction"
              incidentDeg={incidentAngle}
              refractedDeg={snell.refractedDeg ?? incidentAngle}
              isTIR={snell.isTIR}
              n1={m1.n}
              n2={m2.n}
              m1Name={m1.name.split(' ')[0]}
              m2Name={m2.name.split(' ')[0]}
            />
            <div
              className="px-3 py-2 rounded-xl border space-y-1 text-[11px] font-mono"
              style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)' }}
            >
              <div style={{ color: 'var(--aurora-text)' }}>
                <strong style={{ color: 'var(--accent-physics)' }}>n₁ sin(θ₁) = n₂ sin(θ₂)</strong>
                <span className="ml-2" style={{ color: 'var(--aurora-text-muted)' }}>
                  {m1.n}·sin({incidentAngle}°) = {snell.isTIR ? 'TIR (>1.0)' : `${m2.n}·sin(${snell.refractedDeg.toFixed(1)}°)`}
                </span>
              </div>
              <div className="flex justify-between" style={{ color: '#5EEAD4' }}>
                <span>v₁ = {v1.toFixed(2)}×10⁸ m/s</span>
                <span style={{ color: '#C084FC' }}>v₂ = {v2.toFixed(2)}×10⁸ m/s</span>
              </div>
            </div>
          </ConceptLens>

          <PredictFirstPrompt
            question="When light travels from Water (n=1.33) into Air (n=1.00), how does the refracted ray bend relative to the normal?"
            correctChoice="up"
            reason="Entering a rarer medium speeds light up, so θ₂ > θ₁ (the angle away from the normal increases)."
          />
        </div>
      </div>

      <LiveReadoutRegion
        message={`Incident ${incidentAngle} deg, ${snell.isTIR ? 'Total Internal Reflection active' : `Refracted angle ${snell.refractedDeg.toFixed(1)} deg`}`}
      />
    </div>
  );
}
