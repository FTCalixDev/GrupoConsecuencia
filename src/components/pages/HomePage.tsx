import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Instagram,
  MapPin,
  Music,
  Users,
  Youtube,
} from 'lucide-react';
import type { PageId, SiteConfig } from '../../types/site';
import { REAL_MEDIA } from '../../data/bandData';
import { WindowBand } from '../WindowBand';

interface HomePageProps {
  config: SiteConfig;
  onNavigate: (page: PageId) => void;
}

function getPreferredHeroVideo(): string {
  if (typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches) {
    return REAL_MEDIA.heroVideoMobile;
  }
  return REAL_MEDIA.heroVideo;
}

export function HomePage({ config, onNavigate }: HomePageProps) {
  const { hero, nextConcert, contact } = config;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoSrc, setVideoSrc] = useState<string>(getPreferredHeroVideo);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const sync = () => {
      setVideoSrc(mq.matches ? REAL_MEDIA.heroVideoMobile : REAL_MEDIA.heroVideo);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Forzar propiedades DOM de silencio/inline para autoplay confiable en iOS Safari y Android Chrome
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', 'true');

    const applyRateAndPlay = () => {
      video.playbackRate = 0.75;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Si el navegador bloquea autoplay (ej. ahorro de batería), se reintenta al primer toque
        });
      }
    };

    const resumeOnFirstInteraction = () => {
      if (video.paused) {
        video.muted = true;
        video.play().catch(() => {});
      }
    };

    const handlePlay = () => {
      video.playbackRate = 0.75;
    };

    applyRateAndPlay();
    video.addEventListener('loadedmetadata', applyRateAndPlay);
    video.addEventListener('canplay', applyRateAndPlay);
    video.addEventListener('play', handlePlay);
    window.addEventListener('touchstart', resumeOnFirstInteraction, { once: true, passive: true });
    window.addEventListener('click', resumeOnFirstInteraction, { once: true, passive: true });

    return () => {
      video.removeEventListener('loadedmetadata', applyRateAndPlay);
      video.removeEventListener('canplay', applyRateAndPlay);
      video.removeEventListener('play', handlePlay);
      window.removeEventListener('touchstart', resumeOnFirstInteraction);
      window.removeEventListener('click', resumeOnFirstInteraction);
    };
  }, [videoSrc]);

  const pillText =
    hero.mode === 'booking'
      ? hero.bookingText
      : `Próximo concierto: ${nextConcert.dateShort} · ${nextConcert.time} · ${nextConcert.venue}`;

  const pillTarget: PageId = hero.mode === 'booking' ? 'contrataciones' : 'proximo-show';

  return (
    <div className="bg-[#0E0E10]">
      {/* ================================================================= */}
      {/* HERO CON VIDEO FIJO (OPTIMIZADO Y SIN PARALLAX)                   */}
      {/* ================================================================= */}
      <section
        aria-label="Inicio"
        className="relative z-20 min-h-[100svh] w-full flex items-center overflow-hidden bg-[#18181B] pt-20 pb-24 md:pt-24 md:pb-16"
      >
        {/* Video completamente quieto y anclado dentro del contenedor del Hero */}
        <div className="absolute inset-0 z-0 bg-[#18181B]">
          <video
            key={videoSrc}
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={REAL_MEDIA.heroPoster}
            className="absolute inset-0 h-full w-full object-cover object-center"
            src={videoSrc}
          />
          <div className="pointer-events-none absolute inset-0 bg-black/40" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E0E10]/78 via-[#0E0E10]/32 to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0E10] via-transparent to-[#0E0E10]/35" />
        </div>

        {/* Globos de cristal oscuro: centrados en celular, alineados a la izquierda en escritorio */}
        <div className="relative z-10 mx-auto w-full max-w-[1240px] px-4 sm:px-5 md:px-8">
          <div className="mx-auto md:mx-0 flex max-w-2xl flex-col items-center text-center md:items-start md:text-left gap-3 sm:gap-4">
            {hero.enabled && (
              <button
                type="button"
                onClick={() => onNavigate(pillTarget)}
                className="glass-card inline-flex max-w-full items-center justify-center md:justify-start gap-2.5 rounded-2xl px-4 py-2.5 text-center md:text-left text-xs sm:text-sm font-medium text-[#F5F4F0] transition-colors hover:border-[#C8A96A]/60 cursor-pointer"
              >
                <Calendar className="h-4 w-4 shrink-0 text-[#C8A96A]" aria-hidden="true" />
                <span className="leading-snug tabular-nums">{pillText}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#C8A96A]" aria-hidden="true" />
              </button>
            )}

            <div className="glass-card w-full rounded-2xl px-5 py-6 sm:p-8 md:p-10">
              <h1 className="font-serif text-[clamp(2rem,5vw,4rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#F5F4F0] text-balance">
                {hero.headlinePrefix}{' '}
                <span className="italic font-medium text-[#C8A96A]">{hero.headlineHighlight}</span>
              </h1>
            </div>

            <div className="glass-card w-full max-w-xl rounded-2xl px-5 py-4 sm:px-7 sm:py-5">
              <p className="text-[15px] sm:text-base leading-relaxed text-[#E7E5E0] text-pretty">
                {hero.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1 w-full">
              <button
                type="button"
                onClick={() => onNavigate('proximo-show')}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#F5F4F0] px-6 text-sm font-semibold text-[#0E0E10] transition-colors hover:bg-white cursor-pointer whitespace-nowrap"
              >
                <span>Ver Próximo Show</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('contrataciones')}
                className="glass-card inline-flex h-12 items-center rounded-full px-6 text-sm font-medium text-[#F5F4F0] transition-colors hover:border-[#C8A96A]/70 hover:text-[#C8A96A] cursor-pointer whitespace-nowrap"
              >
                Contratar para tu evento
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* BLOQUE 1: FRANJA DE IDENTIDAD (SÓLIDA OPACA)                      */}
      {/* ================================================================= */}
      <section className="relative z-20 bg-[#0E0E10] border-y border-white/5 py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5 md:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 lg:gap-10">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 flex-1">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A96A]" aria-hidden="true" />
                <div>
                  <p className="font-serif text-lg sm:text-xl font-semibold text-[#F5F4F0]">
                    Maldonado, Uruguay
                  </p>
                  <p className="mt-0.5 text-sm text-[#9E9E9E]">Shows en todo el país</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A96A]" aria-hidden="true" />
                <div>
                  <p className="font-serif text-lg sm:text-xl font-semibold text-[#F5F4F0] tabular-nums">
                    {config.members.length} {config.members.length === 1 ? 'músico' : 'músicos'} en vivo
                  </p>
                  <p className="mt-0.5 text-sm text-[#9E9E9E]">Formación completa en escenario</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Music className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A96A]" aria-hidden="true" />
                <div>
                  <p className="font-serif text-lg sm:text-xl font-semibold text-[#F5F4F0]">
                    Cumbia contemporánea y música tropical
                  </p>
                  <p className="mt-0.5 text-sm text-[#9E9E9E]">Repertorio bailable en directo</p>
                </div>
              </div>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('la-banda')}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-[#161619] px-5 text-sm font-medium text-[#F5F4F0] transition-colors hover:border-[#C8A96A] hover:text-[#C8A96A] cursor-pointer whitespace-nowrap"
              >
                <span>Conocer a la banda</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* BLOQUE 2: TARJETA DESTACADA DE PRÓXIMO SHOW (EFECTO VENTANA)      */}
      {/* ================================================================= */}
      <WindowBand bgImage={config.backgrounds.homeNextShow} bgPosition="center 22%" className="py-20 md:py-28">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5 md:px-8">
          <div className="glass-card rounded-2xl p-6 sm:p-8 md:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                <span className="font-medium text-[#C8A96A] tabular-nums">
                  {nextConcert.date} · {nextConcert.time}
                </span>
                <span className="inline-flex items-center gap-2 text-[#D4D2CC]">
                  <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden="true" />
                  {nextConcert.city}
                </span>
                <span className="inline-flex items-center gap-2 text-[#E7E5E0]">
                  <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden="true" />
                  {nextConcert.entry}
                </span>
              </div>

              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-semibold text-[#F5F4F0] leading-tight text-balance">
                {nextConcert.title}
              </h2>

              <p className="flex items-start gap-2 text-base text-[#D4D2CC]">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#C8A96A]" aria-hidden="true" />
                <span>
                  {nextConcert.venue} — {nextConcert.address}
                </span>
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('proximo-show')}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#C8A96A] px-6 text-sm font-semibold text-[#0E0E10] transition-colors hover:bg-[#D6B97E] cursor-pointer whitespace-nowrap"
              >
                <span>Ver mapa y detalles</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </WindowBand>

      {/* ================================================================= */}
      {/* BLOQUE 3: ESCUCHANOS Y SEGUINOS (SÓLIDA OPACA)                    */}
      {/* ================================================================= */}
      <section className="relative z-20 bg-[#0E0E10] border-y border-white/5 py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5 md:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-semibold text-[#F5F4F0]">
                Escuchanos y <span className="italic font-medium text-[#C8A96A]">seguinos</span>
              </h2>
              <p className="mt-2 text-base text-[#9E9E9E]">
                Videos en vivo, novedades de cada fecha y material de la banda en nuestras redes oficiales.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('musica-redes')}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-[#161619] px-5 text-sm font-medium text-[#F5F4F0] transition-colors hover:border-[#C8A96A] hover:text-[#C8A96A] cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>Ver toda la música y galería</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <a
              href={contact.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="card-editorial group rounded-2xl p-7 sm:p-9 flex flex-col justify-between gap-8 transition-colors hover:border-[#C8A96A]/55"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#0E0E10] text-[#C8A96A]">
                  <Youtube className="h-6 w-6" aria-hidden="true" />
                </span>
                <ArrowUpRight
                  className="h-5 w-5 text-[#9E9E9E] transition-colors group-hover:text-[#C8A96A]"
                  aria-hidden="true"
                />
              </div>

              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#F5F4F0]">YouTube</h3>
                <p className="mt-1 text-sm font-medium text-[#C8A96A]">@GrupoCONSECUENCIAMaldonado</p>
                <p className="mt-3 text-[15px] text-[#9E9E9E] leading-relaxed">
                  Presentaciones completas, enganchados y registros en directo del repertorio.
                </p>
              </div>
            </a>

            <a
              href={contact.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="card-editorial group rounded-2xl p-7 sm:p-9 flex flex-col justify-between gap-8 transition-colors hover:border-[#C8A96A]/55"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#0E0E10] text-[#C8A96A]">
                  <Instagram className="h-6 w-6" aria-hidden="true" />
                </span>
                <ArrowUpRight
                  className="h-5 w-5 text-[#9E9E9E] transition-colors group-hover:text-[#C8A96A]"
                  aria-hidden="true"
                />
              </div>

              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#F5F4F0]">Instagram</h3>
                <p className="mt-1 text-sm font-medium text-[#C8A96A]">@consecuenciaoficialok</p>
                <p className="mt-3 text-[15px] text-[#9E9E9E] leading-relaxed">
                  Historias de cada fin de semana, fotos en escenario y anuncios de nuevas fechas.
                </p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* BLOQUE 4: BANNER DE CIERRE PARA CONTRATACIONES (EFECTO VENTANA)   */}
      {/* ================================================================= */}
      <WindowBand bgImage={config.backgrounds.homeBooking} bgPosition="center 28%" className="py-20 md:py-28">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5 md:px-8">
          <div className="glass-card rounded-2xl border-[#C8A96A]/40 p-7 sm:p-10 md:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-semibold text-[#F5F4F0] leading-tight text-balance">
                ¿Organizás un baile, fiesta o{' '}
                <span className="italic font-medium text-[#C8A96A]">festival?</span>
              </h2>
              <p className="mt-3 text-base text-[#D4D2CC] leading-relaxed text-pretty">
                Consultá disponibilidad de fechas y condiciones para llevar el show de Grupo Consecuencia a tu evento en cualquier punto de Uruguay.
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('contrataciones')}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#F5F4F0] px-7 text-sm font-semibold text-[#0E0E10] transition-colors hover:bg-white cursor-pointer whitespace-nowrap"
              >
                <span>Ir a Contrataciones</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </WindowBand>
    </div>
  );
}
