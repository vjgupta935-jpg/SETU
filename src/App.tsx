import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ThemeProvider } from './context/ThemeContext';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { CursorBackground } from './components/CursorBackground';
import type { LegalModalType } from './components/LegalModal';
import { HomePage } from './pages/HomePage';

// Lazy-load secondary routes and modals so initial page load stays tiny under 100K+ concurrent traffic
const ToolPage = lazy(() =>
  import('./pages/ToolPage').then((m) => ({ default: m.ToolPage })),
);
const LlmsViewerPage = lazy(() =>
  import('./pages/LlmsViewerPage').then((m) => ({ default: m.LlmsViewerPage })),
);
const SitemapPage = lazy(() =>
  import('./pages/SitemapPage').then((m) => ({ default: m.SitemapPage })),
);
const LegalModal = lazy(() =>
  import('./components/LegalModal').then((m) => ({ default: m.LegalModal })),
);
const ContactToolModal = lazy(() =>
  import('./components/ContactToolModal').then((m) => ({ default: m.ContactToolModal })),
);

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace(/^#/, '');
      const attemptScroll = () => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return true;
        }
        return false;
      };
      if (!attemptScroll()) {
        setTimeout(attemptScroll, 60);
      }
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function RouteFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="h-40 animate-pulse border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0C1018]" />
    </div>
  );
}

function AppShell() {
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="relative flex min-h-screen flex-col bg-[#F6F7F9] text-[#0B1120] dark:bg-[#07090E] dark:text-slate-100">
      <CursorBackground />
      <ScrollManager />
      <SiteHeader />
      <main className="relative z-10 flex-1">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route
              path="/"
              element={<HomePage onOpenContact={() => setContactOpen(true)} />}
            />
            <Route path="/tools/:slug" element={<ToolPage />} />
            <Route path="/llms-viewer" element={<LlmsViewerPage />} />
            <Route path="/sitemap" element={<SitemapPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <div className="relative z-10">
        <SiteFooter
          onOpenLegal={(type) => setLegalModal(type)}
          onOpenContact={() => setContactOpen(true)}
        />
      </div>
      <Suspense fallback={null}>
        <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
        <ContactToolModal open={contactOpen} onClose={() => setContactOpen(false)} />
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </ThemeProvider>
    </MotionConfig>
  );
}
