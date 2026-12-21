import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTrafficCurves } from './Roads';

interface VehicleAgent {
  curveIndex: number;
  offset: number;
  speed: number;
  laneOffset: number;
  direction: 1 | -1;
  color: string;
}

export function InstancedTraffic() {
  const carBodyRef = useRef<THREE.InstancedMesh>(null);
  const carCabinRef = useRef<THREE.InstancedMesh>(null);
  const busBodyRef = useRef<THREE.InstancedMesh>(null);

  const curves = useMemo(() => getTrafficCurves(), []);

  const { cars, buses } = useMemo(() => {
    const carColors = ['#d96b43', '#ece5d3', '#4b6b7c', '#c79b44', '#5c7c66', '#8d5d4e'];
    const busColors = ['#f2eee6', '#4a7a5c', '#e68c3a'];

    const carList: VehicleAgent[] = Array.from({ length: 38 }, (_, i) => ({
      curveIndex: i % curves.length,
      offset: (i / 38 + (i % 3) * 0.03) % 1,
      speed: 0.018 + (i % 5) * 0.0025,
      laneOffset: i % 2 === 0 ? 0.65 : -0.65,
      direction: i % 2 === 0 ? 1 : -1,
      color: carColors[i % carColors.length],
    }));

    const busList: VehicleAgent[] = Array.from({ length: 12 }, (_, i) => ({
      curveIndex: i % curves.length,
      offset: (i / 12 + 0.04) % 1,
      speed: 0.0125 + (i % 3) * 0.0018,
      laneOffset: i % 2 === 0 ? 0.72 : -0.72,
      direction: i % 2 === 0 ? 1 : -1,
      color: busColors[i % busColors.length],
    }));

    return { cars: carList, buses: busList };
  }, [curves]);

  useLayoutEffect(() => {
    const color = new THREE.Color();
    if (carBodyRef.current) {
      cars.forEach((c, i) => {
        color.set(c.color);
        carBodyRef.current!.setColorAt(i, color);
      });
      if (carBodyRef.current.instanceColor) {
        carBodyRef.current.instanceColor.needsUpdate = true;
      }
    }
    if (busBodyRef.current) {
      buses.forEach((b, i) => {
        color.set(b.color);
        busBodyRef.current!.setColorAt(i, color);
      });
      if (busBodyRef.current.instanceColor) {
        busBodyRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [cars, buses]);

  // Pre-allocated scratch objects to avoid GC allocations in useFrame
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const tangent = useMemo(() => new THREE.Vector3(), []);
  const normal = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const tNow = clock.getElapsedTime();

    // Update Cars
    if (carBodyRef.current && carCabinRef.current) {
      for (let i = 0; i < cars.length; i++) {
        const c = cars[i];
        const curve = curves[c.curveIndex];
        const u = (((c.offset + tNow * c.speed * c.direction) % 1) + 1) % 1;

        curve.getPointAt(u, pos);
        curve.getTangentAt(u, tangent).normalize();
        if (c.direction === -1) tangent.negate();

        normal.set(-tangent.z, 0, tangent.x).normalize();
        pos.addScaledVector(normal, c.laneOffset);

        dummy.position.set(pos.x, pos.y + 0.2, pos.z);
        lookTarget.copy(dummy.position).add(tangent);
        dummy.lookAt(lookTarget);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        carBodyRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(pos.x, pos.y + 0.44, pos.z);
        dummy.updateMatrix();
        carCabinRef.current.setMatrixAt(i, dummy.matrix);
      }
      carBodyRef.current.instanceMatrix.needsUpdate = true;
      carCabinRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update Urban Buses (Camiones Urbanos)
    if (busBodyRef.current) {
      for (let i = 0; i < buses.length; i++) {
        const b = buses[i];
        const curve = curves[b.curveIndex];
        const u = (((b.offset + tNow * b.speed * b.direction) % 1) + 1) % 1;

        curve.getPointAt(u, pos);
        curve.getTangentAt(u, tangent).normalize();
        if (b.direction === -1) tangent.negate();

        normal.set(-tangent.z, 0, tangent.x).normalize();
        pos.addScaledVector(normal, b.laneOffset);

        dummy.position.set(pos.x, pos.y + 0.42, pos.z);
        lookTarget.copy(dummy.position).add(tangent);
        dummy.lookAt(lookTarget);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        busBodyRef.current.setMatrixAt(i, dummy.matrix);
      }
      busBodyRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Cars - Lower Body */}
      <instancedMesh
        ref={carBodyRef}
        args={[undefined, undefined, cars.length]}
        castShadow
      >
        <boxGeometry args={[0.66, 0.34, 1.3]} />
        <meshStandardMaterial roughness={0.5} metalness={0.15} />
      </instancedMesh>

      {/* Cars - Cabin */}
      <instancedMesh
        ref={carCabinRef}
        args={[undefined, undefined, cars.length]}
        castShadow
      >
        <boxGeometry args={[0.54, 0.24, 0.7]} />
        <meshStandardMaterial color="#2f3638" roughness={0.35} />
      </instancedMesh>

      {/* Urban Buses (Camiones Urbanos) */}
      <instancedMesh
        ref={busBodyRef}
        args={[undefined, undefined, buses.length]}
        castShadow
      >
        <boxGeometry args={[0.82, 0.76, 2.25]} />
        <meshStandardMaterial roughness={0.55} metalness={0.1} />
      </instancedMesh>
    </group>
  );
}
