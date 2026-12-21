export type ZoneId =
  | 'overview'
  | 'centro'
  | 'xallitic'
  | 'lagos'
  | 'uv'
  | 'tecajetes';

export interface ZoneCameraView {
  longitude: number;
  latitude: number;
  zoom: number;
  pitch: number;
  bearing: number;
}

export interface ZoneInfo {
  id: ZoneId;
  shortLabel: string;
  title: string;
  subtitle: string;
  elevation: string;
  addressRef: string;
  description: string;
  highlights: string[];
  accentColor: string;
  coordinates: [number, number]; // [lng, lat]
  camera: ZoneCameraView;
}

export const XALAPA_ZONES: Record<ZoneId, ZoneInfo> = {
  overview: {
    id: 'overview',
    shortLabel: 'Vista General',
    title: 'Xalapa-Enríquez, Veracruz',
    subtitle: 'Cartografía 3D Real · OpenStreetMap + Modelos GLB',
    elevation: '1,360 – 1,460 m s.n.m.',
    addressRef: 'Corredor Tecajetes · Centro · Xallitic · Los Lagos · Zona UV',
    description:
      'Mapa 3D interactivo sobre la traza urbana real de Xalapa. Explora sus desniveles, avenidas principales y monumentos emblemáticos con tráfico urbano en tiempo real.',
    highlights: [
      'Centro Histórico',
      'Barrio de Xallitic',
      'Paseo de los Lagos',
      'Zona UV / Estadio',
      'Parque Los Tecajetes',
    ],
    accentColor: '#b85d3b',
    coordinates: [-96.9234, 19.5242],
    camera: {
      longitude: -96.9232,
      latitude: 19.5238,
      zoom: 14.82,
      pitch: 58,
      bearing: -20,
    },
  },
  centro: {
    id: 'centro',
    shortLabel: 'Centro',
    title: 'Zona Centro Histórico',
    subtitle: 'Parque Juárez, Palacio de Gobierno y Catedral',
    elevation: '1,427 m s.n.m. · Meseta Central',
    addressRef: 'Calle Juan de la Luz Enríquez · Plaza Lerdo',
    description:
      'El corazón político e histórico de Xalapa. La calle Enríquez articula la terraza arbolada y mirador del Parque Juárez con la fachada neoclásica del Palacio de Gobierno, Plaza Lerdo y la Catedral Metropolitana.',
    highlights: [
      'Parque Juárez y Mirador',
      'Palacio de Gobierno',
      'Catedral Metropolitana',
      'Calle J. de la Luz Enríquez',
    ],
    accentColor: '#b85d3b',
    coordinates: [-96.92335, 19.52715],
    camera: {
      longitude: -96.92335,
      latitude: 19.5271,
      zoom: 16.95,
      pitch: 64,
      bearing: 20,
    },
  },
  xallitic: {
    id: 'xallitic',
    shortLabel: 'Xallitic',
    title: 'Barrio Mágico de Xallitic',
    subtitle: 'Puente de Arcos, Plazuela Hundida y Lavaderos',
    elevation: '1,412 m s.n.m. · Hondonada Histórica',
    addressRef: 'Calle Dr. Rafael Lucio sobre Francisco I. Madero',
    description:
      'Primer Barrio Mágico de Veracruz. El puente elevado de la calle Dr. Rafael Lucio cruza con monumentales arcos sobre la plazuela hundida de Francisco I. Madero y sus históricos lavaderos públicos.',
    highlights: [
      'Puente de Xallitic (Rafael Lucio)',
      'Plazuela Hundida (F. I. Madero)',
      'Lavaderos Tradicionales',
      'Escalinatas Coloniales',
    ],
    accentColor: '#c97a40',
    coordinates: [-96.9225, 19.53154],
    camera: {
      longitude: -96.92242,
      latitude: 19.5315,
      zoom: 17.65,
      pitch: 65,
      bearing: -36,
    },
  },
  lagos: {
    id: 'lagos',
    shortLabel: 'Los Lagos',
    title: 'Paseo de los Lagos (El Dique)',
    subtitle: 'Espejos de Agua, Casa del Lago y Andadores',
    elevation: '1,372 m s.n.m. · Valle de El Dique',
    addressRef: 'Barrio de El Dique · Circuito G. Aguirre Beltrán',
    description:
      'Antiguo embalse textil convertido en el paseo peatonal más emblemático de Xalapa. Cuerpos de agua escalonados rodeados de vegetación, puentes peatonales y el centro cultural Casa del Lago UV.',
    highlights: [
      'Lagos de El Dique',
      'Casa del Lago UV',
      'Puentes Peatonales',
      'Andadores Arbolados',
    ],
    accentColor: '#2e7283',
    coordinates: [-96.9234, 19.5222],
    camera: {
      longitude: -96.9231,
      latitude: 19.5219,
      zoom: 16.25,
      pitch: 63,
      bearing: -24,
    },
  },
  uv: {
    id: 'uv',
    shortLabel: 'Zona UV',
    title: 'Zona Universitaria (UV)',
    subtitle: 'Estadio Xalapeño, USBI y Campus Deportivo',
    elevation: '1,368 m s.n.m. · Lomas del Estadio / Campus CAD',
    addressRef: 'Circuito Gonzalo Aguirre Beltrán y Circuito Presidentes',
    description:
      'Epicentro universitario y deportivo de Xalapa. Destaca la cubierta parabólica en voladizo del histórico Estadio Xalapeño "Heriberto Jara Corona" (1925), conectada con las canchas deportivas y la biblioteca USBI.',
    highlights: [
      'Estadio Xalapeño (Arcos 1925)',
      'Biblioteca USBI',
      'Canchas Deportivas UV',
      'Circuito Aguirre Beltrán',
    ],
    accentColor: '#2f6b55',
    coordinates: [-96.91882, 19.51955],
    camera: {
      longitude: -96.9183,
      latitude: 19.5178,
      zoom: 15.9,
      pitch: 63,
      bearing: 28,
    },
  },
  tecajetes: {
    id: 'tecajetes',
    shortLabel: 'Los Tecajetes',
    title: 'Parque Los Tecajetes',
    subtitle: 'Bosque Mesófilo Hundido y Manantiales',
    elevation: '1,438 m s.n.m. · Av. Manuel Ávila Camacho',
    addressRef: 'Av. Manuel Ávila Camacho esq. Mariano Matamoros',
    description:
      'Hondonada natural de bosque mesófilo de montaña en pleno corazón urbano sobre Av. Ávila Camacho. Destaca por su densa vegetación, acueductos, estanques alimentados por manantiales y senderos escalonados.',
    highlights: [
      'Cuenca de Bosque Mesófilo',
      'Estanques y Acueducto',
      'Av. Manuel Ávila Camacho',
      'Senderos Escalonados',
    ],
    accentColor: '#2d5e40',
    coordinates: [-96.93044, 19.53172],
    camera: {
      longitude: -96.93044,
      latitude: 19.53172,
      zoom: 16.9,
      pitch: 64,
      bearing: 34,
    },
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

export const MARKER_ZONE_IDS: ZoneId[] = [
  'centro',
  'xallitic',
  'lagos',
  'uv',
  'tecajetes',
];
