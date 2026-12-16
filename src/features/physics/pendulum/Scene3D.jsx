import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabRoom from '../../../core3d/LabRoom';
import Annotation from '../../../core3d/Annotation';
import CameraRig from '../../../core3d/CameraRig';
import { useQuality } from '../../../core3d/hooks/useQuality';
import { useReducedMotion } from '../../../core3d/hooks/useReducedMotion';
import { stepPendulumRK4, computePendulumEnergy } from './model';
import { pendulumConfig } from '../../../learning/configs/pendulumConfig';

const TRAIL_COUNT = 48;
const FIXED_DT = 1 / 120;

function PendulumRig({
  lengthCm,
  initialAngleDeg,
  gravityValue,
  isRunning,
  slowMo,
  explainMode,
  showVectors = true,
  resetSignal,
  onTelemetryTick,
  activePreset,
  presetTrigger,
}) {
  const { preset, isLowPower } = useQuality();
  const reducedMotion = useReducedMotion();
  const { invalidate } = useThree();
  const controlsRef = useRef();

  const pivotY = 3.2;
  const visualLength = 0.8 + (lengthCm / 100) * 1.9; // 0.8m .. 2.7m visual scale
  const physLengthM = lengthCm / 100;

  const armRef = useRef();
  const bobMeshRef = useRef();
  const velArrowRef = useRef();
  const accArrowRef = useRef();
  const thetaRef = useRef((initialAngleDeg * Math.PI) / 180);
  const omegaRef = useRef(0);
  const accumRef = useRef(0);
  const elapsedRef = useRef(0);
  const cyclesRef = useRef(0);
  const lastSignRef = useRef(1);
  const uiPushAccumRef = useRef(0);
  const frameAccumRef = useRef(0);

  // Trail ring buffer (stored in refs so mutations don't violate React Compiler immutability)
  const trailPositionsRef = useRef(new Float32Array(TRAIL_COUNT * 3));
  const trailLineRef = useRef();

  useEffect(() => {
    const line = trailLineRef.current;
    if (!line) return;
    line.geometry.setAttribute('position', new THREE.BufferAttribute(trailPositionsRef.current, 3));
  }, [isLowPower]);

  // Reset physics state on initialAngle / resetSignal change
  useEffect(() => {
    const rad = (initialAngleDeg * Math.PI) / 180;
    thetaRef.current = rad;
    omegaRef.current = 0;
    accumRef.current = 0;
    elapsedRef.current = 0;
    cyclesRef.current = 0;
    lastSignRef.current = Math.sign(rad) || 1;

    const bx = visualLength * Math.sin(rad);
    const by = pivotY - visualLength * Math.cos(rad);
    const arr = trailPositionsRef.current;
    for (let i = 0; i < TRAIL_COUNT; i += 1) {
      arr[i * 3] = bx;
      arr[i * 3 + 1] = by;
      arr[i * 3 + 2] = 0;
    }
    if (trailLineRef.current?.geometry?.attributes?.position) {
      trailLineRef.current.geometry.attributes.position.needsUpdate = true;
    }

    if (armRef.current) {
      armRef.current.rotation.z = rad;
    }
    invalidate();
  }, [initialAngleDeg, resetSignal, visualLength, invalidate]);

  useFrame((_, delta) => {
    if (!armRef.current) return;
    if (!isRunning || reducedMotion) {
      if (armRef.current) armRef.current.rotation.z = thetaRef.current;
      return;
    }

    if (isLowPower) {
      frameAccumRef.current += delta;
      if (frameAccumRef.current < 1 / 30) {
        invalidate();
        return;
      }
      delta = frameAccumRef.current;
      frameAccumRef.current = 0;
    }

    const timeScale = slowMo ? 0.5 : 1.0;
    const clampedDelta = Math.min(0.05, delta) * timeScale;
    accumRef.current += clampedDelta;
    elapsedRef.current += clampedDelta;

    while (accumRef.current >= FIXED_DT) {
      const prevTheta = thetaRef.current;
      const next = stepPendulumRK4(
        thetaRef.current,
        omegaRef.current,
        physLengthM,
        gravityValue,
        FIXED_DT
      );
      thetaRef.current = next.theta;
      omegaRef.current = next.omega;

      // Count positive-going zero crossings as completed cycles
      if (prevTheta < 0 && next.theta >= 0) {
        cyclesRef.current += 1;
      }
      accumRef.current -= FIXED_DT;
    }

    armRef.current.rotation.z = thetaRef.current;

    // Update velocity (cyan) & tangential restoring acceleration (rose) vectors on the bob
    if (velArrowRef.current) {
      const vNorm = Math.max(-1.1, Math.min(1.1, (omegaRef.current * physLengthM) / 2.2));
      const mag = Math.abs(vNorm);
      velArrowRef.current.visible = showVectors && mag > 0.04;
      velArrowRef.current.scale.set(1, Math.max(0.05, mag), 1);
      velArrowRef.current.rotation.z = vNorm >= 0 ? -Math.PI / 2 : Math.PI / 2;
    }
    if (accArrowRef.current) {
      const aNorm = Math.max(-1.1, Math.min(1.1, -(gravityValue * Math.sin(thetaRef.current)) / 9.8));
      const mag = Math.abs(aNorm);
      accArrowRef.current.visible = showVectors && mag > 0.04;
      accArrowRef.current.scale.set(1, Math.max(0.05, mag), 1);
      accArrowRef.current.rotation.z = aNorm >= 0 ? -Math.PI / 2 : Math.PI / 2;
    }

    // Shift trail ring buffer (no allocation)
    const bx = visualLength * Math.sin(thetaRef.current);
    const by = pivotY - visualLength * Math.cos(thetaRef.current);
    const arr = trailPositionsRef.current;
    for (let i = TRAIL_COUNT - 1; i > 0; i -= 1) {
      arr[i * 3] = arr[(i - 1) * 3];
      arr[i * 3 + 1] = arr[(i - 1) * 3 + 1];
      arr[i * 3 + 2] = arr[(i - 1) * 3 + 2];
    }
    arr[0] = bx;
    arr[1] = by;
    arr[2] = 0;
    if (trailLineRef.current?.geometry?.attributes?.position) {
      trailLineRef.current.geometry.attributes.position.needsUpdate = true;
    }

    // Push throttled telemetry (~12 Hz) to React UI
    uiPushAccumRef.current += delta;
    if (uiPushAccumRef.current >= 0.08) {
      uiPushAccumRef.current = 0;
      const energy = computePendulumEnergy({
        thetaRad: thetaRef.current,
        omegaRadPerSec: omegaRef.current,
        lengthMeters: physLengthM,
        g: gravityValue,
      });
      onTelemetryTick({
        stopwatch: elapsedRef.current,
        thetaDeg: (thetaRef.current * 180) / Math.PI,
        cycles: cyclesRef.current,
        kePct: energy.kePct,
        pePct: energy.pePct,
        ke: energy.ke,
        pe: energy.pe,
      });
    }

    if (isLowPower) invalidate();
  });

  return (
    <LabRoom subject="physics" platformRadius={4.2} platformY={-0.05} benchWidth={3.6} benchDepth={1.9}>
      <CameraRig
        presets={pendulumConfig.cameraPresets}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        minDistance={3.0}
        maxDistance={13}
      />

      {/* A-Frame / Gantry Stand with Brass Footing */}
      <group>
        {[-1.4, 1.4].map((x) => (
          <group key={x} position={[x, 0, -0.35]}>
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.16, 0.2, 0.1, 14]} />
              <meshStandardMaterial color="#C89B3C" metalness={0.8} roughness={0.25} />
            </mesh>
            <mesh position={[0, 1.65, 0]} castShadow={!isLowPower}>
              <cylinderGeometry args={[0.05, 0.06, 3.4, 12]} />
              <meshStandardMaterial color="#334155" metalness={0.72} roughness={0.28} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, pivotY + 0.1, -0.18]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 3.0, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.28} />
        </mesh>
        {/* Pivot Clamp */}
        <mesh position={[0, pivotY, 0]}>
          <sphereGeometry args={[0.095, 14, 14]} />
          <meshStandardMaterial color="#F6B73C" metalness={0.85} roughness={0.2} />
        </mesh>
        <Annotation position={[0, pivotY + 0.12, 0]} label="Pivot" sublabel={`L=${lengthCm}cm`} color="#F6B73C" stemHeight={0.18} essential />
      </group>

      {/* Equilibrium Reference Line */}
      <mesh position={[0, pivotY - visualLength / 2, -0.02]}>
        <cylinderGeometry args={[0.008, 0.008, visualLength, 6]} />
        <meshBasicMaterial color="#7DD3FC" transparent opacity={0.32} />
      </mesh>

      {/* Motion Trail */}
      {!isLowPower && (
        <line ref={trailLineRef}>
          <bufferGeometry />
          <lineBasicMaterial color="#5EEAD4" transparent opacity={0.65} />
        </line>
      )}

      {/* Swinging Arm & Bob */}
      <group ref={armRef} position={[0, pivotY, 0]}>
        <mesh position={[0, -visualLength / 2, 0]}>
          <cylinderGeometry args={[0.015, 0.015, visualLength, 8]} />
          <meshStandardMaterial color="#EAF0FA" roughness={0.35} />
        </mesh>
        <mesh ref={bobMeshRef} position={[0, -visualLength, 0]} castShadow={!isLowPower}>
          <sphereGeometry args={[0.24, preset.segments.radial, preset.segments.tubular]} />
          <meshStandardMaterial
            color="#F6B73C"
            emissive="#F6B73C"
            emissiveIntensity={0.22}
            metalness={0.85}
            roughness={0.18}
          />
        </mesh>

        {/* Tangential Velocity Vector (cyan) */}
        <group ref={velArrowRef} position={[0, -visualLength, 0.16]} visible={showVectors}>
          <mesh position={[0, 0.36, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.72, 8]} />
            <meshBasicMaterial color="#5EEAD4" />
          </mesh>
          <mesh position={[0, 0.78, 0]}>
            <coneGeometry args={[0.068, 0.16, 10]} />
            <meshBasicMaterial color="#5EEAD4" />
          </mesh>
        </group>

        {/* Restoring Tangential Acceleration Vector (rose) */}
        <group ref={accArrowRef} position={[0, -visualLength - 0.14, -0.16]} visible={showVectors}>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
            <meshBasicMaterial color="#FB7185" />
          </mesh>
          <mesh position={[0, 0.66, 0]}>
            <coneGeometry args={[0.058, 0.14, 10]} />
            <meshBasicMaterial color="#FB7185" />
          </mesh>
        </group>

        {explainMode && (
          <Html position={[0.38, -visualLength, 0]} center style={{ pointerEvents: 'none' }}>
            <span className="px-2 py-0.5 rounded-full bg-slate-950/75 border border-amber-400/40 text-amber-300 text-[10px] font-mono whitespace-nowrap pointer-events-none select-none">
              F = -mg sin(θ)
            </span>
          </Html>
        )}
      </group>
    </LabRoom>
  );
}

export default function PendulumScene3DWrapper(props) {
  return (
    <LabCanvas
      camera={{ position: [0, 2.2, 6.2], fov: 44 }}
      fallback={props.fallback}
      className="w-full h-full relative"
    >
      <PendulumRig {...props} />
    </LabCanvas>
  );
}
