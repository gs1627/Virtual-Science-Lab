import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Microscope, RotateCcw, BookMarked, Award, BookOpen, CheckCircle2, Trash2 } from 'lucide-react';
import Scene3D from './Scene3D';
import {
  OBJECTIVES,
  SLIDE_SPECIMENS,
  computeTotalMagnification,
  computeFocusMetrics,
} from './model';
import { microscopeConfig } from '../../../learning/configs/biologyConfigs';
import LabNotebookModal from '../../../learning/LabNotebook/LabNotebookModal';
import CompletionReportModal from '../../../learning/CompletionReport/CompletionReportModal';
import TermExplanationModal from '../../../learning/TermExplanation/TermExplanationModal';
import LessonBeatsPlayer from '../../../learning/LessonBeats/LessonBeatsPlayer';
import CauseEffectBanner from '../../../learning/CauseEffectBanner';
import PredictFirstPrompt from '../../../learning/PredictFirst/PredictFirstPrompt';
import LiveReadoutRegion from '../../../learning/LiveReadoutRegion';
import { useQuality } from '../../../core3d/hooks/useQuality';
import { useCameraPresetKeys } from '../../../core3d/hooks/useCameraPresetKeys';

const SCOPE_PRESET_KEYS = { 1: 'bench', 2: 'stage', 3: 'front' };

const MICROSCOPE_BEATS = [
  { at: 0, duration: 850, action: 'bench', caption: 'Mounting glass slide onto the compound microscope stage.' },
  { at: 850, duration: 850, action: 'stage', caption: 'Select 4×, 10×, or 40× objective and dial Coarse/Fine focus!' },
];

function EyepieceCanvas({ slideId, objectivePower, stageX, stageY, lightIntensity, blurPx }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId;
    const draw = (timeMs) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Illuminated background
      const lum = Math.round(35 + lightIntensity * 205);
      ctx.fillStyle = `rgb(${lum}, ${Math.min(255, lum + 8)}, ${Math.max(10, lum - 6)})`;
      ctx.fillRect(0, 0, w, h);

      const zoom = objectivePower === 4 ? 0.75 : objectivePower === 10 ? 1.25 : 2.15;
      ctx.save();
      ctx.translate(w / 2 - stageX * 2.5, h / 2 - stageY * 2.5);
      ctx.scale(zoom, zoom);

      if (slideId === 'onion') {
        // Brick-like plant epidermis with nuclei
        ctx.strokeStyle = '#15803D';
        ctx.lineWidth = 2.5;
        for (let row = -4; row <= 4; row += 1) {
          for (let col = -4; col <= 4; col += 1) {
            const x = col * 62 + (row % 2 === 0 ? 0 : 28);
            const y = row * 34;
            ctx.fillStyle = 'rgba(134, 239, 172, 0.35)';
            ctx.fillRect(x, y, 58, 30);
            ctx.strokeRect(x, y, 58, 30);
            // Stained nucleus
            ctx.beginPath();
            ctx.arc(x + 29, y + 15, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#BE123C';
            ctx.fill();
          }
        }
      } else if (slideId === 'cheek') {
        // Irregular rounded epithelial animal cells (stained blue/rose)
        for (let i = -3; i <= 3; i += 1) {
          for (let j = -3; j <= 3; j += 1) {
            const cx = i * 58 + ((j * 17) % 18);
            const cy = j * 54 + ((i * 13) % 16);
            ctx.beginPath();
            ctx.ellipse(cx, cy, 22, 17, (i + j) * 0.4, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(251, 113, 133, 0.32)';
            ctx.fill();
            ctx.strokeStyle = '#9F1239';
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx + 3, cy - 2, 5.2, 0, Math.PI * 2);
            ctx.fillStyle = '#4C1D95';
            ctx.fill();
          }
        }
      } else {
        // Pond water: swimming paramecia & algae strands
        const t = timeMs * 0.001;
        ctx.strokeStyle = '#047857';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-120, -40);
        ctx.quadraticCurveTo(0, -10, 120, -55);
        ctx.stroke();

        for (let k = 0; k < 6; k += 1) {
          const px = Math.sin(t * (0.6 + k * 0.15) + k * 2) * 85;
          const py = Math.cos(t * (0.5 + k * 0.12) + k * 1.7) * 75;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(t * 0.7 + k);
          ctx.beginPath();
          ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(13, 148, 136, 0.75)';
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.restore();
      if (slideId === 'pond') {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [slideId, objectivePower, stageX, stageY, lightIntensity]);

  return (
    <div className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full overflow-hidden border-4 mx-auto shadow-inner" style={{ borderColor: '#1E293B' }}>
      <canvas
        ref={canvasRef}
        width={260}
        height={260}
        className="w-full h-full block"
        style={{
          filter: blurPx > 0 ? `blur(${blurPx}px)` : 'none',
          transition: 'filter 120ms ease-out',
        }}
      />
      {/* Eyepiece Crosshair */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="w-full h-px bg-black/15" />
      </div>
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="h-full w-px bg-black/15" />
      </div>
    </div>
  );
}

export default function VirtualMicroscopeExperiment() {
  const { canRender3D } = useQuality();
  const [slideId, setSlideId] = useState('onion');
  const [objectivePower, setObjectivePower] = useState(4);
  const [coarseFocus, setCoarseFocus] = useState(25);
  const [fineFocus, setFineFocus] = useState(0);
  const [lightIntensity, setLightIntensity] = useState(0.8);
  const [stageX, setStageX] = useState(0);
  const [stageY, setStageY] = useState(0);

  const [activePreset, setActivePreset] = useState('bench');
  const [presetTrigger, setPresetTrigger] = useState(0);

  const selectScopePreset = useCallback((p) => {
    setActivePreset(p);
    setPresetTrigger((n) => n + 1);
  }, []);
  useCameraPresetKeys(SCOPE_PRESET_KEYS, selectScopePreset);
  const [caption, setCaption] = useState('');
  const [sketchesSaved, setSketchesSaved] = useState(0);

  const sketchCanvasRef = useRef(null);
  const isDrawingRef = useRef(false);

  const [activeTermKey, setActiveTermKey] = useState(null);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isCompletionOpen, setIsCompletionOpen] = useState(false);
  const [records, setRecords] = useState([
    {
      id: 1,
      time: 'Initial',
      title: 'Compound Microscope Ready',
      detail: 'Onion epidermis slide mounted under 4× scanning objective (40× total magnification).',
      resultValue: '40× Total',
    },
  ]);

  const totalMag = computeTotalMagnification(objectivePower);
  const focusMetrics = useMemo(
    () => computeFocusMetrics({ coarse: coarseFocus, fine: fineFocus, objectivePower }),
    [coarseFocus, fineFocus, objectivePower]
  );
  const slide = SLIDE_SPECIMENS.find((s) => s.id === slideId) || SLIDE_SPECIMENS[0];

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

  const handleSaveSketch = () => {
    const c = sketchCanvasRef.current;
    const dataLen = c ? c.toDataURL('image/png').length : 0;
    setSketchesSaved((s) => s + 1);
    setCaption(`Saved ${slide.name} sketch at ${totalMag}× to Lab Notebook!`);
    addRecord(
      `Microscope Sketch Saved: ${slide.name}`,
      `Focused specimen (${totalMag}× total magnification). Sketch captured (${Math.round(dataLen / 1024)} KB vector raster). ${slide.summary}`,
      `${totalMag}× • Focused`
    );
  };

  const clearSketch = () => {
    const c = sketchCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
  };

  const handleSketchPointerDown = (e) => {
    isDrawingRef.current = true;
    const c = sketchCanvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const ctx = c.getContext('2d');
    ctx.strokeStyle = '#FB7185';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleSketchPointerMove = (e) => {
    if (!isDrawingRef.current) return;
    const c = sketchCanvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const ctx = c.getContext('2d');
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  return (
    <div className="w-full flex flex-col space-y-4">
      <TermExplanationModal
        activeTermKey={activeTermKey}
        onClose={() => setActiveTermKey(null)}
        terms={microscopeConfig.terms}
        applications={microscopeConfig.applications}
        title="Microscopy Glossary"
        categoryLabel="Optical Microscopy"
      />

      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        experimentId="virtual-microscope"
        experimentTitle="Virtual Compound Microscope"
        records={records}
        onClearRecords={() => setRecords([])}
        currentState={{
          slide: slide.name,
          objective: objectivePower,
          totalMag,
          'Total Magnification': `${totalMag}×`,
          'Focus Status': focusMetrics.isInFocus ? 'Crisp Focus' : `Blurred (${focusMetrics.blurPx}px)`,
        }}
        comparisonSchema={microscopeConfig.comparisonSchema}
      />

      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        reportBuilder={microscopeConfig.reportBuilder}
        reportState={{ sketchesSaved, measurementsCount: records.length }}
      />

      {/* Toolbar */}
      <div className="aurora-glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-biology)', color: '#070B14' }}>
            <Microscope className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
              Virtual Compound Microscope
            </h2>
            <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
              What to observe: <strong style={{ color: 'var(--accent-biology)' }}>Total Magnification = Objective × 10×</strong> &amp; crisp focal plane
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LessonBeatsPlayer
            experimentId="virtual-microscope"
            beats={MICROSCOPE_BEATS}
            onBeatAction={(a) => {
              setActivePreset(a);
              setPresetTrigger((t) => t + 1);
            }}
          />
          <button
            type="button"
            onClick={() => setIsNotebookOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--accent-biology)', color: 'var(--accent-biology)' }}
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
            onClick={() => setActiveTermKey('magnification')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--accent-biology)' }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Terms</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCoarseFocus(25);
              setFineFocus(0);
              setStageX(0);
              setStageY(0);
              setObjectivePower(4);
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Split: 3D Microscope + Eyepiece & Sketch Pad */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: 3D Microscope Body + Stage Controls */}
        <div className="lg:col-span-6 aurora-card rounded-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2" style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}>
            <div className="flex items-center gap-1.5">
              {SLIDE_SPECIMENS.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => {
                    setSlideId(sp.id);
                    setCaption(`Mounted ${sp.name} slide`);
                  }}
                  className="px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: slideId === sp.id ? 'var(--accent-biology)' : 'var(--aurora-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: slideId === sp.id ? '#070B14' : 'var(--aurora-text)',
                  }}
                >
                  {sp.name.split(' ')[0]}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              {OBJECTIVES.map((obj) => (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => {
                    setObjectivePower(obj.power);
                    setCaption(`Objective switched to ${obj.power}× (Total: ${obj.power * 10}×). Re-focus!`);
                  }}
                  className="px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold cursor-pointer"
                  style={{
                    backgroundColor: objectivePower === obj.power ? 'var(--accent-biology-chloroplast)' : 'var(--aurora-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: objectivePower === obj.power ? '#070B14' : 'var(--aurora-text)',
                  }}
                >
                  {obj.id}
                </button>
              ))}
            </div>
          </div>

          <div className="relative h-[340px] w-full">
            {canRender3D ? (
              <Scene3D
                objectivePower={objectivePower}
                stageX={stageX}
                stageY={stageY}
                lightIntensity={lightIntensity}
                coarseFocus={coarseFocus}
                activePreset={activePreset}
                presetTrigger={presetTrigger}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-4" style={{ backgroundColor: 'var(--aurora-bg)' }}>
                <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                  2D Classic Microscope Mode • Use knobs below and inspect eyepiece on the right.
                </p>
              </div>
            )}
            {caption && (
              <div className="absolute top-3 left-3 z-20 pointer-events-none">
                <CauseEffectBanner caption={caption} />
              </div>
            )}
          </div>

          {/* Knobs & Stage Controls */}
          <div className="p-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-3" style={{ borderColor: 'var(--aurora-border)' }}>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold" style={{ color: 'var(--aurora-text)' }}>Coarse Focus (Target ~{focusMetrics.targetFocus})</span>
                <span className="font-mono font-bold" style={{ color: 'var(--accent-biology)' }}>{coarseFocus}</span>
              </div>
              <input type="range" min="10" max="95" value={coarseFocus} onChange={(e) => setCoarseFocus(Number(e.target.value))} className="w-full accent-rose-400 cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold" style={{ color: 'var(--aurora-text)' }}>Fine Focus</span>
                <span className="font-mono font-bold" style={{ color: 'var(--accent-biology-chloroplast)' }}>{fineFocus}</span>
              </div>
              <input type="range" min="-15" max="15" value={fineFocus} onChange={(e) => setFineFocus(Number(e.target.value))} className="w-full accent-emerald-400 cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold" style={{ color: 'var(--aurora-text)' }}>Stage X / Y</span>
                <span className="font-mono font-bold" style={{ color: 'var(--aurora-text-muted)' }}>{stageX}, {stageY}</span>
              </div>
              <div className="flex gap-2">
                <input type="range" min="-20" max="20" value={stageX} onChange={(e) => setStageX(Number(e.target.value))} aria-label="Stage X" className="w-1/2 accent-rose-400 cursor-pointer" />
                <input type="range" min="-20" max="20" value={stageY} onChange={(e) => setStageY(Number(e.target.value))} aria-label="Stage Y" className="w-1/2 accent-rose-400 cursor-pointer" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold" style={{ color: 'var(--aurora-text)' }}>Illuminator Light</span>
                <span className="font-mono font-bold" style={{ color: 'var(--accent-physics)' }}>{Math.round(lightIntensity * 100)}%</span>
              </div>
              <input type="range" min="0.2" max="1" step="0.05" value={lightIntensity} onChange={(e) => setLightIntensity(Number(e.target.value))} className="w-full accent-amber-400 cursor-pointer" />
            </div>
          </div>
        </div>

        {/* Right: Procedural Eyepiece View + Identify & Sketch Pad */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aurora-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-bold" style={{ color: 'var(--aurora-text)' }}>
                  Eyepiece View ({totalMag}× Magnification)
                </h3>
                <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                  {slide.subtitle}
                </p>
              </div>
              <span
                className="text-xs font-bold px-2.5 py-1 rounded-full border inline-flex items-center gap-1"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: focusMetrics.isInFocus ? 'var(--sem-success)' : 'var(--sem-warning)',
                  color: focusMetrics.isInFocus ? 'var(--sem-success)' : 'var(--sem-warning)',
                }}
              >
                {focusMetrics.isInFocus && <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>{focusMetrics.isInFocus ? 'Crisp Focus Reached' : `Out of Focus (Blur ${focusMetrics.blurPx}px)`}</span>
              </span>
            </div>

            <EyepieceCanvas
              slideId={slideId}
              objectivePower={objectivePower}
              stageX={stageX}
              stageY={stageY}
              lightIntensity={lightIntensity}
              blurPx={focusMetrics.blurPx}
            />

            {/* Identify & Sketch Pad (unlocked when focused) */}
            <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--aurora-border)' }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-biology)' }}>
                  Identify &amp; Sketch Pad {focusMetrics.isInFocus ? '(Unlocked)' : '(Reach Focus to Unlock)'}
                </span>
                <button
                  type="button"
                  onClick={clearSketch}
                  className="inline-flex items-center gap-1 text-[11px] cursor-pointer"
                  style={{ color: 'var(--aurora-text-muted)' }}
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              </div>

              <div className={`relative rounded-xl border overflow-hidden ${focusMetrics.isInFocus ? '' : 'opacity-40 pointer-events-none'}`} style={{ backgroundColor: 'var(--aurora-bg)', borderColor: 'var(--aurora-border)' }}>
                <canvas
                  ref={sketchCanvasRef}
                  width={420}
                  height={120}
                  onPointerDown={handleSketchPointerDown}
                  onPointerMove={handleSketchPointerMove}
                  onPointerUp={() => { isDrawingRef.current = false; }}
                  onPointerLeave={() => { isDrawingRef.current = false; }}
                  className="w-full h-[120px] cursor-crosshair touch-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
                  {focusMetrics.isInFocus ? slide.summary : `Adjust coarse focus near ${focusMetrics.targetFocus} to see sharp cells.`}
                </span>
                <button
                  type="button"
                  disabled={!focusMetrics.isInFocus}
                  onClick={handleSaveSketch}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold disabled:opacity-40 cursor-pointer shrink-0"
                  style={{ backgroundColor: 'var(--accent-biology)', color: '#070B14' }}
                >
                  Save to Notebook
                </button>
              </div>
            </div>
          </div>

          <PredictFirstPrompt
            question="When switching from the 4× objective to the 40× objective (with a 10× eyepiece), what happens to total magnification?"
            correctChoice="up"
            reason="Total magnification = Objective × Eyepiece, increasing 10-fold from 40× to 400×!"
          />
        </div>
      </div>

      <LiveReadoutRegion
        message={`Slide: ${slide.name}, magnification ${totalMag}x, ${focusMetrics.isInFocus ? 'In focus' : `blur ${focusMetrics.blurPx.toFixed(1)} pixels`}`}
      />
    </div>
  );
}
