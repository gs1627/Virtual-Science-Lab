import { useRef, useMemo, useState, useCallback, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabRoom from '../../../core3d/LabRoom';
import Annotation from '../../../core3d/Annotation';
import CameraRig from '../../../core3d/CameraRig';
import { useQuality } from '../../../core3d/hooks/useQuality';
import { useReducedMotion } from '../../../core3d/hooks/useReducedMotion';
import { computeReflectionVectors } from './model';
import { reflectionConfig } from '../../../learning/configs/reflectionConfig';

function LaserBeam({ start, end, color, isAnimated, slowMo, isLowPower, radius = 0.035 }) {
  const pulseRef = useRef();

  const { position, quaternion, length } = useMemo(() => {
    const vStart = new THREE.Vector3(...start);
    const vEnd = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(vEnd, vStart);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(vStart, vEnd).multiplyScalar(0.5);
    const quat = new THREE.Quaternion();
    if (len > 0.001) {
      quat.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    }
    return { position: mid, quaternion: quat, length: len };
  }, [start, end]);

  useFrame(({ clock }) => {
    if (isAnimated && !isLowPower && pulseRef.current) {
      const t = clock.getElapsedTime() * (slowMo ? 0.5 : 1);
      const scale = 1 + 0.09 * Math.sin(t * 6);
      pulseRef.current.scale.set(scale, 1, scale);
    }
  });

  if (length < 0.01) return null;

  return (
    <group position={position} quaternion={quaternion}>
      {!isLowPower && (
        <mesh ref={pulseRef}>
          <cylinderGeometry args={[radius * 2.8, radius * 2.8, length, 12]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.22}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}
      <mesh>
        <cylinderGeometry args={[radius, radius, length, isLowPower ? 10 : 16]} />
        <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={1.35} roughness={0.18} />
      </mesh>
    </group>
  );
}

function AngleArc({ startDeg, endDeg, radius = 1.25, color = '#5EEAD4', originY = 0.1 }) {
  const geometry = useMemo(() => {
    const pts = [];
    const minD = Math.min(startDeg, endDeg);
    const maxD = Math.max(startDeg, endDeg);
    const steps = 20;
    for (let i = 0; i <= steps; i += 1) {
      const rad = ((minD + ((maxD - minD) * i) / steps) * Math.PI) / 180;
      pts.push(new THREE.Vector3(radius * Math.sin(rad), originY + radius * Math.cos(rad), 0));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [startDeg, endDeg, radius, originY]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <line geometry={geometry}>
      <lineBasicMaterial color={color} />
    </line>
  );
}

function ReflectionBenchContent({
  angle,
  onAngleChange,
  laserPower,
  targetAngle,
  targetHit,
  showNormal,
  showAngles,
  showCoplanarPlane,
  showProtractor,
  explainMode,
  slowMo,
  activePreset,
  presetTrigger,
}) {
  const { preset, isLowPower } = useQuality();
  const reducedMotion = useReducedMotion();
  const { invalidate } = useThree();
  const controlsRef = useRef();
  const [draggingLaser, setDraggingLaser] = useState(false);

  const originY = 0.1;
  const rayLength = 4.6;
  const vectors = useMemo(() => computeReflectionVectors(angle, rayLength, originY), [angle]);

  const radTarget = (targetAngle * Math.PI) / 180;
  const targetX = rayLength * Math.sin(radTarget);
  const targetY = originY + rayLength * Math.cos(radTarget);

  const protractorTicks = useMemo(() => {
    const lines = [];
    for (let deg = -80; deg <= 80; deg += 10) {
      const r = (deg * Math.PI) / 180;
      const r1 = 2.85;
      const r2 = deg % 30 === 0 ? 3.15 : 3.0;
      const pts = [
        new THREE.Vector3(r1 * Math.sin(r), originY + 0.01, r1 * Math.cos(r) * 0.35),
        new THREE.Vector3(r2 * Math.sin(r), originY + 0.01, r2 * Math.cos(r) * 0.35),
      ];
      lines.push({
        deg,
        major: deg % 30 === 0,
        geometry: new THREE.BufferGeometry().setFromPoints(pts),
      });
    }
    return lines;
  }, []);

  useEffect(() => () => {
    protractorTicks.forEach((tk) => tk.geometry.dispose());
  }, [protractorTicks]);

  const handlePlanePointerMove = useCallback(
    (e) => {
      if (!draggingLaser) return;
      e.stopPropagation();
      const dx = -e.point.x;
      const dy = Math.max(0.05, e.point.y - originY);
      let nextDeg = (Math.atan2(dx, dy) * 180) / Math.PI;
      if (e.shiftKey) {
        nextDeg = Math.round(nextDeg / 5) * 5;
      }
      onAngleChange(Math.max(0, Math.min(85, Math.round(nextDeg))));
      invalidate();
    },
    [draggingLaser, onAngleChange, invalidate]
  );

  const laserEmitterQuat = useMemo(() => {
    const dir = new THREE.Vector3(
      -vectors.incidentStart[0],
      originY - vectors.incidentStart[1],
      0
    ).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  }, [vectors.incidentStart]);

  const labelRadius = 1.45;
  const rad = (angle * Math.PI) / 180;
  const labelOffset = Math.max(0.75, labelRadius * Math.sin(rad / 2));
  const labelY = originY + Math.max(0.9, labelRadius * Math.cos(rad / 2));

  return (
    <LabRoom subject="physics" platformRadius={4.6} platformY={-0.05} benchWidth={5.4} benchDepth={2.4}>
      <CameraRig
        presets={reflectionConfig.cameraPresets}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        minDistance={3.2}
        maxDistance={15}
      />

      {/* Invisible drag plane active while dragging laser */}
      {draggingLaser && (
        <mesh
          position={[0, 2.4, 0]}
          onPointerMove={handlePlanePointerMove}
          onPointerUp={() => setDraggingLaser(false)}
          onPointerLeave={() => setDraggingLaser(false)}
        >
          <planeGeometry args={[14, 10]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Plane Mirror with Bevelled Brass Frame + Silver Backing */}
      <group position={[0, originY, 0]}>
        <mesh position={[0, -0.02, 0]} receiveShadow={!isLowPower}>
          <boxGeometry args={[4.44, 0.08, 1.34]} />
          <meshStandardMaterial color="#C89B3C" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.025, 0]}>
          <boxGeometry args={[4.1, 0.02, 1.05]} />
          <meshStandardMaterial color="#CFE8FF" metalness={0.96} roughness={0.05} />
        </mesh>
        <Annotation position={[-1.65, 0.05, 0.45]} label="Plane Mirror" color="#C89B3C" stemHeight={0.2} essential />
      </group>

      {/* Protractor Arc & Ticks */}
      {showProtractor && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, originY + 0.008, 0]}>
            <ringGeometry args={[2.8, 2.86, preset.segments.circle]} />
            <meshBasicMaterial color="#F6B73C" transparent opacity={0.45} />
          </mesh>
          {protractorTicks.map((tk) => (
            <line
              key={tk.deg}
              geometry={tk.geometry}
            >
              <lineBasicMaterial color={tk.deg === 0 ? '#F6B73C' : '#8FA0BD'} />
            </line>
          ))}
        </group>
      )}

      {/* Normal Line (90 deg dashed/glowing vertical) */}
      {showNormal && (
        <group>
          <mesh position={[0, originY + 2.1, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 4.2, 8]} />
            <meshBasicMaterial color="#7DD3FC" transparent opacity={0.65} />
          </mesh>
          {(showAngles || explainMode) && (
            <Html position={[0, originY + 4.35, 0]} center>
              <span className="px-2 py-0.5 rounded bg-slate-900/90 border border-sky-400/50 text-sky-200 text-[10px] font-bold whitespace-nowrap">
                Normal (90°)
              </span>
            </Html>
          )}
        </group>
      )}

      {/* Coplanar Geometric Plane (2nd Law) */}
      {showCoplanarPlane && (
        <mesh position={[0, originY + 2.2, 0]}>
          <planeGeometry args={[9.2, 4.4]} />
          <meshBasicMaterial
            color="#5EEAD4"
            transparent
            opacity={0.12}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Draggable Laser Emitter Housing */}
      <group
        position={vectors.incidentStart}
        quaternion={laserEmitterQuat}
        onPointerDown={(e) => {
          e.stopPropagation();
          setDraggingLaser(true);
        }}
      >
        <mesh castShadow={!isLowPower}>
          <cylinderGeometry args={[0.16, 0.2, 0.72, preset.segments.radial]} />
          <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.37, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.06, 16]} />
          <meshStandardMaterial
            color="#F6B73C"
            emissive="#F6B73C"
            emissiveIntensity={laserPower ? 1.0 : 0.1}
          />
        </mesh>
        {explainMode && (
          <Html position={[0, 0.55, 0]} center>
            <span className="px-2 py-0.5 rounded bg-slate-900/90 border border-amber-400/50 text-amber-200 text-[10px] font-semibold whitespace-nowrap">
              Drag laser (Shift = 5° snap)
            </span>
          </Html>
        )}
      </group>

      {/* Laser Beams */}
      {laserPower && (
        <>
          <LaserBeam
            start={vectors.incidentStart}
            end={vectors.originPoint}
            color="#5EEAD4"
            isAnimated={!reducedMotion}
            slowMo={slowMo}
            isLowPower={isLowPower}
          />
          <LaserBeam
            start={vectors.originPoint}
            end={vectors.reflectedEnd}
            color="#F6B73C"
            isAnimated={!reducedMotion}
            slowMo={slowMo}
            isLowPower={isLowPower}
          />
          {/* Point of Incidence Glow */}
          <mesh position={vectors.originPoint}>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </>
      )}

      {/* Angle Arcs & Live Labels */}
      {showAngles && laserPower && angle > 0 && (
        <>
          <AngleArc startDeg={-angle} endDeg={0} radius={1.25} color="#5EEAD4" originY={originY} />
          <AngleArc startDeg={0} endDeg={angle} radius={1.25} color="#F6B73C" originY={originY} />
          <Html position={[-labelOffset, labelY, 0]} center>
            <span className="px-2 py-0.5 rounded bg-slate-950/90 border border-teal-400/60 text-teal-300 text-[11px] font-mono font-bold whitespace-nowrap">
              ∠i = {angle}°
            </span>
          </Html>
          <Html position={[labelOffset, labelY, 0]} center>
            <span className="px-2 py-0.5 rounded bg-slate-950/90 border border-amber-400/60 text-amber-300 text-[11px] font-mono font-bold whitespace-nowrap">
              ∠r = {angle}°
            </span>
          </Html>
        </>
      )}

      {/* Optical Sensor Target at 55° */}
      <group position={[targetX, targetY, 0]}>
        <mesh>
          <sphereGeometry args={[0.24, 18, 18]} />
          <meshStandardMaterial
            color={targetHit ? '#4ADE80' : '#334155'}
            emissive={targetHit ? '#4ADE80' : '#F6B73C'}
            emissiveIntensity={targetHit ? 1.15 : 0.2}
          />
        </mesh>
        <Html position={[0, 0.45, 0]} center>
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap border ${
              targetHit
                ? 'bg-emerald-950/90 border-emerald-400 text-emerald-300'
                : 'bg-slate-950/85 border-slate-600 text-slate-300'
            }`}
          >
            {targetHit ? 'Target 55° HIT!' : 'Target Sensor (55°)'}
          </span>
        </Html>
      </group>
    </LabRoom>
  );
}

export default function ReflectionScene3DWrapper(props) {
  return (
    <LabCanvas
      camera={{ position: [0, 4.2, 8.6], fov: 44 }}
      fallback={props.fallback}
      className="w-full h-full relative"
    >
      <ReflectionBenchContent {...props} />
    </LabCanvas>
  );
}
