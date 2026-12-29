import { useCallback, useEffect, useRef, useState } from 'react';
import { REAL_MEDIA } from '../data/bandData';

interface LoadingScreenProps {
  onComplete: () => void;
}

const FADE_DURATION_MS = 520;
const SAFETY_TIMEOUT_MS = 4800;

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const finishedRef = useRef(false);
  const [fading, setFading] = useState(false);

  const dismiss = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(1)';
    }
    setFading(true);
    window.setTimeout(() => {
      onComplete();
    }, FADE_DURATION_MS);
  }, [onComplete]);

  // Respetar preferencia de movimiento reducido
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onComplete();
    }
  }, [onComplete]);

  // Bloquear scroll del body mientras la intro está activa y permitir cerrar con Escape
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [dismiss]);

  // Iniciar reproducción muda compatible con iOS / Android y aplicar tope de seguridad
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.currentTime = 0;

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Si el navegador bloquea el autoplay, el temporizador libera la página automáticamente.
        });
      }
    }

    const safetyTimer = window.setTimeout(() => {
      dismiss();
    }, SAFETY_TIMEOUT_MS);

    return () => {
      window.clearTimeout(safetyTimer);
    };
  }, [dismiss]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    const bar = progressBarRef.current;
    if (!video || !bar || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const ratio = Math.min(1, Math.max(0, video.currentTime / video.duration));
    bar.style.transform = `scaleX(${ratio})`;
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Cargando Grupo Consecuencia"
      style={{
        background:
          'radial-gradient(ellipse 90% 60% at 50% 50%, #15171A 0%, #060708 65%, #030505 100%)',
      }}
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden transition-opacity duration-500 ease-out ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <video
        ref={videoRef}
        src={REAL_MEDIA.introVideo}
        poster={REAL_MEDIA.introPoster}
        autoPlay
        muted
        playsInline
        preload="auto"
        onTimeUpdate={handleTimeUpdate}
        onEnded={dismiss}
        onError={dismiss}
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 96% 88% at 50% 50%, #000 58%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 96% 88% at 50% 50%, #000 58%, transparent 100%)',
        }}
        className="w-full max-w-[1440px] aspect-video object-contain select-none pointer-events-none"
      />

      <button
        type="button"
        onClick={dismiss}
        className="fixed bottom-6 right-5 sm:bottom-8 sm:right-8 z-10 inline-flex h-10 items-center justify-center rounded-full border border-white/15 bg-black/50 px-5 text-xs font-medium tracking-wide text-[#D4D2CC] transition-colors hover:border-[#C8A96A] hover:text-[#C8A96A] active:scale-95 cursor-pointer"
      >
        Saltar
      </button>

      <div className="fixed inset-x-0 bottom-0 h-[2px] bg-white/10 pointer-events-none">
        <div
          ref={progressBarRef}
          style={{ transform: 'scaleX(0)' }}
          className="h-full w-full origin-left bg-[#C8A96A] transition-transform duration-150 ease-linear"
        />
      </div>
    </div>
  );
}
