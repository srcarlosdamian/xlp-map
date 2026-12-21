import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getTerrainHeight } from '../../data/xalapaZones';
import { ROADS, getRoadHeight } from './Roads';

// Deterministic pseudo-random generator for stable procedural placement
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function distToSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
) {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  if (lenSq === 0) return Math.hypot(px - ax, pz - az);
  let t = ((px - ax) * dx + (pz - az) * dz) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
}

function isNearRoad(x: number, z: number, margin: number): boolean {
  for (const road of ROADS) {
    for (let i = 0; i < road.points.length - 1; i++) {
      const [ax, az] = road.points[i];
      const [bx, bz] = road.points[i + 1];
      if (distToSegment(x, z, ax, az, bx, bz) < road.width / 2 + margin) {
        return true;
      }
    }
  }
  return false;
}

function isInsideLandmarkZone(x: number, z: number): boolean {
  // Parque Juárez, Palacio, Catedral
  if (x > -22 && x < 2 && z > -35 && z < -11) return true;
  // Xallitic plaza & bridge
  if (Math.hypot(x - 24, z + 18) < 11) return true;
  // Paseo de los Lagos (3 lakes)
  if (Math.hypot(x - 12, z - 10) < 8) return true;
  if (Math.hypot(x - 17, z - 18) < 9.5) return true;
  if (Math.hypot(x - 22, z - 24.5) < 7.5) return true;
  // Zona UV (Estadio, USBI, Canchas)
  if (x > -27 && x < 6 && z > 24 && z < 49) return true;
  // Parque Los Tecajetes
  if (Math.hypot(x + 36, z + 6) < 12) return true;
  return false;
}

export function InstancedWorld() {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);
  const buildingRef = useRef<THREE.InstancedMesh>(null);
  const roofRef = useRef<THREE.InstancedMesh>(null);
  const poleRef = useRef<THREE.InstancedMesh>(null);
  const lampRef = useRef<THREE.InstancedMesh>(null);

  const { trees, buildings, lights } = useMemo(() => {
    const rand = mulberry32(202604);

    // 1. Trees: dense clusters in parks + scattered urban greenery
    const treeList: { x: number; y: number; z: number; scale: number; color: string }[] = [];
    const treePalette = ['#2d4f36', '#3a6343', '#49734d', '#24422c', '#537b50'];

    const addTree = (x: number, z: number, minScale = 0.75, maxScale = 1.45) => {
      if (isNearRoad(x, z, 1.2)) return;
      // Avoid lake water
      if (
        Math.hypot(x - 12, z - 10) < 6.2 ||
        Math.hypot(x - 17, z - 18) < 7.2 ||
        Math.hypot(x - 22, z - 24.5) < 5.5
      )
        return;

      const y = getTerrainHeight(x, z);
      const scale = minScale + rand() * (maxScale - minScale);
      const color = treePalette[Math.floor(rand() * treePalette.length)];
      treeList.push({ x, y, z, scale, color });
    };

    // Los Tecajetes dense canopy
    for (let i = 0; i < 125; i++) {
      const angle = rand() * Math.PI * 2;
      const r = 2.5 + rand() * 11;
      addTree(-36 + Math.cos(angle) * r, -6 + Math.sin(angle) * r, 0.9, 1.65);
    }

    // Paseo de los Lagos green belt
    for (let i = 0; i < 110; i++) {
      const angle = rand() * Math.PI * 2;
      const r = 6.5 + rand() * 13;
      addTree(17 + Math.cos(angle) * r, 17 + Math.sin(angle) * r, 0.85, 1.5);
    }

    // Parque Juárez perimeter trees
    for (let i = 0; i < 38; i++) {
      const tx = -18 + rand() * 12;
      const tz = -21 + rand() * 8;
      if (Math.hypot(tx + 12, tz + 17) > 2.2) {
        addTree(tx, tz, 0.75, 1.25);
      }
    }

    // Zona UV & scattered hillside trees
    for (let i = 0; i < 180; i++) {
      const tx = -68 + rand() * 136;
      const tz = -56 + rand() * 112;
      if (
        Math.hypot(tx + 16, tz - 35) < 9.5 || // inside stadium
        Math.hypot(tx + 2, tz - 34) < 5 || // inside USBI
        (tx > -18 && tx < -4 && tz > -32 && tz < -25) // inside Palacio/Catedral
      ) {
        continue;
      }
      addTree(tx, tz, 0.7, 1.35);
    }

    // 2. Generic Low-Poly Urban Buildings
    const bldgList: {
      x: number;
      y: number;
      z: number;
      w: number;
      h: number;
      d: number;
      rotY: number;
      wallColor: string;
      roofColor: string;
    }[] = [];

    const wallPalette = ['#efe8dc', '#e5d8c5', '#d9c6b0', '#f4efe6', '#d8b79c'];
    const roofPalette = ['#b85d3b', '#c97a40', '#9e5339', '#cbbba3', '#a66246'];

    let attempts = 0;
    while (bldgList.length < 210 && attempts < 1800) {
      attempts++;
      const bx = -66 + rand() * 132;
      const bz = -54 + rand() * 108;

      if (isNearRoad(bx, bz, 2.4)) continue;
      if (isInsideLandmarkZone(bx, bz)) continue;

      // Keep clear of existing buildings
      let overlaps = false;
      for (const b of bldgList) {
        if (Math.hypot(bx - b.x, bz - b.z) < 4.2) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      const dCentro = Math.hypot(bx + 10, bz + 20);
      const isCentral = dCentro < 28;
      const w = 2.0 + rand() * 2.4;
      const d = 2.0 + rand() * 2.4;
      const h = isCentral ? 2.0 + rand() * 3.2 : 1.3 + rand() * 2.2;
      const y = getTerrainHeight(bx, bz);

      bldgList.push({
        x: bx,
        y,
        z: bz,
        w,
        h,
        d,
        rotY: Math.floor(rand() * 4) * (Math.PI / 2) + (rand() - 0.5) * 0.15,
        wallColor: wallPalette[Math.floor(rand() * wallPalette.length)],
        roofColor: roofPalette[Math.floor(rand() * roofPalette.length)],
      });
    }

    // 3. Streetlights along main avenues
    const lightList: { x: number; y: number; z: number }[] = [];
    for (const road of ROADS) {
      const curve = new THREE.CatmullRomCurve3(
        road.points.map(([px, pz]) => new THREE.Vector3(px, 0, pz)),
        false,
        'catmullrom',
        0.25
      );
      const count = Math.floor(curve.getLength() / 11);
      for (let i = 1; i < count; i++) {
        const t = i / count;
        const pt = curve.getPoint(t);
        const tangent = curve.getTangent(t).normalize();
        const normal = new THREE.Vector3(-tangent.z, 0, tangent.x);
        const side = i % 2 === 0 ? 1 : -1;
        const offset = road.width / 2 + 0.55;
        const lx = pt.x + normal.x * offset * side;
        const lz = pt.z + normal.z * offset * side;
        const ly = getRoadHeight(lx, lz, road.elevatedAtXallitic);
        lightList.push({ x: lx, y: ly, z: lz });
      }
    }

    return { trees: treeList, buildings: bldgList, lights: lightList };
  }, []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    // Populate Trees
    if (trunkRef.current && crownRef.current) {
      trees.forEach((t, i) => {
        dummy.position.set(t.x, t.y + 0.45 * t.scale, t.z);
        dummy.rotation.set(0, (i * 1.1) % (Math.PI * 2), 0);
        dummy.scale.set(t.scale, t.scale, t.scale);
        dummy.updateMatrix();
        trunkRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, t.y + 1.45 * t.scale, t.z);
        dummy.scale.set(t.scale, t.scale * 1.15, t.scale);
        dummy.updateMatrix();
        crownRef.current!.setMatrixAt(i, dummy.matrix);

        color.set(t.color);
        crownRef.current!.setColorAt(i, color);
      });
      trunkRef.current.instanceMatrix.needsUpdate = true;
      crownRef.current.instanceMatrix.needsUpdate = true;
      if (crownRef.current.instanceColor) {
        crownRef.current.instanceColor.needsUpdate = true;
      }
    }

    // Populate Buildings
    if (buildingRef.current && roofRef.current) {
      buildings.forEach((b, i) => {
        dummy.position.set(b.x, b.y + b.h / 2 - 0.1, b.z);
        dummy.rotation.set(0, b.rotY, 0);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        buildingRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(b.wallColor);
        buildingRef.current!.setColorAt(i, color);

        dummy.position.set(b.x, b.y + b.h - 0.02, b.z);
        dummy.scale.set(b.w + 0.18, 0.22, b.d + 0.18);
        dummy.updateMatrix();
        roofRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(b.roofColor);
        roofRef.current!.setColorAt(i, color);
      });
      buildingRef.current.instanceMatrix.needsUpdate = true;
      roofRef.current.instanceMatrix.needsUpdate = true;
      if (buildingRef.current.instanceColor) {
        buildingRef.current.instanceColor.needsUpdate = true;
      }
      if (roofRef.current.instanceColor) {
        roofRef.current.instanceColor.needsUpdate = true;
      }
    }

    // Populate Streetlights
    if (poleRef.current && lampRef.current) {
      lights.forEach((l, i) => {
        dummy.position.set(l.x, l.y + 1.0, l.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        poleRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(l.x, l.y + 2.05, l.z);
        dummy.updateMatrix();
        lampRef.current!.setMatrixAt(i, dummy.matrix);
      });
      poleRef.current.instanceMatrix.needsUpdate = true;
      lampRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [trees, buildings, lights]);

  return (
    <group>
      {/* Instanced Tree Trunks */}
      <instancedMesh
        ref={trunkRef}
        args={[undefined, undefined, trees.length]}
        castShadow
      >
        <cylinderGeometry args={[0.14, 0.22, 1.0, 5]} />
        <meshStandardMaterial color="#6e5642" roughness={0.92} />
      </instancedMesh>

      {/* Instanced Tree Crowns */}
      <instancedMesh
        ref={crownRef}
        args={[undefined, undefined, trees.length]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[0.92, 0]} />
        <meshStandardMaterial roughness={0.88} flatShading />
      </instancedMesh>

      {/* Instanced Generic Buildings */}
      <instancedMesh
        ref={buildingRef}
        args={[undefined, undefined, buildings.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.85} />
      </instancedMesh>

      {/* Instanced Building Roofs */}
      <instancedMesh
        ref={roofRef}
        args={[undefined, undefined, buildings.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>

      {/* Instanced Streetlight Poles */}
      <instancedMesh
        ref={poleRef}
        args={[undefined, undefined, lights.length]}
        castShadow
      >
        <cylinderGeometry args={[0.06, 0.08, 2.0, 6]} />
        <meshStandardMaterial color="#3c3f3d" roughness={0.7} />
      </instancedMesh>

      {/* Instanced Streetlight Lantern Heads */}
      <instancedMesh ref={lampRef} args={[undefined, undefined, lights.length]}>
        <sphereGeometry args={[0.16, 6, 6]} />
        <meshStandardMaterial
          color="#fff1cc"
          emissive="#f5c76b"
          emissiveIntensity={0.65}
          roughness={0.3}
        />
      </instancedMesh>
    </group>
  );
}
