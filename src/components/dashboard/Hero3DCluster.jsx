import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import LabCanvas from '../../core3d/LabCanvas';
import LabStage from '../../core3d/LabStage';
import { useQuality } from '../../core3d/hooks/useQuality';
import { useReducedMotion } from '../../core3d/hooks/useReducedMotion';

function ApparatusCluster() {
  const clusterRef = useRef();
  const pendulumRef = useRef();
  const { preset } = useQuality();
  const reducedMotion = useReducedMotion();
  const seg = preset.segments.circle;

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (clusterRef.current) {
      clusterRef.current.rotation.y = t * 0.22;
      clusterRef.current.position.y = Math.sin(t * 0.9) * 0.08;
    }
    if (pendulumRef.current) {
      pendulumRef.current.rotation.z = Math.sin(t * 2.1) * 0.34;
    }
  });

  return (
    <group ref={clusterRef} position={[0, 0.1, 0]}>
      {/* Conical Flask (Chemistry — Lagoon Teal) */}
      <group position={[-1.25, -0.1, 0.25]} rotation={[0.08, 0.2, -0.12]}>
        <mesh position={[0, -0.15, 0]}>
          <coneGeometry args={[0.52, 0.95, seg]} />
          <meshStandardMaterial
            color="#2DD4BF"
            transparent
            opacity={0.42}
            roughness={0.18}
            metalness={0.15}
          />
        </mesh>
        <mesh position={[0, -0.32, 0]}>
          <coneGeometry args={[0.44, 0.5, seg]} />
          <meshStandardMaterial color="#34D399" emissive="#2DD4BF" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.14, 0.16, 0.42, seg]} />
          <meshStandardMaterial color="#EAF0FA" transparent opacity={0.5} roughness={0.15} />
        </mesh>
      </group>

      {/* Optical Prism (Physics — Cyan / Solar Gold) */}
      <group position={[0.05, 0.55, -0.35]} rotation={[0.35, 0.5, 0.25]}>
        <mesh>
          <cylinderGeometry args={[0.52, 0.52, 0.72, 3]} />
          <meshStandardMaterial
            color="#5EEAD4"
            emissive="#5EEAD4"
            emissiveIntensity={0.28}
            transparent
            opacity={0.65}
            roughness={0.1}
            metalness={0.25}
          />
        </mesh>
      </group>

      {/* Swinging Pendulum (Physics — Solar Gold) */}
      <group position={[1.25, 0.75, 0.1]}>
        <mesh>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial color="#EAF0FA" metalness={0.6} roughness={0.25} />
        </mesh>
        <group ref={pendulumRef}>
          <mesh position={[0, -0.55, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.1, 8]} />
            <meshStandardMaterial color="#8FA0BD" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, -1.15, 0]}>
            <sphereGeometry args={[0.24, seg, seg]} />
            <meshStandardMaterial
              color="#F6B73C"
              emissive="#F6B73C"
              emissiveIntensity={0.35}
              metalness={0.75}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>

      {/* Cut-away Cell Sphere (Biology — Coral Rose & Chloroplast) */}
      <group position={[0.1, -0.6, 0.7]}>
        <mesh>
          <sphereGeometry args={[0.45, seg, seg]} />
          <meshStandardMaterial
            color="#FB7185"
            transparent
            opacity={0.42}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[0.04, 0.03, 0.04]}>
          <sphereGeometry args={[0.18, 18, 18]} />
          <meshStandardMaterial color="#FB7185" emissive="#FB7185" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[-0.22, -0.1, 0.14]} rotation={[0.4, 0.2, 0.8]}>
          <capsuleGeometry args={[0.06, 0.14, 6, 12]} />
          <meshStandardMaterial color="#86EFAC" emissive="#86EFAC" emissiveIntensity={0.35} />
        </mesh>
      </group>
    </group>
  );
}

export default function Hero3DCluster() {
  return (
    <LabCanvas
      camera={{ position: [0, 0.6, 4.6], fov: 42 }}
      enablePerfGovernor={false}
      className="w-full h-full"
    >
      <LabStage subject="physics" showPlatform={false}>
        <ApparatusCluster />
      </LabStage>
    </LabCanvas>
  );
}
