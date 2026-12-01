// B5 design checks (lib/design-checks.mjs). The Node side runs always; the page side needs
// Chrome or Edge and is a visible skip without one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { serveRoutes, BROWSER_SKIP, browserPath } from './helpers.mjs';
const skip = BROWSER_SKIP;
import { withBrowser, launchArgs, LAUNCH_ARGS } from '../lib/browser-session.mjs';
import { collectDesign, designFindings, expectedRadius } from '../lib/design-checks.mjs';

const fails = (f, id) => f.filter((x) => x.id === id && x.status === 'fail');
const status = (f, id) => f.filter((x) => x.id === id).map((x) => x.status);

test('launch: --no-sandbox only as root on Linux', () => {
  assert.ok(launchArgs({ platform: 'linux', uid: 0 }).includes('--no-sandbox'));
  assert.deepEqual(launchArgs({ platform: 'linux', uid: 1000 }), LAUNCH_ARGS);
  assert.deepEqual(launchArgs({ platform: 'win32', uid: undefined }), LAUNCH_ARGS);
  assert.deepEqual(launchArgs({ platform: 'darwin', uid: 0 }), LAUNCH_ARGS);
});

test('expected radius: concentric up to half, not under half the outer up to twice, free beyond', () => {
  assert.equal(expectedRadius(16, 8), 8);
  assert.equal(expectedRadius(12, 4), 8);
  assert.equal(expectedRadius(12, 11), 6);
  assert.equal(expectedRadius(8, 7.9), 4);
  assert.equal(expectedRadius(4, 3.9), 2);
  assert.equal(expectedRadius(12, 24), null);
});

test('B5 on measured data: each rule fails and passes', () => {
  const sizes = { 14: 400, 16: 900, 32: 40 };
  const ok = designFindings({ radius: [{ selector: 'b', parent: 'c', inner: 8, outer: 16, distance: 8, height: 40 }], filled: [{ selector: 'b', top: 300, text: 'Guardar' }], shadows: [], dialogs: [], sizes, viewportHeight: 900 });
  for (const id of ['RADIUS-01', 'ACTION-01', 'DEPTH-02', 'NAV-02', 'LAYOUT-12', 'TYPE-01']) assert.deepEqual(status(ok, id), ['pass'], id);
  const bad = designFindings({
    radius: [{ selector: 'b', parent: 'c', inner: 16, outer: 12, distance: 8, height: 40 }],
    filled: [{ selector: 'x', top: 10, text: 'A' }, { selector: 'y', top: 20, text: 'B' }],
    shadows: [{ selector: '.card', kind: 'card', shadow: 'rgba(0,0,0,.1) 0 4px 12px' }],
    dialogs: ['#a', '#b'], sizes: { 16: 500, 17: 300 }, viewportHeight: 900,
  });
  assert.deepEqual(fails(bad, 'RADIUS-01')[0].measure.expectedPx, 6);
  assert.equal(fails(bad, 'ACTION-01')[0].measure.count, 2);
  assert.equal(fails(bad, 'DEPTH-02').length, 1);
  assert.equal(fails(bad, 'NAV-02')[0].measure.count, 2);
  assert.deepEqual(status(bad, 'LAYOUT-12'), ['unverified']);
  assert.equal(fails(bad, 'TYPE-01').length, 1);
  const below = designFindings({ filled: [{ selector: 'b', top: 1400, text: 'Pagar' }], viewportHeight: 900, sizes: {} });
  assert.equal(fails(below, 'LAYOUT-12')[0].measure.topPx, 1400);
  assert.deepEqual(status(below, 'TYPE-01'), ['unverified']);
});

const HTML = { 'content-type': 'text/html; charset=utf-8' };
const page = (body, style = '') => `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>p</title><style>body{margin:0;padding:24px;background:#fff;color:#111;font:16px/1.4 sans-serif}${style}</style></head><body>${body}</body></html>`;

async function design(html, { width = 1366, height = 768 } = {}) {
  const site = await serveRoutes({ '/': { headers: HTML, body: html } });
  try {
    return await withBrowser({ executable: browserPath() }, async (browser) => {
      const p = await browser.newPage();
      await p.setViewport({ width, height });
      await p.setMedia({ theme: 'light', reducedMotion: false });
      await p.navigate(`${site.base}/`);
      await p.waitReady();
      return designFindings(await p.evaluate(collectDesign), { width });
    });
  } finally {
    await site.close();
  }
}

test('B5 in the browser: a generic page fails every design rule', { skip }, async () => {
  const f = await design(page(`
    <div class="card" id="card"><button class="primary" id="inner">Guardar</button><p>${'texto '.repeat(40)}</p></div>
    <button class="primary" id="second">Exportar</button>
    <div role="dialog" id="d1">uno</div><div role="dialog" id="d2">dos</div>`,
  '.card{border-radius:12px;padding:8px;background:#f4f4f5;box-shadow:0 4px 12px rgba(0,0,0,.15);min-height:120px}.primary{background:#6366f1;color:#fff;border:0;border-radius:12px;padding:8px 16px}'));
  assert.equal(fails(f, 'RADIUS-01')[0]?.selector, '#inner');
  assert.equal(fails(f, 'ACTION-01')[0]?.measure.count, 2);
  assert.ok(fails(f, 'DEPTH-02').some((x) => x.selector === '#card'));
  assert.equal(fails(f, 'NAV-02')[0]?.measure.count, 2);
  assert.equal(fails(f, 'TYPE-01').length, 1);
});

test('B5 in the browser: a considered page passes', { skip }, async () => {
  const f = await design(page(`
    <h1>Facturas</h1><h2>Pendientes</h2><p>${'detalle '.repeat(40)}</p><small>${'nota '.repeat(10)}</small>
    <div class="card"><button class="primary" id="go">Crear factura</button></div>
    <button class="ghost">Exportar</button>`,
  'h1{font-size:32px}h2{font-size:20px}small{font-size:13px}.card{border-radius:12px;padding:8px;background:#f4f4f5}.primary{background:#0b63ce;color:#fff;border:0;border-radius:4px;padding:8px 16px}.ghost{background:transparent;border:1px solid #888;border-radius:8px}'));
  for (const id of ['RADIUS-01', 'ACTION-01', 'DEPTH-02', 'NAV-02', 'LAYOUT-12', 'TYPE-01']) assert.deepEqual(status(f, id), ['pass'], id);
});

test('B5 in the browser: the only primary below the first viewport fails LAYOUT-12', { skip }, async () => {
  const f = await design(page(`<div style="height:1500px">${'x '.repeat(60)}</div><button class="primary">Pagar</button>`, '.primary{background:#0b63ce;color:#fff;border:0}'), { width: 390, height: 844 });
  assert.equal(fails(f, 'LAYOUT-12').length, 1);
});
