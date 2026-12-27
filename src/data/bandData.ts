import type { BandMember, GalleryItem } from '../types/site';

/**
 * Medios reales subidos por el usuario (cero imágenes generadas por IA).
 */
export const REAL_MEDIA = {
  logo: '/assets/aistudio/image_ec2b6266.png',
  heroVideo: '/assets/aistudio/hero-bg.mp4',
  heroVideoMobile: '/assets/aistudio/hero-mobile.mp4',
  heroPoster: '/assets/aistudio/hero-poster.webp',
  bandGroupPhoto: '/assets/aistudio/band-group.webp',
  liveVocalsSide: '/assets/aistudio/live-vocals-side.webp',
  liveVocalsKeys: '/assets/aistudio/live-vocals-keys.webp',
  backstageTrio: '/assets/aistudio/backstage-trio.webp',
  stageFourMembers: '/assets/aistudio/stage-four.webp',
} as const;

/**
 * Los 6 integrantes actuales.
 * Se mantiene imageUrl: null para mostrar únicamente el recuadro gris
 * neutro "Añadir imagen" hasta cargar el retrato individual de cada músico.
 */
export const BAND_MEMBERS: BandMember[] = [
  {
    id: 'patricia-perez',
    name: 'Patricia Pérez',
    role: 'Vocalista',
    description:
      'Voz principal y presencia en el frente del escenario. Conecta con la pista desde el primer tema hasta el cierre.',
    imageUrl: null,
  },
  {
    id: 'martin-perez',
    name: 'Martín Pérez',
    role: 'Vocalista',
    description:
      'Alterna voces y animación para sostener la energía del baile. Aporta frescura y cercanía en cada presentación.',
    imageUrl: null,
  },
  {
    id: 'diego-gomez',
    name: 'Diego Gómez',
    role: 'Tecladista',
    description:
      'Marca los arreglos, melodías y climas característicos de la banda. Da identidad moderna al repertorio tropical.',
    imageUrl: null,
  },
  {
    id: 'luciano-murillo',
    name: 'Luciano Murillo',
    role: 'Bajista',
    description:
      'Sostiene la base rítmica y el peso grave de cada enganchado. Empuja el pulso bailable en toda la noche.',
    imageUrl: null,
  },
  {
    id: 'gabriel-sosa',
    name: 'Gabriel Sosa',
    role: 'Percusión',
    description:
      'Construye el golpe tropical y los cortes precisos en directo. Mantiene viva la cadencia en cada cambio de ritmo.',
    imageUrl: null,
  },
  {
    id: 'rodrigo-tiscornia',
    name: 'Rodrigo Tiscornia',
    role: 'Percusión',
    description:
      'Completa la doble percusión con potencia y dinamismo en escenario. Suma brillo y movimiento en cada cierre.',
    imageUrl: null,
  },
];

/**
 * Galería en vivo con las fotos reales enviadas por el usuario
 * más un espacio gris "Añadir imagen" listo para nuevas fechas.
 */
export const LIVE_GALLERY: GalleryItem[] = [
  {
    id: 'foto-1',
    src: REAL_MEDIA.liveVocalsSide,
    alt: 'Patricia Pérez cantando en vivo junto a teclados y bajo',
    caption: 'Presentación en vivo · Voz, teclados y bajo',
  },
  {
    id: 'foto-2',
    src: REAL_MEDIA.liveVocalsKeys,
    alt: 'Show nocturno con Patricia Pérez y tecladista en escenario',
    caption: 'Escenario principal · Maldonado',
  },
  {
    id: 'foto-3',
    src: REAL_MEDIA.backstageTrio,
    alt: 'Integrantes de Grupo Consecuencia junto a la batería y timbales',
    caption: 'Previo al show · Percusión y bajo',
  },
  {
    id: 'foto-4',
    src: REAL_MEDIA.stageFourMembers,
    alt: 'Músicos en prueba de escenario bajo luces',
    caption: 'Prueba de sonido en escenario',
  },
  {
    id: 'foto-5',
    src: REAL_MEDIA.bandGroupPhoto,
    alt: 'Foto grupal oficial de Grupo Consecuencia con vestuario bordo',
    caption: 'Formación completa de Grupo Consecuencia',
  },
  {
    id: 'foto-6',
    src: null,
    alt: 'Espacio reservado para nueva fotografía en vivo',
    caption: 'Espacio listo para próxima fecha',
  },
];

export const YOUTUBE_SLOTS = [
  {
    id: 'yt-1',
    title: 'Sesión en vivo · Cumbia y tropical',
    subtitle: 'Espacio reservado para incrustar video oficial desde @GrupoCONSECUENCIAMaldonado',
  },
  {
    id: 'yt-2',
    title: 'Enganchados en escenario',
    subtitle: 'Espacio reservado para incrustar video oficial desde @GrupoCONSECUENCIAMaldonado',
  },
] as const;

export const EVENT_TYPES = [
  'Baile',
  'Fiesta Privada',
  'Casamiento',
  'Festival',
  'Otro',
] as const;
