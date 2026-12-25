// DIAGRAM layer: clean authored shapes in the probe-2d vocabulary (flat token fills, darker stroke of the same hue,
// helix squiggles drawn inside rounded transmembrane bodies, crisp cofactor marks, lipid heads with two wavy tails).
// Every position and size below comes from measured.json (nm, side view, +y lumen). Nothing is typed in by hand except
// the vocabulary: how a helix, a quinone or an iron-sulfur cluster is drawn.
// Pure: returns SVG markup strings; runs in the browser and in Node.
import { fillOf, darken, lighten, mix, TOKEN } from './palette.mjs';

export const U = 20; // drawing units per nm
export const HALF = 1.55; // nm, half of the membrane slab the measurement used
const f = (n) => Math.round(n * 100) / 100;
const X = (nm) => f(nm * U);
const Y = (nm) => f(-nm * U);
const INK = TOKEN.ink;
const SW = 1.6;
const HELIX_PITCH_NM = 0.54; // one turn of an alpha helix is 0.54 nm; the squiggle uses it as its wavelength
const HELIX_AMP_NM = 0.2;

// Every shape this file draws is also recorded as data (DRAWN), so other views (the 3D viewer, the lesson stage) are built
// from exactly the approved drawing, never re-authored. CHAIN is the chain the shape being drawn belongs to (null: none).
let DRAWN = null; let CHAIN = null;
const record = (o) => { if (DRAWN) DRAWN.push({ chain: CHAIN, ...o }); };
const withChain = (ch, fn) => { const was = CHAIN; CHAIN = ch; try { return fn(); } finally { CHAIN = was; } };

const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => ` ${k}="${v}"`).join('');
const el = (tag, o, inner = '') => (inner ? `<${tag}${attrs(o)}>${inner}</${tag}>` : `<${tag}${attrs(o)}/>`);

/** Rounded rectangle from nm corners (x0,y0 low-left in nm, y up). */
function box(x0, y0, x1, y1, fill, { r = 0.55, stroke = darken(fill, 0.5), sw = SW, extra = {} } = {}) {
  record({ k: 'rect', x0, y0, x1, y1, r, fill, stroke, sw });
  const w = (x1 - x0) * U; const h = (y1 - y0) * U;
  return el('rect', { x: X(x0), y: Y(y1), width: f(w), height: f(h), rx: f(Math.min(r * U, w / 2, h / 2)), fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round', ...extra });
}

/** A helix squiggle between two nm points: a sine of one turn (0.54 nm) per wave. */
function helix(a, b, color, sw = 2) {
  record({ k: 'squiggle', a, b, color, sw });
  const [x0, y0] = [a[0] * U, -a[1] * U]; const [x1, y1] = [b[0] * U, -b[1] * U];
  const len = Math.hypot(x1 - x0, y1 - y0); if (len < 1) return '';
  const nx = -(y1 - y0) / len; const ny = (x1 - x0) / len;
  const waves = Math.max(2, Math.round(len / (HELIX_PITCH_NM * U)));
  const steps = waves * 8; const amp = HELIX_AMP_NM * U;
  let d = '';
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; const s = Math.sin(t * waves * 2 * Math.PI) * amp * Math.min(1, t * 6, (1 - t) * 6);
    d += `${i ? 'L' : 'M'}${f(x0 + (x1 - x0) * t + nx * s)} ${f(y0 + (y1 - y0) * t + ny * s)}`;
  }
  return el('path', { d, fill: 'none', stroke: color, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
}

const polyArc = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0])} ${Y(p[1])}`).join('');
const diamond = (x, y, hx, hy, fill, stroke) => el('path', { d: `M${X(x)} ${Y(y) - hy} L${X(x) + hx} ${Y(y)} L${X(x)} ${Y(y) + hy} L${X(x) - hx} ${Y(y)} Z`, fill, stroke, 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
const hexagon = (x, y, r, fill, stroke) => {
  let d = ''; for (let i = 0; i < 6; i += 1) { const a = (Math.PI / 3) * i; d += `${i ? 'L' : 'M'}${f(X(x) + r * Math.cos(a))} ${f(Y(y) + r * Math.sin(a))}`; }
  return el('path', { d: `${d}Z`, fill, stroke, 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
};
const dot = (x, y, r, fill, stroke, sw = 1) => el('circle', { cx: X(x), cy: Y(y), r, fill, stroke, 'stroke-width': stroke ? sw : undefined });
/** Heme: a small square ring with the iron at its centre. */
const heme = (x, y, s, ring) => el('rect', { x: f(X(x) - s), y: f(Y(y) - s), width: s * 2, height: s * 2, rx: 2.5, fill: TOKEN.lit, stroke: ring, 'stroke-width': 1.8 }) + dot(x, y, 2.2, ring);
/** Fe-S cube: two offset squares joined at the corners. */
function cube(x, y, s, ink) {
  const cx = X(x); const cy = Y(y); const o = s * 0.45;
  const sq = (ox, oy, fill) => el('rect', { x: f(cx - s / 2 + ox), y: f(cy - s / 2 + oy), width: s, height: s, fill, stroke: ink, 'stroke-width': 1.2 });
  const joins = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => el('line', { x1: f(cx + a * s / 2 - o / 2), y1: f(cy + b * s / 2 + o / 2), x2: f(cx + a * s / 2 + o / 2), y2: f(cy + b * s / 2 - o / 2), stroke: ink, 'stroke-width': 1.1 })).join('');
  return sq(-o / 2, o / 2, '#e9d9a8') + joins + sq(o / 2, -o / 2, '#f3e8c4');
}
const text = (x, y, t, { size = 13, fill = TOKEN.ink3, anchor = 'middle', weight = 600, track, halo = false } = {}) => el('text', { x: f(x), y: f(y), 'text-anchor': anchor, 'font-size': size, 'font-weight': weight, fill, 'letter-spacing': track, ...(halo ? { stroke: TOKEN.paper, 'stroke-width': 4, 'stroke-linejoin': 'round', 'paint-order': 'stroke' } : {}) }, t.replace(/&/g, '&amp;').replace(/</g, '&lt;'));
const leader = (x0, y0, x1, y1) => el('path', { d: `M${f(x0)} ${f(y0)} L${f(x1)} ${f(y1)}`, stroke: TOKEN.ink3, 'stroke-width': 0.9, fill: 'none', 'stroke-dasharray': '2 2.5' });

/** Membrane strip: hydrophobic core, two lipid tails per head, heads outside; gaps where proteins sit. */
export function membrane(x0, x1, gaps) {
  const ky = (HALF * U) / 20; const kx = 1.2; const pitch = 15 * kx; const half = HALF * U;
  const out = [el('rect', { x: f(x0 * U), y: -half, width: f((x1 - x0) * U), height: half * 2, fill: '#f0dcae', opacity: 0.55 })];
  const start = Math.ceil((x0 * U) / pitch);
  for (let i = start; i * pitch < x1 * U; i += 1) {
    const x = i * pitch;
    if (gaps.some(([a, b]) => x > a * U - 6 && x < b * U + 6)) continue;
    for (const s of [-1, 1]) {
      for (const sx of [-1, 1]) out.push(el('path', { d: `M${f(x + sx * 2.5 * kx)} ${f(s * half)} q${f(sx * 2 * kx)} ${f(-s * 6 * ky)} 0 ${f(-s * 10 * ky)} t0 ${f(-s * 8 * ky)}`, stroke: TOKEN.tail, 'stroke-width': 1.6, 'stroke-linecap': 'round', fill: 'none' }));
      out.push(dot(0, 0, 0, 'none') && el('circle', { cx: f(x), cy: f(s * (half + 6 * ky)), r: f(6.2 * kx), fill: TOKEN.lipid, stroke: '#8f6c1c', 'stroke-width': 1 }));
    }
  }
  return out.join('');
}

// ---- generic subunit builder: lobes above and below the membrane, a transmembrane body with its helices ----------
const MIN_LOBE_ATOMS = 150;
const CORE = 1.3; // a lobe is drawn 1.3 times as wide and as tall as the 25th to 75th percentile extent of its atoms about their median centre: a clean core
const HELIX_SPACING_NM = 0.62; // schematic: helices are drawn parallel and evenly spaced at this pitch (the measured x positions are not used)
const HIDDEN_FRACTION = 0.5; // a subunit more than half covered by nearer ones in this view is drawn as a dashed outline only
const shrunk = (x0, x1, y0, y1, k = CORE) => { const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2; return [cx - (cx - x0) * k, cx + (x1 - cx) * k, cy - (cy - y0) * k, cy + (y1 - cy) * k]; };
const isSmall = (g) => g === 'small' || g === 'cyt b559' || (/\?$/.test(g) && g !== 'PsaE?');

function chainShapes(id, group, chain, rec, helices) {
  const fill = fillOf(id, group); const small = isSmall(group); const rects = [];
  if (!small) {
    for (const side of ['lumen', 'stroma']) {
      const r = rec[side]; if (!r || r.n < MIN_LOBE_ATOMS) continue;
      const lo = HALF - 0.4; const [x0, x1, y0, y1] = shrunk(r.x25_75[0], r.x25_75[1], r.y25_75[0], r.y25_75[1]);
      const yy0 = side === 'lumen' ? Math.max(y0, lo) : y0; const yy1 = side === 'lumen' ? y1 : Math.min(y1, -lo);
      if (x1 - x0 < 0.5 || yy1 - yy0 < 0.4) continue;
      rects.push({ x0, x1, y0: yy0, y1: yy1, side, r: 0.6 });
    }
  }
  let nHelix = 0; let hx = null;
  if (helices.length) {
    const xs = helices.flatMap((h) => [h.hi[0], h.lo[0]]); const ys = helices.flatMap((h) => [h.hi[1], h.lo[1]]);
    const pad = small ? 0.3 : 0.4; nHelix = helices.length;
    const mid = (Math.min(...xs) + Math.max(...xs)) / 2; const w = Math.max(Math.max(...xs) - Math.min(...xs) + 2 * pad, nHelix * HELIX_SPACING_NM + 0.4);
    const y0 = Math.min(-HALF, Math.min(...ys) - 0.15); const y1 = Math.max(HALF, Math.max(...ys) + 0.15);
    rects.push({ x0: mid - w / 2, x1: mid + w / 2, y0, y1, side: 'mem', r: 0.4, body: true });
    hx = rects[rects.length - 1];
  } else if (!rects.length) {
    const [x0, x1, y0, y1] = shrunk(rec.x10_90[0], rec.x10_90[1], rec.y10_90[0], rec.y10_90[1], 1);
    rects.push({ x0, x1, y0, y1, side: 'whole', r: 0.8 });
  }
  return { rz: rec.z, group, chain, fill, small, rects, hx, nHelix, hidden: false };
}

function evenHelices(s) {
  const { hx, nHelix, fill, small } = s; if (!hx) return '';
  const inner = hx.x1 - hx.x0; const out = [];
  for (let i = 0; i < nHelix; i += 1) { const x = hx.x0 + (inner * (i + 0.5)) / nHelix; out.push(helix([x, hx.y0 + 0.3], [x, hx.y1 - 0.3], lighten(fill, 0.55), small ? 1.4 : 1.8)); }
  return out.join('');
}
const solid = (s) => withChain(s.chain, () => s.rects.map((r) => box(r.x0, r.y0, r.x1, r.y1, s.fill, { r: r.r })).join('') + evenHelices(s));
const ghost = (s) => s.rects.map((r) => { record({ k: 'rect', chain: s.chain, x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1, r: r.r, fill: s.fill, stroke: darken(s.fill, 0.5), sw: SW, hidden: true }); const w = (r.x1 - r.x0) * U; const h = (r.y1 - r.y0) * U; return el('rect', { x: X(r.x0), y: Y(r.y1), width: f(w), height: f(h), rx: f(Math.min(r.r * U, w / 2, h / 2)), fill: 'none', stroke: darken(s.fill, 0.45), 'stroke-width': 1.4, 'stroke-dasharray': '5 3.5' }); }).join('');

/** Marks every subunit that nearer subunits cover by more than half; those are drawn as dashed outlines. */
function markHidden(shapes) {
  const inside = (r, x, y) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1;
  for (const s of shapes) {
    const xs = s.rects.flatMap((r) => [r.x0, r.x1]); const ys = s.rects.flatMap((r) => [r.y0, r.y1]);
    let total = 0; let covered = 0;
    for (let x = Math.min(...xs); x <= Math.max(...xs); x += 0.15) for (let y = Math.min(...ys); y <= Math.max(...ys); y += 0.15) {
      if (!s.rects.some((r) => inside(r, x, y))) continue;
      total += 1;
      if (shapes.some((t) => t !== s && t.rz > s.rz && !t.small && t.rects.some((r) => inside(r, x, y)))) covered += 1;
    }
    s.hiddenFraction = total ? covered / total : 0;
    s.hidden = s.hiddenFraction > HIDDEN_FRACTION;
  }
  return shapes;
}

function allChains(id, measured) {
  const c = measured.complexes[id]; const out = [];
  for (const [g, rec] of Object.entries(c.groups)) for (const ch of rec.chains) out.push(chainShapes(id, g, ch, rec.perChain[ch], rec.tm[ch]));
  return markHidden(out);
}
/** Draw order: visible small subunits, then the visible rest from back to front, then dashed outlines of the hidden ones. */
function paint(shapes) {
  const vis = shapes.filter((s) => !s.hidden); const hid = shapes.filter((s) => s.hidden && !s.small);
  return [...vis.filter((s) => s.small), ...vis.filter((s) => !s.small).sort((a, b) => a.rz - b.rz)].map(solid).join('') + hid.map(ghost).join('');
}
const omittedSmall = (shapes) => shapes.filter((s) => s.small && s.hidden).length;

// labels: left or right of the complex, at the height of the part, spread so that none overlap
const MIN_LABEL_GAP_NM = 0.95;
function sideLabels(items, ext) {
  const cx = (ext.x[0] + ext.x[1]) / 2; const out = [];
  for (const dir of [-1, 1]) {
    const mine = items.map((it) => ({ ...it, dir: (it.rect.x0 + it.rect.x1) / 2 < cx ? -1 : 1 })).filter((it) => it.dir === dir).map((it) => ({ ...it, y: (it.rect.y0 + it.rect.y1) / 2 })).sort((a, b) => b.y - a.y);
    let last = 1e9;
    for (const it of mine) { it.ly = Math.min(it.y, last - MIN_LABEL_GAP_NM); last = it.ly; }
    const edge = dir < 0 ? ext.x[0] - 0.3 : ext.x[1] + 0.3;
    for (const it of mine) {
      const ax = dir < 0 ? it.rect.x0 : it.rect.x1;
      record({ k: 'label', chain: it.chain ?? null, t: it.t, ax, ay: it.y, nx: edge, ny: it.ly, anchor: dir < 0 ? 'end' : 'start', fill: darken(it.fill ?? TOKEN.ink3, 0.35) });
      out.push(leader(X(ax), Y(it.y), X(edge) - dir * 3, Y(it.ly) - 4));
      out.push(text(X(edge), Y(it.ly), it.t, { size: 13, fill: darken(it.fill ?? TOKEN.ink3, 0.35), weight: 700, anchor: dir < 0 ? 'end' : 'start', halo: true }));
    }
  }
  return out.join('');
}
const rectOf = (shapes, chain, side) => { const s = shapes.find((q) => q.chain === chain); return { chain, rect: s.rects.find((r) => r.side === side) ?? s.rects.find((r) => r.side === 'mem' || r.side === 'whole') ?? s.rects[0], fill: s.fill }; };
const lab = (shapes, chain, side, t) => ({ t, ...rectOf(shapes, chain, side) });
/** Second style: the name of a cofactor, small, beside its mark, with a paper halo so it reads on any fill. */
const tag = (t, x, y, anchor = 'start') => el('text', { x: f(X(x) + (anchor === 'start' ? 9 : -9)), y: f(Y(y) + 3.5), 'text-anchor': anchor, 'font-size': 10.5, 'font-weight': 600, fill: TOKEN.ink2, stroke: TOKEN.lit, 'stroke-width': 3, 'stroke-linejoin': 'round', 'paint-order': 'stroke' }, t);

/** At most 4 chlorophyll rings per drawn body, spread over the measured positions; the true count is returned beside the sample. */
function pigmentSample(list, shapes, skip = [], n = 4) {
  const drawn = []; const counts = {};
  for (const s of shapes) {
    if (s.hidden || s.small) continue;
    const mine = list.filter((m) => m.chain === s.chain && !skip.some((k) => k.chain === m.chain && k.seq === m.seq)).sort((a, b) => a.p[0] - b.p[0]);
    if (!mine.length) continue;
    const pick = mine.length <= n ? mine : Array.from({ length: n }, (_, i) => mine[Math.round((i * (mine.length - 1)) / (n - 1))]);
    drawn.push(...pick); counts[s.chain] = { group: s.group, drawn: pick.length, inFile: mine.length };
  }
  return { drawn, counts };
}
const chlRing = (m) => el('circle', { cx: X(m.p[0]), cy: Y(m.p[1]), r: 3.4, fill: 'none', stroke: '#e9f0c4', 'stroke-width': 2.2 }) + el('circle', { cx: X(m.p[0]), cy: Y(m.p[1]), r: 3.4, fill: 'none', stroke: '#2f3a14', 'stroke-width': 0.8 });

const luminance = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return 0.299 * r + 0.587 * g + 0.114 * b; };
export const labelInk = (fill) => (luminance(fill) > 150 ? TOKEN.ink : TOKEN.lit);

// ---- cofactor marks --------------------------------------------------------------------------------------------
const CHL_STROKE = '#2f3a14';
const quinone = (p) => hexagon(p[0], p[1], 6, '#cfd6ea', darken(TOKEN.indigo, 0.2));

function footnote(shapes, chl) {
  const n = omittedSmall(shapes); const parts = [];
  if (n) parts.push(`${n} small subunits behind, not drawn`);
  const hid = [...new Set(shapes.filter((s) => s.hidden && !s.small).map((s) => s.group))].join(', ');
  if (hid) parts.push(`dashed: behind another (${hid})`);
  if (Object.keys(chl.counts).length) parts.push('chlorophyll rings: a sample');
  return parts;
}
const result = (shapes, chl, marks, items, gaps) => ({ body: paint(shapes), marks: marks.join(''), labelItems: items, shapes, chl, footnote: footnote(shapes, chl), membraneGaps: gaps ?? shapes.filter((s) => !s.hidden && s.hx).map((s) => [s.hx.x0, s.hx.x1]) });

function psii(m) {
  const c = m.complexes.psii; const k = c.cofactors; const shapes = allChains('psii', m);
  const chl = pigmentSample(k.CLA, shapes, k.P680.members);
  const marks = [chl.drawn.map(chlRing).join('')];
  for (const p of k.PHO) marks.push(el('circle', { cx: X(p.p[0]), cy: Y(p.p[1]), r: 4.2, fill: 'none', stroke: CHL_STROKE, 'stroke-width': 1.6 }));
  for (const h of k.HEM) marks.push(heme(h.p[0], h.p[1], 4, TOKEN.madder));
  for (const q of k.PL9) marks.push(quinone(q.p));
  for (const p of k.FE2) marks.push(dot(p.p[0], p.p[1], 2.6, '#c9c0b4', INK, 1.2));
  marks.push(diamond(k.P680.p[0], k.P680.p[1], 8, 10, TOKEN.ochre, '#8f6c1c'));
  // Mn4CaO5, atoms spread 3x about the cluster centre so the five metals can be told apart; no backing disc
  const cc = k.OEXatoms.filter((a) => a.el === 'MN' || a.el === 'CA'); const cx = cc.reduce((s, a) => s + a.p[0], 0) / cc.length; const cy = cc.reduce((s, a) => s + a.p[1], 0) / cc.length;
  const ox = k.MN[0].p[0]; const oy = k.MN[0].p[1];
  for (const a of cc) marks.push(dot(ox + (a.p[0] - cx) * 3, oy + (a.p[1] - cy) * 3, a.el === 'CA' ? 3.4 : 3, a.el === 'CA' ? TOKEN.lit : '#7a5a14', '#3d2c06', 1.2));
  const qs = k.PL9.map((p) => p.p); const qx = Math.min(...qs.map((p) => p[0]));
  marks.push(tag('P680', k.P680.p[0] + 0.25, k.P680.p[1] + 0.4), tag('OEC', ox + 0.7, oy), tag('QA, QB', qx - 0.35, qs[0][1], 'end'));
  const items = [lab(shapes, 'B', 'lumen', 'CP47'), lab(shapes, 'C', 'lumen', 'CP43'), lab(shapes, 'O', 'whole', 'PsbO'), lab(shapes, 'U', 'whole', 'PsbU'), lab(shapes, 'V', 'whole', 'PsbV'), lab(shapes, 'A', 'stroma', 'D1'), lab(shapes, 'D', 'stroma', 'D2')];
  return result(shapes, chl, marks, items);
}

function cytb6f(m) {
  const c = m.complexes.cytb6f; const k = c.cofactors; const shapes = allChains('cytb6f', m);
  const chl = pigmentSample(k.CLA, shapes);
  const marks = [chl.drawn.map(chlRing).join('')];
  for (const q of k.PL9) marks.push(quinone(q.p));
  for (const h of k.HEM) marks.push(heme(h.p[0], h.p[1], 4, TOKEN.madder));
  for (const h of k.HEC) marks.push(heme(h.p[0], h.p[1], 4, darken(TOKEN.madder, 0.25)));
  for (const s of k.FES) marks.push(cube(s.p[0], s.p[1], 8, '#5a4410'));
  const fe = k.FES.reduce((a, b) => (b.p[0] < a.p[0] ? b : a));
  marks.push(tag('Fe-S', fe.p[0] - 0.05, fe.p[1] + 0.6, 'end'));
  const items = [lab(shapes, 'C', 'lumen', 'cyt f'), lab(shapes, 'K', 'lumen', 'cyt f'), lab(shapes, 'D', 'lumen', 'Rieske'), lab(shapes, 'L', 'lumen', 'Rieske'), lab(shapes, 'A', 'stroma', 'cyt b6'), lab(shapes, 'I', 'stroma', 'cyt b6'), lab(shapes, 'B', 'stroma', 'subunit IV'), lab(shapes, 'J', 'stroma', 'subunit IV')];
  return result(shapes, chl, marks, items);
}

function psi(m) {
  const c = m.complexes.psi; const k = c.cofactors; const shapes = allChains('psi', m); const pair = k.P700;
  const chl = pigmentSample([...k.CLA, ...k.CHL], shapes, pair.members);
  const marks = [chl.drawn.map(chlRing).join('')];
  for (const q of k.PQN) marks.push(quinone(q.p));
  for (const s of k.SF4) marks.push(cube(s.p[0], s.p[1], 8, '#5a4410'));
  marks.push(diamond(pair.p[0], pair.p[1], 8, 10, TOKEN.ochre, '#8f6c1c'));
  const fb = k.SF4.filter((x) => x.chain === 'C').reduce((a, b) => (b.p[1] < a.p[1] ? b : a));
  marks.push(tag('P700', pair.p[0] + 0.25, pair.p[1] + 0.5), tag('Fe-S', fb.p[0] + 0.3, fb.p[1]));
  const items = [lab(shapes, 'A', 'lumen', 'PsaA'), lab(shapes, 'B', 'lumen', 'PsaB'), lab(shapes, '1', 'mem', 'Lhca'), lab(shapes, '3', 'mem', 'Lhca'), lab(shapes, 'C', 'whole', 'PsaC'), lab(shapes, 'D', 'whole', 'PsaD'), lab(shapes, 'E', 'whole', 'chain E')];
  return result(shapes, chl, marks, items);
}

/** A tube along a measured centre line, widths from the spine's own x range; smoothed over three bins. */
function tube(spines, fill, minY, maxY) {
  const rows = spines.filter((s) => s.y >= minY && s.y <= maxY);
  const sm = (key) => rows.map((_, i) => { const w = rows.slice(Math.max(0, i - 1), i + 2); return w.reduce((s, r) => s + r[key], 0) / w.length; });
  const x0 = sm('x0'); const x1 = sm('x1');
  record({ k: 'tube', rows: rows.map((q, i) => ({ y: q.y, x0: x0[i], x1: x1[i] })), fill, stroke: darken(fill, 0.5), sw: SW });
  const left = rows.map((r, i) => [x0[i], r.y]); const right = rows.map((r, i) => [x1[i], r.y]).reverse();
  return el('path', { d: `${polyArc([...left, ...right])}Z`, fill, stroke: darken(fill, 0.5), 'stroke-width': SW, 'stroke-linejoin': 'round' });
}

function atp(m) {
  const c = m.complexes['atp-synthase']; const g = c.groups;
  const parts = [];
  const lobe = (rec, fill, r = 0.9, shrink = 0) => box(rec.x5_95[0] + shrink, rec.y5_95[0] + shrink, rec.x5_95[1] - shrink, rec.y5_95[1] - shrink, fill, { r });
  // back head subunits, then the peripheral arm (b, b'), stalk, ring, stator, front head subunits, crown
  const head = [...g.alpha.chains.map((ch) => ({ ch, g: 'alpha', rec: g.alpha.perChain[ch] })), ...g.beta.chains.map((ch) => ({ ch, g: 'beta', rec: g.beta.perChain[ch] }))].sort((a, b) => a.rec.z - b.rec.z);
  const back = head.filter((h) => h.rec.z < -2); const front = head.filter((h) => h.rec.z >= -2);
  for (const h of back) withChain(h.ch, () => parts.push(lobe(h.rec, fillOf('atp-synthase', h.g), 1.2, 0.1)));
  // arm: both b chains as one band along their measured centre line, top at the membrane
  const bs = ['b', 'p'].map((ch) => g["b/b'"].perChain[ch].spine);
  const merged = bs[0].map((r) => { const o = bs[1].find((q) => q.y === r.y); return o ? { y: r.y, x0: Math.min(r.x0, o.x0), x1: Math.max(r.x1, o.x1) } : null; }).filter(Boolean);
  withChain('b', () => parts.push(tube(merged, fillOf('atp-synthase', "b/b'"), -18, 2.5)));
  // central stalk
  withChain('g', () => parts.push(tube(g.gamma.perChain.g.spine, fillOf('atp-synthase', 'gamma'), -14.3, -2.6)));
  for (const h of front) {
    withChain(h.ch, () => parts.push(lobe(h.rec, fillOf('atp-synthase', h.g), 1.2, 0.1)));
    record({ k: 'letter', chain: h.ch, t: h.g === 'alpha' ? 'α' : 'β', x: (h.rec.x5_95[0] + h.rec.x5_95[1]) / 2, y: (h.rec.y5_95[0] + h.rec.y5_95[1]) / 2, fill: darken(fillOf('atp-synthase', h.g), 0.6) });
    parts.push(text(X((h.rec.x5_95[0] + h.rec.x5_95[1]) / 2), Y((h.rec.y5_95[0] + h.rec.y5_95[1]) / 2) + 6, h.g === 'alpha' ? 'α' : 'β', { size: 18, fill: darken(fillOf('atp-synthase', h.g), 0.6), weight: 700 }));
  }
  withChain('d', () => parts.push(lobe(g.delta.perChain.d, fillOf('atp-synthase', 'delta'), 0.9)));
  withChain('e', () => parts.push(lobe(g.epsilon.perChain.e, fillOf('atp-synthase', 'epsilon'), 0.6)));
  // stator a with its helices
  const a = g.a.perChain.a; const aHel = g.a.tm.a;
  withChain('a', () => parts.push(box(a.x5_95[0] - 0.1, a.y5_95[0], a.x5_95[1] + 0.1, a.y5_95[1], fillOf('atp-synthase', 'a'), { r: 0.7 })));
  CHAIN = 'a';
  { const x0 = a.x5_95[0] + 0.2; const x1 = a.x5_95[1] - 0.2; aHel.forEach((_, i) => { const x = x0 + ((x1 - x0) * (i + 0.5)) / aHel.length; parts.push(helix([x, a.y5_95[0] + 0.3], [x, a.y5_95[1] - 0.3], lighten(fillOf('atp-synthase', 'a'), 0.55), 1.6)); }); }
  // two half-channels: schematic, not resolved in the coordinates; end points sit on the ring-facing edge of a
  const cx = a.x5_95[0] + 0.45;
  record({ k: 'channel', pts: [[cx, a.y5_95[1] - 0.15], [cx, 0.55], [cx - 0.45, 0.55]], color: TOKEN.water, w: 5 / U });
  record({ k: 'channel', pts: [[cx - 0.45, -0.55], [cx + 0.4, -0.55], [cx + 0.4, a.y5_95[0] + 0.15]], color: TOKEN.water, w: 5 / U });
  CHAIN = null;
  parts.push(el('path', { d: `M${X(cx)} ${Y(a.y5_95[1] - 0.15)} L${X(cx)} ${Y(0.55)} L${X(cx - 0.45)} ${Y(0.55)}`, stroke: TOKEN.water, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '1 0' }));
  parts.push(el('path', { d: `M${X(cx - 0.45)} ${Y(-0.55)} L${X(cx + 0.4)} ${Y(-0.55)} L${X(cx + 0.4)} ${Y(a.y5_95[0] + 0.15)}`, stroke: TOKEN.water, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  // c-ring: the chains facing the viewer, each a side-on stripe whose width follows its measured angle round the axis
  const ring = g['c-ring']; const names = ring.chains;
  const stripes = names.map((ch) => { const r = ring.perChain[ch]; const ang = Math.atan2(r.centroid ? r.z : 0, r.centroid[0]); return { ch, r, ang, z: r.z }; }).sort((p, q) => p.z - q.z);
  const radius = Math.max(...stripes.map((s) => Math.hypot(s.r.centroid[0], s.z)));
  // the 3D views get every column of the ring at its measured place (the drawing below shows only the front ones, side-on)
  for (const s of stripes) record({ k: 'column', chain: s.ch, y0: -2.65, y1: 2.75, fill: s.ch === stripes[0].ch ? fillOf('atp-synthase', 'c-ring') : '#6a76a6', stroke: darken(TOKEN.indigo, 0.35), sw: 1.2, width: 1.4 });
  const PREV = DRAWN; DRAWN = null; // the side-on stripes are a projection of those columns: not recorded twice
  for (const s of stripes) {
    if (s.z < 0) continue;
    const w = 0.25 + 1.15 * Math.abs(s.z / radius);
    const cxn = s.r.centroid[0];
    parts.push(box(cxn - w / 2, -2.65, cxn + w / 2, 2.75, s.ch === stripes.find(() => true).ch ? fillOf('atp-synthase', 'c-ring') : '#6a76a6', { r: Math.min(0.5, w / 2), stroke: darken(TOKEN.indigo, 0.35), sw: 1.2 }));
  }
  DRAWN = PREV;
  record({ k: 'disc', chain: null, r: 3.35, y0: -3.55, y1: -2.75, fill: darken(TOKEN.indigo, 0.35), stroke: darken(TOKEN.indigo, 0.35), sw: 1 });
  { const P = DRAWN; DRAWN = null; parts.push(box(-3.35, -3.55, 3.35, -2.75, darken(TOKEN.indigo, 0.35), { r: 0.3, stroke: darken(TOKEN.indigo, 0.35), sw: 1 })); DRAWN = P; }
  const side = (t, nx, ny, ax, ay, anchor, fill, chain = null) => { record({ k: 'label', chain, t, ax, ay, nx, ny, anchor, fill: darken(fill, 0.35) }); return leader(X(ax), Y(ay), X(nx) + (anchor === 'end' ? 4 : -4), Y(ny) - 4) + text(X(nx), Y(ny), t, { size: 13, fill: darken(fill, 0.35), weight: 700, anchor }); };
  const ringTop = 3.6;
  const labelMarkup = [
    side(`ring of ${names.length}`, 0, ringTop + 0.9, 0, 2.7, 'middle', fillOf('atp-synthase', 'c-ring')),
    side('a', a.x5_95[1] - 0.8, ringTop + 0.9, a.x5_95[1] - 0.8, a.y5_95[1], 'middle', fillOf('atp-synthase', 'a')),
    side('arm (b, b′)', 6.9, -6.2, 5.9, -6.2, 'start', fillOf('atp-synthase', "b/b'")),
    side('head (α3β3)', -5.1, -12, -4.1, -12, 'end', fillOf('atp-synthase', 'alpha')),
    side('stalk (γ)', -2, -6.3, -0.6, -6.3, 'end', fillOf('atp-synthase', 'gamma')),
    side('ε', -2.6, -4.2, 0.9, -4.2, 'end', fillOf('atp-synthase', 'epsilon')),
    side('half-channels', 6.6, 2.9, 3.1, 1.3, 'start', TOKEN.ink3),
    side('δ', 2.4, -19.6, 2.4, -18.0, 'middle', fillOf('atp-synthase', 'delta')),
  ].join('');
  return { subs: [], rawParts: parts, marks: '', labelMarkup, membraneGaps: [[-3.5, 3.5], [a.x5_95[0] - 0.2, a.x5_95[1] + 0.2]], ringCount: names.length, ringRadius: radius };
}

export const RECIPES = { psii, cytb6f, psi, 'atp-synthase': atp };

/**
 * The approved drawing of one complex as data: every shape the SVG below is made of (rect, squiggle, tube, channel, column,
 * disc, letter, label), each tagged with its chain, plus the membrane gaps. nm, side view, +y lumen, x as measured.
 */
export function drawingOf(id, measured) {
  DRAWN = []; CHAIN = null;
  try {
    const d = diagram(id, measured);
    return { shapes: DRAWN, membraneGaps: d.meta.membraneGaps ?? [] };
  } finally { DRAWN = null; CHAIN = null; }
}

/** Everything one complex draws, as SVG markup in drawing units centred on its own x = 0 (nm) and y = 0 (mid-plane). */
export function diagram(id, measured) {
  const r = RECIPES[id](measured);
  const body = r.rawParts ? r.rawParts.join('') : r.body;
  return { body, marks: r.marks, labels: r.labelMarkup ?? sideLabels(r.labelItems, measured.complexes[id].extent), meta: r };
}
