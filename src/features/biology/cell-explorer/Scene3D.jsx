import { useEffect, useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabStage from '../../../core3d/LabStage';
import CameraRig from '../../../core3d/CameraRig';
import { getOrganellesForCellType } from './model';
import { useQuality } from '../../../core3d/hooks/useQuality';

const BASE_PRESETS = {
  overview: { position: [0, 3.6, 5.8], target: [0, 0.2, 0] },
  top: { position: [0, 6.8, 0.01], target: [0, 0, 0] },
  side: { position: [5.4, 1.8, 2.2], target: [0, 0.2, 0] },
};

function RibosomeCloud({ count, explode }) {
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i < count; i += 1) {
      const a = i * 2.39996;
      const r = 0.65 + ((i * 37) % 100) / 100 * 1.1;
      const y = -0.3 + (((i * 19) % 100) / 100) * 0.7;
      pts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
    }
    return pts;
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    points.forEach((p, idx) => {
      dummy.position.set(p[0] * (1 + explode * 0.45), p[1] + explode * 0.3, p[2] * (1 + explode * 0.45));
      dummy.scale.setScalar(0.036);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [points, explode, dummy]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[null, null, count]}
      frustumCulled={false}
    >
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#EAF0FA" />
    </instancedMesh>
  );
}

function OrganelleMesh({ org, explode, selected, onSelect, showLabel }) {
  const { preset } = useQuality();
  const seg = preset.segments.radial;
  const pos = [
    org.position[0] + org.explodeOffset[0] * explode,
    org.position[1] + org.explodeOffset[1] * explode,
    org.position[2] + org.explodeOffset[2] * explode,
  ];

  const handleClick = (e) => {
    e.stopPropagation();
    onSelect(org);
  };

  if (org.id === 'cell-wall') {
    return (
      <group position={pos} onClick={handleClick}>
        <mesh>
          <boxGeometry args={[4.1, 0.55, 3.4]} />
          <meshStandardMaterial
            color="#34D399"
            transparent
            opacity={0.28}
            emissive={selected ? '#34D399' : '#000000'}
            emissiveIntensity={selected ? 0.45 : 0}
          />
        </mesh>
      </group>
    );
  }

  return (
    <group position={pos} onClick={handleClick}>
      {org.id === 'nucleus' && (
        <>
          <mesh>
            <sphereGeometry args={[0.58, seg, seg]} />
            <meshStandardMaterial
              color="#FB7185"
              transparent
              opacity={0.78}
              emissive="#FB7185"
              emissiveIntensity={selected ? 0.75 : 0.22}
            />
          </mesh>
          <mesh position={[0.08, 0.08, 0.08]}>
            <sphereGeometry args={[0.24, 16, 16]} />
            <meshStandardMaterial color="#FFE4E6" emissive="#FB7185" emissiveIntensity={0.6} />
          </mesh>
        </>
      )}

      {org.id === 'mitochondria' && (
        <mesh rotation={[0.3, 0.4, 0.9]}>
          <capsuleGeometry args={[0.19, 0.42, 8, 16]} />
          <meshStandardMaterial
            color="#F6B73C"
            emissive="#F6B73C"
            emissiveIntensity={selected ? 0.8 : 0.25}
          />
        </mesh>
      )}

      {org.id === 'chloroplast' && (
        <mesh rotation={[0.2, -0.3, 0.8]}>
          <capsuleGeometry args={[0.2, 0.44, 8, 16]} />
          <meshStandardMaterial
            color="#86EFAC"
            emissive="#86EFAC"
            emissiveIntensity={selected ? 0.8 : 0.25}
          />
        </mesh>
      )}

      {org.id === 'vacuole' && (
        <mesh scale={[1.2, 0.75, 1.0]}>
          <sphereGeometry args={[0.48, seg, 16]} />
          <meshStandardMaterial
            color="#7DD3FC"
            transparent
            opacity={0.55}
            emissive="#7DD3FC"
            emissiveIntensity={selected ? 0.65 : 0.15}
          />
        </mesh>
      )}

      {org.id === 'er' && (
        <group>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, i * 0.14 - 0.14, 0]} rotation={[Math.PI / 2, 0, i * 0.3]}>
              <torusGeometry args={[0.38 - i * 0.05, 0.055, 8, 20, Math.PI * 1.3]} />
              <meshStandardMaterial
                color="#C084FC"
                emissive="#C084FC"
                emissiveIntensity={selected ? 0.8 : 0.2}
              />
            </mesh>
          ))}
        </group>
      )}

      {org.id === 'golgi' && (
        <group>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, i * 0.12 - 0.12, 0]}>
              <boxGeometry args={[0.55 - i * 0.08, 0.06, 0.28]} />
              <meshStandardMaterial
                color="#FBBF24"
                emissive="#FBBF24"
                emissiveIntensity={selected ? 0.8 : 0.2}
              />
            </mesh>
          ))}
        </group>
      )}

      {selected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.38, 0]}>
          <ringGeometry args={[0.45, 0.56, 24]} />
          <meshBasicMaterial color={org.color} />
        </mesh>
      )}

      {showLabel && (
        <Html position={[0, 0.62, 0]} center>
          <button
            type="button"
            onClick={() => onSelect(org)}
            className="px-2 py-0.5 rounded border text-[10px] font-bold whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: selected ? org.color : 'rgba(7,11,20,0.88)',
              borderColor: org.color,
              color: selected ? '#070B14' : '#EAF0FA',
            }}
          >
            {org.name}
          </button>
        </Html>
      )}
    </group>
  );
}

function CellStageContent({
  cellType,
  explode,
  selectedOrg,
  onSelectOrg,
  showLabels,
  activePreset,
  presetTrigger,
}) {
  const { preset } = useQuality();
  const controlsRef = useRef();

  const organelles = useMemo(() => getOrganellesForCellType(cellType), [cellType]);
  const presetsMap = useMemo(() => {
    const map = { ...BASE_PRESETS };
    organelles.forEach((org) => {
      map[`org:${org.id}`] = org.cameraPreset;
    });
    return map;
  }, [organelles]);

  const ribosomeCount = Math.max(8, Math.round(36 * preset.particleScale));

  return (
    <LabStage subject="biology" platformRadius={4.2} platformY={-0.65}>
      <CameraRig
        presets={presetsMap}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        minDistance={2.0}
        maxDistance={11}
      />

      {/* Cut-away Plasma Membrane Bowl */}
      {cellType === 'plant' ? (
        <mesh position={[0, -0.3, 0]}>
          <boxGeometry args={[3.75, 0.7, 3.05]} />
          <meshStandardMaterial color="#FB7185" transparent opacity={0.22} roughness={0.35} />
        </mesh>
      ) : (
        <mesh position={[0, -0.25, 0]} scale={[1.15, 0.55, 0.95]}>
          <sphereGeometry args={[1.95, preset.segments.radial, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          <meshStandardMaterial color="#FB7185" transparent opacity={0.25} roughness={0.35} />
        </mesh>
      )}

      <RibosomeCloud count={ribosomeCount} explode={explode} />

      {organelles.map((org) => (
        <OrganelleMesh
          key={org.id}
          org={org}
          explode={explode}
          selected={selectedOrg?.id === org.id}
          onSelect={onSelectOrg}
          showLabel={showLabels || selectedOrg?.id === org.id}
        />
      ))}
    </LabStage>
  );
}

export default function CellExplorerScene3DWrapper(props) {
  return (
    <LabCanvas camera={{ position: [0, 3.6, 5.8], fov: 44 }} className="w-full h-full relative">
      <CellStageContent {...props} />
    </LabCanvas>
  );
}
