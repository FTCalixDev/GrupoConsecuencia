import type { BandMember, PageId, SiteConfig } from '../types/site';
import { BAND_MEMBERS } from '../data/bandData';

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
  },
  members: BAND_MEMBERS.map((member) => ({ ...member })),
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
  if (/^https?:\/\//i.test(clean) || /^\/(?!\/)/.test(clean)) return clean;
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
        ? src.upcomingShows.slice(0, 3).map((item, idx) => ({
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
    },
    members: normalizarIntegrantes(src.members),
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
    // Storage lleno o no disponible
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
