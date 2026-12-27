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
}

export interface BandMember {
  id: string;
  name: string;
  role: string;
  description: string;
  /** Dejar null para mostrar el círculo gris neutro "Añadir imagen" */
  imageUrl: string | null;
}

export interface SiteConfig {
  hero: HeroConfig;
  nextConcert: NextConcertInfo;
  upcomingShows: UpcomingShow[];
  contact: ContactInfo;
  members: BandMember[];
}

export interface GalleryItem {
  id: string;
  src: string | null;
  alt: string;
  caption: string;
}
