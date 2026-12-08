import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../core3d/hooks/useReducedMotion';

export default function WavefrontViewCanvas({
  mode = 'refraction', // 'reflection' | 'refraction'
  incidentDeg = 45,
  refractedDeg = 32,
  isTIR = false,
  n1 = 1.0,
  n2 = 1.333,
  m1Name = 'Air',
  m2Name = 'Water',
}) {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;

    const drawWavefronts = (now) => {
      const t = reducedMotion ? 0 : now * 0.001;
      const W = canvas.width;
      const H = canvas.height;
      const cx = W / 2;
      const boundaryY = mode === 'reflection' ? H - 22 : H / 2;

      ctx.clearRect(0, 0, W, H);
      // Medium 1 background (top)
      ctx.fillStyle = '#091022';
      ctx.fillRect(0, 0, W, boundaryY);

      if (mode === 'reflection') {
        // Silvered mirror bar at bottom
        ctx.fillStyle = '#C89B3C';
        ctx.fillRect(0, boundaryY, W, 6);
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(0, boundaryY + 6, W, H - boundaryY - 6);
      } else {
        // Medium 2 shaded optical block (bottom)
        ctx.fillStyle = n2 > n1 ? '#0F223A' : '#0D172B';
        ctx.fillRect(0, boundaryY, W, H - boundaryY);
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, boundaryY);
        ctx.lineTo(W, boundaryY);
        ctx.stroke();
      }

      // Dashed normal
      ctx.save();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, 6);
      ctx.lineTo(cx, H - 6);
      ctx.stroke();
      ctx.restore();

      const incRad = (incidentDeg * Math.PI) / 180;
      const lambda1 = 18 / Math.max(0.85, Math.min(2.4, n1));
      const v1 = 2.998 / n1;
      const phase1 = ((t * v1 * 12) % lambda1);

      // Incident ray guide (top-left to boundary origin)
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - Math.sin(incRad) * 90, boundaryY - Math.cos(incRad) * 90);
      ctx.lineTo(cx, boundaryY);
      ctx.stroke();

      // Draw parallel incident wavefronts perpendicular to incident propagation vector
      const kx1 = Math.sin(incRad);
      const ky1 = Math.cos(incRad);
      const tx1 = ky1;
      const ty1 = -kx1;
      ctx.strokeStyle = '#5EEAD4';
      ctx.lineWidth = 1.6;
      for (let d = -120 + phase1; d <= 10; d += lambda1) {
        const px = cx + kx1 * d;
        const py = boundaryY + ky1 * d;
        if (py > boundaryY) continue;
        ctx.beginPath();
        ctx.moveTo(px - tx1 * 22, py - ty1 * 22);
        ctx.lineTo(px + tx1 * 22, py + ty1 * 22);
        ctx.stroke();
      }

      // Reflected or Refracted wavefronts
      if (mode === 'reflection' || isTIR) {
        ctx.strokeStyle = 'rgba(246, 183, 60, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, boundaryY);
        ctx.lineTo(cx + Math.sin(incRad) * 90, boundaryY - Math.cos(incRad) * 90);
        ctx.stroke();

        const rkx = Math.sin(incRad);
        const rky = -Math.cos(incRad);
        const rtx = rky;
        const rty = -rkx;
        ctx.strokeStyle = '#F6B73C';
        ctx.lineWidth = 1.6;
        for (let d = phase1; d <= 120; d += lambda1) {
          const px = cx + rkx * d;
          const py = boundaryY + rky * d;
          if (py > boundaryY) continue;
          ctx.beginPath();
          ctx.moveTo(px - rtx * 22, py - rty * 22);
          ctx.lineTo(px + rtx * 22, py + rty * 22);
          ctx.stroke();
        }
      } else {
        const refRad = ((refractedDeg ?? incidentDeg) * Math.PI) / 180;
        const lambda2 = 18 / Math.max(0.85, Math.min(2.4, n2));
        const v2 = 2.998 / n2;
        const phase2 = ((t * v2 * 12) % lambda2);

        ctx.strokeStyle = 'rgba(168, 85, 247, 0.42)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, boundaryY);
        ctx.lineTo(cx + Math.sin(refRad) * 90, boundaryY + Math.cos(refRad) * 90);
        ctx.stroke();

        const kx2 = Math.sin(refRad);
        const ky2 = Math.cos(refRad);
        const tx2 = ky2;
        const ty2 = -kx2;
        ctx.strokeStyle = '#C084FC';
        ctx.lineWidth = 1.6;
        for (let d = phase2; d <= 115; d += lambda2) {
          const px = cx + kx2 * d;
          const py = boundaryY + ky2 * d;
          if (py < boundaryY) continue;
          ctx.beginPath();
          ctx.moveTo(px - tx2 * 22, py - ty2 * 22);
          ctx.lineTo(px + tx2 * 22, py + ty2 * 22);
          ctx.stroke();
        }
      }

      // Medium speed overlays
      ctx.font = 'bold 9.5px monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#5EEAD4';
      ctx.fillText(`${m1Name}: v₁ = ${(2.998 / n1).toFixed(2)}×10⁸ m/s`, 8, 15);
      if (mode === 'refraction') {
        ctx.fillStyle = isTIR ? '#F87171' : '#C084FC';
        ctx.fillText(
          isTIR ? 'Total Internal Reflection (0% transmitted)' : `${m2Name}: v₂ = ${(2.998 / n2).toFixed(2)}×10⁸ m/s`,
          8,
          H - 8
        );
      } else {
        ctx.fillStyle = '#F6B73C';
        ctx.textAlign = 'right';
        ctx.fillText('λᵢ = λᵣ (same medium)', W - 8, 15);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawWavefronts);
      }
    };

    rafId = requestAnimationFrame(drawWavefronts);
    return () => cancelAnimationFrame(rafId);
  }, [mode, incidentDeg, refractedDeg, isTIR, n1, n2, m1Name, m2Name, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={146}
      className="w-full h-[136px] rounded-xl border block"
      style={{ borderColor: 'var(--aurora-border)' }}
      aria-label="Wavefront optical cross-section view"
    />
  );
}
