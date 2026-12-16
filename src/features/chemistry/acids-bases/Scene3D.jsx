import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabStage from '../../../core3d/LabStage';
import CameraRig from '../../../core3d/CameraRig';
import Annotation from '../../../core3d/Annotation';
import { TestTube } from '../../../core3d/apparatus/ChemApparatus';
import { GlassMaterial, LiquidMaterial } from '../../../core3d/materials/LabMaterials';
import { SOLUTIONS_DATA, PH_SCALE_COLORS } from '../../../components/experiments/chemistry/acidsBasesData';
import { evaluateLitmusTest } from './model';
import { useQuality } from '../../../core3d/hooks/useQuality';

const CAMERA_PRESETS = {
  bench: { position: [0, 2.75, 6.3], target: [0, 0.9, 0] },
  tube: { position: [0.45, 1.45, 3.25], target: [0.15, 0.95, 0.15] },
  shelf: { position: [0, 2.35, 5.0], target: [0, 1.15, -1.3] },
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
      {/* Bottle Body */}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.16, 0.17, 0.44, 14]} />
        <GlassMaterial opacity={0.32} />
      </mesh>
      {/* Bottle Shoulder & Rim */}
      <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.155, 0.012, 8, 14]} />
        <GlassMaterial opacity={0.5} color="#E6F7FF" />
      </mesh>
      {/* Liquid + Meniscus */}
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.135, 0.145, 0.26, 12]} />
        <LiquidMaterial color={sol.bottleColor} opacity={0.85} />
      </mesh>
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.132, 0.01, 6, 12]} />
        <LiquidMaterial color={sol.bottleColor} opacity={0.95} />
      </mesh>
      {/* Cap */}
      <mesh position={[0, 0.53, 0]}>
        <cylinderGeometry args={[0.068, 0.078, 0.12, 12]} />
        <meshStandardMaterial color={isActive ? '#2DD4BF' : '#334155'} roughness={0.35} metalness={0.2} />
      </mesh>
      <Html position={[0, -0.1, 0.24]} center zIndexRange={[10, 0]}>
        <button
          type="button"
          onClick={() => onSelect(sol)}
          className="px-1.5 py-[2px] rounded-full text-[9px] font-semibold whitespace-nowrap cursor-pointer border transition-colors"
          style={{
            backgroundColor: isActive ? '#2DD4BF' : 'rgba(8, 12, 24, 0.74)',
            borderColor: isActive ? '#2DD4BF' : 'rgba(255, 255, 255, 0.16)',
            color: isActive ? '#070B14' : '#EAF0FA',
            backdropFilter: 'blur(6px)',
          }}
        >
          {sol.name.split(' ')[0]}
        </button>
      </Html>
    </group>
  );
}

function LitmusStrip({ activeLitmus, targetHexColor, isFilled }) {
  const groupRef = useRef();
  const dippedMatRef = useRef();
  const { invalidate } = useThree();

  const dryHex = activeLitmus === 'red' ? '#EF4444' : '#3B82F6';
  const dryColor = useMemo(() => new THREE.Color(dryHex), [dryHex]);
  const targetColor = useMemo(() => new THREE.Color(targetHexColor), [targetHexColor]);

  // Reset strip position high above tube when switching litmus type
  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.y = 1.98;
    }
    if (dippedMatRef.current) {
      dippedMatRef.current.color.copy(dryColor);
    }
    invalidate();
  }, [activeLitmus, dryColor, invalidate]);

  useFrame((_, delta) => {
    const grp = groupRef.current;
    const mat = dippedMatRef.current;
    if (!grp || !mat) return;

    const targetY = isFilled ? 1.24 : 1.92;
    const dy = Math.abs(grp.position.y - targetY);
    if (dy > 0.002) {
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, targetY, Math.min(1, delta * 5.5));
      invalidate();
    }

    const dc =
      Math.abs(mat.color.r - targetColor.r) +
      Math.abs(mat.color.g - targetColor.g) +
      Math.abs(mat.color.b - targetColor.b);
    if (dc > 0.008) {
      mat.color.lerp(targetColor, Math.min(1, delta * 3.8));
      invalidate();
    }
  });

  return (
    <group ref={groupRef} position={[0.05, 1.98, 0.03]} rotation={[0, 0, -0.07]}>
      {/* Dry upper half */}
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.085, 0.44, 0.014]} />
        <meshStandardMaterial color={dryHex} roughness={0.78} />
      </mesh>
      {/* Dipped lower half (lerps smoothly to scientific litmus color) */}
      <mesh position={[0, -0.22, 0]}>
        <boxGeometry args={[0.085, 0.44, 0.015]} />
        <meshStandardMaterial ref={dippedMatRef} color={dryHex} roughness={0.62} />
      </mesh>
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
  const phScale1to14 = useMemo(() => PH_SCALE_COLORS.filter((item) => item.ph >= 1), []);

  return (
    <LabStage subject="chemistry" platformRadius={4.4} platformY={-0.05}>
      <CameraRig
        presets={CAMERA_PRESETS}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        minDistance={2.5}
        maxDistance={11}
      />

      {/* Reagent Shelf (Back) — generous 0.78 spacing */}
      <group position={[0, 0.9, -1.65]}>
        <mesh>
          <boxGeometry args={[5.8, 0.08, 0.74]} />
          <meshStandardMaterial color="#182235" roughness={0.6} />
        </mesh>
        {SOLUTIONS_DATA.map((sol, idx) => (
          <BottleItem
            key={sol.id}
            sol={sol}
            position={[-2.34 + idx * 0.78, 0.04, 0]}
            isActive={currentSolution.id === sol.id}
            onSelect={onSelectSolution}
          />
        ))}
      </group>

      {/* Central Test Tube Stand & Tube */}
      <group position={[-0.25, 0, 0.25]}>
        <mesh position={[0, 0.05, 0]} receiveShadow={!isLowPower}>
          <boxGeometry args={[1.35, 0.1, 0.9]} />
          <meshStandardMaterial color="#1E293B" roughness={0.65} />
        </mesh>
        <mesh position={[-0.45, 0.82, -0.14]}>
          <cylinderGeometry args={[0.038, 0.038, 1.54, 12]} />
          <meshStandardMaterial color="#64748B" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[-0.23, 1.32, -0.07]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, 0.44, 10]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* Neck Clamp Ring */}
        <mesh position={[0, 1.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.265, 0.02, 10, 20]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.82} roughness={0.24} />
        </mesh>

        <TestTube
          position={[0, 0.22, 0]}
          radius={0.24}
          height={1.68}
          fillLevel={0.62}
          liquidColor={tubeColor}
          isFilled={isFilled}
        />

        {/* Animated Dropper when adding universal indicator */}
        {isDroppingIndicator && (
          <group position={[0, 2.22, 0]}>
            <mesh>
              <cylinderGeometry args={[0.038, 0.018, 0.44, 10]} />
              <GlassMaterial opacity={0.5} />
            </mesh>
            <mesh position={[0, 0.26, 0]}>
              <sphereGeometry args={[0.085, 10, 10]} />
              <meshStandardMaterial color="#DC2626" roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.34, 0]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshBasicMaterial color="#10B981" />
            </mesh>
          </group>
        )}

        {/* Smoothly Animated Dipped Litmus Paper Strip */}
        {litmusEval && isFilled && (
          <LitmusStrip
            activeLitmus={activeLitmus}
            targetHexColor={litmusEval.hexColor}
            isFilled={isFilled}
          />
        )}

        <Annotation
          position={[0, 1.92, 0]}
          label={isFilled ? currentSolution.name : 'Empty Tube'}
          sublabel={indicatorAdded ? `pH ${currentSolution.ph.toFixed(1)}` : 'Test Tube'}
          color="#2DD4BF"
          stemHeight={0.14}
          essential
        />
      </group>

      {/* Subtle pH 1–14 Color Reference Strip right beside the stand */}
      <group position={[1.55, 0.14, 0.45]} rotation={[0, -0.22, 0]}>
        <mesh position={[0, 0, 0]} receiveShadow={!isLowPower}>
          <boxGeometry args={[2.35, 0.08, 0.62]} />
          <meshStandardMaterial color="#1E293B" roughness={0.6} metalness={0.15} />
        </mesh>
        {phScale1to14.map((item, idx) => {
          const isMatch = indicatorAdded && Math.round(currentSolution.ph) === item.ph;
          return (
            <mesh
              key={item.ph}
              position={[-0.98 + idx * 0.15, isMatch ? 0.08 : 0.055, 0]}
            >
              <boxGeometry args={[0.13, isMatch ? 0.09 : 0.035, 0.34]} />
              <meshStandardMaterial
                color={item.color}
                emissive={item.color}
                emissiveIntensity={isMatch ? 0.42 : 0.06}
                roughness={0.4}
              />
            </mesh>
          );
        })}
        <Html position={[0, 0.16, 0.24]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <div className="px-2 py-[2px] rounded-full bg-slate-950/75 border border-white/15 text-[9px] font-mono text-slate-200 whitespace-nowrap pointer-events-none select-none">
            pH 1 (Acid) — 7 (Neutral) — 14 (Alkali)
          </div>
        </Html>
      </group>
    </LabStage>
  );
}

export default function AcidsBasesScene3DWrapper(props) {
  return (
    <LabCanvas camera={{ position: [0, 2.75, 6.3], fov: 44 }} className="w-full h-full relative">
      <AcidsBasesBench {...props} />
    </LabCanvas>
  );
}
