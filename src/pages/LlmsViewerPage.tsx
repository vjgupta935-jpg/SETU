import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Download, ExternalLink } from 'lucide-react';
import { TOOL_REGISTRY } from '../tools/registry';
import { generateLlmsTxt, SITE_BRAND } from '../lib/seoAssets';
import { copyTextToClipboard, downloadTextFile } from '../lib/browserActions';
import { SeoHead } from '../components/SeoHead';

export function LlmsViewerPage() {
  const [copied, setCopied] = useState(false);

  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : SITE_BRAND.defaultOrigin;

  const content = useMemo(() => generateLlmsTxt(TOOL_REGISTRY, origin), [origin]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(content);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <>
      <SeoHead
        title="llms.txt AI Crawler Index — Setu Engineering"
        description="Inspect the machine-readable llms.txt manifest dynamically generated from Setu Engineering's tool registry for AI agents and search crawlers."
        path="/llms-viewer"
      />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              GEO & AI Discovery Manifest
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              /llms.txt Viewer
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Dynamically generated from <span className="font-mono">src/tools/registry.ts</span> so search engines and LLM agents can index every registered Setu Engineering tool accurately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap hover:bg-zinc-100 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => downloadTextFile('llms.txt', content)}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap hover:bg-zinc-100 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download
            </button>
            <a
              href="/llms.txt"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              <span>Open Raw File</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            <span className="font-mono">public/llms.txt</span>
            <span className="font-mono tabular-nums">{TOOL_REGISTRY.length} tools indexed</span>
          </div>
          <pre
            data-testid="llms-txt-content"
            className="overflow-x-auto bg-zinc-50 p-5 font-mono text-xs leading-relaxed text-zinc-900 dark:bg-[#18181B] dark:text-zinc-100"
          >
            {content}
          </pre>
        </div>

        <div className="mt-6 text-xs text-zinc-500 dark:text-zinc-400">
          <Link to="/sitemap" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
            View Sitemap Overview
          </Link>
          <span className="mx-2">·</span>
          <Link to="/" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
            Return to Tools Directory
          </Link>
        </div>
      </div>
    </>
  );
}
