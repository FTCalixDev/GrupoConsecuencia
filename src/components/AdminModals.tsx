import { type FormEvent, useEffect, useState } from 'react';
import {
  Calendar,
  Images,
  LockOpen,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { BandMember, GalleryItem, SiteConfig } from '../types/site';
import {
  ADMIN_PASS_DEFAULT,
  DEFAULT_SITE_CONFIG,
  crearIdIntegrante,
  extraerIdYouTube,
} from '../utils/siteLogic';
import { AdminImageField } from './AdminImageField';

interface AdminAuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminAuthModal({ open, onClose, onSuccess }: AdminAuthModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setPassword('');
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASS_DEFAULT) {
      onSuccess();
    } else {
      setError('Contraseña incorrecta. Verificala e intentá de nuevo.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/12 bg-[#161619] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="admin-auth-title" className="font-serif text-2xl font-semibold text-[#F5F4F0]">
              Panel de administración
            </h2>
            <p className="mt-1.5 text-sm text-[#9E9E9E]">
              Ingresá la contraseña para actualizar textos, fechas, fotos e integrantes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar acceso"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-[#9E9E9E] hover:text-[#F5F4F0] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-pass" className="block text-sm font-medium text-[#F5F4F0] mb-2">
              Contraseña
            </label>
            <input
              id="admin-pass"
              type="password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingresá la clave"
              className="stage-input h-12 w-full rounded-xl px-4 text-base"
            />
          </div>

          <p role="alert" className="min-h-[1.25rem] text-sm text-[#F87171]">
            {error}
          </p>

          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C8A96A] px-5 text-sm font-semibold text-[#0E0E10] hover:bg-[#D6B97E] cursor-pointer"
          >
            <LockOpen className="h-4 w-4" aria-hidden="true" />
            <span>Ingresar</span>
          </button>
        </form>
      </div>
    </div>
  );
}

type AdminTab = 'general' | 'shows' | 'integrantes' | 'galeria';

interface AdminPanelDrawerProps {
  open: boolean;
  config: SiteConfig;
  onClose: () => void;
  onSave: (next: SiteConfig) => Promise<void>;
}

const BACKGROUND_SLOTS: Array<{
  key: keyof SiteConfig['backgrounds'];
  label: string;
}> = [
  { key: 'homeNextShow', label: 'Fondo «Próximo Show» (Inicio)' },
  { key: 'homeBooking', label: 'Fondo «Contrataciones» (Inicio)' },
  { key: 'nextShowHeader', label: 'Encabezado «Próximo Show»' },
  { key: 'bandHeader', label: 'Encabezado «La Banda»' },
  { key: 'musicHeader', label: 'Encabezado «Música y Redes»' },
  { key: 'bookingHeader', label: 'Encabezado «Contrataciones»' },
];

export function AdminPanelDrawer({ open, config, onClose, onSave }: AdminPanelDrawerProps) {
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [activeTab, setActiveTab] = useState<AdminTab>('general');
  const [selectedMemberId, setSelectedMemberId] = useState<string>(config.members[0]?.id ?? '');
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoTag, setNewVideoTag] = useState('En vivo');
  const [newVideoDuration, setNewVideoDuration] = useState('');
  const [videoFormError, setVideoFormError] = useState('');

  useEffect(() => {
    if (open) {
      setDraft(config);
      setSelectedMemberId((prev) =>
        config.members.some((m) => m.id === prev) ? prev : (config.members[0]?.id ?? '')
      );
      setFeedback('');
      setErrorMsg('');
    }
  }, [open, config]);

  if (!open) return null;

  const selectedMember: BandMember | undefined =
    draft.members.find((m) => m.id === selectedMemberId) ?? draft.members[0];

  const updateHero = <K extends keyof SiteConfig['hero']>(key: K, value: SiteConfig['hero'][K]) => {
    setDraft((prev) => ({ ...prev, hero: { ...prev.hero, [key]: value } }));
  };

  const updateBackground = (key: keyof SiteConfig['backgrounds'], value: string | null) => {
    setDraft((prev) => ({ ...prev, backgrounds: { ...prev.backgrounds, [key]: value } }));
  };

  const updateShow = (key: keyof SiteConfig['nextConcert'], value: string) => {
    setDraft((prev) => ({ ...prev, nextConcert: { ...prev.nextConcert, [key]: value } }));
  };

  const updateContact = (key: keyof SiteConfig['contact'], value: string) => {
    setDraft((prev) => ({ ...prev, contact: { ...prev.contact, [key]: value } }));
  };

  const updateUpcoming = (
    index: number,
    field: 'date' | 'venue' | 'city' | 'entry',
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      upcomingShows: prev.upcomingShows.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleAddUpcoming = () => {
    setDraft((prev) => ({
      ...prev,
      upcomingShows: [
        ...prev.upcomingShows,
        { date: 'Fecha a confirmar', venue: 'Lugar', city: 'Maldonado', entry: 'Entrada libre' },
      ],
    }));
  };

  const handleDeleteUpcoming = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      upcomingShows:
        prev.upcomingShows.length > 1
          ? prev.upcomingShows.filter((_, i) => i !== index)
          : prev.upcomingShows,
    }));
  };

  const updateMember = (
    id: string,
    field: 'name' | 'role' | 'description' | 'imageUrl',
    value: string | null
  ) => {
    setDraft((prev) => ({
      ...prev,
      members: prev.members.map((member) => {
        if (member.id !== id) return member;
        if (field === 'imageUrl') return { ...member, imageUrl: value };
        return { ...member, [field]: value ?? '' };
      }),
    }));
  };

  const handleAddMember = () => {
    const newId = crearIdIntegrante('nuevo-integrante');
    const newMember: BandMember = {
      id: newId,
      name: 'Nuevo integrante',
      role: 'Músico',
      description: 'Aporte musical y presencia en vivo dentro de Grupo Consecuencia.',
      imageUrl: null,
    };
    setDraft((prev) => ({ ...prev, members: [...prev.members, newMember] }));
    setSelectedMemberId(newId);
    setActiveTab('integrantes');
  };

  const handleDeleteMember = (id: string) => {
    setDraft((prev) => {
      if (prev.members.length <= 1) return prev;
      const next = prev.members.filter((m) => m.id !== id);
      if (selectedMemberId === id) {
        setSelectedMemberId(next[0]?.id ?? '');
      }
      return { ...prev, members: next };
    });
  };

  const updateGalleryItem = (id: string, field: 'src' | 'alt' | 'caption', value: string | null) => {
    setDraft((prev) => ({
      ...prev,
      gallery: prev.gallery.map((item) => {
        if (item.id !== id) return item;
        if (field === 'src') return { ...item, src: value };
        return { ...item, [field]: value ?? '' };
      }),
    }));
  };

  const handleAddGalleryItem = () => {
    const newItem: GalleryItem = {
      id: `foto-${Date.now().toString(36)}`,
      src: null,
      alt: 'Fotografía en vivo de Grupo Consecuencia',
      caption: 'Presentación en vivo',
    };
    setDraft((prev) => ({ ...prev, gallery: [...prev.gallery, newItem] }));
  };

  const handleDeleteGalleryItem = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      gallery: prev.gallery.length > 1 ? prev.gallery.filter((g) => g.id !== id) : prev.gallery,
    }));
  };

  const handleAddVideo = () => {
    const parsedId = extraerIdYouTube(newVideoUrl);
    if (!parsedId) {
      setVideoFormError('Pegá un enlace válido de YouTube (watch?v=, youtu.be/ o ID de 11 caracteres).');
      return;
    }
    setVideoFormError('');
    setDraft((prev) => ({
      ...prev,
      videos: [
        {
          id: parsedId,
          title: newVideoTitle.trim() || 'Nuevo video de Grupo Consecuencia',
          duration: newVideoDuration.trim() || 'YouTube',
          tag: newVideoTag.trim() || 'Video',
          hasMaxRes: false,
        },
        ...prev.videos.filter((v) => v.id !== parsedId),
      ],
    }));
    setNewVideoUrl('');
    setNewVideoTitle('');
    setNewVideoDuration('');
  };

  const handleDeleteVideo = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      videos: prev.videos.length > 1 ? prev.videos.filter((v) => v.id !== id) : prev.videos,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
      await onSave(draft);
      setFeedback('Cambios guardados');
      setTimeout(() => setFeedback(''), 2500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudieron guardar los cambios.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setErrorMsg('');
    try {
      setDraft(DEFAULT_SITE_CONFIG);
      setSelectedMemberId(DEFAULT_SITE_CONFIG.members[0]?.id ?? '');
      await onSave(DEFAULT_SITE_CONFIG);
      setFeedback('Valores restaurados');
      setTimeout(() => setFeedback(''), 2500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudieron restaurar los valores.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/80"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col border-l border-white/12 bg-[#161619]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 sm:px-6 py-4 sm:py-5">
          <div>
            <h2 id="admin-drawer-title" className="font-serif text-xl sm:text-2xl font-semibold text-[#F5F4F0]">
              Editor Grupo Consecuencia
            </h2>
            <p className="mt-0.5 text-xs text-[#9E9E9E]">
              Subí fotos directo desde tu dispositivo · Guardado instantáneo
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/12 text-[#F5F4F0] hover:border-[#C8A96A] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Pestañas de navegación del editor */}
        <div
          role="tablist"
          aria-label="Secciones del panel"
          className="flex items-center gap-2 overflow-x-auto border-b border-white/10 bg-[#121215] px-5 sm:px-6 py-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'general'}
            onClick={() => setActiveTab('general')}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'general'
                ? 'bg-[#C8A96A] text-[#0E0E10] font-semibold'
                : 'border border-white/12 text-[#9E9E9E] hover:text-[#F5F4F0]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>General</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'shows'}
            onClick={() => setActiveTab('shows')}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors cursor-pointer tabular-nums ${
              activeTab === 'shows'
                ? 'bg-[#C8A96A] text-[#0E0E10] font-semibold'
                : 'border border-white/12 text-[#9E9E9E] hover:text-[#F5F4F0]'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Shows ({draft.upcomingShows.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'integrantes'}
            onClick={() => setActiveTab('integrantes')}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors cursor-pointer tabular-nums ${
              activeTab === 'integrantes'
                ? 'bg-[#C8A96A] text-[#0E0E10] font-semibold'
                : 'border border-white/12 text-[#9E9E9E] hover:text-[#F5F4F0]'
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Integrantes ({draft.members.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'galeria'}
            onClick={() => setActiveTab('galeria')}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors cursor-pointer tabular-nums ${
              activeTab === 'galeria'
                ? 'bg-[#C8A96A] text-[#0E0E10] font-semibold'
                : 'border border-white/12 text-[#9E9E9E] hover:text-[#F5F4F0]'
            }`}
          >
            <Images className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Galería y Redes</span>
          </button>
        </div>

        <form id="admin-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 sm:px-6 py-6 space-y-8">
          {/* ================= GENERAL Y TEXTOS ================= */}
          {activeTab === 'general' && (
            <>
              <div className="space-y-4">
                <h3 className="font-serif text-lg font-semibold text-[#C8A96A] border-b border-white/[0.08] pb-2">
                  Textos y Píldora del Hero
                </h3>

                <label className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0E0E10] p-4 cursor-pointer">
                  <div>
                    <span className="block text-sm font-medium text-[#F5F4F0]">
                      Mostrar píldora de próximo concierto
                    </span>
                    <span className="block text-xs text-[#9E9E9E] mt-0.5">
                      Activa o desactiva el acceso superior sobre el título principal.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.hero.enabled}
                    onChange={(e) => updateHero('enabled', e.target.checked)}
                    className="h-5 w-5 accent-[#C8A96A]"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="adm-hero-mode" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Modo de píldora
                    </label>
                    <select
                      id="adm-hero-mode"
                      value={draft.hero.mode}
                      onChange={(e) =>
                        updateHero('mode', e.target.value === 'booking' ? 'booking' : 'concert')
                      }
                      className="stage-input h-11 w-full rounded-xl px-4 text-sm"
                    >
                      <option value="concert">Próximo concierto</option>
                      <option value="booking">Disponibilidad de contrataciones</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="adm-hero-text" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Texto alternativo píldora
                    </label>
                    <input
                      id="adm-hero-text"
                      type="text"
                      value={draft.hero.bookingText}
                      onChange={(e) => updateHero('bookingText', e.target.value)}
                      className="stage-input h-11 w-full rounded-xl px-4 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-hero-h1" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Título principal
                    </label>
                    <input
                      id="adm-hero-h1"
                      type="text"
                      value={draft.hero.headlinePrefix}
                      onChange={(e) => updateHero('headlinePrefix', e.target.value)}
                      className="stage-input h-11 w-full rounded-xl px-4 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-hero-hl" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Palabra destacada (dorada)
                    </label>
                    <input
                      id="adm-hero-hl"
                      type="text"
                      value={draft.hero.headlineHighlight}
                      onChange={(e) => updateHero('headlineHighlight', e.target.value)}
                      className="stage-input h-11 w-full rounded-xl px-4 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="adm-hero-sub" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Bajada del Hero
                    </label>
                    <textarea
                      id="adm-hero-sub"
                      rows={2}
                      value={draft.hero.subtitle}
                      onChange={(e) => updateHero('subtitle', e.target.value)}
                      className="stage-input w-full rounded-xl px-4 py-3 text-sm leading-relaxed resize-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-serif text-lg font-semibold text-[#C8A96A] border-b border-white/[0.08] pb-2">
                  Presentación de «La Banda»
                </h3>
                <div>
                  <label htmlFor="adm-band-bio" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                    Texto de presentación
                  </label>
                  <textarea
                    id="adm-band-bio"
                    rows={4}
                    value={draft.band.bio}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, band: { ...prev.band, bio: e.target.value } }))
                    }
                    className="stage-input w-full rounded-xl px-4 py-3 text-sm leading-relaxed resize-none"
                  />
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0E0E10] p-4">
                  <AdminImageField
                    label="Foto grupal de la banda"
                    shape="portrait"
                    maxDimension={1000}
                    quality={0.78}
                    value={draft.band.groupPhoto}
                    onChange={(next) =>
                      setDraft((prev) => ({ ...prev, band: { ...prev.band, groupPhoto: next } }))
                    }
                    helperText="Se comprime automáticamente para cargar rápido en celulares."
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-serif text-lg font-semibold text-[#C8A96A] border-b border-white/[0.08] pb-2">
                  Imágenes de fondo (ventanas fijas)
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  {BACKGROUND_SLOTS.map((slot) => (
                    <div
                      key={slot.key}
                      className="rounded-xl border border-white/10 bg-[#0E0E10] p-4"
                    >
                      <AdminImageField
                        label={slot.label}
                        shape="landscape"
                        maxDimension={1100}
                        quality={0.72}
                        value={draft.backgrounds[slot.key]}
                        onChange={(next) => updateBackground(slot.key, next)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ================= SHOWS ================= */}
          {activeTab === 'shows' && (
            <>
              <div className="space-y-4">
                <h3 className="font-serif text-lg font-semibold text-[#C8A96A] border-b border-white/[0.08] pb-2">
                  Próximo Concierto
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="adm-title" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Título del evento
                    </label>
                    <input id="adm-title" type="text" value={draft.nextConcert.title} onChange={(e) => updateShow('title', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="adm-date" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Fecha completa
                    </label>
                    <input id="adm-date" type="text" value={draft.nextConcert.date} onChange={(e) => updateShow('date', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="adm-date-short" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Fecha corta (Hero)
                    </label>
                    <input id="adm-date-short" type="text" value={draft.nextConcert.dateShort} onChange={(e) => updateShow('dateShort', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="adm-time" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Hora
                    </label>
                    <input id="adm-time" type="text" value={draft.nextConcert.time} onChange={(e) => updateShow('time', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm tabular-nums" />
                  </div>
                  <div>
                    <label htmlFor="adm-city" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Ciudad
                    </label>
                    <input id="adm-city" type="text" value={draft.nextConcert.city} onChange={(e) => updateShow('city', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="adm-venue" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Lugar
                    </label>
                    <input id="adm-venue" type="text" value={draft.nextConcert.venue} onChange={(e) => updateShow('venue', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="adm-entry" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Entrada / Acceso
                    </label>
                    <input id="adm-entry" type="text" value={draft.nextConcert.entry} onChange={(e) => updateShow('entry', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="adm-address" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Dirección
                    </label>
                    <input id="adm-address" type="text" value={draft.nextConcert.address} onChange={(e) => updateShow('address', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="adm-map" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Enlace o iframe de Google Maps
                    </label>
                    <input id="adm-map" type="text" value={draft.nextConcert.mapUrl} onChange={(e) => updateShow('mapUrl', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-2">
                  <h3 className="font-serif text-lg font-semibold text-[#C8A96A]">
                    Próximas Fechas Confirmadas
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddUpcoming}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C8A96A]/50 bg-[#7A1C2B]/25 px-3.5 text-xs font-medium text-[#F5F4F0] hover:border-[#C8A96A] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#C8A96A]" aria-hidden="true" />
                    <span>Agregar fecha</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.upcomingShows.map((show, idx) => (
                    <div key={idx} className="rounded-xl border border-white/10 bg-[#0E0E10] p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-[#9E9E9E] tabular-nums">
                          Fecha #{idx + 1}
                        </span>
                        <button
                          type="button"
                          disabled={draft.upcomingShows.length <= 1}
                          onClick={() => handleDeleteUpcoming(idx)}
                          className="inline-flex items-center gap-1 text-xs text-[#F87171] hover:underline disabled:opacity-40 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Eliminar</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input type="text" aria-label={`Fecha ${idx + 1}`} placeholder="Fecha" value={show.date} onChange={(e) => updateUpcoming(idx, 'date', e.target.value)} className="stage-input h-10 rounded-lg px-3 text-sm" />
                        <input type="text" aria-label={`Lugar ${idx + 1}`} placeholder="Lugar" value={show.venue} onChange={(e) => updateUpcoming(idx, 'venue', e.target.value)} className="stage-input h-10 rounded-lg px-3 text-sm" />
                        <input type="text" aria-label={`Ciudad ${idx + 1}`} placeholder="Ciudad" value={show.city} onChange={(e) => updateUpcoming(idx, 'city', e.target.value)} className="stage-input h-10 rounded-lg px-3 text-sm" />
                        <input type="text" aria-label={`Entrada ${idx + 1}`} placeholder="Entrada" value={show.entry} onChange={(e) => updateUpcoming(idx, 'entry', e.target.value)} className="stage-input h-10 rounded-lg px-3 text-sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ================= INTEGRANTES ================= */}
          {activeTab === 'integrantes' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#C8A96A]">
                    Gestión de Integrantes
                  </h3>
                  <p className="mt-0.5 text-xs text-[#9E9E9E]">
                    Subí la foto desde tu dispositivo o dejala vacía para mostrar «Añadir imagen».
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddMember}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C8A96A]/50 bg-[#7A1C2B]/25 px-4 text-xs font-medium text-[#F5F4F0] hover:border-[#C8A96A] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#C8A96A]" aria-hidden="true" />
                  <span>Agregar integrante</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {draft.members.map((member, idx) => {
                  const active = selectedMember?.id === member.id;
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => setSelectedMemberId(member.id)}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C8A96A]/65 bg-[#0E0E10]'
                          : 'border-white/10 bg-[#111114] hover:border-white/25'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#F5F4F0]">
                          {member.name || `Integrante ${idx + 1}`}
                        </p>
                        <p className="truncate text-[11px] uppercase tracking-[0.12em] text-[#C8A96A]">
                          {member.role || 'Músico'}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-[#9E9E9E] tabular-nums">
                        #{idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedMember && (
                <div className="space-y-5 rounded-2xl border border-white/10 bg-[#0E0E10] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-lg font-semibold text-[#F5F4F0]">
                        {selectedMember.name || 'Sin nombre'}
                      </p>
                      <p className="text-xs uppercase tracking-[0.14em] text-[#C8A96A]">
                        {selectedMember.role || 'Músico'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteMember(selectedMember.id)}
                      disabled={draft.members.length <= 1}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 px-3.5 text-xs font-medium text-[#F87171] hover:border-[#F87171]/60 hover:bg-[#7A1C2B]/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Eliminar integrante</span>
                    </button>
                  </div>

                  <AdminImageField
                    label="Foto del integrante"
                    shape="circle"
                    maxDimension={600}
                    quality={0.8}
                    value={selectedMember.imageUrl}
                    onChange={(next) => updateMember(selectedMember.id, 'imageUrl', next)}
                    helperText="Elegí una foto vertical o retrato desde tu galería."
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="adm-member-name" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                        Nombre
                      </label>
                      <input
                        id="adm-member-name"
                        type="text"
                        value={selectedMember.name}
                        onChange={(e) => updateMember(selectedMember.id, 'name', e.target.value)}
                        className="stage-input h-11 w-full rounded-xl px-4 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="adm-member-role" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                        Puesto / Rol
                      </label>
                      <input
                        id="adm-member-role"
                        type="text"
                        value={selectedMember.role}
                        onChange={(e) => updateMember(selectedMember.id, 'role', e.target.value)}
                        className="stage-input h-11 w-full rounded-xl px-4 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="adm-member-desc" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                        Pequeña descripción
                      </label>
                      <textarea
                        id="adm-member-desc"
                        rows={3}
                        value={selectedMember.description}
                        onChange={(e) =>
                          updateMember(selectedMember.id, 'description', e.target.value)
                        }
                        className="stage-input w-full rounded-xl px-4 py-3 text-sm leading-relaxed resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= GALERÍA Y REDES ================= */}
          {activeTab === 'galeria' && (
            <>
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-2">
                  <h3 className="font-serif text-lg font-semibold text-[#C8A96A]">
                    Galería en vivo
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddGalleryItem}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C8A96A]/50 bg-[#7A1C2B]/25 px-3.5 text-xs font-medium text-[#F5F4F0] hover:border-[#C8A96A] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#C8A96A]" aria-hidden="true" />
                    <span>Agregar espacio</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.gallery.map((item, idx) => (
                    <div key={item.id} className="rounded-xl border border-white/10 bg-[#0E0E10] p-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-[#9E9E9E] tabular-nums">
                          Foto #{idx + 1}
                        </span>
                        <button
                          type="button"
                          disabled={draft.gallery.length <= 1}
                          onClick={() => handleDeleteGalleryItem(item.id)}
                          className="inline-flex items-center gap-1 text-xs text-[#F87171] hover:underline disabled:opacity-40 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Eliminar</span>
                        </button>
                      </div>

                      <AdminImageField
                        label="Imagen"
                        shape="landscape"
                        maxDimension={1000}
                        quality={0.76}
                        value={item.src}
                        onChange={(next) => updateGalleryItem(item.id, 'src', next)}
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          aria-label={`Epígrafe ${idx + 1}`}
                          placeholder="Descripción breve (al ampliar)"
                          value={item.caption}
                          onChange={(e) => updateGalleryItem(item.id, 'caption', e.target.value)}
                          className="stage-input h-10 rounded-lg px-3 text-sm"
                        />
                        <input
                          type="text"
                          aria-label={`Texto alternativo ${idx + 1}`}
                          placeholder="Texto alternativo"
                          value={item.alt}
                          onChange={(e) => updateGalleryItem(item.id, 'alt', e.target.value)}
                          className="stage-input h-10 rounded-lg px-3 text-sm"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="border-b border-white/[0.08] pb-2">
                  <h3 className="font-serif text-lg font-semibold text-[#C8A96A]">
                    Videos de YouTube ({draft.videos.length})
                  </h3>
                  <p className="mt-0.5 text-xs text-[#9E9E9E]">
                    Agregá cualquier enlace de su canal para que se reproduzca en la página y sume vistas en YouTube.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0E0E10] p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      aria-label="Enlace o ID de YouTube"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={newVideoUrl}
                      onChange={(e) => setNewVideoUrl(e.target.value)}
                      className="stage-input h-10 rounded-lg px-3 text-sm sm:col-span-2"
                    />
                    <input
                      type="text"
                      aria-label="Título del video"
                      placeholder="Título de la canción o show"
                      value={newVideoTitle}
                      onChange={(e) => setNewVideoTitle(e.target.value)}
                      className="stage-input h-10 rounded-lg px-3 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        aria-label="Categoría del video"
                        placeholder="En vivo"
                        value={newVideoTag}
                        onChange={(e) => setNewVideoTag(e.target.value)}
                        className="stage-input h-10 rounded-lg px-3 text-sm"
                      />
                      <input
                        type="text"
                        aria-label="Duración"
                        placeholder="3:45"
                        value={newVideoDuration}
                        onChange={(e) => setNewVideoDuration(e.target.value)}
                        className="stage-input h-10 rounded-lg px-3 text-sm tabular-nums"
                      />
                    </div>
                  </div>
                  {videoFormError && (
                    <p className="text-xs text-[#F87171]" role="alert">
                      {videoFormError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleAddVideo}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C8A96A]/50 bg-[#7A1C2B]/25 px-3.5 text-xs font-medium text-[#F5F4F0] hover:border-[#C8A96A] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#C8A96A]" aria-hidden="true" />
                    <span>Agregar video</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {draft.videos.map((video) => (
                    <div
                      key={video.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0E0E10] px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#F5F4F0]">{video.title}</p>
                        <p className="truncate text-xs text-[#9E9E9E] tabular-nums">
                          {video.tag} · {video.duration} · {video.id}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={draft.videos.length <= 1}
                        onClick={() => handleDeleteVideo(video.id)}
                        aria-label={`Eliminar video ${video.title}`}
                        className="inline-flex shrink-0 items-center gap-1 text-xs text-[#F87171] hover:underline disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-serif text-lg font-semibold text-[#C8A96A] border-b border-white/[0.08] pb-2">
                  Contrataciones y Redes
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="adm-phone" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Número visible
                    </label>
                    <input id="adm-phone" type="text" value={draft.contact.phoneDisplay} onChange={(e) => updateContact('phoneDisplay', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm tabular-nums" />
                  </div>
                  <div>
                    <label htmlFor="adm-wa" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      WhatsApp (sin +)
                    </label>
                    <input id="adm-wa" type="text" value={draft.contact.phoneWa} onChange={(e) => updateContact('phoneWa', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm tabular-nums" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="adm-booking-notice" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Aviso de contrataciones
                    </label>
                    <textarea
                      id="adm-booking-notice"
                      rows={2}
                      value={draft.contact.bookingNotice}
                      onChange={(e) => updateContact('bookingNotice', e.target.value)}
                      className="stage-input w-full rounded-xl px-4 py-3 text-sm leading-relaxed resize-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="adm-ig" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Instagram
                    </label>
                    <input id="adm-ig" type="url" value={draft.contact.instagram} onChange={(e) => updateContact('instagram', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="adm-yt" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      YouTube
                    </label>
                    <input id="adm-yt" type="url" value={draft.contact.youtube} onChange={(e) => updateContact('youtube', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="adm-fb" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                      Facebook
                    </label>
                    <input id="adm-fb" type="url" value={draft.contact.facebook} onChange={(e) => updateContact('facebook', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
                  </div>
                </div>
              </div>
            </>
          )}
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0E0E10] px-5 sm:px-6 py-4">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/15 px-4 text-xs font-medium text-[#9E9E9E] hover:text-[#F5F4F0] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restaurar</span>
          </button>

          <div className="flex items-center gap-3">
            {errorMsg ? (
              <span className="text-xs font-medium text-[#F87171]" role="alert">
                {errorMsg}
              </span>
            ) : (
              <span className="text-xs font-medium text-[#C8A96A]" aria-live="polite">
                {feedback}
              </span>
            )}
            <button
              type="submit"
              form="admin-form"
              disabled={saving}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#C8A96A] px-6 text-sm font-semibold text-[#0E0E10] hover:bg-[#D6B97E] disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? 'Guardando...' : 'Guardar cambios'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
