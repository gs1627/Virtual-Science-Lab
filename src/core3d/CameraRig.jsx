import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { damp3 } from 'maath/easing';
import * as THREE from 'three';
import { useQuality } from './hooks/useQuality';
import { useReducedMotion } from './hooks/useReducedMotion';
import { getCameraSmoothTime } from './motion';

const DEFAULT_PRESETS = {
  overview: { position: [0, 3.2, 6.4], target: [0, 0.5, 0] },
};

export default function CameraRig({
  presets = DEFAULT_PRESETS,
  activePreset = 'overview',
  presetTrigger = 0,
  controlsRef: externalControlsRef = null,
  minDistance = 2.2,
  maxDistance = 14,
  minPolarAngle = 0.15,
  maxPolarAngle = Math.PI / 2 - 0.04,
  enablePan = true,
}) {
  const internalControlsRef = useRef();
  const controlsRef = externalControlsRef || internalControlsRef;
  const { camera, invalidate } = useThree();
  const { isLowPower } = useQuality();
  const reducedMotion = useReducedMotion();

  const desiredPosRef = useRef(new THREE.Vector3(0, 3.2, 6.4));
  const desiredTargetRef = useRef(new THREE.Vector3(0, 0.5, 0));
  const isTransitioningRef = useRef(false);
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    const preset = presets[activePreset] || Object.values(presets)[0] || DEFAULT_PRESETS.overview;
    if (!preset) return;

    desiredPosRef.current.set(...preset.position);
    desiredTargetRef.current.set(...(preset.target || [0, 0, 0]));

    if (!hasInitializedRef.current || reducedMotion || isLowPower) {
      hasInitializedRef.current = true;
      camera.position.copy(desiredPosRef.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTargetRef.current);
        controlsRef.current.update();
      } else {
        camera.lookAt(desiredTargetRef.current);
      }
      isTransitioningRef.current = false;
      invalidate();
      return;
    }

    isTransitioningRef.current = true;
    invalidate();
  }, [activePreset, presetTrigger, presets, camera, controlsRef, reducedMotion, isLowPower, invalidate]);

  useFrame((_, delta) => {
    if (!isTransitioningRef.current) return;

    const smoothTime = getCameraSmoothTime({ reducedMotion, isLowPower, duration: 0.45 });
    if (smoothTime === 0) {
      isTransitioningRef.current = false;
      return;
    }

    damp3(camera.position, desiredPosRef.current, smoothTime, delta);
    if (controlsRef.current) {
      damp3(controlsRef.current.target, desiredTargetRef.current, smoothTime, delta);
      controlsRef.current.update();
    }

    const posDist = camera.position.distanceTo(desiredPosRef.current);
    const tgtDist = controlsRef.current
      ? controlsRef.current.target.distanceTo(desiredTargetRef.current)
      : 0;

    if (posDist < 0.015 && tgtDist < 0.015) {
      camera.position.copy(desiredPosRef.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTargetRef.current);
        controlsRef.current.update();
      }
      isTransitioningRef.current = false;
    } else {
      invalidate();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={!reducedMotion && !isLowPower}
      dampingFactor={0.08}
      enablePan={enablePan}
      minDistance={minDistance}
      maxDistance={maxDistance}
      minPolarAngle={minPolarAngle}
      maxPolarAngle={maxPolarAngle}
      onStart={() => {
        isTransitioningRef.current = false;
      }}
    />
  );
}
