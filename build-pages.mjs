#!/usr/bin/env node
/**
 * GitHub Pages build for GEN Z GAMER.
 *
 * Social crawlers (Discord, WhatsApp, Facebook, X) do not run JavaScript, so
 * index.html by itself only ever shows whatever <meta> tags were committed.
 * This script reads the SEO settings saved by the admin dashboard from the
 * existing site_settings table and bakes them into the initial HTML of the
 * published copy, then copies the rest of the site into out/ for Pages.
 *
 * It only uses the publishable Supabase key (already public in admin.html);
 * no service key, no GitHub token, no secrets in the browser.
 *
 * Usage:  node scripts/build-pages.mjs
 * Env:    SUPABASE_URL, SUPABASE_KEY (optional; publishable defaults below),
 *         SITE_DIR (default "."), OUT_DIR (default "dist"),
 *         ALLOW_UNVERIFIED_IMAGE=1 to publish even if the image check fails.
 */
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const SITE_DIR = path.resolve(ROOT, process.env.SITE_DIR || '.');
const OUT_DIR = path.resolve(ROOT, process.env.OUT_DIR || 'dist');

// Publishable key: safe to ship, protected by the public-read RLS policy on site_settings.
const SUPABASE_URL = (process.env.SUPABASE_URL || 'https://mmczrnpughjddmcrigoe.supabase.co').replace(/\/+$/, '');
const SUPABASE_KEY = process.env.SUPABASE_KEY || 'sb_publishable_U4U23tTYqZgEz_seOHbP2g_Dc0mwEQF';

const DEFAULT_IMAGE = 'https://genzgamer016.github.io/GEN-Z-ARMY./mascot/frame-idle.webp';
const DEFAULT_W = 402;
const DEFAULT_H = 760;

const STRICT_IMAGE = process.env.ALLOW_UNVERIFIED_IMAGE !== '1';

// Only the site itself is published; dev/build folders and chat artifacts are not.
const SKIP = new Set([
  '.git', '.github', '.build', '.live', '.preview', '.x', '.x-srv.pid',
  'scripts', 'dist', 'node_modules', 'supabase', 'src', 'public',
  'package.json', 'package-lock.json', 'tsconfig.json', 'vite.config.ts',
  'netlify.toml', 'README.md',
]);

const fail = (msg) => { console.error('\u2716 ' + msg); process.exit(1); };
const warn = (msg) => console.warn('\u26a0 ' + msg);
const info = (msg) => console.log('\u2022 ' + msg);

function escAttr(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function fetchSettings() {
  const url = SUPABASE_URL + '/rest/v1/site_settings?select=key,value';
  let last = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, Accept: 'application/json' },
        signal: AbortSignal.timeout(25000),
      });
      if (!res.ok) {
        last = 'HTTP ' + res.status + ' ' + (await res.text()).slice(0, 200);
      } else {
        const rows = await res.json();
        const cfg = {};
        (rows || []).forEach((row) => { cfg[row.key] = row.value || {}; });
        return cfg;
      }
    } catch (e) {
      last = e && e.message ? e.message : String(e);
    }
    if (attempt < 3) await new Promise((r) => setTimeout(r, 1500 * attempt));
  }
  fail('Could not read site_settings from Supabase (' + last + '). Nothing was published.');
}

async function verifyImage(url) {
  let last = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: { Range: 'bytes=0-0' },
        redirect: 'follow',
        signal: AbortSignal.timeout(25000),
      });
      const type = String(res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      const length = Number(res.headers.get('content-range') ? res.headers.get('content-range').split('/')[1] : res.headers.get('content-length')) || 0;
      if (!res.ok) last = 'HTTP ' + res.status;
      else if (!type.startsWith('image/')) last = 'Content-Type is "' + (type || 'unknown') + '"';
      else if (length > 8 * 1024 * 1024) last = 'image is ' + Math.round(length / 1024 / 1024) + ' MB (Discord keeps 8 MB)';
      else return { ok: true, type, length };
    } catch (e) {
      last = e && e.message ? e.message : String(e);
    }
    if (attempt < 3) await new Promise((r) => setTimeout(r, 1500 * attempt));
  }
  return { ok: false, reason: last };
}

function stripMeta(html, attr, keys) {
  return keys.reduce((out, key) => {
    const safe = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp('<meta\\b[^>]*\\b' + attr + '\\s*=\\s*(["\\\'])' + safe + '\\1[^>]*>\\s*', 'gi');
    return out.replace(re, '');
  }, html);
}

function bakeHead(html, meta) {
  if (!/<title[^>]*>[\s\S]*?<\/title>/i.test(html)) fail('index.html has no <title> element. Nothing was published.');
  html = html.replace(/<title[^>]*>[\s\S]*?<\/title>/i, '<title>' + escAttr(meta.title) + '</title>');

  const properties = ['og:type', 'og:title', 'og:description', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt'];
  const names = ['description', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image', 'twitter:image:alt'];
  html = stripMeta(html, 'property', properties);
  html = stripMeta(html, 'name', names);

  const tags = [
    ['property', 'og:type', meta.type],
    ['property', 'og:title', meta.title],
    ['property', 'og:description', meta.description],
    ['property', 'og:image', meta.image],
    ['property', 'og:image:width', String(meta.width)],
    ['property', 'og:image:height', String(meta.height)],
    ['property', 'og:image:alt', meta.alt],
    ['name', 'description', meta.description],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', meta.title],
    ['name', 'twitter:description', meta.description],
    ['name', 'twitter:image', meta.image],
    ['name', 'twitter:image:alt', meta.alt],
  ]
    .map(([attr, key, value]) => '<meta ' + attr + '="' + key + '" content="' + escAttr(value) + '" />')
    .join('\n');

  const idx = html.search(/<\/head>/i);
  if (idx === -1) fail('index.html has no </head>. Nothing was published.');
  return html.slice(0, idx) + tags + '\n' + html.slice(idx);
}

async function main() {
  info('Reading the saved SEO settings from Supabase\u2026');
  const cfg = await fetchSettings();
  const seo = cfg.seo || {};
  const branding = cfg.branding || {};

  const sourceHtml = await readFile(path.join(SITE_DIR, 'index.html'), 'utf8').catch(() => {
    fail('index.html was not found in ' + SITE_DIR + '. Nothing was published.');
  });

  if (!cfg.seo) {
    warn('There is no "seo" setting saved yet. The committed <meta> tags will be left as they are.');
  }

  info('Saved title:       ' + (seo.title || '(empty)'));
  info('Saved description: ' + (seo.description || '(empty)'));
  info('Saved image URL:   ' + (seo.image_url || '(empty \u2192 branding fallback)'));
  info('Saved image alt:   ' + (seo.image_alt || '(empty \u2192 fallback)'));

  const customImage = String(seo.image_url || '').trim();
  const image = customImage || String(branding.logo_url || '').trim() || DEFAULT_IMAGE;
  if (!/^https:\/\/[^\s]+$/i.test(image)) {
    fail('The saved preview image URL is not a public https:// URL: ' + image + '. Nothing was published.');
  }

  info('Checking that the preview image is publicly reachable\u2026');
  const check = await verifyImage(image);
  if (!check.ok) {
    const msg = 'The preview image did not load (' + check.reason + '): ' + image;
    if (STRICT_IMAGE) fail(msg + ' Fix the image in the admin panel, or set ALLOW_UNVERIFIED_IMAGE=1. Nothing was published.');
    warn(msg + ' Publishing anyway because ALLOW_UNVERIFIED_IMAGE=1.');
  } else {
    info('Image OK (' + check.type + (check.length ? ', ' + Math.round((check.length / 1024) * 10) / 10 + ' KB' : '') + ').');
  }

  const width = customImage ? (parseInt(seo.image_width, 10) || 1200) : DEFAULT_W;
  const height = customImage ? (parseInt(seo.image_height, 10) || 630) : DEFAULT_H;
  if (customImage && width === 1200 && height === 630) info('Image uses the recommended 1200 \u00d7 630 size.');
  else if (customImage && Math.abs(width / height - 1.91) > 0.35) {
    warn('Image is ' + width + ' \u00d7 ' + height + '; 1200 \u00d7 630 (1.91:1) previews best on X/WhatsApp.');
  }

  const meta = {
    type: 'website',
    title: String(seo.title || '').trim() || (sourceHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ''])[1].trim(),
    description: String(seo.description || '').trim() ||
      (sourceHtml.match(/<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) || [, ''])[1].trim(),
    image,
    width: customImage ? width : width,
    height: customImage ? height : height,
    alt: String(seo.image_alt || '').trim() || String(seo.title || '').trim() || 'GEN Z GAMER \u2014 Yosuke Viscount',
  };
  if (!meta.title) fail('No SEO title is saved and index.html has no <title>. Nothing was published.');
  if (!meta.description) fail('No meta description is saved and index.html has none. Nothing was published.');

  const baked = bakeHead(sourceHtml, meta);
  for (const [attr, key] of [['property', 'og:image'], ['property', 'og:title'], ['name', 'twitter:image']]) {
    const count = (baked.match(new RegExp('<meta\\b[^>]*\\b' + attr + '\\s*=\\s*(["\\\'])' + key.replace(':', '\\:') + '\\1', 'gi')) || []).length;
    if (count !== 1) fail('index.html would end up with ' + count + ' ' + key + ' tags after rewriting. Nothing was published.');
  }

  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(OUT_DIR, { recursive: true });

  let copied = 0;
  for (const entry of await readdir(SITE_DIR, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    await cp(path.join(SITE_DIR, entry.name), path.join(OUT_DIR, entry.name), { recursive: true });
    copied++;
  }
  await writeFile(path.join(OUT_DIR, 'index.html'), baked, 'utf8');

  info('Wrote ' + path.relative(ROOT, OUT_DIR) + '/index.html with the saved SEO metadata.');
  info('Copied ' + copied + ' site item(s).');

  const preview = baked.slice(baked.search(/<title>/i), baked.search(/<\/head>/i)).split('\n')
    .filter((line) => /^(<title>|<meta )/.test(line.trim()))
    .slice(0, 14);
  console.log('\nInitial HTML metadata:\n' + preview.join('\n'));
  console.log('\n\u2714 SEO metadata baked from Supabase. Crawlers now see it without JavaScript.');
}

await main();
