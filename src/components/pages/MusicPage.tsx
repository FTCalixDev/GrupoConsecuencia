import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Facebook, Instagram, X, Youtube } from 'lucide-react';
import type { SiteConfig } from '../../types/site';
import { YOUTUBE_SLOTS } from '../../data/bandData';
import { ImagePlaceholder } from '../ImagePlaceholder';
import { WindowBand } from '../WindowBand';

interface MusicPageProps {
  config: SiteConfig;
}

export function MusicPage({ config }: MusicPageProps) {
  const { contact, gallery } = config;
  const realPhotos = gallery.filter((item) => item.src !== null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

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
          {/* Videos de YouTube */}
          <div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {YOUTUBE_SLOTS.map((slot) => (
              <div key={slot.id} className="card-editorial overflow-hidden rounded-2xl flex flex-col">
                <ImagePlaceholder className="aspect-video w-full" />
                <div className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-[#F5F4F0]">{slot.title}</h2>
                    <p className="mt-1 text-sm text-[#9E9E9E]">{slot.subtitle}</p>
                  </div>
                  <a
                    href={contact.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ver ${slot.title} en YouTube`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-[#C8A96A] hover:border-[#C8A96A] transition-colors"
                  >
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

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
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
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
