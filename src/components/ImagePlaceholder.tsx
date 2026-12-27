interface ImagePlaceholderProps {
  className?: string;
}

/**
 * Recuadro gris neutro (#2A2A2E) con únicamente el texto plano centrado "Añadir imagen".
 * Sin iconos ni botones de carga, pensado para reemplazar las fotos manualmente.
 */
export function ImagePlaceholder({ className = '' }: ImagePlaceholderProps) {
  return (
    <div
      className={`flex items-center justify-center bg-[#2A2A2E] text-sm text-[#9E9E9E] select-none ${className}`}
    >
      <span>Añadir imagen</span>
    </div>
  );
}
