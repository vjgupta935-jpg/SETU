import fs from 'node:fs';
import path from 'node:path';
import { TOOL_REGISTRY } from '../src/tools/registry';
import {
  generateLlmsTxt,
  generateRobotsTxt,
  generateSitemapXml,
  SITE_BRAND,
} from '../src/lib/seoAssets';

const publicDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(publicDir, { recursive: true });

const origin = process.env.APP_URL || SITE_BRAND.defaultOrigin;
const today = new Date().toISOString().slice(0, 10);

fs.writeFileSync(path.join(publicDir, 'robots.txt'), generateRobotsTxt(origin), 'utf-8');
fs.writeFileSync(
  path.join(publicDir, 'llms.txt'),
  generateLlmsTxt(TOOL_REGISTRY, origin),
  'utf-8'
);
fs.writeFileSync(
  path.join(publicDir, 'sitemap.xml'),
  generateSitemapXml(TOOL_REGISTRY, origin, today),
  'utf-8'
);

console.log(
  `Generated public/robots.txt, public/llms.txt, and public/sitemap.xml for ${TOOL_REGISTRY.length} tools.`
);
