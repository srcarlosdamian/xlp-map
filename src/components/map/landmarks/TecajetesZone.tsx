import type { ThreeEvent } from '@react-three/fiber';
import { getTerrainHeight, type ZoneId } from '../../../data/xalapaZones';

interface ZoneProps {
  onSelectZone: (id: ZoneId) => void;
  isSelected: boolean;
}

export function TecajetesZone({ onSelectZone, isSelected }: ZoneProps) {
  const parkY = getTerrainHeight(-36, -6);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelectZone('tecajetes');
  };

  return (
    <group
      onClick={handleClick}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      <group position={[-36, parkY, -6]}>
        {/* Sunken stone plaza & winding basin */}
        <mesh position={[0, 0.12, 0]} receiveShadow>
          <cylinderGeometry args={[8.5, 9.2, 0.25, 16]} />
          <meshStandardMaterial color="#3c5e42" roughness={0.95} />
        </mesh>

        {/* Clear spring-fed pond */}
        <mesh position={[-1.4, 0.26, 1.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[3.2, 18]} />
          <meshStandardMaterial color="#427e82" roughness={0.16} metalness={0.28} />
        </mesh>

        {/* Stone retaining wall arc on the north/east edge */}
        <mesh position={[0, 1.0, -3.5]} castShadow receiveShadow>
          <cylinderGeometry args={[8.8, 9.4, 1.8, 16, 1, true, -Math.PI * 0.4, Math.PI * 0.8]} />
          <meshStandardMaterial color="#b9ad99" roughness={0.92} side={2} />
        </mesh>

        {/* Small stone pergola / pavilion */}
        <group position={[2.8, 0.28, -1.4]}>
          <mesh position={[0, 0.15, 0]} receiveShadow>
            <boxGeometry args={[3.2, 0.3, 2.4]} />
            <meshStandardMaterial color="#d8cfbe" roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.25, 0]} castShadow>
            <boxGeometry args={[3.4, 0.2, 2.6]} />
            <meshStandardMaterial
              color={isSelected ? '#b85d3b' : '#9c5b3e'}
              roughness={0.8}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
