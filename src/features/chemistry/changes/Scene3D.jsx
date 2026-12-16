import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabStage from '../../../core3d/LabStage';
import CameraRig from '../../../core3d/CameraRig';
import { Beaker } from '../../../core3d/apparatus/ChemApparatus';
import { GlassMaterial } from '../../../core3d/materials/LabMaterials';
import { CHANGE_STATIONS } from './model';
import { useQuality } from '../../../core3d/hooks/useQuality';

const STATIC_PRESETS = {
  bench: { position: [0, 2.8, 6.2], target: [0, 0.55, 0] },
  physical: { position: [-1.8, 2.3, 4.2], target: [-1.8, 0.5, 0] },
  chemical: { position: [1.8, 2.3, 4.2], target: [1.8, 0.5, 0] },
};

function MeltingIceStation({ position, progress, isSelected, onSelect }) {
  const cubeScale = Math.max(0.15, 1 - progress * 0.85);
  const puddleScale = 0.25 + progress * 0.95;

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onSelect('melting-ice'); }}>
      {/* Watch glass dish */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.68, 0.45, 0.08, 22]} />
        <GlassMaterial opacity={0.38} />
      </mesh>
      {/* Expanding water puddle */}
      <mesh position={[0, 0.085, 0]} scale={[puddleScale, 1, puddleScale]}>
        <cylinderGeometry args={[0.52, 0.54, 0.025, 20]} />
        <meshStandardMaterial color="#38BDF8" transparent opacity={0.68} roughness={0.12} metalness={0.1} />
      </mesh>
      {/* Shrinking ice cube */}
      <mesh position={[0, 0.08 + 0.26 * cubeScale, 0]} scale={[cubeScale, cubeScale, cubeScale]} rotation={[0, 0.35, 0]}>
        <boxGeometry args={[0.52, 0.52, 0.52]} />
        <meshStandardMaterial
          color="#E0F2FE"
          transparent
          opacity={0.82}
          roughness={0.08}
          emissive={isSelected ? '#38BDF8' : '#0EA5E9'}
          emissiveIntensity={isSelected ? 0.35 : 0.08}
        />
      </mesh>
    </group>
  );
}

function DissolvingSugarStation({ position, progress, isSelected, onSelect }) {
  const crystalY = 0.58 - Math.min(0.42, progress * 0.65);
  const crystalScale = Math.max(0.05, 1 - progress * 0.95);

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onSelect('dissolving-sugar'); }}>
      <Beaker
        position={[0, 0, 0]}
        radius={0.48}
        height={1.1}
        fillLevel={0.68}
        liquidColor={progress > 0.4 ? '#BAE6FD' : '#38BDF8'}
        bubbles={progress > 0.1 && progress < 0.85}
        bubbleSpeed={0.9}
      />
      {/* Dissolving sugar cluster */}
      {progress < 0.95 && (
        <group position={[0, crystalY, 0]} scale={[crystalScale, crystalScale, crystalScale]}>
          {[-0.09, 0.08, 0, -0.05].map((x, idx) => (
            <mesh key={idx} position={[x, idx * 0.04, (idx % 2 === 0 ? 1 : -1) * 0.06]} rotation={[idx, idx * 0.4, 0]}>
              <boxGeometry args={[0.12, 0.12, 0.12]} />
              <meshStandardMaterial
                color="#FFFFFF"
                roughness={0.2}
                emissive={isSelected ? '#F8FAFC' : '#000000'}
                emissiveIntensity={isSelected ? 0.25 : 0}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

function RustingNailStation({ position, progress, isSelected, onSelect }) {
  const nailColor = useMemo(() => {
    const c = new THREE.Color('#CBD5E1');
    c.lerp(new THREE.Color('#B45309'), progress);
    return `#${c.getHexString()}`;
  }, [progress]);

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onSelect('rusting-nail'); }}>
      {/* Petri dish */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.64, 0.58, 0.08, 22]} />
        <GlassMaterial opacity={0.34} />
      </mesh>
      {/* Iron nail */}
      <group position={[0, 0.14, 0]} rotation={[0, 0.4, Math.PI / 2]}>
        <mesh>
          <cylinderGeometry args={[0.045, 0.032, 0.95, 14]} />
          <meshStandardMaterial
            color={nailColor}
            metalness={0.85 - progress * 0.65}
            roughness={0.2 + progress * 0.72}
            emissive={isSelected ? '#F97316' : '#000000'}
            emissiveIntensity={isSelected ? 0.2 : 0}
          />
        </mesh>
        <mesh position={[0, 0.49, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.05, 14]} />
          <meshStandardMaterial color={nailColor} metalness={0.8 - progress * 0.6} roughness={0.25 + progress * 0.7} />
        </mesh>
      </group>
    </group>
  );
}

function BurningPaperStation({ position, progress, isSelected, onSelect }) {
  const flameRef = useRef();
  const { isLowPower } = useQuality();
  const burning = progress > 0.08 && progress < 0.92;

  useFrame(({ clock }) => {
    if (burning && !isLowPower && flameRef.current) {
      const f = 1 + 0.15 * Math.sin(clock.getElapsedTime() * 16);
      flameRef.current.scale.set(1, f, 1);
    }
  });

  const paperColor = useMemo(() => {
    const c = new THREE.Color('#F8FAFC');
    c.lerp(new THREE.Color('#1E293B'), Math.min(1, progress * 1.15));
    return `#${c.getHexString()}`;
  }, [progress]);

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onSelect('burning-paper'); }}>
      {/* Ceramic crucible saucer */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.66, 0.5, 0.08, 22]} />
        <meshStandardMaterial color="#334155" roughness={0.65} />
      </mesh>
      {/* Crumpling / charring paper sheet */}
      <mesh position={[0, 0.11, 0]} rotation={[-0.1, 0.25, 0]} scale={[1 - progress * 0.35, 1, 1 - progress * 0.35]}>
        <boxGeometry args={[0.7, 0.03, 0.48]} />
        <meshStandardMaterial
          color={paperColor}
          roughness={0.9}
          emissive={burning ? '#EA580C' : isSelected ? '#F59E0B' : '#000000'}
          emissiveIntensity={burning ? 0.45 : isSelected ? 0.18 : 0}
        />
      </mesh>
      {/* Flame */}
      {burning && (
        <group ref={flameRef} position={[0, 0.35, 0]}>
          <mesh>
            <coneGeometry args={[0.18, 0.48, 12]} />
            <meshBasicMaterial color="#F97316" transparent opacity={0.82} />
          </mesh>
          <mesh position={[0, -0.06, 0]}>
            <coneGeometry args={[0.09, 0.28, 10]} />
            <meshBasicMaterial color="#FEF08A" />
          </mesh>
        </group>
      )}
    </group>
  );
}

function ChangesWorld({
  stationProgress,
  selectedStationId,
  onSelectStation,
  activePreset,
  presetTrigger,
}) {
  const { preset } = useQuality();

  const presets = useMemo(() => {
    const dynamic = {};
    CHANGE_STATIONS.forEach((s) => {
      dynamic[s.id] = s.cameraPreset;
    });
    return { ...STATIC_PRESETS, ...dynamic };
  }, []);

  return (
    <LabStage subject="chemistry" platformRadius={4.6} platformY={0}>
      <CameraRig presets={presets} activePreset={activePreset} presetTrigger={presetTrigger} />

      {/* Bench Slab */}
      <mesh position={[0, -0.06, 0]} receiveShadow={preset.shadows}>
        <boxGeometry args={[7.4, 0.12, 2.2]} />
        <meshStandardMaterial color="#182235" roughness={0.65} metalness={0.2} />
      </mesh>

      <MeltingIceStation
        position={CHANGE_STATIONS[0].position}
        progress={stationProgress['melting-ice'] ?? 0}
        isSelected={selectedStationId === 'melting-ice'}
        onSelect={onSelectStation}
      />
      <DissolvingSugarStation
        position={CHANGE_STATIONS[1].position}
        progress={stationProgress['dissolving-sugar'] ?? 0}
        isSelected={selectedStationId === 'dissolving-sugar'}
        onSelect={onSelectStation}
      />
      <RustingNailStation
        position={CHANGE_STATIONS[2].position}
        progress={stationProgress['rusting-nail'] ?? 0}
        isSelected={selectedStationId === 'rusting-nail'}
        onSelect={onSelectStation}
      />
      <BurningPaperStation
        position={CHANGE_STATIONS[3].position}
        progress={stationProgress['burning-paper'] ?? 0}
        isSelected={selectedStationId === 'burning-paper'}
        onSelect={onSelectStation}
      />

      {CHANGE_STATIONS.map((s) => (
        <Html key={s.id} position={[s.position[0], 1.45, 0]} center zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={() => onSelectStation(s.id)}
            className="px-2 py-[2px] rounded-full text-[10px] font-semibold whitespace-nowrap border cursor-pointer transition-all"
            style={{
              backgroundColor: selectedStationId === s.id ? '#2DD4BF' : 'rgba(8, 12, 24, 0.74)',
              borderColor: selectedStationId === s.id ? '#2DD4BF' : 'rgba(255, 255, 255, 0.16)',
              color: selectedStationId === s.id ? '#070B14' : '#EAF0FA',
              backdropFilter: 'blur(8px)',
            }}
          >
            {s.name}
          </button>
        </Html>
      ))}
    </LabStage>
  );
}

export default function Scene3D(props) {
  return (
    <LabCanvas camera={{ position: [0, 2.8, 6.2], fov: 42 }}>
      <ChangesWorld {...props} />
    </LabCanvas>
  );
}
