import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';
import type { ToolDefinition } from '../tools/types';
import { getRelatedTools } from '../tools/registry';

interface ToolPageLayoutProps {
  tool: ToolDefinition;
  children: React.ReactNode;
}

export function ToolPageLayout({ tool, children }: ToolPageLayoutProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const relatedTools = getRelatedTools(tool);

  return (
    <article className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"
      >
        <Link to="/" className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{tool.category}</span>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-zinc-900 dark:text-zinc-200">{tool.shortName}</span>
      </nav>

      {/* Single H1 + Answer-First Summary (AEO/GEO) */}
      <header className="max-w-4xl">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <span>{tool.category}</span>
          <span aria-hidden="true">·</span>
          <span>100% Client-Side Execution</span>
        </div>
        <h1 className="text-balance text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
          {tool.name}
        </h1>
        <p
          data-testid="answer-first-summary"
          className="mt-3 max-w-3xl text-base leading-relaxed text-zinc-600 dark:text-zinc-300"
        >
          {tool.answerFirstSummary}
        </p>
      </header>

      {/* Interactive Split-Pane Workspace */}
      <section aria-label={`${tool.name} workspace`} className="mt-8">
        {children}
      </section>

      {/* How It Works (3 Concise Numbered Steps) */}
      <section
        aria-labelledby="how-it-works-heading"
        className="mt-16 border-t border-zinc-200 pt-12 dark:border-zinc-800"
      >
        <h2
          id="how-it-works-heading"
          className="text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
        >
          How It Works
        </h2>
        <ol className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {tool.howItWorks.map((step, index) => (
            <li
              key={step.title}
              className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]"
            >
              <div className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                0{index + 1}.
              </div>
              <h3 className="mt-2 text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ Accordion (AEO — 5 Technical Q&As) */}
      <section
        aria-labelledby="faq-heading"
        className="mt-16 border-t border-zinc-200 pt-12 dark:border-zinc-800"
      >
        <div className="max-w-3xl">
          <h2
            id="faq-heading"
            className="text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
          >
            Frequently Asked Questions
          </h2>
          <div className="mt-6 divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#111114]">
            {tool.faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              const panelId = `faq-panel-${tool.slug}-${idx}`;
              return (
                <div key={faq.question}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-50 dark:text-zinc-100 dark:hover:bg-zinc-900/50"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={panelId}
                      className="px-5 pb-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Related Tools */}
      <section
        aria-labelledby="related-tools-heading"
        className="mt-16 border-t border-zinc-200 pt-12 dark:border-zinc-800"
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id="related-tools-heading"
            className="text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
          >
            Related Tools
          </h2>
          <Link
            to="/"
            className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Browse all utilities
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {relatedTools.map((rel) => (
            <Link
              key={rel.slug}
              to={`/tools/${rel.slug}`}
              className="group flex flex-col justify-between rounded-lg border border-zinc-200 bg-white p-5 transition-colors hover:border-blue-600/60 dark:border-zinc-800 dark:bg-[#111114] dark:hover:border-blue-500/60"
            >
              <div>
                <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {rel.category} · Client-side
                </div>
                <h3 className="mt-1.5 text-base font-semibold text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                  {rel.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {rel.tagline}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
                <span>Open tool</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
