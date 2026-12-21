import { useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { XALAPA_ZONES, type ZoneId } from '../../data/xalapaZones';

const NODE_IDS: ZoneId[] = ['centro', 'xallitic', 'lagos', 'uv', 'tecajetes'];

interface ZoneMarkersProps {
  activeZone: ZoneId;
  onSelectZone: (id: ZoneId) => void;
}

export function ZoneMarkers({ activeZone, onSelectZone }: ZoneMarkersProps) {
  return (
    <group>
      {NODE_IDS.map((id, idx) => (
        <SingleMarker
          key={id}
          zoneId={id}
          phase={idx * 1.1}
          isSelected={activeZone === id}
          onSelect={() => onSelectZone(id)}
        />
      ))}
    </group>
  );
}

function SingleMarker({
  zoneId,
  phase,
  isSelected,
  onSelect,
}: {
  zoneId: ZoneId;
  phase: number;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const zone = XALAPA_ZONES[zoneId];
  const pinRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    if (!pinRef.current) return;
    const t = clock.getElapsedTime() + phase;
    pinRef.current.position.y = zone.markerPosition[1] + Math.sin(t * 2.1) * 0.35;
    pinRef.current.rotation.y = t * 0.8;
    const targetScale = isSelected ? 1.25 : hovered ? 1.15 : 1.0;
    pinRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.12
    );
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect();
  };

  return (
    <group>
      {/* Floating diamond beacon */}
      <group
        ref={pinRef}
        position={zone.markerPosition}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh castShadow>
          <octahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial
            color={isSelected ? '#ffffff' : zone.accentColor}
            emissive={zone.accentColor}
            emissiveIntensity={isSelected ? 0.55 : 0.25}
            roughness={0.25}
          />
        </mesh>
        {/* Subtle outer halo ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.95, 0]}>
          <ringGeometry args={[0.75, 0.92, 24]} />
          <meshBasicMaterial
            color={zone.accentColor}
            transparent
            opacity={isSelected ? 0.9 : 0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Clean floating HTML label (hidden when focused so landmark stays unobstructed) */}
      {!isSelected && (
        <Html
          position={[
            zone.markerPosition[0],
            zone.markerPosition[1] + 1.5,
            zone.markerPosition[2],
          ]}
          center
          distanceFactor={58}
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className="group flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/60 bg-[#f7f3eb]/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#1f2421] shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-white cursor-pointer"
          >
            <span
              className="h-1.5 w-1.5 rounded-full shrink-0"
              style={{ backgroundColor: zone.accentColor }}
            />
            <span>{zone.shortLabel}</span>
          </button>
        </Html>
      )}
    </group>
  );
}
