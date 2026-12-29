import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  CloudCog,
  Code2,
  Copy,
  Cpu,
  Globe,
  Layers,
  Lock,
  Mail,
  Megaphone,
  MessageSquare,
  Phone,
  Workflow,
  Zap,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { HeroBlueprintPreview } from '../components/HeroBlueprintPreview';
import { ContactSection, type ContactTopic } from '../components/ContactSection';
import { COMPANY_CONTACT, buildMailtoHref, buildWhatsAppHref } from '../config/company';
import { copyTextToClipboard } from '../lib/browserActions';
import { buildHomeJsonLd, SITE_BRAND } from '../lib/seoAssets';
import architectureVisualImg from '../assets/images/setu_engineering_architecture_1797354810059.jpg';

interface HomePageProps {
  onOpenContact: () => void;
}

const ARCHITECTURE_VISUAL_SRC = architectureVisualImg;

interface ServiceItem {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  topic: ContactTopic;
}

const SOFTWARE_SERVICES: ServiceItem[] = [
  {
    index: '01',
    title: 'Custom Software Development',
    subtitle: 'Web, SaaS & Enterprise Systems',
    description:
      'Have a unique product idea or complex operational workflow? We design and engineer reliable custom software from the ground up—tailored around your exact business logic, permissions, and growth roadmap.',
    deliverables: ['Custom web apps', 'SaaS platforms', 'Enterprise portals'],
    topic: 'Custom Software Development',
  },
  {
    index: '02',
    title: 'Custom CRM & Business Portals',
    subtitle: 'Customer & Pipeline Management',
    description:
      'Build a CRM that actually fits the way your sales and support teams work. Track leads, manage client histories, automate follow-ups, generate invoices, and view clear real-time reports in one place.',
    deliverables: ['Lead pipelines', 'Role permissions', 'Custom dashboards'],
    topic: 'Custom CRM System',
  },
  {
    index: '03',
    title: 'Workflow & Process Automation',
    subtitle: 'Connected Systems & Pipelines',
    description:
      'Eliminate repetitive manual tasks across departments. We connect your billing, inventory, spreadsheets, and internal databases with dependable API integrations and scheduled background jobs.',
    deliverables: ['API integrations', 'Data synchronization', 'Automated reporting'],
    topic: 'Business & Workflow Automation',
  },
  {
    index: '04',
    title: 'WhatsApp Business & Messaging',
    subtitle: 'Official API & Chat Workflows',
    description:
      'Reach customers where they respond fastest. We build official WhatsApp Business API integrations for instant order alerts, automated customer support, appointment reminders, and direct CRM syncing.',
    deliverables: ['WhatsApp API bots', 'Instant order alerts', 'CRM chat sync'],
    topic: 'WhatsApp Business Integration',
  },
  {
    index: '05',
    title: 'Websites & Web Applications',
    subtitle: 'Corporate Sites & Digital Presence',
    description:
      'Fast, accessible, SEO-ready company websites, product showcases, and interactive client portals engineered for clear storytelling, strong mobile performance, and high-traffic reliability.',
    deliverables: ['Company websites', 'Client portals', 'Technical SEO'],
    topic: 'Website & Web Application',
  },
  {
    index: '06',
    title: 'Cloud, APIs & Engineering Support',
    subtitle: 'Scalable Infrastructure & Care',
    description:
      'From edge-cached architectures and database optimization to modernizing existing codebases, our engineering team ensures your software handles peak concurrent traffic smoothly without slowdowns.',
    deliverables: ['Backend APIs', 'High-concurrency scaling', 'Ongoing maintenance'],
    topic: 'Cloud, APIs & Engineering Support',
  },
];

type SolutionFilter =
  | 'All'
  | 'CRM & Operations'
  | 'WhatsApp & Messaging'
  | 'UJC Ads & Growth'
  | 'Web & SaaS';

interface SolutionBlueprint {
  index: string;
  category: Exclude<SolutionFilter, 'All'>;
  title: string;
  outcome: string;
  highlights: string[];
  spanClass: string;
  topic: ContactTopic;
}

const UJC_ADS_SERVICE: ServiceItem = {
  index: '07',
  title: 'UJC Ads & Performance Funnels',
  subtitle: 'Growth Creatives + Ad Tech Integration',
  description:
    'Launch high-converting UJC Ads campaigns backed by real conversion engineering. We combine creator-style video and social ad production with fast dedicated landing pages, server-side Pixel & CAPI attribution, instant WhatsApp lead auto-replies, and direct CRM pipeline capture.',
  deliverables: [
    'UJC video & static ad creatives',
    'High-speed ad landing pages',
    'Pixel / CAPI + WhatsApp CRM sync',
  ],
  topic: 'UJC Ads & Performance Funnels',
};

const SOLUTION_BLUEPRINTS: SolutionBlueprint[] = [
  {
    index: '01',
    category: 'CRM & Operations',
    title: 'Unified CRM, Billing & Team Operations Portal',
    outcome:
      'Replace fragmented spreadsheets with one fast workspace where sales, support, and accounts collaborate in real time—complete with lead routing, custom approvals, and automated invoice exports.',
    highlights: ['Role-based access control', 'Automated follow-up queues', 'Real-time team analytics'],
    spanClass: 'lg:col-span-7',
    topic: 'Custom CRM System',
  },
  {
    index: '02',
    category: 'WhatsApp & Messaging',
    title: 'Official WhatsApp Business & Instant Alerts',
    outcome:
      'Automate order confirmations, booking reminders, support routing, and lead capture directly inside WhatsApp with seamless sync back to your CRM.',
    highlights: ['Verified Business API', 'Automated reply menus', 'Two-way CRM logging'],
    spanClass: 'lg:col-span-5',
    topic: 'WhatsApp Business Integration',
  },
  {
    index: '03',
    category: 'CRM & Operations',
    title: 'Automated Inventory, ERP & Payment Pipelines',
    outcome:
      'Keep stock counts, payment gateways, dispatch updates, and accounting ledgers automatically synchronized with zero manual re-entry.',
    highlights: ['Event-driven webhooks', 'Scheduled background syncs', 'Audit-ready error handling'],
    spanClass: 'lg:col-span-5',
    topic: 'Business & Workflow Automation',
  },
  {
    index: '04',
    category: 'Web & SaaS',
    title: 'High-Concurrency Web Platforms Built for 100K+ Traffic Spikes',
    outcome:
      'Engineered with split JavaScript bundles, CDN edge caching, and stateless API patterns so your website or SaaS stays responsive even when 1,00,000+ visitors arrive simultaneously.',
    highlights: ['Sub-second edge delivery', 'Zero database lock bottlenecks', 'Mobile-first responsive UI'],
    spanClass: 'lg:col-span-7',
    topic: 'Custom Software Development',
  },
  {
    index: '05',
    category: 'UJC Ads & Growth',
    title: 'UJC Ads Creative Engine + Zero-Leakage Lead Funnel',
    outcome:
      'Stop losing paid ad clicks to slow pages or missed follow-ups. We pair scroll-stopping UJC Ads creatives with instant-loading landing funnels, clean Meta/Google CAPI attribution, and automatic WhatsApp + CRM lead routing.',
    highlights: ['Creator-style UJC hooks', 'Server-side CAPI tracking', 'Instant WhatsApp & CRM sync'],
    spanClass: 'lg:col-span-12',
    topic: 'UJC Ads & Performance Funnels',
  },
];

const SOLUTION_FILTERS: SolutionFilter[] = [
  'All',
  'CRM & Operations',
  'WhatsApp & Messaging',
  'UJC Ads & Growth',
  'Web & SaaS',
];

const CLIENT_SECTORS = [
  {
    index: '01',
    sector: 'Technology & SaaS Companies',
    focus: 'Custom product engineering, scalable APIs, developer tooling, and admin consoles.',
  },
  {
    index: '02',
    sector: 'Commerce, Retail & D2C Brands',
    focus: 'High-speed storefronts, UJC Ads funnels, WhatsApp order updates, and custom CRMs.',
  },
  {
    index: '03',
    sector: 'Logistics & Operations Teams',
    focus: 'Dispatch tracking portals, automated billing workflows, and multi-branch reporting.',
  },
  {
    index: '04',
    sector: 'Healthcare, Finance & Services',
    focus: 'Privacy-conscious client portals, appointment automation, and compliance-ready tools.',
  },
];

const COMPANY_FAQS = [
  {
    question: 'What kinds of custom software can Setu Engineering build?',
    answer:
      'We build a wide spectrum of business and enterprise software—including custom CRM systems, internal operations portals, workflow automation pipelines, official WhatsApp Business integrations, high-speed websites, UJC Ads conversion funnels, and full-scale SaaS applications.',
  },
  {
    question: 'What is included in your UJC Ads service?',
    answer:
      'Our UJC Ads service combines high-converting creator-style video and static ad creatives with technical conversion infrastructure—dedicated fast landing pages, Meta and Google Pixel / Conversions API setup, and automatic lead delivery straight into your WhatsApp and CRM.',
  },
  {
    question: 'How is pricing structured for custom software and services?',
    answer:
      'Because every project has different features, integrations, and scale requirements, pricing varies by service—whether you are requesting a website, WhatsApp automation, UJC Ads funnel, custom CRM, or enterprise software. Contact us directly via email, WhatsApp, or phone and we will share a clear, tailored quote.',
  },
  {
    question: 'Can your web platforms handle heavy concurrent traffic (1,00,000+ users)?',
    answer:
      'Yes. We architect websites and applications using static edge caching, route-level code splitting, lightweight client bundles, and horizontal cloud scaling so pages remain fast and responsive even under sudden lakh-scale concurrent traffic spikes.',
  },
  {
    question: 'Can you integrate WhatsApp, CRM, and UJC Ads into our existing tools?',
    answer:
      'Yes. We regularly connect new CRM modules, WhatsApp Business messaging workflows, UJC Ads landing funnels, and automated pipelines with your existing databases, ERP tools, payment gateways, and third-party APIs without disrupting daily operations.',
  },
];

const revealMotion = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] as const },
};

export function HomePage({ onOpenContact }: HomePageProps) {
  const [solutionFilter, setSolutionFilter] = useState<SolutionFilter>('All');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [archImageFailed, setArchImageFailed] = useState(false);
  const [contactTopic, setContactTopic] = useState<ContactTopic>('Custom Software Development');
  const [copiedPricingField, setCopiedPricingField] = useState<'email' | 'whatsapp' | 'phone' | null>(
    null,
  );

  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : SITE_BRAND.defaultOrigin;

  const homeJsonLd = useMemo(() => buildHomeJsonLd(origin), [origin]);

  const filteredSolutions = useMemo(() => {
    if (solutionFilter === 'All') return SOLUTION_BLUEPRINTS;
    return SOLUTION_BLUEPRINTS.filter((item) => item.category === solutionFilter);
  }, [solutionFilter]);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', `/#${sectionId}`);
    }
  };

  const handleDiscussService = (topic: ContactTopic) => {
    setContactTopic(topic);
    scrollToSection('contact');
  };

  const handleCopyPricingContact = async (
    field: 'email' | 'whatsapp' | 'phone',
    value: string,
  ) => {
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedPricingField(field);
      setTimeout(() => setCopiedPricingField(null), 1600);
    }
  };

  return (
    <>
      <SeoHead
        title="Setu Engineering — Custom Software, CRM, Automation & Web Solutions"
        description="Custom software engineering company building bespoke SaaS platforms, CRMs, workflow automation, WhatsApp integrations, websites, and high-concurrency web systems."
        path="/"
        jsonLd={homeJsonLd}
      />

      {/* 1. HERO SECTION — Custom Software & Interactive Blueprint Preview */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_22%_18%,rgba(245,158,11,0.09),transparent_68%),radial-gradient(ellipse_55%_45%_at_80%_25%,rgba(14,116,144,0.06),transparent_70%)] dark:bg-[radial-gradient(ellipse_70%_55%_at_22%_18%,rgba(245,158,11,0.12),transparent_68%),radial-gradient(ellipse_55%_45%_at_80%_25%,rgba(56,189,248,0.08),transparent_70%)]"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Positioning & Primary CTA */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <p className="inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-600 dark:text-slate-400">
                <Code2
                  className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-500"
                  aria-hidden="true"
                />
                <span>Custom Software · CRM · Automation · WhatsApp · UJC Ads</span>
              </p>

              <h1 className="mt-4 text-balance text-4xl font-bold tracking-[-0.03em] text-[#0B1120] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.06] dark:text-slate-50">
                Custom Software &amp; Technology{' '}
                <span className="bg-gradient-to-r from-amber-600 via-amber-500 to-orange-600 bg-clip-text text-transparent dark:from-amber-400 dark:via-amber-300 dark:to-amber-500">
                  Built Around Your Vision.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-[17px] dark:text-slate-300">
                Setu Engineering partners with ambitious companies and technology teams to design, build, and scale dependable software and growth systems. Whether you need a custom CRM, business automation, WhatsApp integration, UJC Ads funnel, or a complete web platform—we turn complex requirements into clean, reliable systems.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => scrollToSection('services')}
                  className="btn-sheen group inline-flex items-center gap-2 rounded-sm bg-[#0B1120] px-5 py-3 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-all hover:bg-slate-800 hover:shadow-[0_12px_28px_-8px_rgba(217,119,6,0.45)] dark:bg-amber-500 dark:text-[#07090E] dark:hover:bg-amber-600 dark:active:bg-amber-600 dark:hover:shadow-[0_10px_24px_-8px_rgba(217,119,6,0.4)]"
                >
                  <span>Explore Our Services</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -1.5, scale: 1.015 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => scrollToSection('contact')}
                  className="group inline-flex items-center gap-2 rounded-sm border border-slate-300 bg-white/95 px-5 py-3 text-sm font-semibold whitespace-nowrap text-[#0B1120] transition-colors hover:border-amber-600 hover:bg-white dark:border-slate-700 dark:bg-[#0C1018]/95 dark:text-slate-100 dark:hover:border-amber-500 dark:hover:bg-[#141A26] dark:active:bg-[#141A26]"
                >
                  <span>Request Custom Software</span>
                </motion.button>
              </div>

              {/* Unboxed Architectural Capability Summary */}
              <div className="mt-9 grid grid-cols-3 gap-4 border-t border-slate-200/80 pt-6 dark:border-slate-800/80">
                <div>
                  <p className="font-mono text-[11px] font-medium text-amber-700 dark:text-amber-500">
                    Tailored Builds
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#0B1120] sm:text-sm dark:text-slate-100">
                    CRMs &amp; Portals
                  </p>
                </div>
                <div className="border-l border-slate-200/80 pl-4 dark:border-slate-800/80">
                  <p className="font-mono text-[11px] font-medium text-amber-700 dark:text-amber-500">
                    Lead Engines
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#0B1120] sm:text-sm dark:text-slate-100">
                    WhatsApp &amp; UJC Ads
                  </p>
                </div>
                <div className="border-l border-slate-200/80 pl-4 dark:border-slate-800/80">
                  <p className="font-mono text-[11px] font-medium text-amber-700 dark:text-amber-500">
                    Peak Scale
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#0B1120] sm:text-sm dark:text-slate-100">
                    100K+ Traffic Ready
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Interactive Software Blueprint Preview */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <HeroBlueprintPreview onSelectBlueprint={handleDiscussService} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. ENGINEERING CAPABILITY STRIP */}
      <section
        aria-label="Engineering capabilities"
        className="border-b border-slate-200 bg-white/90 dark:border-slate-800 dark:bg-[#0A0E15]/90"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x dark:divide-slate-800">
            <div className="py-6 sm:pr-6 lg:px-5 lg:first:pl-0">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-500">
                  01
                </span>
                <Layers className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              </div>
              <h2 className="mt-3 text-sm font-bold text-[#0B1120] dark:text-slate-100">
                Any Custom Software
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                From full-scale enterprise applications and custom CRMs to tailored websites and portals.
              </p>
            </div>

            <div className="py-6 sm:pl-6 lg:px-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-500">
                  02
                </span>
                <Workflow className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              </div>
              <h2 className="mt-3 text-sm font-bold text-[#0B1120] dark:text-slate-100">
                End-to-End Automation
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Connect WhatsApp, internal databases, billing, and APIs so teams work seamlessly.
              </p>
            </div>

            <div className="py-6 sm:pr-6 lg:px-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-500">
                  03
                </span>
                <Zap className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              </div>
              <h2 className="mt-3 text-sm font-bold text-[#0B1120] dark:text-slate-100">
                High-Concurrency Speed
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Edge-ready bundles and stateless architecture built to stay fast under 1,00,000+ concurrent visits.
              </p>
            </div>

            <div className="py-6 sm:pl-6 lg:px-5 lg:last:pr-0">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-500">
                  04
                </span>
                <Lock className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              </div>
              <h2 className="mt-3 text-sm font-bold text-[#0B1120] dark:text-slate-100">
                Security &amp; Full Ownership
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Clean TypeScript architecture, strict role permissions, and maintainable long-term code.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* 3. SECTION 01: SERVICES — Comprehensive Software Engineering Capabilities */}
        <motion.section
          id="services"
          aria-labelledby="services-heading"
          className="scroll-mt-20 py-16"
          {...revealMotion}
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-500">
                Section 01 · Services
              </p>
              <h2
                id="services-heading"
                className="mt-1.5 text-2xl font-bold tracking-tight text-[#0B1120] sm:text-3xl dark:text-slate-50"
              >
                Software Services Tailored to What You Need
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                If you can envision a workflow, product, or integration, our engineers can build it. Pick a service below to start a conversation with our team.
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.14 }}
              onClick={() => scrollToSection('contact')}
              className="group inline-flex shrink-0 items-center gap-1.5 self-start rounded-sm px-2 py-1 font-mono text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-500/10 hover:text-amber-800 md:self-auto dark:text-amber-400 dark:hover:text-amber-300"
            >
              <span>Need something custom? Tell us your idea</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </motion.button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {SOFTWARE_SERVICES.map((service) => (
              <div
                key={service.index}
                className="flex flex-col justify-between border border-slate-300 bg-white p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-amber-600 dark:border-slate-800 dark:bg-[#0C1018] dark:hover:border-amber-500/80"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                    <span className="shrink-0 font-semibold whitespace-nowrap tabular-nums text-amber-700 dark:text-amber-500">
                      {service.index} · Service
                    </span>
                    <span className="truncate text-[11px]">{service.subtitle}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold tracking-tight text-[#0B1120] dark:text-slate-50">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {service.deliverables.join(' · ')}
                  </p>
                  <motion.button
                    type="button"
                    whileHover={{ x: 3 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    onClick={() => handleDiscussService(service.topic)}
                    className="group mt-3 inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 font-mono text-xs font-semibold text-[#0B1120] transition-colors hover:bg-amber-500/10 hover:text-amber-700 dark:text-slate-200 dark:hover:bg-amber-500/15 dark:active:bg-amber-500/20 dark:hover:text-amber-300"
                  >
                    <span>Discuss this service</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </motion.button>
                </div>
              </div>
            ))}

            {/* 07: Dedicated Full-Span Spotlight Service — UJC Ads & Performance Funnels */}
            <div className="relative flex flex-col justify-between gap-6 border border-amber-600/55 bg-white p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-amber-600 md:col-span-2 lg:col-span-3 lg:flex-row lg:items-center lg:p-7 dark:border-amber-500/45 dark:bg-[#0C1018] dark:hover:border-amber-500/80">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-px -left-px h-2.5 w-2.5 border-t-2 border-l-2 border-amber-600 dark:border-amber-500"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-px -right-px h-2.5 w-2.5 border-t-2 border-r-2 border-amber-600 dark:border-amber-500"
              />
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 font-semibold whitespace-nowrap tabular-nums text-amber-700 dark:text-amber-500">
                    <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{UJC_ADS_SERVICE.index} · Growth &amp; Ad Tech Service</span>
                  </span>
                  <span className="text-[11px]">{UJC_ADS_SERVICE.subtitle}</span>
                </div>
                <h3 className="mt-2.5 text-xl font-bold tracking-tight text-[#0B1120] dark:text-slate-50">
                  {UJC_ADS_SERVICE.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {UJC_ADS_SERVICE.description}
                </p>
                <p className="mt-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {UJC_ADS_SERVICE.deliverables.join(' · ')}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-start gap-3 border-t border-slate-200 pt-4 lg:items-end lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7 dark:border-slate-800">
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                  <div className="border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-[#07090E]">
                    01 · UJC Creatives
                  </div>
                  <div className="border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-[#07090E]">
                    02 · Fast Landing UI
                  </div>
                  <div className="border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-[#07090E]">
                    03 · Pixel &amp; CAPI
                  </div>
                  <div className="border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-[#07090E]">
                    04 · WhatsApp + CRM
                  </div>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ y: -1.5, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.14 }}
                  onClick={() => handleDiscussService(UJC_ADS_SERVICE.topic)}
                  className="btn-sheen group inline-flex items-center gap-2 rounded-sm bg-[#0B1120] px-4 py-2.5 font-mono text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-[#07090E] dark:hover:bg-amber-600 dark:active:bg-amber-600"
                >
                  <span>Discuss UJC Ads</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </motion.button>
              </div>
            </div>
          </div>
        </motion.section>

        {/* 4. SECTION 02: SOFTWARE SOLUTIONS — Asymmetric Enterprise Bento Grid */}
        <motion.section
          id="solutions"
          aria-labelledby="solutions-heading"
          className="scroll-mt-20 border-t border-slate-200 py-16 dark:border-slate-800"
          {...revealMotion}
        >
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-500">
                Section 02 · Software Solutions
              </p>
              <h2
                id="solutions-heading"
                className="mt-1.5 text-2xl font-bold tracking-tight text-[#0B1120] sm:text-3xl dark:text-slate-50"
              >
                Complete Business Systems Engineered to Scale
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                Explore the core custom systems we architect for growing companies—from unified CRMs and official WhatsApp automation to high-speed web platforms.
              </p>
            </div>

            {/* Interactive Solution Category Filter */}
            <div
              className="flex shrink-0 items-center gap-1 overflow-x-auto border border-slate-300 bg-white p-1 dark:border-slate-800 dark:bg-[#0C1018]"
              role="group"
              aria-label="Filter software solutions"
            >
              {SOLUTION_FILTERS.map((filter) => {
                const active = solutionFilter === filter;
                return (
                  <motion.button
                    key={filter}
                    type="button"
                    aria-pressed={active}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    onClick={() => setSolutionFilter(filter)}
                    className={`relative shrink-0 rounded-xs px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'text-white dark:text-[#07090E]'
                        : 'text-slate-600 hover:text-[#0B1120] dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="solutions-filter-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-xs bg-[#0B1120] dark:bg-amber-500"
                      />
                    )}
                    <span className="relative z-10">{filter}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Asymmetric Bento Grid */}
          <motion.div layout className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <AnimatePresence mode="popLayout">
              {filteredSolutions.map((solution) => (
                <motion.div
                  layout
                  key={solution.index}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex flex-col justify-between border border-slate-300 bg-white p-6 transition-colors hover:border-amber-600 dark:border-slate-800 dark:bg-[#0C1018] dark:hover:border-amber-500/80 ${
                    solutionFilter === 'All' ? solution.spanClass : 'lg:col-span-6'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold tabular-nums text-amber-700 dark:text-amber-500">
                        {solution.index} · {solution.category}
                      </span>
                      <CloudCog className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 text-xl font-bold tracking-tight text-[#0B1120] dark:text-slate-50">
                      {solution.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {solution.outcome}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {solution.highlights.map((item, idx) => (
                        <span key={item} className="inline-flex items-center gap-2">
                          {idx > 0 && <span aria-hidden="true">·</span>}
                          <span>{item}</span>
                        </span>
                      ))}
                    </div>
                    <motion.button
                      type="button"
                      whileHover={{ x: 3 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.14 }}
                      onClick={() => handleDiscussService(solution.topic)}
                      className="group inline-flex shrink-0 items-center gap-1.5 rounded-sm px-2.5 py-1.5 font-mono text-xs font-semibold whitespace-nowrap text-[#0B1120] transition-colors hover:bg-amber-500/10 hover:text-amber-700 dark:text-slate-200 dark:hover:bg-amber-500/15 dark:active:bg-amber-500/20 dark:hover:text-amber-300"
                    >
                      <span>Request this solution</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </motion.section>

        {/* 5. SECTION 03: CLIENTS & INDUSTRIES — Who We Partner With */}
        <motion.section
          id="clients"
          aria-labelledby="clients-heading"
          className="scroll-mt-20 border-t border-slate-200 py-16 dark:border-slate-800"
          {...revealMotion}
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-500">
                Section 03 · Clients &amp; Industries
              </p>
              <h2
                id="clients-heading"
                className="mt-1.5 text-2xl font-bold tracking-tight text-[#0B1120] sm:text-3xl dark:text-slate-50"
              >
                Partnering With Teams Across Industries
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                From high-growth technology enterprises to multi-branch operations, organizations choose Setu Engineering when off-the-shelf software falls short and reliable custom engineering is required.
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.14 }}
              onClick={() => scrollToSection('contact')}
              className="group inline-flex shrink-0 items-center gap-1.5 self-start rounded-sm px-2 py-1 font-mono text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-500/10 hover:text-amber-800 md:self-auto dark:text-amber-400 dark:hover:text-amber-300"
            >
              <span>Become a Setu client partner</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </motion.button>
          </div>

          {/* Architectural Feature Banner: Engineering Visual + Delivery Blueprint */}
          <div className="mt-8 grid grid-cols-1 border border-slate-300 bg-white lg:grid-cols-12 dark:border-slate-800 dark:bg-[#0C1018]">
            <div className="relative overflow-hidden border-b border-slate-300 bg-[#07090E] lg:col-span-7 lg:border-r lg:border-b-0 dark:border-slate-800">
              {!archImageFailed ? (
                <img
                  src={ARCHITECTURE_VISUAL_SRC}
                  alt="Structural bridge truss intersecting a calibrated circuit blueprint representing Setu Engineering's enterprise software architecture"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setArchImageFailed(true)}
                  className="h-full min-h-[240px] w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[240px] items-center justify-center bg-gradient-to-br from-[#07090E] via-[#0F172A] to-[#1E293B] p-8 text-slate-300">
                  <div className="text-center">
                    <Cpu className="mx-auto h-8 w-8 text-amber-500" aria-hidden="true" />
                    <p className="mt-2 font-mono text-xs">Setu Structural Systems Blueprint</p>
                  </div>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07090E]/90 via-[#07090E]/45 to-transparent p-5">
                <p className="font-mono text-[11px] font-medium text-amber-400">
                  Client Delivery Standard
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-100">
                  Dependable software engineered cleanly from discovery through deployment
                </p>
              </div>
            </div>

            {/* Delivery Lifecycle Panel */}
            <div className="flex flex-col justify-between p-6 lg:col-span-5">
              <div>
                <h3 className="text-base font-bold text-[#0B1120] dark:text-slate-50">
                  How We Work With Client Teams
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Every client engagement starts by understanding your real operational requirements—then shipping clean, well-documented software your staff enjoys using.
                </p>

                <div className="mt-5 space-y-2.5 border border-slate-200 bg-slate-50 p-4 font-mono text-xs dark:border-slate-800 dark:bg-[#07090E]">
                  <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                    <span>01. Architecture &amp; Scope</span>
                    <span className="text-slate-500 dark:text-slate-400">Discovery</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                    <span>02. Custom Build &amp; APIs</span>
                    <span className="font-semibold text-amber-700 dark:text-amber-400">
                      Iterative QA
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                    <span>03. Launch &amp; Support</span>
                    <span className="text-emerald-700 dark:text-emerald-400">Full Ownership</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 font-mono text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span>Engagement: Dedicated or Fixed</span>
                <motion.button
                  type="button"
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={onOpenContact}
                  className="font-semibold text-amber-700 hover:underline dark:text-amber-400"
                >
                  Share your project
                </motion.button>
              </div>
            </div>
          </div>

          {/* 4-Column Client Industry Matrix */}
          <div className="mt-6 grid grid-cols-1 divide-y divide-slate-300 border border-slate-300 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0C1018]">
            {CLIENT_SECTORS.map((item) => (
              <div key={item.index} className="flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-500">
                      {item.index}
                    </span>
                    <Building2 className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[#0B1120] dark:text-slate-50">
                    {item.sector}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.focus}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* 6. SECTION 04: PRICING — Custom Quotes Vary by Service */}
        <motion.section
          id="pricing"
          aria-labelledby="pricing-heading"
          className="scroll-mt-20 border-t border-slate-200 py-16 dark:border-slate-800"
          {...revealMotion}
        >
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-500">
              Section 04 · Custom Pricing
            </p>
            <h2
              id="pricing-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight text-[#0B1120] sm:text-3xl dark:text-slate-50"
            >
              Flexible Pricing Tailored to Every Service
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
              Every project is different—pricing varies depending on the service you choose, feature depth, third-party integrations, and timeline. Reach out via email, WhatsApp, or phone for an honest, customized estimate.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Card: Custom Software Quote & Scope Explanation */}
            <div className="relative flex flex-col justify-between border border-amber-600/60 bg-white p-7 lg:col-span-7 dark:border-amber-500/50 dark:bg-[#0C1018]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-px -left-px h-2.5 w-2.5 border-t-2 border-l-2 border-amber-600 dark:border-amber-500"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-px -right-px h-2.5 w-2.5 border-t-2 border-r-2 border-amber-600 dark:border-amber-500"
              />

              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#0B1120] dark:text-slate-50">
                      Custom Software, CRM, UJC Ads &amp; Web
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Quote varies by service scope, integrations, and delivery timeline
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-sm font-semibold text-amber-700 dark:text-amber-400">
                      Custom Quote
                    </span>
                    <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      Tailored by Service
                    </div>
                  </div>
                </div>

                <ul className="mt-6 space-y-3 border-t border-slate-200 pt-6 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-500" aria-hidden="true" />
                    <span>
                      <strong>Custom Software &amp; SaaS:</strong> Scoped around your product architecture, user roles, and concurrency targets.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-500" aria-hidden="true" />
                    <span>
                      <strong>CRM &amp; Automation:</strong> Priced transparently based on workflows, pipelines, and systems integrated.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-500" aria-hidden="true" />
                    <span>
                      <strong>WhatsApp API &amp; Websites:</strong> Flexible packages depending on bot complexity, templates, or pages required.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-500" aria-hidden="true" />
                    <span>
                      <strong>UJC Ads &amp; Funnels:</strong> Scoped by creative volume, landing page builds, Pixel/CAPI setup, and CRM lead sync.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => scrollToSection('contact')}
                  className="btn-sheen group inline-flex items-center gap-2 rounded-sm bg-[#0B1120] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-[#07090E] dark:hover:bg-amber-600 dark:active:bg-amber-600"
                >
                  <span>Request a Quote Online</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -1.5, scale: 1.015 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => scrollToSection('services')}
                  className="inline-flex items-center justify-center rounded-sm border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-[#0B1120] transition-colors hover:border-amber-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#07090E] dark:text-slate-200 dark:hover:border-amber-500 dark:hover:bg-[#141A26] dark:active:bg-[#141A26]"
                >
                  Explore All Services
                </motion.button>
              </div>
            </div>

            {/* Right Card: Contact Directly for Pricing (Mail, WhatsApp, Phone) */}
            <div className="flex flex-col justify-between border border-slate-300 bg-white p-7 lg:col-span-5 dark:border-slate-800 dark:bg-[#0C1018]">
              <div>
                <h3 className="text-lg font-bold text-[#0B1120] dark:text-slate-50">
                  Contact Us Directly for Pricing
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Prefer to discuss your requirements right away? Message or call our team through whichever channel is easiest for you.
                </p>

                <div className="mt-6 space-y-3">
                  {/* Email Channel */}
                  <div className="flex items-center justify-between gap-3 border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#07090E]">
                    <div className="flex min-w-0 items-center gap-3">
                      <Mail className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-500" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          Email for Estimates
                        </div>
                        <a
                          href={buildMailtoHref('Pricing Inquiry')}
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
                      onClick={() => handleCopyPricingContact('email', COMPANY_CONTACT.email)}
                      aria-label="Copy pricing email"
                      className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-slate-300 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 transition-colors hover:border-amber-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0C1018] dark:text-slate-300 dark:hover:border-amber-500 dark:hover:bg-[#141A26] dark:active:bg-[#141A26]"
                    >
                      {copiedPricingField === 'email' ? (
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

                  {/* WhatsApp Channel */}
                  <div className="flex items-center justify-between gap-3 border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#07090E]">
                    <div className="flex min-w-0 items-center gap-3">
                      <MessageSquare className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-500" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          WhatsApp Pricing Desk
                        </div>
                        <a
                          href={buildWhatsAppHref('Pricing Inquiry')}
                          target="_blank"
                          rel="noreferrer"
                          className="block truncate text-sm font-semibold text-[#0B1120] hover:text-amber-700 dark:text-slate-100 dark:hover:text-amber-400"
                        >
                          {COMPANY_CONTACT.whatsappDisplay}
                        </a>
                      </div>
                    </div>
                    <motion.a
                      href={buildWhatsAppHref('Pricing Inquiry')}
                      target="_blank"
                      rel="noreferrer"
                      whileHover={{ y: -1, scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ duration: 0.14 }}
                      className="btn-sheen group inline-flex shrink-0 items-center gap-1 rounded-sm bg-[#0B1120] px-2.5 py-1 font-mono text-[11px] font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-[#07090E] dark:hover:bg-amber-600 dark:active:bg-amber-600"
                    >
                      WhatsApp
                      <ArrowRight
                        className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </motion.a>
                  </div>

                  {/* Phone Channel */}
                  <div className="flex items-center justify-between gap-3 border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#07090E]">
                    <div className="flex min-w-0 items-center gap-3">
                      <Phone className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-500" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          Phone Consultation
                        </div>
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
                      onClick={() => handleCopyPricingContact('phone', COMPANY_CONTACT.phoneDisplay)}
                      aria-label="Copy phone number"
                      className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-slate-300 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 transition-colors hover:border-amber-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0C1018] dark:text-slate-300 dark:hover:border-amber-500 dark:hover:bg-[#141A26] dark:active:bg-[#141A26]"
                    >
                      {copiedPricingField === 'phone' ? (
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

              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 font-mono text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span>Fast custom proposals</span>
                <motion.button
                  type="button"
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={onOpenContact}
                  className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:underline dark:text-amber-400"
                >
                  <Globe className="h-3 w-3" aria-hidden="true" />
                  Quick inquiry popup
                </motion.button>
              </div>
            </div>
          </div>
        </motion.section>

        {/* 7. SECTION 05: FAQ — Clear Answers About Custom Software & Scale */}
        <motion.section
          id="faq"
          aria-labelledby="company-faq-heading"
          className="scroll-mt-20 border-t border-slate-200 py-16 dark:border-slate-800"
          {...revealMotion}
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-500">
                Section 05 · Common Questions
              </p>
              <h2
                id="company-faq-heading"
                className="mt-1.5 text-2xl font-bold tracking-tight text-[#0B1120] dark:text-slate-50"
              >
                Answers Before We Start Building
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Have a specific requirement or want to check timelines for a custom project? Reach out directly.
              </p>
              <motion.button
                type="button"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.14 }}
                onClick={() => scrollToSection('contact')}
                className="group mt-4 inline-flex items-center gap-1.5 rounded-sm px-2 py-1 font-mono text-xs font-semibold text-amber-700 hover:bg-amber-500/10 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
              >
                <span>Jump to contact form</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </motion.button>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-slate-200 border border-slate-300 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0C1018]">
                {COMPANY_FAQS.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  const panelId = `company-faq-panel-${idx}`;
                  return (
                    <div key={item.question}>
                      <h3>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#0B1120] transition-colors hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-900/60"
                        >
                          <span>{item.question}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                              isOpen ? 'rotate-180 text-amber-600 dark:text-amber-500' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </h3>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={panelId}
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.16 }}
                            className="px-5 pb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400"
                          >
                            {item.answer}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.section>

        {/* 8. SECTION 06: CONTACT — Direct Channels & Interactive Project Brief Form */}
        <ContactSection
          selectedTopic={contactTopic}
          onTopicChange={setContactTopic}
        />
      </div>
    </>
  );
}
