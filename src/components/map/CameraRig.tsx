import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MapControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { XALAPA_ZONES, type ZoneId } from '../../data/xalapaZones';

interface CameraRigProps {
  activeZone: ZoneId;
  transitionTrigger: number;
}

export function CameraRig({ activeZone, transitionTrigger }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const isTransitioning = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(...XALAPA_ZONES.overview.cameraPosition));
  const desiredTarget = useRef(new THREE.Vector3(...XALAPA_ZONES.overview.cameraTarget));

  useEffect(() => {
    const zone = XALAPA_ZONES[activeZone];
    desiredPos.current.set(...zone.cameraPosition);
    desiredTarget.current.set(...zone.cameraTarget);
    isTransitioning.current = true;
  }, [activeZone, transitionTrigger]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;

    const step = 1 - Math.exp(-4.5 * Math.min(delta, 0.05));
    camera.position.lerp(desiredPos.current, step);
    controlsRef.current.target.lerp(desiredTarget.current, step);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.15 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.15
    ) {
      isTransitioning.current = false;
    }
  });

  return (
    <MapControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      screenSpacePanning={false}
      minDistance={16}
      maxDistance={115}
      minPolarAngle={Math.PI * 0.13} // ~66° top-down inclination limit
      maxPolarAngle={Math.PI * 0.34} // Prevents dipping below ~56°
      minAzimuthAngle={-Math.PI * 0.38}
      maxAzimuthAngle={Math.PI * 0.38}
      onStart={() => {
        // Immediately yield control when the user pans/zooms/rotates
        isTransitioning.current = false;
      }}
    />
  );
}
