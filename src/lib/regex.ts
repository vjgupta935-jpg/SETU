export interface RegexFlags {
  g: boolean;
  i: boolean;
  m: boolean;
}

export interface RegexMatchGroup {
  index: number;
  name: string | null;
  value: string | undefined;
}

export interface RegexMatchItem {
  matchIndex: number;
  fullMatch: string;
  start: number;
  end: number;
  groups: RegexMatchGroup[];
}

export interface HighlightSegment {
  text: string;
  isMatch: boolean;
  matchIndex?: number;
}

export interface RegexTokenExplanation {
  token: string;
  meaning: string;
}

export interface RegexTestResult {
  ok: boolean;
  error: string | null;
  flagsString: string;
  matches: RegexMatchItem[];
  segments: HighlightSegment[];
  explanations: RegexTokenExplanation[];
}

export interface RegexPreset {
  id: string;
  label: string;
  pattern: string;
  flags: RegexFlags;
  sampleText: string;
}

export const REGEX_PRESETS: RegexPreset[] = [
  {
    id: 'email',
    label: 'Email Addresses',
    pattern: '(?<user>[a-zA-Z0-9._%+-]+)@(?<domain>[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})',
    flags: { g: true, i: true, m: false },
    sampleText:
      'Alert contacts: ops@setu.engineering, security+alerts@acme-corp.io, invalid@@host, billing@cloud.dev',
  },
  {
    id: 'ipv4',
    label: 'IPv4 Addresses',
    pattern: '\\b((?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b',
    flags: { g: true, i: false, m: false },
    sampleText:
      'Allowed ingress: 10.0.14.22, 192.168.1.254, 172.16.0.1 — rejected malformed 999.10.2.1',
  },
  {
    id: 'semver',
    label: 'Semantic Versions',
    pattern: 'v?(?<major>\\d+)\\.(?<minor>\\d+)\\.(?<patch>\\d+)(?:-(?<prerelease>[0-9A-Za-z.-]+))?',
    flags: { g: true, i: false, m: true },
    sampleText:
      'api-gateway v2.14.0\nworker-node 1.9.3-rc.2\nlegacy-agent v0.8.12-beta.1',
  },
  {
    id: 'iso-date',
    label: 'ISO-8601 Dates',
    pattern: '(?<year>\\d{4})-(?<month>0[1-9]|1[0-2])-(?<day>0[1-9]|[12]\\d|3[01])',
    flags: { g: true, i: false, m: false },
    sampleText:
      'Scheduled deployments: 2026-03-15, 2026-11-30, invalid 2026-13-45, audit 2027-01-04',
  },
  {
    id: 'http-log',
    label: 'HTTP Status & Path',
    pattern: '^(GET|POST|PUT|DELETE)\\s+(\\/[^\\s]+)\\s+(\\d{3})$',
    flags: { g: true, i: false, m: true },
    sampleText:
      'GET /api/v1/health 200\nPOST /api/v1/tokens 201\nDELETE /api/v1/sessions/44 204\nPATCH /ignored 500',
  },
];

export function explainRegexPattern(pattern: string): RegexTokenExplanation[] {
  if (!pattern) return [];
  const explanations: RegexTokenExplanation[] = [];
  let i = 0;

  while (i < pattern.length) {
    const ch = pattern[i];

    // Escaped token
    if (ch === '\\' && i + 1 < pattern.length) {
      const pair = pattern.slice(i, i + 2);
      const escapeMap: Record<string, string> = {
        '\\d': 'Any digit (0–9)',
        '\\D': 'Any non-digit character',
        '\\w': 'Any word character (alphanumeric or underscore)',
        '\\W': 'Any non-word character',
        '\\s': 'Any whitespace character (space, tab, newline)',
        '\\S': 'Any non-whitespace character',
        '\\b': 'Word boundary position',
        '\\B': 'Non-word boundary position',
        '\\n': 'Newline character',
        '\\t': 'Tab character',
      };
      explanations.push({
        token: pair,
        meaning: escapeMap[pair] ?? `Literal escaped "${pattern[i + 1]}" character`,
      });
      i += 2;
      continue;
    }

    // Character class [...]
    if (ch === '[') {
      let end = i + 1;
      while (end < pattern.length) {
        if (pattern[end] === '\\') {
          end += 2;
          continue;
        }
        if (pattern[end] === ']') break;
        end++;
      }
      const cls = pattern.slice(i, end + 1);
      const negated = cls.startsWith('[^');
      explanations.push({
        token: cls,
        meaning: negated
          ? `Any single character NOT in set ${cls.slice(2, -1)}`
          : `Any single character in set ${cls.slice(1, -1)}`,
      });
      i = end + 1;
      continue;
    }

    // Quantifier {m,n}
    if (ch === '{') {
      const close = pattern.indexOf('}', i);
      if (close > i) {
        const quant = pattern.slice(i, close + 1);
        const body = quant.slice(1, -1);
        let meaning = `Repeat previous token ${body} times`;
        if (body.includes(',')) {
          const [min, max] = body.split(',');
          meaning = max
            ? `Repeat previous token between ${min} and ${max} times`
            : `Repeat previous token at least ${min} times`;
        }
        explanations.push({ token: quant, meaning });
        i = close + 1;
        continue;
      }
    }

    // Group openers
    if (ch === '(') {
      if (pattern.startsWith('(?<', i)) {
        const nameEnd = pattern.indexOf('>', i + 3);
        if (nameEnd > i) {
          const groupName = pattern.slice(i + 3, nameEnd);
          explanations.push({
            token: pattern.slice(i, nameEnd + 1),
            meaning: `Start named capturing group "${groupName}"`,
          });
          i = nameEnd + 1;
          continue;
        }
      }
      if (pattern.startsWith('(?:', i)) {
        explanations.push({ token: '(?:', meaning: 'Start non-capturing group' });
        i += 3;
        continue;
      }
      if (pattern.startsWith('(?=', i)) {
        explanations.push({ token: '(?=', meaning: 'Start positive lookahead assertion' });
        i += 3;
        continue;
      }
      if (pattern.startsWith('(?!', i)) {
        explanations.push({ token: '(?!', meaning: 'Start negative lookahead assertion' });
        i += 3;
        continue;
      }
      explanations.push({ token: '(', meaning: 'Start capturing group' });
      i += 1;
      continue;
    }

    const singleMap: Record<string, string> = {
      ')': 'Close group',
      '^': 'Start of string (or line when multiline "m" is enabled)',
      $: 'End of string (or line when multiline "m" is enabled)',
      '.': 'Any character except newline',
      '*': 'Zero or more of previous token (greedy)',
      '+': 'One or more of previous token (greedy)',
      '?': 'Zero or one of previous token (optional or lazy modifier)',
      '|': 'Alternation (OR operator between expressions)',
    };

    if (singleMap[ch]) {
      explanations.push({ token: ch, meaning: singleMap[ch] });
      i += 1;
      continue;
    }

    // Group consecutive literal characters together
    let j = i + 1;
    while (j < pattern.length && !'\\[](){}^$.*+?|'.includes(pattern[j])) {
      j++;
    }
    const literal = pattern.slice(i, j);
    explanations.push({
      token: literal,
      meaning: `Match literal text "${literal}"`,
    });
    i = j;
  }

  return explanations;
}

const MAX_MATCHES = 500;

export function runRegexTest(
  pattern: string,
  text: string,
  flags: RegexFlags
): RegexTestResult {
  const flagsString = `${flags.g ? 'g' : ''}${flags.i ? 'i' : ''}${flags.m ? 'm' : ''}`;

  if (!pattern) {
    return {
      ok: true,
      error: null,
      flagsString,
      matches: [],
      segments: text ? [{ text, isMatch: false }] : [],
      explanations: [],
    };
  }

  let regex: RegExp;
  try {
    regex = new RegExp(pattern, flagsString);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid regular expression',
      flagsString,
      matches: [],
      segments: text ? [{ text, isMatch: false }] : [],
      explanations: explainRegexPattern(pattern),
    };
  }

  const matches: RegexMatchItem[] = [];
  const explanations = explainRegexPattern(pattern);

  if (flags.g) {
    let execResult: RegExpExecArray | null;
    while ((execResult = regex.exec(text)) !== null && matches.length < MAX_MATCHES) {
      const fullMatch = execResult[0];
      const start = execResult.index;
      const end = start + fullMatch.length;

      const groups: RegexMatchGroup[] = [];
      for (let gIdx = 1; gIdx < execResult.length; gIdx++) {
        groups.push({
          index: gIdx,
          name: null,
          value: execResult[gIdx],
        });
      }

      if (execResult.groups) {
        const namedEntries = Object.entries(execResult.groups);
        for (const [name, val] of namedEntries) {
          const matchingGroup = groups.find((g) => g.name === null && g.value === val);
          if (matchingGroup) {
            matchingGroup.name = name;
          } else {
            groups.push({ index: groups.length + 1, name, value: val });
          }
        }
      }

      matches.push({
        matchIndex: matches.length + 1,
        fullMatch,
        start,
        end,
        groups,
      });

      // Prevent infinite loops on zero-length matches
      if (fullMatch.length === 0) {
        regex.lastIndex += 1;
      }
    }
  } else {
    const execResult = regex.exec(text);
    if (execResult) {
      const fullMatch = execResult[0];
      const start = execResult.index;
      const end = start + fullMatch.length;
      const groups: RegexMatchGroup[] = [];
      for (let gIdx = 1; gIdx < execResult.length; gIdx++) {
        groups.push({
          index: gIdx,
          name: null,
          value: execResult[gIdx],
        });
      }
      if (execResult.groups) {
        for (const [name, val] of Object.entries(execResult.groups)) {
          const matchingGroup = groups.find((g) => g.name === null && g.value === val);
          if (matchingGroup) {
            matchingGroup.name = name;
          } else {
            groups.push({ index: groups.length + 1, name, value: val });
          }
        }
      }
      matches.push({
        matchIndex: 1,
        fullMatch,
        start,
        end,
        groups,
      });
    }
  }

  // Build highlight segments
  const segments: HighlightSegment[] = [];
  let cursor = 0;

  for (const m of matches) {
    if (m.start > cursor) {
      segments.push({ text: text.slice(cursor, m.start), isMatch: false });
    }
    if (m.end > m.start) {
      segments.push({
        text: text.slice(m.start, m.end),
        isMatch: true,
        matchIndex: m.matchIndex,
      });
      cursor = m.end;
    }
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), isMatch: false });
  }

  return {
    ok: true,
    error: null,
    flagsString,
    matches,
    segments,
    explanations,
  };
}
