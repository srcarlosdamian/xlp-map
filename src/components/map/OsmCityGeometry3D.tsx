import { useMemo } from 'react';
import * as THREE from 'three';
import { coordsToVector3 } from 'react-three-map/maplibre';
import { XALAPA_ORIGIN } from '../../data/xalapaRealGeo';
import contoursGeo from '../../data/geo/contours.json';
import landuseGeo from '../../data/geo/landuse.json';
import waterGeo from '../../data/geo/water.json';
import roadsGeo from '../../data/geo/roads.json';
import buildingsGeo from '../../data/geo/buildings.json';

interface RawFeature {
  properties: Record<string, unknown>;
  geometry: {
    type: string;
    coordinates: unknown;
  };
}

function projectLngLat(lng: number, lat: number): [number, number] {
  const [x, , z] = coordsToVector3(
    { longitude: lng, latitude: lat, altitude: 0 },
    XALAPA_ORIGIN
  );
  return [x, z];
}

/**
 * Triangulates 2D polygon rings (with optional holes) on the XZ ground plane at height `y`
 * with per-vertex RGB colors into shared position/color/index arrays.
 */
function appendPolygonXZ(
  rings: number[][][],
  y: number,
  colorHex: string,
  positions: number[],
  colors: number[],
  indices: number[]
) {
  if (!rings || rings.length === 0 || rings[0].length < 3) return;

  const c = new THREE.Color(colorHex);
  const contour: THREE.Vector2[] = [];
  for (let i = 0; i < rings[0].length - 1; i++) {
    const [x, z] = projectLngLat(rings[0][i][0], rings[0][i][1]);
    contour.push(new THREE.Vector2(x, z));
  }
  if (contour.length < 3) return;

  const holes: THREE.Vector2[][] = [];
  for (let h = 1; h < rings.length; h++) {
    const holePts: THREE.Vector2[] = [];
    for (let i = 0; i < rings[h].length - 1; i++) {
      const [x, z] = projectLngLat(rings[h][i][0], rings[h][i][1]);
      holePts.push(new THREE.Vector2(x, z));
    }
    if (holePts.length >= 3) holes.push(holePts);
  }

  const allPts: THREE.Vector2[] = [...contour];
  for (const h of holes) allPts.push(...h);

  const faces = THREE.ShapeUtils.triangulateShape(contour, holes);
  if (faces.length === 0) return;

  const baseIdx = positions.length / 3;
  for (const pt of allPts) {
    positions.push(pt.x, y, pt.y);
    colors.push(c.r, c.g, c.b);
  }
  for (const [a, b, d] of faces) {
    // Flip winding if needed so normal points +Y (up)
    const ax = allPts[a].x,
      az = allPts[a].y;
    const bx = allPts[b].x,
      bz = allPts[b].y;
    const dx = allPts[d].x,
      dz = allPts[d].y;
    const crossY = (bx - ax) * (dz - az) - (bz - az) * (dx - ax);
    if (crossY < 0) {
      indices.push(baseIdx + a, baseIdx + b, baseIdx + d);
    } else {
      indices.push(baseIdx + a, baseIdx + d, baseIdx + b);
    }
  }
}

/**
 * Extrudes a 2D polygon footprint vertically from y=0 to y=height with flat-shaded walls + roof
 * into shared position/normal/color arrays (non-indexed for crisp architectural low-poly normals).
 */
function appendExtrudedBuilding(
  rings: number[][][],
  height: number,
  wallHex: string,
  roofHex: string,
  positions: number[],
  normals: number[],
  colors: number[]
) {
  if (!rings || rings.length === 0 || rings[0].length < 4) return;

  const wallColor = new THREE.Color(wallHex);
  const roofColor = new THREE.Color(roofHex);

  const outer: [number, number][] = [];
  for (let i = 0; i < rings[0].length - 1; i++) {
    outer.push(projectLngLat(rings[0][i][0], rings[0][i][1]));
  }
  if (outer.length < 3) return;

  // Ensure consistent signed area so wall normals always face outward
  let signedArea = 0;
  for (let i = 0; i < outer.length; i++) {
    const [x1, z1] = outer[i];
    const [x2, z2] = outer[(i + 1) % outer.length];
    signedArea += x1 * z2 - x2 * z1;
  }
  if (signedArea < 0) outer.reverse();

  // 1. Vertical walls (CCW outward-facing triangles on Three.js right-handed XZ plane)
  for (let i = 0; i < outer.length; i++) {
    const [x1, z1] = outer[i];
    const [x2, z2] = outer[(i + 1) % outer.length];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    // Outward normal for signedArea > 0 in (X right, Z down/south)
    const nx = -dz / len;
    const nz = dx / len;

    positions.push(
      x1, 0, z1,
      x1, height, z1,
      x2, height, z2,
      x1, 0, z1,
      x2, height, z2,
      x2, 0, z2
    );
    for (let k = 0; k < 6; k++) {
      normals.push(nx, 0, nz);
      colors.push(wallColor.r, wallColor.g, wallColor.b);
    }
  }

  // 2. Roof cap
  const contourVec = outer.map(([x, z]) => new THREE.Vector2(x, z));
  const faces = THREE.ShapeUtils.triangulateShape(contourVec, []);
  for (const [a, b, d] of faces) {
    const pa = outer[a];
    const pb = outer[b];
    const pd = outer[d];
    const crossY =
      (pb[0] - pa[0]) * (pd[1] - pa[1]) - (pb[1] - pa[1]) * (pd[0] - pa[0]);
    if (crossY < 0) {
      positions.push(pa[0], height, pa[1], pb[0], height, pb[1], pd[0], height, pd[1]);
    } else {
      positions.push(pa[0], height, pa[1], pd[0], height, pd[1], pb[0], height, pb[1]);
    }
    for (let k = 0; k < 3; k++) {
      normals.push(0, 1, 0);
      colors.push(roofColor.r, roofColor.g, roofColor.b);
    }
  }
}

/**
 * Appends a flat 2D polyline ribbon on the XZ plane at height `y` with mitered/beveled segments.
 */
function appendPolylineRibbon(
  coords: number[][],
  widthMeters: number,
  y: number,
  colorHex: string,
  positions: number[],
  colors: number[],
  indices: number[]
) {
  if (coords.length < 2) return;
  const c = new THREE.Color(colorHex);
  const halfW = widthMeters * 0.5;
  const pts = coords.map(([lng, lat]) => projectLngLat(lng, lat));

  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i];
    const [x2, z2] = pts[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.1) continue;

    // Extend slightly at segment ends so corners overlap cleanly with no gaps
    const ux = dx / len;
    const uz = dz / len;
    const nx = -uz * halfW;
    const nz = ux * halfW;
    const ext = Math.min(halfW * 0.65, len * 0.25);

    const sx1 = x1 - ux * ext;
    const sz1 = z1 - uz * ext;
    const sx2 = x2 + ux * ext;
    const sz2 = z2 + uz * ext;

    const base = positions.length / 3;
    positions.push(
      sx1 - nx, y, sz1 - nz,
      sx1 + nx, y, sz1 + nz,
      sx2 + nx, y, sz2 + nz,
      sx2 - nx, y, sz2 - nz
    );
    for (let k = 0; k < 4; k++) {
      colors.push(c.r, c.g, c.b);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
}

function buildIndexedColorGeo(
  positions: number[],
  colors: number[],
  indices: number[]
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Renders the complete OpenStreetMap cartography of Xalapa (1,947 streets,
 * 1,558 3D buildings, 178 parks/pitches, 11 real Paseo de los Lagos/USBI/Tecajetes
 * lakes, and 13 SRTM DEM topographic contours) directly in Three.js in 6 merged
 * GPU draw calls — 100% immune to MapLibre blob-worker restrictions.
 */
export function OsmCityGeometry3D() {
  const { landGeo, waterGeo3D, roadGeo, buildingGeo, contourGeo } = useMemo(() => {
    // 1. Landuse (Parks, Woods, Gardens, Campuses, Pitches, Tracks)
    const landPos: number[] = [];
    const landCol: number[] = [];
    const landIdx: number[] = [];

    for (const feat of (landuseGeo as { features: RawFeature[] }).features) {
      const kind = String(feat.properties.kind || '');
      let hex = '#4a7a53';
      let y = 0.05;
      if (kind === 'wood' || kind === 'forest' || kind === 'nature_reserve') {
        hex = '#3a6644';
        y = 0.04;
      } else if (kind === 'garden') {
        hex = '#58875f';
        y = 0.06;
      } else if (kind === 'university' || kind === 'school' || kind === 'cemetery') {
        hex = '#ddd5c3';
        y = 0.03;
      } else if (kind === 'pitch' || kind === 'stadium') {
        hex = '#458255';
        y = 0.08;
      } else if (kind === 'track') {
        hex = '#c46a47';
        y = 0.07;
      }

      const g = feat.geometry;
      if (g.type === 'Polygon') {
        appendPolygonXZ(g.coordinates as number[][][], y, hex, landPos, landCol, landIdx);
      } else if (g.type === 'MultiPolygon') {
        for (const poly of g.coordinates as number[][][][]) {
          appendPolygonXZ(poly, y, hex, landPos, landCol, landIdx);
        }
      }
    }

    // 2. Water Bodies (Paseo de los Lagos, Lago USBI, Parque Los Tecajetes)
    const waterPos: number[] = [];
    const waterCol: number[] = [];
    const waterIdx: number[] = [];

    for (const feat of (waterGeo as { features: RawFeature[] }).features) {
      const g = feat.geometry;
      if (g.type === 'Polygon') {
        appendPolygonXZ(
          g.coordinates as number[][][],
          0.1,
          '#2b7485',
          waterPos,
          waterCol,
          waterIdx
        );
      } else if (g.type === 'MultiPolygon') {
        for (const poly of g.coordinates as number[][][][]) {
          appendPolygonXZ(poly, 0.1, '#2b7485', waterPos, waterCol, waterIdx);
        }
      }
    }

    // 3. Topographic DEM Contour Lines (every 12m of real Xalapa elevation)
    const contPos: number[] = [];
    const contCol: number[] = [];
    const contIdx: number[] = [];
    for (const feat of (contoursGeo as { features: RawFeature[] }).features) {
      const major = Number(feat.properties.major) === 1;
      const lines = feat.geometry.coordinates as number[][][];
      for (const line of lines) {
        appendPolylineRibbon(
          line,
          major ? 2.4 : 1.3,
          0.02,
          major ? '#c4b69e' : '#d6cbb8',
          contPos,
          contCol,
          contIdx
        );
      }
    }

    // 4. Real OpenStreetMap Road Network (1,947 streets: sidewalks + asphalt)
    const roadPos: number[] = [];
    const roadCol: number[] = [];
    const roadIdx: number[] = [];

    const roadFeats = (roadsGeo as { features: RawFeature[] }).features;
    // Pass A: Warm stone sidewalk casings
    for (const feat of roadFeats) {
      const tier = String(feat.properties.tier || 'minor');
      if (tier === 'pedestrian') continue;
      const casingWidth =
        tier === 'primary' ? 14.5 : tier === 'secondary' ? 11.2 : 8.2;
      appendPolylineRibbon(
        feat.geometry.coordinates as number[][],
        casingWidth,
        0.11,
        '#cbc1b0',
        roadPos,
        roadCol,
        roadIdx
      );
    }
    // Pass B: Warm slate-charcoal asphalt & terracotta pedestrian walkways
    for (const feat of roadFeats) {
      const tier = String(feat.properties.tier || 'minor');
      const coords = feat.geometry.coordinates as number[][];
      if (tier === 'pedestrian') {
        appendPolylineRibbon(coords, 3.2, 0.13, '#c88d5c', roadPos, roadCol, roadIdx);
      } else {
        const width =
          tier === 'primary' ? 11.2 : tier === 'secondary' ? 8.4 : 5.8;
        const asphalt =
          tier === 'primary'
            ? '#4a4f54'
            : tier === 'secondary'
              ? '#5d6369'
              : '#72777d';
        const y = tier === 'primary' ? 0.16 : tier === 'secondary' ? 0.15 : 0.14;
        appendPolylineRibbon(coords, width, y, asphalt, roadPos, roadCol, roadIdx);
      }
    }

    // 5. Real 3D Extruded Xalapa Buildings (1,558 footprints with colonial terracotta/cream roofs)
    const bPos: number[] = [];
    const bNorm: number[] = [];
    const bCol: number[] = [];

    const ROOF_TINTS: Record<string, string> = {
      '#efe7d8': '#c46c48',
      '#e6d7c1': '#b85d3b',
      '#d9bfa3': '#a9583a',
      '#cb7f59': '#e8dfd0',
      '#c97e58': '#e8dfd0',
      '#f6f1e7': '#c97848',
      '#f5f0e6': '#c97848',
      '#dfc9af': '#b66341',
      '#dfc8ae': '#b66341',
      '#e8decb': '#b85d3b',
    };

    for (const feat of (buildingsGeo as { features: RawFeature[] }).features) {
      const h = Number(feat.properties.height) || 7.0;
      const wallHex = String(feat.properties.color || '#efe7d8');
      const roofHex = ROOF_TINTS[wallHex] || '#b85d3b';
      const g = feat.geometry;
      if (g.type === 'Polygon') {
        appendExtrudedBuilding(
          g.coordinates as number[][][],
          h,
          wallHex,
          roofHex,
          bPos,
          bNorm,
          bCol
        );
      } else if (g.type === 'MultiPolygon') {
        for (const poly of g.coordinates as number[][][][]) {
          appendExtrudedBuilding(poly, h, wallHex, roofHex, bPos, bNorm, bCol);
        }
      }
    }

    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
    bGeo.setAttribute('normal', new THREE.Float32BufferAttribute(bNorm, 3));
    bGeo.setAttribute('color', new THREE.Float32BufferAttribute(bCol, 3));

    return {
      contourGeo: buildIndexedColorGeo(contPos, contCol, contIdx),
      landGeo: buildIndexedColorGeo(landPos, landCol, landIdx),
      waterGeo3D: buildIndexedColorGeo(waterPos, waterCol, waterIdx),
      roadGeo: buildIndexedColorGeo(roadPos, roadCol, roadIdx),
      buildingGeo: bGeo,
    };
  }, []);

  return (
    <group>
      {/* Topographic DEM Contours */}
      <mesh geometry={contourGeo} frustumCulled={false}>
        <meshBasicMaterial vertexColors />
      </mesh>

      {/* Parks, Woods, Campuses & Sports Pitches */}
      <mesh geometry={landGeo} frustumCulled={false}>
        <meshStandardMaterial vertexColors roughness={0.92} metalness={0.02} />
      </mesh>

      {/* Paseo de los Lagos, USBI & Tecajetes Water Bodies */}
      <mesh geometry={waterGeo3D} frustumCulled={false}>
        <meshStandardMaterial
          vertexColors
          roughness={0.16}
          metalness={0.32}
        />
      </mesh>

      {/* Complete OpenStreetMap Road & Sidewalk Network */}
      <mesh geometry={roadGeo} frustumCulled={false}>
        <meshStandardMaterial vertexColors roughness={0.88} metalness={0.04} />
      </mesh>

      {/* 3D Extruded Xalapa Buildings with Terracotta & Cream Roofs */}
      <mesh geometry={buildingGeo} frustumCulled={false}>
        <meshStandardMaterial
          vertexColors
          roughness={0.82}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
