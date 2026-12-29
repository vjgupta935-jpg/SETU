import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileCode2,
  Trash2,
} from 'lucide-react';
import {
  REGEX_PRESETS,
  runRegexTest,
  type RegexFlags,
} from '../lib/regex';
import { copyTextToClipboard, downloadTextFile } from '../lib/browserActions';
import type { ToolDefinition } from './types';

function RegexTesterWorkspace() {
  const defaultPreset = REGEX_PRESETS[0];
  const [pattern, setPattern] = useState<string>(defaultPreset.pattern);
  const [flags, setFlags] = useState<RegexFlags>(defaultPreset.flags);
  const [testText, setTestText] = useState<string>(defaultPreset.sampleText);
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => runRegexTest(pattern, testText, flags),
    [pattern, testText, flags]
  );

  const toggleFlag = (key: keyof RegexFlags) => {
    setFlags((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const applyPreset = (presetId: string) => {
    const found = REGEX_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setPattern(found.pattern);
    setFlags({ ...found.flags });
    setTestText(found.sampleText);
  };

  const handleCopy = async () => {
    const literal = `/${pattern}/${result.flagsString}`;
    const ok = await copyTextToClipboard(literal);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const report = JSON.stringify(
      {
        pattern,
        flags: result.flagsString,
        matchCount: result.matches.length,
        matches: result.matches,
        explanation: result.explanations,
      },
      null,
      2
    );
    downloadTextFile('regex-matches.json', report, 'application/json;charset=utf-8');
  };

  return (
    <div className="space-y-4">
      {/* Pattern Input + Flags + Presets */}
      <div className="space-y-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#111114]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex flex-1 items-center rounded-md border border-zinc-300 bg-zinc-50 px-3 focus-within:border-blue-600 dark:border-zinc-700 dark:bg-[#18181B] dark:focus-within:border-blue-500">
            <span className="select-none font-mono text-sm text-zinc-400">/</span>
            <input
              id="regex-pattern-input"
              aria-label="Regular expression pattern"
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              spellCheck={false}
              placeholder="Enter regular expression..."
              className="w-full bg-transparent px-2 py-2 font-mono text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
            <span className="select-none font-mono text-sm text-zinc-400">
              /{result.flagsString}
            </span>
          </div>

          {/* Flags Toggle */}
          <div className="flex items-center gap-1.5" role="group" aria-label="Regex flags">
            {(['g', 'i', 'm'] as const).map((flagKey) => {
              const labels: Record<typeof flagKey, string> = {
                g: 'Global (g)',
                i: 'Case-insensitive (i)',
                m: 'Multiline (m)',
              };
              const active = flags[flagKey];
              return (
                <button
                  key={flagKey}
                  type="button"
                  aria-pressed={active}
                  title={labels[flagKey]}
                  onClick={() => toggleFlag(flagKey)}
                  className={`rounded-md px-3 py-2 font-mono text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-blue-600 text-white dark:bg-blue-500'
                      : 'border border-zinc-200 bg-transparent text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800'
                  }`}
                >
                  -{flagKey}
                </button>
              );
            })}
          </div>
        </div>

        {/* Presets & Utility Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Presets:
            </span>
            {REGEX_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className="rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset(defaultPreset.id)}
              className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 whitespace-nowrap hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
              Sample Data
            </button>
            <button
              type="button"
              onClick={() => {
                setPattern('');
                setTestText('');
              }}
              className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 whitespace-nowrap hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!pattern}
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
              disabled={!result.ok}
              className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 whitespace-nowrap hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download
            </button>
          </div>
        </div>

        {!result.ok && result.error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="font-mono">{result.error}</span>
          </div>
        )}
      </div>

      {/* Split Pane: Test String & Live Highlighting vs Capture Groups & Explainer */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left Column: Editable Test Input + Live Highlight Preview */}
        <div className="flex flex-col divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#111114]">
          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
              <label
                htmlFor="regex-test-string"
                className="text-xs font-semibold text-zinc-900 dark:text-zinc-100"
              >
                Test String
              </label>
              <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                {result.matches.length} {result.matches.length === 1 ? 'match' : 'matches'}
              </span>
            </div>
            <textarea
              id="regex-test-string"
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              spellCheck={false}
              placeholder="Paste sample logs, strings, or multiline text to test..."
              className="min-h-[160px] w-full resize-y bg-transparent p-4 font-mono text-[13px] leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-600"
            />
          </div>

          <div className="p-4">
            <div className="mb-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Live Match Highlighting
            </div>
            <div
              data-testid="regex-highlight-preview"
              className="min-h-[120px] whitespace-pre-wrap break-words rounded-md bg-zinc-50 p-3 font-mono text-[13px] leading-relaxed text-zinc-800 dark:bg-[#18181B] dark:text-zinc-200"
            >
              {testText ? (
                result.segments.map((seg, idx) =>
                  seg.isMatch ? (
                    <mark
                      key={idx}
                      className="rounded-xs bg-blue-500/20 px-0.5 text-blue-900 ring-1 ring-blue-500/40 dark:bg-blue-500/30 dark:text-blue-100"
                    >
                      {seg.text}
                    </mark>
                  ) : (
                    <span key={idx}>{seg.text}</span>
                  )
                )
              ) : (
                <span className="text-zinc-400 dark:text-zinc-500">
                  Highlighted matches will appear here as you type.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Capture Groups + Pattern Explainer */}
        <div className="flex flex-col divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#111114]">
          {/* Capture Groups */}
          <div className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Matches & Capture Groups
              </h2>
              <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                {result.matches.length} total
              </span>
            </div>

            {result.matches.length > 0 ? (
              <div className="max-h-[220px] space-y-2.5 overflow-y-auto pr-1">
                {result.matches.map((m) => (
                  <div
                    key={`${m.matchIndex}-${m.start}`}
                    className="rounded-md border border-zinc-200 bg-zinc-50/80 p-3 dark:border-zinc-800 dark:bg-[#18181B]"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                        Match #{m.matchIndex}
                      </span>
                      <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                        index {m.start}–{m.end}
                      </span>
                    </div>
                    <div className="mt-1 break-all font-mono text-xs text-zinc-900 dark:text-zinc-100">
                      {m.fullMatch || '(empty match)'}
                    </div>
                    {m.groups.length > 0 && (
                      <div className="mt-2 space-y-1 border-t border-zinc-200 pt-2 dark:border-zinc-800">
                        {m.groups.map((grp) => (
                          <div
                            key={`${m.matchIndex}-g-${grp.index}-${grp.name ?? ''}`}
                            className="flex items-baseline justify-between gap-3 text-xs"
                          >
                            <span className="font-mono text-zinc-500 dark:text-zinc-400">
                              {grp.name ? `Group $${grp.index} (${grp.name})` : `Group $${grp.index}`}
                            </span>
                            <span className="break-all font-mono text-zinc-900 dark:text-zinc-100">
                              {grp.value ?? 'undefined'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No matches found for the current pattern and flags.
              </p>
            )}
          </div>

          {/* Token-by-token Pattern Explainer */}
          <div className="p-4">
            <h2 className="mb-3 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Pattern Explainer
            </h2>
            {result.explanations.length > 0 ? (
              <div className="max-h-[210px] overflow-y-auto pr-1">
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                    {result.explanations.map((item, idx) => (
                      <tr key={`${item.token}-${idx}`}>
                        <td className="py-1.5 pr-3 font-mono font-medium whitespace-nowrap text-blue-700 dark:text-blue-400">
                          {item.token}
                        </td>
                        <td className="py-1.5 text-zinc-700 dark:text-zinc-300">
                          {item.meaning}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Enter a regular expression above to see a token-by-token breakdown.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export const regexTesterTool: ToolDefinition = {
  slug: 'regex-tester',
  name: 'Regex Tester & Explainer',
  shortName: 'Regex Tester',
  category: 'DevOps',
  tagline: 'Test regular expressions with live match highlighting, capture groups, flags, and token explanations.',
  answerFirstSummary:
    'The Regex Tester & Explainer evaluates JavaScript regular expressions in real time with inline match highlighting, numbered and named capture group breakdowns, and a token-by-token plain-English explainer. Built for software engineers, SREs, and log analysts authoring validation rules or parsing production logs, it toggles global, case-insensitive, and multiline flags with zero server latency.',
  seoTitle: 'Regex Tester & Explainer — Setu Engineering',
  seoDescription:
    'Test regular expressions live in your browser with match highlighting, capture group extraction, flag toggles (g, i, m), and token explanations.',
  keywords: ['regex tester', 'regular expression explainer', 'regex debugger', 'capture groups'],
  applicationSubCategory: 'PatternMatchingUtility',
  howItWorks: [
    {
      title: 'Enter a pattern or load a preset',
      description:
        'Type your regular expression into the pattern bar or select a production preset such as Email, IPv4, SemVer, ISO-8601 Date, or HTTP logs.',
    },
    {
      title: 'Toggle flags and paste test text',
      description:
        'Enable or disable global (g), case-insensitive (i), and multiline (m) flags while pasting real text into the test pane.',
    },
    {
      title: 'Inspect highlights, groups, and tokens',
      description:
        'Review every highlighted match, inspect numbered and named capture groups, and verify pattern logic in the token explainer table.',
    },
  ],
  faqs: [
    {
      question: 'Which regular expression engine does this tester use?',
      answer:
        'It executes natively on your browser ECMAScript RegExp engine, supporting modern syntax including named capture groups (?<name>...), lookaheads, non-capturing groups, and character classes.',
    },
    {
      question: 'What do the g, i, and m flags control?',
      answer:
        'Global (g) finds every match instead of stopping at the first, case-insensitive (i) ignores letter casing, and multiline (m) makes ^ and $ match the start and end of each line.',
    },
    {
      question: 'How does the tool prevent browser freezes on zero-length matches?',
      answer:
        'When a pattern such as a* matches an empty string under the global flag, the engine explicitly advances lastIndex and caps match collection so the tab stays responsive.',
    },
    {
      question: 'Are named capture groups shown separately from numbered groups?',
      answer:
        'Yes. Both numbered group indices ($1, $2) and named group identifiers defined via (?<name>...) are displayed per match in the capture group panel.',
    },
    {
      question: 'Can I export the matched groups and token breakdown?',
      answer:
        'Yes. Click Copy to copy the formatted /pattern/flags literal, or click Download to export a structured JSON report containing all matches, indices, and capture groups.',
    },
  ],
  relatedSlugs: ['cron-parser', 'json-yaml-converter', 'base64-url-encoder'],
  component: RegexTesterWorkspace,
};
