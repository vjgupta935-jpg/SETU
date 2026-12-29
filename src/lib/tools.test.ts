import test from 'node:test';
import assert from 'node:assert/strict';
import { transformJsonYaml, detectFormat, SAMPLE_JSON, SAMPLE_YAML } from './jsonYaml';
import { decodeJwt, createSampleJwt, utf8ToBase64Url } from './jwt';
import { runRegexTest, explainRegexPattern } from './regex';
import { transformEncoding, SAMPLE_ENCODING_TEXT } from './encoding';
import { parseCronExpression } from './cron';
import {
  generateLlmsTxt,
  generateRobotsTxt,
  generateSitemapXml,
  buildHomeJsonLd,
  buildToolJsonLd,
} from './seoAssets';
import type { ToolMetadata } from '../tools/types';

test('JSON/YAML converter validates, beautifies, minifies, and converts bidirectionally', () => {
  const toYaml = transformJsonYaml(SAMPLE_JSON, 'json', 'to-yaml', 2);
  assert.equal(toYaml.ok, true);
  assert.equal(toYaml.detectedFormat, 'yaml');
  assert.match(toYaml.output, /service: setu-edge-gateway/);

  const backToJson = transformJsonYaml(toYaml.output, 'yaml', 'to-json', 2);
  assert.equal(backToJson.ok, true);
  assert.deepEqual(JSON.parse(backToJson.output), JSON.parse(SAMPLE_JSON));

  const minified = transformJsonYaml(SAMPLE_JSON, 'json', 'minify-json');
  assert.equal(minified.ok, true);
  assert.equal(minified.output.includes('\n'), false);

  assert.equal(detectFormat(SAMPLE_JSON), 'json');
  assert.equal(detectFormat(SAMPLE_YAML), 'yaml');
});

test('JSON/YAML converter reports line-level syntax errors for malformed inputs', () => {
  const badJson = '{\n  "a": 1,\n  "b": \n}';
  const jsonRes = transformJsonYaml(badJson, 'json', 'beautify-json');
  assert.equal(jsonRes.ok, false);
  assert.ok(jsonRes.error?.message);

  const badYaml = 'service: api\n  badIndent: [1, 2\n';
  const yamlRes = transformJsonYaml(badYaml, 'yaml', 'to-json');
  assert.equal(yamlRes.ok, false);
  assert.ok(yamlRes.error?.line !== null);
  assert.match(yamlRes.error!.message, /line \d+/i);
});

test('JWT decoder parses valid, expired, Bearer-prefixed, and UTF-8 tokens locally', () => {
  const fixedNow = Date.UTC(2026, 11, 15, 12, 0, 0);
  const sample = createSampleJwt(fixedNow);
  const decoded = decodeJwt(`Bearer ${sample}`, fixedNow);
  assert.equal(decoded.ok, true);
  assert.equal(decoded.data?.algorithm, 'RS256');
  assert.equal(decoded.data?.status, 'valid');
  assert.equal(decoded.data?.payload.sub, 'usr_01J9XK2M8P4T7W');

  // Expired check (3 hours later)
  const expired = decodeJwt(sample, fixedNow + 3 * 3600 * 1000);
  assert.equal(expired.ok, true);
  assert.equal(expired.data?.status, 'expired');

  // UTF-8 payload
  const h = utf8ToBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const p = utf8ToBase64Url(JSON.stringify({ name: 'Renée 東京', exp: Math.floor(fixedNow / 1000) + 60 }));
  const utf8Res = decodeJwt(`${h}.${p}.sig`, fixedNow);
  assert.equal(utf8Res.ok, true);
  assert.equal(utf8Res.data?.payload.name, 'Renée 東京');

  // Malformed segment count
  const bad = decodeJwt('only.two');
  assert.equal(bad.ok, false);
  assert.match(bad.error!, /3 dot-separated/);
});

test('Regex tester highlights matches, extracts named groups, guards zero-length loops, and explains tokens', () => {
  const res = runRegexTest('(?<user>[a-z]+)@(?<host>[a-z.]+)', 'Mail a@x.io and b@y.dev', {
    g: true,
    i: true,
    m: false,
  });
  assert.equal(res.ok, true);
  assert.equal(res.matches.length, 2);
  assert.equal(res.matches[0].groups[0].name, 'user');
  assert.equal(res.matches[0].groups[0].value, 'a');
  assert.equal(res.segments.filter((s) => s.isMatch).length, 2);

  // Zero-length match must terminate safely
  const zeroLen = runRegexTest('a*', 'bbb', { g: true, i: false, m: false });
  assert.equal(zeroLen.ok, true);
  assert.ok(zeroLen.matches.length <= 5);

  // Invalid pattern
  const invalid = runRegexTest('[unclosed', 'abc', { g: true, i: false, m: false });
  assert.equal(invalid.ok, false);
  assert.ok(invalid.error);

  const tokens = explainRegexPattern('^\\d{2,4}$');
  assert.ok(tokens.length >= 4);
});

test('Base64 & URL encoder/decoder round-trips UTF-8 strings accurately and validates errors', () => {
  const b64Enc = transformEncoding(SAMPLE_ENCODING_TEXT, 'base64', 'encode');
  assert.equal(b64Enc.ok, true);
  const b64Dec = transformEncoding(b64Enc.output, 'base64', 'decode');
  assert.equal(b64Dec.ok, true);
  assert.equal(b64Dec.output, SAMPLE_ENCODING_TEXT);

  const b64UrlEnc = transformEncoding('Hello 🌍 / ? + =', 'base64url', 'encode');
  assert.equal(b64UrlEnc.ok, true);
  assert.equal(/[+/=]/.test(b64UrlEnc.output), false);
  const b64UrlDec = transformEncoding(b64UrlEnc.output, 'base64url', 'decode');
  assert.equal(b64UrlDec.ok, true);
  assert.equal(b64UrlDec.output, 'Hello 🌍 / ? + =');

  const urlEnc = transformEncoding('a=1&b=hello world+東京', 'url-component', 'encode');
  assert.equal(urlEnc.ok, true);
  const urlDec = transformEncoding(urlEnc.output, 'url-component', 'decode');
  assert.equal(urlDec.ok, true);
  assert.equal(urlDec.output, 'a=1&b=hello world+東京');

  const badUrl = transformEncoding('%E0%A4%A', 'url-component', 'decode');
  assert.equal(badUrl.ok, false);

  const badB64 = transformEncoding('not***valid***base64', 'base64', 'decode');
  assert.equal(badB64.ok, false);
});

test('Cron expression parser translates expressions and calculates exact next 5 timestamps', () => {
  const anchor = new Date(2026, 11, 15, 8, 10, 0); // Dec 15, 2026 08:10 local
  const res = parseCronExpression('*/15 * * * *', anchor, 5);
  assert.equal(res.ok, true);
  assert.equal(res.humanReadable, 'Every 15 minutes');
  assert.equal(res.nextRuns.length, 5);
  assert.equal(res.nextRuns[0].getMinutes(), 15);
  assert.equal(res.nextRuns[1].getMinutes(), 30);
  assert.equal(res.nextRuns[2].getMinutes(), 45);
  assert.equal(res.nextRuns[3].getMinutes(), 0);
  assert.equal(res.nextRuns[3].getHours(), 9);

  // Macro support
  const daily = parseCronExpression('@daily', anchor, 5);
  assert.equal(daily.ok, true);
  assert.equal(daily.normalizedExpression, '0 0 * * *');
  assert.equal(daily.nextRuns.length, 5);

  // Weekday check
  const weekdays = parseCronExpression('0 9 * * 1-5', anchor, 5);
  assert.equal(weekdays.ok, true);
  for (const run of weekdays.nextRuns) {
    assert.ok(run.getDay() >= 1 && run.getDay() <= 5);
    assert.equal(run.getHours(), 9);
    assert.equal(run.getMinutes(), 0);
  }

  // Invalid field count & out of range
  assert.equal(parseCronExpression('* * *').ok, false);
  assert.equal(parseCronExpression('65 * * * *').ok, false);
});

test('SEO/GEO asset generators produce valid llms.txt, robots.txt, sitemap.xml, and JSON-LD', () => {
  const mockTool: ToolMetadata = {
    slug: 'cron-parser',
    name: 'Cron Expression Parser',
    shortName: 'Cron Parser',
    category: 'DevOps',
    tagline: 'Translate cron strings into readable schedules and next 5 run times.',
    answerFirstSummary: 'Test answer first summary for cron parser.',
    seoTitle: 'Cron Expression Parser — Setu Engineering',
    seoDescription: 'Parse cron expressions in your browser.',
    keywords: ['cron'],
    howItWorks: [
      { title: 'Step 1', description: 'Enter cron' },
      { title: 'Step 2', description: 'Review breakdown' },
      { title: 'Step 3', description: 'Copy timestamps' },
    ],
    faqs: [
      { question: 'Q1', answer: 'A1' },
      { question: 'Q2', answer: 'A2' },
      { question: 'Q3', answer: 'A3' },
      { question: 'Q4', answer: 'A4' },
      { question: 'Q5', answer: 'A5' },
    ],
    relatedSlugs: [],
    applicationSubCategory: 'DevOpsUtility',
  };

  const llms = generateLlmsTxt([mockTool], 'https://setu.engineering');
  assert.match(llms, /# Setu Engineering/);
  assert.match(llms, /https:\/\/setu\.engineering\/tools\/cron-parser/);

  const robots = generateRobotsTxt('https://setu.engineering');
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/setu\.engineering\/sitemap\.xml/);

  const sitemap = generateSitemapXml([mockTool], 'https://setu.engineering');
  assert.match(sitemap, /<loc>https:\/\/setu\.engineering\/tools\/cron-parser<\/loc>/);

  const homeLd = buildHomeJsonLd('https://setu.engineering');
  assert.equal(homeLd.length, 2);
  assert.equal(homeLd[0]['@type'], 'Organization');
  assert.equal(homeLd[1]['@type'], 'WebSite');

  const toolLd = buildToolJsonLd(mockTool, 'https://setu.engineering');
  assert.equal(toolLd.length, 2);
  assert.equal(toolLd[0]['@type'], 'SoftwareApplication');
  assert.equal(toolLd[1]['@type'], 'FAQPage');
});

test('Tool registry satisfies SEO title/description limits, 40-60 word AEO summary, 3 steps, and 5 FAQs', async () => {
  const { TOOL_REGISTRY } = await import('../tools/registry');
  assert.equal(TOOL_REGISTRY.length, 5);

  const slugs = new Set<string>();
  for (const tool of TOOL_REGISTRY) {
    assert.equal(slugs.has(tool.slug), false, `Duplicate slug ${tool.slug}`);
    slugs.add(tool.slug);

    assert.ok(
      tool.seoTitle.length < 60,
      `${tool.slug} seoTitle too long (${tool.seoTitle.length} chars)`
    );
    assert.ok(
      tool.seoDescription.length < 155,
      `${tool.slug} seoDescription too long (${tool.seoDescription.length} chars)`
    );

    const words = tool.answerFirstSummary.trim().split(/\s+/).length;
    assert.ok(
      words >= 40 && words <= 60,
      `${tool.slug} answerFirstSummary must be 40-60 words, got ${words}`
    );

    assert.equal(tool.howItWorks.length, 3);
    assert.equal(tool.faqs.length, 5);
  }
});
