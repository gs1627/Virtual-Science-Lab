import { useRef } from 'react';
import { Html } from '@react-three/drei';
import LabCanvas from '../../../core3d/LabCanvas';
import LabStage from '../../../core3d/LabStage';
import CameraRig from '../../../core3d/CameraRig';
import { useQuality } from '../../../core3d/hooks/useQuality';

const CAMERA_PRESETS = {
  bench: { position: [2.8, 2.5, 4.2], target: [0, 1.35, 0] },
  stage: { position: [1.4, 1.6, 2.2], target: [0, 1.05, 0.2] },
  front: { position: [0, 2.2, 4.8], target: [0, 1.35, 0] },
};

function MicroscopeModel({
  objectivePower,
  stageX,
  stageY,
  lightIntensity,
  coarseFocus,
  activePreset,
  presetTrigger,
}) {
  const { isLowPower } = useQuality();
  const controlsRef = useRef();

  const noseRotation = objectivePower === 4 ? 0 : objectivePower === 10 ? 2.1 : 4.2;
  const stageHeightOffset = (coarseFocus - 50) * 0.003;

  return (
    <LabStage subject="biology" platformRadius={3.4} platformY={-0.05}>
      <CameraRig
        presets={CAMERA_PRESETS}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        minDistance={2.0}
        maxDistance={9}
      />

      {/* Heavy Microscope Base */}
      <mesh position={[0, 0.1, 0]} receiveShadow={!isLowPower}>
        <boxGeometry args={[1.6, 0.2, 2.1]} />
        <meshStandardMaterial color="#182235" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* C-Arm Pillar */}
      <mesh position={[0, 1.15, -0.7]}>
        <boxGeometry args={[0.26, 2.1, 0.28]} />
        <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.15, -0.22]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[0.24, 0.24, 1.1]} />
        <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* Eyepiece Tube (10x Ocular) */}
      <group position={[0, 2.55, 0.25]} rotation={[0.35, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.12, 0.14, 0.85, 16]} />
          <meshStandardMaterial color="#0F172A" metalness={0.8} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.14, 0.12, 0.12, 16]} />
          <meshStandardMaterial color="#FB7185" metalness={0.5} roughness={0.3} />
        </mesh>
      </group>

      {/* Revolving Nosepiece + 3 Objectives */}
      <group position={[0, 1.88, 0.22]} rotation={[0, noseRotation, 0]}>
        <mesh>
          <cylinderGeometry args={[0.3, 0.34, 0.12, 18]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
        </mesh>
        {[
          { angle: 0, len: 0.28, color: '#EF4444' },
          { angle: 2.1, len: 0.38, color: '#F6B73C' },
          { angle: 4.2, len: 0.5, color: '#3B82F6' },
        ].map((obj, idx) => (
          <mesh
            key={idx}
            position={[Math.sin(obj.angle) * 0.18, -obj.len / 2 - 0.06, Math.cos(obj.angle) * 0.18]}
          >
            <cylinderGeometry args={[0.06, 0.05, obj.len, 12]} />
            <meshStandardMaterial color={obj.color} metalness={0.75} roughness={0.25} />
          </mesh>
        ))}
      </group>

      {/* Mechanical Stage + Slide */}
      <group position={[0, 1.02 + stageHeightOffset, 0.18]}>
        <mesh>
          <boxGeometry args={[1.35, 0.07, 1.15]} />
          <meshStandardMaterial color="#0F172A" metalness={0.5} roughness={0.45} />
        </mesh>
        {/* Translucent Slide shifting with Stage X/Y */}
        <mesh position={[stageX * 0.015, 0.05, stageY * 0.015]}>
          <boxGeometry args={[0.75, 0.025, 0.28]} />
          <meshStandardMaterial color="#E0F2FE" transparent opacity={0.65} />
        </mesh>
      </group>

      {/* Sub-stage Illuminator */}
      <mesh position={[0, 0.28, 0.18]}>
        <cylinderGeometry args={[0.22, 0.26, 0.14, 16]} />
        <meshStandardMaterial
          color="#FFFBEB"
          emissive="#FDE68A"
          emissiveIntensity={lightIntensity * 1.8}
        />
      </mesh>
      {lightIntensity > 0.1 && !isLowPower && (
        <pointLight position={[0, 0.45, 0.18]} color="#FEF3C7" intensity={lightIntensity * 1.4} distance={2.5} />
      )}

      {/* Focus Knobs on Arm */}
      <mesh position={[0.19, 0.95, -0.7]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.13, 0.13, 0.12, 14]} />
        <meshStandardMaterial color="#FB7185" metalness={0.6} roughness={0.3} />
      </mesh>

      <Html position={[0, 3.05, 0.25]} center>
        <span className="px-2 py-0.5 rounded bg-slate-950/90 border border-rose-400/50 text-rose-300 text-[10px] font-mono font-bold whitespace-nowrap">
          Objective: {objectivePower}× • Total: {objectivePower * 10}×
        </span>
      </Html>
    </LabStage>
  );
}

export default function MicroscopeScene3DWrapper(props) {
  return (
    <LabCanvas camera={{ position: [2.8, 2.5, 4.2], fov: 44 }} className="w-full h-full relative">
      <MicroscopeModel {...props} />
    </LabCanvas>
  );
}
