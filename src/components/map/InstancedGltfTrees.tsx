import { useLayoutEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { coordsToVector3 } from 'react-three-map/maplibre';
import * as THREE from 'three';
import { REAL_PARK_TREES, XALAPA_ORIGIN } from '../../data/xalapaRealGeo';
import {
  extractNormalizedParts,
  modelUrl,
  type BakedMeshPart,
} from '../../utils/gltfInstancing';

const TREE_URLS = [
  modelUrl('tree-oak.glb'),
  modelUrl('tree-pine.glb'),
  modelUrl('tree-conifer.glb'),
  modelUrl('tree-palm.glb'),
];

interface TreePlacement {
  pos: [number, number, number];
  scale: number;
  rotY: number;
}

function VariantTreeInstancer({
  parts,
  placements,
}: {
  parts: BakedMeshPart[];
  placements: TreePlacement[];
}) {
  const meshRefs = useRef<(THREE.InstancedMesh | null)[]>([]);

  useLayoutEffect(() => {
    if (placements.length === 0) return;
    const dummy = new THREE.Object3D();

    parts.forEach((_, partIdx) => {
      const instMesh = meshRefs.current[partIdx];
      if (!instMesh) return;

      for (let i = 0; i < placements.length; i++) {
        const p = placements[i];
        dummy.position.set(p.pos[0], p.pos[1], p.pos[2]);
        dummy.rotation.set(0, p.rotY, 0);
        // Scale to realistic urban/park tree height in meters (6m - 13m)
        const s = p.scale * 1.45;
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        instMesh.setMatrixAt(i, dummy.matrix);
      }
      instMesh.instanceMatrix.needsUpdate = true;
      instMesh.computeBoundingSphere();
    });
  }, [parts, placements]);

  if (placements.length === 0 || parts.length === 0) return null;

  return (
    <group>
      {parts.map((part, idx) => (
        <instancedMesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          args={[part.geometry, part.material, placements.length]}
          frustumCulled={false}
        />
      ))}
    </group>
  );
}

export function InstancedGltfTrees() {
  const oakGltf = useGLTF(TREE_URLS[0]);
  const pineGltf = useGLTF(TREE_URLS[1]);
  const coniferGltf = useGLTF(TREE_URLS[2]);
  const palmGltf = useGLTF(TREE_URLS[3]);

  const variantParts = useMemo(
    () => [
      extractNormalizedParts(oakGltf.scene, 1.0),
      extractNormalizedParts(pineGltf.scene, 1.0),
      extractNormalizedParts(coniferGltf.scene, 1.0),
      extractNormalizedParts(palmGltf.scene, 1.0),
    ],
    [oakGltf.scene, pineGltf.scene, coniferGltf.scene, palmGltf.scene]
  );

  const groupedPlacements = useMemo(() => {
    const groups: TreePlacement[][] = [[], [], [], []];
    for (const [lng, lat, variant, scale, rotY] of REAL_PARK_TREES) {
      const pos = coordsToVector3(
        { longitude: lng, latitude: lat, altitude: 0 },
        XALAPA_ORIGIN
      );
      const idx = Math.max(0, Math.min(3, variant));
      groups[idx].push({ pos, scale, rotY });
    }
    return groups;
  }, []);

  return (
    <group>
      {variantParts.map((parts, variantIdx) => (
        <VariantTreeInstancer
          key={variantIdx}
          parts={parts}
          placements={groupedPlacements[variantIdx]}
        />
      ))}
    </group>
  );
}

TREE_URLS.forEach((u) => useGLTF.preload(u));
