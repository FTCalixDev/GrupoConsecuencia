import { type FormEvent, useState } from 'react';
import { ArrowUpRight, Check, Copy, Info, MessageCircle } from 'lucide-react';
import type { SiteConfig } from '../../types/site';
import { EVENT_TYPES, REAL_MEDIA } from '../../data/bandData';
import { construirMensajeContratacion, construirUrlWhatsApp } from '../../utils/siteLogic';
import { WindowBand } from '../WindowBand';

interface BookingPageProps {
  config: SiteConfig;
}

export function BookingPage({ config }: BookingPageProps) {
  const { contact } = config;
  const [eventType, setEventType] = useState<string>(EVENT_TYPES[0]);
  const [date, setDate] = useState('');
  const [city, setCity] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [preparedLink, setPreparedLink] = useState<{ url: string; text: string } | null>(null);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(contact.phoneDisplay).catch(() => {});
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const missing: string[] = [];
    if (!date.trim()) missing.push('fecha estimada');
    if (!city.trim()) missing.push('localidad');
    if (!name.trim()) missing.push('nombre');

    if (missing.length > 0) {
      setError(`Completá ${missing.join(', ')} para armar el mensaje de WhatsApp.`);
      return;
    }

    setError('');
    const message = construirMensajeContratacion({ eventType, date, city, name });
    const url = construirUrlWhatsApp(contact.phoneWa, message);
    setPreparedLink({ url, text: message });

    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-[calc(100svh-72px)] bg-[#0E0E10] animate-page-enter">
      <WindowBand bgImage={REAL_MEDIA.liveVocalsKeys} bgPosition="center 28%" className="pt-24 pb-12 md:pt-32 md:pb-16">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5 md:px-8">
          <div className="max-w-2xl">
            <h1 className="font-serif text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#F5F4F0] text-balance">
              Contrataciones de <span className="italic font-medium text-[#C8A96A]">shows</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#D4D2CC] text-pretty">
              Disponibles para bailes, fiestas privadas, casamientos, festivales y eventos en todo Uruguay.
            </p>
          </div>
        </div>
      </WindowBand>

      <section aria-label="Contrataciones" className="relative z-20 bg-[#0E0E10] border-t border-white/5 py-12 md:py-20">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Información para organizadores */}
            <div className="lg:col-span-5">

            {/* Aclaración explícita */}
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/[0.1] bg-[#161619] p-4 text-sm text-[#D4D2CC]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A96A]" aria-hidden="true" />
              <p className="leading-relaxed">
                Este contacto es exclusivo para contrataciones de eventos y shows en vivo. No se realizan reservas ni venta de entradas por esta vía.
              </p>
            </div>

            {/* Teléfono visible + botón copiar */}
            <div className="mt-6 card-editorial rounded-2xl p-6">
              <p className="text-xs font-medium text-[#9E9E9E]">WhatsApp de contrataciones</p>
              <p className="mt-2 font-sans text-3xl font-semibold tracking-tight text-[#F5F4F0] tabular-nums">
                {contact.phoneDisplay}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-[#0E0E10] px-5 text-sm font-medium text-[#F5F4F0] transition-colors hover:border-[#C8A96A] hover:text-[#C8A96A] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#C8A96A]" aria-hidden="true" />
                      <span>Número copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copiar número</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Formulario rápido */}
          <div className="lg:col-span-7 card-editorial rounded-2xl p-6 sm:p-8 md:p-10">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <fieldset>
                <legend className="text-sm font-medium text-[#F5F4F0] mb-3">
                  Tipo de evento
                </legend>
                <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Tipo de evento">
                  {EVENT_TYPES.map((type) => {
                    const active = eventType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setEventType(type)}
                        className={`h-11 rounded-full px-4 text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border border-[#C8A96A] bg-[#7A1C2B]/40 text-[#F5F4F0]'
                            : 'border border-white/12 bg-[#101013] text-[#9E9E9E] hover:border-white/25 hover:text-[#F5F4F0]'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="bk-date" className="block text-sm font-medium text-[#F5F4F0] mb-2">
                    Fecha estimada
                  </label>
                  <input
                    id="bk-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="stage-input h-12 w-full rounded-xl px-4 text-base tabular-nums [color-scheme:dark]"
                  />
                </div>
                <div>
                  <label htmlFor="bk-city" className="block text-sm font-medium text-[#F5F4F0] mb-2">
                    Localidad
                  </label>
                  <input
                    id="bk-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ej: San Carlos, Maldonado"
                    className="stage-input h-12 w-full rounded-xl px-4 text-base"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bk-name" className="block text-sm font-medium text-[#F5F4F0] mb-2">
                  Nombre
                </label>
                <input
                  id="bk-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre o el del organizador"
                  className="stage-input h-12 w-full rounded-xl px-4 text-base"
                />
              </div>

              <p role="alert" className="min-h-[1.25rem] text-sm text-[#F87171]">
                {error}
              </p>

              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C8A96A] px-6 text-sm font-semibold text-[#0E0E10] transition-colors hover:bg-[#D6B97E] cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Enviar consulta por WhatsApp</span>
              </button>

              {preparedLink && (
                <div className="rounded-xl border border-[#C8A96A]/35 bg-[#7A1C2B]/15 p-4 text-sm text-[#F5F4F0]">
                  <p className="font-medium text-[#C8A96A]">Consulta preparada</p>
                  <p className="mt-1.5 whitespace-pre-line text-[#D4D2CC] leading-relaxed">
                    {preparedLink.text}
                  </p>
                  <a
                    href={preparedLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 font-semibold text-[#C8A96A] underline underline-offset-4 hover:text-[#D6B97E]"
                  >
                    <span>Abrir WhatsApp nuevamente</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )}
            </form>
          </div>
        </div>
        </div>
      </section>
    </div>
  );
}
