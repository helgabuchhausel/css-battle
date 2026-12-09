'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
  BASE_WIDTH,
  BASE_HEIGHT,
  SOLUTIONS,
  isSafeRelativeHtmlPath,
  validateSolutions,
  computeIframeScale,
  getBattleCounts,
  filterSolutions,
} = require('../gallery.js');

const ROOT_DIR = path.resolve(__dirname, '..');

function collectSolutionHtmlFiles(dir, prefix = '') {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'tests') {
      continue;
    }
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSolutionHtmlFiles(full, rel));
    } else if (entry.isFile() && entry.name.endsWith('.html') && rel !== 'index.html') {
      results.push(rel);
    }
  }
  return results.sort();
}

test('filesystem parity: SOLUTIONS matches every existing solution .html file 1-to-1', () => {
  const onDisk = collectSolutionHtmlFiles(ROOT_DIR);
  const registered = SOLUTIONS.map((item) => item.path).sort();

  assert.equal(onDisk.length, 29);
  assert.deepEqual(registered, onDisk);
  assert.equal(BASE_WIDTH, 400);
  assert.equal(BASE_HEIGHT, 300);
});

test('zero code duplication: gallery files reference existing solutions instead of inlining them', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const galleryJs = fs.readFileSync(path.join(ROOT_DIR, 'gallery.js'), 'utf8');
  const galleryCss = fs.readFileSync(path.join(ROOT_DIR, 'gallery.css'), 'utf8');

  assert.match(indexHtml, /<link\s+rel="stylesheet"\s+href="gallery\.css"\s*\/?>/);
  assert.match(indexHtml, /<script\s+src="gallery\.js"\s+defer><\/script>/);
  assert.doesNotMatch(indexHtml, /type="module"/);
  assert.doesNotMatch(galleryJs, /\bfetch\s*\(/);
  assert.match(galleryJs, /iframe\.src\s*=\s*item\.path/);
  assert.match(galleryJs, /setAttribute\('sandbox',\s*'allow-same-origin'\)/);
  assert.doesNotMatch(galleryJs, /allow-scripts/);

  // Ensure none of the solution-specific color hexes or markup selectors were copied into gallery assets.
  for (const marker of ['#6CB3A9', '#b5e0ba', '#5d3a3a', '#f7ec7d', '.t1 {', '.b1 {']) {
    assert.equal(indexHtml.includes(marker), false, `index.html unexpectedly contains ${marker}`);
    assert.equal(galleryJs.includes(marker), false, `gallery.js unexpectedly contains ${marker}`);
    assert.equal(galleryCss.includes(marker), false, `gallery.css unexpectedly contains ${marker}`);
  }
});

test('isSafeRelativeHtmlPath accepts valid relative paths and rejects unsafe/malformed values', () => {
  assert.equal(isSafeRelativeHtmlPath('zindex_piano.html'), true);
  assert.equal(isSafeRelativeHtmlPath('pilot/acid_rain.html'), true);
  assert.equal(isSafeRelativeHtmlPath('grid/eclipse.html'), true);

  for (const invalid of [
    null,
    undefined,
    123,
    '',
    '   ',
    '../escape.html',
    'pilot/../acid_rain.html',
    '/abs.html',
    'http://example.com/a.html',
    'https://example.com/a.html',
    'javascript:alert(1)',
    'pilot\\acid_rain.html',
    'README.md',
    'pilot/acid_rain.htm',
  ]) {
    assert.equal(isSafeRelativeHtmlPath(invalid), false, `Expected false for ${String(invalid)}`);
  }
});

test('validateSolutions validates SOLUTIONS and rejects malformed or duplicate catalogs', () => {
  const validated = validateSolutions(SOLUTIONS);
  assert.equal(validated.length, 29);
  assert.equal(Object.isFrozen(validated), true);

  assert.throws(() => validateSolutions([]), TypeError);
  assert.throws(() => validateSolutions(null), TypeError);
  assert.throws(() => validateSolutions(['pilot/carrom.html']), TypeError);
  assert.throws(
    () =>
      validateSolutions([
        { path: '../bad.html', battle: 'pilot', title: 'Bad', description: 'Desc' },
      ]),
    RangeError
  );
  assert.throws(
    () =>
      validateSolutions([
        { path: 'pilot/carrom.html', battle: 'pilot', title: 'Carrom', description: 'A' },
        { path: 'pilot/carrom.html', battle: 'pilot', title: 'Carrom 2', description: 'B' },
      ]),
    RangeError
  );
  assert.throws(
    () =>
      validateSolutions([
        { path: 'pilot/carrom.html', battle: '   ', title: 'Carrom', description: 'Desc' },
      ]),
    TypeError
  );
});

test('computeIframeScale computes exact ratios and guards boundary/invalid inputs', () => {
  assert.equal(computeIframeScale(400), 1);
  assert.equal(computeIframeScale(200), 0.5);
  assert.equal(computeIframeScale(360), 0.9);
  assert.equal(computeIframeScale(800, 400), 2);

  for (const invalidStage of [0, -100, NaN, Infinity, -Infinity, null, undefined, '400']) {
    assert.equal(computeIframeScale(invalidStage), 0);
  }

  for (const invalidBase of [0, -400, NaN, Infinity, null, '400']) {
    assert.throws(() => computeIframeScale(400, invalidBase), RangeError);
  }
});

test('getBattleCounts counts each battle accurately and handles empty input', () => {
  const counts = getBattleCounts(SOLUTIONS);
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

  assert.equal(total, SOLUTIONS.length);
  assert.equal(counts.pilot, 9);
  assert.equal(counts.zindex, 1);
  assert.equal(Object.keys(counts).length, 12);

  assert.deepEqual(getBattleCounts([]), {});
  assert.deepEqual(getBattleCounts(null), {});
});

test('filterSolutions handles all/specific battles, case-insensitive search, and malformed inputs', () => {
  assert.equal(filterSolutions(SOLUTIONS).length, 29);
  assert.equal(filterSolutions(SOLUTIONS, { battle: 'all' }).length, 29);
  assert.equal(filterSolutions(SOLUTIONS, { battle: 'pilot' }).length, 9);
  assert.equal(filterSolutions(SOLUTIONS, { battle: 'zindex' }).length, 1);
  assert.equal(filterSolutions(SOLUTIONS, { battle: 'nonexistent' }).length, 0);

  // Query across title, path, battle, and description
  assert.deepEqual(
    filterSolutions(SOLUTIONS, { query: '  PAC-MAN  ' }).map((s) => s.path),
    ['hover/pacman.html']
  );
  assert.deepEqual(
    filterSolutions(SOLUTIONS, { query: 'zindex_piano.html' }).map((s) => s.path),
    ['zindex_piano.html']
  );
  assert.deepEqual(
    filterSolutions(SOLUTIONS, { battle: 'pilot', query: 'teardrop' }).map((s) => s.path),
    ['pilot/acid_rain.html']
  );
  assert.equal(filterSolutions(SOLUTIONS, { query: '   ' }).length, 29);
  assert.equal(filterSolutions(SOLUTIONS, null).length, 29);
  assert.equal(filterSolutions(SOLUTIONS, { battle: null, query: 123 }).length, 29);
  assert.deepEqual(filterSolutions(null, { battle: 'pilot' }), []);
});

test('index.html has valid DOCTYPE and required interactive element IDs', () => {
  const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  assert.match(html, /^<!DOCTYPE html>/i);

  for (const id of [
    'gallery-grid',
    'search-input',
    'clear-search',
    'battle-filters',
    'result-count',
    'inspect-dialog',
    'empty-state',
    'reset-filters',
  ]) {
    assert.equal(html.includes(`id="${id}"`), true, `Missing id="${id}" in index.html`);
  }
});

test('netlify.toml configures static publish, skip_processing, test block, and SAMEORIGIN iframe headers', () => {
  const tomlPath = path.join(ROOT_DIR, 'netlify.toml');
  assert.equal(fs.existsSync(tomlPath), true, 'Missing netlify.toml at repository root');

  const toml = fs.readFileSync(tomlPath, 'utf8');
  assert.match(toml, /publish\s*=\s*"\."/);
  assert.match(toml, /command\s*=\s*"node --test tests\/gallery\.test\.cjs"/);
  assert.match(toml, /skip_processing\s*=\s*true/);
  assert.match(toml, /pretty_urls\s*=\s*false/);
  assert.match(toml, /from\s*=\s*"\/tests\/\*"/);
  assert.match(toml, /status\s*=\s*404/);
  assert.match(toml, /force\s*=\s*true/);
  assert.match(toml, /X-Frame-Options\s*=\s*"SAMEORIGIN"/);
  assert.doesNotMatch(toml, /X-Frame-Options\s*=\s*"DENY"/);
  assert.match(toml, /frame-src 'self'/);
  assert.match(toml, /frame-ancestors 'self'/);
  assert.match(toml, /img-src 'self' data:/);
  assert.match(toml, /style-src 'self' 'unsafe-inline'/);
});

test('Netlify static routing, headers, and zero-backend guarantees hold for all 29 solutions', () => {
  const toml = fs.readFileSync(path.join(ROOT_DIR, 'netlify.toml'), 'utf8');
  const publishMatch = toml.match(/publish\s*=\s*"([^"]+)"/);
  assert.ok(publishMatch, 'Missing publish directory in netlify.toml');
  const publishRoot = path.resolve(ROOT_DIR, publishMatch[1]);

  const parseHeader = (name) => {
    const match = toml.match(new RegExp(`${name}\\s*=\\s*"([^"]+)"`));
    assert.ok(match, `Missing ${name} header in netlify.toml`);
    return match[1];
  };

  const configuredHeaders = {
    'X-Frame-Options': parseHeader('X-Frame-Options'),
    'X-Content-Type-Options': parseHeader('X-Content-Type-Options'),
    'Referrer-Policy': parseHeader('Referrer-Policy'),
    'Content-Security-Policy': parseHeader('Content-Security-Policy'),
  };

  const hasTestsBlockRule =
    /from\s*=\s*"\/tests\/\*"/.test(toml) &&
    /status\s*=\s*404/.test(toml) &&
    /force\s*=\s*true/.test(toml);
  assert.equal(hasTestsBlockRule, true, 'Expected forced /tests/* -> 404 rule in netlify.toml');

  function resolveNetlifyRoute(urlPath) {
    if (urlPath.startsWith('/tests/')) {
      return { status: 404, headers: configuredHeaders, filePath: null };
    }
    const relPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const filePath = path.resolve(publishRoot, relPath);
    const inPublish = filePath.startsWith(publishRoot + path.sep);
    if (!inPublish || !fs.existsSync(filePath) || fs.statSync(filePath).size === 0) {
      return { status: 404, headers: configuredHeaders, filePath: null };
    }
    return { status: 200, headers: configuredHeaders, filePath };
  }

  for (const route of ['/', '/gallery.css', '/gallery.js', ...SOLUTIONS.map((s) => `/${s.path}`)]) {
    const result = resolveNetlifyRoute(route);
    assert.equal(result.status, 200, `Expected 200 for ${route}`);
    assert.ok(result.filePath, `Expected resolved file for ${route}`);
    assert.equal(result.headers['X-Frame-Options'], 'SAMEORIGIN');
    assert.equal(result.headers['X-Content-Type-Options'], 'nosniff');
    assert.equal(result.headers['Referrer-Policy'], 'no-referrer');
    assert.equal(result.headers['Content-Security-Policy'], configuredHeaders['Content-Security-Policy']);
  }

  const blockedTestRoute = resolveNetlifyRoute('/tests/gallery.test.cjs');
  assert.equal(blockedTestRoute.status, 404);
  assert.equal(blockedTestRoute.filePath, null);

  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const galleryJs = fs.readFileSync(path.join(ROOT_DIR, 'gallery.js'), 'utf8');
  const stripComments = (text) =>
    text.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|\/\/.*$/gm, '');
  for (const source of [stripComments(indexHtml), stripComments(galleryJs)]) {
    assert.doesNotMatch(source, /\blocalhost\b/i);
    assert.doesNotMatch(source, /127\.0\.0\.1/);
    assert.doesNotMatch(source, /file:\/\//i);
  }
});
