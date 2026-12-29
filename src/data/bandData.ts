import type { BandMember, GalleryItem, YouTubeVideo } from '../types/site';

/**
 * Medios reales subidos por el usuario (cero imágenes generadas por IA).
 */
export const REAL_MEDIA = {
  logo: '/assets/aistudio/image_ec2b6266.png',
  heroVideo: '/assets/aistudio/hero-bg.mp4',
  heroVideoMobile: '/assets/aistudio/hero-mobile.mp4',
  heroPoster: '/assets/aistudio/hero-poster.webp',
  introVideo: '/assets/aistudio/intro-loader.mp4',
  introPoster: '/assets/aistudio/intro-loader-poster.webp',
  bandGroupPhoto: '/assets/aistudio/band-group-logo.webp',
  liveVocalsSide: '/assets/aistudio/live-vocals-side.webp',
  liveVocalsKeys: '/assets/aistudio/live-vocals-keys.webp',
  backstageTrio: '/assets/aistudio/backstage-trio.webp',
  stageFourMembers: '/assets/aistudio/stage-four.webp',
  galleryBlueShirts: '/assets/aistudio/gallery-blue-shirts.webp',
  galleryPatriciaCloseup: '/assets/aistudio/gallery-patricia-closeup.webp',
  galleryDiegoKeys: '/assets/aistudio/gallery-diego-keys.webp',
  memberPatricia: '/assets/aistudio/member-patricia.webp',
  memberMartin: '/assets/aistudio/member-martin.webp',
  memberDiego: '/assets/aistudio/member-diego.webp',
  memberLuciano: '/assets/aistudio/member-luciano.webp',
  memberGabriel: '/assets/aistudio/member-gabriel.webp',
  memberRodrigo: '/assets/aistudio/member-rodrigo.webp',
} as const;

/**
 * Los 6 integrantes actuales con retratos recortados de la sesión oficial.
 */
export const BAND_MEMBERS: BandMember[] = [
  {
    id: 'patricia-perez',
    name: 'Patricia Pérez',
    role: 'Vocalista',
    description:
      'Voz principal y presencia en el frente del escenario. Conecta con la pista desde el primer tema hasta el cierre.',
    imageUrl: REAL_MEDIA.memberPatricia,
  },
  {
    id: 'martin-perez',
    name: 'Martín Pérez',
    role: 'Vocalista',
    description:
      'Alterna voces y animación para sostener la energía del baile. Aporta frescura y cercanía en cada presentación.',
    imageUrl: REAL_MEDIA.memberMartin,
  },
  {
    id: 'diego-gomez',
    name: 'Diego Gómez',
    role: 'Tecladista',
    description:
      'Marca los arreglos, melodías y climas característicos de la banda. Da identidad moderna al repertorio tropical.',
    imageUrl: REAL_MEDIA.memberDiego,
  },
  {
    id: 'luciano-murillo',
    name: 'Luciano Murillo',
    role: 'Bajista',
    description:
      'Sostiene la base rítmica y el peso grave de cada enganchado. Empuja el pulso bailable en toda la noche.',
    imageUrl: REAL_MEDIA.memberLuciano,
  },
  {
    id: 'gabriel-sosa',
    name: 'Gabriel Sosa',
    role: 'Percusión',
    description:
      'Construye el golpe tropical y los cortes precisos en directo. Mantiene viva la cadencia en cada cambio de ritmo.',
    imageUrl: REAL_MEDIA.memberGabriel,
  },
  {
    id: 'rodrigo-tiscornia',
    name: 'Rodrigo Tiscornia',
    role: 'Percusión',
    description:
      'Completa la doble percusión con potencia y dinamismo en escenario. Suma brillo y movimiento en cada cierre.',
    imageUrl: REAL_MEDIA.memberRodrigo,
  },
];

/**
 * Galería en vivo completa con las fotos reales de la banda.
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
    alt: 'Foto grupal oficial de Grupo Consecuencia frente al logo dorado',
    caption: 'Formación oficial · Grupo Consecuencia',
  },
  {
    id: 'foto-6',
    src: REAL_MEDIA.galleryBlueShirts,
    alt: 'Integrantes de Grupo Consecuencia en reunión de banda con camisas azul marino',
    caption: 'Sesión de banda · Maldonado',
  },
];

export const YOUTUBE_VIDEOS: YouTubeVideo[] = [
  {
    id: '9E5pS7njlNw',
    title: 'Hacer el amor con otro',
    duration: '4:25',
    tag: 'Tema oficial',
    hasMaxRes: true,
  },
  {
    id: '7rjP5ogB3UY',
    title: 'Si antes te hubiera conocido',
    duration: '2:54',
    tag: 'Cover cumbia',
    hasMaxRes: true,
  },
  {
    id: 'Ap_82mezuwk',
    title: 'Enganchados en vivo en Piriápolis',
    duration: '6:11',
    tag: 'En vivo',
    hasMaxRes: true,
  },
  {
    id: 'OlsZmOc07ng',
    title: 'Toque en vivo · 10° Aniversario La Capuera',
    duration: '39:05',
    tag: 'Show completo',
    hasMaxRes: true,
  },
  {
    id: '47r8nw1pHpo',
    title: 'Dime quién',
    duration: '3:34',
    tag: 'Tema oficial',
    hasMaxRes: true,
  },
  {
    id: 'mKa7zh7Hc3c',
    title: 'Pienso en ti',
    duration: '3:17',
    tag: 'En vivo',
    hasMaxRes: true,
  },
  {
    id: 'DxVrqBnW1qw',
    title: 'Por el contrario',
    duration: '3:06',
    tag: 'Videoclip',
    hasMaxRes: true,
  },
  {
    id: 'oDAbhHeSIyY',
    title: 'La bifurcada',
    duration: '3:30',
    tag: 'Versión cumbia',
    hasMaxRes: true,
  },
  {
    id: 'BAysdrViQUg',
    title: 'Ni contigo, ni sin ti',
    duration: '4:12',
    tag: 'Cover cumbia',
    hasMaxRes: false,
  },
  {
    id: 'xKJHN-0BCBc',
    title: 'Por el contrario',
    duration: '3:05',
    tag: 'En vivo',
    hasMaxRes: true,
  },
  {
    id: 'loVJ_0gnXR4',
    title: 'Dime quién · Maldonado',
    duration: '3:39',
    tag: 'En vivo',
    hasMaxRes: false,
  },
];

export const EVENT_TYPES = [
  'Baile',
  'Fiesta Privada',
  'Casamiento',
  'Festival',
  'Otro',
] as const;
