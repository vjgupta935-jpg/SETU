import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getToolBySlug } from '../tools/registry';
import { ToolPageLayout } from '../components/ToolPageLayout';
import { SeoHead } from '../components/SeoHead';
import { buildToolJsonLd, SITE_BRAND } from '../lib/seoAssets';

export function ToolPage() {
  const { slug } = useParams<{ slug: string }>();
  const tool = getToolBySlug(slug);

  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : SITE_BRAND.defaultOrigin;

  const toolJsonLd = useMemo(
    () => (tool ? buildToolJsonLd(tool, origin) : []),
    [tool, origin]
  );

  if (!tool) {
    return (
      <>
        <SeoHead
          title="Tool Not Found — Setu Engineering"
          description="The requested Setu Engineering tool route does not exist. Browse the full index of browser-based developer utilities."
          path={`/tools/${slug ?? ''}`}
        />
        <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
          <p className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">404</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Tool not found
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            No utility is registered at <span className="font-mono">/tools/{slug}</span>.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            Back to all tools
          </Link>
        </div>
      </>
    );
  }

  const ToolComponent = tool.component;

  return (
    <>
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        path={`/tools/${tool.slug}`}
        jsonLd={toolJsonLd}
      />
      <ToolPageLayout tool={tool}>
        <ToolComponent />
      </ToolPageLayout>
    </>
  );
}
