import type { ThreeEvent } from '@react-three/fiber';
import { getTerrainHeight, type ZoneId } from '../../../data/xalapaZones';

interface ZoneProps {
  onSelectZone: (id: ZoneId) => void;
  isSelected: boolean;
}

export function XalliticZone({ onSelectZone, isSelected }: ZoneProps) {
  const plazaY = getTerrainHeight(24, -18);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelectZone('xallitic');
  };

  return (
    <group
      onClick={handleClick}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      {/* PLAZA HUNDIDA DE XALLITIC */}
      <group position={[24, plazaY, -18]}>
        {/* Sunken stone courtyard floor */}
        <mesh position={[0, 0.12, 0]} receiveShadow>
          <boxGeometry args={[12.5, 0.25, 12.5]} />
          <meshStandardMaterial color="#d2c3ad" roughness={0.9} />
        </mesh>
        {/* Terracotta inner mosaic */}
        <mesh position={[0, 0.26, 0]} receiveShadow>
          <cylinderGeometry args={[3.2, 3.2, 0.06, 16]} />
          <meshStandardMaterial color="#c2744e" roughness={0.85} />
        </mesh>
        {/* Central fountain */}
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.2, 1.35, 0.55, 12]} />
          <meshStandardMaterial color="#e8dfd1" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.84, 0]}>
          <cylinderGeometry args={[1.0, 1.0, 0.08, 12]} />
          <meshStandardMaterial color="#5c939e" roughness={0.2} metalness={0.25} />
        </mesh>

        {/* Retaining walls around the sunken plaza */}
        <mesh position={[0, 1.0, -6.1]} castShadow receiveShadow>
          <boxGeometry args={[12.8, 2.0, 0.6]} />
          <meshStandardMaterial color="#cbbba4" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.0, 6.1]} castShadow receiveShadow>
          <boxGeometry args={[12.8, 2.0, 0.6]} />
          <meshStandardMaterial color="#cbbba4" roughness={0.9} />
        </mesh>

        {/* Stepped stairways leading down into the plaza */}
        {[0, 1, 2, 3].map((step) => (
          <mesh
            key={step}
            position={[0, 0.35 + step * 0.35, 4.9 + step * 0.35]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[3.4, 0.35, 0.45]} />
            <meshStandardMaterial color="#dfd6c5" roughness={0.88} />
          </mesh>
        ))}
      </group>

      {/* PUENTE DE XALLITIC (Elevated arch bridge spanning over the plaza at y ≈ 3.25) */}
      <group position={[24, 0, -18]}>
        {/* Bridge piers supporting the viaduct */}
        {[-5.2, -1.7, 1.7, 5.2].map((px) => (
          <group key={px} position={[px, 1.8, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.9, 2.7, 4.2]} />
              <meshStandardMaterial color="#dfd5c3" roughness={0.86} />
            </mesh>
          </group>
        ))}
        {/* Bridge parapets / railings */}
        <mesh position={[0, 3.65, -2.0]} castShadow>
          <boxGeometry args={[14.5, 0.7, 0.32]} />
          <meshStandardMaterial
            color={isSelected ? '#d48755' : '#e8dfd0'}
            roughness={0.8}
          />
        </mesh>
        <mesh position={[0, 3.65, 2.0]} castShadow>
          <boxGeometry args={[14.5, 0.7, 0.32]} />
          <meshStandardMaterial
            color={isSelected ? '#d48755' : '#e8dfd0'}
            roughness={0.8}
          />
        </mesh>
      </group>
    </group>
  );
}
