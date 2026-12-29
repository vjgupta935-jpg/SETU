import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Download, ExternalLink } from 'lucide-react';
import { TOOL_CATEGORIES, TOOL_REGISTRY } from '../tools/registry';
import { generateSitemapXml, SITE_BRAND } from '../lib/seoAssets';
import { copyTextToClipboard, downloadTextFile } from '../lib/browserActions';
import { SeoHead } from '../components/SeoHead';

export function SitemapPage() {
  const [copiedXml, setCopiedXml] = useState(false);

  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : SITE_BRAND.defaultOrigin;

  const xmlPreview = useMemo(() => generateSitemapXml(TOOL_REGISTRY, origin), [origin]);

  const handleCopyXml = async () => {
    const ok = await copyTextToClipboard(xmlPreview);
    if (ok) {
      setCopiedXml(true);
      setTimeout(() => setCopiedXml(false), 1800);
    }
  };

  return (
    <>
      <SeoHead
        title="Sitemap Overview — Setu Engineering"
        description="Complete route directory and XML sitemap for all Setu Engineering browser-based developer utilities."
        path="/sitemap"
      />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Route Directory & Crawler Map
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Sitemap Overview
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Every URL below is automatically synchronized with <span className="font-mono">src/tools/registry.ts</span> and exported to <span className="font-mono">/sitemap.xml</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              <span>Open sitemap.xml</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="/robots.txt"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap hover:bg-zinc-100 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <span>robots.txt</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Core Pages & Categorized Tools */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]">
            <h2 className="text-sm font-bold text-zinc-950 dark:text-zinc-100">Core Routes</h2>
            <ul className="mt-3 divide-y divide-zinc-100 text-sm dark:divide-zinc-800/80">
              <li className="py-2.5">
                <Link to="/" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
                  Home — Developer Tools Directory
                </Link>
                <div className="mt-0.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">/</div>
              </li>
              <li className="py-2.5">
                <Link
                  to="/llms-viewer"
                  className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  /llms.txt AI Crawler Index Viewer
                </Link>
                <div className="mt-0.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  /llms-viewer
                </div>
              </li>
              <li className="py-2.5">
                <Link
                  to="/sitemap"
                  className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Sitemap Overview
                </Link>
                <div className="mt-0.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  /sitemap
                </div>
              </li>
            </ul>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]">
            <h2 className="text-sm font-bold text-zinc-950 dark:text-zinc-100">
              Registered Utilities ({TOOL_REGISTRY.length})
            </h2>
            <div className="mt-3 space-y-4">
              {TOOL_CATEGORIES.map((category) => {
                const items = TOOL_REGISTRY.filter((t) => t.category === category);
                if (items.length === 0) return null;
                return (
                  <div key={category}>
                    <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      {category}
                    </h3>
                    <ul className="mt-1.5 space-y-2 text-sm">
                      {items.map((tool) => (
                        <li key={tool.slug}>
                          <Link
                            to={`/tools/${tool.slug}`}
                            className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                          >
                            {tool.name}
                          </Link>
                          <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                            /tools/{tool.slug}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live XML Preview */}
        <div className="mt-8 overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
            <span className="font-mono text-xs font-medium text-zinc-700 dark:text-zinc-300">
              public/sitemap.xml
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyXml}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                {copiedXml ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    Copied XML
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy XML
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile('sitemap.xml', xmlPreview, 'application/xml;charset=utf-8')
                }
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download XML
              </button>
            </div>
          </div>
          <pre className="overflow-x-auto bg-zinc-50 p-4 font-mono text-xs leading-relaxed text-zinc-800 dark:bg-[#18181B] dark:text-zinc-200">
            {xmlPreview}
          </pre>
        </div>
      </div>
    </>
  );
}
