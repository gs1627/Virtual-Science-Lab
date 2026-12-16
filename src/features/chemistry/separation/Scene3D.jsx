import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabStage from '../../../core3d/LabStage';
import CameraRig from '../../../core3d/CameraRig';
import {
  Beaker,
  ConicalFlask,
  Funnel,
  BunsenBurner,
  EvaporatingDish,
} from '../../../core3d/apparatus/ChemApparatus';
import { useQuality } from '../../../core3d/hooks/useQuality';

const SEPARATION_PRESETS = {
  bench: { position: [0, 3.0, 6.2], target: [0, 0.7, 0] },
  filtration: { position: [0.3, 2.5, 4.1], target: [0, 1.0, 0] },
  evaporation: { position: [2.4, 2.2, 3.8], target: [2.2, 0.85, 0] },
};

function SteamParticles({ active }) {
  const meshRef = useRef();
  const { preset, isLowPower } = useQuality();
  const count = Math.max(8, Math.round(preset.particleCount * 0.14));
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 36; i++) {
      const a = (i * 2.3999) % (Math.PI * 2);
      const r = 0.08 + ((i * 19) % 100) / 360;
      arr.push({
        x: Math.cos(a) * r,
        z: Math.sin(a) * r,
        offset: ((i * 29) % 100) / 100,
        speed: 0.45 + ((i * 13) % 10) * 0.03,
      });
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!active || !meshRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const s = seeds[i % seeds.length];
      const phase = isLowPower ? s.offset : (s.offset + t * s.speed) % 1;
      dummy.position.set(s.x * (1 + phase * 0.9), 0.15 + phase * 1.45, s.z * (1 + phase * 0.9));
      const scale = 0.05 + phase * 0.08;
      dummy.scale.setScalar(scale * (1 - phase * 0.4));
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} position={[2.2, 1.25, 0]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#E2E8F0" transparent opacity={0.38} depthWrite={false} />
    </instancedMesh>
  );
}

function StirringRod({ active }) {
  const ref = useRef();
  const { isLowPower } = useQuality();

  useFrame(({ clock }) => {
    if (!active || isLowPower || !ref.current) return;
    const t = clock.getElapsedTime() * 6;
    ref.current.position.x = -2.2 + Math.cos(t) * 0.16;
    ref.current.position.z = Math.sin(t) * 0.16;
  });

  if (!active) return null;

  return (
    <group ref={ref} position={[-2.2, 0.85, 0]}>
      <mesh rotation={[0.1, 0, -0.1]}>
        <cylinderGeometry args={[0.022, 0.022, 1.5, 10]} />
        <meshStandardMaterial color="#E0F2FE" roughness={0.15} metalness={0.1} transparent opacity={0.85} />
      </mesh>
    </group>
  );
}

function FiltrateStream({ active }) {
  const dropRef = useRef();
  const { isLowPower } = useQuality();

  useFrame(({ clock }) => {
    if (!active || isLowPower || !dropRef.current) return;
    const t = (clock.getElapsedTime() * 2.4) % 1;
    dropRef.current.position.y = 1.48 - t * 0.65;
  });

  if (!active) return null;

  return (
    <group>
      <mesh position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.55, 8]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.75} />
      </mesh>
      <mesh ref={dropRef} position={[0, 1.45, 0]}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshBasicMaterial color="#7DD3FC" />
      </mesh>
    </group>
  );
}

function GrowingCrystals({ growth }) {
  if (growth <= 0.02) return null;
  const s = 0.4 + growth * 0.9;
  return (
    <group position={[2.2, 1.32, 0]} scale={[s, s, s]}>
      {[
        [-0.22, 0.02, 0.12],
        [0, 0.04, -0.08],
        [0.2, 0.02, 0.14],
        [-0.1, 0.03, -0.18],
        [0.14, 0.03, -0.12],
        [0.04, 0.05, 0.18],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos} rotation={[0.25 * idx, 0.5 * idx, 0.15]}>
          <boxGeometry args={[0.09, 0.075, 0.09]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.18} metalness={0.12} emissive="#38BDF8" emissiveIntensity={0.18 * growth} />
        </mesh>
      ))}
    </group>
  );
}

function SeparationWorld({ stage, crystalGrowth, activePreset, presetTrigger }) {
  const { preset } = useQuality();
  const isStirring = stage === 'stirring';
  const isDissolved = stage === 'dissolved' || isStirring;
  const isFiltering = stage === 'filtering';
  const isFiltered = stage === 'filtered' || stage === 'heating' || stage === 'evaporated';
  const isHeating = stage === 'heating';
  const isEvaporated = stage === 'evaporated';

  const beakerFill =
    stage === 'initial' ? 0.25 : isDissolved ? 0.65 : isFiltering ? 0.28 : 0.04;
  const flaskFill = isFiltering ? 0.35 : isFiltered ? 0.65 : 0.0;
  const hasResidue = isFiltering || isFiltered;
  const dishHasLiquid = stage === 'filtered' || isHeating;

  return (
    <LabStage subject="chemistry" platformRadius={4.3} platformY={0}>
      <CameraRig presets={SEPARATION_PRESETS} activePreset={activePreset} presetTrigger={presetTrigger} />

      {/* Bench Base */}
      <mesh position={[0, -0.06, 0]} receiveShadow={preset.shadows}>
        <boxGeometry args={[6.8, 0.12, 2.4]} />
        <meshStandardMaterial color="#182235" roughness={0.65} metalness={0.2} />
      </mesh>

      {/* Station 1 (Left): Dissolving Beaker with Sand & Salt */}
      <group>
        <Beaker
          position={[-2.2, 0, 0]}
          radius={0.55}
          height={1.3}
          fillLevel={beakerFill}
          liquidColor={isDissolved ? '#38BDF8' : '#D97706'}
          bubbles={isStirring}
          bubbleSpeed={1.6}
        />
        {/* Solid sand / salt mound inside beaker */}
        {(stage === 'initial' || isStirring) && (
          <mesh position={[-2.2, 0.12, 0]}>
            <cylinderGeometry args={[0.42, 0.47, 0.18, 18]} />
            <meshStandardMaterial color={stage === 'initial' ? '#EAB308' : '#B45309'} roughness={0.95} />
          </mesh>
        )}
        {stage === 'dissolved' && (
          <mesh position={[-2.2, 0.08, 0]}>
            <cylinderGeometry args={[0.42, 0.46, 0.09, 18]} />
            <meshStandardMaterial color="#D97706" roughness={0.95} />
          </mesh>
        )}
        <StirringRod active={isStirring} />
        <Html position={[-2.2, 1.65, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <div className="px-2 py-[2px] rounded-full bg-slate-950/75 border border-white/15 text-[10px] font-medium text-teal-200 whitespace-nowrap pointer-events-none select-none">
            1. Dissolve Beaker
          </div>
        </Html>
      </group>

      {/* Station 2 (Center): Retort Stand + Filter Funnel + Conical Flask */}
      <group>
        {/* Stand Pole + Ring */}
        <mesh position={[-0.65, 1.25, -0.35]}>
          <cylinderGeometry args={[0.04, 0.04, 2.5, 12]} />
          <meshStandardMaterial color="#64748B" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[-0.32, 1.9, -0.18]} rotation={[0, -0.45, 0]}>
          <boxGeometry args={[0.7, 0.05, 0.05]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.7} roughness={0.3} />
        </mesh>
        <ConicalFlask
          position={[0, 0, 0]}
          baseRadius={0.62}
          height={1.3}
          fillLevel={flaskFill}
          liquidColor="#38BDF8"
        />
        <Funnel
          position={[0, 1.7, 0]}
          topRadius={0.52}
          hasFilterPaper
          hasResidue={hasResidue}
        />
        <FiltrateStream active={isFiltering} />
        <Html position={[0, 2.5, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <div className="px-2 py-[2px] rounded-full bg-slate-950/75 border border-white/15 text-[10px] font-medium text-teal-200 whitespace-nowrap pointer-events-none select-none">
            2. Gravity Filtration
          </div>
        </Html>
      </group>

      {/* Station 3 (Right): Bunsen Burner + Tripod + Evaporating Dish */}
      <group>
        <BunsenBurner position={[2.2, 0, 0]} lit={isHeating} />
        {/* Wire gauze tripod */}
        <mesh position={[2.2, 1.15, 0]}>
          <cylinderGeometry args={[0.62, 0.62, 0.04, 18]} />
          <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.45} />
        </mesh>
        {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, i) => (
          <mesh key={i} position={[2.2 + Math.cos(ang) * 0.5, 0.57, Math.sin(ang) * 0.5]}>
            <cylinderGeometry args={[0.025, 0.025, 1.15, 8]} />
            <meshStandardMaterial color="#64748B" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
        <EvaporatingDish
          position={[2.2, 1.24, 0]}
          hasLiquid={dishHasLiquid}
          hasCrystals={false}
        />
        <GrowingCrystals growth={isEvaporated ? 1 : crystalGrowth} />
        <SteamParticles active={isHeating} />
        <Html position={[2.2, 2.1, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <div className="px-2 py-[2px] rounded-full bg-slate-950/75 border border-white/15 text-[10px] font-medium text-amber-200 whitespace-nowrap pointer-events-none select-none">
            3. Evaporation Dish
          </div>
        </Html>
      </group>
    </LabStage>
  );
}

export default function Scene3D(props) {
  return (
    <LabCanvas camera={{ position: [0, 3.0, 6.2], fov: 42 }}>
      <SeparationWorld {...props} />
    </LabCanvas>
  );
}
