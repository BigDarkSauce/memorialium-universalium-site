// The KcsA probe's drawing, pure (no DOM, no three.js): the textbook diagram of one subunit in its own radial plane, and the
// 2D proof of it as SVG. Every place and size comes from build.mjs measurements on PDB 1BL8; only the vocabulary is authored
// (the approved 2D proof's: a rounded membrane body, flat fill, an outline in the body's own darker colour, helix squiggles
// of one wave per 0.54 nm, a lipid row with wavy tails, crisp marks for what the file holds).
//
// Coordinates: the complex frame of build.mjs (nm; y = fourfold axis, +y extracellular, y = 0 the mid-plane of the estimated
// slab; x towards the drawing plane of chain A). A subunit's drawing lives in its radial plane: r along e_r (out from the axis),
// y up; t (along e_t) is the depth the 3D view gives it.

/** Sizes of the authored vocabulary, nm. pad: the 2D proof's helix padding of a membrane body; clear: how far a body stops short of
 * the measured pore wall (the pore radius is to the van der Waals surface; atom centres lie about 0.15 nm further out). */
export const RECIPE = Object.freeze({ pad: 0.4, step: 0.05, clear: 0, ionClear: 0.02, maxHalfDepth: 0.9, wedgeDeg: 42, rho: 0.12, squiggleSw: 1.8, filterW: 0.13, faceLift: 0.03 });
export const U = 20; // drawing units per nm, as probe-real/diagram.js

// ---- colour (the 2D proof's rules: outline = fill darkened 50 % towards ink, squiggles = fill lightened 55 %) ----------------------
export const TOKEN = { paper: '#f1e7d3', lit: '#f7f2e7', ink: '#1d1a26', ink2: '#474349', ink3: '#5d585a', madder: '#b5482f', ochre: '#c99a2e', indigo: '#4d5a8c', lipid: '#e3b877', tail: '#b98f4a', rim: '#8f6c1c', core: '#f0dcae', water: '#9cc4c8' };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a, b, t) => { const x = hex(a); const y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
export const darken = (h, t = 0.5) => mix(h, TOKEN.ink, t);
export const lighten = (h, t = 0.55) => mix(h, '#ffffff', t);

// ---- plane geometry -------------------------------------------------------------------------------------------------------------------
/** Convex hull, counter-clockwise (monotone chain). */
export function convexHull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const crs = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = []; for (const q of p) { while (lo.length >= 2 && crs(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  const up = []; for (const q of [...p].reverse()) { while (up.length >= 2 && crs(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
/** The hull grown by `pad` with round corners (the Minkowski sum with a disc), as a dense counter-clockwise polygon. */
export function grown(hull, pad, arcStep = Math.PI / 18) {
  const n = hull.length; const out = [];
  const nrm = (a, b) => { const dx = b[0] - a[0]; const dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; }; // outward for CCW
  for (let i = 0; i < n; i += 1) {
    const prev = hull[(i - 1 + n) % n]; const v = hull[i]; const next = hull[(i + 1) % n];
    const n0 = nrm(prev, v); const n1 = nrm(v, next);
    let a0 = Math.atan2(n0[1], n0[0]); let a1 = Math.atan2(n1[1], n1[0]); while (a1 < a0) a1 += 2 * Math.PI;
    const k = Math.max(1, Math.ceil((a1 - a0) / arcStep));
    for (let j = 0; j <= k; j += 1) { const a = a0 + ((a1 - a0) * j) / k; out.push([v[0] + pad * Math.cos(a), v[1] + pad * Math.sin(a)]); }
  }
  return out;
}
/** Where a horizontal line at height y crosses a polygon: [min r, max r] or null. */
function span(poly, y) {
  let lo = Infinity; let hi = -Infinity;
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i]; const b = poly[(i + 1) % poly.length];
    if ((a[1] - y) * (b[1] - y) > 0 || a[1] === b[1]) continue;
    const r = a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]); lo = Math.min(lo, r); hi = Math.max(hi, r);
  }
  return lo <= hi ? [lo, hi] : null;
}
/**
 * The pore wall as a function of height: the measured radius (the largest axis-centred sphere touching no protein atom, to the atoms' van
 * der Waals surface), unsmoothed here (bookOf smooths it without widening a pinch). Where the file's ions sit
 * (`ions`: { y0, y1, r }) the wall is widened to r, so the K+ marks are not cut: the filter's oxygens hold the ions directly, and the
 * measured radius there (0.065 nm) is narrower than an ion's.
 */
export function wallOf(profile, clear = 0, ions = null) {
  return (y) => {
    let best = null; let bd = Infinity; for (const q of profile) { const d = Math.abs(q.y - y); if (d < bd) { bd = d; best = q; } }
    if (!best || bd > 0.06) return 0;
    const w = best.radius + clear;
    return ions && y >= ions.y0 && y <= ions.y1 ? Math.max(w, ions.r) : w;
  };
}

/**
 * The textbook drawing of one subunit in its radial plane. `m`: { chain, phi, halfDepth, helices: [{ name, from, to, a: [r, y], b: [r, y] }],
 * filter: [[r, y]], fill }; `wall(y)` the pore wall. The body is the hull of the three helix axes' ends and the filter's ends, grown by
 * the 2D proof's helix padding, round-cornered; its inner edge is the measured pore wall (widened only where the ions sit); rows 0.05 nm apart.
 */
export function bookOf(m, wall, f = RECIPE) {
  const keys = [...m.helices.flatMap((h) => [h.a, h.b]), m.filter[0], m.filter[m.filter.length - 1]];
  const poly = grown(convexHull(keys), f.pad);
  const ys = poly.map((q) => q[1]); const y0 = Math.min(...ys); const y1 = Math.max(...ys);
  const rows = [];
  for (let y = Math.ceil(y0 / f.step) * f.step; y <= y1 + 1e-9; y += f.step) {
    const s = span(poly, y); if (!s) continue;
    // the inner edge IS the pore wall at every height the body spans (inside or outside the hull), so the drawn lumen is the measured one
    const r0 = wall(y); const r1 = s[1];
    if (r1 - r0 >= 0.05) rows.push({ y, r0, r1 });
  }
  // smoothing that keeps the minima: a row's edge is the smaller of its own and the median of five, so a lone spike is trimmed but the
  // gate's pinch (a minimum) stays exactly as measured and the cavity's broad widening stays as wide
  const raw = rows.map((q) => q.r0);
  rows.forEach((q, i) => { const w = raw.slice(Math.max(0, i - 2), i + 3).sort((a, b) => a - b); q.r0 = Math.min(raw[i], w[Math.floor(w.length / 2)]); });
  const kept = rows.filter((q) => q.r1 - q.r0 >= 0.05).map((q) => ({ y: round(q.y), r0: round(q.r0), r1: round(q.r1) }));
  // an end row that leaps off the wall (above the filter the pore opens to the cap of the scan) is dropped, not drawn as a ledge
  while (kept.length > 2 && Math.abs(kept[kept.length - 1].r0 - kept[kept.length - 2].r0) > 0.2) kept.pop();
  while (kept.length > 2 && Math.abs(kept[0].r0 - kept[1].r0) > 0.2) kept.shift();
  rows.length = 0; rows.push(...kept);
  return {
    chain: m.chain, phi: round(m.phi, 4), halfDepth: round(m.halfDepth), tc: round(m.tc ?? 0), depth: (m.depth ?? []).map((d) => ({ r: round(d.r), lo: round(d.lo), hi: round(d.hi) })), tanWedge: round(Math.tan((f.wedgeDeg * Math.PI) / 180), 4), wedgeDeg: f.wedgeDeg,
    rows, squiggles: m.helices.map((h) => ({ name: h.name, from: h.from, to: h.to, a: h.a.map((v) => round(v)), b: h.b.map((v) => round(v)) })),
    filter: m.filter.map((p) => p.map((v) => round(v))), fill: m.fill, stroke: darken(m.fill, 0.5), line: lighten(m.fill, 0.55), filterInk: darken(m.fill, 0.62),
  };
}
const round = (v, k = 3) => Math.round(v * 10 ** k) / 10 ** k;
/** The body's face at plane radius r on one side (+1 front, -1 back) across the plane: book.depth, the measured width of the subunit's
 * atoms kept inside its 84 degree window about the axis (build.mjs depthBands), interpolated. Without it: the whole subunit's range. */
export const faceAt = (book, r, side) => {
  const d = book.depth ?? [];
  let lo = (book.tc ?? 0) - book.halfDepth; let hi = (book.tc ?? 0) + book.halfDepth;
  if (d.length) {
    if (r <= d[0].r) { lo = d[0].lo; hi = d[0].hi; } else if (r >= d[d.length - 1].r) { lo = d[d.length - 1].lo; hi = d[d.length - 1].hi; } else {
      let i = 0; while (d[i + 1].r < r) i += 1; const u = (r - d[i].r) / (d[i + 1].r - d[i].r); lo = d[i].lo + (d[i + 1].lo - d[i].lo) * u; hi = d[i].hi + (d[i + 1].hi - d[i].hi) * u;
    }
  }
  return side > 0 ? hi : lo;
};
/** The body's outline in its plane, counter-clockwise from the bottom: inner edge up, outer edge down. */
export const outlineOf = (book) => [...book.rows.map((q) => [q.r0, q.y]), ...[...book.rows].reverse().map((q) => [q.r1, q.y])];

// ---- the 2D proof (SVG) ---------------------------------------------------------------------------------------------------------------
const f2 = (n) => Math.round(n * 100) / 100;
const X = (nm) => f2(nm * U); const Y = (nm) => f2(-nm * U);
const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => ` ${k}="${v}"`).join('');
const el = (tag, o, inner = '') => (inner ? `<${tag}${attrs(o)}>${inner}</${tag}>` : `<${tag}${attrs(o)}/>`);
/** The helix squiggle of the 2D proof between two plane points (x already mapped). */
export function squigglePath(a, b, pitch = 0.54, amp = 0.2) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.05) return '';
  const nx = -(b[1] - a[1]) / len; const ny = (b[0] - a[0]) / len; const waves = Math.max(2, Math.round(len / pitch)); const steps = waves * 8; let d = '';
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps; const s = Math.sin(u * waves * 2 * Math.PI) * amp * Math.min(1, u * 6, (1 - u) * 6);
    d += `${i ? 'L' : 'M'}${X(a[0] + (b[0] - a[0]) * u + nx * s)} ${Y(a[1] + (b[1] - a[1]) * u + ny * s)}`;
  }
  return d;
}
/** One subunit's drawing at x = sgn * r (A at +x, C at -x in the side view). bodyOnly: no squiggles or filter (the overlay check). */
export function subunitSvg(book, sgn, bodyOnly = false) {
  const mx = (p) => [sgn * p[0], p[1]];
  const ol = outlineOf(book).map(mx);
  const out = [el('path', { d: `${ol.map((p, i) => `${i ? 'L' : 'M'}${X(p[0])} ${Y(p[1])}`).join('')}Z`, fill: book.fill, stroke: book.stroke, 'stroke-width': 1.6, 'stroke-linejoin': 'round' })];
  if (bodyOnly) return out.join('');
  for (const s of book.squiggles) out.push(el('path', { d: squigglePath(mx(s.a), mx(s.b)), fill: 'none', stroke: book.line, 'stroke-width': RECIPE.squiggleSw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  out.push(el('path', { d: book.filter.map(mx).map((p, i) => `${i ? 'L' : 'M'}${X(p[0])} ${Y(p[1])}`).join(''), fill: 'none', stroke: book.filterInk, 'stroke-width': f2(RECIPE.filterW * U), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  return out.join('');
}
/** The lipid row of the 2D proof (heads on both faces, two wavy tails each), left open where a body stands in the band. */
export function lipidSvg(x0, x1, half, gaps) {
  const out = [el('rect', { x: X(x0), y: Y(half), width: f2((x1 - x0) * U), height: f2(2 * half * U), fill: TOKEN.core, opacity: 0.55 })];
  const pitch = 0.9; const tail = half - 0.1;
  for (let x = Math.ceil(x0 / pitch) * pitch; x <= x1; x += pitch) {
    if (gaps.some(([a, b]) => x > a - 0.35 && x < b + 0.35)) continue;
    for (const s of [1, -1]) {
      const yh = s * (half + 0.3);
      for (const dx of [-0.13, 0.13]) {
        let d = ''; for (let i = 0; i <= 12; i += 1) { const u = i / 12; d += `${i ? 'L' : 'M'}${X(x + dx + Math.sin(u * 2.5 * Math.PI) * 0.07)} ${Y(yh - s * (0.37 + u * tail))}`; }
        out.push(el('path', { d, fill: 'none', stroke: TOKEN.tail, 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
      }
      out.push(el('circle', { cx: X(x), cy: Y(yh), r: f2(0.37 * U), fill: TOKEN.lipid, stroke: TOKEN.rim, 'stroke-width': 1 }));
    }
  }
  return out.join('');
}
/**
 * The whole 2D proof: the two subunits in the picture plane (A at +x, C at -x; the front and back subunits are left out, as textbooks
 * draw a channel), the lipid row of the assumed slab, the ions and the water the file holds, the filter's carbonyl oxygens, tags.
 * @param {{ books: object[], half: number, ions: { k: string, p: number[] }[], oxygens: { chain: string, p: number[] }[], tags?: boolean, bodyOnly?: boolean, box?: number[] }} o
 */
export function svgOf(o) {
  const A = o.books.find((b) => Math.cos(b.phi) > 0.9); const C = o.books.find((b) => Math.cos(b.phi) < -0.9);
  const rMax = Math.max(...[A, C].flatMap((b) => b.rows.map((q) => q.r1)));
  const [x0, x1, y0, y1] = o.box ?? [-rMax - 2.4, rMax + 2.4, -3.3, 3.4];
  const parts = [el('rect', { x: X(x0), y: Y(y1), width: f2((x1 - x0) * U), height: f2((y1 - y0) * U), fill: TOKEN.paper })];
  if (!o.bodyOnly) {
    const inner = Math.min(...A.rows.filter((q) => Math.abs(q.y) <= o.half).map((q) => q.r0));
    parts.push(lipidSvg(x0, x1, o.half, [[-rMax - 0.1, -inner], [inner, rMax + 0.1], [-inner, inner]]));
  }
  parts.push(subunitSvg(C, -1, o.bodyOnly), subunitSvg(A, 1, o.bodyOnly));
  if (!o.bodyOnly) {
    for (const q of o.oxygens) if (q.chain === A.chain || q.chain === C.chain) parts.push(el('circle', { cx: X(q.p[0]), cy: Y(q.p[1]), r: 2.2, fill: TOKEN.madder, stroke: darken(TOKEN.madder, 0.45), 'stroke-width': 0.8 }));
    for (const q of o.ions) {
      if (q.k === 'K' && q.role === 'alt') parts.push(el('circle', { cx: X(q.p[0]), cy: Y(q.p[1]), r: f2(0.138 * U), fill: 'none', stroke: darken(TOKEN.ochre, 0.4), 'stroke-width': 1.1, 'stroke-dasharray': '2.2 1.8' }));
      else if (q.k === 'K') parts.push(el('circle', { cx: X(q.p[0]), cy: Y(q.p[1]), r: f2(0.138 * U), fill: TOKEN.ochre, stroke: darken(TOKEN.ochre, 0.5), 'stroke-width': 1.2 }));
      else parts.push(el('circle', { cx: X(q.p[0]), cy: Y(q.p[1]), r: f2(0.1 * U), fill: TOKEN.water, stroke: darken(TOKEN.water, 0.5), 'stroke-width': 1 }));
    }
  }
  if (o.tags && !o.bodyOnly) {
    const tg = (t, x, y, ax, ay, anchor = 'start') => el('path', { d: `M${X(ax)} ${Y(ay)} L${X(x)} ${Y(y)}`, stroke: TOKEN.ink3, 'stroke-width': 0.9, fill: 'none', 'stroke-dasharray': '2 2.5' })
      + el('text', { x: X(x) + (anchor === 'start' ? 4 : -4), y: Y(y) + 4, 'text-anchor': anchor, 'font-size': 12, 'font-weight': 700, fill: darken(A.fill, 0.35), stroke: TOKEN.paper, 'stroke-width': 4, 'stroke-linejoin': 'round', 'paint-order': 'stroke' }, t);
    const sq = (name) => A.squiggles.find((s) => s.name === name); const mid = (s) => [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2];
    const tm1 = mid(sq('outer helix')); const tm2 = mid(sq('inner helix')); const ph = mid(sq('pore helix')); const fl = A.filter[2];
    parts.push(tg('outer helix (TM1)', rMax + 0.6, tm1[1] - 0.6, tm1[0], tm1[1]), tg('inner helix (TM2)', rMax + 0.6, tm2[1] - 0.9, tm2[0], tm2[1]), tg('pore helix', rMax + 0.6, ph[1] + 0.9, ph[0], ph[1]));
    parts.push(tg('selectivity filter (TVGYG)', rMax + 0.6, 2.9, fl[0], fl[1]));
    const ion = (role) => o.ions.find((q) => q.role === role);
    const ty = [2.9, 2.35, 1.8, 1.25]; let n = 0;
    for (const [role, t] of [['outer', 'outer K⁺'], ['water', 'water'], ['inner', 'inner K⁺'], ['alt', 'the inner ion\'s other position']]) { const q = ion(role); if (q) { parts.push(tg(t, -rMax - 0.6, ty[n], q.p[0], q.p[1], 'end')); n += 1; } }
    parts.push(el('text', { x: X(x0) + 8, y: Y(y0) - 8, 'font-size': 11, fill: TOKEN.ink3 }, 'two of four subunits (front and back left out) · membrane slab assumed'));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X(x0)} ${Y(y1)} ${f2((x1 - x0) * U)} ${f2((y1 - y0) * U)}" width="${Math.round((x1 - x0) * U * 2)}" height="${Math.round((y1 - y0) * U * 2)}" font-family="sans-serif">${parts.join('')}</svg>`;
}
