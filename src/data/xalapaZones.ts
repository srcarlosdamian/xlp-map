export type ZoneId =
  | 'overview'
  | 'centro'
  | 'xallitic'
  | 'lagos'
  | 'uv'
  | 'tecajetes';

export interface ZoneInfo {
  id: ZoneId;
  shortLabel: string;
  title: string;
  subtitle: string;
  elevation: string;
  description: string;
  highlights: string[];
  accentColor: string;
  markerPosition: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

export const XALAPA_ZONES: Record<ZoneId, ZoneInfo> = {
  overview: {
    id: 'overview',
    shortLabel: 'Vista General',
    title: 'Xalapa-Enríquez',
    subtitle: 'Ciudad de las Flores · Vista Panorámica',
    elevation: '1,360 – 1,460 m s.n.m.',
    description:
      'Mapa arquitectónico estilizado de los nodos más emblemáticos de Xalapa, conectado por sus avenidas principales sobre la topografía ondulada de la ciudad.',
    highlights: [
      'Zona Centro',
      'Barrio de Xallitic',
      'Paseo de los Lagos',
      'Zona UV',
      'Parque Los Tecajetes',
    ],
    accentColor: '#b85d3b',
    markerPosition: [0, 8, 0],
    cameraPosition: [0, 76, 60],
    cameraTarget: [0, 1, 3],
  },
  centro: {
    id: 'centro',
    shortLabel: 'Centro',
    title: 'Zona Centro Histórico',
    subtitle: 'Corazón Cívico y Arquitectónico',
    elevation: '1,460 m s.n.m. · Meseta Alta',
    description:
      'Asentado en la parte más alta del trazo urbano. Reúne la explanada arbolada del Parque Juárez, la fachada neoclásica del Palacio de Gobierno, la Catedral Metropolitana y el paso vibrante de la calle Enríquez.',
    highlights: [
      'Parque Juárez',
      'Palacio de Gobierno',
      'Catedral Metropolitana',
      'Calle Enríquez',
    ],
    accentColor: '#b85d3b',
    markerPosition: [-10, 9.5, -20],
    cameraPosition: [-10, 25, -2],
    cameraTarget: [-10, 3.2, -20],
  },
  xallitic: {
    id: 'xallitic',
    shortLabel: 'Xallitic',
    title: 'Barrio de Xallitic',
    subtitle: 'Puente Elevado y Plaza Hundida',
    elevation: '1,410 m s.n.m. · Hondonada',
    description:
      'Uno de los barrios fundacionales más pintorescos. Su icónico puente de arcos cruza por encima de una plaza hundida de piedra y terracota con fuente central y escalinatas tradicionales.',
    highlights: [
      'Puente de Xallitic',
      'Plaza Hundida',
      'Fuente Central',
      'Escalinatas de Piedra',
    ],
    accentColor: '#c97a40',
    markerPosition: [24, 8.2, -18],
    cameraPosition: [24, 22, -1],
    cameraTarget: [24, 1.8, -18],
  },
  lagos: {
    id: 'lagos',
    shortLabel: 'Los Lagos',
    title: 'Paseo de los Lagos',
    subtitle: 'Cuerpos de Agua y Áreas Verdes',
    elevation: '1,365 m s.n.m. · Valle Bajo',
    description:
      'Un respiro natural en la parte baja de la ciudad. Tres espejos de agua escalonados rodeados de andadores, puentes peatonales arqueados y frondosos jardines.',
    highlights: [
      'Lagos Escalonados',
      'Puentes Peatonales',
      'Andadores Arbolados',
    ],
    accentColor: '#3b7a6c',
    markerPosition: [16, 6.8, 18],
    cameraPosition: [16, 26, 38],
    cameraTarget: [16, 0.2, 18],
  },
  uv: {
    id: 'uv',
    shortLabel: 'Zona UV',
    title: 'Zona Universitaria (UV)',
    subtitle: 'Estadio Xalapeño, USBI y Deporte',
    elevation: '1,385 m s.n.m. · Campus Sur',
    description:
      'Polo cultural, académico y deportivo. Destaca la monumental estructura de arcos parabólicos del Estadio Xalapeño "Heriberto Jara Corona", junto al complejo USBI y sus canchas deportivas.',
    highlights: [
      'Estadio Xalapeño',
      'Complejo USBI',
      'Canchas Deportivas',
      'Circuito Presidentes',
    ],
    accentColor: '#2f6b55',
    markerPosition: [-12, 8.2, 36],
    cameraPosition: [-12, 27, 56],
    cameraTarget: [-12, 1.2, 36],
  },
  tecajetes: {
    id: 'tecajetes',
    shortLabel: 'Los Tecajetes',
    title: 'Parque Los Tecajetes',
    subtitle: 'Hondonada de Vegetación Exuberante',
    elevation: '1,395 m s.n.m. · Parque Hundido',
    description:
      'Antiguo banco de piedra transformado en un oasis hundido de bosque mesófilo. Muros de contención, senderos sinuosos, manantiales y una densa bóveda verde.',
    highlights: [
      'Cuenca Hundida',
      'Bosque Mesófilo',
      'Estanque y Manantial',
    ],
    accentColor: '#2d5e40',
    markerPosition: [-36, 7.2, -6],
    cameraPosition: [-36, 22, 12],
    cameraTarget: [-36, 0.6, -6],
  },
};

export const QUICK_SELECT_ZONES: ZoneId[] = [
  'overview',
  'centro',
  'xallitic',
  'lagos',
  'uv',
  'tecajetes',
];

/**
 * Computes the stylized topographic height (Y) at world coordinate (x, z).
 * Models Xalapa's signature elevation:
 * - High plateau in Centro (-10, -20) around y = 3.2
 * - Drops into Xallitic's sunken plaza (24, -18) around y = 0.8
 * - Drops into Los Tecajetes' sunken basin (-36, -6) around y = 0.4
 * - Slopes down toward Paseo de los Lagos (16, 18) around y = 0.0
 * - Gentle shelf for Zona UV (-12, 36) around y = 1.0
 */
export function getTerrainHeight(x: number, z: number): number {
  // Base gentle north-to-south slope (north is higher in Xalapa)
  const northSlope = Math.max(0, Math.min(2.6, (-z + 20) * 0.042));

  // Centro high plateau boost
  const dCentro = Math.hypot((x + 10) / 22, (z + 20) / 16);
  const centroBoost = 1.65 * Math.exp(-dCentro * dCentro * 1.4);

  // Xallitic sunken plaza depression
  const dXallitic = Math.hypot((x - 24) / 7.5, (z + 18) / 7.5);
  const xalliticDip = -1.65 * Math.exp(-dXallitic * dXallitic * 1.6);

  // Los Tecajetes sunken park basin
  const dTecajetes = Math.hypot((x + 36) / 11, (z + 6) / 10);
  const tecajetesDip = -1.45 * Math.exp(-dTecajetes * dTecajetes * 1.5);

  // Paseo de los Lagos low valley
  const dLagos = Math.hypot((x - 16) / 18, (z - 18) / 16);
  const lagosDip = -0.85 * Math.exp(-dLagos * dLagos * 1.2);

  // Zona UV level terrace
  const dUV = Math.hypot((x + 12) / 20, (z - 36) / 15);
  const uvShelf = 0.65 * Math.exp(-dUV * dUV * 1.4);

  // Subtle organic undulation
  const undulation =
    0.12 * Math.sin(x * 0.07) * Math.cos(z * 0.07) +
    0.06 * Math.sin(x * 0.14 + z * 0.1);

  return Math.max(
    -0.25,
    northSlope + centroBoost + xalliticDip + tecajetesDip + lagosDip + uvShelf + undulation
  );
}
