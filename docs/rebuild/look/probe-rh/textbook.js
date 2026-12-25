// The rhodium complex's textbook diagram as geometry, pure (no three.js, no DOM): used by the page (through the 3D model's
// textbook option) and by build.mjs and the test. Every position is the file's (the part's `book`, nm, coordination frame).
//   sticks: one even width; each bond split at its middle, each half in its atom's element ink (carbon in the part's own colour,
//           hydrogen paper-light); double bonds (the bound C=C, the two C=O) as two thinner sticks in the plane of their substituents
//   joints: a ball of the stick's radius at every drawn atom, so sticks meet cleanly; heteroatoms a larger ball in their ink
//   aromatic rings: a flat hexagon on the ring atoms, lightly tinted, with an inner circle (the chosen aromatic mark)
//   coordination: dashed lines from Rh to each P, to O, and one line to the C=C bond's midpoint (the eta-2 mark)
// Returns { body (outlined), lines (not outlined) }, each { p, n, c } non-indexed with per-vertex colour (0..1 RGB).
import { tube, superellipsoid } from '../../../../js/core/fold/geometry.js';

export const RECIPE = Object.freeze({ stickR: 0.019, doubleR: 0.013, doubleGap: 0.026, jointR: 0.019, heteroR: 0.034, metalR: 0.05, dashR: 0.009, dash: 0.026, gap: 0.02, ringInset: 0.62, circleR: 0.006, sides: 10 });
/** Element inks (css/tokens.css): O madder, N indigo, P sap green, F sap wash, B ochre ink, H paper-lit; C takes the part's colour. */
export const ELEMENT_INK = Object.freeze({ O: '#b5482f', N: '#4d5a8c', P: '#6b7a3a', F: '#c9c6a5', B: '#70572a', H: '#f7f2e7', Rh: '#474349' });

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const mixRgb = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const k3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const lerp3 = (a, b, t) => add(a, k3(sub(b, a), t));
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => k3(a, 1 / (len(a) || 1));

function push(sink, part, rgb, at = [0, 0, 0]) {
  for (let k = 0; k < part.i.length; k += 1) {
    const v = part.i[k];
    sink.p.push(part.p[v * 3] + at[0], part.p[v * 3 + 1] + at[1], part.p[v * 3 + 2] + at[2]); sink.n.push(part.n[v * 3], part.n[v * 3 + 1], part.n[v * 3 + 2]); sink.c.push(...rgb);
  }
}
const ball = (sink, p, r, rgb) => push(sink, superellipsoid(r, r, r, 1, 1, 14, 9), rgb, p);
const rod = (sink, a, b, r, rgb, sides) => { if (len(sub(b, a)) > 1e-5) push(sink, tube([a, lerp3(a, b, 0.5), b], r, sides), rgb); };
/** Flat triangle fan (both windings), for the ring fill. */
function fan(sink, c, ring, n, rgb, lift) {
  for (const s of [1, -1]) {
    const o = k3(n, lift * s); const nn = k3(n, s);
    for (let i = 0; i < ring.length; i += 1) {
      const a = add(ring[i], o); const b = add(ring[(i + 1) % ring.length], o); const cc = add(c, o);
      const tri = s > 0 ? [cc, a, b] : [cc, b, a];
      for (const v of tri) { sink.p.push(...v); sink.n.push(...nn); sink.c.push(...rgb); }
    }
  }
}

/** The textbook diagram of one part from its book (build.mjs): { body, lines } arrays. `fill` is the part's colour. */
export function rhArrays(book, fill, f = RECIPE) {
  const body = { p: [], n: [], c: [] }; const lines = { p: [], n: [], c: [] };
  const fillRgb = hexRgb(fill);
  const inkOf = (el) => (el === 'C' ? fillRgb : hexRgb(ELEMENT_INK[el] ?? '#7c7674'));
  const A = book.atoms;
  for (const s of book.sticks) {
    const a = A[s.a]; const b = A[s.b]; const mid = lerp3(a.p, b.p, 0.5);
    if (s.order === 2) {
      const off = k3(s.side, f.doubleGap);
      for (const sg of [1, -1]) { const o = k3(off, sg); rod(body, add(a.p, o), add(mid, o), f.doubleR, inkOf(a.el), f.sides); rod(body, add(mid, o), add(b.p, o), f.doubleR, inkOf(b.el), f.sides); }
    } else { rod(body, a.p, mid, f.stickR, inkOf(a.el), f.sides); rod(body, mid, b.p, f.stickR, inkOf(b.el), f.sides); }
  }
  for (const a of A) {
    if (a.el === 'Rh') ball(body, a.p, f.metalR, inkOf('Rh'));
    else if (a.el !== 'C' && a.el !== 'H') ball(body, a.p, f.heteroR, inkOf(a.el));
    else if (A.length > 1) ball(body, a.p, f.jointR, inkOf(a.el));
  }
  const tint = mixRgb(fillRgb, [0.97, 0.95, 0.9], 0.62); const ink = mixRgb(fillRgb, [0.11, 0.1, 0.15], 0.45);
  for (const r of book.rings) {
    const pts = r.atoms.map((i) => A[i].p);
    fan(lines, r.c, pts, r.n, tint, 0.002);
    const R = r.r * f.ringInset; const u = unit(sub(pts[0], r.c)); const w = cross(r.n, u); const circ = [];
    for (let i = 0; i <= 36; i += 1) { const t = (i / 36) * 2 * Math.PI; circ.push(add(r.c, add(k3(u, R * Math.cos(t)), k3(w, R * Math.sin(t))))); }
    push(lines, tube(circ, f.circleR, 6), ink);
  }
  const dashInk = mixRgb(fillRgb, [0.11, 0.1, 0.15], 0.25);
  for (const d of book.dashes ?? []) {
    const L = len(sub(d.to, d.from)); const start = f.metalR + 0.01; const end = L - (d.toAtom ? f.heteroR + 0.008 : 0.012);
    for (let s = start; s < end; s += f.dash + f.gap) rod(lines, lerp3(d.from, d.to, s / L), lerp3(d.from, d.to, Math.min(end, s + f.dash) / L), f.dashR, dashInk, 8);
    if (!d.toAtom) ball(lines, d.to, f.dashR * 2.2, dashInk); // the eta-2 mark ends on the bond's midpoint
  }
  const F = (s) => ({ p: Float32Array.from(s.p), n: Float32Array.from(s.n), c: Float32Array.from(s.c) });
  return { body: F(body), lines: F(lines) };
}
