import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

export type LegalModalType = 'privacy' | 'terms' | null;

interface LegalModalProps {
  type: LegalModalType;
  onClose: () => void;
}

export function LegalModal({ type, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!type) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [type, onClose]);

  const isPrivacy = type === 'privacy';

  return (
    <AnimatePresence>
      {type && (
        <motion.div
          key="legal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="legal-panel"
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex max-h-[85vh] w-full max-w-xl flex-col border border-slate-300 bg-white shadow-xl dark:border-slate-800 dark:bg-[#0C1018]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <h2
                  id="legal-modal-title"
                  className="text-lg font-bold tracking-tight text-[#0B1120] dark:text-slate-50"
                >
                  {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
                </h2>
                <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                  Setu Engineering · Effective December 2026
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={isPrivacy ? 'Close privacy policy' : 'Close terms of service'}
                className="rounded-sm p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0B1120] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto px-6 py-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {isPrivacy ? (
                <>
                  <section>
                    <h3 className="text-sm font-semibold text-[#0B1120] dark:text-slate-100">
                      1. Client-First Confidentiality
                    </h3>
                    <p className="mt-1">
                      Information shared through project inquiries, consultations, and custom software engagements is used solely to scope, estimate, and deliver your requested software or service.
                    </p>
                  </section>
                  <section>
                    <h3 className="text-sm font-semibold text-[#0B1120] dark:text-slate-100">
                      2. Zero Advertising Trackers
                    </h3>
                    <p className="mt-1">
                      We do not embed behavioral ad pixels, invasive session replay scripts, or third-party marketing trackers across our website or tools.
                    </p>
                  </section>
                  <section>
                    <h3 className="text-sm font-semibold text-[#0B1120] dark:text-slate-100">
                      3. Browser Storage
                    </h3>
                    <p className="mt-1">
                      Your browser localStorage is used strictly to remember your Dark/Light theme preference and, if you submit a Project Inquiry form, to display your local confirmation summary. You can clear this data at any time in your browser settings.
                    </p>
                  </section>
                </>
              ) : (
                <>
                  <section>
                    <h3 className="text-sm font-semibold text-[#0B1120] dark:text-slate-100">
                      1. Custom Software &amp; Service Scopes
                    </h3>
                    <p className="mt-1">
                      All custom software, CRM, workflow automation, WhatsApp Business API, and website engagements are scoped individually with clear deliverables, timelines, and pricing prior to project kickoff.
                    </p>
                  </section>
                  <section>
                    <h3 className="text-sm font-semibold text-[#0B1120] dark:text-slate-100">
                      2. Code Ownership &amp; Delivery
                    </h3>
                    <p className="mt-1">
                      Upon completion and final milestone settlement, custom software deliverables and agreed intellectual property are transferred cleanly according to the project agreement.
                    </p>
                  </section>
                  <section>
                    <h3 className="text-sm font-semibold text-[#0B1120] dark:text-slate-100">
                      3. Free Browser Utilities
                    </h3>
                    <p className="mt-1">
                      Optional developer utilities hosted on secondary routes execute locally inside your browser and are provided &ldquo;as is&rdquo; without express or implied warranties.
                    </p>
                  </section>
                </>
              )}
            </div>

            <div className="flex justify-end border-t border-slate-200 px-6 py-3.5 dark:border-slate-800">
              <motion.button
                type="button"
                whileHover={{ y: -1, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={onClose}
                className="btn-sheen rounded-sm bg-[#0B1120] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-[#07090E] dark:hover:bg-amber-600 dark:active:bg-amber-600"
              >
                Close
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
