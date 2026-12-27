import type { PageId } from '../types/site';
import { REAL_MEDIA } from '../data/bandData';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  onAdminCreditClick: () => void;
}

export function Footer({ onNavigate, onAdminCreditClick }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-20 border-t border-white/[0.08] bg-[#0E0E10] pb-24 md:pb-10 pt-10">
      <div className="mx-auto w-full max-w-[1240px] px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-black">
              <img
                src={REAL_MEDIA.logo}
                alt="Logo Grupo Consecuencia"
                className="h-full w-full object-contain"
              />
            </span>
            <div>
              <p className="font-serif text-lg font-semibold text-[#F5F4F0] leading-tight">
                Grupo Consecuencia
              </p>
              <p className="text-xs text-[#9E9E9E]">
                Música tropical uruguaya · Maldonado, Uruguay
              </p>
            </div>
          </div>

          <nav
            aria-label="Enlaces del pie de página"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#9E9E9E]"
          >
            <button type="button" onClick={() => onNavigate('inicio')} className="hover:text-[#F5F4F0] transition-colors cursor-pointer">
              Inicio
            </button>
            <button type="button" onClick={() => onNavigate('proximo-show')} className="hover:text-[#F5F4F0] transition-colors cursor-pointer">
              Próximo Show
            </button>
            <button type="button" onClick={() => onNavigate('la-banda')} className="hover:text-[#F5F4F0] transition-colors cursor-pointer">
              La Banda
            </button>
            <button type="button" onClick={() => onNavigate('musica-redes')} className="hover:text-[#F5F4F0] transition-colors cursor-pointer">
              Música y Redes
            </button>
            <button type="button" onClick={() => onNavigate('contrataciones')} className="hover:text-[#F5F4F0] transition-colors cursor-pointer">
              Contrataciones
            </button>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#9E9E9E]">
          <p>© {year} Grupo Consecuencia. Todos los derechos reservados.</p>
          <p>
            Desarrollado por{' '}
            <button
              type="button"
              onClick={onAdminCreditClick}
              className="text-[#F5F4F0] hover:text-[#C8A96A] transition-colors font-medium select-none cursor-default"
            >
              CalixDev
            </button>
          </p>
        </div>
      </div>
    </footer>
  );
}
