import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { useQuality } from './hooks/useQuality';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useQualityStore } from './quality/qualityStore';

const SUBJECT_ACCENTS = {
  physics: '#F6B73C',
  chemistry: '#2DD4BF',
  biology: '#FB7185',
  neutral: '#5EEAD4',
};

function DustMotes({ count = 60, color = '#EAF0FA', radius = 4.5 }) {
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const items = [];
    for (let i = 0; i < count; i += 1) {
      const angle = (i / Math.max(1, count)) * Math.PI * 2 + (i % 7) * 0.43;
      const dist = 1.2 + ((i * 37) % 100) / 100 * (radius - 1.2);
      const y = 0.35 + ((i * 53) % 100) / 100 * 2.8;
      const speed = 0.15 + ((i * 19) % 100) / 100 * 0.25;
      const size = 0.012 + ((i * 11) % 100) / 100 * 0.016;
      items.push({ angle, dist, y, speed, size, phase: i * 0.7 });
    }
    return items;
  }, [count, radius]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    particles.forEach((p, idx) => {
      dummy.position.set(Math.cos(p.angle) * p.dist, p.y, Math.sin(p.angle) * p.dist);
      dummy.scale.setScalar(p.size);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [particles, dummy]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      const a = p.angle + t * 0.03 * p.speed;
      const y = p.y + Math.sin(t * p.speed + p.phase) * 0.12;
      dummy.position.set(Math.cos(a) * p.dist, y, Math.sin(a) * p.dist);
      dummy.scale.setScalar(p.size);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (count <= 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color={color} transparent opacity={0.35} depthWrite={false} />
    </instancedMesh>
  );
}

export default function LabStage({
  subject = 'physics',
  platformRadius = 4.2,
  platformY = -0.05,
  showPlatform = true,
  children,
}) {
  const { preset, isHigh, isLowPower } = useQuality();
  const reducedMotion = useReducedMotion();
  const themePreference = useQualityStore((s) => s.themePreference);
  const resolvedSystemTheme = useQualityStore((s) => s.resolvedSystemTheme);

  const activeTheme = themePreference === 'system' ? resolvedSystemTheme : themePreference;
  const isDaylight = activeTheme === 'daylight';
  const accentColor = SUBJECT_ACCENTS[subject] || SUBJECT_ACCENTS.neutral;

  const dustCount = preset.dustMotes && !reducedMotion ? Math.round(70 * preset.particleScale) : 0;
  const circleSegs = preset.segments.circle;

  return (
    <>
      {/* Background Void */}
      <color attach="background" args={[isDaylight ? '#F4EFE6' : '#070B14']} />

      {/* Studio Procedural Environment (Zero CDN calls) */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={isDaylight ? 1.45 : 1.3}
          color={isDaylight ? '#FFFDF8' : '#CFE0FF'}
          scale={[10, 4, 1]}
          position={[0, 6, -4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={isDaylight ? 0.75 : 0.95}
          color={accentColor}
          scale={[6, 6, 1]}
          position={[5, 3.5, -4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDaylight ? 0.75 : 0.85}
          color={isDaylight ? '#E2E8F0' : '#4C6B9E'}
          scale={[8, 3, 1]}
          position={[-6, 2, 2]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Key, Fill & Rim Lights */}
      <ambientLight intensity={isDaylight ? 0.52 : 0.36} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={isDaylight ? 1.2 : 1.15}
        color={isDaylight ? '#FFFBEB' : '#F8FAFC'}
        castShadow={!isLowPower}
        shadow-mapSize-width={preset.shadowMapSize || 512}
        shadow-mapSize-height={preset.shadowMapSize || 512}
        shadow-bias={-0.0004}
      />
      <directionalLight
        position={[-5, 4, 3]}
        intensity={isDaylight ? 0.35 : 0.28}
        color={isDaylight ? '#E0F2FE' : '#93C5FD'}
      />
      <pointLight
        position={[-4, 3, -3]}
        intensity={isDaylight ? 0.35 : 0.55}
        color={accentColor}
        distance={14}
        decay={2}
      />

      {/* Matte Turntable Stage Platform */}
      {showPlatform && (
        <group position={[0, platformY, 0]}>
          <mesh receiveShadow={!isLowPower}>
            <cylinderGeometry args={[platformRadius, platformRadius * 1.03, 0.1, circleSegs]} />
            <meshStandardMaterial
              color={isDaylight ? '#E4DFD5' : '#0E1525'}
              roughness={isHigh ? 0.65 : 0.82}
              metalness={isHigh ? 0.2 : 0.08}
            />
          </mesh>

          {/* Subject Accent Rim Ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.052, 0]}>
            <ringGeometry args={[platformRadius - 0.05, platformRadius - 0.01, circleSegs]} />
            <meshBasicMaterial color={accentColor} transparent opacity={isDaylight ? 0.5 : 0.45} />
          </mesh>

          {/* Soft Contact Shadow or Low-Power Blob Shadow */}
          {!isLowPower ? (
            <ContactShadows
              position={[0, 0.055, 0]}
              opacity={isDaylight ? 0.25 : 0.42}
              scale={platformRadius * 2}
              blur={isHigh ? 2.2 : 1.6}
              far={3.5}
              resolution={isHigh ? 512 : 256}
              frames={1}
            />
          ) : (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.054, 0]}>
              <circleGeometry args={[platformRadius * 0.65, 18]} />
              <meshBasicMaterial color="#000000" transparent opacity={0.22} depthWrite={false} />
            </mesh>
          )}
        </group>
      )}

      {/* Subtle Dust Motes (High & Balanced only, disabled in Reduced Motion) */}
      {dustCount > 0 && (
        <DustMotes
          count={dustCount}
          color={isDaylight ? '#94A3B8' : accentColor}
          radius={platformRadius + 0.6}
        />
      )}

      {children}
    </>
  );
}
