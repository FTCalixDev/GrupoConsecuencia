import { type FormEvent, useEffect, useState } from 'react';
import { LockOpen, Plus, RotateCcw, Save, Trash2, Users, X } from 'lucide-react';
import type { BandMember, SiteConfig } from '../types/site';
import {
  ADMIN_PASS_DEFAULT,
  DEFAULT_SITE_CONFIG,
  crearIdIntegrante,
  sanitizarImagenUrl,
} from '../utils/siteLogic';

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
              Ingresá la contraseña para actualizar la información del sitio en tiempo real.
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

interface AdminPanelDrawerProps {
  open: boolean;
  config: SiteConfig;
  onClose: () => void;
  onSave: (next: SiteConfig) => Promise<void>;
}

export function AdminPanelDrawer({ open, config, onClose, onSave }: AdminPanelDrawerProps) {
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [activeTab, setActiveTab] = useState<'general' | 'integrantes'>('general');
  const [selectedMemberId, setSelectedMemberId] = useState<string>(config.members[0]?.id ?? '');
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(config);
      setSelectedMemberId((prev) =>
        config.members.some((m) => m.id === prev) ? prev : (config.members[0]?.id ?? '')
      );
      setFeedback('');
    }
  }, [open, config]);

  if (!open) return null;

  const selectedMember: BandMember | undefined =
    draft.members.find((m) => m.id === selectedMemberId) ?? draft.members[0];

  const updateMember = (
    id: string,
    field: 'name' | 'role' | 'description' | 'imageUrl',
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      members: prev.members.map((member) => {
        if (member.id !== id) return member;
        if (field === 'imageUrl') {
          return { ...member, imageUrl: value.trim() ? value : null };
        }
        return { ...member, [field]: value };
      }),
    }));
  };

  const handleAddMember = () => {
    const newId = crearIdIntegrante('nuevo-integrante');
    const newMember: BandMember = {
      id: newId,
      name: 'Nuevo integrante',
      role: 'Músico',
      description: 'Aporte musical y presencia en vivo dentro de la formación de Grupo Consecuencia.',
      imageUrl: null,
    };
    setDraft((prev) => ({
      ...prev,
      members: [...prev.members, newMember],
    }));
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

  const updateShow = (key: keyof SiteConfig['nextConcert'], value: string) => {
    setDraft((prev) => ({ ...prev, nextConcert: { ...prev.nextConcert, [key]: value } }));
  };

  const updateContact = (key: keyof SiteConfig['contact'], value: string) => {
    setDraft((prev) => ({ ...prev, contact: { ...prev.contact, [key]: value } }));
  };

  const updateUpcoming = (index: number, field: 'date' | 'venue' | 'city' | 'entry', value: string) => {
    setDraft((prev) => {
      const next = prev.upcomingShows.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      );
      return { ...prev, upcomingShows: next };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave(draft);
    setSaving(false);
    setFeedback('Cambios guardados');
    setTimeout(() => setFeedback(''), 2500);
  };

  const handleReset = async () => {
    setDraft(DEFAULT_SITE_CONFIG);
    setSelectedMemberId(DEFAULT_SITE_CONFIG.members[0]?.id ?? '');
    await onSave(DEFAULT_SITE_CONFIG);
    setFeedback('Valores restaurados');
    setTimeout(() => setFeedback(''), 2500);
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
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <h2 id="admin-drawer-title" className="font-serif text-2xl font-semibold text-[#F5F4F0]">
              Editor Grupo Consecuencia
            </h2>
            <p className="mt-0.5 text-xs text-[#9E9E9E]">
              Guardado local instantáneo · Listo para Cloudflare Workers KV
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 text-[#F5F4F0] hover:border-[#C8A96A] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Pestañas de navegación del editor */}
        <div
          role="tablist"
          aria-label="Secciones del panel"
          className="flex items-center gap-2 border-b border-white/10 bg-[#121215] px-6 py-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'general'}
            onClick={() => setActiveTab('general')}
            className={`h-9 rounded-full px-4 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'general'
                ? 'bg-[#C8A96A] text-[#0E0E10] font-semibold'
                : 'border border-white/12 bg-transparent text-[#9E9E9E] hover:text-[#F5F4F0]'
            }`}
          >
            Sitio y Shows
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'integrantes'}
            onClick={() => setActiveTab('integrantes')}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors cursor-pointer tabular-nums ${
              activeTab === 'integrantes'
                ? 'bg-[#C8A96A] text-[#0E0E10] font-semibold'
                : 'border border-white/12 bg-transparent text-[#9E9E9E] hover:text-[#F5F4F0]'
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Integrantes ({draft.members.length})</span>
          </button>
        </div>

        <form id="admin-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
          {activeTab === 'general' && (
          <>
          {/* Píldora del Hero */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg font-semibold text-[#C8A96A] border-b border-white/[0.08] pb-2">
              Píldora del Hero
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
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    hero: { ...prev.hero, enabled: e.target.checked },
                  }))
                }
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
                    setDraft((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, mode: e.target.value === 'booking' ? 'booking' : 'concert' },
                    }))
                  }
                  className="stage-input h-11 w-full rounded-xl px-4 text-sm"
                >
                  <option value="concert">Próximo concierto</option>
                  <option value="booking">Disponibilidad de contrataciones</option>
                </select>
              </div>
              <div>
                <label htmlFor="adm-hero-text" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                  Texto alternativo
                </label>
                <input
                  id="adm-hero-text"
                  type="text"
                  value={draft.hero.bookingText}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, bookingText: e.target.value },
                    }))
                  }
                  className="stage-input h-11 w-full rounded-xl px-4 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Próximo concierto */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg font-semibold text-[#C8A96A] border-b border-white/[0.08] pb-2">
              Próximo Concierto
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="adm-title" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">Título del evento</label>
                <input id="adm-title" type="text" value={draft.nextConcert.title} onChange={(e) => updateShow('title', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
              </div>
              <div>
                <label htmlFor="adm-date" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">Fecha completa</label>
                <input id="adm-date" type="text" value={draft.nextConcert.date} onChange={(e) => updateShow('date', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
              </div>
              <div>
                <label htmlFor="adm-date-short" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">Fecha corta (Hero)</label>
                <input id="adm-date-short" type="text" value={draft.nextConcert.dateShort} onChange={(e) => updateShow('dateShort', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
              </div>
              <div>
                <label htmlFor="adm-time" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">Hora</label>
                <input id="adm-time" type="text" value={draft.nextConcert.time} onChange={(e) => updateShow('time', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm tabular-nums" />
              </div>
              <div>
                <label htmlFor="adm-city" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">Ciudad</label>
                <input id="adm-city" type="text" value={draft.nextConcert.city} onChange={(e) => updateShow('city', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
              </div>
              <div>
                <label htmlFor="adm-venue" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">Lugar</label>
                <input id="adm-venue" type="text" value={draft.nextConcert.venue} onChange={(e) => updateShow('venue', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
              </div>
              <div>
                <label htmlFor="adm-entry" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">Entrada / Acceso</label>
                <input id="adm-entry" type="text" value={draft.nextConcert.entry} onChange={(e) => updateShow('entry', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="adm-address" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">Dirección</label>
                <input id="adm-address" type="text" value={draft.nextConcert.address} onChange={(e) => updateShow('address', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="adm-map" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">Enlace o iframe de Google Maps</label>
                <input id="adm-map" type="text" value={draft.nextConcert.mapUrl} onChange={(e) => updateShow('mapUrl', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
              </div>
            </div>
          </div>

          {/* Próximas fechas */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg font-semibold text-[#C8A96A] border-b border-white/[0.08] pb-2">
              Próximas Fechas Confirmadas
            </h3>
            <div className="space-y-4">
              {draft.upcomingShows.map((show, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#0E0E10] p-4">
                  <input type="text" aria-label={`Fecha ${idx + 1}`} placeholder="Fecha" value={show.date} onChange={(e) => updateUpcoming(idx, 'date', e.target.value)} className="stage-input h-10 rounded-lg px-3 text-sm" />
                  <input type="text" aria-label={`Lugar ${idx + 1}`} placeholder="Lugar" value={show.venue} onChange={(e) => updateUpcoming(idx, 'venue', e.target.value)} className="stage-input h-10 rounded-lg px-3 text-sm" />
                  <input type="text" aria-label={`Ciudad ${idx + 1}`} placeholder="Ciudad" value={show.city} onChange={(e) => updateUpcoming(idx, 'city', e.target.value)} className="stage-input h-10 rounded-lg px-3 text-sm" />
                  <input type="text" aria-label={`Entrada ${idx + 1}`} placeholder="Entrada" value={show.entry} onChange={(e) => updateUpcoming(idx, 'entry', e.target.value)} className="stage-input h-10 rounded-lg px-3 text-sm" />
                </div>
              ))}
            </div>
          </div>

          {/* WhatsApp y Redes */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg font-semibold text-[#C8A96A] border-b border-white/[0.08] pb-2">
              Contrataciones y Redes
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="adm-phone" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">Número visible</label>
                <input id="adm-phone" type="text" value={draft.contact.phoneDisplay} onChange={(e) => updateContact('phoneDisplay', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm tabular-nums" />
              </div>
              <div>
                <label htmlFor="adm-wa" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">WhatsApp (sin +)</label>
                <input id="adm-wa" type="text" value={draft.contact.phoneWa} onChange={(e) => updateContact('phoneWa', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm tabular-nums" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="adm-ig" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">Instagram</label>
                <input id="adm-ig" type="url" value={draft.contact.instagram} onChange={(e) => updateContact('instagram', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="adm-yt" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">YouTube</label>
                <input id="adm-yt" type="url" value={draft.contact.youtube} onChange={(e) => updateContact('youtube', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="adm-fb" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">Facebook</label>
                <input id="adm-fb" type="url" value={draft.contact.facebook} onChange={(e) => updateContact('facebook', e.target.value)} className="stage-input h-11 w-full rounded-xl px-4 text-sm" />
              </div>
            </div>
          </div>
          </>
          )}

          {activeTab === 'integrantes' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#C8A96A]">
                    Gestión de Integrantes
                  </h3>
                  <p className="mt-0.5 text-xs text-[#9E9E9E]">
                    Los cambios actualizan el carrusel de «La Banda» al guardar.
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

              {/* Selector de integrantes */}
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

              {/* Editor del integrante seleccionado */}
              {selectedMember && (
                <div className="space-y-5 rounded-2xl border border-white/10 bg-[#0E0E10] p-5">
                  <div className="flex flex-wrap items-center gap-4 border-b border-white/[0.08] pb-4">
                    {sanitizarImagenUrl(selectedMember.imageUrl) ? (
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#C8A96A]/45 bg-[#2A2A2E]">
                        <img
                          src={sanitizarImagenUrl(selectedMember.imageUrl)!}
                          alt={selectedMember.name}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#C8A96A]/35 bg-[#2A2A2E] px-1 text-center">
                        <span className="text-[10px] leading-tight text-[#9E9E9E]">
                          Añadir imagen
                        </span>
                      </div>
                    )}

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
                      title={
                        draft.members.length <= 1
                          ? 'Debe haber al menos un integrante'
                          : 'Eliminar integrante'
                      }
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 px-3.5 text-xs font-medium text-[#F87171] hover:border-[#F87171]/60 hover:bg-[#7A1C2B]/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Eliminar integrante</span>
                    </button>
                  </div>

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
                    <div className="sm:col-span-2">
                      <label htmlFor="adm-member-photo" className="block text-sm font-medium text-[#F5F4F0] mb-1.5">
                        Ruta o URL de la foto
                      </label>
                      <input
                        id="adm-member-photo"
                        type="text"
                        value={selectedMember.imageUrl ?? ''}
                        onChange={(e) =>
                          updateMember(selectedMember.id, 'imageUrl', e.target.value)
                        }
                        placeholder="Ej: /assets/aistudio/... o https://... (vacío muestra «Añadir imagen»)"
                        className="stage-input h-11 w-full rounded-xl px-4 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0E0E10] px-6 py-4">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/15 px-4 text-xs font-medium text-[#9E9E9E] hover:text-[#F5F4F0] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restaurar</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-[#C8A96A]" aria-live="polite">
              {feedback}
            </span>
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
