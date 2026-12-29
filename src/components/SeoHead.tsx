import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  path: string;
  jsonLd?: Record<string, unknown>[];
}

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string): void {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function SeoHead({ title, description, path, jsonLd = [] }: SeoHeadProps) {
  const serializedJsonLd = JSON.stringify(jsonLd);

  useEffect(() => {
    document.title = title;

    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://setu.engineering';
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const canonicalUrl = `${origin}${normalizedPath}`;

    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', 'Setu Engineering');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertCanonical(canonicalUrl);

    // Replace previous dynamically injected JSON-LD blocks
    const existingScripts = document.head.querySelectorAll('script[data-setu-jsonld="true"]');
    existingScripts.forEach((node) => node.remove());

    const parsedBlocks = JSON.parse(serializedJsonLd) as Record<string, unknown>[];
    for (const block of parsedBlocks) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-setu-jsonld', 'true');
      script.textContent = JSON.stringify(block);
      document.head.appendChild(script);
    }

    return () => {
      const scripts = document.head.querySelectorAll('script[data-setu-jsonld="true"]');
      scripts.forEach((node) => node.remove());
    };
  }, [title, description, path, serializedJsonLd]);

  return null;
}
