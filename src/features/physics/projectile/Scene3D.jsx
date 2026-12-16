import { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabStage from '../../../core3d/LabStage';
import CameraRig from '../../../core3d/CameraRig';
import { useQuality } from '../../../core3d/hooks/useQuality';
import { sampleProjectilePosition } from './model';

const S = 0.5;
const ORIGIN_X = -10;

const CAMERA_PRESETS = {
  side: { position: [14, 7, 22], target: [14, 3, 0] },
  launch: { position: [-4, 4, 8], target: [6, 2, 0] },
  top: { position: [16, 28, 0.01], target: [16, 0, 0] },
};

function ProjectileStage({
  speed,
  angleDeg,
  launchHeight,
  gravity,
  metrics,
  targetX,
  fireTrigger,
  isFiring,
  onLand,
  activePreset,
  presetTrigger,
}) {
  const { isLowPower } = useQuality();
  const { invalidate } = useThree();
  const controlsRef = useRef();
  const ballRef = useRef();
  const timeRef = useRef(0);
  const firedRef = useRef(false);

  const originX = ORIGIN_X;

  const predictedPoints = useMemo(() => {
    const pts = [];
    const steps = 36;
    for (let i = 0; i <= steps; i += 1) {
      const t = (metrics.totalTime * i) / steps;
      const p = sampleProjectilePosition({ speed, angleDeg, launchHeight, gravity, t });
      pts.push(new THREE.Vector3(ORIGIN_X + p.x * S, p.y * S + 0.1, 0));
    }
    return pts;
  }, [speed, angleDeg, launchHeight, gravity, metrics.totalTime]);

  const predictedGeo = useMemo(() => new THREE.BufferGeometry().setFromPoints(predictedPoints), [predictedPoints]);

  useEffect(() => () => predictedGeo.dispose(), [predictedGeo]);

  useEffect(() => {
    timeRef.current = 0;
    firedRef.current = isFiring;
    if (ballRef.current) {
      ballRef.current.position.set(ORIGIN_X, launchHeight * S + 0.25, 0);
    }
    invalidate();
  }, [fireTrigger, isFiring, launchHeight, invalidate]);

  useFrame((_, delta) => {
    if (!firedRef.current || !ballRef.current) return;
    timeRef.current += Math.min(0.05, delta);
    const t = timeRef.current;

    if (t >= metrics.totalTime) {
      const pEnd = sampleProjectilePosition({ speed, angleDeg, launchHeight, gravity, t: metrics.totalTime });
      ballRef.current.position.set(originX + pEnd.x * S, 0.2, 0);
      firedRef.current = false;
      onLand(pEnd.x);
      invalidate();
      return;
    }

    const p = sampleProjectilePosition({ speed, angleDeg, launchHeight, gravity, t });
    ballRef.current.position.set(originX + p.x * S, p.y * S + 0.2, 0);
    invalidate();
  });

  const rad = (angleDeg * Math.PI) / 180;

  return (
    <LabStage subject="physics" platformRadius={22} platformY={-0.05} showPlatform={false}>
      <CameraRig
        presets={CAMERA_PRESETS}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        minDistance={6}
        maxDistance={42}
      />

      {/* Minimal Grid Floor */}
      <gridHelper args={[56, 28, '#334155', '#1E293B']} position={[6, 0, 0]} />

      {/* Cannon Pedestal & Barrel */}
      <group position={[originX, launchHeight * S, 0]}>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[1.1, 0.4, 0.9]} />
          <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.4} />
        </mesh>
        <group position={[0, 0.35, 0]} rotation={[0, 0, rad]}>
          <mesh position={[0.6, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.16, 0.2, 1.4, 14]} />
            <meshStandardMaterial color="#F6B73C" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      </group>

      {/* Predicted Trajectory Curve */}
      <line geometry={predictedGeo}>
        <lineBasicMaterial color="#5EEAD4" transparent opacity={0.7} />
      </line>

      {/* Projectile Sphere */}
      <mesh ref={ballRef} position={[originX, launchHeight * S + 0.25, 0]} castShadow={!isLowPower}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color="#F6B73C" emissive="#F6B73C" emissiveIntensity={0.45} />
      </mesh>

      {/* Target Bullseye */}
      <group position={[originX + targetX * S, 0.05, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.5, 0.9, 24]} />
          <meshBasicMaterial color="#4ADE80" />
        </mesh>
        <Html position={[0, 0.8, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <span className="px-2 py-[2px] rounded-full bg-slate-950/75 border border-white/15 text-emerald-300 text-[10px] font-mono whitespace-nowrap pointer-events-none select-none">
            Target: {targetX} m
          </span>
        </Html>
      </group>
    </LabStage>
  );
}

export default function ProjectileScene3DWrapper(props) {
  return (
    <LabCanvas camera={{ position: [14, 7, 22], fov: 45 }} className="w-full h-full relative">
      <ProjectileStage {...props} />
    </LabCanvas>
  );
}
