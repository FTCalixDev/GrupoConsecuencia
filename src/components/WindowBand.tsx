import type { ReactNode } from 'react';

interface WindowBandProps {
  /** URL de foto real fija detrás de la ventana */
  bgImage?: string | null;
  /** Encuadre de la imagen dentro de la ventana */
  bgPosition?: string;
  /** Cargar con prioridad alta cuando está arriba del pliegue */
  priority?: boolean;
  children: ReactNode;
  className?: string;
  id?: string;
  ariaLabel?: string;
}

/**
 * Sección tipo "ventana / agujero":
 * `position: relative` + `clip-path: inset(0)` recorta una capa `position: fixed; inset: 0`
 * cuya imagen permanece 100% clavada en la pantalla mientras el usuario scrollea.
 */
export function WindowBand({
  bgImage = null,
  bgPosition = 'center',
  priority = false,
  children,
  className = '',
  id,
  ariaLabel,
}: WindowBandProps) {
  return (
    <section
      id={id}
      aria-label={ariaLabel}
      className={`relative [clip-path:inset(0)] ${className}`}
    >
      {/* Fondo 100% fijo a la pantalla, visible solo a través del recorte de esta sección */}
      <div className="fixed inset-0 z-0 h-full w-full pointer-events-none">
        {bgImage ? (
          <>
            <img
              src={bgImage}
              alt=""
              aria-hidden="true"
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              className="h-full w-full object-cover"
              style={{ objectPosition: bgPosition }}
            />
            <div className="absolute inset-0 bg-black/65" aria-hidden="true" />
          </>
        ) : (
          <div className="relative h-full w-full bg-[#242428]">
            <div className="absolute inset-0 bg-black/65" aria-hidden="true" />
          </div>
        )}
      </div>

      {/* Etiqueta discreta solo cuando aún no hay imagen cargada */}
      {!bgImage && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-4 z-10 text-[11px] font-medium tracking-wide text-white/35 select-none"
        >
          Añadir imagen de fondo
        </span>
      )}

      <div className="relative z-10">{children}</div>
    </section>
  );
}
