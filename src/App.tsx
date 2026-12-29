import { useCallback, useEffect, useRef, useState } from 'react';
import type { PageId, SiteConfig } from './types/site';
import {
  DEFAULT_SITE_CONFIG,
  cargarDatosAdmin,
  guardarDatosAdmin,
  parsePageFromHash,
} from './utils/siteLogic';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { Footer } from './components/Footer';
import { AdminAuthModal, AdminPanelDrawer } from './components/AdminModals';
import { HomePage } from './components/pages/HomePage';
import { NextShowPage } from './components/pages/NextShowPage';
import { BandPage } from './components/pages/BandPage';
import { MusicPage } from './components/pages/MusicPage';
import { BookingPage } from './components/pages/BookingPage';
import { LoadingScreen } from './components/LoadingScreen';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(() =>
    typeof window !== 'undefined' ? parsePageFromHash(window.location.hash) : 'inicio'
  );
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [authOpen, setAuthOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<number | null>(null);

  // Cargar configuración guardada (localStorage / Cloudflare KV)
  useEffect(() => {
    let active = true;
    cargarDatosAdmin().then((loaded) => {
      if (active) setConfig(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  // Sincronización con botón Atrás/Adelante y hash de URL
  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(parsePageFromHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Atajo secreto Ctrl + Shift + A y Escape para cerrar modales
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAuthOpen(true);
      } else if (e.key === 'Escape') {
        setAuthOpen(false);
        setAdminOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = useCallback((page: PageId) => {
    setCurrentPage(page);
    const nextHash = `#${page}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAdminCreditClick = useCallback(() => {
    clickCountRef.current += 1;
    if (clickTimerRef.current) {
      window.clearTimeout(clickTimerRef.current);
    }
    clickTimerRef.current = window.setTimeout(() => {
      clickCountRef.current = 0;
    }, 2200);

    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      setAuthOpen(true);
    }
  }, []);

  const handleSaveConfig = useCallback(async (next: SiteConfig) => {
    const saved = await guardarDatosAdmin(next);
    setConfig(saved);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  return (
    <div className="min-h-[100svh] flex flex-col bg-[#0E0E10] text-[#F5F4F0]">
      {showIntro && <LoadingScreen onComplete={handleIntroComplete} />}
      <Navbar currentPage={currentPage} onNavigate={navigate} />

      <main className="flex-1">
        {currentPage === 'inicio' && <HomePage config={config} onNavigate={navigate} />}
        {currentPage === 'proximo-show' && (
          <NextShowPage config={config} onNavigate={navigate} />
        )}
        {currentPage === 'la-banda' && <BandPage config={config} />}
        {currentPage === 'musica-redes' && <MusicPage config={config} />}
        {currentPage === 'contrataciones' && <BookingPage config={config} />}
      </main>

      <Footer onNavigate={navigate} onAdminCreditClick={handleAdminCreditClick} />
      <BottomNav currentPage={currentPage} onNavigate={navigate} />

      <AdminAuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => {
          setAuthOpen(false);
          setAdminOpen(true);
        }}
      />

      <AdminPanelDrawer
        open={adminOpen}
        config={config}
        onClose={() => setAdminOpen(false)}
        onSave={handleSaveConfig}
      />
    </div>
  );
}
