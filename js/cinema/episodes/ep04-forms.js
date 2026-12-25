/**
 * Formations of episode 4, "Consistency and geometry" (pure given a glyph sampler; built once, cached by key). Every
 * formation is the whole cloud of n grains. Triangles, arcs, geodesics, meeting points and the pq grid come from
 * js/core/geb/geometry.js, js/core/geb/geometry-cinema.js and ep04-rigor.js, the same functions the proofs check.
 *
 * Grain map: [0, 2400) the board (dark glass) · [2400, 6400) lines and cells: chalk lines (they solidify as chalk tubes),
 * thread arcs on the globe, the arch's stones, the saddle's threads, the level's glass tube, the pq grid, letters ·
 * [6400, 9600) the globe's glass, the ruler, the keystone, the bubble, the saddle's geodesic triangle, the goblet · the
 * rest: dust far behind.
 * Body channels: 1 the board · 2 chalk lines, the arch, the globe, the level's tube, the goblet, the cycle's stones ·
 * 3 the ruler, the keystone, arcs and threads, the bubble, the saddle's triangle, the cycle's brass.
 *
 * Keys: dust, board, post:line, post:circle, par, tri, arch, arch:open, globe:oct|tilt|small|lines, saddle, pair,
 * pq2:none|<reading>, level, cycle, word, goblet, goblet:shards.
 */
import { hex } from '../../core/cinema/compose.js';
import { blankForm, stamp, markBody, MATERIALS } from '../../core/cinema/materials.js';
import { geometry } from '../../core/geb/index.js';
import { saddleY, READINGS, spherePoints, inLune, inTriangle } from '../../core/geb/geometry-cinema.js';
import { grain } from './ep01-forms.js';
import { TRIANGLES, TRIO, SADDLE_GEO, PQ_GRID, cellIsTheorem, flatMeets, bubbleAt, LUNE, SHELF } from './ep04-rigor.js';

const C = (name) => hex(MATERIALS[name].color);
export const TONE = Object.freeze({ stone: C('stone'), chalk: C('chalk'), brass: C('brass'), glass: C('glass'), thread: C('thread'), gold: C('gold'), light: C('light'), shadow: C('shadow'), ember: C('ember') });

const SL = 0; const SL_N = 2400; const LN = 2400; const LN_N = 4000; const GB = 6400; const GB_N = 3200; const DUST = 9600;
export const BOARD = Object.freeze({ pos: [0, 0.3, -0.2], size: [9.4, 5.6, 0.2] });
export const RULER = Object.freeze({ a: [-3.1, -1.35, 0.08], b: [2.9, 1.4, 0.08] });
export const PTS = Object.freeze({ A: [-2.4, -0.82, 0.03], B: [2.2, 1.28, 0.03] });
export const CIRCLE = Object.freeze({ c: [0.9, 0.1, 0.03], r: 1.7 });
export const PAR = Object.freeze({ yLine: -1.4, P: [0, 1.2, 0.03], slopes: [0, 0.22, -0.22, 0.6, -0.6], xMax: 4.4 });
export const ARCH = Object.freeze({ c: [0, -1.5, 0], r: 2.4, stones: 9, size: [0.92, 0.6, 0.7], lift: 1.6 });
export const GLOBE = Object.freeze({ c: [0, 0.3, 0], R: 2.2 });
export const PAIR = Object.freeze({ board: { pos: [-3.0, 0.4, -0.2], size: [4.6, 3.6, 0.18] }, globe: { c: [3.0, 0.4, 0], R: 1.6 } });
export const LEVEL = Object.freeze({ a: [-2.5, 3.25, 0], b: [2.5, 3.25, 0], thick: 0.3, bubble: 0.2 });
export const GRID = Object.freeze({ x0: -3.6, dx: 0.95, y0: -2.0, dy: 0.46 });
export const cellAt = (s, z) => [GRID.x0 + (s - 2) * GRID.dx, GRID.y0 + (z - 1) * GRID.dy, 0.03];
export const CYCLE_POS = Object.freeze({ T: [0, 1.9, 0], Z: [2.0, -1.2, 0], E: [-2.0, -1.2, 0] });
export const GOBLET = Object.freeze({ c: [0, 0.2, 0], bowl: 0.85, stem: 1.1, foot: 0.62 });
const SADDLE_W = 2.6;
const LETTER_K = 150;

function put(f, i, p, tone, k, mat) {
  f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
  const b = k * (0.75 + 0.5 * grain(i, 5));
  f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
  stamp(f, i, 1, mat); f.body[i] = 0;
}
const lerp3 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

/** World position of a unit vector on a globe (geometry's z is north, x towards longitude 0 which faces the viewer). */
export const onGlobe = (v, g = GLOBE, lift = 1) => [g.c[0] + g.R * lift * v[1], g.c[1] + g.R * lift * v[2], g.c[2] + g.R * lift * v[0]];
export function triangleArcs(vertices, g = GLOBE, n = 28) {
  const P = vertices.map(([la, lo]) => geometry.point(la, lo));
  return [[0, 1], [1, 2], [2, 0]].map(([i, j]) => geometry.greatArc(P[i], P[j], n).map((v) => onGlobe(v, g, 1.025)));
}
const circleAt = (lon, g = GLOBE, n = 64) => Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * Math.PI * 2; return onGlobe(lon === 'equator' ? [Math.cos(a), Math.sin(a), 0] : [Math.cos(a) * Math.cos((lon * Math.PI) / 180), Math.cos(a) * Math.sin((lon * Math.PI) / 180), Math.sin(a)], g, 1.025); });
export const GLOBE_LINES = Object.freeze(['equator', 0, 90].map((l) => circleAt(l)));
/** Where the equator and the meridian through longitude 0 meet: one POINT, the pair of opposite points (0, 0) and (0, 180). */
export const POINT_PAIR = Object.freeze([onGlobe([1, 0, 0], GLOBE, 1.03), onGlobe([-1, 0, 0], GLOBE, 1.03)]);

export function flatTri(angles, { s = 4.2, c = [0, 0.1] } = {}) {
  const t = geometry.flatTriangle(angles); const cx = (t[0][0] + t[1][0] + t[2][0]) / 3; const cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
  return t.map(([x, y]) => [c[0] + (x - cx) * s, c[1] + (y - cy) * s, 0.03]);
}
export function parLines() {
  const { yLine, P, slopes, xMax } = PAR;
  return slopes.map((m) => {
    const x = flatMeets(m, yLine, P[1]);
    if (x !== null && Math.abs(x) <= xMax) return { m, meets: x, a: [P[0] - Math.sign(x) * 1.2, P[1] - Math.sign(x) * 1.2 * m, 0.03], b: [x, yLine, 0.03] };
    const reach = x === null ? xMax : Math.sign(x) * xMax; const back = -reach;
    return { m, meets: x, a: [back, P[1] + m * back, 0.03], b: [reach, P[1] + m * reach, 0.03] };
  });
}
export const longLine = () => { const d = [PTS.B[0] - PTS.A[0], PTS.B[1] - PTS.A[1]]; const t0 = (-4.4 - PTS.A[0]) / d[0]; const t1 = (4.4 - PTS.A[0]) / d[0]; return [[PTS.A[0] + d[0] * t0, PTS.A[1] + d[1] * t0, 0.03], [PTS.A[0] + d[0] * t1, PTS.A[1] + d[1] * t1, 0.03]]; };
export const circlePoly = (c, r, m = 72) => Array.from({ length: m + 1 }, (_, k) => [c[0] + r * Math.cos((k / m) * Math.PI * 2), c[1] + r * Math.sin((k / m) * Math.PI * 2), 0.03]);
export function saddleLines(n = 11, k = 24) {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const u = -SADDLE_W + (2 * SADDLE_W * i) / (n - 1);
    out.push(Array.from({ length: k }, (_, j) => { const v = -SADDLE_W + (2 * SADDLE_W * j) / (k - 1); return [u, saddleY(u, v) + 0.02, v]; }));
    out.push(Array.from({ length: k }, (_, j) => { const v = -SADDLE_W + (2 * SADDLE_W * j) / (k - 1); return [v, saddleY(v, u) + 0.02, u]; }));
  }
  return out;
}
/** The saddle's geodesic triangle, lifted a hair above the fabric. */
export const SADDLE_SIDES = Object.freeze(SADDLE_GEO.sides.map((s) => s.map((p) => [p[0], p[1] + 0.05, p[2]])));
export const SADDLE_CORNERS = Object.freeze(SADDLE_SIDES.map((s) => s[0]));
export function archStone(i, open = false) {
  const th = Math.PI - (i * Math.PI) / (ARCH.stones - 1); const key = i === (ARCH.stones - 1) / 2;
  const c = [ARCH.c[0] + ARCH.r * Math.cos(th), ARCH.c[1] + ARCH.r * Math.sin(th) + (key && open ? ARCH.lift : 0), 0];
  return { c, rot: th - Math.PI / 2 + (key && open ? 0.12 : 0), key };
}
/** The arrows of the cycle T -> Z -> E -> T, bowed outward. */
export const CYCLE_ARROWS = Object.freeze([['T', 'Z'], ['Z', 'E'], ['E', 'T']].map(([a, b]) => {
  const p = CYCLE_POS[a]; const q = CYCLE_POS[b]; const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; const out = [m[0] * 0.35, (m[1] - 0.2) * 0.35];
  return Array.from({ length: 13 }, (_, k) => { const u = 0.18 + (0.64 * k) / 12; return [p[0] + (q[0] - p[0]) * u + out[0] * Math.sin(Math.PI * u), p[1] + (q[1] - p[1]) * u + out[1] * Math.sin(Math.PI * u), 0.05]; });
}));

/** The two half great circles that bound the lune of angle LUNE, from pole to pole (deep dive 1). */
export const LUNE_EDGES = Object.freeze([0, LUNE].map((lon) => Array.from({ length: 33 }, (_, k) => { const a = -Math.PI / 2 + (k / 32) * Math.PI; return onGlobe([Math.cos(a) * Math.cos(lon), Math.cos(a) * Math.sin(lon), Math.sin(a)], GLOBE, 1.03); })));
/** The three great circles of the tilt triangle's sides (deep dive 1). */
/** Two chalk tally marks on the right (deep dive 2). */
export const TALLY = Object.freeze([0, 1].map((k) => [[-2.0 + k * 0.3, 0.2, 0], [-2.0 + k * 0.3, 1.0, 0]]));
export const SIDE_CIRCLES = Object.freeze((() => {
  const P = TRIANGLES.tilt.map(([la, lo]) => geometry.point(la, lo));
  return [[0, 1], [1, 2], [2, 0]].map(([i, j]) => { const a = P[i]; const b = P[j]; const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const l = Math.hypot(...n); const u = a; const w = [n[1] / l * u[2] - n[2] / l * u[1], n[2] / l * u[0] - n[0] / l * u[2], n[0] / l * u[1] - n[1] / l * u[0]];
    return Array.from({ length: 65 }, (_, k) => { const t = (k / 64) * Math.PI * 2; return onGlobe([u[0] * Math.cos(t) + w[0] * Math.sin(t), u[1] * Math.cos(t) + w[1] * Math.sin(t), u[2] * Math.cos(t) + w[2] * Math.sin(t)], GLOBE, 1.02); }); });
})());
/** The shelf of glasses (deep dive 2): x of each glass, its bowl radius, and the pool they stand by. */
export const SHELF_X = Object.freeze([-3.3, -1.1, 1.1, 3.3]);
export const glassOf = (x, r) => ({ c: [x, -0.55, 0], bowl: r, stem: 0.7, foot: 0.4 });
export const SHELF_GLASS = Object.freeze(SHELF.map((f, k) => glassOf(SHELF_X[k], 0.55 * Math.sqrt(SHELF[0] / f))));
export const POOL_Y = -1.25;
export const OMEGA_GLASS = Object.freeze({ a: glassOf(0, 0.62), b: glassOf(0, 0.55) });

export function createForms({ glyph, n = 12000 }) {
  if (n < DUST + 600) throw new RangeError('episode 4 needs at least 10200 grains');
  const cache = new Map(); const glyphCache = new Map();
  const letter = (ch, k, height, seed) => {
    const key = `${ch}|${k}|${height}|${seed}`;
    if (!glyphCache.has(key)) {
      const p = glyph(ch, k, { height, seed });
      let lo = [Infinity, Infinity]; let hi = [-Infinity, -Infinity];
      for (let j = 0; j < k; j += 1) for (let d = 0; d < 2; d += 1) { lo[d] = Math.min(lo[d], p[j * 3 + d]); hi[d] = Math.max(hi[d], p[j * 3 + d]); }
      if (!Number.isFinite(lo[0])) { lo = [0, 0]; hi = [0, 0]; }
      const cx = (lo[0] + hi[0]) / 2; const cy = (lo[1] + hi[1]) / 2;
      for (let j = 0; j < k; j += 1) { p[j * 3] -= cx; p[j * 3 + 1] -= cy; }
      glyphCache.set(key, p);
    }
    return glyphCache.get(key);
  };
  const dust = (() => {
    const f = blankForm(n);
    for (let i = 0; i < n; i += 1) { const lit = grain(i, 3) < 0.05; put(f, i, [(grain(i, 1) - 0.5) * 26, -5 + grain(i, 2) * 12, -3 - grain(i, 4) * 9], lit ? TONE.light : TONE.shadow, lit ? 0.3 : 0.22, lit ? 'light' : 'shadow'); }
    return f;
  })();
  const fresh = () => ({ pos: dust.pos.slice(), col: dust.col.slice(), mat: dust.mat.slice(), glint: dust.glint.slice(), shape: dust.shape.slice(), body: dust.body.slice() });

  function board(f, s = BOARD) {
    const [w, h] = s.size;
    for (let j = 0; j < SL_N; j += 1) { const i = SL + j; put(f, i, [s.pos[0] + (grain(i, 11) - 0.5) * w, s.pos[1] + (grain(i, 12) - 0.5) * h, s.pos[2] + s.size[2] / 2 + 0.01], TONE.glass, 0.12, 'glass'); }
    markBody(f, SL, SL_N, 1);
  }
  function lines(f, at, count, polys, tone, k, mat, thick = 0.025) {
    const lens = polys.map((p) => { let s = 0; for (let i = 0; i + 1 < p.length; i += 1) s += Math.hypot(...p[i + 1].map((x, d) => x - p[i][d])); return s; });
    const total = lens.reduce((a, b) => a + b, 0);
    for (let j = 0; j < count; j += 1) {
      let u = ((j + grain(at + j, 21)) / count) * total; let q = 0;
      while (q < polys.length - 1 && u > lens[q]) { u -= lens[q]; q += 1; }
      const p = polys[q]; let i = 0; let seg = 0;
      for (; i + 1 < p.length; i += 1) { seg = Math.hypot(...p[i + 1].map((x, d) => x - p[i][d])); if (u <= seg || i + 2 === p.length) break; u -= seg; }
      const pt = lerp3(p[i], p[Math.min(i + 1, p.length - 1)], seg ? Math.min(1, u / seg) : 0);
      put(f, at + j, [pt[0] + (grain(at + j, 22) - 0.5) * thick, pt[1] + (grain(at + j, 23) - 0.5) * thick, pt[2] + (grain(at + j, 24) - 0.5) * thick], tone, k, mat);
    }
    return at + count;
  }
  function dot(f, at, count, c, r, tone, k, mat) {
    for (let j = 0; j < count; j += 1) { const a = grain(at + j, 25) * Math.PI * 2; const d = r * Math.sqrt(grain(at + j, 26)); put(f, at + j, [c[0] + d * Math.cos(a), c[1] + d * Math.sin(a), c[2] + 0.02], tone, k, mat); }
    return at + count;
  }
  /** Chalk lines: grains that become chalk tubes (channel 2). */
  const chalk = (f, at, count, polys) => { const e = lines(f, at, count, polys, TONE.chalk, 0.9, 'chalk'); markBody(f, at, count, 2); return e; };

  function post(circle) {
    const f = fresh(); board(f); let at = LN;
    at = chalk(f, at, 1300, [longLine()]);
    at = dot(f, at, 160, PTS.A, 0.09, TONE.gold, 1.2, 'light'); at = dot(f, at, 160, PTS.B, 0.09, TONE.gold, 1.2, 'light');
    if (circle) chalk(f, at, 1400, [circlePoly(CIRCLE.c, CIRCLE.r)]);
    else { lines(f, GB, 700, [[RULER.a, RULER.b]], TONE.brass, 0.9, 'brass', 0.12); markBody(f, GB, 700, 3); }
    return f;
  }
  function par() {
    const f = fresh(); board(f); let at = LN; const { yLine, P } = PAR;
    at = chalk(f, at, 1100, [[[-4.4, yLine, 0.03], [4.4, yLine, 0.03]]]);
    at = dot(f, at, 160, P, 0.1, TONE.gold, 1.4, 'light');
    for (const l of parLines()) {
      if (l.m === 0) { lines(f, GB, 600, [[l.a, l.b]], TONE.brass, 1.0, 'brass'); markBody(f, GB, 600, 3); continue; }
      at = chalk(f, at, 420, [[l.a, l.b]]);
      if (l.meets !== null && Math.abs(l.meets) <= PAR.xMax) at = dot(f, at, 90, l.b, 0.08, TONE.ember, 1.2, 'ember');
    }
    return f;
  }
  function tri() {
    const f = fresh(); board(f); const t = flatTri(TRIO.flat);
    let at = chalk(f, LN, 2400, [[t[0], t[1], t[2], t[0]]]);
    for (const p of t) at = dot(f, at, 120, p, 0.08, TONE.gold, 1.4, 'light');
    return f;
  }
  function arch(open) {
    const f = fresh(); const [w, h, d] = ARCH.size; let at = LN;
    for (let i = 0; i < ARCH.stones; i += 1) {
      const { c, rot, key } = archStone(i, open); const count = 330; const base = key ? GB : at;
      for (let j = 0; j < count; j += 1) {
        const q = base + j; const x = (grain(q, 31) - 0.5) * w; const y = (grain(q, 32) - 0.5) * h; const z = (grain(q, 33) - 0.5) * d;
        put(f, q, [c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot), c[2] + z], TONE.stone, key ? 0.75 : 0.5, 'stone');
      }
      if (key) markBody(f, GB, count, 3); else { markBody(f, at, count, 2); at += count; }
    }
    return f;
  }
  function globeSurface(f, g = GLOBE, count = GB_N) {
    for (let j = 0; j < count; j += 1) {
      const i = GB + j; const y = 1 - (2 * (j + 0.5)) / count; const r = Math.sqrt(1 - y * y); const a = j * Math.PI * (3 - Math.sqrt(5));
      put(f, i, [g.c[0] + g.R * r * Math.cos(a), g.c[1] + g.R * y, g.c[2] + g.R * r * Math.sin(a)], TONE.glass, 0.28, 'glass');
    }
    markBody(f, GB, count, 2);
  }
  function globe(which) {
    const f = fresh(); globeSurface(f);
    const polys = which === 'lines' ? GLOBE_LINES : triangleArcs(TRIANGLES[which]);
    lines(f, LN, 2600, polys, TONE.thread, 1.0, 'thread', 0.03); markBody(f, LN, 2600, 3);
    if (which === 'lines') for (const p of POINT_PAIR) dot(f, LN + 2600 + (p === POINT_PAIR[0] ? 0 : 150), 150, p, 0.09, TONE.gold, 1.4, 'light');
    return f;
  }
  function saddle() {
    const f = fresh();
    lines(f, LN, LN_N, saddleLines(), TONE.thread, 0.55, 'thread', 0.02); markBody(f, LN, LN_N, 3);
    let at = lines(f, GB, 1500, SADDLE_SIDES, TONE.gold, 1.1, 'light', 0.03);
    for (const p of SADDLE_CORNERS) at = dot(f, at, 100, p, 0.06, TONE.gold, 1.4, 'light');
    return f;
  }
  function level(reading = null) {
    const f = fresh(); const { a, b, thick } = LEVEL; const TUBE = 1400; const BUB = 8000;
    for (let j = 0; j < TUBE; j += 1) { const i = LN + j; const u = grain(i, 41); const ang = grain(i, 42) * Math.PI * 2; put(f, i, [a[0] + (b[0] - a[0]) * u, a[1] + thick * Math.cos(ang), a[2] + thick * Math.sin(ang)], TONE.glass, 0.4, 'glass'); }
    markBody(f, LN, TUBE, 2);
    const bx = bubbleAt(0);
    for (let j = 0; j < 260; j += 1) { const i = BUB + j; const z = grain(i, 43) * 2 - 1; const ang = grain(i, 44) * Math.PI * 2; const q = Math.sqrt(1 - z * z); put(f, i, [bx + LEVEL.bubble * q * Math.cos(ang), a[1] + 0.05 + LEVEL.bubble * z, LEVEL.bubble * q * Math.sin(ang)], TONE.light, 1.0, 'glass'); }
    markBody(f, BUB, 260, 3);
    lines(f, BUB + 300, 400, [[[-0.42, a[1] - 0.34, 0.3], [-0.42, a[1] + 0.34, 0.3]], [[0.42, a[1] - 0.34, 0.3], [0.42, a[1] + 0.34, 0.3]]], TONE.gold, 0.9, 'light');
    pqGrid(f, reading, LN + TUBE);
    return f;
  }
  function pair() {
    const f = fresh(); board(f, PAIR.board);
    const t = flatTri(TRIO.flat, { s: 2.2, c: [PAIR.board.pos[0], PAIR.board.pos[1] - 0.1] });
    let at = chalk(f, LN, 1000, [[t[0], t[1], t[2], t[0]]]);
    at = lines(f, at, 500, [[[PAIR.board.pos[0] - 2.1, PAIR.board.pos[1] + 1.3, 0.03], [PAIR.board.pos[0] + 2.1, PAIR.board.pos[1] + 1.3, 0.03]]], TONE.gold, 0.9, 'light');
    globeSurface(f, PAIR.globe);
    lines(f, at, 1800, triangleArcs(TRIANGLES.oct, PAIR.globe), TONE.thread, 1.0, 'thread', 0.03); markBody(f, at, 1800, 3);
    return f;
  }
  /** The pq grid: a dot per (x + y, z); theorems bright, and with a reading, a ring on every cell the reading calls true. */
  function pqGrid(f, reading, base = LN) {
    const { sums, zs } = PQ_GRID; const per = 26; let at = base;
    for (const s of sums) for (const z of zs) {
      const c = cellAt(s, z); const th = cellIsTheorem(s, z);
      for (let q = 0; q < per; q += 1) { const i = at + q; const a = grain(i, 81) * Math.PI * 2; const r = (th ? 0.085 : 0.04) * Math.sqrt(grain(i, 82)); put(f, i, [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]], th ? TONE.light : TONE.shadow, th ? 1.3 : 1.4, 'light'); }
      at += per;
      if (reading) {
        const tr = READINGS[reading].holds(s, z);
        for (let q = 0; q < per; q += 1) { const i = at + q; const a = ((q + grain(i, 83)) / per) * Math.PI * 2; put(f, i, [c[0] + 0.17 * Math.cos(a), c[1] + 0.17 * Math.sin(a), c[2]], tr ? (th ? TONE.gold : TONE.light) : th ? TONE.ember : TONE.shadow, tr || th ? 1.2 : 0.5, 'light'); }
      }
      at += per;
    }
    return at;
  }
  function pq2(reading) { const f = fresh(); board(f); pqGrid(f, reading === 'none' ? null : reading); return f; }
  function cycle() {
    const f = fresh(); let at = LN;
    for (const k of ['T', 'Z', 'E']) { const c = CYCLE_POS[k]; for (let q = 0; q < 400; q += 1) { const i = at + q; const a = grain(i, 61) * Math.PI * 2; const r = 0.55 * Math.sqrt(grain(i, 62)); put(f, i, [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), (grain(i, 63) - 0.5) * 0.1], TONE.stone, 0.6, 'stone'); } markBody(f, at, 400, 2); at += 400; }
    lines(f, GB, 1200, CYCLE_ARROWS, TONE.brass, 0.9, 'brass', 0.03); markBody(f, GB, 1200, 3);
    return f;
  }
  function word() {
    const f = fresh(); board(f); let at = LN;
    [['POINT', 1.3], ['LINE', -0.5]].forEach(([w, y]) => [...w].forEach((ch, i) => {
      const pts = letter(ch, LETTER_K, 1.15, 90 + i); const x = (i - (w.length - 1) / 2) * 0.95;
      for (let j = 0; j < LETTER_K; j += 1) put(f, at + j, [x + pts[j * 3], y + pts[j * 3 + 1], 0.03 + pts[j * 3 + 2]], TONE.chalk, 1.15, 'light');
      at += LETTER_K;
    }));
    markBody(f, LN, at - LN, 3); // the letters hand over to chalk text (ep04-film.js)
    chalk(f, at, 600, [[[-1.9, -1.3, 0.03], [1.9, -1.3, 0.03]]]); // the line drawn under LINE: a mark that means only what the axioms say
    return f;
  }
  /** The goblet: a glass bowl on a stem and a foot, and rings of sound around it; or its shards flung out. */
  function goblet(shards) {
    const f = fresh(); const { c, bowl, stem, foot } = GOBLET; let at = GB;
    const parts = [[1500, (i) => { const z = grain(i, 71) * 2 - 1; const a = grain(i, 72) * Math.PI * 2; const q = Math.sqrt(1 - z * z); return [c[0] + bowl * q * Math.cos(a), c[1] + stem / 2 + bowl * 0.85 * z, c[2] + bowl * q * Math.sin(a)]; }],
      [300, (i) => [c[0] + (grain(i, 73) - 0.5) * 0.08, c[1] - stem / 2 + stem * grain(i, 74), c[2]]],
      [400, (i) => { const a = grain(i, 75) * Math.PI * 2; const r = foot * Math.sqrt(grain(i, 76)); return [c[0] + r * Math.cos(a), c[1] - stem / 2 - 0.05, c[2] + r * Math.sin(a)]; }]];
    for (const [count, place] of parts) for (let q = 0; q < count; q += 1) {
      const i = at + q; let p = place(i);
      if (shards) { const a = grain(i, 77) * Math.PI * 2; const r = 1.2 + 3.5 * grain(i, 78); p = [c[0] + r * Math.cos(a), -2.2 + 0.05 * grain(i, 79), c[2] + r * 0.6 * Math.sin(a)]; }
      put(f, i, p, TONE.glass, shards ? 0.9 : 0.35, 'glass');
    }
    at += 2200;
    if (!shards) markBody(f, GB, 2200, 2);
    // rings of sound coming in from the left: the note the record plays
    for (let k = 0; k < 5; k += 1) for (let q = 0; q < 300; q += 1) { const i = LN + k * 300 + q; const a = Math.PI * (0.62 + 0.76 * (q + grain(i, 85)) / 300); const r = 1.6 + k * 0.55; put(f, i, [c[0] - 3.4 + r * Math.cos(a) * -1, c[1] + 0.6 + r * Math.sin(a) * 0.9, 0], TONE.light, shards ? 0.2 : 0.8 - k * 0.12, 'light'); }
    return f;
  }

  /** A glass's grains (bowl, stem, foot) from grain at, or its shards flung onto the pool. */
  function glass(f, at, g, shards, mark = true) {
    const parts = [[600, (i) => { const z = grain(i, 71) * 2 - 1; const a = grain(i, 72) * Math.PI * 2; const q = Math.sqrt(1 - z * z); return [g.c[0] + g.bowl * q * Math.cos(a), g.c[1] + g.stem / 2 + g.bowl * 0.85 * z, g.c[2] + g.bowl * q * Math.sin(a)]; }],
      [120, (i) => [g.c[0] + (grain(i, 73) - 0.5) * 0.06, g.c[1] - g.stem / 2 + g.stem * grain(i, 74), g.c[2]]],
      [180, (i) => { const a = grain(i, 75) * Math.PI * 2; const r = g.foot * Math.sqrt(grain(i, 76)); return [g.c[0] + r * Math.cos(a), g.c[1] - g.stem / 2 - 0.03, g.c[2] + r * Math.sin(a)]; }]];
    let k = at;
    for (const [count, place] of parts) for (let q = 0; q < count; q += 1, k += 1) {
      let p = place(k);
      if (shards) { const a = grain(k, 77) * Math.PI * 2; const r = 0.3 + 1.0 * grain(k, 78); p = [g.c[0] + r * Math.cos(a), POOL_Y + 0.04, g.c[2] + 0.3 + r * 0.5 * Math.sin(a)]; }
      put(f, k, p, TONE.glass, shards ? 0.9 : 0.35, 'glass');
    }
    if (!shards && mark) markBody(f, at, k - at, 2);
    return k;
  }
  function shelf(broken = []) {
    const f = fresh(); let at = GB;
    SHELF_GLASS.forEach((g, k) => { at = glass(f, at, g, broken.includes(k)); });
    return f;
  }
  function omega(which) {
    const f = fresh(); glass(f, GB, which === 'shards' ? OMEGA_GLASS.a : OMEGA_GLASS[which], which === 'shards');
    // chalk tally marks for the glasses broken so far (they solidify as chalk tubes in ep04-film.js)
    lines(f, LN, 600, TALLY, TONE.chalk, 0.9, 'chalk'); markBody(f, LN, 600, 3);
    return f;
  }
  function lune() {
    const f = fresh(); globeSurface(f); const pts = spherePoints(4000).filter((p) => inLune(p, LUNE));
    pts.slice(0, 1600).forEach((p, k) => put(f, LN + k, onGlobe(p, GLOBE, 1.015), TONE.light, 1.0, 'light'));
    lines(f, LN + 1600, 800, LUNE_EDGES, TONE.brass, 0.9, 'brass', 0.02); markBody(f, LN + 1600, 800, 3);
    return f;
  }
  function girard() {
    const f = fresh(); globeSurface(f); const P = TRIANGLES.tilt.map(([la, lo]) => geometry.point(la, lo));
    const side = (p, a, b, w) => { const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return Math.sign(n[0] * p[0] + n[1] * p[1] + n[2] * p[2]) === Math.sign(n[0] * w[0] + n[1] * w[1] + n[2] * w[2]); };
    const inLuneAt = (p, i) => { const [a, b, c] = [P[i], P[(i + 1) % 3], P[(i + 2) % 3]]; const q = [-p[0], -p[1], -p[2]]; return (side(p, a, b, c) && side(p, a, c, b)) || (side(q, a, b, c) && side(q, a, c, b)); };
    const tones = [TONE.gold, TONE.light, TONE.ember]; let k = LN;
    for (const p of spherePoints(5000)) {
      if (k >= LN + 2400) break;
      const which = [0, 1, 2].filter((i) => inLuneAt(p, i)); if (!which.length) continue;
      const tri = inTriangle(p, P[0], P[1], P[2]) || inTriangle([-p[0], -p[1], -p[2]], P[0], P[1], P[2]);
      put(f, k, onGlobe(p, GLOBE, 1.015), tri ? TONE.chalk : tones[which[0]], tri ? 1.5 : 0.8, 'light'); k += 1;
    }
    lines(f, LN + 2400, 1200, SIDE_CIRCLES, TONE.gold, 0.9, 'gold', 0.02); markBody(f, LN + 2400, 1200, 3);
    return f;
  }

  function make(key) {
    if (key === 'dust') return dust;
    if (key === 'lune') return lune();
    if (key === 'girard') return girard();
    if (key === 'shelf') return shelf();
    if (key === 'omega:a' || key === 'omega:b' || key === 'omega:shards') return omega(key.slice(6));
    { const m = /^shelf:([0-3](?:,[0-3])*)$/.exec(key); if (m) return shelf(m[1].split(',').map(Number)); }
    if (key === 'board') { const f = fresh(); board(f); return f; }
    if (key === 'post:line') return post(false);
    if (key === 'post:circle') return post(true);
    if (key === 'par') return par();
    if (key === 'tri') return tri();
    if (key === 'arch') return arch(false);
    if (key === 'arch:open') return arch(true);
    if (key === 'saddle') return saddle();
    if (key === 'level') return level();
    if (key === 'level:equals' || key === 'level:atLeast') return level(key.slice(6));
    if (key === 'pair') return pair();
    if (key === 'cycle') return cycle();
    if (key === 'word') return word();
    if (key === 'goblet') return goblet(false);
    if (key === 'goblet:shards') return goblet(true);
    let m = /^globe:(oct|tilt|small|lines)$/.exec(key); if (m) return globe(m[1]);
    m = /^pq2:(none|equals|atLeast|lessThan|equalsOrOne)$/.exec(key); if (m) return pq2(m[1]);
    throw new RangeError(`no formation "${key}"`);
  }
  return { get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(make(key))); return cache.get(key); } };
}
