// Per-page Open Graph image: GET /api/og?title=…&eyebrow=… → 1200x630 PNG (src/config/site.ts ogImageUrl).
// Edge runtime: @vercel/og is ESM with top-level await (wasm), which the CommonJS Node functions can't
// require(); Vercel bundles edge functions itself, so api/tsconfig.json's CJS output doesn't apply here.
// Text only on purpose: no remote images (satori can't decode WebP, and no fetch means no SSRF).
import { ImageResponse } from '@vercel/og';
import { createElement as h } from 'react';
import { interSemiBold } from './_og/inter-semibold';

export const config = { runtime: 'edge' };

// Mutugading tokens (same as scripts/generate-og.mjs).
const INK = '#1d1d1f';
const MUTED = '#6e6e73';
const ACCENT = '#0a6499';
// Logo mark, from public/favicon.svg.
const LOGO = [
  'M96 96H303A102 102 0 0 1 405 198A102 102 0 0 1 303 300V198H96Z',
  'M96 403V300A102 102 0 0 1 198 198V403Z',
  'M198 300H405V403H300A102 102 0 0 1 198 300Z',
];

const font = Uint8Array.from(atob(interSemiBold), (c) => c.charCodeAt(0)).buffer;

/** Trims, drops control chars, collapses whitespace, caps length with an ellipsis. */
export function clean(value: string | null, max: number): string {
  const s = (value ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const chars = [...s];
  return chars.length > max
    ? `${chars
        .slice(0, max - 1)
        .join('')
        .trimEnd()}…`
    : s;
}

export function GET(request: Request): Response {
  const params = new URL(request.url).searchParams;
  const title = clean(params.get('title'), 120) || 'Ilham Ramadhan';
  const eyebrow = clean(params.get('eyebrow'), 24).toUpperCase();
  // Long titles step down so they stay within 3 lines.
  const size = title.length > 70 ? 56 : title.length > 40 ? 68 : 80;

  const element = h(
    'div',
    {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        // 80px left/top/bottom; wider right gutter keeps text out of square-crop edges.
        padding: '80px 160px 72px 80px',
        background: 'linear-gradient(160deg, #ffffff 0%, #f5f5f7 100%)',
        color: INK,
        fontFamily: 'Inter',
      },
    },
    h(
      'svg',
      { width: 56, height: 56, viewBox: '76 76 349 349', fill: INK },
      ...LOGO.map((d) => h('path', { key: d, d })),
    ),
    h(
      'div',
      {
        style: { display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'center' },
      },
      eyebrow &&
        h(
          'div',
          { style: { fontSize: 24, letterSpacing: '0.12em', color: MUTED, marginBottom: 24 } },
          eyebrow,
        ),
      h(
        'div',
        {
          style: {
            fontSize: size,
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            display: 'block',
            lineClamp: 3,
          },
        },
        title,
      ),
    ),
    h('div', { style: { fontSize: 26, color: ACCENT } }, 'ilramdhan.dev'),
  );

  return new ImageResponse(element, {
    width: 1200,
    height: 630,
    fonts: [{ name: 'Inter', data: font, weight: 600, style: 'normal' }],
    // Lowercase: @vercel/og spreads these over its own lowercase defaults (mixed case would duplicate).
    headers: {
      'content-type': 'image/png',
      'cache-control': 'public, immutable, no-transform, max-age=31536000',
    },
  });
}
