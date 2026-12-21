import type { ThreeEvent } from '@react-three/fiber';
import { getTerrainHeight, type ZoneId } from '../../../data/xalapaZones';

interface ZoneProps {
  onSelectZone: (id: ZoneId) => void;
  isSelected: boolean;
}

export function ZonaUVZone({ onSelectZone, isSelected }: ZoneProps) {
  const stadiumY = getTerrainHeight(-16, 35);
  const usbiY = getTerrainHeight(-2, 34);
  const courtsY = getTerrainHeight(-10, 44.5);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelectZone('uv');
  };

  // Generate parabolic rib arches for the iconic Estadio Xalapeño grandstand
  const archCount = 11;
  const arches = Array.from({ length: archCount }, (_, i) => {
    const angle = -Math.PI * 0.42 + (i / (archCount - 1)) * Math.PI * 0.84;
    return {
      angle,
      x: Math.sin(angle) * 7.6,
      z: -Math.cos(angle) * 6.4,
    };
  });

  return (
    <group
      onClick={handleClick}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      {/* ESTADIO XALAPEÑO (Heriberto Jara Corona) */}
      <group position={[-16, stadiumY, 35]}>
        {/* Terracotta athletic running track */}
        <mesh position={[0, 0.14, 0.8]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.22, 0.88, 1]} receiveShadow>
          <circleGeometry args={[6.0, 28]} />
          <meshStandardMaterial color="#b96443" roughness={0.88} />
        </mesh>
        {/* Emerald green soccer pitch */}
        <mesh position={[0, 0.18, 0.8]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.22, 0.88, 1]} receiveShadow>
          <circleGeometry args={[4.4, 24]} />
          <meshStandardMaterial color="#427a4d" roughness={0.92} />
        </mesh>

        {/* Curved concrete grandstand base */}
        <mesh position={[0, 1.05, 0.3]} castShadow receiveShadow>
          <cylinderGeometry
            args={[7.8, 8.6, 1.8, 24, 1, true, Math.PI * 0.56, Math.PI * 0.88]}
          />
          <meshStandardMaterial
            color="#e5ddd0"
            roughness={0.82}
            side={2}
          />
        </mesh>

        {/* Iconic Curved Parabolic Arches / Ribs */}
        {arches.map((a, idx) => (
          <group
            key={idx}
            position={[a.x, 1.9, a.z + 0.3]}
            rotation={[0, -a.angle, 0]}
          >
            {/* Outer vertical pillar */}
            <mesh position={[0, 0.6, -0.45]} castShadow>
              <boxGeometry args={[0.32, 2.2, 0.35]} />
              <meshStandardMaterial color="#f5f0e6" roughness={0.75} />
            </mesh>
            {/* Cantilevered curved arch rib */}
            <mesh position={[0, 1.65, 0.55]} rotation={[0.22, 0, 0]} castShadow>
              <boxGeometry args={[0.34, 0.36, 2.6]} />
              <meshStandardMaterial
                color={isSelected ? '#d47c52' : '#f7f3eb'}
                roughness={0.7}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* USBI (Unidad de Servicios Bibliotecarios y de Información) */}
      <group position={[-2, usbiY, 34]}>
        <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.2, 1.8, 5.2]} />
          <meshStandardMaterial color="#ede6d8" roughness={0.8} />
        </mesh>
        {/* Upper stepped volume */}
        <mesh position={[0.6, 2.0, -0.4]} castShadow>
          <boxGeometry args={[5.0, 0.9, 3.6]} />
          <meshStandardMaterial color="#f7f2e8" roughness={0.75} />
        </mesh>
        {/* Glass curtain band */}
        <mesh position={[0, 1.15, 2.62]}>
          <boxGeometry args={[6.2, 0.75, 0.08]} />
          <meshStandardMaterial color="#588294" roughness={0.25} metalness={0.3} />
        </mesh>
      </group>

      {/* CANCHAS DEPORTIVAS UV */}
      <group position={[-10, courtsY, 44.5]}>
        {[-3.4, 3.4].map((cx) => (
          <group key={cx} position={[cx, 0.14, 0]}>
            <mesh receiveShadow>
              <boxGeometry args={[5.6, 0.18, 3.6]} />
              <meshStandardMaterial color="#496e7a" roughness={0.88} />
            </mesh>
            {/* Court border markings */}
            <mesh position={[0, 0.11, 0]}>
              <boxGeometry args={[5.1, 0.02, 3.1]} />
              <meshStandardMaterial color="#5b8896" roughness={0.85} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
