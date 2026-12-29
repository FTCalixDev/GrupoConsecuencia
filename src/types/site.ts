export type PageId =
  | 'inicio'
  | 'proximo-show'
  | 'la-banda'
  | 'musica-redes'
  | 'contrataciones';

export interface HeroConfig {
  enabled: boolean;
  mode: 'concert' | 'booking';
  bookingText: string;
  headlinePrefix: string;
  headlineHighlight: string;
  subtitle: string;
}

export interface BandInfo {
  bio: string;
  groupPhoto: string | null;
}

export interface BackgroundImages {
  homeNextShow: string | null;
  homeBooking: string | null;
  nextShowHeader: string | null;
  bandHeader: string | null;
  musicHeader: string | null;
  bookingHeader: string | null;
}

export interface NextConcertInfo {
  title: string;
  date: string;
  dateShort: string;
  time: string;
  venue: string;
  address: string;
  city: string;
  entry: string;
  mapUrl: string;
}

export interface UpcomingShow {
  date: string;
  venue: string;
  city: string;
  entry: string;
}

export interface ContactInfo {
  phoneDisplay: string;
  phoneWa: string;
  instagram: string;
  youtube: string;
  facebook: string;
  bookingNotice: string;
}

export interface BandMember {
  id: string;
  name: string;
  role: string;
  description: string;
  /** Dejar null para mostrar el círculo gris neutro "Añadir imagen" */
  imageUrl: string | null;
}

export interface GalleryItem {
  id: string;
  src: string | null;
  alt: string;
  caption: string;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  duration: string;
  tag: string;
  hasMaxRes?: boolean;
}

export interface SiteConfig {
  hero: HeroConfig;
  band: BandInfo;
  backgrounds: BackgroundImages;
  nextConcert: NextConcertInfo;
  upcomingShows: UpcomingShow[];
  contact: ContactInfo;
  members: BandMember[];
  gallery: GalleryItem[];
  videos: YouTubeVideo[];
}
