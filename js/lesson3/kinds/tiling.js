/**
 * Set for plates of kind `tiling` (js/arche/c1-plates/kinds/tiling.js): the computed interlocking tiling
 * (js/core/geb/tiling.js interlock, never a print) laid as a pebble mosaic on a stone board. Each pebble belongs to the
 * figure or the ground by whether its centre lies in the computed figure; the set that reads as the figure is dark stone and
 * stands forward, the ground is gold and lies back, and one iron ribbon per cell is the dividing curve. At step 1 the same
 * lines are read the other way: the sets trade places (the old ground darkens and rises forward), the curves glow as thread (the edge
 * belongs to neither), and a chalk outline of one figure lifts, turns half a turn about its cell's centre and lands exactly
 * on the ground, over and over. The figure's share of a cell (tiling.area) is written only once both readings stand, so no
 * step before an act shows that act's answer.
 */
import { tiling } from '../../core/geb/index.js';

const BOARD = 5.0; const PEB = 10; const CY = 0.35; const SAMPLES = 24; const RELIEF = 0.07;
const WORDS = {
  en: { fig: 'figure', grd: 'ground', read0: 'the dark reads as the figure', read1: 'the same lines, colours swapped: the old ground stands forward', turn: 'a half turn carries figure onto ground' },
  ru: { fig: 'фигура', grd: 'фон', read0: 'тёмное читается как фигура', read1: 'те же линии, цвета поменяны: вперёд выходит прежний фон', turn: 'пол-оборота переносит фигуру на фон' },
};

/** Ray casting: is p inside the polygon (unit cell coordinates)? */
function inside(poly, [x, y]) {
  let a = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [xi, yi] = poly[i]; const [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) a = !a;
  }
  return a;
}
/** A polygon with its straight sides filled in, so a smooth band along it keeps its corners. */
const dense = (pts, closed = true, k = 6) => {
  const out = []; const m = pts.length;
  for (let i = 0; i < (closed ? m : m - 1); i += 1) {
    const a = pts[i]; const b = pts[(i + 1) % m]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const s = d > 0.12 ? k : 1;
    for (let q = 0; q < s; q += 1) out.push([a[0] + ((b[0] - a[0]) * q) / s, a[1] + ((b[1] - a[1]) * q) / s]);
  }
  if (!closed) out.push(pts[m - 1]);
  return out;
};

export default function make(kit) {
  const { fresh, put, digits, TONE, GATHER, grain, markBody, solidity, settle, span } = kit;
  const tileOf = (plate) => tiling.interlock({ cell: 1, bump: plate.bump ?? 0.26, seed: plate.seed ?? 0, samples: SAMPLES });
  const shareOf = (plate) => { const t = tileOf(plate); return (100 * tiling.area(t.figure)) / (t.cell * t.cell); };
  const pct = (x) => `${Math.round(x * 10) / 10}%`;
  const shareText = (plate) => `figure ${pct(shareOf(plate))} · ground ${pct(100 - shareOf(plate))}`;
  const geo = (plate) => {
    const n = plate.cells; const c = BOARD / n; const x0 = -BOARD / 2; const y0 = CY + BOARD / 2;
    const turn = (i, j) => ([x, y]) => ((i + j) % 2 ? [1 - y, x] : [x, y]);
    const at = (i, j, z = 0) => (p) => { const [u, v] = turn(i, j)(p); return [x0 + (i + u) * c, y0 - (j + v) * c, z]; };
    const centre = (i, j) => [x0 + (i + 0.5) * c, y0 - (j + 0.5) * c, 0];
    // The cell every demonstration uses: one in from the top left, so it is framed with neighbours on all sides.
    const fi = Math.min(1, n - 1); const fj = Math.min(1, n - 1);
    return { n, c, x0, y0, at, centre, fi, fj };
  };
  const swapped = (step) => step >= 1;

  /** The pebbles of the mosaic: a staggered grid in every cell, each pebble given to the figure or the ground by
   *  whether its centre lies in the computed figure; the dark set (the figure) stands forward. */
  const pebbles = (plate, step) => {
    const g = geo(plate); const t = tileOf(plate); const sw = swapped(step); const r = (0.47 * g.c) / PEB;
    const fwd = []; const back = [];
    for (let i = 0; i < g.n; i += 1) for (let j = 0; j < g.n; j += 1) for (let b = 0; b < PEB; b += 1) for (let a = 0; a < PEB; a += 1) {
      const k = ((i * g.n + j) * PEB + b) * PEB + a;
      const u = Math.min(0.97, Math.max(0.03, (a + 0.5 + (b % 2 ? 0.22 : -0.22) + (grain(k, 71) - 0.5) * 0.16) / PEB));
      const v = Math.min(0.97, Math.max(0.03, (b + 0.5 + (grain(k, 72) - 0.5) * 0.16) / PEB));
      const isFig = inside(t.figure, [u, v]); const forward = isFig !== sw;
      const w = g.at(i, j, forward ? RELIEF + r : r * 0.6)([u, v]);
      (forward ? fwd : back).push(w);
    }
    return { fwd, back, r };
  };

  function form(plate, step, hide) {
    const f = fresh(); const g = geo(plate); const t = tileOf(plate); const sw = swapped(step);
    let at = 0;
    // One grain per pebble: dark stone for the set that stands forward and reads as the figure, gold for the ground behind.
    const pb = pebbles(plate, step);
    for (const p of pb.fwd) { put(f, at, p, TONE.stone, 0.35, 'stone'); at += 1; }
    for (const p of pb.back) { put(f, at, p, TONE.gold, 0.8, 'gold'); at += 1; }
    markBody(f, 0, at, 1);
    // The curves (one per cell): grains that hand over to metal ribbons.
    const start = at; const CURVE = 1500; const perC = Math.floor(CURVE / (g.n * g.n));
    for (let i = 0; i < g.n; i += 1) for (let j = 0; j < g.n; j += 1) {
      const w = g.at(i, j, RELIEF + 2 * pb.r + 0.02);
      for (let q = 0; q < perC; q += 1) {
        const u = (q + grain(at + q, 54)) / perC; const k = Math.min(t.curve.length - 2, Math.floor(u * (t.curve.length - 1))); const v = u * (t.curve.length - 1) - k;
        const a = t.curve[k]; const b = t.curve[k + 1];
        put(f, at + q, w([a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]), sw ? TONE.thread : TONE.iron, 1.1, sw ? 'thread' : 'iron');
      }
      at += perC;
    }
    markBody(f, start, at - start, 2);
    // The stone board beneath.
    const b0 = at;
    for (let q = 0; q < 360; q += 1) put(f, at + q, [(grain(at + q, 56) - 0.5) * (BOARD + 0.5), CY + (grain(at + q, 57) - 0.5) * (BOARD + 0.5), -0.12], TONE.stone, 0.25, 'stone');
    at += 360; markBody(f, b0, at - b0, 1);
    // One figure's outline in chalk (the piece the demonstration moves), and, once both readings stand, its share.
    const o0 = at; const fw = g.at(g.fi, g.fj, RELIEF + 2 * pb.r + 0.05); const out = dense(t.figure);
    for (let q = 0; q < 320; q += 1) { const p = out[Math.floor(((q + grain(at + q, 58)) / 320) * out.length) % out.length]; put(f, at + q, fw(p), TONE.chalk, 1.2, 'chalk'); }
    at += 320;
    if (sw && hide?.what !== 'share') at = digits(f, at, shareText(plate), [0, CY - BOARD / 2 - 0.62, 0.05], { per: 90, h: 0.26, gap: 0.18, tone: TONE.gold, mat: 'gold' });
    markBody(f, o0, at - o0, 3);
    return f;
  }

  /** The gold outline's motion at step 1: lift, a half turn about the cell's centre, set down on the ground; repeat. */
  function turnAt(local) {
    const T = local - GATHER - 1.4; const P = 6.5;
    if (T <= 0) return { angle: 0, lift: 0 };
    const k = Math.floor(T / P); const u = T - k * P;
    const lift = u < 0.9 ? settle(0, 0.55, u, 4) : u < 3.6 ? 0.55 : settle(0.55, 0, u - 3.6, 4);
    const turn = u < 0.9 ? 0 : u < 3.6 ? 1 - (1 + Math.cos((Math.PI * (u - 0.9)) / 2.7)) / 2 : 1;
    return { angle: Math.PI * (k + turn), lift };
  }

  function bodies(plate, step, local, hide) {
    const g = geo(plate); const t = tileOf(plate); const sw = swapped(step); const out = [];
    const solid = solidity(local, GATHER + 0.1);
    out.push({ id: 'board', kind: 'slab', material: 'stone', channel: 1, solid: solid * 0.92, pos: [0, CY, -0.2], size: [BOARD + 0.6, BOARD + 0.6, 0.18] });
    const pb = pebbles(plate, step);
    out.push({ id: 'fwd', kind: 'spheres', material: 'stone', channel: 1, solid, radius: pb.r, points: pb.fwd });
    out.push({ id: 'back', kind: 'spheres', material: 'gold', channel: 1, solid, radius: pb.r * 0.92, points: pb.back });
    const paths = [];
    for (let i = 0; i < g.n; i += 1) for (let j = 0; j < g.n; j += 1) paths.push(t.curve.map(g.at(i, j, RELIEF + 2 * pb.r + 0.02)));
    // Each curve is a flat metal ribbon laid on the relief: iron while first read, glowing thread once it is seen to belong to neither.
    paths.forEach((path, k) => out.push({ id: `curve${k}`, kind: 'band', material: sw ? 'thread' : 'iron', channel: 2, solid: solidity(local, GATHER + 0.3 + 0.03 * k), path, width: sw ? 0.07 : 0.05, twist: 0, closed: false }));
    const lines = Array.from({ length: g.n + 1 }, (_, k) => g.x0 + k * g.c);
    out.push({ id: 'cells', kind: 'grid', material: 'iron', channel: 2, solid: solidity(local, GATHER + 0.3) * 0.7, xs: lines, ys: lines.map((x) => x + CY), z: pb.r * 1.7, thick: 0.009 });
    // The chalk outline of one figure: still while it is first read; turning about its centre once both readings stand.
    const c = g.centre(g.fi, g.fj); const rel = dense(t.figure).map((p) => { const w = g.at(g.fi, g.fj)(p); return [w[0] - c[0], w[1] - c[1], 0]; });
    const m = sw && hide?.what !== 'motion' ? turnAt(local) : { angle: 0, lift: 0 };
    out.push({ id: 'piece', kind: 'band', material: 'chalk', channel: 3, solid: solidity(local, GATHER + 0.6), path: rel, width: 0.085, twist: 0, closed: true, pos: [c[0], c[1], RELIEF + 2 * pb.r + 0.06 + m.lift], rot: [0, 0, m.angle] });
    if (sw && hide?.what !== 'share') out.push({ id: 'share', kind: 'text', text: shareText(plate), pos: [0, CY - BOARD / 2 - 0.62, 0.05], height: 0.3, font: 'mono', material: 'gold', channel: 3, solid: solidity(local, GATHER + 1.0) });
    return out;
  }

  function labels(plate, step, local, lang, hide) {
    const W = WORDS[lang] ?? WORDS.en; const g = geo(plate); const t = tileOf(plate); const sw = swapped(step);
    const a = span(local, GATHER + 0.4, GATHER + 1.2);
    const centroid = (poly) => { const w = g.at(g.fi, g.fj, 0.3); const s = poly.reduce((acc, p) => [acc[0] + p[0], acc[1] + p[1]], [0, 0]); return w([s[0] / poly.length, s[1] / poly.length]); };
    const out = [
      { id: 'fig', text: sw ? W.grd : W.fig, at: centroid(t.figure), tone: sw ? 'dim' : 'light', size: 'sm', alpha: a },
      { id: 'grd', text: sw ? W.fig : W.grd, at: centroid(t.ground), tone: sw ? 'light' : 'dim', size: 'sm', alpha: a },
      { id: 'read', text: sw ? W.read1 : W.read0, at: [0, CY + BOARD / 2 + 0.45, 0], tone: 'gold', size: 'md', alpha: a },
    ];
    if (sw && hide?.what !== 'motion') out.push({ id: 'turn', text: W.turn, at: [g.centre(g.fi, g.fj)[0], g.centre(g.fi, g.fj)[1] + g.c * 0.78, 0.6], tone: 'gold', size: 'xs', alpha: span(local, GATHER + 2.2, GATHER + 3.0) });
    return out;
  }

  const whole = { pos: [0.3, CY - 0.8, 8.8], look: [0, CY - 0.35, 0], span: BOARD + 1.6 };
  return {
    form, bodies, labels,
    camera: () => whole,
    /** The map's picture: the whole board; an act on one cell is framed on the cell and its neighbours. */
    focus(plate, step, hide, ask) {
      const g = geo(plate); const c = g.centre(g.fi, g.fj);
      if (ask?.what === 'share' || ask?.what === 'motion') return { pos: [c[0] + 0.3, c[1] - 0.4, 4.4], look: [c[0], c[1], 0], span: g.c * 2.6 };
      return { pos: [0.2, CY - 0.4, 7.4], look: [0, CY - 0.1, 0], span: BOARD + 0.9 };
    },
    cue(plate, step, hide, ask) {
      const n = plate.cells;
      if (ask?.what === 'share') return `figure: ${hide ? '?' : pct(shareOf(plate))} of a cell`;
      if (ask?.what === 'pieces') return `${hide ? '?' : n * n} figure pieces in the panel`;
      if (ask?.what === 'motion') return hide ? 'which motion carries figure onto ground?' : 'a half turn carries figure onto ground';
      return step >= 1 ? 'colours swapped: the ground stands forward' : `${n} × ${n} cells, one curve each`;
    },
  };
}
