import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Database,
  Globe,
  Megaphone,
  MessageSquare,
  ShieldCheck,
  Users,
  Workflow,
} from 'lucide-react';
import type { ContactTopic } from './ContactSection';

interface BlueprintSpec {
  id: 'crm' | 'whatsapp' | 'automation' | 'web' | 'ujc';
  label: string;
  title: string;
  summary: string;
  topic: ContactTopic;
  modules: { label: string; detail: string }[];
  workflow: string[];
}

const BLUEPRINTS: BlueprintSpec[] = [
  {
    id: 'crm',
    label: 'Custom CRM',
    title: 'Tailored Sales, Support & Operations CRM',
    summary:
      'Unify customer records, sales stages, automated follow-ups, billing status, and role-based team dashboards in one private portal.',
    topic: 'Custom CRM System',
    modules: [
      { label: 'Lead & Deal Pipelines', detail: 'Custom stages, assignments & follow-up alerts' },
      { label: 'Client & Order History', detail: 'Invoices, tickets, notes & document storage' },
      { label: 'Role-Based Access', detail: 'Granular permissions for sales, ops & leadership' },
    ],
    workflow: ['Lead Captured', 'Assigned to Team', 'Follow-Up Scheduled', 'Invoice Generated'],
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp API',
    title: 'Official WhatsApp Business & Chat Automation',
    summary:
      'Connect verified WhatsApp messaging directly to your store, CRM, or booking engine for instant updates and automated support.',
    topic: 'WhatsApp Business Integration',
    modules: [
      { label: 'Automated Customer Flows', detail: 'Menu routing, FAQs & lead qualification' },
      { label: 'Instant Order & Booking Alerts', detail: 'Real-time confirmations & status receipts' },
      { label: 'Two-Way CRM Sync', detail: 'Log conversations directly on client profiles' },
    ],
    workflow: ['Order Placed', 'WhatsApp Sent', 'Customer Replies', 'CRM Updated'],
  },
  {
    id: 'automation',
    label: 'Automation',
    title: 'Cross-System Workflow & API Automation',
    summary:
      'Replace repetitive manual spreadsheets and copy-pasting with reliable background syncs across billing, inventory, and reporting.',
    topic: 'Business & Workflow Automation',
    modules: [
      { label: 'ERP & Inventory Sync', detail: 'Keep stock, warehouses & orders aligned' },
      { label: 'Scheduled Reporting', detail: 'Daily summaries delivered automatically' },
      { label: 'Webhook & API Bridges', detail: 'Connect payment, accounting & internal tools' },
    ],
    workflow: ['Event Triggered', 'Data Validated', 'Systems Synced', 'Summary Delivered'],
  },
  {
    id: 'web',
    label: 'Web Platform',
    title: 'High-Concurrency Websites & SaaS Applications',
    summary:
      'Fast, edge-ready websites, multi-tenant SaaS products, and client portals built cleanly to handle massive traffic spikes without slowing down.',
    topic: 'Website & Web Application',
    modules: [
      { label: 'Edge-Ready Speed', detail: 'Split bundles & static caching for peak loads' },
      { label: 'Custom User Portals', detail: 'Secure authentication & self-serve dashboards' },
      { label: 'Search & Accessibility', detail: 'Clean structure, fast load & mobile clarity' },
    ],
    workflow: ['Edge Cached UI', 'Fast Initial Paint', 'Interactive Flow', 'Global Scale'],
  },
  {
    id: 'ujc',
    label: 'UJC Ads',
    title: 'UJC Ads, Conversion Funnels & Lead Sync',
    summary:
      'Pair creator-style UJC Ads creatives with ultra-fast landing pages, server-side pixel tracking, automated WhatsApp replies, and CRM capture.',
    topic: 'UJC Ads & Performance Funnels',
    modules: [
      { label: 'UJC Video & Static Hooks', detail: 'High-converting creative angles tested fast' },
      { label: 'Pixel & CAPI Attribution', detail: 'Clean conversion tracking across Meta & Google' },
      { label: 'WhatsApp & CRM Capture', detail: 'Zero-leakage instant lead routing & follow-ups' },
    ],
    workflow: ['UJC Ad Hook', 'Fast Landing Page', 'WhatsApp Auto-Reply', 'CRM Lead Synced'],
  },
];

interface HeroBlueprintPreviewProps {
  onSelectBlueprint: (topic: ContactTopic) => void;
}

function getBlueprintIcon(id: BlueprintSpec['id']) {
  switch (id) {
    case 'crm':
      return Users;
    case 'whatsapp':
      return MessageSquare;
    case 'automation':
      return Workflow;
    case 'web':
      return Globe;
    case 'ujc':
      return Megaphone;
  }
}

export function HeroBlueprintPreview({ onSelectBlueprint }: HeroBlueprintPreviewProps) {
  const [activeId, setActiveId] = useState<BlueprintSpec['id']>('crm');
  const [focusedModule, setFocusedModule] = useState<number>(0);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);

  const active = BLUEPRINTS.find((item) => item.id === activeId) ?? BLUEPRINTS[0];
  const ActiveIcon = getBlueprintIcon(active.id);

  // Zero-re-render pointer spotlight directly on GPU transform
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    const spot = spotlightRef.current;
    if (!card || !spot) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spot.style.transform = `translate3d(${(x - 190).toFixed(1)}px, ${(y - 190).toFixed(1)}px, 0)`;
    spot.style.opacity = '1';
  };

  const handlePointerLeave = () => {
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden border border-slate-300/90 bg-white shadow-[0_24px_60px_-24px_rgba(11,17,32,0.16)] dark:border-slate-800 dark:bg-[#0C1018] dark:shadow-[0_28px_72px_-24px_rgba(0,0,0,0.85)]"
    >
      {/* Pointer-following subtle surface spotlight */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-0 h-[380px] w-[380px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform bg-[radial-gradient(circle,rgba(217,119,6,0.11)_0%,rgba(14,116,144,0.04)_45%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(245,158,11,0.14)_0%,rgba(56,189,248,0.06)_45%,transparent_72%)]"
      />

      {/* Subtle architectural corner registration marks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-20 h-3 w-3 border-t-2 border-l-2 border-amber-600 dark:border-amber-500"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 z-20 h-3 w-3 border-t-2 border-r-2 border-amber-600 dark:border-amber-500"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-20 h-3 w-3 border-b-2 border-l-2 border-amber-600 dark:border-amber-500"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 z-20 h-3 w-3 border-r-2 border-b-2 border-amber-600 dark:border-amber-500"
      />

      {/* Interactive Blueprint Switcher Header */}
      <div className="relative z-10 border-b border-slate-200 bg-slate-50/90 px-2.5 py-2 sm:px-3.5 sm:py-2.5 dark:border-slate-800 dark:bg-[#080B11]/95">
        <div
          role="tablist"
          aria-label="Explore custom software capabilities"
          className="flex items-center gap-1 overflow-x-auto"
        >
          {BLUEPRINTS.map((item) => {
            const isActive = item.id === activeId;
            return (
              <motion.button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.14 }}
                onClick={() => {
                  setActiveId(item.id);
                  setFocusedModule(0);
                }}
                className={`relative shrink-0 rounded-xs px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors sm:px-3 sm:text-xs ${
                  isActive
                    ? 'text-white dark:text-[#07090E]'
                    : 'text-slate-600 hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="hero-blueprint-tab-bg"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-xs bg-[#0B1120] dark:bg-amber-500"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Animated Architecture Canvas */}
      <div className="relative z-10 p-5 sm:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-5"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-amber-600/25 bg-amber-500/10 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
                <ActiveIcon className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold tracking-tight text-[#0B1120] sm:text-[17px] dark:text-slate-50">
                  {active.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                  {active.summary}
                </p>
              </div>
            </div>

            {/* Interactive Core Architecture Modules */}
            <div className="divide-y divide-slate-200 border border-slate-200 bg-slate-50/80 dark:divide-slate-800 dark:border-slate-800 dark:bg-[#07090E]/90">
              {active.modules.map((mod, idx) => {
                const isSelected = focusedModule === idx;
                return (
                  <button
                    key={mod.label}
                    type="button"
                    onMouseEnter={() => setFocusedModule(idx)}
                    onClick={() => setFocusedModule(idx)}
                    className={`flex w-full flex-col gap-0.5 px-3.5 py-2.5 text-left transition-colors sm:flex-row sm:items-center sm:justify-between ${
                      isSelected
                        ? 'bg-amber-500/[0.06] dark:bg-amber-500/[0.08]'
                        : 'hover:bg-slate-100/80 dark:hover:bg-[#121824]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`font-mono text-[11px] font-semibold tabular-nums transition-colors ${
                          isSelected
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span className="text-xs font-semibold text-[#0B1120] dark:text-slate-100">
                        {mod.label}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{mod.detail}</span>
                  </button>
                );
              })}
            </div>

            {/* End-to-End Flow Steps with Subtle Animated Signal Beam */}
            <div>
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  Typical Workflow Flow
                </p>
                <span className="font-mono text-[11px] text-amber-700 dark:text-amber-500">
                  4-Stage Execution
                </span>
              </div>

              <div className="relative mt-2.5">
                {/* Connecting architectural signal rail behind workflow stages */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-4 left-4 hidden h-px -translate-y-1/2 overflow-hidden bg-slate-200 sm:block dark:bg-slate-800"
                >
                  <div className="blueprint-beam h-full w-1/3 bg-gradient-to-r from-transparent via-amber-500 to-transparent" />
                </div>

                <div className="relative z-10 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {active.workflow.map((step, idx) => (
                    <motion.div
                      key={step}
                      whileHover={{ y: -2 }}
                      transition={{ duration: 0.14 }}
                      className="border border-slate-200 bg-white px-2.5 py-2 transition-colors hover:border-amber-500/60 dark:border-slate-800 dark:bg-[#0A0E15] dark:hover:border-amber-500/50"
                    >
                      <span className="block font-mono text-[10px] tabular-nums text-amber-700 dark:text-amber-500">
                        Step {idx + 1}
                      </span>
                      <span className="mt-0.5 block text-xs font-medium text-[#0B1120] dark:text-slate-200">
                        {step}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer Action Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/90 px-5 py-3 dark:border-slate-800 dark:bg-[#080B11]/95">
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-600 dark:text-amber-500" aria-hidden="true" />
            <span>Built around your workflow</span>
          </span>
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <Database className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>Cloud &amp; edge ready</span>
          </span>
          <span className="hidden items-center gap-1.5 md:inline-flex">
            <Bot className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>Full code ownership</span>
          </span>
        </div>

        <motion.button
          type="button"
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.96 }}
          transition={{ duration: 0.14 }}
          onClick={() => onSelectBlueprint(active.topic)}
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-sm px-2 py-1 font-mono text-xs font-semibold whitespace-nowrap text-amber-700 transition-colors hover:bg-amber-500/10 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
        >
          <span>Build with this blueprint</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </motion.button>
      </div>
    </div>
  );
}
