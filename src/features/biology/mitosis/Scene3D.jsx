import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabRoom from '../../../core3d/LabRoom';
import CameraRig from '../../../core3d/CameraRig';
import Annotation from '../../../core3d/Annotation';
import { getMitosisStageFromTimeline } from './model';
import { useQuality } from '../../../core3d/hooks/useQuality';

const CHROMOSOME_ROWS = [
  { yOffset: 0.44, zOffset: 0.14, color: '#FB7185' },
  { yOffset: 0.15, zOffset: -0.18, color: '#FBBF24' },
  { yOffset: -0.15, zOffset: 0.18, color: '#2DD4BF' },
  { yOffset: -0.44, zOffset: -0.14, color: '#86EFAC' },
];

function ChromatidTube({ color, condensation, isLowPower, scale = 1 }) {
  // Coiled helix TubeGeometry in High/Balanced; simple capsule in Low-Power
  const coilGeo = useMemo(() => {
    if (isLowPower) return null;
    const pts = [];
    const turns = 4.5;
    const steps = 28;
    const len = 0.34;
    for (let i = 0; i <= steps; i += 1) {
      const f = i / steps;
      const a = f * Math.PI * 2 * turns;
      const r = 0.025 + (1 - condensation) * 0.035;
      pts.push(new THREE.Vector3(Math.cos(a) * r, (f - 0.5) * len, Math.sin(a) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 24, 0.022 + condensation * 0.012, 6, false);
  }, [condensation, isLowPower]);

  useEffect(() => () => {
    coilGeo?.dispose();
  }, [coilGeo]);

  if (isLowPower || !coilGeo) {
    return (
      <mesh scale={[scale, scale, scale]}>
        <capsuleGeometry args={[0.042, 0.22, 4, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.32} roughness={0.35} />
      </mesh>
    );
  }

  return (
    <mesh geometry={coilGeo} scale={[scale, scale, scale]}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.38} roughness={0.28} />
    </mesh>
  );
}

function SpindleFibers({ leftPole, rightPole, opacity, rowPositions, isLowPower }) {
  const geoRef = useRef();
  const bufferRef = useRef(new Float32Array(48));

  useEffect(() => {
    const geo = geoRef.current;
    if (!geo) return;
    if (!geo.attributes.position) {
      geo.setAttribute('position', new THREE.BufferAttribute(bufferRef.current, 3));
    }
    const arr = bufferRef.current;
    const rowsToDraw = isLowPower ? rowPositions.slice(0, 2) : rowPositions;
    rowsToDraw.forEach(([cx, cy, cz], idx) => {
      const base = idx * 12;
      arr[base] = leftPole[0];
      arr[base + 1] = leftPole[1];
      arr[base + 2] = leftPole[2];
      arr[base + 3] = -cx;
      arr[base + 4] = 0.9 + cy;
      arr[base + 5] = cz;

      arr[base + 6] = rightPole[0];
      arr[base + 7] = rightPole[1];
      arr[base + 8] = rightPole[2];
      arr[base + 9] = cx;
      arr[base + 10] = 0.9 + cy;
      arr[base + 11] = cz;
    });
    geo.attributes.position.needsUpdate = true;
    geo.setDrawRange(0, rowsToDraw.length * 4);
    geo.computeBoundingSphere();
  }, [leftPole, rightPole, rowPositions, isLowPower]);

  if (opacity <= 0.02) return null;

  return (
    <lineSegments>
      <bufferGeometry ref={geoRef} />
      <lineBasicMaterial color="#94A3B8" transparent opacity={opacity} />
    </lineSegments>
  );
}

function Centrosome({ position, color = '#FBBF24' }) {
  return (
    <group position={position}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, 0.16, 8]} />
        <meshStandardMaterial color={color} emissive="#F59E0B" emissiveIntensity={0.55} />
      </mesh>
      <mesh position={[0.04, 0.04, 0.03]}>
        <cylinderGeometry args={[0.045, 0.045, 0.16, 8]} />
        <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.55} />
      </mesh>
    </group>
  );
}

function MitosisWorld({ timeline, cellKind, activePreset, presetTrigger }) {
  const { preset, isLowPower } = useQuality();
  const seg = preset.segments.sphere;

  const state = useMemo(() => getMitosisStageFromTimeline(timeline), [timeline]);
  const {
    stage,
    dna,
    condensation,
    poleProgress,
    alignFactor,
    separation,
    parentNucleusOpacity,
    daughterNucleusOpacity,
    spindleOpacity,
    divisionProgress,
  } = state;

  // Centrosomes migrate from near top [+/-0.18, 1.55] out to [+/- poleX, 0.9]
  const poleX = 0.18 + poleProgress * (1.42 + divisionProgress * 0.42);
  const poleY = 1.55 - poleProgress * 0.65;
  const leftPole = useMemo(() => [-poleX, poleY, 0], [poleX, poleY]);
  const rightPole = useMemo(() => [poleX, poleY, 0], [poleX, poleY]);

  const rowPositions = useMemo(() => {
    return CHROMOSOME_ROWS.map((row, idx) => {
      const preAlignJitter = (1 - alignFactor) * ((idx % 2 === 0 ? 1 : -1) * 0.25);
      const x = Math.max(0.05, separation * 1.12 + preAlignJitter);
      return [x, row.yOffset * (1 - divisionProgress * 0.15), row.zOffset];
    });
  }, [alignFactor, separation, divisionProgress]);

  const presetsMap = useMemo(() => {
    const trackedX = rowPositions[0]?.[0] || 0.1;
    return {
      side: { position: [0, 2.3, 5.8], target: [0, 0.9, 0] },
      pole: { position: [5.4, 1.35, 0.1], target: [0, 0.9, 0] },
      cross: { position: [0, 1.25, 3.6], target: [0, 0.9, 0] },
      follow: { position: [trackedX, 1.65, 2.3], target: [trackedX, 1.32, 0.1] },
    };
  }, [rowPositions]);

  const isReplicated = dna.chromosomes === 4 && dna.chromatids === 8;
  const daughterOffset = divisionProgress * 0.95;
  const cellScaleX = 1.15 + separation * 0.28 + divisionProgress * 0.35;

  return (
    <LabRoom subject="biology" platformRadius={4.1} platformY={0}>
      <CameraRig
        presets={presetsMap}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        minDistance={1.6}
        maxDistance={11}
      />

      {/* Outer Cell Membrane / Plant Cell Wall */}
      {cellKind === 'plant' ? (
        <group position={[0, 0.9, 0]}>
          <mesh>
            <boxGeometry args={[3.9, 2.2, 2.5]} />
            <meshStandardMaterial color="#34D399" transparent opacity={0.18} roughness={0.5} depthWrite={false} />
          </mesh>
          {/* Expanding Plant Cell Plate down center equator */}
          {divisionProgress > 0.05 && (
            <mesh scale={[1, divisionProgress, divisionProgress]}>
              <boxGeometry args={[0.07, 2.1, 2.35]} />
              <meshStandardMaterial color="#86EFAC" emissive="#22C55E" emissiveIntensity={0.45} transparent opacity={0.75} />
            </mesh>
          )}
        </group>
      ) : divisionProgress < 0.32 ? (
        <group>
          <mesh position={[0, 0.9, 0]} scale={[cellScaleX, 1, 1]}>
            <sphereGeometry args={[1.48, seg, seg]} />
            <meshStandardMaterial color="#FB7185" transparent opacity={0.2} roughness={0.28} depthWrite={false} />
          </mesh>
          {/* Contractile Cleavage Furrow Ring pinching center */}
          {divisionProgress > 0.04 && (
            <mesh position={[0, 0.9, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1 - divisionProgress * 0.4, 1 - divisionProgress * 0.4, 1]}>
              <torusGeometry args={[1.45, 0.045, 8, seg]} />
              <meshStandardMaterial color="#F43F5E" emissive="#FB7185" emissiveIntensity={0.4} />
            </mesh>
          )}
        </group>
      ) : (
        <group>
          <mesh position={[-daughterOffset, 0.9, 0]} scale={[1.18 - divisionProgress * 0.18, 0.95, 0.95]}>
            <sphereGeometry args={[1.22, seg, seg]} />
            <meshStandardMaterial color="#FB7185" transparent opacity={0.22} roughness={0.28} depthWrite={false} />
          </mesh>
          <mesh position={[daughterOffset, 0.9, 0]} scale={[1.18 - divisionProgress * 0.18, 0.95, 0.95]}>
            <sphereGeometry args={[1.22, seg, seg]} />
            <meshStandardMaterial color="#FB7185" transparent opacity={0.22} roughness={0.28} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Parent Nuclear Envelope (intact in Interphase/Prophase, dissolving fragment rings in Prometaphase) */}
      {parentNucleusOpacity > 0.02 && (
        <mesh position={[0, 0.9, 0]}>
          <sphereGeometry args={[0.84, seg, seg]} />
          <meshStandardMaterial
            color="#C084FC"
            transparent
            opacity={parentNucleusOpacity}
            wireframe={timeline >= 39}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Re-forming Twin Daughter Nuclei in Telophase / Cytokinesis */}
      {daughterNucleusOpacity > 0.02 && (
        <group>
          <mesh position={[-1.12, 0.9, 0]}>
            <sphereGeometry args={[0.7, seg, seg]} />
            <meshStandardMaterial color="#38BDF8" transparent opacity={daughterNucleusOpacity} depthWrite={false} />
          </mesh>
          <mesh position={[1.12, 0.9, 0]}>
            <sphereGeometry args={[0.7, seg, seg]} />
            <meshStandardMaterial color="#38BDF8" transparent opacity={daughterNucleusOpacity} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Centrosomes with Centrioles */}
      <Centrosome position={leftPole} />
      <Centrosome position={rightPole} />

      {/* Dynamic Spindle Microtubule Fibers */}
      <SpindleFibers
        leftPole={leftPole}
        rightPole={rightPole}
        opacity={spindleOpacity}
        rowPositions={rowPositions}
        isLowPower={isLowPower}
      />

      {/* Chromosomes (coiled sister chromatid X-shapes + centromeres + kinetochores) */}
      {CHROMOSOME_ROWS.map((row, idx) => {
        const [xDist, yOff, zOff] = rowPositions[idx];
        const showPair = isReplicated || separation > 0;
        const tilt = separation > 0 ? 0.45 : 0.24;

        return (
          <group key={idx} position={[0, 0.9 + yOff, zOff]}>
            {showPair ? (
              <>
                <group position={[-xDist, 0, 0]} rotation={[0.18, 0, tilt]}>
                  <ChromatidTube color={row.color} condensation={condensation} isLowPower={isLowPower} />
                  {/* Kinetochore disc */}
                  <mesh position={[-0.04, 0, 0]}>
                    <sphereGeometry args={[0.045, 8, 8]} />
                    <meshBasicMaterial color="#FFFFFF" />
                  </mesh>
                </group>
                <group position={[xDist, 0, 0]} rotation={[-0.18, 0, -tilt]}>
                  <ChromatidTube color={row.color} condensation={condensation} isLowPower={isLowPower} />
                  <mesh position={[0.04, 0, 0]}>
                    <sphereGeometry args={[0.045, 8, 8]} />
                    <meshBasicMaterial color="#FFFFFF" />
                  </mesh>
                </group>
                {/* Centromere link before Anaphase separation */}
                {separation === 0 && (
                  <mesh>
                    <sphereGeometry args={[0.055, 10, 10]} />
                    <meshBasicMaterial color="#F8FAFC" />
                  </mesh>
                )}
              </>
            ) : (
              /* Single un-replicated G1 chromatid */
              <group position={[0, 0, 0]} rotation={[0.2, 0.3, 0.25]}>
                <ChromatidTube color={row.color} condensation={0.18} isLowPower={isLowPower} scale={0.95} />
              </group>
            )}
          </group>
        );
      })}

      <Annotation
        position={[0, 2.38, 0]}
        label={`${stage.name} (${Math.round(timeline)}%)`}
        sublabel={`${dna.dnaC.toFixed(1)}C`}
        color={stage.color}
        stemHeight={0.15}
        essential
      />
    </LabRoom>
  );
}

export default function Scene3D(props) {
  return (
    <LabCanvas camera={{ position: [0, 2.3, 5.8], fov: 42 }}>
      <MitosisWorld {...props} />
    </LabCanvas>
  );
}
