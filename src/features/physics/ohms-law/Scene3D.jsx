import { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import LabCanvas from '../../../core3d/LabCanvas';
import LabRoom from '../../../core3d/LabRoom';
import Annotation from '../../../core3d/Annotation';
import CameraRig from '../../../core3d/CameraRig';
import { useQuality } from '../../../core3d/hooks/useQuality';
import { useReducedMotion } from '../../../core3d/hooks/useReducedMotion';
import { ohmsConfig } from '../../../learning/configs/ohmsConfig';

const MAX_BEADS = 48;

function ChargeBeads({ curve, beadSpeed, activeFraction, isEnergized, slowMo, particleScale, isLowPower }) {
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const posVec = useMemo(() => new THREE.Vector3(), []);
  const offsetRef = useRef(0);
  const frameAccumRef = useRef(0);
  const { invalidate } = useThree();

  const totalBeads = Math.max(8, Math.round(MAX_BEADS * particleScale));
  const activeCount = Math.max(3, Math.round(totalBeads * activeFraction));

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < totalBeads; i += 1) {
      const visible = i < activeCount;
      const u = i / totalBeads;
      curve.getPointAt(u, posVec);
      dummy.position.copy(posVec);
      dummy.scale.setScalar(visible ? 0.055 : 0.0001);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [curve, totalBeads, activeCount, dummy, posVec]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh || !isEnergized || beadSpeed <= 0) return;

    if (isLowPower) {
      frameAccumRef.current += delta;
      if (frameAccumRef.current < 1 / 30) {
        invalidate();
        return;
      }
      delta = frameAccumRef.current;
      frameAccumRef.current = 0;
    }

    const speedFactor = (slowMo ? 0.35 : 1) * 0.12 * beadSpeed;
    offsetRef.current = (offsetRef.current + delta * speedFactor) % 1;

    for (let i = 0; i < totalBeads; i += 1) {
      const visible = i < activeCount;
      const u = (i / totalBeads + offsetRef.current) % 1;
      curve.getPointAt(u, posVec);
      dummy.position.copy(posVec);
      dummy.scale.setScalar(visible ? 0.055 : 0.0001);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (isLowPower) invalidate();
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, totalBeads]} frustumCulled={false}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color={isEnergized ? '#5EEAD4' : '#64748B'} />
    </instancedMesh>
  );
}

function DialMeter({ position, label, valueText, fraction, accent, explainMode }) {
  const needleRef = useRef();
  const currentAngleRef = useRef(0.8);
  const { invalidate } = useThree();

  const targetAngle = 0.85 - Math.max(0, Math.min(1, fraction)) * 1.7;

  useFrame((_, delta) => {
    if (!needleRef.current) return;
    const diff = targetAngle - currentAngleRef.current;
    if (Math.abs(diff) > 0.004) {
      currentAngleRef.current += diff * Math.min(1, delta * 9);
      needleRef.current.rotation.z = currentAngleRef.current;
      invalidate();
    }
  });

  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[0.92, 0.72, 0.45]} />
        <meshStandardMaterial color="#182235" roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.04, 0.23]}>
        <planeGeometry args={[0.74, 0.48]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.6} />
      </mesh>
      {/* Needle Pivot */}
      <group ref={needleRef} position={[0, -0.1, 0.24]}>
        <mesh position={[0, 0.16, 0]}>
          <boxGeometry args={[0.025, 0.34, 0.01]} />
          <meshBasicMaterial color="#DC2626" />
        </mesh>
      </group>
      <Html position={[0, -0.42, 0.25]} center>
        <div className="px-2 py-0.5 rounded bg-slate-950/90 border border-white/15 text-center whitespace-nowrap">
          <span className="text-[10px] font-bold block" style={{ color: accent }}>
            {label}: {valueText}
          </span>
          {explainMode && (
            <span className="text-[9px] text-slate-300 block">
              {label === 'Ammeter' ? 'Series (counts I)' : 'Parallel (reads V)'}
            </span>
          )}
        </div>
      </Html>
    </group>
  );
}

function CircuitBench({
  simState,
  onToggleSwitch,
  slowMo,
  explainMode,
  activePreset,
  presetTrigger,
}) {
  const { preset, isLowPower } = useQuality();
  const reducedMotion = useReducedMotion();
  const controlsRef = useRef();

  const loopCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-2.3, 0.26, 0.6),   // Battery top
          new THREE.Vector3(-2.3, 0.26, -1.2),  // Back left corner
          new THREE.Vector3(-0.3, 0.26, -1.2),  // Into Resistor
          new THREE.Vector3(1.6, 0.26, -1.2),   // Into Ammeter
          new THREE.Vector3(2.3, 0.26, -0.3),   // Right side
          new THREE.Vector3(2.3, 0.26, 1.15),   // Into Bulb
          new THREE.Vector3(0.4, 0.26, 1.25),   // Front wire
          new THREE.Vector3(-1.3, 0.26, 1.25),  // Into Switch
          new THREE.Vector3(-2.3, 0.26, 0.9),   // Return to Battery
        ],
        true
      ),
    []
  );

  const wireGeo = useMemo(
    () => new THREE.TubeGeometry(loopCurve, isLowPower ? 48 : 88, 0.032, 8, true),
    [loopCurve, isLowPower]
  );

  useEffect(() => () => wireGeo.dispose(), [wireGeo]);

  const { voltage, resistance, current, isSwitchClosed, beadSpeed, activeBeadFraction, bulbIntensity } =
    simState;

  return (
    <LabRoom subject="physics" platformRadius={4.3} platformY={-0.05} benchWidth={6.1} benchDepth={3.7}>
      <CameraRig
        presets={ohmsConfig.cameraPresets}
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        controlsRef={controlsRef}
        minDistance={3.0}
        maxDistance={13}
      />

      {/* Breadboard Base Plate + Bevel Rim */}
      <mesh position={[0, 0.06, 0]} receiveShadow={!isLowPower}>
        <boxGeometry args={[5.8, 0.12, 3.4]} />
        <meshStandardMaterial color="#141E33" roughness={0.72} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.025, 0]}>
        <boxGeometry args={[5.92, 0.05, 3.52]} />
        <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.75} />
      </mesh>

      {/* Main Conducting Wire Loop */}
      <mesh geometry={wireGeo}>
        <meshStandardMaterial
          color={isSwitchClosed && voltage > 0 ? '#5EEAD4' : '#475569'}
          emissive={isSwitchClosed && voltage > 0 ? '#2DD4BF' : '#000000'}
          emissiveIntensity={isSwitchClosed ? 0.35 : 0}
          roughness={0.35}
          metalness={0.6}
        />
      </mesh>

      {/* Instanced Flowing Charge Beads */}
      <ChargeBeads
        curve={loopCurve}
        beadSpeed={beadSpeed}
        activeFraction={activeBeadFraction}
        isEnergized={isSwitchClosed && voltage > 0 && !reducedMotion}
        slowMo={slowMo}
        particleScale={preset.particleScale}
        isLowPower={isLowPower}
      />

      {/* Battery Pack (Left) */}
      <group position={[-2.3, 0.42, 0.1]}>
        <mesh castShadow={!isLowPower}>
          <boxGeometry args={[0.7, 0.65, 1.1]} />
          <meshStandardMaterial color="#1E293B" roughness={0.4} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.33, 0]}>
          <boxGeometry args={[0.72, 0.08, 1.12]} />
          <meshStandardMaterial color="#F6B73C" roughness={0.3} metalness={0.7} />
        </mesh>
        <Annotation position={[0, 0.42, 0]} label="Battery" sublabel={`${voltage} V`} color="#F6B73C" stemHeight={0.22} essential />
      </group>

      {/* Resistor / Rheostat (Back Center) */}
      <group position={[-0.3, 0.34, -1.2]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow={!isLowPower}>
          <cylinderGeometry args={[0.22, 0.22, 1.25, preset.segments.radial]} />
          <meshStandardMaterial
            color="#C2A383"
            emissive="#F97316"
            emissiveIntensity={Math.min(0.65, bulbIntensity * 0.32)}
            roughness={0.4}
          />
        </mesh>
        {/* Brass End Caps & Color bands */}
        {[-0.64, 0.64].map((x, idx) => (
          <mesh key={`cap-${idx}`} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.245, 0.245, 0.09, 14]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.22} />
          </mesh>
        ))}
        {[-0.3, 0, 0.3].map((x, idx) => (
          <mesh key={idx} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.23, 0.23, 0.08, 14]} />
            <meshStandardMaterial color={idx === 1 ? '#F6B73C' : '#DC2626'} />
          </mesh>
        ))}
        <Annotation position={[0, 0.24, 0]} label="Resistor" sublabel={`${resistance} Ω`} color="#FB923C" stemHeight={0.22} />
      </group>

      {/* Ammeter (Series, Back Right) */}
      <DialMeter
        position={[1.55, 0.48, -1.05]}
        label="Ammeter"
        valueText={`${current.toFixed(2)} A`}
        fraction={current / 4}
        accent="#5EEAD4"
        explainMode={explainMode}
      />

      {/* Voltmeter (Parallel, Front Center) */}
      <DialMeter
        position={[0.35, 0.48, 0.25]}
        label="Voltmeter"
        valueText={`${isSwitchClosed ? voltage : 0} V`}
        fraction={(isSwitchClosed ? voltage : 0) / 20}
        accent="#F6B73C"
        explainMode={explainMode}
      />

      {/* Load Bulb (Front Right) */}
      <group position={[2.25, 0.42, 0.95]}>
        <mesh>
          <cylinderGeometry args={[0.28, 0.32, 0.35, 18]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <sphereGeometry args={[0.3, preset.segments.radial, 16]} />
          <meshStandardMaterial
            color="#FFFBEB"
            emissive="#F6B73C"
            emissiveIntensity={bulbIntensity}
            transparent
            opacity={0.85}
            roughness={0.1}
          />
        </mesh>
        {!isLowPower && isSwitchClosed && bulbIntensity > 0.15 && (
          <mesh position={[0, 0.42, 0]}>
            <sphereGeometry args={[0.44, 16, 14]} />
            <meshBasicMaterial
              color="#FBBF24"
              transparent
              opacity={Math.min(0.32, bulbIntensity * 0.16)}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        )}
        <Annotation position={[0, 0.72, 0]} label="Bulb" sublabel={`${simState.powerWatts.toFixed(1)} W`} color="#FBBF24" stemHeight={0.18} essential />
        {isSwitchClosed && bulbIntensity > 0.2 && !isLowPower && (
          <pointLight position={[0, 0.6, 0]} color="#F6B73C" intensity={bulbIntensity * 1.5} distance={4} />
        )}
      </group>

      {/* Interactive Knife Switch (Front Left) */}
      <group
        position={[-1.25, 0.2, 1.25]}
        onClick={(e) => {
          e.stopPropagation();
          onToggleSwitch();
        }}
      >
        <mesh>
          <boxGeometry args={[0.68, 0.14, 0.36]} />
          <meshStandardMaterial color="#1E293B" roughness={0.5} />
        </mesh>
        <group position={[-0.22, 0.12, 0]} rotation={[0, 0, isSwitchClosed ? 0 : 0.65]}>
          <mesh position={[0.22, 0, 0]}>
            <boxGeometry args={[0.48, 0.06, 0.08]} />
            <meshStandardMaterial color={isSwitchClosed ? '#4ADE80' : '#F87171'} metalness={0.75} roughness={0.25} />
          </mesh>
        </group>
        <Html position={[0, 0.55, 0]} center>
          <button
            type="button"
            onClick={onToggleSwitch}
            className="px-2 py-0.5 rounded bg-slate-950/90 border border-white/20 text-[10px] font-bold cursor-pointer whitespace-nowrap"
            style={{ color: isSwitchClosed ? '#4ADE80' : '#F87171' }}
          >
            Switch: {isSwitchClosed ? 'CLOSED' : 'OPEN'}
          </button>
        </Html>
      </group>
    </LabRoom>
  );
}

export default function OhmsScene3DWrapper(props) {
  return (
    <LabCanvas
      camera={{ position: [0, 4.4, 6.8], fov: 44 }}
      fallback={props.fallback}
      className="w-full h-full relative"
    >
      <CircuitBench {...props} />
    </LabCanvas>
  );
}
