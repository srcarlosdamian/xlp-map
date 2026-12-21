import type { ThreeEvent } from '@react-three/fiber';
import { getTerrainHeight, type ZoneId } from '../../../data/xalapaZones';

interface ZoneProps {
  onSelectZone: (id: ZoneId) => void;
  isSelected: boolean;
}

export function CentroZone({ onSelectZone, isSelected }: ZoneProps) {
  const parkY = getTerrainHeight(-12, -17);
  const palacioY = getTerrainHeight(-13, -29.5);
  const catedralY = getTerrainHeight(-4.5, -29);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelectZone('centro');
  };

  return (
    <group
      onClick={handleClick}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      {/* PARQUE JUÁREZ (Elevated terraced plaza) */}
      <group position={[-12, parkY, -17]}>
        {/* Main stone terrace */}
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[14, 0.7, 9.5]} />
          <meshStandardMaterial color="#d8cfbe" roughness={0.88} />
        </mesh>
        {/* Lush lawn beds */}
        <mesh position={[-3.8, 0.62, 0]} receiveShadow>
          <boxGeometry args={[4.4, 0.1, 6.8]} />
          <meshStandardMaterial color="#4a6e4c" roughness={0.95} />
        </mesh>
        <mesh position={[3.8, 0.62, 0]} receiveShadow>
          <boxGeometry args={[4.4, 0.1, 6.8]} />
          <meshStandardMaterial color="#4a6e4c" roughness={0.95} />
        </mesh>
        {/* Southern balustrade overlooking the valley */}
        <mesh position={[0, 0.8, 4.6]} castShadow>
          <boxGeometry args={[13.6, 0.45, 0.35]} />
          <meshStandardMaterial color="#ece5d6" roughness={0.85} />
        </mesh>
        {/* Central Kiosk (Quiosco) */}
        <group position={[0, 0.6, 0]}>
          <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.4, 1.55, 0.5, 8]} />
            <meshStandardMaterial color="#e5ddd0" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.1, 0]} castShadow>
            <cylinderGeometry args={[1.15, 1.15, 1.2, 8]} />
            <meshStandardMaterial color="#f4efe6" roughness={0.75} />
          </mesh>
          <mesh position={[0, 2.05, 0]} castShadow>
            <coneGeometry args={[1.55, 0.95, 8]} />
            <meshStandardMaterial
              color={isSelected ? '#c96842' : '#b85d3b'}
              roughness={0.75}
            />
          </mesh>
        </group>
      </group>

      {/* PALACIO DE GOBIERNO (North of Calle Enríquez) */}
      <group position={[-13.5, palacioY, -29.5]}>
        {/* Main neoclassical wing */}
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[10.5, 2.7, 4.4]} />
          <meshStandardMaterial color="#efe8da" roughness={0.82} />
        </mesh>
        {/* Terracotta cornice / roof trim */}
        <mesh position={[0, 2.8, 0]} castShadow>
          <boxGeometry args={[10.8, 0.28, 4.7]} />
          <meshStandardMaterial color="#b85d3b" roughness={0.78} />
        </mesh>
        {/* Central portico & pediment */}
        <mesh position={[0, 1.6, 2.3]} castShadow>
          <boxGeometry args={[3.4, 3.0, 0.7]} />
          <meshStandardMaterial color="#f7f2e8" roughness={0.75} />
        </mesh>
        {/* Colonnade pillars */}
        {[-4, -2.5, -1, 1, 2.5, 4].map((px) => (
          <mesh key={px} position={[px, 1.1, 2.35]} castShadow>
            <boxGeometry args={[0.28, 2.2, 0.3]} />
            <meshStandardMaterial color="#e0d6c5" roughness={0.8} />
          </mesh>
        ))}
      </group>

      {/* CATEDRAL METROPOLITANA */}
      <group position={[-4.5, catedralY, -29]}>
        {/* Atrium steps */}
        <mesh position={[0, 0.2, 2.6]} receiveShadow>
          <boxGeometry args={[5.6, 0.4, 1.8]} />
          <meshStandardMaterial color="#d9d0c1" roughness={0.9} />
        </mesh>
        {/* Nave */}
        <mesh position={[0, 1.8, -0.4]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 3.4, 5.2]} />
          <meshStandardMaterial color="#f2ece0" roughness={0.82} />
        </mesh>
        {/* Iconic Bell Tower (Left/West) */}
        <mesh position={[-1.65, 3.8, 1.5]} castShadow>
          <boxGeometry args={[1.35, 5.2, 1.35]} />
          <meshStandardMaterial color="#f7f2e8" roughness={0.78} />
        </mesh>
        <mesh position={[-1.65, 6.75, 1.5]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.95, 1.1, 4]} />
          <meshStandardMaterial color="#b85d3b" roughness={0.75} />
        </mesh>
        {/* Main Dome */}
        <mesh position={[0.4, 3.7, -0.8]} castShadow>
          <sphereGeometry args={[1.25, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#c97a40" roughness={0.75} />
        </mesh>
      </group>
    </group>
  );
}
