import { useMemo, useRef, useEffect } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabRoom from '../../../core3d/LabRoom';
import Annotation from '../../../core3d/Annotation';
import CameraRig from '../../../core3d/CameraRig';
import { useQuality } from '../../../core3d/hooks/useQuality';

const CAMERA_PRESETS = {
  student: { position: [0, 3.4, 7.6], target: [0, 0.2, 0] },
  topdown: { position: [0, 8.8, 0.01], target: [0, 0, 0] },
};

function Beam({ start, end, color, radius = 0.032, showGlow = true }) {
  const { pos, quat, len } = useMemo(() => {
    const v1 = new THREE.Vector3(...start);
    const v2 = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(v2, v1);
    const l = dir.length();
    const mid = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5);
    const q = new THREE.Quaternion();
    if (l > 0.001) q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { pos: mid, quat: q, len: l };
  }, [start, end]);

  if (len < 0.01) return null;
  return (
    <group position={pos} quaternion={quat}>
      {showGlow && (
        <mesh>
          <cylinderGeometry args={[radius * 2.6, radius * 2.6, len, 10]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.2}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}
      <mesh>
        <cylinderGeometry args={[radius, radius, len, 12]} />
        <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={1.3} roughness={0.18} />
      </mesh>
    </group>
  );
}

function AngleArc({ startDeg, endDeg, radius = 1.15, color = '#5EEAD4', below = false }) {
  const geometry = useMemo(() => {
    const pts = [];
    const minD = Math.min(startDeg, endDeg);
    const maxD = Math.max(startDeg, endDeg);
    const steps = 20;
    for (let i = 0; i <= steps; i += 1) {
      const rad = ((minD + ((maxD - minD) * i) / steps) * Math.PI) / 180;
      const y = below ? -radius * Math.cos(rad) : radius * Math.cos(rad);
      pts.push(new THREE.Vector3(radius * Math.sin(rad), y, 0));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [startDeg, endDeg, radius, below]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <line geometry={geometry}>
      <lineBasicMaterial color={color} />
    </line>
  );
}

function RefractionStageContent({
  m1,
  m2,
  incidentAngle,
  snell,
  showDispersion,
  activePreset,
  presetTrigger,
}) {
  const { isHigh, isLowPower } = useQuality();
  const controlsRef = useRef();

  const rayLen = 3.4;
  const incRad = (incidentAngle * Math.PI) / 180;
  const src = [-rayLen * Math.sin(incRad), rayLen * Math.cos(incRad), 0];
  const origin = [0, 0, 0];
  const refl = [rayLen * Math.sin(incRad), rayLen * Math.cos(incRad), 0];

  const refrRad = snell.refractedDeg !== null ? (snell.refractedDeg * Math.PI) / 180 : 0;
  const refr = [rayLen * Math.sin(refrRad), -rayLen * Math.cos(refrRad), 0];

  const incLabelPos = [-1.45 * Math.sin(incRad * 0.5), Math.max(0.75, 1.45 * Math.cos(incRad * 0.5)), 0];
  const refLabelPos = [
    snell.isTIR ? 1.45 * Math.sin(incRad * 0.5) : 1.45 * Math.sin(refrRad * 0.5),
    snell.isTIR ? Math.max(0.75, 1.45 * Math.cos(incRad * 0.5)) : -Math.max(0.75, 1.45 * Math.cos(refrRad * 0.5)),
    0,
  ];

  return (
    <LabRoom subject="physics" platformRadius={4.3} platformY={-2.5} benchWidth={5.6} benchDepth={2.6}>
      <CameraRig
        presets={CAMERA_PRESETS}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        minDistance={3.2}
        maxDistance={13}
      />

      {/* Lower Optical Medium Block + Polished Bevel Frame */}
      <group position={[0, -1.1, 0]}>
        <mesh>
          <boxGeometry args={[5.2, 2.2, 2.2]} />
          <meshStandardMaterial
            color={m2.color}
            transparent
            opacity={isLowPower ? 0.36 : 0.28}
            roughness={0.08}
            metalness={0.14}
          />
        </mesh>
        <mesh position={[0, -1.12, 0]}>
          <boxGeometry args={[5.34, 0.08, 2.34]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.26} />
        </mesh>
      </group>

      {/* Boundary Highlight Strip */}
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.2, 2.2]} />
        <meshBasicMaterial color="#7DD3FC" transparent opacity={0.1} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* Normal Line + Normal Annotation */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 5.2, 8]} />
        <meshBasicMaterial color="#7DD3FC" transparent opacity={0.6} />
      </mesh>
      <Annotation position={[0, 2.35, 0]} label="Normal" sublabel="90°" color="#7DD3FC" stemHeight={0.16} essential />

      {/* Incident, Reflected & Refracted Rays */}
      <Beam start={src} end={origin} color="#5EEAD4" showGlow={!isLowPower} />
      <Beam
        start={origin}
        end={refl}
        color="#F6B73C"
        radius={snell.isTIR ? 0.036 : 0.018}
        showGlow={!isLowPower}
      />

      {!snell.isTIR && (
        <>
          <Beam start={origin} end={refr} color="#A855F7" showGlow={!isLowPower} />
          {/* Optional Dispersion Rainbow in High Mode Only */}
          {isHigh && showDispersion && (
            <>
              <Beam
                start={origin}
                end={[rayLen * Math.sin(refrRad + 0.04), -rayLen * Math.cos(refrRad + 0.04), 0]}
                color="#EF4444"
                radius={0.014}
                showGlow={false}
              />
              <Beam
                start={origin}
                end={[rayLen * Math.sin(refrRad - 0.04), -rayLen * Math.cos(refrRad - 0.04), 0]}
                color="#3B82F6"
                radius={0.014}
                showGlow={false}
              />
            </>
          )}
        </>
      )}

      {/* Live Angle Arcs & Degree Labels */}
      {incidentAngle > 0 && (
        <>
          <AngleArc startDeg={-incidentAngle} endDeg={0} radius={1.15} color="#5EEAD4" />
          <Html position={incLabelPos} center style={{ pointerEvents: 'none' }}>
            <span className="px-2 py-0.5 rounded-full bg-slate-950/75 border border-teal-400/50 text-teal-300 text-[10px] font-mono font-semibold whitespace-nowrap pointer-events-none select-none">
              θ₁ = {incidentAngle}°
            </span>
          </Html>
          {snell.isTIR ? (
            <AngleArc startDeg={0} endDeg={incidentAngle} radius={1.15} color="#F6B73C" />
          ) : (
            <AngleArc startDeg={0} endDeg={snell.refractedDeg || 0} radius={1.15} color="#C084FC" below />
          )}
          <Html position={refLabelPos} center style={{ pointerEvents: 'none' }}>
            <span className="px-2 py-0.5 rounded-full bg-slate-950/75 border border-purple-400/50 text-purple-200 text-[10px] font-mono font-semibold whitespace-nowrap pointer-events-none select-none">
              {snell.isTIR ? `θᵣ = ${incidentAngle}° (TIR)` : `θ₂ = ${snell.refractedDeg.toFixed(1)}°`}
            </span>
          </Html>
        </>
      )}

      <Html position={[-2.05, 1.45, 0]} center style={{ pointerEvents: 'none' }}>
        <span className="px-2 py-0.5 rounded-full bg-slate-950/75 border border-white/15 text-slate-200 text-[10px] font-mono whitespace-nowrap pointer-events-none select-none">
          {m1.name} (n₁={m1.n})
        </span>
      </Html>
      <Html position={[-2.05, -1.45, 0]} center style={{ pointerEvents: 'none' }}>
        <span className="px-2 py-0.5 rounded-full bg-slate-950/75 border border-white/15 text-teal-300 text-[10px] font-mono whitespace-nowrap pointer-events-none select-none">
          {m2.name} (n₂={m2.n})
        </span>
      </Html>
      {snell.isTIR && (
        <Html position={[0, -0.45, 0]} center style={{ pointerEvents: 'none' }}>
          <span className="px-2.5 py-0.5 rounded-full bg-red-950/85 border border-red-400/60 text-red-200 text-[10px] font-bold whitespace-nowrap pointer-events-none select-none">
            Total Internal Reflection (TIR)
          </span>
        </Html>
      )}
    </LabRoom>
  );
}

export default function RefractionScene3DWrapper(props) {
  return (
    <LabCanvas camera={{ position: [0, 3.4, 7.6], fov: 44 }} className="w-full h-full relative">
      <RefractionStageContent {...props} />
    </LabCanvas>
  );
}
