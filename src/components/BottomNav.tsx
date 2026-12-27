import type { ComponentType } from 'react';
import { Calendar, Home, Mail, Music, Users } from 'lucide-react';
import type { PageId } from '../types/site';

interface BottomNavProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

const MOBILE_ITEMS: {
  id: PageId;
  label: string;
  Icon: ComponentType<{ className?: string }>;
}[] = [
  { id: 'inicio', label: 'Inicio', Icon: Home },
  { id: 'proximo-show', label: 'Shows', Icon: Calendar },
  { id: 'la-banda', label: 'Banda', Icon: Users },
  { id: 'musica-redes', label: 'Música', Icon: Music },
  { id: 'contrataciones', label: 'Contratar', Icon: Mail },
];

export function BottomNav({ currentPage, onNavigate }: BottomNavProps) {
  return (
    <nav
      aria-label="Navegación móvil"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-white/[0.1] bg-[#0E0E10]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16">
        {MOBILE_ITEMS.map(({ id, label, Icon }) => {
          const active = currentPage === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                active ? 'text-[#C8A96A]' : 'text-[#9E9E9E] hover:text-[#F5F4F0]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-4 h-[2px] bg-[#C8A96A]"
                />
              )}
              <Icon className="h-[19px] w-[19px]" aria-hidden="true" />
              <span className="text-[11px] font-medium leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
