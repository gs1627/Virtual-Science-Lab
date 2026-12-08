import { useEffect, useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabStage from '../../../core3d/LabStage';
import CameraRig from '../../../core3d/CameraRig';
import { getMitosisStageFromTimeline } from './model';
import { useQuality } from '../../../core3d/hooks/useQuality';

const MITOSIS_PRESETS = {
  overview: { position: [0, 2.4, 5.8], target: [0, 0.85, 0] },
  equator: { position: [0, 1.3, 4.1], target: [0, 0.85, 0] },
  top: { position: [0, 5.4, 1.2], target: [0, 0.85, 0] },
};

const CHROMOSOME_ROWS = [
  { yOffset: 0.42, zOffset: 0.14, color: '#FB7185' },
  { yOffset: 0.14, zOffset: -0.18, color: '#FBBF24' },
  { yOffset: -0.14, zOffset: 0.18, color: '#2DD4BF' },
  { yOffset: -0.42, zOffset: -0.14, color: '#86EFAC' },
];

function SpindleFibers({ poleX, opacity, rowPositions }) {
  const geoRef = useRef();
  const bufferRef = useRef(new Float32Array(48));

  useEffect(() => {
    const geo = geoRef.current;
    if (!geo) return;
    if (!geo.attributes.position) {
      geo.setAttribute('position', new THREE.BufferAttribute(bufferRef.current, 3));
    }
    const arr = bufferRef.current;
    rowPositions.forEach(([cx, cy, cz], idx) => {
      const base = idx * 12;
      // Left spindle fiber (-poleX -> -cx)
      arr[base] = -poleX;
      arr[base + 1] = 0.85;
      arr[base + 2] = 0;
      arr[base + 3] = -cx;
      arr[base + 4] = 0.85 + cy;
      arr[base + 5] = cz;
      // Right spindle fiber (+poleX -> +cx)
      arr[base + 6] = poleX;
      arr[base + 7] = 0.85;
      arr[base + 8] = 0;
      arr[base + 9] = cx;
      arr[base + 10] = 0.85 + cy;
      arr[base + 11] = cz;
    });
    geo.attributes.position.needsUpdate = true;
    geo.computeBoundingSphere();
  }, [poleX, rowPositions]);

  if (opacity <= 0.02) return null;

  return (
    <lineSegments>
      <bufferGeometry ref={geoRef} />
      <lineBasicMaterial color="#94A3B8" transparent opacity={opacity} />
    </lineSegments>
  );
}

function MitosisWorld({ timeline, activePreset, presetTrigger }) {
  const { preset } = useQuality();
  const seg = preset.segments.sphere;

  const state = useMemo(() => getMitosisStageFromTimeline(timeline), [timeline]);
  const { separation, alignFactor, pinch, nucleusOpacity, spindleOpacity, stage } = state;

  const poleX = 1.45 + pinch * 0.45;
  const daughterOffset = pinch * 0.95;
  const cellScaleX = 1.15 + separation * 0.25 + pinch * 0.35;

  const rowPositions = useMemo(() => {
    return CHROMOSOME_ROWS.map((row, idx) => {
      const preAlignJitter = (1 - alignFactor) * ((idx % 2 === 0 ? 1 : -1) * 0.24);
      const x = Math.max(0.06, separation * 1.12 + preAlignJitter);
      return [x, row.yOffset, row.zOffset];
    });
  }, [alignFactor, separation]);

  return (
    <LabStage subject="biology" platformRadius={3.8} platformY={0}>
      <CameraRig presets={MITOSIS_PRESETS} activePreset={activePreset} presetTrigger={presetTrigger} />

      {/* Outer Dividing Membrane(s) */}
      {pinch < 0.35 ? (
        <mesh position={[0, 0.85, 0]} scale={[cellScaleX, 1, 1]}>
          <sphereGeometry args={[1.45, seg, seg]} />
          <meshStandardMaterial
            color="#FB7185"
            transparent
            opacity={0.22}
            roughness={0.25}
            depthWrite={false}
          />
        </mesh>
      ) : (
        <group>
          <mesh position={[-daughterOffset, 0.85, 0]} scale={[1.15 - pinch * 0.15, 0.96, 0.96]}>
            <sphereGeometry args={[1.18, seg, seg]} />
            <meshStandardMaterial color="#FB7185" transparent opacity={0.24} roughness={0.25} depthWrite={false} />
          </mesh>
          <mesh position={[daughterOffset, 0.85, 0]} scale={[1.15 - pinch * 0.15, 0.96, 0.96]}>
            <sphereGeometry args={[1.18, seg, seg]} />
            <meshStandardMaterial color="#FB7185" transparent opacity={0.24} roughness={0.25} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Dissolving parent nucleus or re-forming daughter nuclei */}
      {nucleusOpacity > 0.02 && timeline < 50 && (
        <mesh position={[0, 0.85, 0]}>
          <sphereGeometry args={[0.78, seg, seg]} />
          <meshStandardMaterial color="#C084FC" transparent opacity={nucleusOpacity} depthWrite={false} />
        </mesh>
      )}
      {nucleusOpacity > 0.02 && timeline >= 50 && (
        <group>
          <mesh position={[-1.08, 0.85, 0]}>
            <sphereGeometry args={[0.68, seg, seg]} />
            <meshStandardMaterial color="#86EFAC" transparent opacity={nucleusOpacity} depthWrite={false} />
          </mesh>
          <mesh position={[1.08, 0.85, 0]}>
            <sphereGeometry args={[0.68, seg, seg]} />
            <meshStandardMaterial color="#86EFAC" transparent opacity={nucleusOpacity} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Left & Right Centrosome Poles */}
      <mesh position={[-poleX, 0.85, 0]}>
        <sphereGeometry args={[0.1, 14, 14]} />
        <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[poleX, 0.85, 0]}>
        <sphereGeometry args={[0.1, 14, 14]} />
        <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.6} />
      </mesh>

      {/* Dynamic Spindle Fibers */}
      <SpindleFibers poleX={poleX} opacity={spindleOpacity} rowPositions={rowPositions} />

      {/* Sister Chromatids (4 pairs) */}
      {CHROMOSOME_ROWS.map((row, idx) => {
        const [xDist, yOff, zOff] = rowPositions[idx];
        return (
          <group key={idx} position={[0, 0.85 + yOff, zOff]}>
            {/* Left Chromatid */}
            <mesh position={[-xDist, 0, 0]} rotation={[0.25, 0, 0.25 + separation * 0.4]}>
              <capsuleGeometry args={[0.045, 0.2, 6, 10]} />
              <meshStandardMaterial color={row.color} emissive={row.color} emissiveIntensity={0.35} roughness={0.3} />
            </mesh>
            {/* Right Chromatid */}
            <mesh position={[xDist, 0, 0]} rotation={[-0.25, 0, -0.25 - separation * 0.4]}>
              <capsuleGeometry args={[0.045, 0.2, 6, 10]} />
              <meshStandardMaterial color={row.color} emissive={row.color} emissiveIntensity={0.35} roughness={0.3} />
            </mesh>
          </group>
        );
      })}

      {/* Floating Stage Marker */}
      <Html position={[0, 2.55, 0]} center distanceFactor={8}>
        <div
          className="px-3 py-1 rounded-full bg-slate-950/85 border text-[11px] font-bold whitespace-nowrap pointer-events-none"
          style={{ borderColor: stage.color, color: stage.color }}
        >
          {stage.name} ({Math.round(timeline)}%)
        </div>
      </Html>
    </LabStage>
  );
}

export default function Scene3D(props) {
  return (
    <LabCanvas camera={{ position: [0, 2.4, 5.8], fov: 42 }}>
      <MitosisWorld {...props} />
    </LabCanvas>
  );
}
