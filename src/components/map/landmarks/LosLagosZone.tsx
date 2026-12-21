import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight, type ZoneId } from '../../../data/xalapaZones';

interface ZoneProps {
  onSelectZone: (id: ZoneId) => void;
  isSelected: boolean;
}

export function LosLagosZone({ onSelectZone, isSelected }: ZoneProps) {
  const waterMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (waterMatRef.current) {
      // Subtle animated shimmer on the lake surface
      waterMatRef.current.roughness =
        0.13 + Math.sin(clock.getElapsedTime() * 1.2) * 0.03;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelectZone('lagos');
  };

  const lake1Y = getTerrainHeight(12, 10) + 0.05;
  const lake2Y = getTerrainHeight(17, 18) + 0.05;
  const lake3Y = getTerrainHeight(22, 24) + 0.05;

  return (
    <group
      onClick={handleClick}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      {/* Lake 1 (Upper North) */}
      <group position={[12, lake1Y, 10]}>
        <mesh rotation={[-Math.PI / 2, 0, 0.2]} receiveShadow>
          <circleGeometry args={[5.4, 24]} />
          <meshStandardMaterial
            ref={waterMatRef}
            color="#3d7c86"
            roughness={0.14}
            metalness={0.35}
          />
        </mesh>
        <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.35, 6.1, 24]} />
          <meshStandardMaterial color="#cbbba3" roughness={0.9} />
        </mesh>
      </group>

      {/* Lake 2 (Central Main) */}
      <group position={[17, lake2Y, 18]}>
        <mesh rotation={[-Math.PI / 2, 0, -0.15]} scale={[1.25, 0.9, 1]} receiveShadow>
          <circleGeometry args={[6.2, 28]} />
          <meshStandardMaterial
            color="#397680"
            roughness={0.14}
            metalness={0.35}
          />
        </mesh>
        <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.25, 0.9, 1]}>
          <ringGeometry args={[6.15, 6.9, 28]} />
          <meshStandardMaterial color="#cbbba3" roughness={0.9} />
        </mesh>

        {/* Pedestrian Arch Bridge crossing the central lake */}
        <group position={[0, 0.45, 0]} rotation={[0, 0.5, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[9.5, 0.25, 1.35]} />
            <meshStandardMaterial
              color={isSelected ? '#c97a40' : '#a8653c'}
              roughness={0.82}
            />
          </mesh>
          <mesh position={[0, 0.45, 0.6]} castShadow>
            <boxGeometry args={[9.5, 0.4, 0.12]} />
            <meshStandardMaterial color="#e8dfd0" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.45, -0.6]} castShadow>
            <boxGeometry args={[9.5, 0.4, 0.12]} />
            <meshStandardMaterial color="#e8dfd0" roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* Lake 3 (Lower South) */}
      <group position={[22, lake3Y, 24.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1.1, 0.8, 1]} receiveShadow>
          <circleGeometry args={[4.6, 22]} />
          <meshStandardMaterial
            color="#356f79"
            roughness={0.15}
            metalness={0.32}
          />
        </mesh>
        <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.1, 0.8, 1]}>
          <ringGeometry args={[4.55, 5.2, 22]} />
          <meshStandardMaterial color="#cbbba3" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}
