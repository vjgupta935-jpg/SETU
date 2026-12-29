import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  Trash2,
} from 'lucide-react';
import {
  SAMPLE_ENCODING_TEXT,
  transformEncoding,
  type EncodingDirection,
  type EncodingMode,
} from '../lib/encoding';
import { copyTextToClipboard, downloadTextFile } from '../lib/browserActions';
import type { ToolDefinition } from './types';

function Base64UrlWorkspace() {
  const [input, setInput] = useState<string>(SAMPLE_ENCODING_TEXT);
  const [mode, setMode] = useState<EncodingMode>('base64');
  const [direction, setDirection] = useState<EncodingDirection>('encode');
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => transformEncoding(input, mode, direction),
    [input, mode, direction]
  );

  const handleSwap = () => {
    if (!result.ok) return;
    const nextDirection: EncodingDirection = direction === 'encode' ? 'decode' : 'encode';
    setInput(result.output);
    setDirection(nextDirection);
  };

  const handleCopy = async () => {
    if (!result.ok || !result.output) return;
    const ok = await copyTextToClipboard(result.output);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!result.ok || !result.output) return;
    downloadTextFile(`setu-${mode}-${direction}d.txt`, result.output);
  };

  const modeOptions: Array<{ id: EncodingMode; label: string }> = [
    { id: 'base64', label: 'Base64 (UTF-8)' },
    { id: 'base64url', label: 'Base64URL' },
    { id: 'url-component', label: 'URL Component' },
    { id: 'url-full', label: 'Full URI' },
  ];

  return (
    <div className="space-y-4">
      {/* Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-[#111114]">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-md bg-zinc-100 p-0.5 dark:bg-zinc-900"
            role="group"
            aria-label="Direction"
          >
            <button
              type="button"
              onClick={() => setDirection('encode')}
              className={`rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                direction === 'encode'
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              Encode
            </button>
            <button
              type="button"
              onClick={() => setDirection('decode')}
              className={`rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                direction === 'decode'
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              Decode
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Encoding format">
            {modeOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  mode === opt.id
                    ? 'bg-blue-600 text-white dark:bg-blue-500'
                    : 'border border-zinc-200 bg-transparent text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSwap}
            disabled={!result.ok || !result.output}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            Swap & Invert
          </button>
          <button
            type="button"
            onClick={() => {
              setDirection('encode');
              setInput(SAMPLE_ENCODING_TEXT);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
            Sample Data
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      {/* Split Pane */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Input */}
        <div className="flex flex-col rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
            <label
              htmlFor="encoding-input"
              className="text-xs font-semibold text-zinc-900 dark:text-zinc-100"
            >
              {direction === 'encode' ? 'Plain Text Input (UTF-8)' : 'Encoded Input'}
            </label>
            <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              {result.inputBytes} bytes
            </span>
          </div>
          <textarea
            id="encoding-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            placeholder={
              direction === 'encode'
                ? 'Type or paste UTF-8 text, query parameters, or credentials...'
                : 'Paste Base64 or percent-encoded URL string to decode...'
            }
            className="min-h-[300px] w-full flex-1 resize-y bg-transparent p-4 font-mono text-[13px] leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-600"
          />
        </div>

        {/* Output */}
        <div className="flex flex-col rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-2 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {direction === 'encode' ? 'Encoded Output' : 'Decoded Output (UTF-8)'}
              </span>
              {result.ok && (
                <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  · {result.outputBytes} bytes
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!result.ok || !result.output}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 whitespace-nowrap hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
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
                onClick={handleDownload}
                disabled={!result.ok || !result.output}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 whitespace-nowrap hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download
              </button>
            </div>
          </div>

          {result.ok ? (
            <div className="flex flex-1 flex-col">
              <textarea
                aria-label="Encoded or decoded output"
                readOnly
                value={result.output}
                spellCheck={false}
                className="min-h-[264px] w-full flex-1 resize-y break-all bg-zinc-50/70 p-4 font-mono text-[13px] leading-relaxed text-zinc-900 focus:outline-none dark:bg-[#18181B] dark:text-zinc-100"
              />
              <div className="flex items-center gap-2 border-t border-zinc-200 px-4 py-2 text-xs text-emerald-700 dark:border-zinc-800 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>UTF-8 verified — processed locally with zero network transfer.</span>
              </div>
            </div>
          ) : (
            <div
              role="alert"
              className="flex min-h-[300px] flex-1 flex-col justify-center gap-2 bg-red-50/40 p-6 dark:bg-red-950/15"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Decoding Error</span>
              </div>
              <p className="font-mono text-xs leading-relaxed text-red-800 dark:text-red-300">
                {result.error}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export const base64UrlTool: ToolDefinition = {
  slug: 'base64-url-encoder',
  name: 'Base64 & URL Encoder/Decoder',
  shortName: 'Base64 & URL',
  category: 'APIs',
  tagline: 'Instant two-way Base64, Base64URL, and URL percent encoding/decoding with full UTF-8 support.',
  answerFirstSummary:
    'The Base64 & URL Encoder/Decoder converts text bidirectionally across standard Base64, URL-safe Base64URL, URL query components, and full URIs with strict UTF-8 multibyte support. Built for API engineers and frontend developers working with Basic Auth headers, OAuth parameters, webhook payloads, and internationalized query strings, it validates malformed sequences instantly inside the browser.',
  seoTitle: 'Base64 & URL Encoder/Decoder (UTF-8) — Setu Engineering',
  seoDescription:
    'Encode and decode Base64, Base64URL, and URL query strings with full UTF-8 support directly in your browser.',
  keywords: ['base64 encoder', 'base64 decoder', 'url encoder', 'base64url utf-8'],
  applicationSubCategory: 'EncodingUtility',
  howItWorks: [
    {
      title: 'Select direction and encoding standard',
      description:
        'Pick Encode or Decode, then choose Base64 (UTF-8), Base64URL, URL Component, or Full URI depending on your target transport.',
    },
    {
      title: 'Enter UTF-8 text or encoded strings',
      description:
        'Type or paste any ASCII, accented, CJK, or emoji payload. The output pane updates immediately along with exact byte counts.',
    },
    {
      title: 'Swap, verify round-trip, and export',
      description:
        'Click Swap & Invert to verify lossless round-trip decoding, or copy and download the converted output directly.',
    },
  ],
  faqs: [
    {
      question: 'Why does standard JavaScript btoa() fail on Unicode characters?',
      answer:
        'The legacy btoa() function only accepts Latin-1 byte values (0–255) and throws a Character Out Of Range error on multibyte Unicode characters. This tool encodes strings via TextEncoder into UTF-8 bytes before Base64 conversion.',
    },
    {
      question: 'What is the difference between Base64 and Base64URL?',
      answer:
        'Base64URL (RFC 4648 Section 5) replaces "+" with "-", "/" with "_", and strips trailing "=" padding so encoded values can sit safely inside URLs, filenames, and JWT segments.',
    },
    {
      question: 'When should I use URL Component instead of Full URI?',
      answer:
        'Use URL Component (encodeURIComponent) for individual query parameter values containing &, =, ?, or /. Use Full URI (encodeURI) when preserving protocol and path delimiters across a complete URL.',
    },
    {
      question: 'Does Base64 provide encryption or hide secrets?',
      answer:
        'No. Base64 is a reversible transport encoding designed to represent binary or UTF-8 bytes as ASCII text. Never treat Base64 strings as encrypted credentials.',
    },
    {
      question: 'How does the decoder handle whitespace or missing padding?',
      answer:
        'Line breaks and spaces in PEM-wrapped Base64 inputs are stripped automatically, and missing "=" padding is restored when the byte length is valid, while genuinely corrupted characters trigger an instant error.',
    },
  ],
  relatedSlugs: ['jwt-decoder', 'json-yaml-converter', 'regex-tester'],
  component: Base64UrlWorkspace,
};
