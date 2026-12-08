import { useRef } from 'react';
import { Html } from '@react-three/drei';
import LabCanvas from '../../../core3d/LabCanvas';
import LabStage from '../../../core3d/LabStage';
import CameraRig from '../../../core3d/CameraRig';
import { TestTube } from '../../../core3d/apparatus/ChemApparatus';
import { GlassMaterial, LiquidMaterial } from '../../../core3d/materials/LabMaterials';
import { SOLUTIONS_DATA, PH_SCALE_COLORS } from '../../../components/experiments/chemistry/acidsBasesData';
import { evaluateLitmusTest } from './model';
import { useQuality } from '../../../core3d/hooks/useQuality';

const CAMERA_PRESETS = {
  bench: { position: [0, 2.8, 6.2], target: [0, 0.9, 0] },
  tube: { position: [0.4, 1.5, 3.2], target: [0, 0.95, 0] },
  shelf: { position: [0, 2.4, 4.8], target: [0, 1.2, -1.2] },
};

function BottleItem({ sol, position, isActive, onSelect }) {
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(sol);
      }}
    >
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.16, 0.17, 0.45, 14]} />
        <GlassMaterial opacity={0.32} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.135, 0.145, 0.28, 12]} />
        <LiquidMaterial color={sol.bottleColor} opacity={0.85} />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.12, 10]} />
        <meshStandardMaterial color={isActive ? '#2DD4BF' : '#334155'} />
      </mesh>
      <Html position={[0, -0.1, 0.22]} center>
        <button
          type="button"
          onClick={() => onSelect(sol)}
          className="px-1.5 py-0.5 rounded text-[9px] font-bold whitespace-nowrap cursor-pointer border"
          style={{
            backgroundColor: isActive ? '#2DD4BF' : 'rgba(7,11,20,0.88)',
            borderColor: isActive ? '#2DD4BF' : 'rgba(255,255,255,0.2)',
            color: isActive ? '#070B14' : '#EAF0FA',
          }}
        >
          {sol.name.split(' ')[0]}
        </button>
      </Html>
    </group>
  );
}

function AcidsBasesBench({
  currentSolution,
  isFilled,
  indicatorAdded,
  activeLitmus,
  isDroppingIndicator,
  onSelectSolution,
  activePreset,
  presetTrigger,
}) {
  const { isLowPower } = useQuality();
  const controlsRef = useRef();

  const tubeColor = indicatorAdded
    ? currentSolution.universalColor
    : currentSolution.bottleColor;

  const litmusEval = activeLitmus ? evaluateLitmusTest(currentSolution, activeLitmus) : null;

  return (
    <LabStage subject="chemistry" platformRadius={4.3} platformY={-0.05}>
      <CameraRig
        presets={CAMERA_PRESETS}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        minDistance={2.5}
        maxDistance={11}
      />

      {/* Reagent Shelf (Back) */}
      <group position={[0, 0.9, -1.65]}>
        <mesh>
          <boxGeometry args={[5.4, 0.08, 0.7]} />
          <meshStandardMaterial color="#182235" roughness={0.6} />
        </mesh>
        {SOLUTIONS_DATA.map((sol, idx) => (
          <BottleItem
            key={sol.id}
            sol={sol}
            position={[-2.1 + idx * 0.7, 0.04, 0]}
            isActive={currentSolution.id === sol.id}
            onSelect={onSelectSolution}
          />
        ))}
      </group>

      {/* Central Test Tube Stand & Tube */}
      <group position={[0, 0, 0.25]}>
        <mesh position={[0, 0.05, 0]} receiveShadow={!isLowPower}>
          <boxGeometry args={[1.4, 0.1, 0.9]} />
          <meshStandardMaterial color="#1E293B" roughness={0.65} />
        </mesh>
        <mesh position={[-0.45, 0.8, -0.15]}>
          <cylinderGeometry args={[0.04, 0.04, 1.5, 10]} />
          <meshStandardMaterial color="#64748B" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[-0.22, 1.25, -0.08]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.48, 8]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.8} />
        </mesh>

        <TestTube
          position={[0, 0.25, 0]}
          radius={0.28}
          height={1.65}
          fillLevel={0.62}
          liquidColor={tubeColor}
          isFilled={isFilled}
        />

        {/* Animated Dropper when adding universal indicator */}
        {isDroppingIndicator && (
          <group position={[0, 2.25, 0]}>
            <mesh>
              <cylinderGeometry args={[0.04, 0.02, 0.45, 10]} />
              <GlassMaterial opacity={0.5} />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshStandardMaterial color="#DC2626" />
            </mesh>
            <mesh position={[0, -0.35, 0]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshBasicMaterial color="#10B981" />
            </mesh>
          </group>
        )}

        {/* Dipped Litmus Paper Strip */}
        {litmusEval && isFilled && (
          <group position={[0.06, 1.38, 0.04]} rotation={[0, 0, -0.08]}>
            <mesh position={[0, 0.2, 0]}>
              <boxGeometry args={[0.1, 0.45, 0.015]} />
              <meshStandardMaterial color={activeLitmus === 'red' ? '#EF4444' : '#3B82F6'} />
            </mesh>
            <mesh position={[0, -0.22, 0]}>
              <boxGeometry args={[0.1, 0.45, 0.016]} />
              <meshStandardMaterial color={litmusEval.hexColor} />
            </mesh>
          </group>
        )}

        <Html position={[0.8, 1.15, 0]} center>
          <div className="px-2.5 py-1 rounded-lg bg-slate-950/90 border border-teal-400/40 text-left whitespace-nowrap">
            <span className="text-[10px] font-bold text-teal-300 block">
              {isFilled ? currentSolution.name : 'Empty Tube'}
            </span>
            <span className="text-[10px] font-mono text-slate-200 block">
              {indicatorAdded ? `pH ${currentSolution.ph.toFixed(1)} (${currentSolution.universalColorName})` : 'Add indicator to measure pH'}
            </span>
          </div>
        </Html>
      </group>

      {/* Hologram 0–14 pH Scale Bar */}
      <group position={[0, 0.14, 1.55]}>
        {PH_SCALE_COLORS.map((item, idx) => {
          const isMatch = indicatorAdded && Math.round(currentSolution.ph) === item.ph;
          return (
            <mesh key={item.ph} position={[-2.1 + idx * 0.3, isMatch ? 0.08 : 0, 0]}>
              <boxGeometry args={[0.26, isMatch ? 0.24 : 0.1, 0.24]} />
              <meshStandardMaterial
                color={item.color}
                emissive={item.color}
                emissiveIntensity={isMatch ? 1.4 : 0.25}
              />
            </mesh>
          );
        })}
        <Html position={[0, -0.18, 0.2]} center>
          <span className="text-[10px] font-mono font-bold text-slate-300 bg-slate-950/80 px-2 py-0.5 rounded">
            Universal pH Scale (0 Acidic ← 7 Neutral → 14 Alkaline)
          </span>
        </Html>
      </group>
    </LabStage>
  );
}

export default function AcidsBasesScene3DWrapper(props) {
  return (
    <LabCanvas camera={{ position: [0, 2.8, 6.2], fov: 44 }} className="w-full h-full relative">
      <AcidsBasesBench {...props} />
    </LabCanvas>
  );
}
