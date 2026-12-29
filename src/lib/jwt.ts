export type JwtExpiryStatus = 'valid' | 'expired' | 'not_yet_valid' | 'no_expiry';

export interface JwtClaimInspection {
  key: string;
  label: string;
  rawValue: unknown;
  formattedValue: string;
}

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  rawHeader: string;
  rawPayload: string;
  algorithm: string;
  tokenType: string;
  issuedAt: Date | null;
  expiresAt: Date | null;
  notBefore: Date | null;
  status: JwtExpiryStatus;
  statusSummary: string;
  claims: JwtClaimInspection[];
}

export interface JwtDecodeResult {
  ok: boolean;
  data: DecodedJwt | null;
  error: string | null;
}

function base64UrlToUtf8(segment: string): string {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(padLength);

  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(padded)) {
    throw new Error('Segment contains invalid Base64URL characters.');
  }

  let binary: string;
  if (typeof atob === 'function') {
    binary = atob(padded);
  } else {
    binary = Buffer.from(padded, 'base64').toString('binary');
  }

  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

export function utf8ToBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof btoa === 'function' ? btoa(binary) : Buffer.from(bytes).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function formatDuration(diffMs: number): string {
  const absSeconds = Math.floor(Math.abs(diffMs) / 1000);
  const days = Math.floor(absSeconds / 86400);
  const hours = Math.floor((absSeconds % 86400) / 3600);
  const minutes = Math.floor((absSeconds % 3600) / 60);
  const seconds = absSeconds % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (parts.length === 0) parts.push(`${seconds}s`);
  return parts.slice(0, 3).join(' ');
}

const CLAIM_LABELS: Record<string, string> = {
  iss: 'Issuer (iss)',
  sub: 'Subject (sub)',
  aud: 'Audience (aud)',
  exp: 'Expiration Time (exp)',
  nbf: 'Not Before (nbf)',
  iat: 'Issued At (iat)',
  jti: 'JWT ID (jti)',
  scope: 'Scope',
  role: 'Role',
};

function toDateFromNumericClaim(value: unknown): Date | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return new Date(value * 1000);
}

export function decodeJwt(rawToken: string, nowMs: number = Date.now()): JwtDecodeResult {
  const cleaned = rawToken.trim().replace(/^Bearer\s+/i, '').trim();

  if (!cleaned) {
    return {
      ok: false,
      data: null,
      error: 'Paste a JWT token to decode its header, payload, and timestamps.',
    };
  }

  const parts = cleaned.split('.');
  if (parts.length !== 3) {
    return {
      ok: false,
      data: null,
      error: `Expected 3 dot-separated JWT segments (header.payload.signature), but found ${parts.length}.`,
    };
  }

  const [rawHeader, rawPayload, signature] = parts;
  if (!rawHeader || !rawPayload) {
    return {
      ok: false,
      data: null,
      error: 'JWT header and payload segments cannot be empty.',
    };
  }

  let headerObj: unknown;
  let payloadObj: unknown;

  try {
    headerObj = JSON.parse(base64UrlToUtf8(rawHeader));
  } catch (err) {
    return {
      ok: false,
      data: null,
      error: `Failed to decode JWT header: ${err instanceof Error ? err.message : 'invalid JSON'}`,
    };
  }

  try {
    payloadObj = JSON.parse(base64UrlToUtf8(rawPayload));
  } catch (err) {
    return {
      ok: false,
      data: null,
      error: `Failed to decode JWT payload: ${err instanceof Error ? err.message : 'invalid JSON'}`,
    };
  }

  if (!headerObj || typeof headerObj !== 'object' || Array.isArray(headerObj)) {
    return { ok: false, data: null, error: 'Decoded JWT header must be a JSON object.' };
  }
  if (!payloadObj || typeof payloadObj !== 'object' || Array.isArray(payloadObj)) {
    return { ok: false, data: null, error: 'Decoded JWT payload must be a JSON object.' };
  }

  const header = headerObj as Record<string, unknown>;
  const payload = payloadObj as Record<string, unknown>;

  const issuedAt = toDateFromNumericClaim(payload.iat);
  const expiresAt = toDateFromNumericClaim(payload.exp);
  const notBefore = toDateFromNumericClaim(payload.nbf);

  let status: JwtExpiryStatus = 'no_expiry';
  let statusSummary = 'No expiration claim (exp) present in payload';

  if (notBefore && nowMs < notBefore.getTime()) {
    status = 'not_yet_valid';
    statusSummary = `Not active yet — becomes valid in ${formatDuration(notBefore.getTime() - nowMs)}`;
  } else if (expiresAt) {
    const remaining = expiresAt.getTime() - nowMs;
    if (remaining <= 0) {
      status = 'expired';
      statusSummary = `Expired ${formatDuration(remaining)} ago`;
    } else {
      status = 'valid';
      statusSummary = `Active — expires in ${formatDuration(remaining)}`;
    }
  }

  const claims: JwtClaimInspection[] = Object.entries(payload).map(([key, value]) => {
    const label = CLAIM_LABELS[key] ?? key;
    let formattedValue: string;
    if ((key === 'exp' || key === 'iat' || key === 'nbf') && typeof value === 'number') {
      const date = new Date(value * 1000);
      formattedValue = `${value} (${date.toISOString()})`;
    } else if (typeof value === 'object' && value !== null) {
      formattedValue = JSON.stringify(value);
    } else {
      formattedValue = String(value);
    }
    return { key, label, rawValue: value, formattedValue };
  });

  return {
    ok: true,
    error: null,
    data: {
      header,
      payload,
      signature,
      rawHeader,
      rawPayload,
      algorithm: typeof header.alg === 'string' ? header.alg : 'Unknown',
      tokenType: typeof header.typ === 'string' ? header.typ : 'JWT',
      issuedAt,
      expiresAt,
      notBefore,
      status,
      statusSummary,
      claims,
    },
  };
}

export function createSampleJwt(nowMs: number = Date.now()): string {
  const iat = Math.floor(nowMs / 1000) - 900; // issued 15m ago
  const exp = Math.floor(nowMs / 1000) + 7200; // expires in 2h

  const header = {
    alg: 'RS256',
    typ: 'JWT',
    kid: 'setu-auth-key-2026-01',
  };

  const payload = {
    iss: 'https://auth.setu.engineering',
    sub: 'usr_01J9XK2M8P4T7W',
    aud: 'setu-api-v1',
    role: 'platform_engineer',
    scope: 'deployments:read logs:inspect',
    iat,
    exp,
    jti: 'tok_9f83b2c4e1a0',
  };

  const encodedHeader = utf8ToBase64Url(JSON.stringify(header));
  const encodedPayload = utf8ToBase64Url(JSON.stringify(payload));
  const sampleSignature = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';

  return `${encodedHeader}.${encodedPayload}.${sampleSignature}`;
}
