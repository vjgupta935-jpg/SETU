import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  Check,
  Copy,
  Download,
  FileCode2,
  Trash2,
} from 'lucide-react';
import { CRON_PRESETS, parseCronExpression } from '../lib/cron';
import { copyTextToClipboard, downloadTextFile } from '../lib/browserActions';
import type { ToolDefinition } from './types';

function CronParserWorkspace() {
  const [expression, setExpression] = useState<string>('*/15 * * * *');
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => parseCronExpression(expression, new Date(), 5), [expression]);

  const formattedLocal = (date: Date) =>
    new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);

  const handleCopy = async () => {
    if (!parsed.ok) return;
    const summary = [
      `Expression: ${expression.trim()}`,
      `Schedule: ${parsed.humanReadable}`,
      'Next 5 Runs (UTC):',
      ...parsed.nextRuns.map((d, idx) => `${idx + 1}. ${d.toISOString()}`),
    ].join('\n');
    const ok = await copyTextToClipboard(summary);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!parsed.ok) return;
    const payload = JSON.stringify(
      {
        expression: expression.trim(),
        normalizedExpression: parsed.normalizedExpression,
        humanReadable: parsed.humanReadable,
        fields: parsed.fields,
        next5RunsUtc: parsed.nextRuns.map((d) => d.toISOString()),
      },
      null,
      2
    );
    downloadTextFile('cron-schedule.json', payload, 'application/json;charset=utf-8');
  };

  return (
    <div className="space-y-4">
      {/* Control & Presets Bar */}
      <div className="space-y-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#111114]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex-1">
            <label htmlFor="cron-expression-input" className="sr-only">
              Cron expression
            </label>
            <input
              id="cron-expression-input"
              type="text"
              value={expression}
              onChange={(e) => setExpression(e.target.value)}
              spellCheck={false}
              placeholder="e.g. */15 * * * * or 0 9 * * 1-5 or @daily"
              className="w-full rounded-md border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 font-mono text-base font-medium tracking-wider text-zinc-950 placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-[#18181B] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setExpression('0 9 * * 1-5')}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 whitespace-nowrap hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
              Sample Data
            </button>
            <button
              type="button"
              onClick={() => setExpression('')}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 whitespace-nowrap hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!parsed.ok}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 whitespace-nowrap hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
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
              disabled={!parsed.ok}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 whitespace-nowrap hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download
            </button>
          </div>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
          <span className="mr-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Quick schedules:
          </span>
          {CRON_PRESETS.map((preset) => (
            <button
              key={preset.expression}
              type="button"
              onClick={() => setExpression(preset.expression)}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                expression.trim() === preset.expression
                  ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                  : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Split Pane Output */}
      {parsed.ok ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Left: Human-Readable Translation & 5-Field Breakdown */}
          <div className="flex flex-col divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#111114]">
            <div className="p-5">
              <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Human-Readable Schedule
              </div>
              <p
                data-testid="cron-human-readable"
                className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50"
              >
                {parsed.humanReadable}
              </p>
              <div className="mt-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                Normalized: {parsed.normalizedExpression}
              </div>
            </div>

            <div className="p-5">
              <h2 className="mb-3 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Field-by-Field Breakdown
              </h2>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    <th className="py-1.5 pr-3 font-medium">Field</th>
                    <th className="py-1.5 pr-3 font-medium">Token</th>
                    <th className="py-1.5 font-medium">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  {parsed.fields.map((item) => (
                    <tr key={item.field}>
                      <td className="py-2 pr-3 font-medium whitespace-nowrap text-zinc-700 dark:text-zinc-300">
                        {item.field}
                      </td>
                      <td className="py-2 pr-3 font-mono font-semibold text-blue-700 dark:text-blue-400">
                        {item.expression}
                      </td>
                      <td className="py-2 text-zinc-700 dark:text-zinc-300">{item.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Next 5 Execution Timestamps */}
          <div className="flex flex-col rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Next 5 Execution Timestamps
                </h2>
              </div>
              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                Local & UTC
              </span>
            </div>

            <div className="flex-1 p-5">
              <ol data-testid="cron-next-runs" className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {parsed.nextRuns.map((run, idx) => (
                  <li key={run.toISOString()} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold tabular-nums text-zinc-400 dark:text-zinc-500">
                        0{idx + 1}
                      </span>
                      <span className="font-mono text-sm font-medium tabular-nums text-zinc-950 dark:text-zinc-100">
                        {formattedLocal(run)}
                      </span>
                    </div>
                    <span className="pl-7 font-mono text-xs tabular-nums text-zinc-500 sm:pl-0 dark:text-zinc-400">
                      {run.toISOString()}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      ) : (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-lg border border-red-200 bg-red-50/60 p-5 dark:border-red-900/60 dark:bg-red-950/20"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Invalid Cron Expression</span>
          </div>
          <p className="font-mono text-xs leading-relaxed text-red-800 dark:text-red-300">
            {parsed.error}
          </p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Standard format: minute (0–59), hour (0–23), day of month (1–31), month (1–12 or JAN–DEC), day of week (0–6 or SUN–SAT).
          </p>
        </div>
      )}
    </div>
  );
}

export const cronParserTool: ToolDefinition = {
  slug: 'cron-parser',
  name: 'Cron Expression Parser',
  shortName: 'Cron Parser',
  category: 'DevOps',
  tagline: 'Convert 5-field cron expressions into plain-English schedules and preview the next 5 run timestamps.',
  answerFirstSummary:
    'The Cron Expression Parser translates standard five-field Unix cron strings and macros like @daily into plain-English schedules while calculating the exact next five execution timestamps in both local time and UTC. Built for DevOps engineers, SREs, and backend teams configuring GitHub Actions, Kubernetes CronJobs, and Linux crontabs, it catches range errors instantly in the browser.',
  seoTitle: 'Cron Expression Parser & Next Runs — Setu Engineering',
  seoDescription:
    'Translate 5-field cron expressions into plain English and preview the next 5 execution timestamps in local time and UTC.',
  keywords: ['cron parser', 'cron expression explainer', 'crontab schedule', 'next cron run'],
  applicationSubCategory: 'SchedulingUtility',
  howItWorks: [
    {
      title: 'Enter a 5-field cron expression or macro',
      description:
        'Type any standard schedule such as "0 9 * * 1-5", use named months/days (MON-FRI, JAN), or select a quick preset.',
    },
    {
      title: 'Verify plain-English meaning and fields',
      description:
        'Check the translated schedule summary alongside the minute, hour, day-of-month, month, and day-of-week field breakdown.',
    },
    {
      title: 'Audit the next 5 execution timestamps',
      description:
        'Confirm the upcoming 5 run times in both your local timezone and UTC ISO-8601 format before deploying to production.',
    },
  ],
  faqs: [
    {
      question: 'What are the five fields in a standard Unix cron expression?',
      answer:
        'From left to right, the five fields represent minute (0–59), hour (0–23), day of month (1–31), month (1–12 or JAN–DEC), and day of week (0–6 or SUN–SAT, where both 0 and 7 denote Sunday).',
    },
    {
      question: 'How does cron evaluate schedules when both Day of Month and Day of Week are set?',
      answer:
        'Following standard Vixie cron semantics, when both day-of-month and day-of-week are non-wildcard values, a date matches if either condition is satisfied (logical OR).',
    },
    {
      question: 'Are predefined macros like @hourly, @daily, and @weekly supported?',
      answer:
        'Yes. Standard crontab macros including @hourly, @daily, @midnight, @weekly, @monthly, and @yearly are automatically expanded to their 5-field equivalents and evaluated.',
    },
    {
      question: 'Which timezone are the next 5 execution timestamps displayed in?',
      answer:
        'Each upcoming run is calculated against your browser local clock and displayed in both your local formatted time and its exact UTC ISO-8601 timestamp for comparing against UTC cloud runners.',
    },
    {
      question: 'What happens if I specify an impossible calendar date like February 31?',
      answer:
        'The parser scans up to five years ahead and reports a clear validation error whenever a cron expression cannot match any real calendar date.',
    },
  ],
  relatedSlugs: ['regex-tester', 'json-yaml-converter', 'base64-url-encoder'],
  component: CronParserWorkspace,
};
