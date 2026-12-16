import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Microscope,
  RotateCcw,
  BookMarked,
  Award,
  BookOpen,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  Tag,
  Camera,
} from 'lucide-react';
import Scene3D from './Scene3D';
import {
  OBJECTIVES,
  SLIDE_SPECIMENS,
  MICROSCOPE_PARTS,
  computeTotalMagnification,
  computeFovMicrons,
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
import ProcedureBar from '../../../learning/ProcedureBar/ProcedureBar';
import { useProcedureStep } from '../../../learning/ProcedureBar/useProcedureStep';
import { useQuality } from '../../../core3d/hooks/useQuality';
import { useReducedMotion } from '../../../core3d/hooks/useReducedMotion';
import { useCameraPresetKeys } from '../../../core3d/hooks/useCameraPresetKeys';

const SCOPE_PRESET_KEYS = { 1: 'bench', 2: 'stage', 3: 'front' };
const SLIDE_CANVAS_PX = 2048;

const MICROSCOPE_BEATS = [
  { at: 0, duration: 850, action: 'bench', caption: 'Find specimen at 4× wide field, center stage X/Y, then step up to 40×.' },
  { at: 850, duration: 850, action: 'stage', caption: 'Adjust iris diaphragm for crisp contrast, then use Fine Focus at 40×!' },
];

// Deterministic PRNG for procedural slides (never allocates random noise per frame)
function seeded(i) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Draws the 2048x2048 specimen slide ONCE into two offscreen canvases (primary plane + secondary focal plane).
 */
function buildOffscreenSlidePlanes(slideId) {
  const plane1 = document.createElement('canvas');
  plane1.width = SLIDE_CANVAS_PX;
  plane1.height = SLIDE_CANVAS_PX;
  const c1 = plane1.getContext('2d');

  const plane2 = document.createElement('canvas');
  plane2.width = SLIDE_CANVAS_PX;
  plane2.height = SLIDE_CANVAS_PX;
  const c2 = plane2.getContext('2d');

  // Slide tint base
  if (slideId === 'onion') {
    c1.fillStyle = '#FEF3C7';
  } else if (slideId === 'cheek') {
    c1.fillStyle = '#EFF6FF';
  } else {
    c1.fillStyle = '#ECFEFF';
  }
  c1.fillRect(0, 0, SLIDE_CANVAS_PX, SLIDE_CANVAS_PX);

  // Subtle mounting-medium background gradient + edge meniscus + coverslip bevel (top-left border)
  c1.save();
  c1.strokeStyle = 'rgba(100, 116, 139, 0.45)';
  c1.lineWidth = 8;
  c1.beginPath();
  c1.moveTo(220, 0);
  c1.lineTo(140, SLIDE_CANVAS_PX);
  c1.stroke();
  c1.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  c1.lineWidth = 3;
  c1.beginPath();
  c1.moveTo(226, 0);
  c1.lineTo(146, SLIDE_CANVAS_PX);
  c1.stroke();

  // Mounting-medium refractive air bubble near left perimeter (shows why scanning at 4x helps)
  c1.beginPath();
  c1.arc(410, 520, 95, 0, Math.PI * 2);
  c1.strokeStyle = '#1E293B';
  c1.lineWidth = 18;
  c1.stroke();
  c1.beginPath();
  c1.arc(410, 520, 82, 0, Math.PI * 2);
  c1.strokeStyle = 'rgba(255,255,255,0.65)';
  c1.lineWidth = 5;
  c1.stroke();
  c1.restore();

  if (slideId === 'onion') {
    // Iodine-stained Voronoi/jittered brick epidermal sheet
    const cols = 15;
    const rows = 24;
    const cw = 115;
    const ch = 68;
    const ox = 290;
    const oy = 180;

    for (let r = 0; r < rows; r += 1) {
      for (let col = 0; col < cols; col += 1) {
        const idx = r * cols + col;
        const x = ox + col * cw + (r % 2 === 0 ? 0 : cw * 0.45) + (seeded(idx) - 0.5) * 14;
        const y = oy + r * ch + (seeded(idx + 31) - 0.5) * 10;
        const w = cw - 4 + (seeded(idx + 7) - 0.5) * 10;
        const h = ch - 3 + (seeded(idx + 13) - 0.5) * 8;

        // Cell lumen (iodine yellow-gold tint)
        c1.fillStyle = `rgba(250, 204, 21, ${0.18 + seeded(idx + 99) * 0.14})`;
        c1.beginPath();
        c1.roundRect(x, y, w, h, 8);
        c1.fill();

        // Thick double cellulose wall
        c1.strokeStyle = '#92400E';
        c1.lineWidth = 4.5;
        c1.stroke();

        // Stained Nucleus + dense Nucleolus
        const nx = x + w * (0.28 + seeded(idx + 17) * 0.44);
        const ny = y + h * (0.3 + seeded(idx + 41) * 0.4);
        c1.beginPath();
        c1.arc(nx, ny, 9.5, 0, Math.PI * 2);
        c1.fillStyle = '#B45309';
        c1.fill();
        c1.beginPath();
        c1.arc(nx + 2, ny - 1, 3.2, 0, Math.PI * 2);
        c1.fillStyle = '#451A03';
        c1.fill();
      }
    }

    // Secondary out-of-plane upper cuticle lines on plane2
    c2.strokeStyle = 'rgba(180, 83, 9, 0.35)';
    c2.lineWidth = 3;
    for (let k = 0; k < 22; k += 1) {
      c2.beginPath();
      c2.moveTo(320 + k * 70, 220);
      c2.quadraticCurveTo(380 + k * 70, 1024, 300 + k * 70, 1850);
      c2.stroke();
    }
  } else if (slideId === 'cheek') {
    // Human cheek squamous cells (methylene-blue irregular flat cells, overlapping clusters)
    for (let i = 0; i < 42; i += 1) {
      const cx = 420 + seeded(i * 3 + 1) * 1260;
      const cy = 320 + seeded(i * 3 + 2) * 1400;
      const baseR = 65 + seeded(i * 3 + 3) * 42;
      const targetCtx = i % 3 === 0 ? c2 : c1;

      targetCtx.save();
      targetCtx.beginPath();
      const verts = 14;
      for (let v = 0; v <= verts; v += 1) {
        const ang = (v / verts) * Math.PI * 2;
        const rad = baseR * (0.8 + seeded(i * 19 + v) * 0.36);
        const vx = cx + Math.cos(ang) * rad;
        const vy = cy + Math.sin(ang) * rad;
        if (v === 0) targetCtx.moveTo(vx, vy);
        else targetCtx.lineTo(vx, vy);
      }
      targetCtx.closePath();
      targetCtx.fillStyle = `rgba(59, 130, 246, ${0.16 + seeded(i + 50) * 0.14})`;
      targetCtx.fill();
      targetCtx.strokeStyle = 'rgba(30, 64, 175, 0.55)';
      targetCtx.lineWidth = 2.8;
      targetCtx.stroke();

      // Central dense methylene-blue nucleus
      targetCtx.beginPath();
      targetCtx.arc(cx + (seeded(i + 8) - 0.5) * 14, cy + (seeded(i + 9) - 0.5) * 14, 14, 0, Math.PI * 2);
      targetCtx.fillStyle = '#1E3A8A';
      targetCtx.fill();
      targetCtx.restore();
    }

    // Scattered bacteria / debris specks on plane2
    c2.fillStyle = 'rgba(30, 58, 138, 0.45)';
    for (let d = 0; d < 120; d += 1) {
      c2.beginPath();
      c2.arc(340 + seeded(d * 7) * 1500, 240 + seeded(d * 7 + 1) * 1600, 2 + seeded(d) * 3, 0, Math.PI * 2);
      c2.fill();
    }
  } else {
    // Pond water background: green filamentous Spirogyra algae strands & Volvox colonies
    for (let s = 0; s < 14; s += 1) {
      const sy = 260 + s * 115 + (seeded(s * 5) - 0.5) * 60;
      c1.strokeStyle = 'rgba(21, 128, 61, 0.6)';
      c1.lineWidth = 14;
      c1.beginPath();
      c1.moveTo(280, sy);
      c1.bezierCurveTo(780, sy - 80, 1280, sy + 90, 1850, sy - 20);
      c1.stroke();
    }
    // Volvox colonies on secondary plane
    for (let v = 0; v < 8; v += 1) {
      const vx = 480 + seeded(v * 11) * 1150;
      const vy = 380 + seeded(v * 11 + 2) * 1250;
      c2.beginPath();
      c2.arc(vx, vy, 58, 0, Math.PI * 2);
      c2.fillStyle = 'rgba(34, 197, 94, 0.25)';
      c2.fill();
      c2.strokeStyle = '#15803D';
      c2.lineWidth = 4;
      c2.stroke();
      for (let d = 0; d < 6; d += 1) {
        c2.beginPath();
        c2.arc(vx + Math.cos(d) * 24, vy + Math.sin(d) * 24, 9, 0, Math.PI * 2);
        c2.fillStyle = '#166534';
        c2.fill();
      }
    }
  }

  return { plane1, plane2 };
}

function EyepieceCanvas({
  slideId,
  objectivePower,
  stageX,
  stageY,
  lightIntensity,
  diaphragm,
  blurPx,
  secondaryBlurPx,
  scaleBarUm,
  fovUm,
}) {
  const canvasRef = useRef(null);
  const offscreenCacheRef = useRef({});
  const { isLowPower } = useQuality();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!offscreenCacheRef.current[slideId]) {
      offscreenCacheRef.current[slideId] = buildOffscreenSlidePlanes(slideId);
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const { plane1, plane2 } = offscreenCacheRef.current[slideId];
    let rafId;

    const draw = (timeMs) => {
      const w = canvas.width;
      const h = canvas.height;
      const t = isLowPower || reducedMotion ? 0 : timeMs * 0.001;

      ctx.clearRect(0, 0, w, h);

      // Clip to optical field circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2);
      ctx.clip();

      // Base illumination adjusted by lamp & iris diaphragm
      const brightnessPct = Math.round(20 + lightIntensity * 95 * (0.45 + (diaphragm / 100) * 0.75));
      const contrastPct = Math.round(138 - diaphragm * 0.52);

      // Map Stage X/Y (-50..+50) & Objective Power (4x/10x/40x) into 2048px slide crop
      const cropPx = Math.max(96, Math.round(SLIDE_CANVAS_PX * (4 / objectivePower) * 0.55));
      const centerX = SLIDE_CANVAS_PX / 2 - stageX * 14;
      const centerY = SLIDE_CANVAS_PX / 2 - stageY * 14;
      const sx = Math.max(0, Math.min(SLIDE_CANVAS_PX - cropPx, centerX - cropPx / 2));
      const sy = Math.max(0, Math.min(SLIDE_CANVAS_PX - cropPx, centerY - cropPx / 2));

      // Draw primary focal plane with bokeh blur & diaphragm contrast
      ctx.save();
      ctx.filter = `blur(${blurPx.toFixed(1)}px) brightness(${brightnessPct}%) contrast(${contrastPct}%)`;
      ctx.drawImage(plane1, sx, sy, cropPx, cropPx, 0, 0, w, h);
      ctx.restore();

      // Draw secondary focal plane
      ctx.save();
      ctx.globalAlpha = 0.6;
      ctx.filter = `blur(${secondaryBlurPx.toFixed(1)}px) brightness(${brightnessPct}%) contrast(${contrastPct}%)`;
      ctx.drawImage(plane2, sx, sy, cropPx, cropPx, 0, 0, w, h);
      ctx.restore();

      // Animated motile organisms on Pond Water slide
      if (slideId === 'pond') {
        ctx.save();
        ctx.filter = `blur(${blurPx.toFixed(1)}px) brightness(${brightnessPct}%) contrast(${contrastPct}%)`;
        const zoom = objectivePower === 4 ? 0.55 : objectivePower === 10 ? 1.15 : 2.35;
        ctx.translate(w / 2 - stageX * 2.4 * (objectivePower / 10), h / 2 - stageY * 2.4 * (objectivePower / 10));
        ctx.scale(zoom, zoom);

        // 1. Paramecium (slipper ciliate with beating cilia)
        for (let i = 0; i < 3; i += 1) {
          const px = Math.sin(t * 0.5 + i * 2.1) * 95;
          const py = Math.cos(t * 0.4 + i * 1.7) * 80;
          const heading = Math.atan2(Math.cos(t * 0.4 + i * 1.7), Math.cos(t * 0.5 + i * 2.1));
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(heading);
          ctx.beginPath();
          ctx.ellipse(0, 0, 26, 10, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(20, 184, 166, 0.48)';
          ctx.fill();
          ctx.strokeStyle = '#0F766E';
          ctx.lineWidth = 2;
          ctx.stroke();
          // Beating cilia hairs
          for (let c = 0; c < 12; c += 1) {
            const ang = (c / 12) * Math.PI * 2;
            const wag = Math.sin(t * 14 + c) * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * 26, Math.sin(ang) * 10);
            ctx.lineTo(Math.cos(ang) * 31 + wag, Math.sin(ang) * 14);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 2. Amoeba (slowly changing pseudopod blob)
        ctx.save();
        ctx.translate(-35 + Math.cos(t * 0.18) * 30, 25 + Math.sin(t * 0.2) * 25);
        ctx.beginPath();
        for (let k = 0; k <= 12; k += 1) {
          const a = (k / 12) * Math.PI * 2;
          const rr = 22 + 9 * Math.sin(a * 3 + t * 1.3);
          const ax = Math.cos(a) * rr;
          const ay = Math.sin(a) * rr;
          if (k === 0) ctx.moveTo(ax, ay);
          else ctx.lineTo(ax, ay);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(148, 163, 184, 0.42)';
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(4, -2, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#475569';
        ctx.fill();
        ctx.restore();

        // 3. Euglena (green spindle with flagellum)
        ctx.save();
        ctx.translate(Math.cos(t * 0.9) * 65, Math.sin(t * 1.1) * 55);
        ctx.rotate(t * 0.9 + Math.PI / 2);
        ctx.beginPath();
        ctx.ellipse(0, 0, 18, 6, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#16A34A';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(10, 0, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#DC2626';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.quadraticCurveTo(26, Math.sin(t * 16) * 8, 34, Math.cos(t * 16) * 5);
        ctx.strokeStyle = '#15803D';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
        ctx.restore();
      }

      // Fixed eyepiece dust specks (never move when stage pans!)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.beginPath();
      ctx.arc(w * 0.31, h * 0.27, 2.2, 0, Math.PI * 2);
      ctx.arc(w * 0.72, h * 0.64, 1.6, 0, Math.PI * 2);
      ctx.arc(w * 0.43, h * 0.78, 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Optical Vignette (brighter center, darkened edge) + faint high-power chromatic aberration rim
      const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.5);
      vig.addColorStop(0, 'rgba(255,255,255,0)');
      vig.addColorStop(0.75, 'rgba(0,0,0,0.08)');
      vig.addColorStop(1, 'rgba(0,0,0,0.52)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      if (objectivePower >= 40) {
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, w / 2 - 8, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.16)';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, w / 2 - 12, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      ctx.restore();

      // Scale bar bottom-center inside circular reticle
      ctx.fillStyle = 'rgba(7, 11, 20, 0.72)';
      ctx.fillRect(w / 2 - 44, h - 34, 88, 20);
      ctx.fillStyle = '#EAF0FA';
      ctx.fillRect(w / 2 - 34, h - 20, 68, 2.5);
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${scaleBarUm} µm`, w / 2, h - 23);

      if (slideId === 'pond' && !isLowPower && !reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    if (slideId === 'pond' && !isLowPower && !reducedMotion) {
      rafId = requestAnimationFrame(draw);
    } else {
      draw(0);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [
    slideId,
    objectivePower,
    stageX,
    stageY,
    lightIntensity,
    diaphragm,
    blurPx,
    secondaryBlurPx,
    scaleBarUm,
    isLowPower,
    reducedMotion,
  ]);

  return (
    <div className="relative mx-auto w-[270px] h-[270px] rounded-full border-[10px] border-slate-950 shadow-2xl overflow-hidden bg-slate-950">
      <canvas ref={canvasRef} width={270} height={270} className="w-full h-full block" />
      <div className="sr-only">
        Optical field diameter {fovUm} micrometers at {objectivePower * 10}x magnification.
      </div>
    </div>
  );
}

export default function VirtualMicroscopeExperiment() {
  const { canRender3D } = useQuality();
  const [slideId, setSlideId] = useState('onion');
  const [objectivePower, setObjectivePower] = useState(4);
  const [coarseFocus, setCoarseFocus] = useState(32);
  const [fineFocus, setFineFocus] = useState(0);
  const [lightIntensity, setLightIntensity] = useState(0.8);
  const [diaphragm, setDiaphragm] = useState(65);
  const [stageX, setStageX] = useState(-14); // Starts slightly near coverslip edge to encourage 4x scan
  const [stageY, setStageY] = useState(-10);

  const [labelPartsMode, setLabelPartsMode] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);
  const [safeguardWarning, setSafeguardWarning] = useState(false);

  const [activePreset, setActivePreset] = useState('bench');
  const [presetTrigger, setPresetTrigger] = useState(0);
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
      detail: 'Onion epidermis slide mounted under 4× scanning objective (40× total magnification, FOV 4500 µm).',
      resultValue: '40× Total • FOV 4500 µm',
    },
  ]);

  const selectScopePreset = useCallback((p) => {
    setActivePreset(p);
    setPresetTrigger((n) => n + 1);
  }, []);
  useCameraPresetKeys(SCOPE_PRESET_KEYS, selectScopePreset);

  const totalMag = computeTotalMagnification(objectivePower);
  const fovUm = computeFovMicrons(objectivePower);
  const focusMetrics = useMemo(
    () => computeFocusMetrics({ coarse: coarseFocus, fine: fineFocus, objectivePower }),
    [coarseFocus, fineFocus, objectivePower]
  );
  const slide = SLIDE_SPECIMENS.find((s) => s.id === slideId) || SLIDE_SPECIMENS[0];

  const isSpecimenCentered = Math.abs(stageX) <= 12 && Math.abs(stageY) <= 12;

  const autoCompletedSteps = useMemo(() => {
    const done = [];
    if (selectedPart !== null) done.push(1);
    if (isSpecimenCentered && focusMetrics.isInFocus) done.push(2);
    if (objectivePower >= 10 && focusMetrics.isInFocus) done.push(3);
    if (sketchesSaved > 0) done.push(4);
    if (slideId !== 'onion' && focusMetrics.isInFocus) done.push(5);
    return done;
  }, [selectedPart, isSpecimenCentered, focusMetrics.isInFocus, objectivePower, sketchesSaved, slideId]);

  const proc = useProcedureStep({
    procedure: microscopeConfig.procedure,
    autoCompletedSteps,
  });

  const handleResetStep = useCallback(() => {
    setObjectivePower(4);
    setCoarseFocus(32);
    setFineFocus(0);
    setStageX(-14);
    setStageY(-10);
    setDiaphragm(65);
    setLightIntensity(0.8);
    setSafeguardWarning(false);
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

  const handleCoarseChange = (nextVal) => {
    if (objectivePower === 40 && nextVal > 82) {
      setSafeguardWarning(true);
      setCoarseFocus(82);
      setCaption('Focus Lower Safeguard: Use Fine Focus at 40× so the objective does not hit the slide!');
      return;
    }
    setSafeguardWarning(false);
    setCoarseFocus(nextVal);
  };

  const handleSaveSketch = () => {
    const c = sketchCanvasRef.current;
    const dataLen = c ? c.toDataURL('image/png').length : 0;
    setSketchesSaved((s) => s + 1);
    setCaption(`Saved ${slide.name} sketch (${totalMag}×, FOV ${fovUm} µm) to Lab Notebook!`);
    addRecord(
      `Microscope Sketch: ${slide.name}`,
      `Focused specimen (${totalMag}× total, FOV ${fovUm} µm, diaphragm ${diaphragm}%). Raster sketch (${Math.round(dataLen / 1024)} KB). ${slide.summary}`,
      `${totalMag}× • FOV ${fovUm} µm`
    );
  };

  const clearSketch = () => {
    const c = sketchCanvasRef.current;
    if (!c) return;
    c.getContext('2d').clearRect(0, 0, c.width, c.height);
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
        title="Compound Light Microscopy Glossary"
        categoryLabel="Virtual Science Lab • Microscopy"
      />
      <LabNotebookModal
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        experimentId="virtual-microscope"
        experimentTitle="Virtual Compound Microscope Lab"
        records={records}
        onClearRecords={() => setRecords([])}
        comparisonType="microscope"
        comparisonSchema={microscopeConfig.comparisonSchema}
        currentState={{
          slide: slide.name,
          objective: objectivePower,
          totalMag,
          fovUm,
          status: focusMetrics.isInFocus ? 'Sharp' : 'Out of focus',
        }}
      />
      <CompletionReportModal
        isOpen={isCompletionOpen}
        onClose={() => setIsCompletionOpen(false)}
        config={microscopeConfig}
        reportBuilder={microscopeConfig.reportBuilder}
        reportState={{ sketchesSaved, measurementsCount: records.length }}
      />

      {/* Top Toolbar */}
      <div className="aurora-glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--accent-biology)', color: '#070B14' }}>
            <Microscope className="w-5 h-5" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SLIDE_SPECIMENS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSlideId(s.id);
                  setCaption(`Mounted ${s.name}. Pan stage X/Y at 4× first!`);
                }}
                className={`px-3 py-1.5 min-h-[38px] rounded-xl border text-xs font-bold cursor-pointer ${
                  proc.activeControlHint === s.name.split(' (')[0] ? 'procedure-control-active' : ''
                }`}
                style={{
                  backgroundColor: slideId === s.id ? s.accent : 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: slideId === s.id ? '#070B14' : 'var(--aurora-text)',
                }}
              >
                {s.name.split(' (')[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LessonBeatsPlayer
            experimentId="virtual-microscope"
            beats={MICROSCOPE_BEATS}
            onBeatAction={(act) => selectScopePreset(act)}
          />
          <button
            type="button"
            onClick={() => {
              setLabelPartsMode((v) => !v);
              setSelectedPart(null);
            }}
            className={`flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer ${
              proc.activeControlHint === 'Label Parts' ? 'procedure-control-active' : ''
            }`}
            style={{
              backgroundColor: labelPartsMode ? 'var(--accent-biology)' : 'var(--aurora-pill-bg)',
              borderColor: 'var(--accent-biology)',
              color: labelPartsMode ? '#070B14' : 'var(--accent-biology)',
            }}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>{labelPartsMode ? 'Labels On' : 'Label Parts'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTermKey('magnification')}
            className={`flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer ${
              proc.activeControlHint === 'Label Parts' ? 'procedure-control-active' : ''
            }`}
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
          >
            <BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--accent-biology)' }} />
            <span>Terms</span>
          </button>
          <button
            type="button"
            onClick={() => setIsNotebookOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer ${
              proc.activeControlHint === 'Label Parts' ? 'procedure-control-active' : ''
            }`}
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--aurora-text)' }}
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>Notebook ({records.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setIsCompletionOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer ${
              proc.activeControlHint === 'Label Parts' ? 'procedure-control-active' : ''
            }`}
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)', color: 'var(--sem-success)' }}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setObjectivePower(4);
              setCoarseFocus(32);
              setFineFocus(0);
              setStageX(-14);
              setStageY(-10);
              setDiaphragm(65);
              setLightIntensity(0.8);
              setSafeguardWarning(false);
              clearSketch();
            }}
            aria-label="Reset microscope"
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
        procedure={microscopeConfig.procedure}
        currentStep={proc.currentStep}
        onStepChange={proc.setCurrentStep}
        completedStepIds={proc.completedStepIds}
        autoCompletedSteps={autoCompletedSteps}
        mode={proc.mode}
        onModeChange={proc.setMode}
        onResetStep={handleResetStep}
        takeaway={microscopeConfig.takeaway}
        onOpenReport={() => setIsCompletionOpen(true)}
      />

      {/* Main Split View: 3D Microscope Bench vs Optical Eyepiece & Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 space-y-4">
          <div className="aurora-card rounded-2xl overflow-hidden flex flex-col">
            <div className="px-4 py-2 border-b flex items-center justify-between gap-2 flex-wrap" style={{ borderColor: 'var(--aurora-border)' }}>
              <div className="flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5" style={{ color: 'var(--accent-biology)' }} />
                {[
                  { id: 'bench', label: '1. Body' },
                  { id: 'stage', label: '2. Stage' },
                  { id: 'front', label: '3. Front' },
                ].map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => selectScopePreset(cam.id)}
                    className="px-2 py-0.5 rounded text-[11px] font-bold border cursor-pointer"
                    style={{
                      backgroundColor: activePreset === cam.id ? 'var(--accent-biology)' : 'var(--aurora-pill-bg)',
                      borderColor: 'var(--aurora-border)',
                      color: activePreset === cam.id ? '#070B14' : 'var(--aurora-text)',
                    }}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative h-[300px] w-full">
              {canRender3D ? (
                <Scene3D
                  objectivePower={objectivePower}
                  stageX={stageX}
                  stageY={stageY}
                  lightIntensity={lightIntensity}
                  diaphragm={diaphragm}
                  coarseFocus={coarseFocus}
                  labelPartsMode={labelPartsMode}
                  selectedPartId={selectedPart?.id}
                  onSelectPart={(p) => setSelectedPart(p)}
                  activePreset={activePreset}
                  presetTrigger={presetTrigger}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-4 text-center" style={{ backgroundColor: 'var(--aurora-bg)' }}>
                  <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                    2D Eyepiece Active ({totalMag}× • FOV {fovUm} µm)
                  </p>
                </div>
              )}
              {caption && (
                <div className="absolute top-3 left-3 z-20 pointer-events-none">
                  <CauseEffectBanner caption={caption} />
                </div>
              )}
            </div>
          </div>

          {/* Part Description (Label-the-Parts) */}
          {labelPartsMode && (
            <div className="aurora-card rounded-2xl p-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-biology)' }}>
                {selectedPart ? selectedPart.name : 'Click a Part Pin in 3D'}
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
                {selectedPart
                  ? selectedPart.desc
                  : 'Click any annotated component on the 3D compound microscope above to inspect its optical or mechanical role.'}
              </p>
              <div className="flex flex-wrap gap-1 pt-1">
                {MICROSCOPE_PARTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPart(p)}
                    className="px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer"
                    style={{
                      backgroundColor: selectedPart?.id === p.id ? 'var(--accent-biology)' : 'var(--aurora-pill-bg)',
                      borderColor: 'var(--aurora-border)',
                      color: selectedPart?.id === p.id ? '#070B14' : 'var(--aurora-text)',
                    }}
                  >
                    {p.name.split(' (')[0]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mechanical Focus & Optical Controls */}
          <div className="aurora-card rounded-2xl p-4 space-y-3">
            {safeguardWarning && (
              <div role="alert" className="p-2.5 rounded-xl border text-xs flex items-start gap-2" style={{ backgroundColor: 'rgba(251, 191, 36, 0.14)', borderColor: 'var(--sem-warning)', color: 'var(--aurora-text)' }}>
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>40× Safeguard active: coarse focus stopped safely above slide. Use <strong>Fine Focus</strong> for high power!</span>
              </div>
            )}

            <div>
              <span className="text-xs font-bold block mb-1.5" style={{ color: 'var(--aurora-text)' }}>
                Revolving Objective (Total: {totalMag}× • FOV {fovUm} µm)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {OBJECTIVES.map((obj) => (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => {
                      setObjectivePower(obj.power);
                      setSafeguardWarning(false);
                      setCaption(
                        `Switched to ${obj.label} (${obj.power * 10}× total, FOV ${computeFovMicrons(obj.power)} µm).${obj.power === 40 ? ' Shallow DOF — dial Fine Focus!' : ''}`
                      );
                    }}
                    className="py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor: objectivePower === obj.power ? 'var(--accent-biology)' : 'var(--aurora-pill-bg)',
                      borderColor: 'var(--aurora-border)',
                      color: objectivePower === obj.power ? '#070B14' : 'var(--aurora-text)',
                    }}
                  >
                    {obj.id}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="font-semibold">Coarse Focus</span>
                  <span className="font-mono">{coarseFocus}</span>
                </div>
                <input type="range" min="10" max="95" aria-label="Coarse Focus" value={coarseFocus} onChange={(e) => handleCoarseChange(Number(e.target.value))} className={`w-full accent-rose-400 cursor-pointer rounded ${proc.activeControlHint === 'Coarse Focus' ? 'procedure-control-active' : ''}`} />
              </div>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="font-semibold">Fine Focus</span>
                  <span className="font-mono">{fineFocus > 0 ? `+${fineFocus}` : fineFocus}</span>
                </div>
                <input type="range" min="-15" max="15" aria-label="Fine Focus" value={fineFocus} onChange={(e) => setFineFocus(Number(e.target.value))} className={`w-full accent-amber-400 cursor-pointer rounded ${proc.activeControlHint === 'Fine Focus' ? 'procedure-control-active' : ''}`} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="font-semibold">Light Lamp</span>
                  <span className="font-mono">{Math.round(lightIntensity * 100)}%</span>
                </div>
                <input type="range" min="10" max="100" aria-label="Light Intensity" value={Math.round(lightIntensity * 100)} onChange={(e) => setLightIntensity(Number(e.target.value) / 100)} className="w-full accent-amber-300 cursor-pointer" />
              </div>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="font-semibold">Iris Diaphragm</span>
                  <span className="font-mono">{diaphragm}%</span>
                </div>
                <input type="range" min="20" max="100" aria-label="Iris Diaphragm Aperture" value={diaphragm} onChange={(e) => setDiaphragm(Number(e.target.value))} className="w-full accent-teal-400 cursor-pointer" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="font-semibold">Stage X</span>
                  <span className="font-mono">{stageX} mm</span>
                </div>
                <input type="range" min="-45" max="45" aria-label="Stage X Position" value={stageX} onChange={(e) => setStageX(Number(e.target.value))} className="w-full accent-teal-400 cursor-pointer" />
              </div>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="font-semibold">Stage Y</span>
                  <span className="font-mono">{stageY} mm</span>
                </div>
                <input type="range" min="-45" max="45" aria-label="Stage Y Position" value={stageY} onChange={(e) => setStageY(Number(e.target.value))} className="w-full accent-teal-400 cursor-pointer" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Optical Eyepiece + Sketch Pad */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aurora-card rounded-2xl p-5 flex flex-col items-center space-y-4">
            <div className="w-full flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-bold" style={{ color: 'var(--aurora-text)' }}>
                  Optical Eyepiece View ({totalMag}× • FOV {fovUm} µm)
                </h3>
                <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                  {slide.subtitle}
                </p>
              </div>
              <span
                className="px-3 py-1 rounded-full text-xs font-bold border inline-flex items-center gap-1"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: focusMetrics.isInFocus ? 'var(--sem-success)' : 'var(--sem-warning)',
                  color: focusMetrics.isInFocus ? 'var(--sem-success)' : 'var(--sem-warning)',
                }}
              >
                {focusMetrics.isInFocus ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                <span>{focusMetrics.isInFocus ? 'Sharp Focus' : `Blur ${focusMetrics.blurPx.toFixed(1)} px`}</span>
              </span>
            </div>

            <EyepieceCanvas
              slideId={slideId}
              objectivePower={objectivePower}
              stageX={stageX}
              stageY={stageY}
              lightIntensity={lightIntensity}
              diaphragm={diaphragm}
              blurPx={focusMetrics.blurPx}
              secondaryBlurPx={focusMetrics.secondaryBlurPx}
              scaleBarUm={focusMetrics.scaleBarUm}
              fovUm={fovUm}
            />

            {/* Sketch Pad (unlocks when Sharp Focus reached) */}
            <div className="w-full space-y-2 pt-2 border-t" style={{ borderColor: 'var(--aurora-border)' }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold" style={{ color: focusMetrics.isInFocus ? 'var(--sem-success)' : 'var(--aurora-text-muted)' }}>
                  {focusMetrics.isInFocus ? '✓ Focus Sharp — Sketch Specimen Below' : 'Bring specimen into sharp focus to unlock Sketch Pad'}
                </span>
                <button
                  type="button"
                  onClick={clearSketch}
                  className="text-xs flex items-center gap-1 cursor-pointer min-h-[36px] px-2"
                  style={{ color: 'var(--aurora-text-muted)' }}
                >
                  <Trash2 className="w-3 h-3" /> Clear
                </button>
              </div>

              <div className="relative rounded-xl border overflow-hidden" style={{ borderColor: 'var(--aurora-border)', backgroundColor: '#FAF7F2', opacity: focusMetrics.isInFocus ? 1 : 0.45 }}>
                <canvas
                  ref={sketchCanvasRef}
                  width={420}
                  height={120}
                  onPointerDown={focusMetrics.isInFocus ? handleSketchPointerDown : undefined}
                  onPointerMove={focusMetrics.isInFocus ? handleSketchPointerMove : undefined}
                  onPointerUp={() => { isDrawingRef.current = false; }}
                  onPointerLeave={() => { isDrawingRef.current = false; }}
                  className="w-full h-[120px] cursor-crosshair touch-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
                  {focusMetrics.isInFocus ? slide.summary : `Hint: Dial Coarse Focus near ${focusMetrics.targetFocus}, then fine-tune.`}
                </span>
                <button
                  type="button"
                  disabled={!focusMetrics.isInFocus}
                  onClick={handleSaveSketch}
                  className={`px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-bold disabled:opacity-40 cursor-pointer shrink-0 ${
                    proc.activeControlHint === 'Save to Notebook' ? 'procedure-control-active' : ''
                  }`}
                  style={{ backgroundColor: 'var(--accent-biology)', color: '#070B14' }}
                >
                  Save to Notebook
                </button>
              </div>
            </div>
          </div>

          <PredictFirstPrompt
            question="When switching from the 4× objective to the 40× objective, what happens to the circular Field of View diameter?"
            correctChoice="down"
            reason="Field of View shrinks inversely with magnification (FOV ~ 1/mag): zooming 10× narrower reduces diameter from 4500 µm to 450 µm!"
          />
        </div>
      </div>

      <LiveReadoutRegion
        message={`Slide ${slide.name}, magnification ${totalMag}x, field of view ${fovUm} micrometers, stage X ${stageX} Y ${stageY}, ${focusMetrics.isInFocus ? 'in focus' : `blurred ${focusMetrics.blurPx.toFixed(1)} px`}`}
      />
    </div>
  );
}
