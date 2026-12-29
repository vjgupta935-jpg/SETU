import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MessageSquare,
  Phone,
} from 'lucide-react';
import { COMPANY_CONTACT } from '../config/company';
import { copyTextToClipboard } from '../lib/browserActions';

export const CONTACT_TOPICS = [
  'Custom Software Development',
  'Custom CRM System',
  'Business & Workflow Automation',
  'WhatsApp Business Integration',
  'Website & Web Application',
  'UJC Ads & Performance Funnels',
  'Cloud, APIs & Engineering Support',
  'Other Custom Project',
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

const TIMELINES = ['Immediate / Urgent', '1–2 Months', 'Flexible / Exploring'] as const;
type ProjectTimeline = (typeof TIMELINES)[number];

const PREFERRED_CHANNELS = ['WhatsApp', 'Email', 'Phone Call'] as const;
type PreferredChannel = (typeof PREFERRED_CHANNELS)[number];

interface ContactSectionProps {
  selectedTopic: ContactTopic;
  onTopicChange: (topic: ContactTopic) => void;
}

interface StoredInquiry {
  id: string;
  contactName: string;
  email: string;
  phone: string;
  requestType: string;
  timeline: string;
  preferredChannel: string;
  subject: string;
  details: string;
  createdAt: string;
}

const REQUESTS_KEY = 'setu-tool-requests';

function readStoredInquiries(): StoredInquiry[] {
  try {
    const raw = window.localStorage.getItem(REQUESTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredInquiry[]) : [];
  } catch {
    return [];
  }
}

export function ContactSection({
  selectedTopic,
  onTopicChange,
}: ContactSectionProps) {
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [timeline, setTimeline] = useState<ProjectTimeline>('1–2 Months');
  const [preferredChannel, setPreferredChannel] = useState<PreferredChannel>('WhatsApp');
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<StoredInquiry | null>(null);
  const [copiedChannel, setCopiedChannel] = useState<'horizon-email' | 'email' | 'phone' | null>(
    null,
  );
  const [savedCount, setSavedCount] = useState<number>(() =>
    typeof window !== 'undefined' ? readStoredInquiries().length : 0,
  );

  const handleCopy = async (channel: 'horizon-email' | 'email' | 'phone', value: string) => {
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedChannel(channel);
      setTimeout(() => setCopiedChannel(null), 1600);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = contactName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanDetails = details.trim();

    if (cleanName.length < 2) {
      setError('Please enter your name or company name (at least 2 characters).');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address so our team can reach back out.');
      return;
    }
    if (cleanDetails.length < 10) {
      setError('Please share a few details about what you want to build (at least 10 characters).');
      return;
    }

    const record: StoredInquiry = {
      id: `inq_${Date.now()}`,
      contactName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      requestType: selectedTopic,
      timeline,
      preferredChannel,
      subject: `${selectedTopic} — ${cleanName}`,
      details: cleanDetails,
      createdAt: new Date().toISOString(),
    };

    const nextList = [record, ...readStoredInquiries()].slice(0, 15);
    try {
      window.localStorage.setItem(REQUESTS_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore storage quota errors
    }

    setSubmitted(record);
    setSavedCount(nextList.length);
    setContactName('');
    setEmail('');
    setPhone('');
    setDetails('');
    setError(null);
  };

  const buildDetailedWhatsAppUrl = (inquiry: StoredInquiry) => {
    const lines = [
      `Hello Setu Engineering,`,
      `Name / Company: ${inquiry.contactName}`,
      `Email: ${inquiry.email}`,
      inquiry.phone ? `Phone / WhatsApp: ${inquiry.phone}` : null,
      `Service Needed: ${inquiry.requestType}`,
      `Target Timeline: ${inquiry.timeline}`,
      `Preferred Reply: ${inquiry.preferredChannel}`,
      `Project Summary: ${inquiry.details}`,
    ].filter(Boolean);
    return `https://wa.me/${COMPANY_CONTACT.whatsappDigits}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const buildDetailedMailtoUrl = (inquiry: StoredInquiry) => {
    const body = [
      `Name / Company: ${inquiry.contactName}`,
      `Email: ${inquiry.email}`,
      inquiry.phone ? `Phone / WhatsApp: ${inquiry.phone}` : null,
      `Service Needed: ${inquiry.requestType}`,
      `Target Timeline: ${inquiry.timeline}`,
      `Preferred Reply: ${inquiry.preferredChannel}`,
      ``,
      `Project Details:`,
      inquiry.details,
    ]
      .filter((line) => line !== null)
      .join('\n');
    return `mailto:${COMPANY_CONTACT.email}?subject=${encodeURIComponent(`Project Inquiry: ${inquiry.requestType} (${inquiry.contactName})`)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-section-heading"
      className="scroll-mt-20 border-t border-slate-200 pt-16 dark:border-slate-800"
    >
      {/* Horizon & Direct Contact Editorial Band */}
      <div className="relative mb-10 overflow-hidden border border-slate-300 bg-white/88 p-7 sm:p-10 dark:border-slate-800 dark:bg-[#0A0E15]/88">

        <div className="relative z-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-500">
                Section 06 · Horizon &amp; Contact
              </p>
              <h2
                id="contact-section-heading"
                className="mt-2 text-balance text-3xl font-bold tracking-tight text-[#0B1120] sm:text-5xl sm:leading-[1.06] dark:text-slate-50"
              >
                Got Something{' '}
                <span className="block text-amber-700 dark:text-amber-500">Worth Building?</span>
              </h2>
            </div>
            <p className="max-w-sm font-mono text-xs leading-relaxed text-slate-600 sm:text-[13px] dark:text-slate-400">
              Open for custom software engineering, tailored CRM builds, official WhatsApp Business workflows, automation pipelines, high-concurrency websites, and UJC Ads funnels.
            </p>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-7 dark:border-slate-800">
            <h3 className="text-xl font-bold tracking-tight text-[#0B1120] sm:text-2xl dark:text-slate-100">
              Let&apos;s ship reliable systems that hold up under real load.
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Whether you need a custom CRM, automated ERP workflows, official WhatsApp messaging, a full web application, or UJC Ads campaigns—write to our team directly or submit your brief below.
            </p>

            {/* Signature Direct Email & Copy Address Pill Row */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-b border-slate-200 py-5 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <a
                  href={`mailto:${COMPANY_CONTACT.email}?subject=${encodeURIComponent(`Project & Pricing Inquiry: ${selectedTopic}`)}`}
                  className="group inline-flex items-center gap-2.5 font-mono text-lg font-bold tracking-tight text-[#0B1120] transition-colors hover:text-amber-700 sm:text-2xl dark:text-slate-50 dark:hover:text-amber-400"
                >
                  <Mail
                    className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-500"
                    aria-hidden="true"
                  />
                  <span className="break-all">{COMPANY_CONTACT.email}</span>
                  <ArrowUpRight
                    className="h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-600 dark:group-hover:text-amber-400"
                    aria-hidden="true"
                  />
                </a>

                <motion.button
                  type="button"
                  whileHover={{ y: -1.5, scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.14 }}
                  onClick={() => handleCopy('horizon-email', COMPANY_CONTACT.email)}
                  aria-label="Copy company email address"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 bg-slate-50 px-4 py-2 font-mono text-xs font-semibold whitespace-nowrap text-[#0B1120] transition-colors hover:border-amber-600 hover:bg-white dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-200 dark:hover:border-amber-500 dark:hover:bg-[#141A26] dark:active:bg-[#141A26]"
                >
                  {copiedChannel === 'horizon-email' ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>Copied Address</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Address</span>
                    </>
                  )}
                </motion.button>
              </div>

              <motion.a
                href={`https://wa.me/${COMPANY_CONTACT.whatsappDigits}?text=${encodeURIComponent(`Hello Setu Engineering, I would like to discuss building: ${selectedTopic}.`)}`}
                target="_blank"
                rel="noreferrer"
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.14 }}
                className="btn-sheen group inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0B1120] px-4 py-2 font-mono text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-[#07090E] dark:hover:bg-amber-600 dark:active:bg-amber-600"
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WhatsApp Direct</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </motion.a>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Direct Channels Column */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-[#0B1120] dark:text-slate-50">
              Tell us what you want to build.
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Pricing varies based on service depth, integrations, and timeline. Reach our team via email, WhatsApp, or phone—or fill out the structured brief alongside.
            </p>

            {/* Direct Contact Channels */}
            <div className="mt-6 divide-y divide-slate-200 border border-slate-300 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0C1018]">
              <div className="flex items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-500" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">Email</p>
                    <a
                      href={`mailto:${COMPANY_CONTACT.email}?subject=${encodeURIComponent(`Project & Pricing Inquiry: ${selectedTopic}`)}`}
                      className="block truncate text-sm font-semibold text-[#0B1120] hover:text-amber-700 dark:text-slate-100 dark:hover:text-amber-400"
                    >
                      {COMPANY_CONTACT.email}
                    </a>
                  </div>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ duration: 0.12 }}
                  onClick={() => handleCopy('email', COMPANY_CONTACT.email)}
                  aria-label="Copy company email address"
                  className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 transition-colors hover:border-amber-600 hover:bg-white dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-300 dark:hover:border-amber-500 dark:hover:bg-[#141A26] dark:active:bg-[#141A26]"
                >
                  {copiedChannel === 'email' ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </motion.button>
              </div>

              <div className="flex items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <MessageSquare className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-500" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      WhatsApp Business
                    </p>
                    <a
                      href={`https://wa.me/${COMPANY_CONTACT.whatsappDigits}?text=${encodeURIComponent(`Hello Setu Engineering, I would like to discuss pricing and scope for: ${selectedTopic}.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="block truncate text-sm font-semibold text-[#0B1120] hover:text-amber-700 dark:text-slate-100 dark:hover:text-amber-400"
                    >
                      {COMPANY_CONTACT.whatsappDisplay}
                    </a>
                  </div>
                </div>
                <motion.a
                  href={`https://wa.me/${COMPANY_CONTACT.whatsappDigits}?text=${encodeURIComponent(`Hello Setu Engineering, I would like to discuss pricing and scope for: ${selectedTopic}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ y: -1, scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.14 }}
                  className="btn-sheen group inline-flex shrink-0 items-center gap-1 rounded-sm bg-[#0B1120] px-2.5 py-1 font-mono text-[11px] font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-[#07090E] dark:hover:bg-amber-600 dark:active:bg-amber-600"
                >
                  Chat
                  <ArrowRight
                    className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </motion.a>
              </div>

              <div className="flex items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-500" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      Phone Number
                    </p>
                    <a
                      href={COMPANY_CONTACT.phoneHref}
                      className="block truncate text-sm font-semibold text-[#0B1120] hover:text-amber-700 dark:text-slate-100 dark:hover:text-amber-400"
                    >
                      {COMPANY_CONTACT.phoneDisplay}
                    </a>
                  </div>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ duration: 0.12 }}
                  onClick={() => handleCopy('phone', COMPANY_CONTACT.phoneDisplay)}
                  aria-label="Copy company phone number"
                  className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 transition-colors hover:border-amber-600 hover:bg-white dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-300 dark:hover:border-amber-500 dark:hover:bg-[#141A26] dark:active:bg-[#141A26]"
                >
                  {copiedChannel === 'phone' ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
            <p className="font-mono text-xs text-slate-600 dark:text-slate-400">
              NDA-ready custom engagements · Clear pricing breakdown within 1 business day.
            </p>
          </div>
        </div>

        {/* Right Interactive Project Brief Form */}
        <div className="relative border border-slate-300 bg-white p-6 sm:p-7 lg:col-span-7 dark:border-slate-800 dark:bg-[#0C1018]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-px -left-px h-2.5 w-2.5 border-t-2 border-l-2 border-amber-600 dark:border-amber-500"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-px -right-px h-2.5 w-2.5 border-t-2 border-r-2 border-amber-600 dark:border-amber-500"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-[#0B1120] dark:text-slate-50">
                Request a Custom Software Quote
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Select what you need, set your timeline, and send your brief directly to our engineers.
              </p>
            </div>
            {savedCount > 0 && (
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {savedCount} {savedCount === 1 ? 'brief' : 'briefs'} saved
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="submitted-state"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="mt-6 space-y-5"
              >
                <div className="border border-emerald-300 bg-emerald-50/70 p-4 dark:border-emerald-900/70 dark:bg-emerald-950/25">
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Inquiry received</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-emerald-900/90 dark:text-emerald-200/85">
                    Saved your project brief for <strong>{submitted.contactName}</strong> under{' '}
                    <strong>{submitted.requestType}</strong> ({submitted.timeline}). You can launch WhatsApp or Email below with your full brief pre-filled for an instant conversation.
                  </p>
                </div>

                <div className="border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-[#07090E] dark:text-slate-300">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <span className="text-slate-400">Service: </span>
                      <span className="font-semibold">{submitted.requestType}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Preferred reply: </span>
                      <span className="font-semibold">{submitted.preferredChannel}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <motion.a
                    href={buildDetailedWhatsAppUrl(submitted)}
                    target="_blank"
                    rel="noreferrer"
                    whileHover={{ y: -1.5, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    className="btn-sheen group inline-flex items-center gap-1.5 rounded-sm bg-[#0B1120] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-[#07090E] dark:hover:bg-amber-600 dark:active:bg-amber-600"
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Send Brief on WhatsApp</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </motion.a>
                  <motion.a
                    href={buildDetailedMailtoUrl(submitted)}
                    whileHover={{ y: -1.5, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1120] transition-colors hover:border-amber-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-100 dark:hover:border-amber-500 dark:hover:bg-[#141A26] dark:active:bg-[#141A26]"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open Email Draft</span>
                  </motion.a>
                  <motion.button
                    type="button"
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setSubmitted(null)}
                    className="ml-auto text-xs font-medium text-slate-600 hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100"
                  >
                    Send another brief
                  </motion.button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form-state"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                onSubmit={handleSubmit}
                className="mt-5 space-y-4"
                noValidate
              >
                {/* Interactive Service Selection Grid */}
                <div>
                  <span className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200">
                    Service Needed
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Service Needed"
                    className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2"
                  >
                    {CONTACT_TOPICS.map((topic) => {
                      const active = selectedTopic === topic;
                      return (
                        <motion.button
                          key={topic}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.97 }}
                          transition={{ duration: 0.12 }}
                          onClick={() => onTopicChange(topic)}
                          className={`flex items-center justify-between rounded-sm border px-3 py-2 text-left text-xs font-medium transition-colors ${
                            active
                              ? 'border-amber-600 bg-amber-50/70 text-[#0B1120] dark:border-amber-500 dark:bg-amber-500/15 dark:text-amber-300'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-[#07090E] dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-[#111722] dark:active:bg-[#141B28]'
                          }`}
                        >
                          <span className="truncate">{topic}</span>
                          {active && (
                            <Check
                              className="ml-2 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400"
                              aria-hidden="true"
                            />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Contact Identity Row */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="home-contact-name"
                      className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200"
                    >
                      Name &amp; Company
                    </label>
                    <input
                      id="home-contact-name"
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Aarav · Horizon Tech"
                      className="mt-1.5 w-full rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0B1120] placeholder:text-slate-400 focus:border-amber-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="home-contact-email"
                      className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200"
                    >
                      Work Email
                    </label>
                    <input
                      id="home-contact-email"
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
                      htmlFor="home-contact-phone"
                      className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="home-contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98..."
                      className="mt-1.5 w-full rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0B1120] placeholder:text-slate-400 focus:border-amber-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Timeline & Preferred Reply Channel */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="home-contact-timeline"
                      className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200"
                    >
                      Target Timeline
                    </label>
                    <select
                      id="home-contact-timeline"
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value as ProjectTimeline)}
                      className="mt-1.5 w-full rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0B1120] focus:border-amber-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-100 dark:focus:border-amber-500"
                    >
                      {TIMELINES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200">
                      Preferred Reply Channel
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Preferred Reply Channel"
                      className="mt-1.5 grid grid-cols-3 gap-1.5"
                    >
                      {PREFERRED_CHANNELS.map((ch) => {
                        const active = preferredChannel === ch;
                        return (
                          <motion.button
                            key={ch}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.96 }}
                            transition={{ duration: 0.12 }}
                            onClick={() => setPreferredChannel(ch)}
                            className={`relative rounded-sm border px-2 py-2 text-center text-xs font-medium whitespace-nowrap transition-colors ${
                              active
                                ? 'border-[#0B1120] text-white dark:border-amber-500 dark:text-[#07090E]'
                                : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-[#111722] dark:active:bg-[#141B28]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="reply-channel-pill"
                                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                                className="absolute inset-0 bg-[#0B1120] dark:bg-amber-500"
                              />
                            )}
                            <span className="relative z-10">{ch}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Project Goals */}
                <div>
                  <label
                    htmlFor="home-contact-details"
                    className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200"
                  >
                    Project Goals &amp; Requirements
                  </label>
                  <textarea
                    id="home-contact-details"
                    rows={3}
                    required
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Share what kind of software, CRM, automation, WhatsApp workflow, UJC Ads funnel, or website you want to build..."
                    className="mt-1.5 w-full resize-y rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-[#0B1120] placeholder:text-slate-400 focus:border-amber-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-500"
                  />
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.p
                      key="contact-error"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      role="alert"
                      className="text-xs font-medium text-red-600 dark:text-red-400"
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    Pricing tailored per project · Direct engineering response
                  </span>
                  <motion.button
                    type="submit"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                    className="btn-sheen group inline-flex items-center gap-2 rounded-sm bg-[#0B1120] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-[#07090E] dark:hover:bg-amber-600 dark:active:bg-amber-600"
                  >
                    <span>Request Quote</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </motion.button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
