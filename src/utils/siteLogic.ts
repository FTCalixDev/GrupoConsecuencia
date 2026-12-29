import type { BandMember, GalleryItem, PageId, SiteConfig, YouTubeVideo } from '../types/site';
import { BAND_MEMBERS, LIVE_GALLERY, REAL_MEDIA, YOUTUBE_VIDEOS } from '../data/bandData';

export const STORAGE_KEY = 'grupo_consecuencia_admin_v2';
export const ADMIN_PASS_DEFAULT = 'consecuencia2026';

/**
 * Integración opcional con Cloudflare Workers KV:
 * Configurá tu URL de Worker (GET/POST JSON) para sincronizar cambios
 * en tiempo real para todos los visitantes.
 */
export const KV_API_ENDPOINT: string | null = null;

export const VALID_PAGES: readonly PageId[] = [
  'inicio',
  'proximo-show',
  'la-banda',
  'musica-redes',
  'contrataciones',
] as const;

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  hero: {
    enabled: true,
    mode: 'concert',
    bookingText: 'Fechas disponibles para contrataciones · Todo Uruguay',
    headlinePrefix: 'Música tropical y cumbia en',
    headlineHighlight: 'Maldonado.',
    subtitle:
      'Grupo Consecuencia. Show en vivo para bailes, festivales y eventos privados en todo Uruguay.',
  },
  band: {
    bio: 'Grupo Consecuencia reúne a músicos en vivo con una propuesta bailable pensada para bailes, casamientos, festivales y eventos privados en todo Uruguay. Dos voces al frente, base sólida de teclado y bajo, y doble percusión para sostener el ritmo de principio a fin.',
    groupPhoto: REAL_MEDIA.bandGroupPhoto,
  },
  backgrounds: {
    homeNextShow: REAL_MEDIA.stageFourMembers,
    homeBooking: REAL_MEDIA.liveVocalsKeys,
    nextShowHeader: REAL_MEDIA.liveVocalsSide,
    bandHeader: REAL_MEDIA.backstageTrio,
    musicHeader: REAL_MEDIA.stageFourMembers,
    bookingHeader: REAL_MEDIA.liveVocalsKeys,
  },
  nextConcert: {
    title: 'Show en vivo en Maldonado',
    date: 'Sábado 18 de enero',
    dateShort: 'Sábado 18 Ene',
    time: '23:00 hs',
    venue: 'Plaza San Fernando · Escenario Central',
    address: 'Sarandí y 18 de Julio, Maldonado',
    city: 'Maldonado',
    entry: 'Entrada libre',
    mapUrl: 'https://maps.google.com/maps?q=-34.9089,-54.9583&t=&z=15&ie=UTF8&iwloc=&output=embed',
  },
  upcomingShows: [
    { date: 'Viernes 24 Ene', venue: 'Sociedad Fomento', city: 'San Carlos', entry: 'Entrada libre' },
    { date: 'Sábado 01 Feb', venue: 'Festival de la Costa', city: 'Piriápolis', entry: 'Show al aire libre' },
    { date: 'Sábado 15 Feb', venue: 'Evento privado · Baile', city: 'Punta del Este', entry: 'Solo con invitación' },
  ],
  contact: {
    phoneDisplay: '093 850 052',
    phoneWa: '59893850052',
    instagram: 'https://www.instagram.com/consecuenciaoficialok/',
    youtube: 'https://www.youtube.com/@GrupoCONSECUENCIAMaldonado',
    facebook: 'https://www.facebook.com/grupoconsecuenciamaldonado/',
    bookingNotice:
      'Este contacto es exclusivo para contrataciones de eventos y shows en vivo. No se realizan reservas ni venta de entradas por esta vía.',
  },
  members: BAND_MEMBERS.map((member) => ({ ...member })),
  gallery: LIVE_GALLERY.map((item) => ({ ...item })),
  videos: YOUTUBE_VIDEOS.map((video) => ({ ...video })),
};

export function parsePageFromHash(hash: string): PageId {
  const clean = hash.replace(/^#\/?/, '').trim().toLowerCase();
  if ((VALID_PAGES as readonly string[]).includes(clean)) {
    return clean as PageId;
  }
  return 'inicio';
}

export function sanitizarUrl(url: string | undefined, fallback: string): string {
  if (typeof url !== 'string') return fallback;
  const clean = url.trim();
  if (!clean) return fallback;
  if (/^https?:\/\//i.test(clean)) return clean;
  return fallback;
}

export function sanitizarImagenUrl(url: unknown): string | null {
  if (typeof url !== 'string') return null;
  const clean = url.trim();
  if (!clean) return null;
  if (
    /^https?:\/\//i.test(clean) ||
    /^\/(?!\/)/.test(clean) ||
    /^data:image\/(?:webp|jpeg|jpg|png);base64,/i.test(clean)
  ) {
    return clean;
  }
  return null;
}

export function crearIdIntegrante(name: string): string {
  const slug = String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'integrante'}-${Date.now().toString(36)}`;
}

function normalizarIntegrantes(raw: unknown): BandMember[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_SITE_CONFIG.members.map((m) => ({ ...m }));
  }

  const normalized = raw
    .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    .map((item, idx) => {
      const name = String(item.name ?? '').trim() || `Integrante ${idx + 1}`;
      const role = String(item.role ?? '').trim() || 'Músico';
      const description = String(item.description ?? '').trim();
      const idRaw = String(item.id ?? '').trim();
      return {
        id: idRaw || `integrante-${idx + 1}`,
        name,
        role,
        description,
        imageUrl: sanitizarImagenUrl(item.imageUrl),
      };
    });

  return normalized.length > 0
    ? normalized
    : DEFAULT_SITE_CONFIG.members.map((m) => ({ ...m }));
}

function normalizarGaleria(raw: unknown): GalleryItem[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_SITE_CONFIG.gallery.map((g) => ({ ...g }));
  }

  const normalized = raw
    .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    .map((item, idx) => ({
      id: String(item.id ?? '').trim() || `foto-${idx + 1}`,
      src: sanitizarImagenUrl(item.src),
      alt: String(item.alt ?? '').trim() || 'Fotografía de Grupo Consecuencia',
      caption: String(item.caption ?? '').trim() || 'Show en vivo',
    }));

  return normalized.length > 0
    ? normalized
    : DEFAULT_SITE_CONFIG.gallery.map((g) => ({ ...g }));
}

export function extraerIdYouTube(raw: string | undefined): string | null {
  if (typeof raw !== 'string') return null;
  const clean = raw.trim();
  if (!clean) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(clean)) return clean;

  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/live\/([A-Za-z0-9_-]{11})/,
  ];

  for (const re of patterns) {
    const match = clean.match(re);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function construirUrlEmbedYouTube(videoId: string, autoplay = true): string {
  const safeId = extraerIdYouTube(videoId) ?? '';
  if (!safeId) return '';
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    autoplay: autoplay ? '1' : '0',
  });
  return `https://www.youtube.com/embed/${safeId}?${params.toString()}`;
}

export function construirUrlWatchYouTube(videoId: string): string {
  const safeId = extraerIdYouTube(videoId) ?? '';
  if (!safeId) return DEFAULT_SITE_CONFIG.contact.youtube;
  return `https://www.youtube.com/watch?v=${safeId}`;
}

export function construirMiniaturaYouTube(videoId: string, highRes = false): string {
  const safeId = extraerIdYouTube(videoId) ?? '';
  if (!safeId) return '';
  return `https://i.ytimg.com/vi/${safeId}/${highRes ? 'maxresdefault' : 'mqdefault'}.jpg`;
}

function normalizarVideos(raw: unknown): YouTubeVideo[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_SITE_CONFIG.videos.map((v) => ({ ...v }));
  }

  const normalized: YouTubeVideo[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const id = extraerIdYouTube(String(rec.id ?? ''));
    if (!id) continue;
    normalized.push({
      id,
      title: String(rec.title ?? '').trim() || 'Video de Grupo Consecuencia',
      duration: String(rec.duration ?? '').trim() || 'YouTube',
      tag: String(rec.tag ?? '').trim() || 'Video',
      hasMaxRes: typeof rec.hasMaxRes === 'boolean' ? rec.hasMaxRes : false,
    });
  }

  return normalized.length > 0
    ? normalized
    : DEFAULT_SITE_CONFIG.videos.map((v) => ({ ...v }));
}

function normalizarFondo(val: unknown, fallback: string | null): string | null {
  if (val === undefined) return fallback;
  if (val === null || val === '') return null;
  return sanitizarImagenUrl(val);
}

export function normalizarNumeroWa(raw: string | undefined): string {
  const digits = String(raw || '').replace(/\D+/g, '');
  return digits.length >= 8 ? digits : DEFAULT_SITE_CONFIG.contact.phoneWa;
}

export function construirEmbedGoogleMaps(
  inputUrl: string | undefined,
  venue: string,
  address: string,
  city: string
): string {
  const raw = String(inputUrl || '').trim();
  const iframeMatch = raw.match(/src=["']([^"']+)["']/i);
  const candidate = iframeMatch ? iframeMatch[1] : raw;

  if (
    /^https?:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/i.test(candidate) ||
    /output=embed/i.test(candidate)
  ) {
    return candidate;
  }

  const query = [venue, address, city, 'Uruguay'].filter(Boolean).join(', ');
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}

export function construirUrlComoLlegar(venue: string, address: string, city: string): string {
  const query = [venue, address, city, 'Uruguay'].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function formatDateUy(isoDate: string): string {
  const parts = String(isoDate || '').split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function construirMensajeContratacion(payload: {
  eventType: string;
  date: string;
  city: string;
  name: string;
}): string {
  const formattedDate = formatDateUy(payload.date || 'A confirmar');
  return [
    'Hola Grupo Consecuencia, les escribo por una consulta de contratación.',
    `Nombre: ${payload.name.trim()}`,
    `Tipo de evento: ${payload.eventType}`,
    `Fecha estimada: ${formattedDate}`,
    `Localidad: ${payload.city.trim()}`,
  ].join('\n');
}

export function construirUrlWhatsApp(phoneWa: string, text: string): string {
  const num = normalizarNumeroWa(phoneWa);
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}

export function mergeConDefecto(raw: unknown): SiteConfig {
  const src = raw && typeof raw === 'object' ? (raw as Partial<SiteConfig>) : {};
  const d = DEFAULT_SITE_CONFIG;

  return {
    hero: {
      enabled: typeof src.hero?.enabled === 'boolean' ? src.hero.enabled : d.hero.enabled,
      mode: src.hero?.mode === 'booking' ? 'booking' : 'concert',
      bookingText: String(src.hero?.bookingText || d.hero.bookingText).trim(),
      headlinePrefix: String(src.hero?.headlinePrefix || d.hero.headlinePrefix).trim(),
      headlineHighlight: String(src.hero?.headlineHighlight || d.hero.headlineHighlight).trim(),
      subtitle: String(src.hero?.subtitle || d.hero.subtitle).trim(),
    },
    band: {
      bio: String(src.band?.bio || d.band.bio).trim(),
      groupPhoto: normalizarFondo(src.band?.groupPhoto, d.band.groupPhoto),
    },
    backgrounds: {
      homeNextShow: normalizarFondo(src.backgrounds?.homeNextShow, d.backgrounds.homeNextShow),
      homeBooking: normalizarFondo(src.backgrounds?.homeBooking, d.backgrounds.homeBooking),
      nextShowHeader: normalizarFondo(src.backgrounds?.nextShowHeader, d.backgrounds.nextShowHeader),
      bandHeader: normalizarFondo(src.backgrounds?.bandHeader, d.backgrounds.bandHeader),
      musicHeader: normalizarFondo(src.backgrounds?.musicHeader, d.backgrounds.musicHeader),
      bookingHeader: normalizarFondo(src.backgrounds?.bookingHeader, d.backgrounds.bookingHeader),
    },
    nextConcert: {
      title: String(src.nextConcert?.title || d.nextConcert.title).trim(),
      date: String(src.nextConcert?.date || d.nextConcert.date).trim(),
      dateShort: String(src.nextConcert?.dateShort || d.nextConcert.dateShort).trim(),
      time: String(src.nextConcert?.time || d.nextConcert.time).trim(),
      venue: String(src.nextConcert?.venue || d.nextConcert.venue).trim(),
      address: String(src.nextConcert?.address || d.nextConcert.address).trim(),
      city: String(src.nextConcert?.city || d.nextConcert.city).trim(),
      entry: String(src.nextConcert?.entry || d.nextConcert.entry).trim(),
      mapUrl: String(src.nextConcert?.mapUrl || d.nextConcert.mapUrl).trim(),
    },
    upcomingShows:
      Array.isArray(src.upcomingShows) && src.upcomingShows.length > 0
        ? src.upcomingShows.slice(0, 12).map((item, idx) => ({
            date: String(item?.date ?? d.upcomingShows[idx]?.date ?? '').trim(),
            venue: String(item?.venue ?? d.upcomingShows[idx]?.venue ?? '').trim(),
            city: String(item?.city ?? d.upcomingShows[idx]?.city ?? '').trim(),
            entry: String(item?.entry ?? d.upcomingShows[idx]?.entry ?? '').trim(),
          }))
        : d.upcomingShows.map((s) => ({ ...s })),
    contact: {
      phoneDisplay: String(src.contact?.phoneDisplay || d.contact.phoneDisplay).trim(),
      phoneWa: normalizarNumeroWa(src.contact?.phoneWa || d.contact.phoneWa),
      instagram: sanitizarUrl(src.contact?.instagram, d.contact.instagram),
      youtube: sanitizarUrl(src.contact?.youtube, d.contact.youtube),
      facebook: sanitizarUrl(src.contact?.facebook, d.contact.facebook),
      bookingNotice: String(src.contact?.bookingNotice || d.contact.bookingNotice).trim(),
    },
    members: normalizarIntegrantes(src.members),
    gallery: normalizarGaleria(src.gallery),
    videos: normalizarVideos(src.videos),
  };
}

export async function cargarDatosAdmin(): Promise<SiteConfig> {
  if (KV_API_ENDPOINT) {
    try {
      const res = await fetch(KV_API_ENDPOINT, { headers: { Accept: 'application/json' } });
      if (res.ok) {
        return mergeConDefecto(await res.json());
      }
    } catch {
      // Fallback silencioso a localStorage
    }
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return mergeConDefecto(JSON.parse(saved));
    }
  } catch {
    // Fallback a valores por defecto
  }

  return mergeConDefecto(DEFAULT_SITE_CONFIG);
}

export async function guardarDatosAdmin(data: SiteConfig): Promise<SiteConfig> {
  const clean = mergeConDefecto(data);

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch {
    throw new Error(
      'No alcanzó el espacio local del navegador para todas las imágenes. Quitá alguna foto o usá imágenes más livianas.'
    );
  }

  if (KV_API_ENDPOINT) {
    await fetch(KV_API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(clean),
    });
  }

  return clean;
}
