import * as THREE from 'three';

export interface BakedMeshPart {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
}

export function modelUrl(filename: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  return `${cleanBase}models/${filename}`;
}

/**
 * Extracts all Mesh parts from a loaded GLTF scene, baking their local transforms,
 * centering X/Z around (0, 0), and shifting Y so the bottom rests cleanly at y = 0.
 * Ideal for rendering real GLB models with THREE.InstancedMesh at 60 FPS.
 */
export function extractNormalizedParts(
  rootScene: THREE.Object3D,
  targetHeightMeters?: number
): BakedMeshPart[] {
  const clonedRoot = rootScene.clone(true);
  clonedRoot.position.set(0, 0, 0);
  clonedRoot.rotation.set(0, 0, 0);
  clonedRoot.scale.set(1, 1, 1);
  clonedRoot.updateMatrixWorld(true);

  const rawParts: { geo: THREE.BufferGeometry; mat: THREE.Material }[] = [];
  const overallBox = new THREE.Box3();

  clonedRoot.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      if (!mesh.geometry) return;
      const geo = mesh.geometry.clone();
      geo.applyMatrix4(mesh.matrixWorld);
      geo.computeBoundingBox();
      if (geo.boundingBox) {
        overallBox.union(geo.boundingBox);
      }
      const mat = Array.isArray(mesh.material)
        ? mesh.material[0].clone()
        : mesh.material.clone();
      rawParts.push({ geo, mat });
    }
  });

  if (rawParts.length === 0 || overallBox.isEmpty()) {
    return [];
  }

  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  overallBox.getCenter(center);
  overallBox.getSize(size);

  const uniformScale =
    targetHeightMeters && size.y > 0.001 ? targetHeightMeters / size.y : 1;

  return rawParts.map(({ geo, mat }) => {
    // Center horizontally and align bottom to y = 0
    geo.translate(-center.x, -overallBox.min.y, -center.z);
    if (uniformScale !== 1) {
      geo.scale(uniformScale, uniformScale, uniformScale);
    }
    geo.computeVertexNormals();
    return { geometry: geo, material: mat };
  });
}
