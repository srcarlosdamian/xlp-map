import { useMemo } from 'react';
import * as THREE from 'three';
import { getTerrainHeight } from '../../data/xalapaZones';

const MAP_WIDTH = 160;
const MAP_DEPTH = 140;

export function Terrain() {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(MAP_WIDTH, MAP_DEPTH, 112, 98);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const cHighUrban = new THREE.Color('#d8d0c0'); // Warm stone/cream plateau
    const cMidGrass = new THREE.Color('#6f8b67'); // Muted sage green
    const cDeepPark = new THREE.Color('#3b5d43'); // Deep Xalapa forest green
    const cLowValley = new THREE.Color('#4f6d51'); // Valley green
    const cTemp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z);
      pos.setY(i, y);

      // Determine surface tint by zone & elevation
      const dTecajetes = Math.hypot(x + 36, z + 6);
      const dLagos = Math.hypot(x - 16, z - 18);
      const dCentroPark = Math.hypot(x + 12, z + 17);
      const dUV = Math.hypot(x + 12, z - 36);

      if (dTecajetes < 14 || dCentroPark < 7) {
        cTemp.copy(cDeepPark);
      } else if (dLagos < 18) {
        cTemp.copy(cLowValley).lerp(cDeepPark, 0.35);
      } else if (dUV < 16) {
        cTemp.copy(cMidGrass).lerp(cHighUrban, 0.35);
      } else {
        const t = THREE.MathUtils.clamp((y - 0.3) / 3.0, 0, 1);
        cTemp.copy(cMidGrass).lerp(cHighUrban, t * 0.65);
      }

      colors[i * 3] = cTemp.r;
      colors[i * 3 + 1] = cTemp.g;
      colors[i * 3 + 2] = cTemp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <group>
      {/* Main contoured terrain */}
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.92}
          metalness={0.02}
          flatShading
        />
      </mesh>

      {/* Architectural maquette base plinth */}
      <mesh position={[0, -1.6, 0]} receiveShadow>
        <boxGeometry args={[MAP_WIDTH + 1.5, 3.0, MAP_DEPTH + 1.5]} />
        <meshStandardMaterial color="#c9bfae" roughness={0.9} />
      </mesh>

      {/* Outer subtle table/horizon plane */}
      <mesh position={[0, -3.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[500, 500]} />
        <meshStandardMaterial color="#dfd8ca" roughness={1} />
      </mesh>
    </group>
  );
}
