import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  SAMPLE_JSON,
  SAMPLE_YAML,
  detectFormat,
  transformJsonYaml,
  type DataFormat,
  type JsonYamlAction,
} from '../lib/jsonYaml';
import { copyTextToClipboard, downloadTextFile } from '../lib/browserActions';
import type { ToolDefinition } from './types';

function JsonYamlConverterWorkspace() {
  const [input, setInput] = useState<string>(SAMPLE_JSON);
  const [sourceFormat, setSourceFormat] = useState<DataFormat>('json');
  const [action, setAction] = useState<JsonYamlAction>('to-yaml');
  const [indentSize, setIndentSize] = useState<2 | 4>(2);
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => transformJsonYaml(input, sourceFormat, action, indentSize),
    [input, sourceFormat, action, indentSize]
  );

  const handleLoadSample = () => {
    if (sourceFormat === 'json') {
      setInput(SAMPLE_JSON);
    } else {
      setInput(SAMPLE_YAML);
    }
  };

  const handleSourceSwitch = (nextFormat: DataFormat) => {
    setSourceFormat(nextFormat);
    if (nextFormat === 'yaml' && action === 'to-yaml') {
      setAction('to-json');
    } else if (nextFormat === 'json' && action === 'to-json') {
      setAction('to-yaml');
    }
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
    const ext = result.detectedFormat === 'yaml' ? 'yaml' : 'json';
    const mime =
      ext === 'yaml' ? 'application/x-yaml;charset=utf-8' : 'application/json;charset=utf-8';
    downloadTextFile(`setu-output.${ext}`, result.output, mime);
  };

  const handleSwapOutputToInput = () => {
    if (!result.ok || !result.output) return;
    const nextSource = result.detectedFormat;
    setInput(result.output);
    setSourceFormat(nextSource);
    setAction(nextSource === 'yaml' ? 'to-json' : 'to-yaml');
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    if (value.trim().length > 0 && input.trim().length === 0) {
      const detected = detectFormat(value);
      setSourceFormat(detected);
    }
  };

  const actionOptions: Array<{ id: JsonYamlAction; label: string }> = [
    { id: 'to-yaml', label: 'To YAML' },
    { id: 'to-json', label: 'To JSON' },
    { id: 'beautify-json', label: 'Beautify' },
    { id: 'minify-json', label: 'Minify' },
    { id: 'validate', label: 'Validate' },
  ];

  return (
    <div className="space-y-4">
      {/* Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-[#111114]">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-md bg-zinc-100 p-0.5 dark:bg-zinc-900"
            role="group"
            aria-label="Source input format"
          >
            <button
              type="button"
              onClick={() => handleSourceSwitch('json')}
              className={`rounded px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                sourceFormat === 'json'
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              JSON
            </button>
            <button
              type="button"
              onClick={() => handleSourceSwitch('yaml')}
              className={`rounded px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                sourceFormat === 'yaml'
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              YAML
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Transform operation">
            {actionOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAction(opt.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  action === opt.id
                    ? 'bg-blue-600 text-white dark:bg-blue-500'
                    : 'border border-zinc-200 bg-transparent text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800/70'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <span>Indent</span>
            <select
              aria-label="Indentation spaces"
              value={indentSize}
              onChange={(e) => setIndentSize(Number(e.target.value) as 2 | 4)}
              className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
          </label>
          <button
            type="button"
            onClick={handleLoadSample}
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

      {/* Split Pane Workspace */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Input Pane */}
        <div className="flex flex-col rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
            <label
              htmlFor="json-yaml-input"
              className="text-xs font-semibold text-zinc-900 dark:text-zinc-100"
            >
              Source ({sourceFormat.toUpperCase()})
            </label>
            <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              {input ? `${input.split('\n').length} lines · ${input.length} chars` : '0 lines'}
            </span>
          </div>
          <textarea
            id="json-yaml-input"
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            spellCheck={false}
            placeholder={
              sourceFormat === 'json'
                ? 'Paste JSON payload here...'
                : 'Paste YAML manifest here...'
            }
            className="min-h-[360px] w-full flex-1 resize-y bg-transparent p-4 font-mono text-[13px] leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-600"
          />
        </div>

        {/* Output Pane */}
        <div className="flex flex-col rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-2 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Output ({result.ok ? result.detectedFormat.toUpperCase() : 'Validation Error'})
              </span>
              {result.ok && result.stats && (
                <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  · {result.stats.lines} lines · {result.stats.keys} keys
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleSwapOutputToInput}
                disabled={!result.ok || !result.output}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Use as Input
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!result.ok || !result.output}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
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
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download
              </button>
            </div>
          </div>

          {result.ok ? (
            <div className="flex flex-1 flex-col">
              <textarea
                aria-label="Formatted output"
                readOnly
                value={result.output}
                spellCheck={false}
                className="min-h-[324px] w-full flex-1 resize-y bg-zinc-50/70 p-4 font-mono text-[13px] leading-relaxed text-zinc-900 focus:outline-none dark:bg-[#18181B] dark:text-zinc-100"
              />
              <div className="flex items-center gap-2 border-t border-zinc-200 px-4 py-2 text-xs text-emerald-700 dark:border-zinc-800 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Valid {sourceFormat.toUpperCase()} — transformed locally in your browser.</span>
              </div>
            </div>
          ) : (
            <div
              role="alert"
              className="flex min-h-[360px] flex-1 flex-col justify-center gap-3 bg-red-50/40 p-6 dark:bg-red-950/15"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Syntax Error
                  {result.error?.line !== null && result.error?.line !== undefined
                    ? ` at Line ${result.error.line}${
                        result.error.column !== null ? `, Column ${result.error.column}` : ''
                      }`
                    : ''}
                </span>
              </div>
              <p className="font-mono text-xs leading-relaxed text-red-800 dark:text-red-300">
                {result.error?.message}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Verify matching quotes, trailing commas (invalid in strict JSON), or indentation spacing in YAML.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export const jsonYamlTool: ToolDefinition = {
  slug: 'json-yaml-converter',
  name: 'JSON / YAML Formatter & Converter',
  shortName: 'JSON / YAML',
  category: 'Data',
  tagline: 'Validate, beautify, minify, and convert between JSON and YAML with line-level syntax errors.',
  answerFirstSummary:
    'The JSON / YAML Formatter & Converter validates, beautifies, minifies, and translates structured payloads between JSON and YAML directly inside your browser. Built for backend engineers, DevOps teams, and API developers editing Kubernetes manifests, CI pipelines, or REST payloads, it highlights exact line and column syntax errors without uploading configuration files to external servers.',
  seoTitle: 'JSON / YAML Formatter & Converter — Setu Engineering',
  seoDescription:
    'Validate, beautify, minify, and convert between JSON and YAML locally in your browser with line-level error reporting.',
  keywords: ['json formatter', 'yaml converter', 'json to yaml', 'yaml to json', 'json minifier'],
  applicationSubCategory: 'DataTransformationUtility',
  howItWorks: [
    {
      title: 'Paste or load structured input',
      description:
        'Select JSON or YAML as your input format and paste your configuration file or API response, or click Sample Data to test immediately.',
    },
    {
      title: 'Choose format or conversion mode',
      description:
        'Switch between Convert to YAML, Convert to JSON, Beautify JSON, Minify JSON, or Validate Only with configurable 2-space or 4-space indentation.',
    },
    {
      title: 'Inspect errors and export locally',
      description:
        'Review line-and-column diagnostics on invalid syntax, or copy and download the clean output file directly from your browser.',
    },
  ],
  faqs: [
    {
      question: 'Does the JSON / YAML converter send my configuration files to a server?',
      answer:
        'No. All parsing, formatting, and serialization execute locally inside your browser using JavaScript, so API keys, Kubernetes manifests, and internal schemas never leave your device.',
    },
    {
      question: 'How does the tool handle syntax errors in large payloads?',
      answer:
        'When invalid JSON or YAML is detected, the parser extracts the exact line and column offset from the syntax exception so you can jump straight to the broken quote, trailing comma, or indentation error.',
    },
    {
      question: 'Are YAML comments preserved when converting to JSON and back?',
      answer:
        'Standard JSON does not support comments according to RFC 8259, so comments in a YAML document are stripped during conversion to JSON and cannot be automatically restored on round-trip.',
    },
    {
      question: 'Why does the YAML parser use the JSON Schema subset?',
      answer:
        'Using the strict YAML JSON Schema avoids unsafe custom tags and unexpected implicit type coercions (such as converting unquoted "NO" to false), ensuring predictable compatibility with JSON APIs.',
    },
    {
      question: 'When should I minify JSON instead of beautifying it?',
      answer:
        'Use minified JSON when embedding payloads in HTTP headers, environment variables, log lines, or bandwidth-constrained requests where removing whitespace reduces byte size.',
    },
  ],
  relatedSlugs: ['base64-url-encoder', 'jwt-decoder', 'regex-tester'],
  component: JsonYamlConverterWorkspace,
};
