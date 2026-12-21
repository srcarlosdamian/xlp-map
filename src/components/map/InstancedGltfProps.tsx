import { useLayoutEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { coordsToVector3 } from 'react-three-map/maplibre';
import * as THREE from 'three';
import {
  REAL_STREET_LAMPS,
  REAL_TRAFFIC_LIGHTS,
  XALAPA_ORIGIN,
} from '../../data/xalapaRealGeo';
import {
  extractNormalizedParts,
  modelUrl,
  type BakedMeshPart,
} from '../../utils/gltfInstancing';

const LAMP_URL = modelUrl('street-lamp.glb');
const SIGNAL_URL = modelUrl('traffic-light.glb');

interface PropPlacement {
  pos: [number, number, number];
  rotY: number;
}

function PropInstancer({
  parts,
  placements,
}: {
  parts: BakedMeshPart[];
  placements: PropPlacement[];
}) {
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);

  useLayoutEffect(() => {
    if (placements.length === 0) return;
    const dummy = new THREE.Object3D();

    parts.forEach((_, pIdx) => {
      const mesh = refs.current[pIdx];
      if (!mesh) return;
      for (let i = 0; i < placements.length; i++) {
        const item = placements[i];
        dummy.position.set(item.pos[0], item.pos[1], item.pos[2]);
        dummy.rotation.set(0, item.rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    });
  }, [parts, placements]);

  if (placements.length === 0 || parts.length === 0) return null;

  return (
    <group>
      {parts.map((part, idx) => (
        <instancedMesh
          key={idx}
          ref={(el) => {
            refs.current[idx] = el;
          }}
          args={[part.geometry, part.material, placements.length]}
          frustumCulled={false}
        />
      ))}
    </group>
  );
}

export function InstancedGltfProps() {
  const lampGltf = useGLTF(LAMP_URL);
  const signalGltf = useGLTF(SIGNAL_URL);

  const lampParts = useMemo(
    () => extractNormalizedParts(lampGltf.scene, 6.2),
    [lampGltf.scene]
  );
  const signalParts = useMemo(
    () => extractNormalizedParts(signalGltf.scene, 6.5),
    [signalGltf.scene]
  );

  const lampPlacements = useMemo<PropPlacement[]>(() => {
    return REAL_STREET_LAMPS.map(([lng, lat, rotY]) => {
      // Elevate lamps that sit on the Puente de Xallitic span
      const distXallitic = Math.hypot(
        (lng - -96.9225) * 104900,
        (lat - 19.53154) * 111320
      );
      const bridgeAlt =
        distXallitic < 34 ? 6.2 * Math.cos((distXallitic / 34) * (Math.PI / 2)) : 0;
      return {
        pos: coordsToVector3(
          { longitude: lng, latitude: lat, altitude: bridgeAlt },
          XALAPA_ORIGIN
        ),
        rotY,
      };
    });
  }, []);

  const signalPlacements = useMemo<PropPlacement[]>(() => {
    return REAL_TRAFFIC_LIGHTS.map(([lng, lat, rotY]) => ({
      pos: coordsToVector3(
        { longitude: lng, latitude: lat, altitude: 0 },
        XALAPA_ORIGIN
      ),
      rotY,
    }));
  }, []);

  return (
    <group>
      <PropInstancer parts={lampParts} placements={lampPlacements} />
      <PropInstancer parts={signalParts} placements={signalPlacements} />
    </group>
  );
}

useGLTF.preload(LAMP_URL);
useGLTF.preload(SIGNAL_URL);
