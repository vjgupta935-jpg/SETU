export type EncodingMode = 'base64' | 'base64url' | 'url-component' | 'url-full';
export type EncodingDirection = 'encode' | 'decode';

export interface EncodingResult {
  ok: boolean;
  output: string;
  error: string | null;
  inputBytes: number;
  outputBytes: number;
}

function encodeBase64Utf8(text: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const encoded =
    typeof btoa === 'function' ? btoa(binary) : Buffer.from(bytes).toString('base64');
  if (!urlSafe) return encoded;
  return encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Utf8(encodedInput: string, urlSafe: boolean): string {
  const cleaned = encodedInput.replace(/\s+/g, '');
  if (!cleaned) return '';

  let standard = cleaned;
  if (urlSafe) {
    standard = cleaned.replace(/-/g, '+').replace(/_/g, '/');
  }

  const mod = standard.length % 4;
  if (mod === 1) {
    throw new Error('Invalid Base64 length — input cannot be decoded cleanly.');
  }
  if (mod > 0) {
    standard += '='.repeat(4 - mod);
  }

  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(standard)) {
    throw new Error(
      urlSafe
        ? 'Input contains characters outside the Base64URL alphabet (A-Z, a-z, 0-9, -, _).'
        : 'Input contains characters outside the Base64 alphabet (A-Z, a-z, 0-9, +, /, =).'
    );
  }

  let binary: string;
  if (typeof atob === 'function') {
    binary = atob(standard);
  } else {
    binary = Buffer.from(standard, 'base64').toString('binary');
  }

  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function transformEncoding(
  input: string,
  mode: EncodingMode,
  direction: EncodingDirection
): EncodingResult {
  const inputBytes = new TextEncoder().encode(input).length;

  if (!input) {
    return {
      ok: true,
      output: '',
      error: null,
      inputBytes: 0,
      outputBytes: 0,
    };
  }

  try {
    let output = '';
    if (mode === 'base64') {
      output = direction === 'encode' ? encodeBase64Utf8(input, false) : decodeBase64Utf8(input, false);
    } else if (mode === 'base64url') {
      output = direction === 'encode' ? encodeBase64Utf8(input, true) : decodeBase64Utf8(input, true);
    } else if (mode === 'url-component') {
      output = direction === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input);
    } else {
      output = direction === 'encode' ? encodeURI(input) : decodeURI(input);
    }

    return {
      ok: true,
      output,
      error: null,
      inputBytes,
      outputBytes: new TextEncoder().encode(output).length,
    };
  } catch (err) {
    let message = err instanceof Error ? err.message : 'Encoding/decoding failed.';
    if (err instanceof URIError) {
      message = 'Malformed percent-encoding sequence in URL input (for example an incomplete % escape).';
    }
    return {
      ok: false,
      output: '',
      error: message,
      inputBytes,
      outputBytes: 0,
    };
  }
}

export const SAMPLE_ENCODING_TEXT =
  'https://api.setu.engineering/v1/search?q=résumé & deploy=true&tag=東京#results';
