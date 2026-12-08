import { useState, useMemo, useCallback } from 'react';
import { Target, Play, RotateCcw, BookMarked, Award } from 'lucide-react';
import Scene3D from './Scene3D';
import { computeProjectileMetrics } from './model';
import LabNotebookModal from '../../../learning/LabNotebook/LabNotebookModal';
import CompletionReportModal from '../../../learning/CompletionReport/CompletionReportModal';
import CauseEffectBanner from '../../../learning/CauseEffectBanner';
import LessonBeatsPlayer from '../../../learning/LessonBeats/LessonBeatsPlayer';
import PredictFirstPrompt from '../../../learning/PredictFirst/PredictFirstPrompt';
import LiveReadoutRegion from '../../../learning/LiveReadoutRegion';
import { useQuality } from '../../../core3d/hooks/useQuality';
import { useCameraPresetKeys } from '../../../core3d/hooks/useCameraPresetKeys';

const PROJECTILE_PRESET_KEYS = { 1: 'side', 2: 'launch', 3: 'top' };

const PROJECTILE_BEATS = [
  { at: 0, duration: 900, action: 'side', caption: 'Positioning projectile cannon on the range grid…' },
  { at: 900, duration: 900, action: 'side', caption: 'Adjust launch angle and speed to hit the target bullseye.' },
];

export default function ProjectileMotionExperiment() {
  const { canRender3D } = useQuality();
  const [speed, setSpeed] = useState(18);
  const [angleDeg, setAngleDeg] = useState(45);
  const [launchHeight, setLaunchHeight] = useState(0);
  const [gravity, setGravity] = useState(9.8);
  const [targetX, setTargetX] = useState(33);
  const [hits, setHits] = useState(0);
  const [attempts, setAttempts] = useState(0);

  const [isFiring, setIsFiring] = useState(false);
  const [fireTrigger, setFireTrigger] = useState(0);
  const [activePreset, setActivePreset] = useState('side');
  const [presetTrigger, setPresetTrigger] = useState(0);

  const selectProjPreset = useCallback((p) => {
    setActivePreset(p);
    setPresetTrigger((n) => n + 1);
  }, []);
  useCameraPresetKeys(PROJECTILE_PRESET_KEYS, selectProjPreset);
  const [caption, setCaption] = useState('');
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);
  const [records, setRecords] = useState([
    {
      id: 1,
      time: 'Initial',
      title: 'Projectile Range Initialized',
      detail: 'Cannon calibrated at v₀ = 18 m/s, θ = 45°, g = 9.8 m/s².',
      resultValue: 'Range = 33.1 m',
    },
  ]);

  const metrics = useMemo(
    () => computeProjectileMetrics({ speed, angleDeg, launchHeight, gravity }),
    [speed, angleDeg, launchHeight, gravity]
  );

  const handleFire = () => {
    setIsFiring(true);
    setFireTrigger((t) => t + 1);
  };

  const handleLand = useCallback(
    (landX) => {
      setIsFiring(false);
      setAttempts((a) => a + 1);
      const err = Math.abs(landX - targetX);
      const hit = err <= 2.0;
      if (hit) setHits((h) => h + 1);
      setCaption(
        hit
          ? `Bullseye! Landed at ${landX.toFixed(1)} m (within 2m of ${targetX} m)!`
          : `Landed at ${landX.toFixed(1)} m (target ${targetX} m). Adjust angle or speed!`
      );
      setRecords((prev) => [
        {
          id: Date.now(),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          title: hit ? 'Target Hit!' : 'Projectile Launch Logged',
          detail: `v₀=${speed} m/s, θ=${angleDeg}°, h₀=${launchHeight}m, g=${gravity} m/s²`,
          resultValue: `Range=${landX.toFixed(1)}m, H_max=${metrics.maxHeight.toFixed(1)}m`,
        },
        ...prev.slice(0, 49),
      ]);
    },
    [targetX, speed, angleDeg, launchHeight, gravity, metrics.maxHeight]
  );

  return (
    <div className="w-full flex flex-col space-y-4">
      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        experimentId="projectile-motion"
        experimentTitle="Projectile Motion 3D Lab"
        records={records}
        onClearRecords={() => setRecords([])}
        currentState={{
          'Launch Speed (v₀)': `${speed} m/s`,
          'Launch Angle (θ)': `${angleDeg}°`,
          'Predicted Range': `${metrics.range.toFixed(1)} m`,
          'Max Height': `${metrics.maxHeight.toFixed(1)} m`,
          'Time of Flight': `${metrics.totalTime.toFixed(2)} s`,
        }}
      />

      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        experimentTitle="Projectile Kinematics Mastery"
        principles={[
          'Horizontal and vertical motions are independent: x(t) = v₀ cos(θ) t and y(t) = h₀ + v₀ sin(θ) t - ½gt².',
          'On flat ground (h₀ = 0), maximum range occurs at θ = 45°.',
          'Complementary angles (e.g. 30° and 60°) yield the exact same horizontal range.',
        ]}
        formulas={['R = (v₀² sin 2θ) / g', 'H = (v₀² sin²θ) / 2g', 'T = (2 v₀ sin θ) / g']}
        measurementsCount={records.length}
        score={{ correct: Math.max(1, hits), total: Math.max(1, attempts) }}
        realWorldApp="Satellite launches, athletic long-jump optimization, and water-jet fountain engineering use parabolic kinematics."
      />

      <div className="aurora-glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}>
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
              Projectile Motion 3D Range
            </h2>
            <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
              What to observe: complementary angles &amp; <strong style={{ color: 'var(--accent-physics)' }}>45°</strong> maximum horizontal range
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LessonBeatsPlayer experimentId="projectile-motion" beats={PROJECTILE_BEATS} />
          <button
            type="button"
            onClick={handleFire}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Launch Projectile</span>
          </button>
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
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--sem-success)' }}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSpeed(18);
              setAngleDeg(45);
              setLaunchHeight(0);
              setGravity(9.8);
              setTargetX(33);
              setIsFiring(false);
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 aurora-card rounded-2xl overflow-hidden flex flex-col">
          <div className="relative h-[360px] w-full">
            {canRender3D ? (
              <Scene3D
                speed={speed}
                angleDeg={angleDeg}
                launchHeight={launchHeight}
                gravity={gravity}
                metrics={metrics}
                targetX={targetX}
                fireTrigger={fireTrigger}
                isFiring={isFiring}
                onLand={handleLand}
                activePreset={activePreset}
                presetTrigger={presetTrigger}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-4" style={{ backgroundColor: 'var(--aurora-bg)' }}>
                <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                  2D Classic Summary: Range = {metrics.range.toFixed(1)} m, Max Height = {metrics.maxHeight.toFixed(1)} m
                </p>
              </div>
            )}
            {caption && (
              <div className="absolute top-3 left-3 z-20 pointer-events-none">
                <CauseEffectBanner caption={caption} />
              </div>
            )}
          </div>

          <div className="p-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-4" style={{ borderColor: 'var(--aurora-border)' }}>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold" style={{ color: 'var(--aurora-text)' }}>Launch Speed (v₀)</span>
                <span className="font-mono font-bold" style={{ color: 'var(--accent-physics)' }}>{speed} m/s</span>
              </div>
              <input type="range" min="8" max="28" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-amber-400 cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold" style={{ color: 'var(--aurora-text)' }}>Launch Angle (θ)</span>
                <span className="font-mono font-bold" style={{ color: 'var(--accent-chemistry)' }}>{angleDeg}°</span>
              </div>
              <input type="range" min="10" max="80" value={angleDeg} onChange={(e) => setAngleDeg(Number(e.target.value))} className="w-full accent-teal-400 cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold" style={{ color: 'var(--aurora-text)' }}>Platform Height (h₀)</span>
                <span className="font-mono font-bold" style={{ color: 'var(--aurora-text)' }}>{launchHeight} m</span>
              </div>
              <input type="range" min="0" max="10" value={launchHeight} onChange={(e) => setLaunchHeight(Number(e.target.value))} className="w-full accent-amber-400 cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold" style={{ color: 'var(--aurora-text)' }}>Target Distance</span>
                <span className="font-mono font-bold" style={{ color: 'var(--sem-success)' }}>{targetX} m</span>
              </div>
              <input type="range" min="10" max="55" value={targetX} onChange={(e) => setTargetX(Number(e.target.value))} className="w-full accent-emerald-400 cursor-pointer" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="aurora-card rounded-2xl p-4 grid grid-cols-2 gap-2.5 text-center">
            {[
              { label: 'Range (R)', val: `${metrics.range.toFixed(1)} m`, color: 'var(--accent-physics)' },
              { label: 'Max Height', val: `${metrics.maxHeight.toFixed(1)} m`, color: 'var(--accent-chemistry)' },
              { label: 'Flight Time', val: `${metrics.totalTime.toFixed(2)} s`, color: 'var(--aurora-text)' },
              { label: 'Target Hits', val: `${hits} / ${attempts}`, color: 'var(--sem-success)' },
            ].map((m) => (
              <div key={m.label} className="p-3 rounded-xl border" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
                <span className="text-[10px] font-bold uppercase block" style={{ color: 'var(--aurora-text-muted)' }}>{m.label}</span>
                <span className="text-lg font-extrabold" style={{ fontFamily: 'var(--font-mono)', color: m.color }}>{m.val}</span>
              </div>
            ))}
          </div>

          <PredictFirstPrompt
            question="Launching from flat ground (h₀ = 0) at 20 m/s, does 30° or 45° travel farther horizontally?"
            correctChoice="up"
            reason="On level ground, horizontal range R = (v₀² sin 2θ)/g peaks at sin(90°) = 1 when θ = 45°."
          />
        </div>
      </div>

      <LiveReadoutRegion
        message={`Speed ${speed} m/s, Angle ${angleDeg} degrees, Predicted range ${metrics.range.toFixed(1)} meters, Target ${targetX} meters.`}
      />
    </div>
  );
}
