import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useQuality } from '../hooks/useQuality';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function GlassMaterial({ opacity = 0.28, color = '#D8F3FF' }) {
  const { preset } = useQuality();

  if (preset.glassMode === 'physical') {
    return (
      <meshPhysicalMaterial
        color={color}
        transparent
        opacity={opacity}
        roughness={0.08}
        metalness={0.04}
        transmission={0.55}
        thickness={0.18}
        ior={1.45}
        clearcoat={0.4}
        clearcoatRoughness={0.1}
      />
    );
  }

  if (preset.glassMode === 'fresnel') {
    return (
      <meshStandardMaterial
        color={color}
        transparent
        opacity={opacity}
        roughness={0.18}
        metalness={0.18}
      />
    );
  }

  return (
    <meshStandardMaterial
      color={color}
      transparent
      opacity={Math.min(0.45, opacity + 0.08)}
      roughness={0.35}
    />
  );
}

export function LiquidMaterial({ color = '#2DD4BF', opacity = 0.78 }) {
  const matRef = useRef();
  const targetColor = useMemo(() => new THREE.Color(color), [color]);
  const { preset } = useQuality();
  const { invalidate } = useThree();

  useEffect(() => {
    targetColor.set(color);
    invalidate();
  }, [color, targetColor, invalidate]);

  useFrame((_, delta) => {
    if (!matRef.current) return;
    if (preset.glassMode === 'flat') {
      matRef.current.color.copy(targetColor);
      return;
    }
    const dist =
      Math.abs(matRef.current.color.r - targetColor.r) +
      Math.abs(matRef.current.color.g - targetColor.g) +
      Math.abs(matRef.current.color.b - targetColor.b);
    if (dist > 0.01) {
      matRef.current.color.lerp(targetColor, Math.min(1, delta * 6));
      invalidate();
    }
  });

  return (
    <meshStandardMaterial
      ref={matRef}
      color={color}
      transparent
      opacity={preset.glassMode === 'flat' ? Math.min(0.9, opacity + 0.1) : opacity}
      roughness={preset.glassMode === 'flat' ? 0.45 : 0.18}
      metalness={0.02}
    />
  );
}

export function LiquidBubbles({
  count = 24,
  radius = 0.25,
  height = 0.8,
  speed = 1,
  color = '#EAF0FA',
  active = true,
}) {
  const { preset, isLowPower } = useQuality();
  const reducedMotion = useReducedMotion();
  const meshRef = useRef();
  const dummyRef = useRef(new THREE.Object3D());
  const stateRef = useRef([]);
  const { invalidate } = useThree();

  const scaledCount = active && !reducedMotion ? Math.max(4, Math.round(count * preset.particleScale)) : 0;

  useEffect(() => {
    const items = [];
    for (let i = 0; i < scaledCount; i += 1) {
      const a = (i * 2.399) % (Math.PI * 2);
      const r = Math.sqrt(((i * 37) % 100) / 100) * radius * 0.8;
      items.push({
        x: Math.cos(a) * r,
        z: Math.sin(a) * r,
        y: ((i * 53) % 100) / 100 * height,
        s: 0.015 + (((i * 19) % 100) / 100) * 0.018,
        v: 0.35 + (((i * 29) % 100) / 100) * 0.5,
      });
    }
    stateRef.current = items;
  }, [scaledCount, radius, height]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh || scaledCount <= 0) return;
    const dummy = dummyRef.current;
    const items = stateRef.current;
    const dt = Math.min(0.05, delta) * speed;

    for (let i = 0; i < items.length; i += 1) {
      const p = items[i];
      p.y += p.v * dt;
      if (p.y > height) p.y = 0;
      dummy.position.set(p.x, p.y - height / 2, p.z);
      dummy.scale.setScalar(p.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (isLowPower) invalidate();
  });

  if (scaledCount <= 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[null, null, scaledCount]} frustumCulled={false}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color={color} transparent opacity={0.7} />
    </instancedMesh>
  );
}
