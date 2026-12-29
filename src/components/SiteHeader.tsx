import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { BrandMark } from './BrandMark';

const NAV_ITEMS = [
  { label: 'Services', sectionId: 'services' },
  { label: 'Solutions', sectionId: 'solutions' },
  { label: 'Clients', sectionId: 'clients' },
  { label: 'Pricing', sectionId: 'pricing' },
  { label: 'Contact', sectionId: 'contact' },
];

export function SiteHeader() {
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSectionLink = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (pathname === '/') {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.replaceState(null, '', `/#${sectionId}`);
        return;
      }
    }
    navigate(`/#${sectionId}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-[#F6F7F9]/96 dark:border-slate-800/90 dark:bg-[#07090E]/96">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 md:gap-8">
        {/* Zone 1: Nano Banana Brand Mark + Single Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="inline-flex shrink-0 items-center gap-2 text-sm font-bold tracking-tight whitespace-nowrap text-[#0B1120] sm:gap-2.5 sm:text-base dark:text-slate-50"
        >
          <BrandMark />
          <span>Setu Engineering</span>
        </Link>

        {/* Zone 2: Clean Single-Line Engineering Company Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.sectionId}
              href={`/#${item.sectionId}`}
              onClick={(e) => {
                e.preventDefault();
                handleSectionLink(item.sectionId);
              }}
              className="shrink-0 text-sm font-medium whitespace-nowrap text-slate-600 transition-colors hover:text-[#0B1120] hover:underline hover:underline-offset-4 dark:text-slate-400 dark:hover:text-slate-50"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Animated Theme Toggle + Primary Action + Mobile Menu Trigger */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <motion.button
            type="button"
            whileHover={{ y: -1, scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.14 }}
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-slate-300 bg-white text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 hover:text-[#0B1120] dark:border-slate-800 dark:bg-[#0C1018] dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-[#141A26] dark:active:bg-[#141A26] dark:hover:text-slate-50"
          >
            <AnimatePresence mode="wait" initial={false}>
              {theme === 'dark' ? (
                <motion.span
                  key="sun"
                  initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 45, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.16 }}
                  className="inline-flex"
                >
                  <Sun className="h-4 w-4" aria-hidden="true" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ rotate: 45, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -45, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.16 }}
                  className="inline-flex"
                >
                  <Moon className="h-4 w-4" aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -1.5, scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => handleSectionLink('contact')}
            className="btn-sheen group inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm bg-[#0B1120] px-2.5 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-slate-800 sm:px-4 dark:bg-amber-500 dark:text-[#07090E] dark:hover:bg-amber-600 dark:active:bg-amber-600"
          >
            <span>Start a Project</span>
            <ArrowRight
              className="hidden h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 sm:inline-block"
              aria-hidden="true"
            />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.93 }}
            transition={{ duration: 0.14 }}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-slate-300 bg-white text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 hover:text-[#0B1120] md:hidden dark:border-slate-800 dark:bg-[#0C1018] dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-[#141A26] dark:active:bg-[#141A26] dark:hover:text-slate-50"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </motion.button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-primary-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-[#0C1018]"
          >
            <div className="flex flex-col divide-y divide-slate-200 dark:divide-slate-800">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.sectionId}
                  href={`/#${item.sectionId}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSectionLink(item.sectionId);
                  }}
                  className="py-2.5 text-sm font-medium text-[#0B1120] transition-colors hover:text-amber-700 dark:text-slate-100 dark:hover:text-amber-400"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
