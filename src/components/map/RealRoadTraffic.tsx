import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { coordsToVector3, useMap } from 'react-three-map/maplibre';
import * as THREE from 'three';
import { REAL_TRAFFIC_ROUTES, XALAPA_ORIGIN } from '../../data/xalapaRealGeo';
import {
  extractNormalizedParts,
  modelUrl,
  type BakedMeshPart,
} from '../../utils/gltfInstancing';

const VEHICLE_MODELS = [
  { url: modelUrl('sedan.glb'), heightMeters: 2.35 },
  { url: modelUrl('hatchback.glb'), heightMeters: 2.35 },
  { url: modelUrl('suv.glb'), heightMeters: 2.65 },
  { url: modelUrl('van.glb'), heightMeters: 2.95 },
  { url: modelUrl('truck.glb'), heightMeters: 3.15 },
  { url: modelUrl('bus.glb'), heightMeters: 4.15 }, // Camión Urbano Xalapa (SUX)
];

interface TrafficAgent {
  routeIdx: number;
  offset: number;
  speedMetersPerSec: number;
  direction: 1 | -1;
  laneOffsetMeters: number;
}

interface BuiltRoute {
  curve: THREE.CatmullRomCurve3;
  lengthMeters: number;
  oneway: boolean;
}

function VehicleVariantSwarm({
  parts,
  agents,
  routes,
}: {
  parts: BakedMeshPart[];
  agents: TrafficAgent[];
  routes: BuiltRoute[];
}) {
  const meshRefs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const tangent = useMemo(() => new THREE.Vector3(), []);
  const normal = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    if (agents.length === 0 || parts.length === 0) return;
    const elapsed = clock.getElapsedTime();

    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      const route = routes[a.routeIdx];
      if (!route) continue;

      const travelFrac =
        (elapsed * a.speedMetersPerSec) / Math.max(1, route.lengthMeters);
      const u = (((a.offset + travelFrac * a.direction) % 1) + 1) % 1;

      route.curve.getPointAt(u, pos);
      route.curve.getTangentAt(u, tangent).normalize();
      if (a.direction === -1) tangent.negate();

      normal.set(-tangent.z, 0, tangent.x).normalize();
      pos.addScaledVector(normal, a.laneOffsetMeters);

      dummy.position.set(pos.x, pos.y + 0.12, pos.z);
      lookTarget.copy(dummy.position).add(tangent);
      dummy.lookAt(lookTarget);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();

      for (let p = 0; p < parts.length; p++) {
        const inst = meshRefs.current[p];
        if (inst) {
          inst.setMatrixAt(i, dummy.matrix);
        }
      }
    }

    for (let p = 0; p < parts.length; p++) {
      const inst = meshRefs.current[p];
      if (inst) {
        inst.instanceMatrix.needsUpdate = true;
      }
    }
  });

  if (agents.length === 0 || parts.length === 0) return null;

  return (
    <group>
      {parts.map((part, idx) => (
        <instancedMesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          args={[part.geometry, part.material, agents.length]}
          frustumCulled={false}
        />
      ))}
    </group>
  );
}

export function RealRoadTraffic() {
  const map = useMap();

  const sedanGltf = useGLTF(VEHICLE_MODELS[0].url);
  const hatchGltf = useGLTF(VEHICLE_MODELS[1].url);
  const suvGltf = useGLTF(VEHICLE_MODELS[2].url);
  const vanGltf = useGLTF(VEHICLE_MODELS[3].url);
  const truckGltf = useGLTF(VEHICLE_MODELS[4].url);
  const busGltf = useGLTF(VEHICLE_MODELS[5].url);

  // Drive smooth continuous traffic motion without starving the browser compositor
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        map.triggerRepaint();
      }
    }, 42);
    return () => window.clearInterval(timer);
  }, [map]);

  const variantParts = useMemo(
    () => [
      extractNormalizedParts(sedanGltf.scene, VEHICLE_MODELS[0].heightMeters),
      extractNormalizedParts(hatchGltf.scene, VEHICLE_MODELS[1].heightMeters),
      extractNormalizedParts(suvGltf.scene, VEHICLE_MODELS[2].heightMeters),
      extractNormalizedParts(vanGltf.scene, VEHICLE_MODELS[3].heightMeters),
      extractNormalizedParts(truckGltf.scene, VEHICLE_MODELS[4].heightMeters),
      extractNormalizedParts(busGltf.scene, VEHICLE_MODELS[5].heightMeters),
    ],
    [
      sedanGltf.scene,
      hatchGltf.scene,
      suvGltf.scene,
      vanGltf.scene,
      truckGltf.scene,
      busGltf.scene,
    ]
  );

  const builtRoutes = useMemo<BuiltRoute[]>(() => {
    return REAL_TRAFFIC_ROUTES.filter((r) => r.points.length >= 4).map((r) => {
      const vecs = r.points.map(([lng, lat]) => {
        // Elevate vehicles smoothly across the Puente de Xallitic on Calle Dr. Rafael Lucio
        let alt = 0;
        if (r.id === 'rafael-lucio') {
          const distBridge = Math.hypot(
            (lng - -96.9225) * 104900,
            (lat - 19.53154) * 111320
          );
          if (distBridge < 38) {
            alt = 6.2 * Math.cos((distBridge / 38) * (Math.PI / 2));
          }
        }
        const [x, y, z] = coordsToVector3(
          { longitude: lng, latitude: lat, altitude: alt },
          XALAPA_ORIGIN
        );
        return new THREE.Vector3(x, y, z);
      });

      const curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.2);
      return {
        curve,
        lengthMeters: curve.getLength(),
        oneway: r.oneway,
      };
    });
  }, []);

  const agentsByVariant = useMemo<TrafficAgent[][]>(() => {
    const buckets: TrafficAgent[][] = [[], [], [], [], [], []];
    if (builtRoutes.length === 0) return buckets;

    const totalVehicles = 64;
    for (let i = 0; i < totalVehicles; i++) {
      const routeIdx = i % builtRoutes.length;
      const route = builtRoutes[routeIdx];

      // Mix sedans, hatchbacks, SUVs, vans/combis, trucks, and Xalapa urban buses
      const variantRoll = i % 10;
      const variantIdx =
        variantRoll < 3
          ? 0 // sedan
          : variantRoll < 5
            ? 1 // hatchback
            : variantRoll < 7
              ? 2 // suv
              : variantRoll === 7
                ? 3 // van / combi
                : variantRoll === 8
                  ? 4 // truck
                  : 5; // city bus (SUX)

      const direction: 1 | -1 = route.oneway
        ? 1
        : i % 2 === 0
          ? 1
          : -1;

      const laneOffsetMeters = route.oneway
        ? i % 2 === 0
          ? 1.8
          : -1.8
        : direction === 1
          ? 2.2
          : -2.2;

      const baseSpeed = variantIdx >= 4 ? 11.5 : 15.5;

      buckets[variantIdx].push({
        routeIdx,
        offset: ((i * 0.173) + routeIdx * 0.11) % 1,
        speedMetersPerSec: baseSpeed + (i % 4) * 1.8,
        direction,
        laneOffsetMeters,
      });
    }

    return buckets;
  }, [builtRoutes]);

  return (
    <group>
      {variantParts.map((parts, idx) => (
        <VehicleVariantSwarm
          key={idx}
          parts={parts}
          agents={agentsByVariant[idx]}
          routes={builtRoutes}
        />
      ))}
    </group>
  );
}

VEHICLE_MODELS.forEach((v) => useGLTF.preload(v.url));
