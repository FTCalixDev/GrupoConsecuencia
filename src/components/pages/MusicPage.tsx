import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Facebook, Instagram, Play, X, Youtube } from 'lucide-react';
import type { SiteConfig } from '../../types/site';
import {
  construirMiniaturaYouTube,
  construirUrlEmbedYouTube,
  construirUrlWatchYouTube,
} from '../../utils/siteLogic';
import { ImagePlaceholder } from '../ImagePlaceholder';
import { WindowBand } from '../WindowBand';

interface MusicPageProps {
  config: SiteConfig;
}

export function MusicPage({ config }: MusicPageProps) {
  const { contact, gallery, videos } = config;
  const realPhotos = gallery.filter((item) => item.src !== null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeVideoId, setActiveVideoId] = useState<string>(videos[0]?.id ?? '');
  const [isPlaying, setIsPlaying] = useState(false);

  const activeVideo = videos.find((v) => v.id === activeVideoId) ?? videos[0];

  useEffect(() => {
    if (videos.length > 0 && !videos.some((v) => v.id === activeVideoId)) {
      setActiveVideoId(videos[0].id);
      setIsPlaying(false);
    }
  }, [videos, activeVideoId]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? 0 : (i + 1) % realPhotos.length));
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i === null ? 0 : (i - 1 + realPhotos.length) % realPhotos.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, realPhotos.length]);

  return (
    <div className="min-h-[calc(100svh-72px)] bg-[#0E0E10] animate-page-enter">
      <WindowBand priority bgImage={config.backgrounds.musicHeader} bgPosition="center 32%" className="pt-24 pb-12 md:pt-32 md:pb-16">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="font-serif text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#F5F4F0] text-balance">
                Música, <span className="italic font-medium text-[#C8A96A]">videos</span> y redes
              </h1>
              <p className="mt-4 text-base text-[#D4D2CC] text-pretty">
                Escuchá el repertorio en el canal oficial y seguí las fechas de cada fin de semana.
              </p>
            </div>
            <a
              href={contact.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium text-[#F5F4F0] transition-colors hover:border-[#C8A96A] hover:text-[#C8A96A] whitespace-nowrap shrink-0"
            >
              <Youtube className="h-4 w-4 text-[#C8A96A]" aria-hidden="true" />
              <span>Abrir canal en YouTube</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </WindowBand>

      <section aria-label="Música y Redes" className="relative z-20 bg-[#0E0E10] border-t border-white/5 py-12 md:py-20">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5 md:px-8 space-y-16 md:space-y-20">
          {/* Reproductor oficial de YouTube + lista de canciones */}
          {activeVideo && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-5 border-b border-white/[0.08]">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F4F0]">
                  Canciones y shows en vivo
                </h2>
                <p className="text-sm text-[#9E9E9E] tabular-nums">
                  {videos.length} videos oficiales · Reproducción directa desde YouTube
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Reproductor principal 16:9 */}
                <div className="lg:col-span-8 card-editorial overflow-hidden rounded-2xl">
                  <div className="relative aspect-video w-full bg-[#0E0E10]">
                    {isPlaying ? (
                      <iframe
                        key={activeVideo.id}
                        src={construirUrlEmbedYouTube(activeVideo.id, true)}
                        title={activeVideo.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                        className="absolute inset-0 h-full w-full border-0"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsPlaying(true)}
                        aria-label={`Reproducir ${activeVideo.title}`}
                        className="group relative block h-full w-full cursor-pointer text-left"
                      >
                        <img
                          src={construirMiniaturaYouTube(activeVideo.id, Boolean(activeVideo.hasMaxRes))}
                          alt={`Portada de ${activeVideo.title}`}
                          onError={(e) => {
                            const fallback = construirMiniaturaYouTube(activeVideo.id, false);
                            if (e.currentTarget.src !== fallback) {
                              e.currentTarget.src = fallback;
                            }
                          }}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 bg-black/35 transition-colors duration-300 group-hover:bg-black/20 flex items-center justify-center"
                        >
                          <span className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border border-[#C8A96A]/80 bg-[#0E0E10]/80 text-[#C8A96A] transition-transform duration-300 group-hover:scale-105">
                            <Play className="h-7 w-7 sm:h-8 sm:w-8 fill-[#C8A96A] ml-1" aria-hidden="true" />
                          </span>
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/[0.08]">
                    <div className="min-w-0">
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#F5F4F0] leading-tight">
                        {activeVideo.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#9E9E9E] tabular-nums">
                        {activeVideo.tag} · {activeVideo.duration} · Grupo Consecuencia
                      </p>
                    </div>
                    <a
                      href={construirUrlWatchYouTube(activeVideo.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-white/15 px-4 text-sm font-medium text-[#F5F4F0] hover:border-[#C8A96A] hover:text-[#C8A96A] transition-colors whitespace-nowrap"
                    >
                      <Youtube className="h-4 w-4 text-[#C8A96A]" aria-hidden="true" />
                      <span>Ver en YouTube</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                {/* Lista interactiva de canciones y shows */}
                <div
                  role="listbox"
                  aria-label="Lista de videos de Grupo Consecuencia"
                  className="lg:col-span-4 card-editorial rounded-2xl p-3 flex flex-col gap-1.5 max-h-[430px] lg:max-h-[540px] overflow-y-auto"
                >
                  {videos.map((video) => {
                    const selected = video.id === activeVideo.id;
                    return (
                      <button
                        key={video.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setActiveVideoId(video.id);
                          setIsPlaying(true);
                        }}
                        className={`flex items-center gap-3 rounded-xl p-2 text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#C8A96A]/15 border border-[#C8A96A]/55'
                            : 'border border-transparent hover:bg-white/[0.04] hover:border-white/10'
                        }`}
                      >
                        <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-[#0E0E10]">
                          <img
                            src={construirMiniaturaYouTube(video.id, false)}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                          {selected && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 bg-black/40 flex items-center justify-center"
                            >
                              <Play className="h-4 w-4 fill-[#C8A96A] text-[#C8A96A]" aria-hidden="true" />
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-medium leading-snug line-clamp-2 ${
                              selected ? 'text-[#C8A96A]' : 'text-[#F5F4F0]'
                            }`}
                          >
                            {video.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#9E9E9E] tabular-nums">
                            {video.tag} · {video.duration}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

        {/* Galería en vivo */}
        <div>
          <div className="pb-5 mb-8 border-b border-white/[0.08]">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F4F0]">
              Galería en vivo
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {gallery.map((item) => {
              if (!item.src) {
                return (
                  <div key={item.id} className="card-editorial overflow-hidden rounded-2xl">
                    <ImagePlaceholder className="aspect-[4/3] w-full" />
                  </div>
                );
              }

              const realIdx = realPhotos.findIndex((p) => p.id === item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIdx(realIdx)}
                  aria-label={`Ampliar foto: ${item.alt}`}
                  className="card-editorial group overflow-hidden rounded-2xl text-left cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#161619]">
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full object-cover ${
                        item.id === 'foto-1' || item.id === 'foto-2'
                          ? 'object-[center_48%]'
                          : item.id === 'foto-5'
                            ? 'object-top'
                            : 'object-[center_20%]'
                      } transition-transform duration-300 group-hover:scale-[1.03]`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Redes oficiales */}
        <div>
          <div className="pb-5 mb-8 border-b border-white/[0.08]">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F4F0]">
              Redes oficiales
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <a
              href={contact.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="card-editorial group rounded-2xl p-6 flex flex-col justify-between gap-6 transition-colors hover:border-[#C8A96A]/60"
            >
              <div className="flex items-center justify-between">
                <Instagram className="h-5 w-5 text-[#C8A96A]" aria-hidden="true" />
                <ArrowUpRight className="h-4 w-4 text-[#9E9E9E] group-hover:text-[#C8A96A] transition-colors" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#F5F4F0]">Instagram</h3>
                <p className="mt-1 text-sm text-[#9E9E9E]">@consecuenciaoficialok</p>
              </div>
            </a>

            <a
              href={contact.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="card-editorial group rounded-2xl p-6 flex flex-col justify-between gap-6 transition-colors hover:border-[#C8A96A]/60"
            >
              <div className="flex items-center justify-between">
                <Youtube className="h-5 w-5 text-[#C8A96A]" aria-hidden="true" />
                <ArrowUpRight className="h-4 w-4 text-[#9E9E9E] group-hover:text-[#C8A96A] transition-colors" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#F5F4F0]">YouTube</h3>
                <p className="mt-1 text-sm text-[#9E9E9E]">@GrupoCONSECUENCIAMaldonado</p>
              </div>
            </a>

            <a
              href={contact.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="card-editorial group rounded-2xl p-6 flex flex-col justify-between gap-6 transition-colors hover:border-[#C8A96A]/60"
            >
              <div className="flex items-center justify-between">
                <Facebook className="h-5 w-5 text-[#C8A96A]" aria-hidden="true" />
                <ArrowUpRight className="h-4 w-4 text-[#9E9E9E] group-hover:text-[#C8A96A] transition-colors" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#F5F4F0]">Facebook</h3>
                <p className="mt-1 text-sm text-[#9E9E9E]">/grupoconsecuenciamaldonado</p>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* Lightbox para fotos reales */}
      {lightboxIdx !== null && realPhotos[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Galería ampliada"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 sm:p-8"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="w-full max-w-4xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#C8A96A] tabular-nums">
                {lightboxIdx + 1} / {realPhotos.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Cerrar imagen"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#161619] text-[#F5F4F0] hover:border-[#C8A96A] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0E0E10] flex items-center justify-center">
              <img
                src={realPhotos[lightboxIdx].src!}
                alt={realPhotos[lightboxIdx].alt}
                className="max-h-[75vh] h-full w-full object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-[#9E9E9E]">{realPhotos[lightboxIdx].caption}</p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx - 1 + realPhotos.length) % realPhotos.length)}
                  aria-label="Foto anterior"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#161619] text-[#F5F4F0] hover:border-[#C8A96A] cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % realPhotos.length)}
                  aria-label="Foto siguiente"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#161619] text-[#F5F4F0] hover:border-[#C8A96A] cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      </section>
    </div>
  );
}
