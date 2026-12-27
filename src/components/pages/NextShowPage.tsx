import { ArrowRight, Calendar, MapPin, Navigation, Ticket } from 'lucide-react';
import type { PageId, SiteConfig } from '../../types/site';
import { construirEmbedGoogleMaps, construirUrlComoLlegar } from '../../utils/siteLogic';
import { WindowBand } from '../WindowBand';
import { REAL_MEDIA } from '../../data/bandData';

interface NextShowPageProps {
  config: SiteConfig;
  onNavigate: (page: PageId) => void;
}

export function NextShowPage({ config, onNavigate }: NextShowPageProps) {
  const { nextConcert, upcomingShows } = config;
  const mapSrc = construirEmbedGoogleMaps(
    nextConcert.mapUrl,
    nextConcert.venue,
    nextConcert.address,
    nextConcert.city
  );
  const directionsUrl = construirUrlComoLlegar(
    nextConcert.venue,
    nextConcert.address,
    nextConcert.city
  );

  return (
    <div className="min-h-[calc(100svh-72px)] bg-[#0E0E10] animate-page-enter">
      <WindowBand bgImage={REAL_MEDIA.liveVocalsSide} bgPosition="center 25%" className="pt-24 pb-12 md:pt-32 md:pb-16">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5 md:px-8">
          <div className="max-w-2xl">
            <h1 className="font-serif text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#F5F4F0] text-balance">
              Próximo <span className="italic font-medium text-[#C8A96A]">show</span> en vivo
            </h1>
            <p className="mt-4 text-base text-[#D4D2CC] text-pretty">
              Fecha, horario, dirección y mapa actualizado de la próxima presentación de Grupo Consecuencia.
            </p>
          </div>
        </div>
      </WindowBand>

      <section aria-label="Próximo Show" className="relative z-20 bg-[#0E0E10] border-t border-white/5 py-12 md:py-20">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5 md:px-8">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Ficha del próximo show */}
          <div className="lg:col-span-5 card-editorial rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/[0.08] text-sm">
                <span className="font-medium text-[#C8A96A]">{nextConcert.city}</span>
                <span className="inline-flex items-center gap-1.5 text-[#9E9E9E]">
                  <Ticket className="h-4 w-4 text-[#7A1C2B]" aria-hidden="true" />
                  {nextConcert.entry}
                </span>
              </div>

              <h2 className="mt-6 font-serif text-2xl sm:text-3xl font-semibold text-[#F5F4F0] leading-tight text-balance">
                {nextConcert.title}
              </h2>

              <dl className="mt-8 space-y-5 text-[15px]">
                <div className="flex items-start gap-3.5">
                  <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A96A]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium text-[#9E9E9E]">Fecha y hora</dt>
                    <dd className="mt-0.5 font-medium text-[#F5F4F0] tabular-nums">
                      {nextConcert.date} · {nextConcert.time}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A96A]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium text-[#9E9E9E]">Lugar</dt>
                    <dd className="mt-0.5 font-medium text-[#F5F4F0]">{nextConcert.venue}</dd>
                    <dd className="mt-1 text-sm text-[#9E9E9E]">{nextConcert.address}</dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-8 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row gap-3">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#C8A96A] px-5 text-sm font-semibold text-[#0E0E10] transition-colors hover:bg-[#D6B97E] whitespace-nowrap"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                <span>Cómo llegar</span>
              </a>
            </div>
          </div>

          {/* Mapa interactivo embebido de Google Maps */}
          <div className="lg:col-span-7 card-editorial rounded-2xl overflow-hidden min-h-[340px] lg:min-h-[440px] relative bg-[#161619]">
            <iframe
              title="Ubicación del próximo show en Google Maps"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              src={mapSrc}
              className="map-dark-filter absolute inset-0 h-full w-full border-0"
            />
          </div>
        </div>

        {/* Próximas fechas confirmadas */}
        <div className="mt-14 md:mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-white/[0.08]">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F4F0]">
              Próximas fechas confirmadas
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('contrataciones')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C8A96A] hover:text-[#D6B97E] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Contratar para tu evento</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-white/[0.08]">
            {upcomingShows.map((show, idx) => (
              <div
                key={`${show.date}-${idx}`}
                className="grid grid-cols-1 md:grid-cols-12 gap-1.5 md:gap-4 items-center py-5"
              >
                <span className="md:col-span-3 text-sm sm:text-base font-medium text-[#C8A96A] tabular-nums">
                  {show.date}
                </span>
                <span className="md:col-span-5 font-serif text-lg sm:text-xl text-[#F5F4F0]">
                  {show.venue}
                </span>
                <span className="md:col-span-2 text-sm text-[#9E9E9E]">{show.city}</span>
                <span className="md:col-span-2 md:text-right text-sm text-[#D4D2CC]">
                  {show.entry}
                </span>
              </div>
            ))}
          </div>
        </div>
        </div>
      </section>
    </div>
  );
}
