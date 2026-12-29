export interface CronFieldBreakdown {
  field: 'Minute' | 'Hour' | 'Day of Month' | 'Month' | 'Day of Week';
  expression: string;
  description: string;
}

export interface CronParseResult {
  ok: boolean;
  error: string | null;
  normalizedExpression: string;
  humanReadable: string;
  fields: CronFieldBreakdown[];
  nextRuns: Date[];
}

const MONTH_NAMES = [
  '',
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTH_ALIASES: Record<string, number> = {
  JAN: 1,
  FEB: 2,
  MAR: 3,
  APR: 4,
  MAY: 5,
  JUN: 6,
  JUL: 7,
  AUG: 8,
  SEP: 9,
  OCT: 10,
  NOV: 11,
  DEC: 12,
};

const DOW_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const DOW_ALIASES: Record<string, number> = {
  SUN: 0,
  MON: 1,
  TUE: 2,
  WED: 3,
  THU: 4,
  FRI: 5,
  SAT: 6,
};

const CRON_MACROS: Record<string, string> = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
};

interface ParsedField {
  values: Set<number>;
  isWildcard: boolean;
}

function resolveTokenValue(
  raw: string,
  min: number,
  max: number,
  aliases?: Record<string, number>,
  allowSevenAsZero?: boolean
): number {
  const upper = raw.toUpperCase();
  if (aliases && upper in aliases) {
    return aliases[upper];
  }
  if (!/^\d+$/.test(raw)) {
    throw new Error(`Invalid token "${raw}"`);
  }
  const num = Number(raw);
  if (allowSevenAsZero && num === 7) return 0;
  if (num < min || num > max) {
    throw new Error(`Value ${num} out of allowed range ${min}–${max}`);
  }
  return num;
}

function parseCronField(
  expr: string,
  fieldName: string,
  min: number,
  max: number,
  aliases?: Record<string, number>,
  allowSevenAsZero?: boolean
): ParsedField {
  const values = new Set<number>();
  const isWildcard = expr === '*';

  const parts = expr.split(',');
  for (const part of parts) {
    if (!part) {
      throw new Error(`${fieldName} field contains an empty list item.`);
    }

    const slashSegments = part.split('/');
    if (slashSegments.length > 2) {
      throw new Error(`${fieldName} field has invalid step syntax "${part}".`);
    }

    const [rangePart, stepStr] = slashSegments;
    let step = 1;
    if (stepStr !== undefined) {
      if (!/^\d+$/.test(stepStr) || Number(stepStr) <= 0) {
        throw new Error(`${fieldName} field step "${stepStr}" must be a positive integer.`);
      }
      step = Number(stepStr);
    }

    if (rangePart === '*') {
      for (let v = min; v <= max; v += step) {
        values.add(allowSevenAsZero && v === 7 ? 0 : v);
      }
    } else if (rangePart.includes('-')) {
      const rangePieces = rangePart.split('-');
      if (rangePieces.length !== 2) {
        throw new Error(`${fieldName} field has malformed range "${rangePart}".`);
      }
      let start = resolveTokenValue(rangePieces[0], min, max, aliases, allowSevenAsZero);
      let end = resolveTokenValue(rangePieces[1], min, max, aliases, allowSevenAsZero);

      // Handle SUN-SAT or FRI-SUN where 7 was normalized to 0 at range end
      if (allowSevenAsZero && rangePieces[1] === '7') {
        end = 7;
      }

      if (start > end) {
        throw new Error(`${fieldName} field range start (${start}) cannot exceed end (${end}).`);
      }

      for (let v = start; v <= end; v += step) {
        values.add(allowSevenAsZero && v === 7 ? 0 : v);
      }
    } else {
      const single = resolveTokenValue(rangePart, min, max, aliases, allowSevenAsZero);
      if (stepStr !== undefined) {
        for (let v = single; v <= max; v += step) {
          values.add(allowSevenAsZero && v === 7 ? 0 : v);
        }
      } else {
        values.add(single);
      }
    }
  }

  if (values.size === 0) {
    throw new Error(`${fieldName} field produced no valid values.`);
  }

  return { values, isWildcard };
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function describeField(
  expr: string,
  type: 'minute' | 'hour' | 'dom' | 'month' | 'dow'
): string {
  if (expr === '*') {
    const map = {
      minute: 'Every minute (0–59)',
      hour: 'Every hour (0–23)',
      dom: 'Every day of the month (1–31)',
      month: 'Every month (Jan–Dec)',
      dow: 'Every day of the week (Sun–Sat)',
    };
    return map[type];
  }

  if (expr.startsWith('*/')) {
    const step = expr.slice(2);
    const unit = {
      minute: 'minutes',
      hour: 'hours',
      dom: 'days',
      month: 'months',
      dow: 'days of the week',
    }[type];
    return `Every ${step} ${unit}`;
  }

  if (type === 'dow') {
    if (expr === '1-5' || expr.toUpperCase() === 'MON-FRI') return 'Monday through Friday';
    if (expr === '0,6' || expr === '6,0' || expr.toUpperCase() === 'SAT,SUN') return 'Weekends (Saturday and Sunday)';
  }

  if (type === 'month') {
    if (/^\d+$/.test(expr)) {
      return MONTH_NAMES[Number(expr)] ?? expr;
    }
  }

  return `At ${expr}`;
}

function buildHumanReadable(
  minExpr: string,
  hourExpr: string,
  domExpr: string,
  monthExpr: string,
  dowExpr: string,
  minSet: Set<number>,
  hourSet: Set<number>,
  domSet: Set<number>,
  monthSet: Set<number>,
  dowSet: Set<number>
): string {
  const parts: string[] = [];

  // Time clause
  if (minExpr === '*' && hourExpr === '*') {
    parts.push('Every minute');
  } else if (minExpr.startsWith('*/') && hourExpr === '*') {
    const step = Number(minExpr.slice(2));
    parts.push(step === 1 ? 'Every minute' : `Every ${step} minutes`);
  } else if (minSet.size === 1 && hourExpr === '*') {
    const m = [...minSet][0];
    parts.push(m === 0 ? 'Every hour on the hour' : `Every hour at minute :${pad2(m)}`);
  } else if (minSet.size === 1 && hourExpr.startsWith('*/')) {
    const m = [...minSet][0];
    const hStep = Number(hourExpr.slice(2));
    parts.push(`Every ${hStep} hours at minute :${pad2(m)}`);
  } else if (minSet.size === 1 && hourSet.size === 1) {
    const h = [...hourSet][0];
    const m = [...minSet][0];
    parts.push(`At ${pad2(h)}:${pad2(m)}`);
  } else {
    const minText = minExpr === '*' ? 'every minute' : `minute ${minExpr}`;
    const hourText = hourExpr === '*' ? 'every hour' : `hour ${hourExpr}`;
    parts.push(`At ${minText} past ${hourText}`);
  }

  // Day of month clause
  if (domExpr !== '*') {
    if (domSet.size === 1) {
      parts.push(`on the ${ordinal([...domSet][0])} of the month`);
    } else if (domExpr.startsWith('*/')) {
      parts.push(`every ${domExpr.slice(2)} days`);
    } else {
      parts.push(`on days ${[...domSet].sort((a, b) => a - b).join(', ')} of the month`);
    }
  }

  // Day of week clause
  if (dowExpr !== '*') {
    const sortedDow = [...dowSet].sort((a, b) => a - b);
    if (sortedDow.join(',') === '1,2,3,4,5') {
      parts.push('Monday through Friday');
    } else if (sortedDow.join(',') === '0,6') {
      parts.push('on weekends');
    } else {
      parts.push(`on ${sortedDow.map((d) => DOW_NAMES[d]).join(', ')}`);
    }
  }

  // Month clause
  if (monthExpr !== '*') {
    const sortedMonths = [...monthSet].sort((a, b) => a - b);
    parts.push(`in ${sortedMonths.map((m) => MONTH_NAMES[m]).join(', ')}`);
  }

  return parts.join(', ');
}

function computeNextRuns(
  minute: ParsedField,
  hour: ParsedField,
  dom: ParsedField,
  month: ParsedField,
  dow: ParsedField,
  fromDate: Date,
  count: number
): Date[] {
  const results: Date[] = [];
  const cursor = new Date(fromDate.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  const maxYear = cursor.getFullYear() + 5;

  while (results.length < count && cursor.getFullYear() <= maxYear) {
    const m = cursor.getMonth() + 1;
    if (!month.values.has(m)) {
      cursor.setMonth(cursor.getMonth() + 1, 1);
      cursor.setHours(0, 0, 0, 0);
      continue;
    }

    const dayOfMonth = cursor.getDate();
    const dayOfWeek = cursor.getDay();

    // Standard Vixie cron semantics: if both DOM and DOW are restricted, either matches (OR).
    // If only one is restricted, that one must match.
    const dayMatches =
      !dom.isWildcard && !dow.isWildcard
        ? dom.values.has(dayOfMonth) || dow.values.has(dayOfWeek)
        : dom.values.has(dayOfMonth) && dow.values.has(dayOfWeek);

    if (!dayMatches) {
      cursor.setDate(cursor.getDate() + 1);
      cursor.setHours(0, 0, 0, 0);
      continue;
    }

    if (!hour.values.has(cursor.getHours())) {
      cursor.setHours(cursor.getHours() + 1, 0, 0, 0);
      continue;
    }

    if (!minute.values.has(cursor.getMinutes())) {
      cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
      continue;
    }

    results.push(new Date(cursor.getTime()));
    cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
  }

  return results;
}

export function parseCronExpression(
  rawExpression: string,
  fromDate: Date = new Date(),
  runCount: number = 5
): CronParseResult {
  const trimmed = rawExpression.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: 'Enter a 5-field cron expression (e.g., "*/15 * * * *") or a preset macro like "@daily".',
      normalizedExpression: '',
      humanReadable: '',
      fields: [],
      nextRuns: [],
    };
  }

  const macroNormalized = CRON_MACROS[trimmed.toLowerCase()] ?? trimmed;
  const parts = macroNormalized.split(/\s+/);

  if (parts.length !== 5) {
    return {
      ok: false,
      error: `Expected 5 space-separated fields (minute hour day-of-month month day-of-week), but received ${parts.length}.`,
      normalizedExpression: macroNormalized,
      humanReadable: '',
      fields: [],
      nextRuns: [],
    };
  }

  const [minExpr, hourExpr, domExpr, monthExpr, dowExpr] = parts;

  try {
    const minute = parseCronField(minExpr, 'Minute', 0, 59);
    const hour = parseCronField(hourExpr, 'Hour', 0, 23);
    const dom = parseCronField(domExpr, 'Day of Month', 1, 31);
    const month = parseCronField(monthExpr, 'Month', 1, 12, MONTH_ALIASES);
    const dow = parseCronField(dowExpr, 'Day of Week', 0, 6, DOW_ALIASES, true);

    const humanReadable = buildHumanReadable(
      minExpr,
      hourExpr,
      domExpr,
      monthExpr,
      dowExpr,
      minute.values,
      hour.values,
      dom.values,
      month.values,
      dow.values
    );

    const nextRuns = computeNextRuns(minute, hour, dom, month, dow, fromDate, runCount);

    if (nextRuns.length === 0) {
      return {
        ok: false,
        error: 'This cron schedule never matches a valid calendar date within the next 5 years (e.g., February 31).',
        normalizedExpression: macroNormalized,
        humanReadable,
        fields: [],
        nextRuns: [],
      };
    }

    return {
      ok: true,
      error: null,
      normalizedExpression: macroNormalized,
      humanReadable,
      fields: [
        { field: 'Minute', expression: minExpr, description: describeField(minExpr, 'minute') },
        { field: 'Hour', expression: hourExpr, description: describeField(hourExpr, 'hour') },
        { field: 'Day of Month', expression: domExpr, description: describeField(domExpr, 'dom') },
        { field: 'Month', expression: monthExpr, description: describeField(monthExpr, 'month') },
        { field: 'Day of Week', expression: dowExpr, description: describeField(dowExpr, 'dow') },
      ],
      nextRuns,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid cron expression.',
      normalizedExpression: macroNormalized,
      humanReadable: '',
      fields: [],
      nextRuns: [],
    };
  }
}

export interface CronPreset {
  label: string;
  expression: string;
}

export const CRON_PRESETS: CronPreset[] = [
  { label: 'Every 15 minutes', expression: '*/15 * * * *' },
  { label: 'Weekdays at 09:00', expression: '0 9 * * 1-5' },
  { label: 'Daily at midnight', expression: '0 0 * * *' },
  { label: '1st of every month', expression: '0 6 1 * *' },
  { label: 'Every 6 hours', expression: '0 */6 * * *' },
];
