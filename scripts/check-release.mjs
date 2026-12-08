import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST_DIR = path.resolve('dist');
const SHELL_GZIP_BUDGET_BYTES = 250 * 1024; // 250 KB

function fail(msg) {
  console.error(`[check:release] FAIL: ${msg}`);
  process.exit(1);
}

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

// 1. Required files exist
const requiredFiles = [
  'index.html',
  'sw.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'favicon.svg',
  '_redirects',
  '_headers',
];
for (const rel of requiredFiles) {
  const full = path.join(DIST_DIR, rel);
  if (!fs.existsSync(full)) {
    fail(`Missing required build artifact: dist/${rel}`);
  }
}

// 2. Service worker precache checks
const swContent = fs.readFileSync(path.join(DIST_DIR, 'sw.js'), 'utf8');
const verMatch = swContent.match(/const CACHE_VERSION = '([^']+)'/);
if (!verMatch || verMatch[1].includes('__AURORA_')) {
  fail('dist/sw.js CACHE_VERSION was not injected during build.');
}

const arrMatch = swContent.match(/const PRECACHE_URLS = (\[[\s\S]*?\]);/);
if (!arrMatch) {
  fail('dist/sw.js PRECACHE_URLS array is missing.');
}

const precacheUrls = JSON.parse(arrMatch[1]);
const precacheSet = new Set(precacheUrls);

if (!precacheSet.has('/index.html')) {
  fail('dist/sw.js precache list does not include /index.html.');
}

const assetsDir = path.join(DIST_DIR, 'assets');
if (!fs.existsSync(assetsDir)) {
  fail('dist/assets directory is missing.');
}

const assetFiles = fs.readdirSync(assetsDir);
const jsAndCssAssets = assetFiles.filter((f) => f.endsWith('.js') || f.endsWith('.css'));
for (const file of jsAndCssAssets) {
  if (!precacheSet.has(`/assets/${file}`)) {
    fail(`Asset /assets/${file} is missing from dist/sw.js precache list.`);
  }
}

// 3. Calculate total precache byte size
let precacheTotalBytes = 0;
for (const url of precacheUrls) {
  const full = path.join(DIST_DIR, url.replace(/^\//, ''));
  if (!fs.existsSync(full)) {
    fail(`Precache URL points to non-existent file: ${url}`);
  }
  precacheTotalBytes += fs.statSync(full).size;
}

// 4. Verify zero external URLs in our source files (src/ and index.html) and non-vendor dist assets
const sourceCheckFiles = ['index.html', ...walkFiles(path.resolve('src'))];
for (const f of sourceCheckFiles) {
  if (!/\.(js|jsx|css|html)$/.test(f)) continue;
  const content = fs.readFileSync(f, 'utf8');
  const urls = content.match(/https?:\/\/[^"'\s)<>\\`]+/g) || [];
  const forbidden = urls.filter((u) => !/^https?:\/\/(www\.)?w3\.org/.test(u));
  if (forbidden.length > 0) {
    fail(`External HTTP URL found in source file ${f}: ${forbidden[0]}`);
  }
}

for (const f of walkFiles(DIST_DIR)) {
  if (!/\.(html|css|webmanifest|svg)$/.test(f) && path.basename(f) !== 'sw.js') continue;
  const content = fs.readFileSync(f, 'utf8');
  const urls = content.match(/https?:\/\/[^"'\s)<>\\`]+/g) || [];
  const forbidden = urls.filter((u) => !/^https?:\/\/(www\.)?w3\.org/.test(u));
  if (forbidden.length > 0) {
    fail(`External HTTP URL found in built dist artifact ${path.relative(DIST_DIR, f)}: ${forbidden[0]}`);
  }
}

// Also verify zero third-party CDN domains appear even inside JS bundles
const distJsFiles = assetFiles.filter((f) => f.endsWith('.js')).map((f) => path.join(assetsDir, f));
const forbiddenCdns = /fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com/i;
for (const jsFile of distJsFiles) {
  const content = fs.readFileSync(jsFile, 'utf8');
  const match = content.match(forbiddenCdns);
  if (match) {
    fail(`Forbidden external CDN reference "${match[0]}" found in ${path.basename(jsFile)}`);
  }
}

// 5. Check shell JS gzip size against 250 KB budget
const shellJs = assetFiles.find((f) => /^index-.*\.js$/.test(f));
if (!shellJs) {
  fail('Could not locate main shell chunk (dist/assets/index-*.js).');
}
const shellBuf = fs.readFileSync(path.join(assetsDir, shellJs));
const shellGzipBytes = zlib.gzipSync(shellBuf).length;

console.log(`[check:release] Cache version: ${verMatch[1]}`);
console.log(`[check:release] Precached assets: ${precacheUrls.length} files (${jsAndCssAssets.length} JS/CSS chunks)`);
console.log(
  `[check:release] Precache total size: ${(precacheTotalBytes / 1024).toFixed(1)} KB (${(
    precacheTotalBytes /
    (1024 * 1024)
  ).toFixed(2)} MB)`
);
console.log(
  `[check:release] Shell JS (${shellJs}): ${(shellBuf.length / 1024).toFixed(2)} kB raw | ${(
    shellGzipBytes / 1024
  ).toFixed(2)} kB gzip (budget <= ${(SHELL_GZIP_BUDGET_BYTES / 1024).toFixed(0)} KB)`
);
console.log('[check:release] Zero external source/dist-asset HTTP URLs & zero CDN domains.');

if (shellGzipBytes > SHELL_GZIP_BUDGET_BYTES) {
  fail(
    `Shell JS gzip size ${(shellGzipBytes / 1024).toFixed(2)} kB exceeds 250 KB budget!`
  );
}

console.log('[check:release] ALL RELEASE CHECKS PASSED');
