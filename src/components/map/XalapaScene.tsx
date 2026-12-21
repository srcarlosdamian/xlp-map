import { Suspense, useEffect, useMemo, useRef } from 'react';
import Map, { Marker, type MapRef } from 'react-map-gl/maplibre';
import { Canvas } from 'react-three-map/maplibre';
import type { StyleSpecification } from 'maplibre-gl';
import {
  MARKER_ZONE_IDS,
  XALAPA_ZONES,
  type ZoneId,
} from '../../data/xalapaZones';
import { XALAPA_ORIGIN } from '../../data/xalapaRealGeo';
import { OsmCityGeometry3D } from './OsmCityGeometry3D';
import { HeroLandmarks3D } from './HeroLandmarks3D';
import { InstancedGltfTrees } from './InstancedGltfTrees';
import { InstancedGltfProps } from './InstancedGltfProps';
import { RealRoadTraffic } from './RealRoadTraffic';

const BASE_MAPLIBRE_STYLE: StyleSpecification = {
  version: 8,
  name: 'Xalapa Base Canvas',
  sources: {},
  layers: [
    {
      id: 'background',
      type: 'background',
      paint: {
        'background-color': '#e8e0d0',
      },
    },
  ],
};

const AVENUE_LABELS: { name: string; lng: number; lat: number }[] = [
  { name: 'Av. Manuel Ávila Camacho', lng: -96.9284, lat: 19.5293 },
  { name: 'Calle J. de la Luz Enríquez', lng: -96.9203, lat: 19.52768 },
  { name: 'Calle Dr. Rafael Lucio', lng: -96.92242, lat: 19.5356 },
  { name: 'Circuito G. Aguirre Beltrán', lng: -96.9206, lat: 19.5186 },
  { name: 'Circuito Presidentes', lng: -96.9174, lat: 19.5148 },
];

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
  const mapRef = useRef<MapRef>(null);
  const mapStyle = useMemo(() => BASE_MAPLIBRE_STYLE, []);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const target = XALAPA_ZONES[activeZone].camera;
    mapRef.current?.flyTo({
      center: [target.longitude, target.latitude],
      zoom: target.zoom,
      pitch: target.pitch,
      bearing: target.bearing,
      duration: 1450,
      essential: true,
    });
  }, [activeZone, transitionTrigger]);

  return (
    <div className="h-full w-full">
      <Map
        ref={mapRef}
        initialViewState={XALAPA_ZONES.overview.camera}
        mapStyle={mapStyle}
        minZoom={13.8}
        maxZoom={18.6}
        minPitch={42}
        maxPitch={70}
        maxBounds={[-96.945, 19.503, -96.906, 19.542]}
        canvasContextAttributes={{ antialias: true }}
        attributionControl={false}
      >
        {/* Subtle Real Avenue Name Labels */}
        {AVENUE_LABELS.map((av) => (
          <Marker
            key={av.name}
            longitude={av.lng}
            latitude={av.lat}
            anchor="center"
          >
            <span className="pointer-events-none select-none whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#2c332f]/85 bg-[#f7f3eb]/80 shadow-2xs backdrop-blur-[2px]">
              {av.name}
            </span>
          </Marker>
        ))}

        {/* Interactive GPS Floating Markers for the 5 Emblematic Xalapa Zones */}
        {MARKER_ZONE_IDS.map((id) => {
          const zone = XALAPA_ZONES[id];
          const isSelected = activeZone === id;
          return (
            <Marker
              key={id}
              longitude={zone.coordinates[0]}
              latitude={zone.coordinates[1]}
              anchor="bottom"
            >
              <button
                id={`map-marker-${id}`}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectZone(id);
                }}
                className={`group flex flex-col items-center transition-transform duration-200 cursor-pointer ${
                  isSelected ? 'scale-110 z-30' : 'hover:scale-105 z-10'
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide shadow-md backdrop-blur-md transition-colors ${
                    isSelected
                      ? 'border-[#1f2421] bg-[#1f2421] text-[#f7f3eb]'
                      : 'border-white/80 bg-[#f7f3eb]/95 text-[#1f2421] group-hover:bg-white'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: zone.accentColor }}
                  />
                  <span>{zone.shortLabel}</span>
                </div>
                <span
                  className="h-2.5 w-0.5"
                  style={{ backgroundColor: zone.accentColor }}
                />
                <span
                  className="h-2 w-2 rounded-full ring-2 ring-white shadow-sm"
                  style={{ backgroundColor: zone.accentColor }}
                />
              </button>
            </Marker>
          );
        })}

        {/* Unified Three.js Custom Layer rendering OSM Cartography + 15 CC0 GLB Models with Shared Depth & Markers Always On Top */}
        <Canvas
          latitude={XALAPA_ORIGIN.latitude}
          longitude={XALAPA_ORIGIN.longitude}
          altitude={0}
          frameloop="demand"
        >
          <ambientLight intensity={1.05} color="#fff8eb" />
          <hemisphereLight args={['#fffaf0', '#6d7f6a', 0.75]} />
          <directionalLight
            position={[-220, 380, 190]}
            intensity={1.55}
            color="#fff1d8"
          />

          <OsmCityGeometry3D />

          <Suspense fallback={null}>
            <HeroLandmarks3D
              activeZone={activeZone}
              onSelectZone={onSelectZone}
            />
            <InstancedGltfTrees />
            <InstancedGltfProps />
            <RealRoadTraffic />
          </Suspense>
        </Canvas>
      </Map>

      {/* Clean OpenStreetMap Attribution Badge */}
      <div className="pointer-events-none fixed bottom-2 right-3 z-10 rounded-full bg-[#f7f3eb]/80 px-2.5 py-0.5 text-[10px] font-medium text-[#4a524d] backdrop-blur-sm">
        Datos cartográficos © OpenStreetMap · Modelos 3D CC0
      </div>
    </div>
  );
}
