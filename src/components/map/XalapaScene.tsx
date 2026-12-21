import { Canvas } from '@react-three/fiber';
import type { ZoneId } from '../../data/xalapaZones';
import { Terrain } from './Terrain';
import { Roads } from './Roads';
import { InstancedWorld } from './InstancedWorld';
import { InstancedTraffic } from './InstancedTraffic';
import { ZoneMarkers } from './ZoneMarkers';
import { CameraRig } from './CameraRig';
import { CentroZone } from './landmarks/CentroZone';
import { XalliticZone } from './landmarks/XalliticZone';
import { LosLagosZone } from './landmarks/LosLagosZone';
import { ZonaUVZone } from './landmarks/ZonaUVZone';
import { TecajetesZone } from './landmarks/TecajetesZone';

interface XalapaSceneProps {
  activeZone: ZoneId;
  transitionTrigger: number;
  onSelectZone: (id: ZoneId) => void;
}

export function XalapaScene({
  activeZone,
  transitionTrigger,
  onSelectZone,
}: XalapaSceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{
        position: [0, 68, 52],
        fov: 38,
        near: 0.5,
        far: 400,
      }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => {
        if (activeZone !== 'overview') {
          onSelectZone('overview');
        }
      }}
    >
      <color attach="background" args={['#e5dfd2']} />
      <fog attach="fog" args={['#e5dfd2', 110, 230]} />

      {/* Warm atmospheric lighting + soft architectural shadows */}
      <ambientLight intensity={0.78} color="#fff7e8" />
      <hemisphereLight args={['#fffaf0', '#70826d', 0.45]} />
      <directionalLight
        position={[48, 72, 36]}
        intensity={1.45}
        color="#fff4e0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={10}
        shadow-camera-far={200}
        shadow-camera-left={-85}
        shadow-camera-right={85}
        shadow-camera-top={75}
        shadow-camera-bottom={-75}
        shadow-bias={-0.0005}
      />

      {/* Base Terrain & Roads */}
      <Terrain />
      <Roads />

      {/* 5 Iconic Xalapa Zones */}
      <CentroZone
        onSelectZone={onSelectZone}
        isSelected={activeZone === 'centro'}
      />
      <XalliticZone
        onSelectZone={onSelectZone}
        isSelected={activeZone === 'xallitic'}
      />
      <LosLagosZone
        onSelectZone={onSelectZone}
        isSelected={activeZone === 'lagos'}
      />
      <ZonaUVZone
        onSelectZone={onSelectZone}
        isSelected={activeZone === 'uv'}
      />
      <TecajetesZone
        onSelectZone={onSelectZone}
        isSelected={activeZone === 'tecajetes'}
      />

      {/* Instanced Foliage, Generic City Blocks, Streetlights & GTA-2 Traffic */}
      <InstancedWorld />
      <InstancedTraffic />

      {/* Floating Interactive Zone Markers */}
      <ZoneMarkers activeZone={activeZone} onSelectZone={onSelectZone} />

      {/* MapControls & Smooth Camera Lerp */}
      <CameraRig
        activeZone={activeZone}
        transitionTrigger={transitionTrigger}
      />
    </Canvas>
  );
}
