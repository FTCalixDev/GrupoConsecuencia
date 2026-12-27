import type { PageId } from '../types/site';
import { REAL_MEDIA } from '../data/bandData';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

const DESKTOP_LINKS: { id: PageId; label: string }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'proximo-show', label: 'Próximo Show' },
  { id: 'la-banda', label: 'La Banda' },
  { id: 'musica-redes', label: 'Música y Redes' },
  { id: 'contrataciones', label: 'Contrataciones' },
];

export function Navbar({ currentPage, onNavigate }: NavbarProps) {
  return (
    <header className="fixed top-0 inset-x-0 z-40 h-14 md:h-[72px] border-b border-white/[0.08] bg-[#0E0E10]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full w-full max-w-[1240px] items-center justify-between gap-4 px-4 md:px-8">
        {/* Izquierda: Logo real + Nombre */}
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap text-left cursor-pointer"
        >
          <span className="flex h-8 w-8 md:h-9 md:w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-black">
            <img
              src={REAL_MEDIA.logo}
              alt="Logo Grupo Consecuencia"
              className="h-full w-full object-contain"
            />
          </span>
          <span className="font-serif text-base md:text-lg font-semibold tracking-tight text-[#F5F4F0]">
            Grupo Consecuencia
          </span>
        </button>

        {/* Móvil (<768px): etiqueta discreta de estado a la derecha */}
        <span className="md:hidden text-xs font-medium text-[#9E9E9E] whitespace-nowrap shrink-0">
          Maldonado · UY
        </span>

        {/* Escritorio (>=768px): 5 páginas al centro */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium"
        >
          {DESKTOP_LINKS.map((link) => {
            const active = currentPage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-[#F5F4F0]' : 'text-[#9E9E9E] hover:text-[#F5F4F0]'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#C8A96A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Escritorio (>=768px): Botón derecho "Contrataciones" */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('contrataciones')}
            className={`inline-flex h-10 items-center justify-center rounded-full px-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentPage === 'contrataciones'
                ? 'bg-[#C8A96A] text-[#0E0E10]'
                : 'border border-white/15 bg-[#161619] text-[#F5F4F0] hover:border-[#C8A96A] hover:text-[#C8A96A]'
            }`}
          >
            Contrataciones
          </button>
        </div>
      </div>
    </header>
  );
}
