import * as yaml from 'js-yaml';

export type DataFormat = 'json' | 'yaml';

export interface ParseErrorDetail {
  message: string;
  line: number | null;
  column: number | null;
}

export interface TransformResult {
  ok: boolean;
  output: string;
  detectedFormat: DataFormat;
  error: ParseErrorDetail | null;
  stats?: {
    lines: number;
    characters: number;
    keys: number;
  };
}

function getLineAndColumnFromIndex(source: string, index: number): { line: number; column: number } {
  const safeIndex = Math.max(0, Math.min(index, source.length));
  const slice = source.slice(0, safeIndex);
  const lines = slice.split('\n');
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1,
  };
}

function extractJsonErrorDetail(source: string, err: unknown): ParseErrorDetail {
  const rawMessage = err instanceof Error ? err.message : 'Invalid JSON syntax';

  // Pattern 1: "at line X column Y" (Firefox / modern V8)
  const lineColMatch = rawMessage.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    return {
      message: rawMessage,
      line: Number(lineColMatch[1]),
      column: Number(lineColMatch[2]),
    };
  }

  // Pattern 2: "at position N" (Chrome / Node V8)
  const posMatch = rawMessage.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Number(posMatch[1]);
    const loc = getLineAndColumnFromIndex(source, pos);
    return {
      message: `${rawMessage} (line ${loc.line}, column ${loc.column})`,
      line: loc.line,
      column: loc.column,
    };
  }

  return {
    message: rawMessage,
    line: null,
    column: null,
  };
}

function extractYamlErrorDetail(err: unknown): ParseErrorDetail {
  if (err && typeof err === 'object' && 'mark' in err) {
    const yamlErr = err as yaml.YAMLException;
    const line = typeof yamlErr.mark?.line === 'number' ? yamlErr.mark.line + 1 : null;
    const column = typeof yamlErr.mark?.column === 'number' ? yamlErr.mark.column + 1 : null;
    const reason = yamlErr.reason || yamlErr.message || 'Invalid YAML syntax';
    const locationText = line !== null ? ` (line ${line}${column !== null ? `, column ${column}` : ''})` : '';
    return {
      message: `${reason}${locationText}`,
      line,
      column,
    };
  }
  return {
    message: err instanceof Error ? err.message : 'Invalid YAML syntax',
    line: null,
    column: null,
  };
}

export function countObjectKeys(value: unknown): number {
  if (value === null || typeof value !== 'object') return 0;
  if (Array.isArray(value)) {
    return value.reduce((sum, item) => sum + countObjectKeys(item), 0);
  }
  const entries = Object.entries(value as Record<string, unknown>);
  return entries.reduce((sum, [, val]) => sum + 1 + countObjectKeys(val), 0);
}

export function detectFormat(input: string): DataFormat {
  const trimmed = input.trim();
  if (!trimmed) return 'json';
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    return 'json';
  }
  return 'yaml';
}

export function parseStructuredInput(
  input: string,
  format: DataFormat
): { ok: true; value: unknown } | { ok: false; error: ParseErrorDetail } {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: { message: 'Input is empty. Enter JSON or YAML to validate or convert.', line: 1, column: 1 },
    };
  }

  if (format === 'json') {
    try {
      const value = JSON.parse(input);
      return { ok: true, value };
    } catch (err) {
      return { ok: false, error: extractJsonErrorDetail(input, err) };
    }
  }

  try {
    const value = yaml.load(input, { schema: yaml.JSON_SCHEMA });
    if (value === undefined) {
      return {
        ok: false,
        error: { message: 'YAML document parsed to empty value.', line: 1, column: 1 },
      };
    }
    return { ok: true, value };
  } catch (err) {
    return { ok: false, error: extractYamlErrorDetail(err) };
  }
}

export type JsonYamlAction = 'beautify-json' | 'minify-json' | 'to-yaml' | 'to-json' | 'validate';

export function transformJsonYaml(
  input: string,
  sourceFormat: DataFormat,
  action: JsonYamlAction,
  indentSize: 2 | 4 = 2
): TransformResult {
  const parsed = parseStructuredInput(input, sourceFormat);
  if (!parsed.ok) {
    return {
      ok: false,
      output: '',
      detectedFormat: sourceFormat,
      error: parsed.error,
    };
  }

  let output = '';
  let outputFormat: DataFormat = sourceFormat;

  try {
    switch (action) {
      case 'beautify-json':
      case 'to-json':
        output = JSON.stringify(parsed.value, null, indentSize);
        outputFormat = 'json';
        break;
      case 'minify-json':
        output = JSON.stringify(parsed.value);
        outputFormat = 'json';
        break;
      case 'to-yaml':
        output = yaml.dump(parsed.value, {
          indent: indentSize,
          lineWidth: 100,
          noRefs: true,
          sortKeys: false,
        });
        outputFormat = 'yaml';
        break;
      case 'validate':
        output =
          sourceFormat === 'json'
            ? JSON.stringify(parsed.value, null, indentSize)
            : yaml.dump(parsed.value, { indent: indentSize, lineWidth: 100, noRefs: true });
        outputFormat = sourceFormat;
        break;
    }
  } catch (err) {
    return {
      ok: false,
      output: '',
      detectedFormat: sourceFormat,
      error: {
        message: err instanceof Error ? err.message : 'Failed to serialize output',
        line: null,
        column: null,
      },
    };
  }

  return {
    ok: true,
    output,
    detectedFormat: outputFormat,
    error: null,
    stats: {
      lines: output ? output.split('\n').length : 0,
      characters: output.length,
      keys: countObjectKeys(parsed.value),
    },
  };
}

export const SAMPLE_JSON = `{
  "service": "setu-edge-gateway",
  "environment": "production",
  "version": "2.4.1",
  "routing": {
    "timeoutMs": 3500,
    "retries": 2,
    "tlsStrict": true
  },
  "endpoints": [
    {
      "path": "/v1/tokens/verify",
      "methods": ["POST"],
      "rateLimitPerMin": 600
    },
    {
      "path": "/v1/webhooks/ingest",
      "methods": ["POST", "PUT"],
      "rateLimitPerMin": 1200
    }
  ]
}`;

export const SAMPLE_YAML = `service: setu-edge-gateway
environment: production
version: 2.4.1
routing:
  timeoutMs: 3500
  retries: 2
  tlsStrict: true
endpoints:
  - path: /v1/tokens/verify
    methods:
      - POST
    rateLimitPerMin: 600
  - path: /v1/webhooks/ingest
    methods:
      - POST
      - PUT
    rateLimitPerMin: 1200
`;
