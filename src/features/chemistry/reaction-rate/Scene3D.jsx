import { useRef, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabStage from '../../../core3d/LabStage';
import CameraRig from '../../../core3d/CameraRig';
import { ConicalFlask, HotPlate } from '../../../core3d/apparatus/ChemApparatus';
import { calculateRateMultiplier, computeParticleSpeedFactor } from './model';
import { useQuality } from '../../../core3d/hooks/useQuality';
import { useReducedMotion } from '../../../core3d/hooks/useReducedMotion';

const CAMERA_PRESETS = {
  bench: { position: [0, 3.0, 6.8], target: [0, 1.0, 0] },
  particles: { position: [0, 3.2, 3.2], target: [0, 2.5, -0.4] },
  vessels: { position: [0, 1.8, 4.8], target: [0, 0.9, 0.3] },
};

function CollisionChamber({ vessel, position = [0, 2.55, -0.55] }) {
  const { preset, isLowPower } = useQuality();
  const reducedMotion = useReducedMotion();
  const { invalidate } = useThree();
  const meshRef = useRef();
  const flashRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particlesRef = useRef([]);
  const flashTimerRef = useRef(0);

  const baseCount = Math.round(16 + vessel.concentration * 16);
  const count = Math.max(6, Math.round(baseCount * preset.particleScale));
  const speedFactor = computeParticleSpeedFactor(vessel.temperature);
  const halfW = 1.05;
  const halfH = 0.55;
  const halfD = 0.4;

  useEffect(() => {
    const arr = [];
    for (let i = 0; i < count; i += 1) {
      const a = i * 1.618;
      arr.push({
        x: ((i * 29) % 100) / 100 * (halfW * 1.8) - halfW * 0.9,
        y: ((i * 47) % 100) / 100 * (halfH * 1.8) - halfH * 0.9,
        z: ((i * 61) % 100) / 100 * (halfD * 1.8) - halfD * 0.9,
        vx: Math.cos(a) * (0.9 + (i % 5) * 0.18),
        vy: Math.sin(a * 1.3) * (0.8 + (i % 3) * 0.2),
        vz: Math.sin(a * 0.7) * 0.6,
        s: i % 4 === 0 ? 0.055 : 0.036,
      });
    }
    particlesRef.current = arr;
  }, [count]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const arr = particlesRef.current;
    const dt =
      reducedMotion || (isLowPower && !vessel.isRunning)
        ? 0
        : Math.min(0.04, delta) * speedFactor * (vessel.isRunning ? 1.4 : 0.85);
    let collided = false;

    for (let i = 0; i < arr.length; i += 1) {
      const p = arr[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (Math.abs(p.x) > halfW) {
        p.vx *= -1;
        p.x = Math.sign(p.x) * halfW;
        collided = true;
      }
      if (Math.abs(p.y) > halfH) {
        p.vy *= -1;
        p.y = Math.sign(p.y) * halfH;
        collided = true;
      }
      if (Math.abs(p.z) > halfD) {
        p.vz *= -1;
        p.z = Math.sign(p.z) * halfD;
      }
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.setScalar(p.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    if (flashRef.current) {
      if (collided && vessel.isRunning) {
        flashTimerRef.current = 0.16;
      }
      flashTimerRef.current = Math.max(0, flashTimerRef.current - delta);
      flashRef.current.material.opacity = flashTimerRef.current * 2.4;
    }

    if (isLowPower && !reducedMotion && vessel.isRunning) invalidate();
  });

  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[halfW * 2.2, halfH * 2.2, halfD * 2.2]} />
        <meshStandardMaterial color="#0F172A" transparent opacity={0.35} roughness={0.2} />
      </mesh>
      <instancedMesh ref={meshRef} args={[null, null, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color={vessel.hasCatalyst ? '#FBBF24' : '#2DD4BF'} />
      </instancedMesh>
      <mesh ref={flashRef}>
        <sphereGeometry args={[0.18, 10, 10]} />
        <meshBasicMaterial color="#F6B73C" transparent opacity={0} />
      </mesh>
      <Html position={[0, halfH + 0.3, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
        <span className="px-2 py-[2px] rounded-full bg-slate-950/75 border border-white/15 text-teal-300 text-[10px] font-mono whitespace-nowrap pointer-events-none select-none">
          Particle Chamber • v ∝ √T ({speedFactor.toFixed(2)}×)
        </span>
      </Html>
    </group>
  );
}

function VesselUnit({ label, vessel, position, isInspected, onInspect }) {
  const rate = calculateRateMultiplier(vessel);
  const syringeLift = (vessel.gasVolume / 100) * 0.75;

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onInspect(); }}>
      <HotPlate position={[0, 0, 0]} temperature={vessel.temperature} />
      <ConicalFlask
        position={[0, 0.25, 0]}
        baseRadius={0.62}
        height={1.35}
        fillLevel={0.58}
        liquidColor={vessel.hasCatalyst ? '#FBBF24' : '#2DD4BF'}
        bubbles={vessel.isRunning}
        bubbleSpeed={Math.min(3.5, rate * 0.45)}
      />
      {/* Syringe indicator bar above flask */}
      <group position={[0, 1.9, 0]}>
        <mesh>
          <cylinderGeometry args={[0.14, 0.14, 0.9, 12, 1, true]} />
          <meshStandardMaterial color="#94A3B8" transparent opacity={0.3} />
        </mesh>
        <mesh position={[0, -0.35 + syringeLift, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.12, 12]} />
          <meshStandardMaterial color="#F6B73C" />
        </mesh>
      </group>
      <Html position={[0, -0.25, 0.8]} center>
        <button
          type="button"
          onClick={onInspect}
          className="px-2 py-0.5 rounded border text-[10px] font-mono font-bold cursor-pointer whitespace-nowrap"
          style={{
            backgroundColor: isInspected ? '#2DD4BF' : 'rgba(7,11,20,0.9)',
            borderColor: isInspected ? '#2DD4BF' : 'rgba(255,255,255,0.2)',
            color: isInspected ? '#070B14' : '#EAF0FA',
          }}
        >
          {label}: {vessel.gasVolume.toFixed(0)} mL ({vessel.temperature}°C)
        </button>
      </Html>
    </group>
  );
}

function ReactionBench({
  vesselA,
  vesselB,
  particleVesselId,
  onSelectParticleVessel,
  activePreset,
  presetTrigger,
}) {
  const controlsRef = useRef();
  const activeVessel = particleVesselId === 'A' ? vesselA : vesselB;

  return (
    <LabStage subject="chemistry" platformRadius={4.6} platformY={-0.05}>
      <CameraRig
        presets={CAMERA_PRESETS}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        minDistance={2.5}
        maxDistance={12}
      />
      <VesselUnit
        label="Flask A"
        vessel={vesselA}
        position={[-1.7, 0, 0.45]}
        isInspected={particleVesselId === 'A'}
        onInspect={() => onSelectParticleVessel('A')}
      />
      <VesselUnit
        label="Flask B"
        vessel={vesselB}
        position={[1.7, 0, 0.45]}
        isInspected={particleVesselId === 'B'}
        onInspect={() => onSelectParticleVessel('B')}
      />
      <CollisionChamber vessel={activeVessel} position={[0, 2.55, -0.55]} />
    </LabStage>
  );
}

export default function ReactionRateScene3DWrapper(props) {
  return (
    <LabCanvas camera={{ position: [0, 3.0, 6.8], fov: 44 }} className="w-full h-full relative">
      <ReactionBench {...props} />
    </LabCanvas>
  );
}
