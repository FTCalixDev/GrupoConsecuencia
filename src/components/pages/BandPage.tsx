import type { SiteConfig } from '../../types/site';
import { ImagePlaceholder } from '../ImagePlaceholder';
import { MembersCarousel } from '../MembersCarousel';
import { WindowBand } from '../WindowBand';

interface BandPageProps {
  config: SiteConfig;
}

export function BandPage({ config }: BandPageProps) {
  return (
    <div className="min-h-[calc(100svh-72px)] bg-[#0E0E10] animate-page-enter">
      <WindowBand priority bgImage={config.backgrounds.bandHeader} bgPosition="center 10%" className="pt-24 pb-12 md:pt-32 md:pb-16">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5 md:px-8">
          <div className="max-w-2xl">
            <h1 className="font-serif text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#F5F4F0] text-balance">
              Sonido de escenario desde{' '}
              <span className="italic font-medium text-[#C8A96A]">Maldonado</span>
            </h1>
            <p className="mt-4 text-sm font-medium text-[#C8A96A]">
              Música tropical uruguaya · Cumbia contemporánea moderna
            </p>
          </div>
        </div>
      </WindowBand>

      <section aria-label="La Banda" className="relative z-20 bg-[#0E0E10] border-t border-white/5 py-12 md:py-20">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5 md:px-8">
          {/* Presentación + foto grupal real */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-16 md:mb-20">
            <div className="lg:col-span-6">
              <p className="text-base sm:text-lg leading-relaxed text-[#D4D2CC] max-w-[60ch] text-pretty">
                {config.band.bio}
              </p>
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              {config.band.groupPhoto ? (
                <div className="card-editorial w-full max-w-md lg:max-w-lg overflow-hidden rounded-2xl aspect-[4/5] bg-[#161619]">
                  <img
                    src={config.band.groupPhoto}
                    alt="Formación oficial de Grupo Consecuencia frente al logo dorado"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              ) : (
                <div className="card-editorial w-full max-w-md lg:max-w-lg overflow-hidden rounded-2xl">
                  <ImagePlaceholder className="aspect-[4/5] w-full" />
                </div>
              )}
            </div>
          </div>

          {/* Carrusel giratorio 1x1 estilo coverflow 3D */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-5 mb-8 border-b border-white/[0.08]">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F4F0]">
                Integrantes
              </h2>
              <p className="text-sm text-[#9E9E9E]">
                Deslizá o hacé clic en las tarjetas para recorrer la formación
              </p>
            </div>

            <MembersCarousel members={config.members} />
          </div>
        </div>
      </section>
    </div>
  );
}
