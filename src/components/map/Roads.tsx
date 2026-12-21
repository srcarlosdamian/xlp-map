import { useMemo } from 'react';
import * as THREE from 'three';
import { getTerrainHeight } from '../../data/xalapaZones';

export interface RoadDef {
  id: string;
  name: string;
  points: [number, number][];
  width: number;
  elevatedAtXallitic?: boolean;
}

/**
 * Main avenues of our stylized Xalapa map:
 * - Av. Ávila Camacho & Calle Enríquez (West-to-East through Centro & Xallitic)
 * - Circuito Presidentes (Southern/Eastern arterial around Tecajetes, UV, Lagos)
 * - North-South & diagonal connectors
 */
export const ROADS: RoadDef[] = [
  {
    id: 'avila-camacho-enriquez',
    name: 'Av. Ávila Camacho / Calle Enríquez',
    width: 3.4,
    elevatedAtXallitic: true,
    points: [
      [-64, -36],
      [-46, -30],
      [-28, -25],
      [-14, -24.5],
      [-2, -24.5],
      [12, -22],
      [24, -18], // Passes OVER Xallitic sunken plaza via bridge!
      [38, -16],
      [54, -14],
    ],
  },
  {
    id: 'circuito-presidentes',
    name: 'Circuito Presidentes',
    width: 3.6,
    points: [
      [-64, -18],
      [-52, -4],
      [-48, 12],
      [-34, 21],
      [-16, 23],
      [2, 23],
      [22, 29],
      [36, 24],
      [42, 8],
      [40, -16],
    ],
  },
  {
    id: 'centro-south-connector',
    name: 'Calle Zamora / 20 de Noviembre',
    width: 2.6,
    points: [
      [-2, -24.5],
      [0, -10],
      [2, 6],
      [2, 23],
    ],
  },
  {
    id: 'uv-west-connector',
    name: 'Av. Murillo Vidal / Lázaro Cárdenas Sur',
    width: 2.6,
    points: [
      [-28, -25],
      [-24, -6],
      [-22, 10],
      [-22, 22.5],
    ],
  },
  {
    id: 'uv-stadium-loop',
    name: 'Circuito Estadio UV',
    width: 2.5,
    points: [
      [-28, 22],
      [-30, 38],
      [-22, 50],
      [-2, 50],
      [6, 38],
      [2, 23],
    ],
  },
];

/**
 * Computes road surface height, keeping the Puente de Xallitic elevated
 * when crossing over the sunken plaza at (24, -18).
 */
export function getRoadHeight(x: number, z: number, elevatedAtXallitic = false): number {
  const baseH = getTerrainHeight(x, z);
  if (!elevatedAtXallitic) return baseH + 0.08;

  const dXallitic = Math.hypot(x - 24, z + 18);
  if (dXallitic < 9) {
    // Smoothly bridge over the sunken plaza at y ≈ 3.25
    const blend = THREE.MathUtils.smoothstep(9 - dXallitic, 0, 4.5);
    return THREE.MathUtils.lerp(baseH + 0.08, 3.25, blend);
  }
  return baseH + 0.08;
}

/**
 * Creates a ribbon mesh along a 2D polyline conforming to terrain height.
 */
function createRoadRibbonGeometry(
  points: [number, number][],
  width: number,
  elevatedAtXallitic = false,
  yOffset = 0
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    'catmullrom',
    0.25
  );

  const segments = Math.max(60, points.length * 18);
  const halfW = width / 2;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x);

    const lx = pt.x - normal.x * halfW;
    const lz = pt.z - normal.z * halfW;
    const rx = pt.x + normal.x * halfW;
    const rz = pt.z + normal.z * halfW;

    const ly = getRoadHeight(lx, lz, elevatedAtXallitic) + yOffset;
    const ry = getRoadHeight(rx, rz, elevatedAtXallitic) + yOffset;

    positions.push(lx, ly, lz, rx, ry, rz);
    uvs.push(0, t * 20, 1, t * 20);

    if (i < segments) {
      const base = i * 2;
      indices.push(base, base + 2, base + 1);
      indices.push(base + 1, base + 2, base + 3);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Closed traffic loop curves for InstancedTraffic.
 */
export function getTrafficCurves(): THREE.CatmullRomCurve3[] {
  // Loop 1: Av. Ávila Camacho -> Calle Enríquez -> Xallitic -> Circuito East -> Centro
  const loop1Points: [number, number, boolean][] = [
    [-58, -34, false],
    [-44, -29, false],
    [-28, -25, false],
    [-10, -24.5, false],
    [10, -22.5, true],
    [24, -18, true],
    [40, -16, false],
    [42, 6, false],
    [36, 24, false],
    [22, 29, false],
    [2, 23, false],
    [0, 6, false],
    [-2, -24.5, false],
    [-24, -25, false],
    [-24, -6, false],
    [-22, 18, false],
    [-34, 21, false],
    [-48, 12, false],
    [-52, -6, false],
    [-60, -24, false],
  ];

  // Loop 2: Circuito Presidentes + Zona UV Loop
  const loop2Points: [number, number, boolean][] = [
    [-48, 12, false],
    [-34, 21, false],
    [-16, 23, false],
    [2, 23, false],
    [6, 38, false],
    [-2, 50, false],
    [-22, 50, false],
    [-30, 38, false],
    [-28, 22, false],
    [-22, 10, false],
    [-24, -6, false],
    [-28, -25, false],
    [-46, -30, false],
    [-58, -14, false],
  ];

  const buildCurve = (pts: [number, number, boolean][]) =>
    new THREE.CatmullRomCurve3(
      pts.map(([x, z, elev]) => new THREE.Vector3(x, getRoadHeight(x, z, elev) + 0.05, z)),
      true,
      'catmullrom',
      0.3
    );

  return [buildCurve(loop1Points), buildCurve(loop2Points)];
}

export function Roads() {
  const roadMeshes = useMemo(() => {
    return ROADS.map((road) => ({
      id: road.id,
      asphalt: createRoadRibbonGeometry(
        road.points,
        road.width,
        road.elevatedAtXallitic,
        0.02
      ),
      sidewalk: createRoadRibbonGeometry(
        road.points,
        road.width + 1.0,
        road.elevatedAtXallitic,
        -0.02
      ),
      centerline: createRoadRibbonGeometry(
        road.points,
        0.16,
        road.elevatedAtXallitic,
        0.045
      ),
    }));
  }, []);

  return (
    <group>
      {roadMeshes.map((r) => (
        <group key={r.id}>
          {/* Warm stone sidewalk curb */}
          <mesh geometry={r.sidewalk} receiveShadow>
            <meshStandardMaterial color="#c4bcb0" roughness={0.95} />
          </mesh>
          {/* Warm charcoal-gray asphalt */}
          <mesh geometry={r.asphalt} receiveShadow>
            <meshStandardMaterial color="#4e5154" roughness={0.88} />
          </mesh>
          {/* Subtle cream centerline */}
          <mesh geometry={r.centerline}>
            <meshStandardMaterial color="#dfd4be" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
