import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabRoom from '../../../core3d/LabRoom';
import CameraRig from '../../../core3d/CameraRig';
import Annotation from '../../../core3d/Annotation';
import { getOrganellesForCellType } from './model';
import { useQuality } from '../../../core3d/hooks/useQuality';
import { useReducedMotion } from '../../../core3d/hooks/useReducedMotion';

const BASE_PRESETS = {
  overview: { position: [0, 3.8, 5.6], target: [0, 0.15, 0] },
  top: { position: [0, 6.8, 0.01], target: [0, 0, 0] },
  side: { position: [5.2, 2.0, 2.4], target: [0, 0.15, 0] },
  compare: { position: [0, 5.2, 8.2], target: [0, 0.1, 0] },
};

function makeRoundedRectShape(w, h, r) {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function PlantCutawayShell({ showWall, showMembrane, showCytoplasm, selected, onSelectWall }) {
  const { preset, isLowPower } = useQuality();
  const bevelSegs = isLowPower ? 1 : 3;

  const { wallGeo, membraneGeo, cytoGeo } = useMemo(() => {
    const outer = makeRoundedRectShape(4.1, 3.25, 0.48);
    const innerHole = makeRoundedRectShape(3.68, 2.84, 0.36);
    outer.holes.push(innerHole);

    const wGeo = new THREE.ExtrudeGeometry(outer, {
      depth: 0.72,
      bevelEnabled: !isLowPower,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: bevelSegs,
      curveSegments: isLowPower ? 6 : 12,
    });
    wGeo.rotateX(Math.PI / 2);

    const memOuter = makeRoundedRectShape(3.66, 2.82, 0.35);
    const memHole = makeRoundedRectShape(3.5, 2.66, 0.3);
    memOuter.holes.push(memHole);
    const mGeo = new THREE.ExtrudeGeometry(memOuter, {
      depth: 0.64,
      bevelEnabled: false,
      curveSegments: isLowPower ? 6 : 12,
    });
    mGeo.rotateX(Math.PI / 2);

    const cShape = makeRoundedRectShape(3.48, 2.64, 0.28);
    const cGeo = new THREE.ExtrudeGeometry(cShape, {
      depth: 0.34,
      bevelEnabled: false,
      curveSegments: isLowPower ? 6 : 10,
    });
    cGeo.rotateX(Math.PI / 2);

    return { wallGeo: wGeo, membraneGeo: mGeo, cytoGeo: cGeo };
  }, [bevelSegs, isLowPower]);

  useEffect(() => () => {
    wallGeo.dispose();
    membraneGeo.dispose();
    cytoGeo.dispose();
  }, [wallGeo, membraneGeo, cytoGeo]);

  return (
    <group>
      {/* Solid plant bottom base */}
      {showWall && (
        <group onClick={onSelectWall}>
          <mesh geometry={wallGeo} position={[0, 0.28, 0]} receiveShadow={preset.shadows}>
            <meshStandardMaterial
              color="#34D399"
              roughness={0.82}
              metalness={0.05}
              emissive="#10B981"
              emissiveIntensity={selected ? 0.35 : 0.08}
            />
          </mesh>
          <mesh position={[0, -0.45, 0]} receiveShadow={preset.shadows}>
            <boxGeometry args={[3.85, 0.08, 3.0]} />
            <meshStandardMaterial color="#15803D" roughness={0.88} />
          </mesh>
        </group>
      )}
      {showMembrane && (
        <mesh geometry={membraneGeo} position={[0, 0.24, 0]}>
          <meshStandardMaterial color="#FB7185" roughness={0.35} transparent opacity={0.78} />
        </mesh>
      )}
      {showCytoplasm && (
        <mesh geometry={cytoGeo} position={[0, -0.05, 0]} receiveShadow={preset.shadows}>
          <meshStandardMaterial color="#0EA5E9" transparent opacity={0.22} roughness={0.22} />
        </mesh>
      )}
    </group>
  );
}

function AnimalCutawayShell({ showMembrane, showCytoplasm }) {
  const { preset, isLowPower } = useQuality();
  const seg = preset.segments.sphere;

  const { bowlGeo, capGeo } = useMemo(() => {
    const g = new THREE.SphereGeometry(2.02, seg, Math.max(10, Math.round(seg / 2)), 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ang = Math.atan2(z, x);
      const wobble = 1 + 0.075 * Math.sin(ang * 3 + 0.4) + 0.045 * Math.cos(ang * 5);
      pos.setXYZ(i, x * wobble * 1.08, y * 0.56, z * wobble * 0.94);
    }
    g.computeVertexNormals();

    const c = new THREE.CircleGeometry(1.94, seg);
    const cPos = c.attributes.position;
    for (let i = 0; i < cPos.count; i += 1) {
      const x = cPos.getX(i);
      const y = cPos.getY(i);
      const ang = Math.atan2(y, x);
      const wobble = 1 + 0.075 * Math.sin(ang * 3 + 0.4) + 0.045 * Math.cos(ang * 5);
      cPos.setXY(i, x * wobble * 1.08, y * wobble * 0.94);
    }
    c.rotateX(-Math.PI / 2);
    c.computeVertexNormals();
    return { bowlGeo: g, capGeo: c };
  }, [seg]);

  useEffect(() => () => {
    bowlGeo.dispose();
    capGeo.dispose();
  }, [bowlGeo, capGeo]);

  return (
    <group position={[0, -0.04, 0]}>
      {showMembrane && (
        <mesh geometry={bowlGeo} receiveShadow={preset.shadows}>
          <meshStandardMaterial
            color="#FB7185"
            transparent
            opacity={isLowPower ? 0.52 : 0.4}
            roughness={0.32}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      {showCytoplasm && (
        <mesh geometry={capGeo} position={[0, -0.02, 0]} receiveShadow={preset.shadows}>
          <meshStandardMaterial color="#F43F5E" transparent opacity={0.18} roughness={0.25} />
        </mesh>
      )}
    </group>
  );
}

function RibosomeCloud({ count, explode, activeCytoplasm }) {
  const meshRef = useRef();
  const { isLowPower } = useQuality();
  const reducedMotion = useReducedMotion();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i < count; i += 1) {
      const a = i * 2.39996;
      const r = 0.55 + (((i * 37) % 100) / 100) * 1.15;
      const y = -0.2 + (((i * 19) % 100) / 100) * 0.42;
      pts.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, r, a, speed: 0.14 + (i % 5) * 0.04 });
    }
    return pts;
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    points.forEach((p, idx) => {
      dummy.position.set(p.x * (1 + explode * 0.42), p.y + explode * 0.3, p.z * (1 + explode * 0.42));
      dummy.scale.setScalar(0.032);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [points, explode, dummy]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh || !activeCytoplasm || isLowPower || reducedMotion) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < points.length; i += 1) {
      const p = points[i];
      const ang = p.a + t * p.speed * 0.3;
      const rx = Math.cos(ang) * p.r * (1 + explode * 0.42);
      const rz = Math.sin(ang) * p.r * (1 + explode * 0.42);
      dummy.position.set(rx, p.y + explode * 0.3, rz);
      dummy.scale.setScalar(0.032);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#EAF0FA" />
    </instancedMesh>
  );
}

function CytoskeletonFilaments({ visible }) {
  const { isLowPower } = useQuality();
  const geo = useMemo(() => {
    const pts = [
      -1.45, -0.25, -0.8, 1.35, 0.18, 0.7,
      -1.2, 0.12, 1.0, 1.25, -0.2, -0.9,
      -0.2, -0.28, -1.25, 0.35, 0.15, 1.15,
      -1.5, 0.02, 0.1, 1.48, -0.08, -0.1,
    ];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
    return g;
  }, []);

  useEffect(() => () => geo.dispose(), [geo]);

  if (!visible || isLowPower) return null;

  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color="#5EEAD4" transparent opacity={0.28} />
    </lineSegments>
  );
}

function ExplodeLeaderLines({ organelles, explode }) {
  const geoRef = useRef();
  const maxVerts = 12 * 6; // up to 12 organelles * 2 endpoints * 3 coords
  const bufferRef = useRef(new Float32Array(maxVerts));

  useEffect(() => {
    const geo = geoRef.current;
    if (!geo) return;
    if (!geo.attributes.position) {
      geo.setAttribute('position', new THREE.BufferAttribute(bufferRef.current, 3));
    }
    const arr = bufferRef.current;
    arr.fill(0);
    organelles.forEach((org, i) => {
      if (i >= 12) return;
      const b = i * 6;
      arr[b] = org.position[0];
      arr[b + 1] = org.position[1];
      arr[b + 2] = org.position[2];
      arr[b + 3] = org.position[0] + org.explodeOffset[0] * explode;
      arr[b + 4] = org.position[1] + org.explodeOffset[1] * explode;
      arr[b + 5] = org.position[2] + org.explodeOffset[2] * explode;
    });
    geo.attributes.position.needsUpdate = true;
    geo.setDrawRange(0, Math.min(12, organelles.length) * 2);
  }, [organelles, explode]);

  if (explode <= 0.02) return null;

  return (
    <lineSegments>
      <bufferGeometry ref={geoRef} />
      <lineBasicMaterial color="#94A3B8" transparent opacity={0.45} />
    </lineSegments>
  );
}

function FunctionAnimationEffects({ activeAnimId, proteinJourneyStep }) {
  const meshRef = useRef();
  const { isLowPower } = useQuality();
  const reducedMotion = useReducedMotion();
  const { invalidate } = useThree();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const startRef = useRef(0);

  const activeMode = proteinJourneyStep ? 'protein-journey' : activeAnimId;

  useEffect(() => {
    startRef.current = performance.now();
    if (activeMode) invalidate();
  }, [activeMode, proteinJourneyStep, invalidate]);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh || !activeMode) return;
    const t = reducedMotion ? 0.5 : ((performance.now() - startRef.current) * 0.001) % 3;

    for (let i = 0; i < 8; i += 1) {
      const p = (t / 3 + i * 0.125) % 1;
      if (activeMode === 'nucleus') {
        dummy.position.set(p * 0.9, 0.35 + Math.sin(p * Math.PI) * 0.35, -0.05 + p * 0.45);
      } else if (activeMode === 'mitochondria') {
        const ang = i * 0.785 + p * Math.PI * 2;
        dummy.position.set(1.12 + Math.cos(ang) * (0.18 + p * 0.42), 0.15 + p * 0.5, 0.62 + Math.sin(ang) * (0.18 + p * 0.42));
      } else if (activeMode === 'chloroplast') {
        dummy.position.set(-0.95 + (i % 2 === 0 ? 1 : -1) * p * 0.35, 0.1 + p * 0.75, 0.92);
      } else if (activeMode === 'er' || activeMode === 'protein-journey') {
        const x = -0.72 + p * 1.6;
        const z = 0.42 - p * 1.15;
        dummy.position.set(x, 0.28 + Math.sin(p * Math.PI) * 0.35, z);
      } else if (activeMode === 'golgi') {
        dummy.position.set(0.85 + p * 0.6, 0.15 + p * 0.4, -0.75 - p * 0.3);
      } else {
        dummy.position.set(0.35, 0.15 + Math.sin(p * Math.PI * 2) * 0.2, 0.85);
      }
      dummy.scale.setScalar(0.05);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (!reducedMotion && !isLowPower) invalidate();
  });

  if (!activeMode) return null;

  const sparkColor =
    activeMode === 'mitochondria'
      ? '#F6B73C'
      : activeMode === 'chloroplast'
        ? '#86EFAC'
        : activeMode === 'nucleus'
          ? '#FB7185'
          : '#5EEAD4';

  return (
    <instancedMesh ref={meshRef} args={[null, null, 8]} frustumCulled={false}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color={sparkColor} />
    </instancedMesh>
  );
}

function OrganelleMesh({
  org,
  explode,
  selected,
  hovered,
  showLabel,
  turgorPulse,
  onSelect,
  onHover,
}) {
  const { preset, isLowPower } = useQuality();
  const seg = preset.segments.radial;
  const pos = [
    org.position[0] + org.explodeOffset[0] * explode,
    org.position[1] + org.explodeOffset[1] * explode,
    org.position[2] + org.explodeOffset[2] * explode,
  ];

  const emissiveBoost = selected ? 0.8 : hovered ? 0.48 : 0.16;

  if (org.id === 'cell-wall') {
    return null; // Rendered by PlantCutawayShell
  }

  return (
    <group
      position={pos}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(org);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(org);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Nucleus: double envelope, pores, nucleolus, chromatin */}
      {org.id === 'nucleus' && (
        <group>
          <mesh>
            <sphereGeometry args={[0.56, seg, seg, 0, Math.PI * 1.5]} />
            <meshStandardMaterial
              color="#FB7185"
              transparent
              opacity={0.78}
              emissive="#FB7185"
              emissiveIntensity={emissiveBoost}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.49, seg, seg, 0, Math.PI * 1.5]} />
            <meshStandardMaterial color="#FDA4AF" transparent opacity={0.45} side={THREE.DoubleSide} />
          </mesh>
          {/* Nucleolus */}
          <mesh position={[0.06, 0.04, 0.06]}>
            <sphereGeometry args={[0.21, 14, 14]} />
            <meshStandardMaterial color="#FFF1F2" emissive="#FB7185" emissiveIntensity={0.65} />
          </mesh>
          {/* Chromatin rings + nuclear pores */}
          {!isLowPower &&
            [0, 1.4, 2.8].map((rot, idx) => (
              <mesh key={idx} position={[0, 0.1, 0]} rotation={[rot, rot * 0.7, 0]}>
                <torusGeometry args={[0.31, 0.022, 6, 16, Math.PI * 1.4]} />
                <meshStandardMaterial color="#F43F5E" />
              </mesh>
            ))}
        </group>
      )}

      {/* Mitochondria: cutaway capsule with internal cristae zig-zag */}
      {org.id === 'mitochondria' && (
        <group rotation={[0.15, 0.4, 0.1]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.19, 0.44, 6, 14]} />
            <meshStandardMaterial
              color="#D97706"
              transparent
              opacity={0.55}
              emissive="#F6B73C"
              emissiveIntensity={emissiveBoost}
            />
          </mesh>
          {/* Internal folded cristae plates */}
          {[-0.14, 0, 0.14].map((x, idx) => (
            <mesh key={idx} position={[x, 0.02, 0]} rotation={[0.3, 0, idx % 2 === 0 ? 0.35 : -0.35]}>
              <boxGeometry args={[0.04, 0.24, 0.24]} />
              <meshStandardMaterial color="#FDE047" emissive="#F6B73C" emissiveIntensity={0.4} />
            </mesh>
          ))}
        </group>
      )}

      {/* Chloroplast: stacked thylakoid discs (grana) inside stroma lens */}
      {org.id === 'chloroplast' && (
        <group rotation={[0.1, -0.3, 0.08]}>
          <mesh scale={[1.35, 0.65, 0.9]}>
            <sphereGeometry args={[0.32, seg, 12]} />
            <meshStandardMaterial
              color="#22C55E"
              transparent
              opacity={0.48}
              emissive="#86EFAC"
              emissiveIntensity={emissiveBoost}
            />
          </mesh>
          {[-0.14, 0, 0.14].map((gx, idx) => (
            <group key={idx} position={[gx, 0.02, 0]}>
              {[0, 0.045, 0.09].map((dy, j) => (
                <mesh key={j} position={[0, dy - 0.04, 0]}>
                  <cylinderGeometry args={[0.065, 0.065, 0.032, 10]} />
                  <meshStandardMaterial color="#86EFAC" emissive="#4ADE80" emissiveIntensity={0.35} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )}

      {/* Central Vacuole: tonoplast sac reacting to turgorPulse */}
      {org.id === 'vacuole' && (
        <mesh scale={[1.25 * turgorPulse, 0.68 * turgorPulse, 0.95 * turgorPulse]}>
          <sphereGeometry args={[0.52, seg, 14]} />
          <meshStandardMaterial
            color="#38BDF8"
            transparent
            opacity={0.55}
            emissive="#7DD3FC"
            emissiveIntensity={emissiveBoost}
            roughness={0.14}
          />
        </mesh>
      )}

      {/* Rough ER: curved cisternae sheets */}
      {org.id === 'er' && (
        <group>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, i * 0.11 - 0.11, 0]} rotation={[Math.PI / 2, 0, i * 0.25]}>
              <torusGeometry args={[0.36 - i * 0.045, 0.055, 8, 18, Math.PI * 1.35]} />
              <meshStandardMaterial
                color="#C084FC"
                emissive="#C084FC"
                emissiveIntensity={emissiveBoost}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Smooth ER: branching tubules */}
      {org.id === 'smooth-er' && (
        <group>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[i * 0.11 - 0.11, 0.02, i * 0.08 - 0.08]} rotation={[0.4 * i, 0.8 * i, 0.5]}>
              <cylinderGeometry args={[0.045, 0.045, 0.42, 8]} />
              <meshStandardMaterial color="#A855F7" emissive="#A855F7" emissiveIntensity={emissiveBoost} />
            </mesh>
          ))}
        </group>
      )}

      {/* Golgi Apparatus: curved stacked crescents + budding vesicles */}
      {org.id === 'golgi' && (
        <group>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[0, i * 0.09 - 0.12, 0]} rotation={[Math.PI / 2, 0, -0.35]}>
              <torusGeometry args={[0.28 - i * 0.03, 0.035, 6, 14, Math.PI * 1.05]} />
              <meshStandardMaterial color="#FBBF24" emissive="#FBBF24" emissiveIntensity={emissiveBoost} />
            </mesh>
          ))}
          <mesh position={[0.25, 0.08, 0.15]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color="#FDE047" emissive="#FBBF24" emissiveIntensity={0.45} />
          </mesh>
        </group>
      )}

      {/* Lysosomes (Animal) */}
      {org.id === 'lysosome' && (
        <group>
          <mesh>
            <sphereGeometry args={[0.19, 14, 14]} />
            <meshStandardMaterial color="#F97316" emissive="#F97316" emissiveIntensity={emissiveBoost} />
          </mesh>
          <mesh position={[0.24, -0.05, -0.15]}>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshStandardMaterial color="#FB923C" emissive="#F97316" emissiveIntensity={emissiveBoost} />
          </mesh>
        </group>
      )}

      {/* Centrioles (Animal orthogonal barrels) */}
      {org.id === 'centriole' && (
        <group>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.08, 0.08, 0.34, 9]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={emissiveBoost} />
          </mesh>
          <mesh position={[0.12, 0.1, 0.08]}>
            <cylinderGeometry args={[0.08, 0.08, 0.34, 9]} />
            <meshStandardMaterial color="#7DD3FC" emissive="#38BDF8" emissiveIntensity={emissiveBoost} />
          </mesh>
        </group>
      )}

      {selected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.28, 0]}>
          <ringGeometry args={[0.42, 0.52, 20]} />
          <meshBasicMaterial color={org.color} />
        </mesh>
      )}

      {showLabel && (
        <Annotation
          position={[0, 0.42, 0]}
          label={org.name}
          sublabel={selected ? org.sizeMicrons : ''}
          color={org.color}
          active={selected || hovered}
          stemHeight={0.18}
          onClick={() => onSelect(org)}
        />
      )}
    </group>
  );
}

function SingleCellAssembly({
  cellType,
  position = [0, 0, 0],
  explode = 0,
  layers,
  selectedOrg,
  hoveredOrg,
  showLabels,
  activeAnimId,
  proteinJourneyStep,
  turgorPulse,
  onSelectOrg,
  onHoverOrg,
}) {
  const { preset } = useQuality();
  const organelles = useMemo(() => getOrganellesForCellType(cellType), [cellType]);
  const ribosomeCount = Math.max(8, Math.round(40 * preset.particleScale));

  return (
    <group position={position}>
      {cellType === 'plant' ? (
        <PlantCutawayShell
          showWall={layers.wall}
          showMembrane={layers.membrane}
          showCytoplasm={layers.cytoplasm}
          selected={selectedOrg?.id === 'cell-wall'}
          onSelectWall={() => {
            const wall = organelles.find((o) => o.id === 'cell-wall');
            if (wall) onSelectOrg(wall);
          }}
        />
      ) : (
        <AnimalCutawayShell showMembrane={layers.membrane} showCytoplasm={layers.cytoplasm} />
      )}

      <RibosomeCloud
        count={ribosomeCount}
        explode={explode}
        activeCytoplasm={layers.cytoplasm}
      />

      <CytoskeletonFilaments visible={layers.cytoskeleton} />
      <ExplodeLeaderLines organelles={organelles} explode={explode} />
      <FunctionAnimationEffects activeAnimId={activeAnimId} proteinJourneyStep={proteinJourneyStep} />

      {organelles.map((org) => (
        <OrganelleMesh
          key={org.id}
          org={org}
          explode={explode}
          selected={selectedOrg?.id === org.id}
          hovered={hoveredOrg?.id === org.id}
          showLabel={showLabels || selectedOrg?.id === org.id || hoveredOrg?.id === org.id}
          turgorPulse={org.id === 'vacuole' ? turgorPulse : 1}
          onSelect={onSelectOrg}
          onHover={onHoverOrg}
        />
      ))}
    </group>
  );
}

function CellStageContent({
  cellType,
  compareMode,
  explode,
  layers,
  selectedOrg,
  hoveredOrg,
  onSelectOrg,
  onHoverOrg,
  showLabels,
  activeAnimId,
  proteinJourneyStep,
  activePreset,
  presetTrigger,
}) {
  const controlsRef = useRef();
  const organelles = useMemo(() => getOrganellesForCellType(cellType), [cellType]);

  const presetsMap = useMemo(() => {
    const map = { ...BASE_PRESETS };
    organelles.forEach((org) => {
      map[`org:${org.id}`] = org.cameraPreset;
    });
    return map;
  }, [organelles]);

  const turgorPulse = activeAnimId === 'vacuole' ? 1.18 : 1.0;

  return (
    <LabRoom subject="biology" platformRadius={compareMode ? 5.6 : 4.2} platformY={-0.65}>
      <CameraRig
        presets={presetsMap}
        activePreset={compareMode ? 'compare' : activePreset}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        minDistance={1.9}
        maxDistance={13}
      />

      {compareMode ? (
        <>
          <SingleCellAssembly
            cellType="plant"
            position={[-2.35, 0, 0]}
            explode={explode * 0.7}
            layers={layers}
            selectedOrg={selectedOrg}
            hoveredOrg={hoveredOrg}
            showLabels={false}
            activeAnimId={null}
            proteinJourneyStep={null}
            turgorPulse={1}
            onSelectOrg={onSelectOrg}
            onHoverOrg={onHoverOrg}
          />
          <Annotation position={[-2.35, 1.3, 0]} label="Plant Cell" sublabel="Wall + Chloroplasts" color="#34D399" stemHeight={0.18} essential />

          <SingleCellAssembly
            cellType="animal"
            position={[2.35, 0, 0]}
            explode={explode * 0.7}
            layers={layers}
            selectedOrg={selectedOrg}
            hoveredOrg={hoveredOrg}
            showLabels={false}
            activeAnimId={null}
            proteinJourneyStep={null}
            turgorPulse={1}
            onSelectOrg={onSelectOrg}
            onHoverOrg={onHoverOrg}
          />
          <Annotation position={[2.35, 1.3, 0]} label="Animal Cell" sublabel="Membrane + Centrioles" color="#FB7185" stemHeight={0.18} essential />
        </>
      ) : (
        <SingleCellAssembly
          cellType={cellType}
          position={[0, 0, 0]}
          explode={explode}
          layers={layers}
          selectedOrg={selectedOrg}
          hoveredOrg={hoveredOrg}
          showLabels={showLabels}
          activeAnimId={activeAnimId}
          proteinJourneyStep={proteinJourneyStep}
          turgorPulse={turgorPulse}
          onSelectOrg={onSelectOrg}
          onHoverOrg={onHoverOrg}
        />
      )}
    </LabRoom>
  );
}

export default function CellExplorerScene3DWrapper(props) {
  return (
    <LabCanvas camera={{ position: [0, 3.8, 5.6], fov: 44 }} className="w-full h-full relative">
      <CellStageContent {...props} />
    </LabCanvas>
  );
}
