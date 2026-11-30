#!/usr/bin/env node
/*
 * Builds the public site into dist/. No dependencies; works on Windows, Mac,
 * Linux and on Netlify (see netlify.toml).
 *
 *   node scripts/build.js
 *
 * - Copies only the website files. docs/, assets/ and the README stay private.
 * - Turns the link-preview image (og:image) into a full https:// URL so
 *   WhatsApp shows the photo. Netlify provides the site address as URL;
 *   for a manual build pass it yourself:  SITE_URL=https://xyz.netlify.app
 * - Adds a "noindex" header so Google ignores the demo. Set INDEX=1 (or delete
 *   that block below) when the real domain goes live.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const FILES = ['index.html', 'book.html', 'favicon.svg', 'manifest.webmanifest', 'css', 'js', 'fonts', 'img'];

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);
for (const f of FILES) {
  fs.cpSync(path.join(root, f), path.join(dist, f), { recursive: true });
}

// Full URL for link previews.
const siteUrl = (process.env.SITE_URL || process.env.URL || '').replace(/\/+$/, '');
if (siteUrl) {
  for (const page of ['index.html', 'book.html']) {
    const file = path.join(dist, page);
    const html = fs.readFileSync(file, 'utf8')
      .replace('content="img/og-image.jpg"', `content="${siteUrl}/img/og-image.jpg"`)
      .replace('<meta property="og:type"', `<meta property="og:url" content="${siteUrl}/${page === 'index.html' ? '' : page}">\n  <meta property="og:type"`);
    fs.writeFileSync(file, html);
  }
}

// Keep the demo out of search engines.
if (process.env.INDEX !== '1') {
  fs.writeFileSync(path.join(dist, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n');
}

let count = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(path.join(dir, e.name)); else count++;
  }
})(dist);
console.log(`Built dist/ (${count} files)` +
  (siteUrl ? `, previews point at ${siteUrl}` : ', no SITE_URL so link previews use a relative image') +
  (process.env.INDEX === '1' ? '' : ', noindex on'));
