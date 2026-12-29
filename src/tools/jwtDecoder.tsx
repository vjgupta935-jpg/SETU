import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileCode2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { createSampleJwt, decodeJwt } from '../lib/jwt';
import { copyTextToClipboard, downloadTextFile } from '../lib/browserActions';
import type { ToolDefinition } from './types';

function JwtDecoderWorkspace() {
  const [token, setToken] = useState<string>(() => createSampleJwt());
  const [copiedSection, setCopiedSection] = useState<'header' | 'payload' | 'all' | null>(null);

  const decoded = useMemo(() => decodeJwt(token), [token]);

  const handleCopy = async (section: 'header' | 'payload' | 'all') => {
    if (!decoded.ok || !decoded.data) return;
    const text =
      section === 'header'
        ? JSON.stringify(decoded.data.header, null, 2)
        : section === 'payload'
        ? JSON.stringify(decoded.data.payload, null, 2)
        : JSON.stringify(
            {
              header: decoded.data.header,
              payload: decoded.data.payload,
              signature: decoded.data.signature,
            },
            null,
            2
          );

    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 1800);
    }
  };

  const handleDownload = () => {
    if (!decoded.ok || !decoded.data) return;
    const bundle = JSON.stringify(
      {
        header: decoded.data.header,
        payload: decoded.data.payload,
        signature: decoded.data.signature,
        inspection: {
          status: decoded.data.status,
          statusSummary: decoded.data.statusSummary,
          issuedAt: decoded.data.issuedAt?.toISOString() ?? null,
          expiresAt: decoded.data.expiresAt?.toISOString() ?? null,
        },
      },
      null,
      2
    );
    downloadTextFile('decoded-jwt.json', bundle, 'application/json;charset=utf-8');
  };

  const statusTone =
    decoded.data?.status === 'valid'
      ? 'text-emerald-700 dark:text-emerald-400'
      : decoded.data?.status === 'expired'
      ? 'text-red-700 dark:text-red-400'
      : decoded.data?.status === 'not_yet_valid'
      ? 'text-amber-700 dark:text-amber-400'
      : 'text-zinc-600 dark:text-zinc-400';

  return (
    <div className="space-y-4">
      {/* Privacy Notice & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-[#111114]">
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Client-side only — tokens are decoded locally and never leave your device</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setToken(createSampleJwt())}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
            Sample Data
          </button>
          <button
            type="button"
            onClick={() => setToken('')}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
          <button
            type="button"
            onClick={() => handleCopy('all')}
            disabled={!decoded.ok}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {copiedSection === 'all' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Copied JSON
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
            disabled={!decoded.ok}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download
          </button>
        </div>
      </div>

      {/* Split Pane Workspace */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        {/* Left: Encoded JWT Input */}
        <div className="flex flex-col rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
            <label
              htmlFor="jwt-encoded-input"
              className="text-xs font-semibold text-zinc-900 dark:text-zinc-100"
            >
              Encoded JWT (Bearer prefix supported)
            </label>
            <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              {token.trim().length} chars
            </span>
          </div>
          <textarea
            id="jwt-encoded-input"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            spellCheck={false}
            placeholder="eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
            className="min-h-[210px] w-full resize-y break-all bg-transparent p-4 font-mono text-[13px] leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-600"
          />

          {/* Segment Summary & Expiry Status */}
          {decoded.ok && decoded.data && (
            <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
              <div className="grid grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="text-zinc-500 dark:text-zinc-400">Algorithm</div>
                  <div className="mt-0.5 font-mono font-medium text-zinc-900 dark:text-zinc-100">
                    {decoded.data.algorithm}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500 dark:text-zinc-400">Type</div>
                  <div className="mt-0.5 font-mono font-medium text-zinc-900 dark:text-zinc-100">
                    {decoded.data.tokenType}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500 dark:text-zinc-400">Claims</div>
                  <div className="mt-0.5 font-mono font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
                    {decoded.data.claims.length} fields
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-zinc-100 pt-3 text-xs dark:border-zinc-800/80">
                <div>
                  <div className="text-zinc-500 dark:text-zinc-400">Header segment</div>
                  <div className="mt-0.5 font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                    {decoded.data.rawHeader.length} chars
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500 dark:text-zinc-400">Payload segment</div>
                  <div className="mt-0.5 font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                    {decoded.data.rawPayload.length} chars
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500 dark:text-zinc-400">Signature segment</div>
                  <div className="mt-0.5 font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                    {decoded.data.signature.length} chars
                  </div>
                </div>
              </div>

              <div className={`mt-4 flex items-center gap-2 border-t border-zinc-200 pt-3 text-xs font-medium dark:border-zinc-800 ${statusTone}`}>
                {decoded.data.status === 'valid' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : decoded.data.status === 'expired' ? (
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{decoded.data.statusSummary}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Decoded Header, Payload & Claims */}
        <div className="flex flex-col rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
          {decoded.ok && decoded.data ? (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {/* Header Section */}
              <div className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Header (JOSE)
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleCopy('header')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    {copiedSection === 'header' ? 'Copied' : 'Copy Header'}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-md bg-zinc-50 p-3 font-mono text-xs leading-relaxed text-zinc-900 dark:bg-[#18181B] dark:text-zinc-100">
                  {JSON.stringify(decoded.data.header, null, 2)}
                </pre>
              </div>

              {/* Payload Section */}
              <div className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Payload (Claims)
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleCopy('payload')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    {copiedSection === 'payload' ? 'Copied' : 'Copy Payload'}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-md bg-zinc-50 p-3 font-mono text-xs leading-relaxed text-zinc-900 dark:bg-[#18181B] dark:text-zinc-100">
                  {JSON.stringify(decoded.data.payload, null, 2)}
                </pre>
              </div>

              {/* Timestamp & Registered Claims Table */}
              <div className="p-4">
                <h2 className="mb-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Timestamp & Claim Breakdown
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                        <th className="py-1.5 pr-3 font-medium">Claim</th>
                        <th className="py-1.5 font-medium">Decoded Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                      {decoded.data.claims.map((claim) => (
                        <tr key={claim.key}>
                          <td className="py-2 pr-3 font-medium whitespace-nowrap text-zinc-700 dark:text-zinc-300">
                            {claim.label}
                          </td>
                          <td className="py-2 font-mono break-all tabular-nums text-zinc-900 dark:text-zinc-100">
                            {claim.formattedValue}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Signature Segment */}
              <div className="p-4">
                <div className="mb-1 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Signature (Base64URL)
                </div>
                <div className="break-all font-mono text-xs text-zinc-600 dark:text-zinc-400">
                  {decoded.data.signature || '(unsigned token)'}
                </div>
              </div>
            </div>
          ) : (
            <div
              role="alert"
              className="flex min-h-[340px] flex-1 flex-col justify-center gap-2 bg-red-50/40 p-6 dark:bg-red-950/15"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Invalid JWT Format</span>
              </div>
              <p className="text-xs leading-relaxed text-red-800 dark:text-red-300">
                {decoded.error}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export const jwtDecoderTool: ToolDefinition = {
  slug: 'jwt-decoder',
  name: 'JWT Decoder & Inspector',
  shortName: 'JWT Decoder',
  category: 'Security',
  tagline: 'Decode JWT headers, payloads, and expiration claims 100% locally in your browser.',
  answerFirstSummary:
    'The JWT Decoder & Inspector parses JSON Web Tokens into readable JOSE headers, claim payloads, and human-friendly expiration timestamps completely inside your browser. Designed for security engineers, backend developers, and API integrators debugging OAuth2 or OIDC sessions, it validates token structure and checks expiry locally so sensitive bearer tokens never leave your device.',
  seoTitle: 'JWT Decoder & Inspector (Local Only) — Setu Engineering',
  seoDescription:
    'Decode JWT headers, payloads, and expiration timestamps locally in your browser. Zero server transmission — tokens never leave your device.',
  keywords: ['jwt decoder', 'jwt inspector', 'json web token parser', 'decode bearer token'],
  applicationSubCategory: 'SecurityInspectionUtility',
  howItWorks: [
    {
      title: 'Paste an encoded JWT or Bearer header',
      description:
        'Drop any three-segment JSON Web Token into the left pane. Leading "Bearer " prefixes are stripped automatically.',
    },
    {
      title: 'Inspect decoded header and claims',
      description:
        'Review the signing algorithm, key ID, issuer, subject, scopes, and formatted ISO-8601 timestamps for iat, nbf, and exp claims.',
    },
    {
      title: 'Verify expiration and export JSON',
      description:
        'Confirm whether the token is active or expired against your local clock, then copy or download the decoded inspection report.',
    },
  ],
  faqs: [
    {
      question: 'Is it safe to paste production JWTs into this decoder?',
      answer:
        'Yes. Decoding happens entirely in client-side browser memory with zero network requests, analytics beacons, or backend storage. Even so, avoid sharing live production credentials on untrusted workstations.',
    },
    {
      question: 'Does decoding a JWT verify its cryptographic signature?',
      answer:
        'No. Inspecting a JWT decodes the Base64URL header and payload so you can read claims, but cryptographic verification always requires your backend secret or public JWKS key.',
    },
    {
      question: 'How are exp, iat, and nbf timestamps converted?',
      answer:
        'Numeric Unix epoch seconds defined by RFC 7519 are multiplied by 1,000 and converted into ISO-8601 UTC timestamps alongside a live countdown or elapsed expiration duration.',
    },
    {
      question: 'Why does my JWT fail with a 3-segment error?',
      answer:
        'A signed JWS token consists of exactly three dot-separated Base64URL strings: header.payload.signature. Encrypted JWE tokens use five segments and require the private decryption key.',
    },
    {
      question: 'Can I paste an Authorization header starting with "Bearer "? ',
      answer:
        'Yes. The parser automatically detects and removes a leading "Bearer " prefix before splitting and decoding the token segments.',
    },
  ],
  relatedSlugs: ['base64-url-encoder', 'json-yaml-converter', 'regex-tester'],
  component: JwtDecoderWorkspace,
};
