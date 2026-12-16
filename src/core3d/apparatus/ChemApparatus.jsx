import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useQuality } from '../hooks/useQuality';
import { GlassMaterial, LiquidMaterial, LiquidBubbles } from '../materials/LabMaterials';

export function Beaker({
  position = [0, 0, 0],
  radius = 0.55,
  height = 1.3,
  fillLevel = 0.6,
  liquidColor = '#2DD4BF',
  bubbles = false,
  bubbleSpeed = 1,
}) {
  const { preset } = useQuality();
  const seg = preset.segments.radial;
  const liquidH = Math.max(0.02, (height - 0.08) * fillLevel);

  return (
    <group position={position}>
      {/* Glass Cylinder Wall */}
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[radius, radius * 0.96, height, seg, 1, true]} />
        <GlassMaterial opacity={0.28} />
      </mesh>
      {/* Glass Base */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[radius * 0.96, radius * 0.96, 0.04, seg]} />
        <GlassMaterial opacity={0.36} />
      </mesh>
      {/* Rim + Highlight */}
      <mesh position={[0, height, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.024, 10, seg]} />
        <GlassMaterial opacity={0.55} color="#E6F7FF" />
      </mesh>
      {/* Liquid + Meniscus Ring */}
      {fillLevel > 0.02 && (
        <group position={[0, 0.04 + liquidH / 2, 0]}>
          <mesh>
            <cylinderGeometry args={[radius * 0.9, radius * 0.88, liquidH, seg]} />
            <LiquidMaterial color={liquidColor} />
          </mesh>
          <mesh position={[0, liquidH / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius * 0.89, 0.013, 8, seg]} />
            <LiquidMaterial color={liquidColor} opacity={0.92} />
          </mesh>
          {bubbles && (
            <LiquidBubbles count={20} radius={radius * 0.78} height={liquidH} speed={bubbleSpeed} />
          )}
        </group>
      )}
    </group>
  );
}

export function ConicalFlask({
  position = [0, 0, 0],
  baseRadius = 0.65,
  height = 1.4,
  fillLevel = 0.55,
  liquidColor = '#2DD4BF',
  bubbles = false,
  bubbleSpeed = 1,
}) {
  const { preset } = useQuality();
  const seg = preset.segments.radial;
  const bodyH = height * 0.68;
  const neckH = height * 0.32;
  const liquidH = Math.max(0.05, bodyH * fillLevel);

  return (
    <group position={position}>
      {/* Conical Body */}
      <mesh position={[0, bodyH / 2, 0]}>
        <cylinderGeometry args={[baseRadius * 0.3, baseRadius, bodyH, seg]} />
        <GlassMaterial opacity={0.26} />
      </mesh>
      {/* Cylindrical Neck */}
      <mesh position={[0, bodyH + neckH / 2, 0]}>
        <cylinderGeometry args={[baseRadius * 0.3, baseRadius * 0.3, neckH, seg, 1, true]} />
        <GlassMaterial opacity={0.3} />
      </mesh>
      {/* Liquid inside cone */}
      {fillLevel > 0.02 && (
        <group position={[0, liquidH / 2 + 0.03, 0]}>
          <mesh>
            <cylinderGeometry
              args={[baseRadius * (1 - fillLevel * 0.55) * 0.9, baseRadius * 0.9, liquidH, seg]}
            />
            <LiquidMaterial color={liquidColor} />
          </mesh>
          {bubbles && (
            <LiquidBubbles count={26} radius={baseRadius * 0.62} height={liquidH} speed={bubbleSpeed} />
          )}
        </group>
      )}
    </group>
  );
}

export function TestTube({
  position = [0, 0, 0],
  radius = 0.22,
  height = 1.65,
  fillLevel = 0.65,
  liquidColor = '#34D399',
  isFilled = true,
}) {
  const { preset } = useQuality();
  const seg = preset.segments.radial;
  const bodyH = Math.max(0.4, height - radius);
  const liquidH = Math.max(0.05, (bodyH - 0.12) * fillLevel);

  return (
    <group position={position}>
      {/* Cylindrical Glass Wall */}
      <mesh position={[0, radius + bodyH / 2, 0]}>
        <cylinderGeometry args={[radius, radius, bodyH, seg, 1, true]} />
        <GlassMaterial opacity={0.3} />
      </mesh>
      {/* Seamless Hemispherical Base */}
      <mesh position={[0, radius, 0]}>
        <sphereGeometry args={[radius, seg, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <GlassMaterial opacity={0.34} />
      </mesh>
      {/* Flared Glass Rim Highlight */}
      <mesh position={[0, radius + bodyH, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 1.04, 0.02, 10, seg]} />
        <GlassMaterial opacity={0.58} color="#E6F7FF" />
      </mesh>
      {/* Liquid Column + Meniscus Ring */}
      {isFilled && fillLevel > 0.02 && (
        <group position={[0, radius, 0]}>
          <mesh position={[0, liquidH / 2, 0]}>
            <cylinderGeometry args={[radius * 0.86, radius * 0.86, liquidH, seg]} />
            <LiquidMaterial color={liquidColor} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[radius * 0.86, seg, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
            <LiquidMaterial color={liquidColor} />
          </mesh>
          <mesh position={[0, liquidH, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius * 0.85, 0.015, 8, seg]} />
            <LiquidMaterial color={liquidColor} opacity={0.94} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function Funnel({ position = [0, 0, 0], topRadius = 0.55, hasFilterPaper = true, hasResidue = false }) {
  const { preset } = useQuality();
  const seg = preset.segments.radial;
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[topRadius, 0.09, 0.7, seg, 1, true]} />
        <GlassMaterial opacity={0.32} />
      </mesh>
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.08, 0.06, 0.45, 14, 1, true]} />
        <GlassMaterial opacity={0.34} />
      </mesh>
      {hasFilterPaper && (
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[topRadius * 0.9, 0.08, 0.62, seg, 1, true]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      )}
      {hasResidue && (
        <mesh position={[0, 0.24, 0]}>
          <coneGeometry args={[topRadius * 0.42, 0.22, 14]} />
          <meshStandardMaterial color="#D97706" roughness={0.95} />
        </mesh>
      )}
    </group>
  );
}

export function HotPlate({ position = [0, 0, 0], temperature = 20 }) {
  const heatFrac = Math.max(0, Math.min(1, (temperature - 20) / 55));
  return (
    <group position={position}>
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[1.6, 0.2, 1.5]} />
        <meshStandardMaterial color="#1E293B" metalness={0.55} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.65, 0.68, 0.06, 24]} />
        <meshStandardMaterial
          color="#334155"
          emissive="#EF4444"
          emissiveIntensity={heatFrac * 0.85}
          roughness={0.4}
        />
      </mesh>
    </group>
  );
}

export function BunsenBurner({ position = [0, 0, 0], lit = true }) {
  const flameRef = useRef();
  const { isLowPower } = useQuality();

  useFrame(({ clock }) => {
    if (lit && !isLowPower && flameRef.current) {
      const s = 1 + 0.08 * Math.sin(clock.getElapsedTime() * 14);
      flameRef.current.scale.set(1, s, 1);
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.35, 0.4, 0.1, 18]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.09, 0.1, 0.55, 14]} />
        <meshStandardMaterial color="#64748B" metalness={0.8} roughness={0.25} />
      </mesh>
      {lit && (
        <group ref={flameRef} position={[0, 0.72, 0]}>
          <mesh>
            <coneGeometry args={[0.12, 0.38, 12]} />
            <meshBasicMaterial color="#38BDF8" transparent opacity={0.85} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <coneGeometry args={[0.06, 0.22, 10]} />
            <meshBasicMaterial color="#FDE047" />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function EvaporatingDish({ position = [0, 0, 0], hasLiquid = true, hasCrystals = false }) {
  const { preset } = useQuality();
  const seg = preset.segments.circle;
  return (
    <group position={position}>
      <mesh>
        <cylinderGeometry args={[0.68, 0.42, 0.24, seg]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.35} />
      </mesh>
      {hasLiquid && (
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.56, 0.56, 0.05, seg]} />
          <LiquidMaterial color="#38BDF8" opacity={0.65} />
        </mesh>
      )}
      {hasCrystals && (
        <group position={[0, 0.14, 0]}>
          {[-0.2, 0, 0.22, -0.1, 0.12].map((x, i) => (
            <mesh key={i} position={[x, 0.02, (i % 2 === 0 ? 1 : -1) * 0.12]} rotation={[0.2, i * 0.6, 0.1]}>
              <boxGeometry args={[0.11, 0.08, 0.11]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
