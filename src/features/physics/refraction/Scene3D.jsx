import { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabStage from '../../../core3d/LabStage';
import CameraRig from '../../../core3d/CameraRig';
import { useQuality } from '../../../core3d/hooks/useQuality';

const CAMERA_PRESETS = {
  student: { position: [0, 3.4, 7.6], target: [0, 0.2, 0] },
  topdown: { position: [0, 8.8, 0.01], target: [0, 0, 0] },
};

function Beam({ start, end, color, radius = 0.032 }) {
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
      <mesh>
        <cylinderGeometry args={[radius, radius, len, 12]} />
        <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={2.8} />
      </mesh>
    </group>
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

  return (
    <LabStage subject="physics" platformRadius={4.2} platformY={-2.5}>
      <CameraRig
        presets={CAMERA_PRESETS}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        minDistance={3.2}
        maxDistance={13}
      />

      {/* Lower Optical Medium Block */}
      <mesh position={[0, -1.1, 0]}>
        <boxGeometry args={[5.2, 2.2, 2.2]} />
        <meshStandardMaterial
          color={m2.color}
          transparent
          opacity={isLowPower ? 0.35 : 0.28}
          roughness={0.12}
          metalness={0.1}
        />
      </mesh>

      {/* Normal Line */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 5.2, 8]} />
        <meshBasicMaterial color="#7DD3FC" transparent opacity={0.55} />
      </mesh>

      {/* Incident, Reflected & Refracted Rays */}
      <Beam start={src} end={origin} color="#5EEAD4" />
      <Beam start={origin} end={refl} color="#F6B73C" radius={snell.isTIR ? 0.036 : 0.018} />

      {!snell.isTIR && (
        <>
          <Beam start={origin} end={refr} color="#A855F7" />
          {/* Optional Dispersion Rainbow in High Mode Only */}
          {isHigh && showDispersion && (
            <>
              <Beam
                start={origin}
                end={[rayLen * Math.sin(refrRad + 0.04), -rayLen * Math.cos(refrRad + 0.04), 0]}
                color="#EF4444"
                radius={0.014}
              />
              <Beam
                start={origin}
                end={[rayLen * Math.sin(refrRad - 0.04), -rayLen * Math.cos(refrRad - 0.04), 0]}
                color="#3B82F6"
                radius={0.014}
              />
            </>
          )}
        </>
      )}

      <Html position={[-1.9, 1.4, 0]} center>
        <span className="px-2 py-0.5 rounded bg-slate-950/90 border border-white/15 text-slate-200 text-[10px] font-mono whitespace-nowrap">
          {m1.name} (n₁={m1.n})
        </span>
      </Html>
      <Html position={[-1.9, -1.4, 0]} center>
        <span className="px-2 py-0.5 rounded bg-slate-950/90 border border-white/15 text-teal-300 text-[10px] font-mono whitespace-nowrap">
          {m2.name} (n₂={m2.n})
        </span>
      </Html>
      {snell.isTIR && (
        <Html position={[0, -0.45, 0]} center>
          <span className="px-2.5 py-1 rounded bg-red-950/90 border border-red-400 text-red-200 text-[11px] font-bold whitespace-nowrap">
            Total Internal Reflection (TIR)
          </span>
        </Html>
      )}
    </LabStage>
  );
}

export default function RefractionScene3DWrapper(props) {
  return (
    <LabCanvas camera={{ position: [0, 3.4, 7.6], fov: 44 }} className="w-full h-full relative">
      <RefractionStageContent {...props} />
    </LabCanvas>
  );
}
