import { useRef } from 'react';
import LabCanvas from '../../../core3d/LabCanvas';
import LabRoom from '../../../core3d/LabRoom';
import CameraRig from '../../../core3d/CameraRig';
import Annotation from '../../../core3d/Annotation';
import { MICROSCOPE_PARTS } from './model';
import { useQuality } from '../../../core3d/hooks/useQuality';

const CAMERA_PRESETS = {
  bench: { position: [2.9, 2.6, 4.3], target: [0, 1.35, 0] },
  stage: { position: [1.5, 1.65, 2.3], target: [0, 1.05, 0.2] },
  front: { position: [0, 2.3, 4.9], target: [0, 1.35, 0] },
};

function MicroscopeModel({
  objectivePower,
  stageX,
  stageY,
  lightIntensity,
  diaphragm,
  coarseFocus,
  labelPartsMode,
  selectedPartId,
  onSelectPart,
  activePreset,
  presetTrigger,
}) {
  const { isLowPower } = useQuality();
  const controlsRef = useRef();

  const noseRotation = objectivePower === 4 ? 0 : objectivePower === 10 ? 2.1 : 4.2;
  // Clamp visual stage lift at 40x so objective never collides with slide cover
  const safeFocus = objectivePower === 40 ? Math.min(82, coarseFocus) : coarseFocus;
  const stageHeightOffset = (safeFocus - 50) * 0.0028;

  return (
    <LabRoom subject="biology" platformRadius={3.6} platformY={-0.05}>
      <CameraRig
        presets={CAMERA_PRESETS}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        minDistance={2.0}
        maxDistance={9}
      />

      {/* Heavy Cast-Iron Microscope Base */}
      <mesh position={[0, 0.1, 0]} receiveShadow={!isLowPower}>
        <boxGeometry args={[1.65, 0.2, 2.15]} />
        <meshStandardMaterial color="#182235" metalness={0.68} roughness={0.32} />
      </mesh>

      {/* Curved C-Arm Pillar */}
      <mesh position={[0, 1.15, -0.7]}>
        <boxGeometry args={[0.26, 2.1, 0.28]} />
        <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.15, -0.22]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[0.24, 0.24, 1.12]} />
        <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* Eyepiece Tube (10x Ocular) */}
      <group position={[0, 2.55, 0.25]} rotation={[0.35, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.12, 0.14, 0.85, 16]} />
          <meshStandardMaterial color="#0F172A" metalness={0.82} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.145, 0.12, 0.12, 16]} />
          <meshStandardMaterial color="#FB7185" metalness={0.55} roughness={0.28} />
        </mesh>
      </group>

      {/* Revolving Nosepiece + 3 Objective Barrels */}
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
            <meshStandardMaterial color={obj.color} metalness={0.78} roughness={0.24} />
          </mesh>
        ))}
      </group>

      {/* Mechanical Stage + Slide */}
      <group position={[0, 1.02 + stageHeightOffset, 0.18]}>
        <mesh>
          <boxGeometry args={[1.38, 0.07, 1.15]} />
          <meshStandardMaterial color="#0F172A" metalness={0.55} roughness={0.42} />
        </mesh>
        {/* Aperture Hole + Iris Diaphragm Disk underneath */}
        <mesh position={[0, -0.14, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.05, 16]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
        </mesh>
        {/* Translucent Slide + Coverslip shifting with Stage X/Y */}
        <group position={[stageX * 0.008, 0.05, stageY * 0.008]}>
          <mesh>
            <boxGeometry args={[0.78, 0.024, 0.28]} />
            <meshStandardMaterial color="#E0F2FE" transparent opacity={0.68} />
          </mesh>
          <mesh position={[0, 0.016, 0]}>
            <boxGeometry args={[0.24, 0.006, 0.24]} />
            <meshStandardMaterial color="#BAE6FD" transparent opacity={0.55} />
          </mesh>
        </group>
      </group>

      {/* Sub-stage Illuminator Lamp */}
      <mesh position={[0, 0.28, 0.18]}>
        <cylinderGeometry args={[0.22, 0.26, 0.14, 16]} />
        <meshStandardMaterial
          color="#FFFBEB"
          emissive="#FDE68A"
          emissiveIntensity={lightIntensity * (diaphragm / 100) * 1.1}
        />
      </mesh>
      {lightIntensity > 0.1 && !isLowPower && (
        <pointLight
          position={[0, 0.45, 0.18]}
          color="#FEF3C7"
          intensity={lightIntensity * (diaphragm / 100) * 1.5}
          distance={2.6}
        />
      )}

      {/* Dual Concentric Coarse & Fine Focus Knobs */}
      <group position={[0.19, 0.95, -0.7]} rotation={[0, 0, Math.PI / 2]}>
        <mesh>
          <cylinderGeometry args={[0.14, 0.14, 0.12, 14]} />
          <meshStandardMaterial color="#FB7185" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.08, 14]} />
          <meshStandardMaterial color="#F6B73C" metalness={0.75} roughness={0.24} />
        </mesh>
      </group>

      {/* Part Callouts when Label-the-Parts mode is active */}
      {labelPartsMode ? (
        MICROSCOPE_PARTS.map((part) => (
          <Annotation
            key={part.id}
            position={part.position}
            label={part.name}
            color={selectedPartId === part.id ? '#4ADE80' : '#FB7185'}
            active={selectedPartId === part.id}
            stemHeight={0.14}
            onClick={() => onSelectPart(part)}
          />
        ))
      ) : (
        <Annotation
          position={[0, 3.05, 0.25]}
          label={`Objective: ${objectivePower}× • Total: ${objectivePower * 10}×`}
          color="#FB7185"
          stemHeight={0.12}
          essential
        />
      )}
    </LabRoom>
  );
}

export default function MicroscopeScene3DWrapper(props) {
  return (
    <LabCanvas camera={{ position: [2.9, 2.6, 4.3], fov: 44 }} className="w-full h-full relative">
      <MicroscopeModel {...props} />
    </LabCanvas>
  );
}
