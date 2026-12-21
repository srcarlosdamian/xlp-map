import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { NearCoordinates } from 'react-three-map/maplibre';
import type { ThreeEvent } from '@react-three/fiber';
import type { ZoneId } from '../../data/xalapaZones';
import { extractNormalizedParts, modelUrl } from '../../utils/gltfInstancing';

const CHURCH_URL = modelUrl('church.glb');
const GAZEBO_URL = modelUrl('gazebo.glb');
const GRANDSTAND_URL = modelUrl('grandstand.glb');
const KIOSK_URL = modelUrl('kiosk.glb');

function GltfModel({
  scene,
  heightMeters,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: {
  scene: THREE.Object3D;
  heightMeters: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const parts = useMemo(
    () => extractNormalizedParts(scene, heightMeters),
    [scene, heightMeters]
  );

  return (
    <group position={position} rotation={rotation}>
      {parts.map((p, i) => (
        <mesh key={i} geometry={p.geometry} material={p.material} />
      ))}
    </group>
  );
}

import * as THREE from 'three';

interface HeroLandmarks3DProps {
  activeZone: ZoneId;
  onSelectZone: (id: ZoneId) => void;
}

export function HeroLandmarks3D({
  activeZone,
  onSelectZone,
}: HeroLandmarks3DProps) {
  const churchGltf = useGLTF(CHURCH_URL);
  const gazeboGltf = useGLTF(GAZEBO_URL);
  const grandstandGltf = useGLTF(GRANDSTAND_URL);
  const kioskGltf = useGLTF(KIOSK_URL);

  const selectHandler = (zone: ZoneId) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelectZone(zone);
  };

  // Parabolic roof ribs for Estadio Xalapeño Heriberto Jara Corona (1925 architecture)
  const stadiumRibs = useMemo(() => {
    const count = 13;
    return Array.from({ length: count }, (_, i) => {
      const zOffset = -48 + (i / (count - 1)) * 96;
      return zOffset;
    });
  }, []);

  return (
    <group>
      {/* 1. ZONA CENTRO: Catedral Metropolitana, Parque Juárez & Palacio de Gobierno */}
      {/* Catedral Metropolitana de Xalapa (Inmaculada Concepción) */}
      <NearCoordinates
        longitude={-96.922924}
        latitude={19.527812}
        altitude={0}
      >
        <group
          rotation={[0, -0.14, 0]}
          onClick={selectHandler('centro')}
        >
          <GltfModel
            scene={churchGltf.scene}
            heightMeters={28}
            rotation={[0, Math.PI, 0]}
          />
          {/* Iconic single completed West Neo-Gothic Clock/Bell Tower + Tiled Dome */}
          <mesh position={[-9.5, 19, 14]}>
            <boxGeometry args={[6.8, 38, 6.8]} />
            <meshStandardMaterial color="#f3ede0" roughness={0.78} />
          </mesh>
          <mesh position={[-9.5, 41.5, 14]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[4.6, 7.5, 4]} />
            <meshStandardMaterial color="#b85d3b" roughness={0.72} />
          </mesh>
          {/* Shorter unfinished East Bell Tower (characteristic of Xalapa's Cathedral!) */}
          <mesh position={[9.5, 11.5, 14]}>
            <boxGeometry args={[6.6, 23, 6.6]} />
            <meshStandardMaterial color="#eee6d6" roughness={0.8} />
          </mesh>
        </group>
      </NearCoordinates>

      {/* Parque Juárez: Elevated Mirador Terrace, Balustrade & Central Kiosk */}
      <NearCoordinates
        longitude={-96.923772}
        latitude={19.526395}
        altitude={0}
      >
        <group onClick={selectHandler('centro')}>
          {/* Stone Mirador Esplanade */}
          <mesh position={[0, 1.1, 0]}>
            <boxGeometry args={[92, 2.2, 74]} />
            <meshStandardMaterial color="#ded5c4" roughness={0.88} />
          </mesh>
          {/* Neoclassical Southern Mirador Balustrade */}
          <mesh position={[0, 2.8, 36]}>
            <boxGeometry args={[90, 1.3, 1.4]} />
            <meshStandardMaterial color="#f6f1e7" roughness={0.78} />
          </mesh>
          {/* Parque Juárez Quiosco / Ágora Gazebo (GLB) */}
          <GltfModel
            scene={gazeboGltf.scene}
            heightMeters={9.5}
            position={[0, 2.2, 4]}
          />
          <GltfModel
            scene={kioskGltf.scene}
            heightMeters={6.2}
            position={[-28, 2.2, -14]}
          />
        </group>
      </NearCoordinates>

      {/* Palacio de Gobierno de Veracruz (Neoclassical Quarry-Stone Portico facing Enríquez) */}
      <NearCoordinates
        longitude={-96.92255}
        latitude={19.52702}
        altitude={0}
      >
        <group rotation={[0, -0.13, 0]} onClick={selectHandler('centro')}>
          <mesh position={[0, 8.5, 0]}>
            <boxGeometry args={[86, 17, 36]} />
            <meshStandardMaterial color="#ebe2d1" roughness={0.82} />
          </mesh>
          <mesh position={[0, 17.6, 0]}>
            <boxGeometry args={[88, 1.4, 38]} />
            <meshStandardMaterial
              color={activeZone === 'centro' ? '#c96842' : '#b85d3b'}
              roughness={0.76}
            />
          </mesh>
          {/* Colonnade arches facing Calle Enríquez */}
          {[-34, -24, -14, -4, 4, 14, 24, 34].map((x) => (
            <mesh key={x} position={[x, 6.5, -18.4]}>
              <boxGeometry args={[2.2, 13, 1.5]} />
              <meshStandardMaterial color="#f7f2e8" roughness={0.76} />
            </mesh>
          ))}
        </group>
      </NearCoordinates>

      {/* 2. BARRIO DE XALLITIC: Puente de Arcos (Calle Dr. Rafael Lucio) & Plazuela Hundida */}
      <NearCoordinates
        longitude={-96.922502}
        latitude={19.531536}
        altitude={0}
      >
        <group onClick={selectHandler('xallitic')}>
          {/* Sunken Plazuela Courtyard along Calle Francisco I. Madero */}
          <mesh position={[8, 0.25, 0]}>
            <boxGeometry args={[56, 0.5, 42]} />
            <meshStandardMaterial color="#d7c6ae" roughness={0.9} />
          </mesh>
          {/* Historic Lavaderos de Xallitic (tiled gable roof & washbasins) */}
          <group position={[24, 0.5, -11]}>
            <mesh position={[0, 2.2, 0]}>
              <boxGeometry args={[18, 0.4, 7.5]} />
              <meshStandardMaterial color="#b85d3b" roughness={0.78} />
            </mesh>
            {[-7, -2.3, 2.3, 7].map((lx) => (
              <mesh key={lx} position={[lx, 1.1, 0]}>
                <boxGeometry args={[1.4, 1.6, 4.2]} />
                <meshStandardMaterial color="#e6dfd2" roughness={0.85} />
              </mesh>
            ))}
          </group>

          {/* Monumental Puente de Xallitic (North-South Viaduct along Calle Dr. Rafael Lucio) */}
          <group position={[0, 0, 0]}>
            {/* Elevated Roadway Deck at +6.2m */}
            <mesh position={[0, 6.0, 0]}>
              <boxGeometry args={[11.5, 0.9, 68]} />
              <meshStandardMaterial color="#52575c" roughness={0.86} />
            </mesh>
            {/* Colonial Stone Parapets */}
            <mesh position={[-5.4, 7.0, 0]}>
              <boxGeometry args={[0.8, 1.3, 68]} />
              <meshStandardMaterial
                color={activeZone === 'xallitic' ? '#d98850' : '#efe6d6'}
                roughness={0.8}
              />
            </mesh>
            <mesh position={[5.4, 7.0, 0]}>
              <boxGeometry args={[0.8, 1.3, 68]} />
              <meshStandardMaterial
                color={activeZone === 'xallitic' ? '#d98850' : '#efe6d6'}
                roughness={0.8}
              />
            </mesh>
            {/* Stone Viaduct Piers forming Xallitic's famous arches */}
            {[-24, -12, 0, 12, 24].map((pz) => (
              <mesh key={pz} position={[0, 3.0, pz]}>
                <boxGeometry args={[10.8, 6.0, 3.6]} />
                <meshStandardMaterial color="#e2d7c3" roughness={0.85} />
              </mesh>
            ))}
          </group>
        </group>
      </NearCoordinates>

      {/* 3. PASEO DE LOS LAGOS (EL DIQUE): Casa del Lago, Puentes Peatonales & Quioscos */}
      <NearCoordinates
        longitude={-96.924079}
        latitude={19.522995}
        altitude={0}
      >
        <group onClick={selectHandler('lagos')}>
          {/* Subtle Central Water Fountain Jet Ring */}
          <mesh position={[0, 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[3.5, 5.2, 24]} />
            <meshStandardMaterial color="#a6dce6" roughness={0.2} />
          </mesh>
          {/* Pedestrian Arch Bridge at Paseo de los Lagos */}
          <group position={[-42, 1.4, -36]} rotation={[0, 0.55, 0]}>
            <mesh>
              <boxGeometry args={[26, 0.8, 4.5]} />
              <meshStandardMaterial
                color={activeZone === 'lagos' ? '#c97a40' : '#b56a43'}
                roughness={0.8}
              />
            </mesh>
            <mesh position={[0, 0.9, 2.0]}>
              <boxGeometry args={[26, 1.0, 0.35]} />
              <meshStandardMaterial color="#f2ece0" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.9, -2.0]}>
              <boxGeometry args={[26, 1.0, 0.35]} />
              <meshStandardMaterial color="#f2ece0" roughness={0.8} />
            </mesh>
          </group>
          {/* Lakeside Cultural Gazebo & Kiosk GLBs */}
          <GltfModel
            scene={gazeboGltf.scene}
            heightMeters={8.5}
            position={[-22, 0, -78]}
          />
          <GltfModel
            scene={kioskGltf.scene}
            heightMeters={6.5}
            position={[68, 0, 52]}
          />
        </group>
      </NearCoordinates>

      {/* Puente entre Primer y Segundo Lago (El Dique) */}
      <NearCoordinates
        longitude={-96.92255}
        latitude={19.52155}
        altitude={0}
      >
        <group rotation={[0, -0.65, 0]} onClick={selectHandler('lagos')}>
          <mesh position={[0, 1.5, 0]}>
            <boxGeometry args={[32, 0.9, 5.2]} />
            <meshStandardMaterial color="#b86b43" roughness={0.8} />
          </mesh>
          <GltfModel
            scene={gazeboGltf.scene}
            heightMeters={7.8}
            position={[22, 0, 8]}
          />
        </group>
      </NearCoordinates>

      {/* 4. ZONA UV: Estadio Xalapeño "Heriberto Jara Corona", Canchas UV & USBI */}
      <NearCoordinates
        longitude={-96.91882}
        latitude={19.519552}
        altitude={0}
      >
        <group rotation={[0, -0.32, 0]} onClick={selectHandler('uv')}>
          {/* 8-Lane Terracotta Athletics Oval */}
          <mesh
            position={[0, 0.35, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[1, 1.48, 1]}
          >
            <circleGeometry args={[52, 36]} />
            <meshStandardMaterial color="#c46644" roughness={0.86} />
          </mesh>
          {/* Infield Emerald Football Pitch */}
          <mesh
            position={[0, 0.55, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[1, 1.52, 1]}
          >
            <circleGeometry args={[36, 32]} />
            <meshStandardMaterial color="#3f7d4c" roughness={0.9} />
          </mesh>

          {/* East Bleachers using real Grandstand GLBs */}
          {[-34, 0, 34].map((gz) => (
            <GltfModel
              key={gz}
              scene={grandstandGltf.scene}
              heightMeters={9.5}
              position={[48, 0, gz]}
              rotation={[0, -Math.PI / 2, 0]}
            />
          ))}

          {/* Monumental West Grandstand & Famous 1925 Parabolic Cantilevered Arch Roof */}
          <mesh position={[-48, 5.5, 0]}>
            <boxGeometry args={[14, 11, 108]} />
            <meshStandardMaterial color="#eae2d3" roughness={0.82} />
          </mesh>
          {/* Cantilevered Concrete Canopy */}
          <mesh position={[-42, 14.5, 0]} rotation={[0, 0, -0.14]}>
            <boxGeometry args={[22, 1.1, 110]} />
            <meshStandardMaterial
              color={activeZone === 'uv' ? '#e59a6d' : '#f6f1e7'}
              roughness={0.74}
            />
          </mesh>
          {/* Signature Curved Parabolic Structural Ribs */}
          {stadiumRibs.map((rz, idx) => (
            <group key={idx} position={[-49, 0, rz]}>
              <mesh position={[-3, 8.5, 0]}>
                <boxGeometry args={[2.2, 17, 1.8]} />
                <meshStandardMaterial color="#f5efe4" roughness={0.75} />
              </mesh>
              <mesh position={[7, 16.0, 0]} rotation={[0, 0, -0.18]}>
                <boxGeometry args={[22, 2.0, 1.8]} />
                <meshStandardMaterial color="#faf6ee" roughness={0.72} />
              </mesh>
            </group>
          ))}
        </group>
      </NearCoordinates>

      {/* Biblioteca USBI & Canchas Deportivas UV */}
      <NearCoordinates
        longitude={-96.916194}
        latitude={19.510157}
        altitude={0}
      >
        <group onClick={selectHandler('uv')}>
          {/* Stepped USBI Library Rotunda */}
          <mesh position={[0, 6, 0]}>
            <cylinderGeometry args={[28, 32, 12, 20]} />
            <meshStandardMaterial color="#efe8da" roughness={0.78} />
          </mesh>
          <mesh position={[0, 13.5, 0]}>
            <cylinderGeometry args={[18, 22, 4.5, 20]} />
            <meshStandardMaterial color="#2f6b55" roughness={0.72} />
          </mesh>
        </group>
      </NearCoordinates>

      <NearCoordinates
        longitude={-96.91685}
        latitude={19.5149}
        altitude={0}
      >
        <group onClick={selectHandler('uv')}>
          <GltfModel
            scene={grandstandGltf.scene}
            heightMeters={7.5}
            position={[-18, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
          />
          <GltfModel
            scene={grandstandGltf.scene}
            heightMeters={7.5}
            position={[18, 0, 0]}
            rotation={[0, -Math.PI / 2, 0]}
          />
        </group>
      </NearCoordinates>

      {/* 5. PARQUE LOS TECAJETES: Acueducto, Estanques de Manantial & Pabellones */}
      <NearCoordinates
        longitude={-96.930444}
        latitude={19.531725}
        altitude={0}
      >
        <group rotation={[0, 0.45, 0]} onClick={selectHandler('tecajetes')}>
          {/* Spring-fed Turquoise Water Channels */}
          <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[22, 75]} />
            <meshStandardMaterial color="#38858c" roughness={0.18} />
          </mesh>
          {/* Historic Stone Aqueduct Arches inside Los Tecajetes */}
          {[-24, -12, 0, 12, 24].map((az) => (
            <group key={az} position={[-14, 0, az]}>
              <mesh position={[0, 3.5, 0]}>
                <boxGeometry args={[2.2, 7, 2.8]} />
                <meshStandardMaterial color="#cbbca4" roughness={0.88} />
              </mesh>
            </group>
          ))}
          <mesh position={[-14, 7.2, 0]}>
            <boxGeometry args={[2.6, 1.4, 60]} />
            <meshStandardMaterial
              color={activeZone === 'tecajetes' ? '#c97a40' : '#d8cab4'}
              roughness={0.84}
            />
          </mesh>
          {/* Forest Pavilions (GLB) */}
          <GltfModel
            scene={gazeboGltf.scene}
            heightMeters={8.5}
            position={[16, 0, -14]}
          />
          <GltfModel
            scene={kioskGltf.scene}
            heightMeters={6.5}
            position={[14, 0, 18]}
          />
        </group>
      </NearCoordinates>
    </group>
  );
}

useGLTF.preload(CHURCH_URL);
useGLTF.preload(GAZEBO_URL);
useGLTF.preload(GRANDSTAND_URL);
useGLTF.preload(KIOSK_URL);
