#!/usr/bin/env node
// Regenerates public/og.png (1200x630) with the Playwright Chromium already installed for e2e.
// Mutugading tokens: off-white surface, ink text, one accent (action), Inter. Usage: node scripts/generate-og.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
/* global document */
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svg = fs.readFileSync(path.join(root, 'public/favicon.svg'), 'utf8');
const paths = [...svg.matchAll(/<path d="([^"]+)"/g)].map((m) => `<path d="${m[1]}"/>`).join('');
const font = fs
  .readFileSync(
    path.join(root, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'),
  )
  .toString('base64');
// Same layout as the per-page cards from api/og.ts: logo, eyebrow, title, domain; soft off-white ground.
const html = `<style>
@font-face{font-family:Inter;font-weight:100 900;src:url(data:font/woff2;base64,${font}) format('woff2')}
body{margin:0;width:1200px;height:630px;box-sizing:border-box;padding:80px 160px 72px 80px;display:flex;flex-direction:column;background:linear-gradient(160deg,#fff 0%,#f5f5f7 100%);color:#1d1d1f;font-family:Inter;font-weight:600}
svg{width:56px;height:56px;fill:#1d1d1f}
main{flex-grow:1;display:flex;flex-direction:column;justify-content:center}
p{margin:0 0 24px;font-size:24px;letter-spacing:.12em;color:#6e6e73}
h1{margin:0;font-size:80px;font-weight:600;letter-spacing:-.03em;line-height:1.1}
b{font-size:26px;font-weight:600;color:#0a6499}
</style>
<svg viewBox="76 76 349 349">${paths}</svg>
<main><p>WEB DEVELOPER</p><h1>Ilham Ramadhan</h1></main><b>ilramdhan.dev</b>`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
fs.writeFileSync(path.join(root, 'public/og.png'), await page.screenshot());
await browser.close();
