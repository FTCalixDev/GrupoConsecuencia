import { type ChangeEvent, useRef, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { comprimirImagenDesdeArchivo } from '../utils/imageUpload';
import { sanitizarImagenUrl } from '../utils/siteLogic';

interface AdminImageFieldProps {
  label: string;
  value: string | null;
  onChange: (next: string | null) => void;
  shape?: 'circle' | 'landscape' | 'portrait';
  maxDimension?: number;
  quality?: number;
  helperText?: string;
}

/**
 * Selector visual para subir imágenes directamente desde el celular o PC
 * con compresión automática a WebP (sin necesidad de pegar URLs).
 */
export function AdminImageField({
  label,
  value,
  onChange,
  shape = 'landscape',
  maxDimension = 900,
  quality = 0.78,
  helperText,
}: AdminImageFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const safeSrc = sanitizarImagenUrl(value);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setBusy(true);
    setError('');
    try {
      const compressed = await comprimirImagenDesdeArchivo(file, {
        maxDimension,
        quality,
      });
      onChange(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar la imagen.');
    } finally {
      setBusy(false);
    }
  };

  const previewClass =
    shape === 'circle'
      ? 'h-16 w-16 rounded-full'
      : shape === 'portrait'
        ? 'h-20 w-16 rounded-xl'
        : 'h-16 w-24 rounded-xl';

  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium text-[#F5F4F0]">{label}</span>

      <div className="flex flex-wrap items-center gap-4">
        <div
          className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-[#C8A96A]/35 bg-[#2A2A2E] text-center ${previewClass}`}
        >
          {safeSrc ? (
            <img
              src={safeSrc}
              alt={label}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <span className="px-1.5 text-[10px] leading-tight text-[#9E9E9E]">
              Añadir imagen
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#C8A96A]/50 bg-[#161619] px-4 text-xs font-medium text-[#F5F4F0] transition-colors hover:border-[#C8A96A] hover:text-[#C8A96A] disabled:opacity-60 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 text-[#C8A96A]" aria-hidden="true" />
            <span>{busy ? 'Procesando...' : safeSrc ? 'Cambiar foto' : 'Subir desde dispositivo'}</span>
          </button>

          {safeSrc && (
            <button
              type="button"
              onClick={() => {
                setError('');
                onChange(null);
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/12 px-3.5 text-xs font-medium text-[#9E9E9E] transition-colors hover:border-[#F87171]/60 hover:text-[#F87171] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Quitar</span>
            </button>
          )}
        </div>
      </div>

      {helperText && <p className="text-xs text-[#9E9E9E]">{helperText}</p>}
      {error && (
        <p role="alert" className="text-xs text-[#F87171]">
          {error}
        </p>
      )}
    </div>
  );
}
