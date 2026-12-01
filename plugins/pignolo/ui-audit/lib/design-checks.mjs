// Design checks over the rendered page (B5), for the rules `ui` writes as always on:
// concentric corners, one primary action, shadows only on what floats, no dialog over a dialog,
// the main action visible without scrolling, a type scale with real steps.
//
// collectDesign() runs inside the browser (it only reads the DOM and computed styles) and returns
// raw data; designFindings(data, { width, height }) is pure and turns it into raw findings of the
// ui-check shape [{ id, status, key, selector?, severity?, measure?, reason? }].
//
// RADIUS-01  nested rounded element whose radius is not about outer - distance (2 px floor)
// ACTION-01  more than one filled, saturated button visible on the page (one primary per view)
// DEPTH-02   drop shadow on a button, input or in-flow card (shadows mean "floats above")
// NAV-02     more than one open dialog at once
// LAYOUT-12  the only primary action starts below the first viewport
// TYPE-01    visible text uses fewer than 3 sizes, or the largest is under 1.5 x the body size

// ---- page side (serialized with toString; self-contained) -------------------------------------

export function collectDesign() {
  const sel = (el) => {
    if (el.id && document.querySelectorAll('#' + CSS.escape(el.id)).length === 1) return '#' + CSS.escape(el.id);
    const parts = [];
    for (let e = el; e && e.nodeType === 1 && e !== document.documentElement; e = e.parentElement) {
      if (e.id && document.querySelectorAll('#' + CSS.escape(e.id)).length === 1) { parts.unshift('#' + CSS.escape(e.id)); break; }
      const tag = e.tagName.toLowerCase();
      const same = e.parentElement ? [...e.parentElement.children].filter((c) => c.tagName === e.tagName) : [e];
      parts.unshift(same.length > 1 ? tag + ':nth-of-type(' + (same.indexOf(e) + 1) + ')' : tag);
    }
    return parts.join(' > ');
  };
  const visible = (el) => {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility !== 'visible' || Number(s.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const px = (v) => parseFloat(v) || 0;
  const radiusOf = (s) => Math.min(px(s.borderTopLeftRadius), px(s.borderTopRightRadius), px(s.borderBottomLeftRadius), px(s.borderBottomRightRadius)) || px(s.borderTopLeftRadius);
  const painted = (s) => !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor) || px(s.borderTopWidth) > 0 || s.boxShadow !== 'none';
  const all = [...document.body.querySelectorAll('*')].filter(visible);

  // RADIUS-01: element with radius, nearest painted ancestor with radius, the distance between edges.
  const radius = [];
  for (const el of all) {
    const s = getComputedStyle(el);
    const r = radiusOf(s);
    if (!r || r > 999 || !painted(s)) continue;
    let p = el.parentElement;
    while (p && p !== document.body) { const ps = getComputedStyle(p); if (radiusOf(ps) && painted(ps)) break; p = p.parentElement; }
    if (!p || p === document.body) continue;
    const ps = getComputedStyle(p);
    const R = radiusOf(ps);
    if (R > 999) continue;
    const a = el.getBoundingClientRect(), b = p.getBoundingClientRect();
    const dx = Math.min(a.left - b.left, b.right - a.right), dy = Math.min(a.top - b.top, b.bottom - a.bottom);
    if (dx < 0 || dy < 0) continue;
    radius.push({ selector: sel(el), parent: sel(p), inner: r, outer: R, distance: Math.round(Math.max(dx, dy) * 10) / 10, height: a.height });
  }

  // ACTION-01 / LAYOUT-12: filled buttons (opaque, saturated background), outside dialogs and menus.
  const sat = (c) => { const m = /rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/.exec(c); if (!m) return { a: 0, s: 0 }; const [r, g, bl] = [m[1], m[2], m[3]].map((x) => x / 255); const max = Math.max(r, g, bl), min = Math.min(r, g, bl); return { a: m[4] === undefined ? 1 : Number(m[4]), s: max === 0 ? 0 : (max - min) / max }; };
  const buttons = all.filter((el) => el.matches('button, [role="button"], a[href], input[type="submit"], input[type="button"]') && !el.closest('[role="dialog"], dialog, [role="menu"], [role="listbox"], [role="tooltip"]') && !el.matches(':disabled, [aria-disabled="true"]'));
  const filled = [];
  for (const el of buttons) {
    const c = sat(getComputedStyle(el).backgroundColor);
    if (c.a >= 0.9 && c.s >= 0.35) { const r = el.getBoundingClientRect(); filled.push({ selector: sel(el), top: Math.round(r.top + scrollY), text: (el.innerText || el.value || '').trim().slice(0, 40) }); }
  }

  // DEPTH-02: outer drop shadow with blur on controls or in-flow boxes.
  const shadows = [];
  for (const el of all) {
    const s = getComputedStyle(el);
    if (s.boxShadow === 'none' || el.matches(':focus, :focus-visible')) continue;
    const outer = s.boxShadow.split(/,(?![^(]*\))/).filter((x) => !/inset/.test(x));
    const blurred = outer.some((x) => { const n = x.replace(/rgba?\([^)]*\)|#[0-9a-f]+|oklch\([^)]*\)|lab\([^)]*\)/gi, '').trim().split(/\s+/).map(px); return (n[2] || 0) > 0; });
    if (!blurred) continue;
    if (s.position === 'fixed' || s.position === 'absolute' || s.position === 'sticky') continue;
    if (el.closest('[role="dialog"], dialog, [role="menu"], [role="listbox"], [role="tooltip"], [popover]')) continue;
    const control = el.matches('button, input, select, textarea, [role="button"]');
    const box = radiusOf(s) > 0 && painted(s) && el.getBoundingClientRect().height > 48;
    if (control || box) shadows.push({ selector: sel(el), kind: control ? 'control' : 'card', shadow: s.boxShadow.slice(0, 80) });
  }

  // NAV-02: open dialogs at the same time.
  const dialogs = all.filter((el) => el.matches('dialog[open], [role="dialog"], [role="alertdialog"], [aria-modal="true"]')).map(sel);

  // TYPE-01: font sizes of visible text, weighted by characters.
  const sizes = {};
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.nodeValue.trim();
    if (!t || !n.parentElement || !visible(n.parentElement) || /SCRIPT|STYLE|NOSCRIPT/.test(n.parentElement.tagName)) continue;
    const s = getComputedStyle(n.parentElement);
    const k = Math.round(px(s.fontSize));
    sizes[k] = (sizes[k] || 0) + t.length;
  }

  return { radius, filled, shadows, dialogs, sizes, viewportHeight: innerHeight };
}

// ---- Node side --------------------------------------------------------------------------------

// Expected inner radius (ui references/concentric-radius.md): outer - distance with a 2 px floor;
// from half to twice the outer radius it does not go under half the outer; beyond, any radius.
export function expectedRadius(outer, distance) {
  if (distance >= 2 * outer) return null;
  const concentric = Math.max(2, outer - distance);
  return distance <= outer / 2 ? concentric : Math.max(concentric, outer / 2);
}

export function designFindings(data, { width } = {}) {
  const out = [];
  const pass = (id, checked) => { if (!out.some((f) => f.id === id)) out.push({ id, status: 'pass', key: 'checked', measure: { checked } }); };

  for (const r of data.radius ?? []) {
    if (r.inner >= r.height / 2 - 0.5 && r.outer >= 999) continue; // pill in pill
    const want = expectedRadius(r.outer, r.distance);
    if (want === null) continue;
    const tooBig = r.distance > 0 && r.inner > r.outer;
    if (tooBig || Math.abs(r.inner - want) > 2) {
      out.push({ id: 'RADIUS-01', status: 'fail', key: r.selector, selector: r.selector, measure: { innerPx: r.inner, outerPx: r.outer, distancePx: r.distance, expectedPx: Math.round(want * 10) / 10, parent: r.parent } });
    }
  }
  pass('RADIUS-01', (data.radius ?? []).length);

  const filled = data.filled ?? [];
  if (filled.length > 1) out.push({ id: 'ACTION-01', status: 'fail', key: 'filled-buttons', measure: { count: filled.length, buttons: filled.slice(0, 6).map((b) => b.text || b.selector) } });
  pass('ACTION-01', filled.length);

  for (const s of data.shadows ?? []) out.push({ id: 'DEPTH-02', status: 'fail', key: s.selector, selector: s.selector, measure: { kind: s.kind, boxShadow: s.shadow } });
  pass('DEPTH-02', (data.shadows ?? []).length);

  const dialogs = data.dialogs ?? [];
  if (dialogs.length > 1) out.push({ id: 'NAV-02', status: 'fail', key: 'open-dialogs', measure: { count: dialogs.length, dialogs } });
  pass('NAV-02', dialogs.length);

  if (filled.length === 1 && filled[0].top > data.viewportHeight) {
    out.push({ id: 'LAYOUT-12', status: 'fail', key: filled[0].selector, selector: filled[0].selector, measure: { topPx: filled[0].top, viewportHeightPx: data.viewportHeight, width } });
  } else if (filled.length === 1) pass('LAYOUT-12', 1);
  else out.push({ id: 'LAYOUT-12', status: 'unverified', key: 'no-single-primary', reason: filled.length ? 'more than one filled button: the main action is not identifiable' : 'no filled button: no main action to place' });

  const entries = Object.entries(data.sizes ?? {}).map(([k, n]) => [Number(k), n]).filter(([k]) => k > 0);
  const total = entries.reduce((a, [, n]) => a + n, 0);
  if (total < 80) out.push({ id: 'TYPE-01', status: 'unverified', key: 'little-text', reason: `only ${total} characters of visible text` });
  else {
    const body = entries.reduce((a, b) => (b[1] > a[1] ? b : a))[0];
    const largest = Math.max(...entries.map(([k]) => k));
    const steps = entries.filter(([, n]) => n >= 3).length;
    if (steps < 3 || largest < body * 1.5) out.push({ id: 'TYPE-01', status: 'fail', key: 'type-scale', measure: { sizesPx: entries.map(([k]) => k).sort((a, b) => a - b), bodyPx: body, largestPx: largest } });
    else pass('TYPE-01', entries.length);
  }
  return out;
}
