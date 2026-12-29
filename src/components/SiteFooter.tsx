import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { COMPANY_CONTACT, buildMailtoHref, buildWhatsAppHref } from '../config/company';
import { BrandMark } from './BrandMark';
import type { LegalModalType } from './LegalModal';

interface SiteFooterProps {
  onOpenLegal: (type: Exclude<LegalModalType, null>) => void;
  onOpenContact: () => void;
}

const CORE_SERVICE_LINKS = [
  'Custom Software Development',
  'Custom CRM & Portals',
  'Workflow & Process Automation',
  'WhatsApp Business Integration',
  'Websites & Web Applications',
  'UJC Ads & Performance Funnels',
];

export function SiteFooter({
  onOpenLegal,
  onOpenContact,
}: SiteFooterProps) {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0A0E15]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Mission & Direct Contact Column */}
          <div className="md:col-span-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-[#0B1120] dark:text-slate-50"
            >
              <BrandMark size="sm" />
              <span>Setu Engineering</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Full-stack software engineering for ambitious companies—building custom CRMs, business automation, WhatsApp integrations, websites, and scalable web platforms.
            </p>
            <div className="mt-4 space-y-1.5 font-mono text-xs text-slate-600 dark:text-slate-400">
              <div>
                <span className="text-slate-400 dark:text-slate-500">Email: </span>
                <a
                  href={buildMailtoHref()}
                  className="hover:text-[#0B1120] dark:hover:text-slate-100"
                >
                  {COMPANY_CONTACT.email}
                </a>
              </div>
              <div>
                <span className="text-slate-400 dark:text-slate-500">WhatsApp: </span>
                <a
                  href={buildWhatsAppHref()}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#0B1120] dark:hover:text-slate-100"
                >
                  {COMPANY_CONTACT.whatsappDisplay}
                </a>
              </div>
              <div>
                <span className="text-slate-400 dark:text-slate-500">Phone: </span>
                <a
                  href={COMPANY_CONTACT.phoneHref}
                  className="hover:text-[#0B1120] dark:hover:text-slate-100"
                >
                  {COMPANY_CONTACT.phoneDisplay}
                </a>
              </div>
            </div>
            <div className="mt-4">
              <motion.button
                type="button"
                whileHover={{ y: -1.5, scale: 1.015 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.14 }}
                onClick={onOpenContact}
                className="group inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-slate-50 px-3 py-1.5 font-mono text-xs font-semibold text-[#0B1120] transition-colors hover:border-amber-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0C1018] dark:text-slate-200 dark:hover:border-amber-500 dark:hover:bg-[#141A26] dark:active:bg-[#141A26]"
              >
                <span>Start a Project / Contact</span>
                <ArrowRight
                  className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </motion.button>
            </div>
          </div>

          {/* Company Column */}
          <div className="md:col-span-2">
            <h2 className="font-mono text-xs font-semibold text-[#0B1120] dark:text-slate-100">
              Company
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to="/#services"
                  className="text-slate-600 transition-colors hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Services
                </Link>
              </li>
              <li>
                <Link
                  to="/#solutions"
                  className="text-slate-600 transition-colors hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Solutions
                </Link>
              </li>
              <li>
                <Link
                  to="/#clients"
                  className="text-slate-600 transition-colors hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Clients
                </Link>
              </li>
              <li>
                <Link
                  to="/#pricing"
                  className="text-slate-600 transition-colors hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Pricing
                </Link>
              </li>
              <li>
                <Link
                  to="/#contact"
                  className="text-slate-600 transition-colors hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Core Services Column */}
          <div className="md:col-span-3">
            <h2 className="font-mono text-xs font-semibold text-[#0B1120] dark:text-slate-100">
              Engineering Services
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {CORE_SERVICE_LINKS.map((label) => (
                <li key={label}>
                  <Link
                    to="/#services"
                    className="text-slate-600 transition-colors hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Specs & Legal Column */}
          <div className="md:col-span-3">
            <h2 className="font-mono text-xs font-semibold text-[#0B1120] dark:text-slate-100">
              Open Specs &amp; Legal
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to="/llms-viewer"
                  className="text-slate-600 transition-colors hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  /llms.txt Viewer
                </Link>
              </li>
              <li>
                <Link
                  to="/sitemap"
                  className="text-slate-600 transition-colors hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Sitemap Overview
                </Link>
              </li>
              <li>
                <a
                  href="/robots.txt"
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-600 transition-colors hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  robots.txt
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="text-left text-slate-600 transition-colors hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="text-left text-slate-600 transition-colors hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="text-left font-medium text-amber-700 transition-colors hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
                >
                  Request a Custom Quote
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-6 font-mono text-xs text-slate-500 sm:flex-row sm:items-center dark:border-slate-800 dark:text-slate-400">
          <p>© {new Date().getFullYear()} Setu Engineering. Custom software, automation, and web engineering.</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="/llms.txt"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#0B1120] dark:hover:text-slate-100"
            >
              Raw llms.txt
            </a>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#0B1120] dark:hover:text-slate-100"
            >
              sitemap.xml
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
