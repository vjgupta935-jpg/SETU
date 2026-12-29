import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Mail, MessageSquare, X } from 'lucide-react';
import { buildMailtoHref, buildWhatsAppHref } from '../config/company';

interface ContactToolModalProps {
  open: boolean;
  onClose: () => void;
}

interface ToolRequestRecord {
  id: string;
  email: string;
  requestType: string;
  subject: string;
  details: string;
  createdAt: string;
}

const REQUESTS_KEY = 'setu-tool-requests';

function readRequests(): ToolRequestRecord[] {
  try {
    const raw = window.localStorage.getItem(REQUESTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ToolRequestRecord[]) : [];
  } catch {
    return [];
  }
}

export function ContactToolModal({ open, onClose }: ContactToolModalProps) {
  const [email, setEmail] = useState('');
  const [requestType, setRequestType] = useState('Custom Software Build');
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<ToolRequestRecord | null>(null);
  const [recentCount, setRecentCount] = useState(0);

  useEffect(() => {
    if (open) {
      setError(null);
      setSubmittedRecord(null);
      setRecentCount(readRequests().length);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanDetails = details.trim();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter a valid email address so we can follow up.');
      return;
    }
    if (cleanSubject.length < 3) {
      setError('Enter a concise project topic or service name (at least 3 characters).');
      return;
    }
    if (cleanDetails.length < 10) {
      setError('Add a brief description of your workflow or requirement (at least 10 characters).');
      return;
    }

    const record: ToolRequestRecord = {
      id: `req_${Date.now()}`,
      email: cleanEmail,
      requestType,
      subject: cleanSubject,
      details: cleanDetails,
      createdAt: new Date().toISOString(),
    };

    const nextList = [record, ...readRequests()].slice(0, 10);
    try {
      window.localStorage.setItem(REQUESTS_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore storage restrictions
    }

    setSubmittedRecord(record);
    setRecentCount(nextList.length);
    setSubject('');
    setDetails('');
    setError(null);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="contact-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="contact-modal-panel"
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg border border-slate-300 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#0C1018]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="contact-modal-title"
                  className="text-lg font-bold tracking-tight text-[#0B1120] dark:text-slate-50"
                >
                  Start a Project With Setu Engineering
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Share your custom software, CRM, automation, WhatsApp, website, or UJC Ads idea and we will get back with a tailored estimate.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project inquiry modal"
                className="rounded-sm p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0B1120] dark:text-slate-400 dark:hover:bg-[#141A26] dark:hover:text-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {submittedRecord ? (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 space-y-4"
              >
                <div className="border border-emerald-300 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/25">
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Project inquiry saved</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-emerald-900/85 dark:text-emerald-200/85">
                    Saved <strong>{submittedRecord.subject}</strong> ({submittedRecord.requestType}) for{' '}
                    <span className="font-mono">{submittedRecord.email}</span> ({recentCount}{' '}
                    {recentCount === 1 ? 'request' : 'requests'} logged).
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="text-xs font-medium text-slate-600 hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100"
                  >
                    Submit another inquiry
                  </button>
                  <div className="flex items-center gap-2">
                    <motion.a
                      href={buildMailtoHref(`${submittedRecord.requestType}: ${submittedRecord.subject}`)}
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.96 }}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1120] transition-colors hover:border-amber-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-100 dark:hover:border-amber-500 dark:hover:bg-[#141A26] dark:active:bg-[#141A26]"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Email</span>
                    </motion.a>
                    <motion.a
                      href={buildWhatsAppHref(`${submittedRecord.requestType} — ${submittedRecord.subject}: ${submittedRecord.details}`)}
                      target="_blank"
                      rel="noreferrer"
                      whileHover={{ y: -1.5, scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      className="btn-sheen group inline-flex items-center gap-1.5 rounded-sm bg-[#0B1120] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-[#07090E] dark:hover:bg-amber-600 dark:active:bg-amber-600"
                    >
                      <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Send on WhatsApp</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </motion.a>
                  </div>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200"
                    >
                      Your Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="mt-1.5 w-full rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0B1120] placeholder:text-slate-400 focus:border-amber-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-type"
                      className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200"
                    >
                      Service Needed
                    </label>
                    <select
                      id="contact-type"
                      value={requestType}
                      onChange={(e) => setRequestType(e.target.value)}
                      className="mt-1.5 w-full rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0B1120] focus:border-amber-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-100 dark:focus:border-amber-500"
                    >
                      <option value="Custom Software Build">Custom Software Build</option>
                      <option value="Custom CRM or Automation">Custom CRM or Automation</option>
                      <option value="WhatsApp / Website Project">WhatsApp / Website Project</option>
                      <option value="UJC Ads & Performance Funnels">UJC Ads &amp; Performance Funnels</option>
                      <option value="Cloud, APIs & Engineering Support">Cloud, APIs &amp; Support</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200"
                  >
                    Project Title or Summary
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Custom CRM Portal or WhatsApp Order Alerts"
                    className="mt-1.5 w-full rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0B1120] placeholder:text-slate-400 focus:border-amber-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-details"
                    className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200"
                  >
                    Project &amp; Workflow Details
                  </label>
                  <textarea
                    id="contact-details"
                    rows={3}
                    required
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Share your goals, key features, integrations, or desired timeline..."
                    className="mt-1.5 w-full resize-y rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0B1120] placeholder:text-slate-400 focus:border-amber-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-500"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={onClose}
                    className="rounded-sm border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-[#141A26] dark:active:bg-[#141A26]"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    type="submit"
                    whileHover={{ y: -1.5, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    className="btn-sheen rounded-sm bg-[#0B1120] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-[#07090E] dark:hover:bg-amber-600 dark:active:bg-amber-600"
                  >
                    Submit Inquiry
                  </motion.button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
