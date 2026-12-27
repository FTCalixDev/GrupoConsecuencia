import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BandMember } from '../types/site';

interface MembersCarouselProps {
  members: BandMember[];
}

/**
 * Calcula el desplazamiento circular más corto entre `index` y `activeIndex`
 * para que el carrusel gire de forma continua en ambas direcciones.
 */
function getCircularOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 1) return 0;
  let diff = index - activeIndex;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

interface MemberAvatarProps {
  member: BandMember;
}

function MemberAvatar({ member }: MemberAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [member.imageUrl]);

  const hasValidImage = Boolean(member.imageUrl && member.imageUrl.trim()) && !imgFailed;

  if (hasValidImage) {
    return (
      <div className="h-36 w-36 md:h-44 md:w-44 shrink-0 overflow-hidden rounded-full border border-[#C8A96A]/45 bg-[#2A2A2E]">
        <img
          src={member.imageUrl!}
          alt={`${member.name} — ${member.role}`}
          draggable={false}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top select-none"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`Espacio para foto de ${member.name}`}
      className="flex h-36 w-36 md:h-44 md:w-44 shrink-0 items-center justify-center rounded-full border border-[#C8A96A]/35 bg-[#2A2A2E] px-4 text-center select-none"
    >
      <span className="text-sm font-medium text-[#9E9E9E]">Añadir imagen</span>
    </div>
  );
}

export function MembersCarousel({ members }: MembersCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const pointerStartXRef = useRef<number | null>(null);
  const pointerStartYRef = useRef<number | null>(null);
  const didSwipeRef = useRef(false);

  const total = members.length;

  // Mantener índice válido si el panel admin agrega o elimina integrantes
  useEffect(() => {
    if (total === 0) return;
    if (activeIndex >= total) {
      setActiveIndex(total - 1);
    }
  }, [activeIndex, total]);

  if (total === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#161619] p-10 text-center">
        <p className="text-sm text-[#9E9E9E]">
          No hay integrantes cargados. Podés agregarlos desde el panel de administración.
        </p>
      </div>
    );
  }

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    pointerStartXRef.current = e.clientX;
    pointerStartYRef.current = e.clientY;
    didSwipeRef.current = false;
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerStartXRef.current === null || pointerStartYRef.current === null) return;
    const dx = e.clientX - pointerStartXRef.current;
    const dy = e.clientY - pointerStartYRef.current;
    pointerStartXRef.current = null;
    pointerStartYRef.current = null;

    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handlePointerCancel = () => {
    pointerStartXRef.current = null;
    pointerStartYRef.current = null;
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Integrantes de Grupo Consecuencia"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="relative focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C8A96A]/50 rounded-3xl"
    >
      {/* Escenario 3D coverflow */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        className="relative mx-auto flex h-[430px] sm:h-[450px] md:h-[480px] w-full max-w-[1160px] items-center justify-center overflow-hidden touch-pan-y select-none [perspective:1200px]"
      >
        {members.map((member, index) => {
          const offset = getCircularOffset(index, activeIndex, total);
          const absOffset = Math.abs(offset);
          const isActive = offset === 0;
          const isVisible = absOffset <= 2;

          // Profundidad, desplazamiento lateral y desenfoque gradual
          let translateX = '0%';
          let translateZ = '0px';
          let rotateY = '0deg';
          let scale = 1;
          let opacity = 1;
          let blurPx = 0;
          let zIndex = 30;

          if (absOffset === 1) {
            translateX = offset > 0 ? '60%' : '-60%';
            translateZ = '-100px';
            rotateY = offset > 0 ? '-14deg' : '14deg';
            scale = 0.82;
            opacity = 0.6;
            blurPx = 1.5;
            zIndex = 20;
          } else if (absOffset === 2) {
            translateX = offset > 0 ? '106%' : '-106%';
            translateZ = '-200px';
            rotateY = offset > 0 ? '-22deg' : '22deg';
            scale = 0.68;
            opacity = 0.28;
            blurPx = 3;
            zIndex = 10;
          } else if (absOffset > 2) {
            translateX = offset > 0 ? '130%' : '-130%';
            translateZ = '-260px';
            rotateY = offset > 0 ? '-26deg' : '26deg';
            scale = 0.58;
            opacity = 0;
            blurPx = 4;
            zIndex = 1;
          }

          return (
            <div
              key={member.id}
              data-carousel-card={isActive ? 'active' : `offset-${offset}`}
              onClick={() => {
                if (didSwipeRef.current) return;
                if (!isActive && isVisible) {
                  setActiveIndex(index);
                }
              }}
              aria-hidden={!isActive}
              style={{
                zIndex,
                opacity,
                filter: blurPx > 0 ? `blur(${blurPx}px)` : 'none',
                transform: `translate3d(${translateX}, 0, ${translateZ}) rotateY(${rotateY}) scale(${scale})`,
                transition:
                  'transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease, filter 420ms ease, border-color 300ms ease',
                pointerEvents: isVisible ? 'auto' : 'none',
              }}
              className={`absolute w-[min(82vw,340px)] sm:w-[360px] md:w-[390px] rounded-2xl bg-[#161619] p-7 sm:p-8 flex flex-col items-center text-center shadow-[0_24px_60px_rgba(0,0,0,0.62)] ${
                isActive
                  ? 'border border-[#C8A96A]/45 cursor-default'
                  : 'border border-white/10 cursor-pointer hover:border-[#C8A96A]/35'
              }`}
            >
              <MemberAvatar member={member} />

              <h3 className="mt-6 font-serif text-2xl sm:text-[1.7rem] font-semibold leading-tight text-[#F5F4F0]">
                {member.name}
              </h3>

              <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#C8A96A]">
                {member.role}
              </p>

              <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#B8B6B0] line-clamp-3 min-h-[3.2rem] text-pretty">
                {member.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Controles inferiores: flechas + indicadores de posición */}
      <div className="mt-4 flex flex-col items-center gap-5">
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Integrante anterior"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#161619] text-[#F5F4F0] transition-colors hover:border-[#C8A96A] hover:text-[#C8A96A] active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            className="flex items-center gap-2 px-2"
            role="tablist"
            aria-label="Posición en el carrusel"
          >
            {members.map((member, index) => {
              const active = index === activeIndex;
              return (
                <button
                  key={member.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Ver a ${member.name}`}
                  onClick={() => setActiveIndex(index)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    active
                      ? 'w-7 bg-[#C8A96A]'
                      : 'w-2 bg-white/25 hover:bg-white/50'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Integrante siguiente"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#161619] text-[#F5F4F0] transition-colors hover:border-[#C8A96A] hover:text-[#C8A96A] active:scale-95 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs text-[#9E9E9E] tabular-nums" aria-live="polite">
          {activeIndex + 1} / {total}
        </p>
      </div>
    </div>
  );
}
