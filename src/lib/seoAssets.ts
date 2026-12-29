import type { ToolMetadata } from '../tools/types';

export const SITE_BRAND = {
  name: 'Setu Engineering',
  tagline: 'The bridge between complex technical tasks and instant browser-based execution.',
  description:
    'Setu Engineering provides fast, zero-backend, browser-based developer utilities for JSON/YAML conversion, JWT inspection, regex testing, Base64/URL encoding, and cron schedule parsing.',
  defaultOrigin: 'https://setu.engineering',
};

export function normalizeOrigin(origin?: string): string {
  const raw = (origin || SITE_BRAND.defaultOrigin).trim();
  return raw.replace(/\/+$/, '');
}

export function generateLlmsTxt(tools: ToolMetadata[], origin?: string): string {
  const base = normalizeOrigin(origin);
  const lines: string[] = [
    `# ${SITE_BRAND.name}`,
    '',
    `> ${SITE_BRAND.tagline}`,
    '',
    'Setu Engineering is a modular suite of 100% browser-based developer utilities. Every transformation, validation, and cryptographic decode runs locally inside the user browser with zero backend transmission.',
    '',
    '## Core Pages',
    `- [Home](${base}/): Searchable index of all Setu Engineering browser-based developer utilities.`,
    `- [Sitemap](${base}/sitemap): Complete route directory and XML sitemap reference.`,
    `- [LLMs Index Viewer](${base}/llms-viewer): Interactive viewer for this machine-readable tool index.`,
    '',
    '## Developer Tools',
  ];

  for (const tool of tools) {
    lines.push(
      `- [${tool.name}](${base}/tools/${tool.slug}) (${tool.category}): ${tool.tagline}`
    );
  }

  lines.push('');
  lines.push('## Technical Capabilities & Privacy');
  lines.push('- Execution Model: 100% client-side in-browser execution; inputs never leave the device.');
  lines.push('- Structured Data: Every tool page publishes SoftwareApplication and FAQPage JSON-LD schemas.');
  lines.push(`- XML Sitemap: ${base}/sitemap.xml`);
  lines.push(`- Robots Policy: ${base}/robots.txt`);

  return lines.join('\n') + '\n';
}

export function generateRobotsTxt(origin?: string): string {
  const base = normalizeOrigin(origin);
  return [
    '# Setu Engineering — Crawler & AI Agent Policy',
    'User-agent: *',
    'Allow: /',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    `Sitemap: ${base}/sitemap.xml`,
    `# AI Index: ${base}/llms.txt`,
    '',
  ].join('\n');
}

export function generateSitemapXml(
  tools: ToolMetadata[],
  origin?: string,
  lastmod: string = '2026-12-15'
): string {
  const base = normalizeOrigin(origin);
  const urls: Array<{ loc: string; priority: string; changefreq: string }> = [
    { loc: `${base}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${base}/sitemap`, priority: '0.5', changefreq: 'weekly' },
    { loc: `${base}/llms-viewer`, priority: '0.5', changefreq: 'weekly' },
    ...tools.map((t) => ({
      loc: `${base}/tools/${t.slug}`,
      priority: '0.9',
      changefreq: 'monthly',
    })),
  ];

  const entries = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

export function buildHomeJsonLd(origin?: string): Record<string, unknown>[] {
  const base = normalizeOrigin(origin);
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE_BRAND.name,
      url: base,
      description: SITE_BRAND.description,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_BRAND.name,
      url: base,
      description: SITE_BRAND.tagline,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${base}/?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];
}

export function buildToolJsonLd(tool: ToolMetadata, origin?: string): Record<string, unknown>[] {
  const base = normalizeOrigin(origin);
  const url = `${base}/tools/${tool.slug}`;

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: `${tool.name} — ${SITE_BRAND.name}`,
      applicationCategory: 'DeveloperApplication',
      applicationSubCategory: tool.applicationSubCategory,
      operatingSystem: 'Any (Web Browser)',
      url,
      description: tool.answerFirstSummary,
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_BRAND.name,
        url: base,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: tool.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
  ];
}
