/**
 * Formations of episode 3, "Figure and ground" (pure given a glyph sampler; built once, cached by key). Every formation is
 * the whole cloud of n grains. The shapes come from js/core/geb/figure-cinema.js and the strings and numbers from
 * ep03-rigor.js, the same functions the proofs check.
 *
 * Grain map (fixed, so a grain of the figure stays a grain of the figure):
 *   [0, 3000) the figure (light; the island's sand; composites on the number line) · [3000, 6000) the ground (shadow; the
 *   sea; the primes' holes and then their wax blocks) · [6000, 8400) edges (light lines; thread in the lace, the island and
 *   the net; the sieve's iron mesh) · [8400, 9600) glass beads (the net, the test of seven) · strings written in sand take
 *   grains from 3000 on in the list and from 0 at the sieve · MU the last 300 before 10400 · the rest: dust far behind.
 * Body channels: 1 the sea's water (its grains stay as glints) · 2 thread, iron, wax · 3 glass beads.
 *
 *   createForms({ glyph, n }) -> { get(key), ...geometry the film's labels and bodies use }
 * Keys: field, cell:fig, cell:neg, cell:apart, cell:turn:A, cell:fit, tile, island, net:12, net:7, numbers:C, test:7,
 *   numbers:P, list:k, wait, sieve:pour, sieve:sort, sort:k (the hold), figfig.
 */
import { hex } from '../../core/cinema/compose.js';
import { blankForm, stamp, markBody, MATERIALS } from '../../core/cinema/materials.js';
import { cell, inside, island, puzzleTone, puzzleEdges, figureFigure } from '../../core/geb/figure-cinema.js';
import { grain } from './ep01-forms.js';
import { listed, SIEVED, SORTED, sieveSide, rectangleOf, NUMBERS, C_SET, P_SET, TILE_OPTS, SIEVE_ROWS, diagonal, DERIVED } from './ep03-rigor.js';

const C = (name) => hex(MATERIALS[name].color);
export const TONE = Object.freeze({ brass: C('brass'), light: C('light'), shadow: C('shadow'), sand: C('sand'), thread: C('thread'), water: C('water'), iron: C('iron'), gold: C('gold'), ember: C('ember'), glass: C('glass'), wax: C('wax') });

const FIG = 0; const GRD = 3000; const EA = 6000; const EB = 7200; const BEADS = 8400; const AMB = 10400; const HALF = 3000; const EDGE = 1200;
export const CELL_S = 3.8; const CY = 0.4; export const APART = 2.5;
export const TILE_N = 4; export const TILE_S = 5.6;
export const SEA_Y = -0.7; export const ISLE_S = 5.0;
const PLAIN_Y = -1.9; const LETTER_K = 300; const LET0 = 3000; const MU0 = AMB - 2 * 300;
export const LIST_MAX = 6;
export const SEED = 2; export const BUMP = 0.26; export const ISLAND_SEED = 1;
/** The number line 2..31 and the net. */
export const LINE = Object.freeze({ x0: -5.5, step: 0.38, y: -1.3 });
export const numberAt = (z) => [LINE.x0 + (z - 2) * LINE.step, LINE.y, 0];
export const NET = Object.freeze({ cols: 6, rows: 4, cell: 0.55, c: [0, 1.0, 0] });
export const BEAD_R = 0.17;
export const MESH = Object.freeze({ xs: Array.from({ length: 17 }, (_, i) => -3.2 + i * 0.4), ys: Array.from({ length: 9 }, (_, i) => -1.9 + i * 0.4), z: 0 });
export const FIGFIG = Object.freeze(figureFigure(12));
export const FF_LINE = Object.freeze({ x0: -6.0, step: 0.17, y: 0.2 });
export const ffAt = (k) => [FF_LINE.x0 + (k - 1) * FF_LINE.step, FF_LINE.y, 0];

function put(f, i, p, tone, k, mat) {
  f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
  const b = k * (0.75 + 0.5 * grain(i, 5));
  f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
  stamp(f, i, 1, mat); f.body[i] = 0;
}
/** A deterministic point inside a region of the unit square (rejection over the square, per grain). */
function pointIn(i, salt, test) {
  for (let k = 0; k < 60; k += 1) { const p = [grain(i * 61 + k, salt), grain(i * 61 + k, salt + 1)]; if (test(p)) return p; }
  return [0.5, 0.5];
}
function along(pts, u) {
  const seg = []; let total = 0;
  for (let i = 0; i + 1 < pts.length; i += 1) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(d); total += d; }
  let at = u * total;
  for (let i = 0; i < seg.length; i += 1) { if (at <= seg[i] || i === seg.length - 1) { const v = seg[i] ? Math.min(1, at / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * v, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * v]; } at -= seg[i]; }
  return pts[0];
}
const closed = (poly) => [...poly, poly[0]];
/** A polyline with k points on every side, so a tube along it keeps its corners. */
const dense = (pts, k = 16) => pts.flatMap((p, i) => (i + 1 < pts.length ? Array.from({ length: k }, (_, s) => [p[0] + ((pts[i + 1][0] - p[0]) * s) / k, p[1] + ((pts[i + 1][1] - p[1]) * s) / k]) : [p]));
function onLines(lines, u) {
  const lens = lines.map((l) => { let s = 0; for (let i = 0; i + 1 < l.length; i += 1) s += Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]); return s; });
  const total = lens.reduce((a, b) => a + b, 0); let at = u * total;
  for (let k = 0; k < lines.length; k += 1) { if (at <= lens[k] || k === lines.length - 1) return along(lines[k], lens[k] ? Math.min(1, at / lens[k]) : 0); at -= lens[k]; }
  return lines[0][0];
}
const shell = (i, c, r) => { const z = grain(i, 11) * 2 - 1; const a = grain(i, 12) * Math.PI * 2; const q = Math.sqrt(1 - z * z); return [c[0] + r * q * Math.cos(a), c[1] + r * z, c[2] + r * q * Math.sin(a)]; };

/** Bead centres in the net for z beads as x rows of y (or, with no rectangle, one row that has slipped below the net). */
export function netBeads(z) {
  const r = rectangleOf(z); const { cell: s, c } = NET;
  if (!r) return Array.from({ length: z }, (_, k) => [c[0] + (k - (z - 1) / 2) * 0.42, c[1] - NET.rows * s * 0.5 - 1.15, 0]);
  const [x, y] = r; return Array.from({ length: z }, (_, k) => [c[0] + ((k % y) - (y - 1) / 2) * s, c[1] + (Math.floor(k / y) - (x - 1) / 2) * s, 0]);
}
export const NET_LINES = Object.freeze((() => {
  const { cols, rows, cell: s, c } = NET; const w = cols * s; const h = rows * s; const out = [];
  for (let i = 0; i <= cols; i += 1) out.push([[c[0] - w / 2 + i * s, c[1] - h / 2, 0], [c[0] - w / 2 + i * s, c[1] + h / 2, 0]]);
  for (let j = 0; j <= rows; j += 1) out.push([[c[0] - w / 2, c[1] - h / 2 + j * s, 0], [c[0] + w / 2, c[1] - h / 2 + j * s, 0]]);
  return out;
})());
/** The diagonal's table: row r, column c (deep dive 1). */
export const tableAt = (r, c) => [-1.6 + c * 0.55, 2.2 - r * 0.5, 0];
export const FLIP_Y = 2.2 - 8 * 0.5 - 0.3;
/** The derivation's lines (deep dive 2): line k of a block of lines, left-aligned. */
export const lineAt = (k) => [-2.4, 2.75 - k * 0.5, 0.05];
export const BLOCK = Object.freeze({ w: 0.3, h: 0.62, d: 0.3 });
/** z beads laid in rows of d (a trial division): full rows above, the remainder in a row of its own below. */
export const testBeads = (z, d) => Array.from({ length: z }, (_, k) => [((k % d) - (d - 1) / 2) * 0.48, 1.7 - Math.floor(k / d) * 0.48, 0]);

export function createForms({ glyph, n = 12000 }) {
  if (n < AMB + 800) throw new RangeError('episode 3 needs at least 11200 grains');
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
  const C1 = cell({ seed: SEED, bump: BUMP, samples: 40 });
  const ISLE = island({ seed: ISLAND_SEED });

  const field = (() => {
    const f = blankForm(n);
    for (let i = 0; i < n; i += 1) {
      const lit = grain(i, 3) < 0.06;
      put(f, i, [(grain(i, 1) - 0.5) * 26, -5 + grain(i, 2) * 12, -3 - grain(i, 4) * 9], lit ? TONE.light : TONE.shadow, lit ? 0.35 : 0.22, lit ? 'light' : 'shadow');
    }
    return f;
  })();
  const fromField = () => ({ pos: field.pos.slice(), col: field.col.slice(), mat: field.mat.slice(), glint: field.glint.slice(), shape: field.shape.slice(), body: field.body.slice() });

  // ---- the cell ----------------------------------------------------------------------------------------------------
  const toWorld = ([u, v], { s = CELL_S, dx = 0, z = 0 } = {}) => [dx + (u - 0.5) * s, CY + (0.5 - v) * s, z];
  const rot = ([u, v], deg) => { const a = (deg * Math.PI) / 180; const x = u - 0.5; const y = v - 0.5; return [0.5 + x * Math.cos(a) - y * Math.sin(a), 0.5 + x * Math.sin(a) + y * Math.cos(a)]; };
  const figPts = Array.from({ length: HALF }, (_, j) => pointIn(FIG + j, 11, (p) => inside(C1.figure, p)));
  const grdPts = Array.from({ length: HALF }, (_, j) => pointIn(GRD + j, 13, (p) => inside(C1.ground, p)));
  function cellForm({ neg = false, dxF = 0, dxG = 0, deg = 0 } = {}) {
    const f = fromField();
    const [ft, fk, fm] = neg ? [TONE.shadow, 1.7, 'shadow'] : [TONE.light, 0.6, 'light'];
    const [gt, gk, gm] = neg ? [TONE.light, 0.6, 'light'] : [TONE.shadow, 1.7, 'shadow'];
    for (let j = 0; j < HALF; j += 1) put(f, FIG + j, toWorld(figPts[j], { dx: dxF, z: (grain(FIG + j, 17) - 0.5) * 0.08 }), ft, fk, fm);
    for (let j = 0; j < HALF; j += 1) put(f, GRD + j, toWorld(rot(grdPts[j], deg), { dx: dxG, z: (grain(GRD + j, 19) - 0.5) * 0.08 }), gt, gk, gm);
    const fo = closed(C1.figure); const go = closed(C1.ground);
    for (let j = 0; j < EDGE; j += 1) put(f, EA + j, toWorld(along(fo, (j + grain(EA + j, 21)) / EDGE), { dx: dxF, z: 0.04 }), TONE.light, 0.9, 'light');
    for (let j = 0; j < EDGE; j += 1) put(f, EB + j, toWorld(rot(along(go, (j + grain(EB + j, 23)) / EDGE), deg), { dx: dxG, z: 0.04 }), TONE.light, 0.9, 'light');
    return f;
  }

  // ---- the tessellation: every tile one shape, light and dark like a chessboard, thread on every edge -------------------
  const tileWorld = ([u, v], z = 0) => [(u - 0.5) * TILE_S, CY + (0.5 - v) * TILE_S, z];
  const TONE_AT = puzzleTone(TILE_N, TILE_OPTS);
  const EDGES = puzzleEdges(TILE_N, TILE_OPTS);
  const FRAME = dense([[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]);
  const tilePaths = EDGES.map((e) => e.map((p) => tileWorld(p, 0.06))); const tileFrame = [FRAME.map((p) => tileWorld(p, 0.06))];
  function tile() {
    const f = fromField();
    for (let j = 0; j < HALF; j += 1) put(f, FIG + j, tileWorld(pointIn(FIG + j, 31, (p) => TONE_AT(p) === 1), (grain(FIG + j, 17) - 0.5) * 0.08), TONE.light, 1.25, 'light');
    for (let j = 0; j < HALF; j += 1) put(f, GRD + j, tileWorld(pointIn(GRD + j, 33, (p) => TONE_AT(p) === 0), (grain(GRD + j, 19) - 0.5) * 0.08), TONE.shadow, 2.0, 'shadow');
    for (let j = 0; j < 2 * EDGE; j += 1) put(f, EA + j, tileWorld(onLines([...EDGES, FRAME], (j + grain(EA + j, 35)) / (2 * EDGE)), 0.06 + (grain(EA + j, 36) - 0.5) * 0.04), TONE.thread, 0.9, 'thread');
    return markBody(f, EA, 2 * EDGE, 2);
  }

  // ---- the island (horizontal); the sea's grains stay as glints on the water --------------------------------------
  const islandWorld = ([u, v], y = SEA_Y) => [(u - 0.5) * ISLE_S, y, (v - 0.5) * ISLE_S];
  const RIM = dense([[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]);
  const islandPaths = [closed(ISLE).map((p) => islandWorld(p, SEA_Y + 0.07)), RIM.map((p) => islandWorld(p, SEA_Y + 0.07))];
  function isle() {
    const f = fromField();
    for (let j = 0; j < HALF; j += 1) {
      const p = pointIn(FIG + j, 41, (q) => inside(ISLE, q)); const d = Math.hypot(p[0] - 0.5, p[1] - 0.5);
      put(f, FIG + j, islandWorld(p, SEA_Y + 0.06 + 0.5 * Math.max(0, 0.3 - d) * grain(FIG + j, 42)), TONE.sand, 0.75, 'sand');
    }
    for (let j = 0; j < HALF; j += 1) put(f, GRD + j, islandWorld(pointIn(GRD + j, 43, (q) => !inside(ISLE, q)), SEA_Y + 0.04), TONE.water, 0.32, 'water');
    const coast = closed(ISLE);
    for (let j = 0; j < EDGE; j += 1) put(f, EA + j, islandWorld(along(coast, (j + grain(EA + j, 45)) / EDGE), SEA_Y + 0.07), TONE.thread, 0.9, 'thread');
    for (let j = 0; j < EDGE; j += 1) put(f, EB + j, islandWorld(along(RIM, (j + grain(EB + j, 47)) / EDGE), SEA_Y + 0.07), TONE.thread, 0.9, 'thread');
    return markBody(f, EA, 2 * EDGE, 2);
  }

  // ---- the net, the number line, the primes cast in wax ----------------------------------------------------------
  function beads(f, centres) {
    const per = Math.floor(1200 / Math.max(12, centres.length));
    centres.forEach((c, k) => { for (let q = 0; q < per; q += 1) put(f, BEADS + k * per + q, shell(BEADS + k * per + q, c, BEAD_R), TONE.glass, 1.1, 'glass'); });
    markBody(f, BEADS, per * centres.length, 3);
  }
  function lineBase(f, { composites = 'sand', primes = 'hole' } = {}) {
    const comp = NUMBERS.filter((z) => C_SET.includes(z)); const prim = NUMBERS.filter((z) => P_SET.includes(z));
    const perC = Math.floor(HALF / comp.length); const perP = Math.floor(HALF / prim.length);
    comp.forEach((z, k) => { const c = numberAt(z); for (let q = 0; q < perC; q += 1) { const i = FIG + k * perC + q; const h = composites === 'sand' ? 0.95 : 0.12; put(f, i, [c[0] + (grain(i, 51) - 0.5) * 0.26, c[1] + grain(i, 52) * h, (grain(i, 53) - 0.5) * 0.26], TONE.sand, composites === 'sand' ? 1.3 : 0.3, 'sand'); } });
    prim.forEach((z, k) => {
      const c = numberAt(z);
      for (let q = 0; q < perP; q += 1) {
        const i = GRD + k * perP + q;
        if (primes === 'wax') put(f, i, [c[0] + (grain(i, 54) - 0.5) * BLOCK.w, c[1] + grain(i, 55) * BLOCK.h, (grain(i, 56) - 0.5) * BLOCK.d], TONE.wax, 0.4, 'wax');
        else { const a = grain(i, 57) * Math.PI * 2; put(f, i, [c[0] + 0.13 * Math.cos(a), c[1] + 0.02, 0.13 * Math.sin(a)], TONE.shadow, 2.6, 'shadow'); }
      }
      if (primes === 'wax') markBody(f, GRD + k * perP, perP, 2);
    });
    for (let j = 0; j < EDGE; j += 1) put(f, EA + j, [LINE.x0 - 0.3 + (grain(EA + j, 58)) * (NUMBERS.length * LINE.step + 0.3), LINE.y - 0.05, 0], TONE.light, 0.35, 'light');
    markBody(f, EA, EDGE, 1); // the line of light solidifies into the stone ledge the numbers rest on (ep03-film.js)
    return f;
  }
  function net(z) {
    const f = fromField();
    for (let j = 0; j < 2 * EDGE; j += 1) { const p = onLines(NET_LINES.map((l) => l.map(([x, y]) => [x, y])), (j + grain(EA + j, 61)) / (2 * EDGE)); put(f, EA + j, [p[0], p[1], 0], TONE.thread, 0.8, 'thread'); }
    markBody(f, EA, 2 * EDGE, 2); beads(f, netBeads(z));
    return f;
  }

  // ---- strings in sand -------------------------------------------------------------------------------------------
  function plain() {
    const f = fromField();
    for (let i = 0; i < AMB; i += 1) put(f, i, [(grain(i, 51) - 0.5) * 16, PLAIN_Y + (grain(i, 52) - 0.5) * 0.06, 2.5 - grain(i, 53) * 8], TONE.sand, 0.22, 'sand');
    return f;
  }
  function write(f, at, s, c, { h = 0.75, adv = 0.56, tone = TONE.sand, k = 1.1, mat = 'sand', per = LETTER_K } = {}) {
    [...s].forEach((ch, i) => {
      const pts = letter(ch, per, h, 70 + i); const x = c[0] + (i - (s.length - 1) / 2) * adv;
      for (let j = 0; j < per; j += 1) put(f, at + j, [x + pts[j * 3], c[1] + pts[j * 3 + 1], c[2] + pts[j * 3 + 2]], tone, k, mat);
      at += per;
    });
    return at;
  }
  const listRows = (r) => [r < 3 ? -2.9 : 2.9, 1.9 - (r % 3) * 1.2, 0];
  function list(k, withMU = false) {
    const f = plain(); let at = LET0;
    listed(Math.max(k, LIST_MAX)).forEach((s, r) => {
      if (r < k) { at = write(f, at, s, listRows(r)); return; }
      for (let j = 0; j < s.length * LETTER_K; j += 1) { const c = listRows(r); put(f, at + j, [c[0] + (grain(at + j, 55) - 0.5) * 2.4, PLAIN_Y + 0.02, c[2] + (grain(at + j, 56) - 0.5) * 0.8], TONE.sand, 0.3, 'sand'); }
      at += s.length * LETTER_K;
    });
    if (withMU) write(f, MU0, 'MU', [5.4, 0.9, -0.4], { tone: TONE.shadow, k: 3.2, mat: 'shadow', per: 300 });
    return f;
  }

  // ---- the sieve: strings poured, sorted through or kept; in the hold, the learner's sorting ---------------------------
  function sieveSpots(sorted, strings = SIEVED) {
    if (!sorted) return strings.map((s, i) => [-3.15 + i * 0.9, 2.55 + (i % 2) * 0.55, 0.9]);
    const through = strings.filter((s) => sieveSide(s) === 'through'); const stays = strings.filter((s) => sieveSide(s) === 'stays');
    return strings.map((s) => { const side = sieveSide(s); const row = side === 'through' ? through : stays; const k = row.indexOf(s); return side === 'through' ? [-2.4 + k * 1.6, -0.7, -1.4] : [-2.4 + k * 1.6, -1.35, 1.4]; });
  }
  function meshAndFloor(f) {
    for (let i = 0; i < AMB; i += 1) if (i < EA || i >= EB + EDGE) put(f, i, [(grain(i, 61) - 0.5) * 11, -2.2 + (grain(i, 62) - 0.5) * 0.05, 3.2 - grain(i, 63) * 6.4], TONE.sand, 0.2, 'sand');
    const lines = [...MESH.xs.map((x) => [[x, MESH.ys[0]], [x, MESH.ys.at(-1)]]), ...MESH.ys.map((y) => [[MESH.xs[0], y], [MESH.xs.at(-1), y]])];
    for (let j = 0; j < 2 * EDGE; j += 1) { const p = onLines(lines, (j + grain(EA + j, 65)) / (2 * EDGE)); put(f, EA + j, [p[0], p[1], MESH.z + (grain(EA + j, 66) - 0.5) * 0.03], TONE.iron, 0.8, 'iron'); }
    markBody(f, EA, 2 * EDGE, 2);
  }
  function sieve(sorted) {
    const f = fromField(); meshAndFloor(f);
    const spots = sieveSpots(sorted); let at = 0;
    SIEVED.forEach((s, i) => { const lit = !sorted || sieveSide(s) === 'through'; at = write(f, at, s, spots[i], { h: 0.5, adv: 0.36, tone: lit ? TONE.sand : TONE.ember, k: lit ? 1.2 : 1.0, per: 150 }); });
    return markBody(f, 0, at, 3); // the letters hand over to cast text (ep03-film.js)
  }
  /** The hold after k strings are sorted: those placed on their sides, string k waiting above the mesh, the rest hidden. */
  const SORT_ABOVE = [0.4, 1.2, 1.8];
  function sortSpots(k) {
    const done = SORTED.slice(0, k); const through = done.filter((s) => sieveSide(s) === 'through'); const stays = done.filter((s) => sieveSide(s) === 'stays');
    return SORTED.map((s, i) => {
      if (i === k) return SORT_ABOVE;
      if (i > k) return null;
      const side = sieveSide(s); const row = side === 'through' ? through : stays; const j = row.indexOf(s);
      return side === 'through' ? [-2.4 + j * 1.6, -0.7, -1.4] : [-2.4 + j * 1.6, -1.35, 1.4];
    });
  }
  function sort(k) {
    const f = fromField(); meshAndFloor(f); const spots = sortSpots(k); let at = 0;
    SORTED.forEach((s, i) => {
      const c = spots[i];
      if (!c) { at += s.length * 120; return; }
      const lit = i === k || sieveSide(s) === 'through';
      at = write(f, at, s, c, { h: i === k ? 0.62 : 0.46, adv: i === k ? 0.46 : 0.32, tone: i === k ? TONE.light : lit ? TONE.sand : TONE.ember, k: 1.2, per: 120 });
    });
    return markBody(f, 0, at, 3);
  }

  // ---- the figure-figure sequence on a line: R as light, its steps (the numbers it skips) as shadow ------------------
  function figfig() {
    const f = fromField(); const { R, S } = FIGFIG; const top = R.at(-1);
    const perR = Math.floor(HALF / R.length); const skipped = []; for (let k = 1; k <= top; k += 1) if (!R.includes(k)) skipped.push(k);
    const perS = Math.floor(HALF / skipped.length);
    R.forEach((r, k) => { const c = ffAt(r); for (let q = 0; q < perR; q += 1) { const i = FIG + k * perR + q; put(f, i, shell(i, c, 0.08 * Math.cbrt(grain(i, 71))), TONE.light, 1.3, 'light'); } });
    skipped.forEach((s, k) => { const c = ffAt(s); for (let q = 0; q < perS; q += 1) { const i = GRD + k * perS + q; put(f, i, [c[0] + (grain(i, 72) - 0.5) * 0.1, c[1] - 0.05 - grain(i, 73) * 0.25, 0], TONE.shadow, 2.0, 'shadow'); } });
    // the arcs: each step of R drawn as an arc above, its length one of the skipped numbers
    const arcs = R.slice(0, -1).map((r, k) => Array.from({ length: 17 }, (_, j) => { const u = j / 16; const a = ffAt(r); const b = ffAt(R[k + 1]); return [a[0] + (b[0] - a[0]) * u, a[1] + 0.12 + 0.18 * Math.sqrt(S[k]) * Math.sin(Math.PI * u), 0]; }));
    for (let j = 0; j < 2 * EDGE; j += 1) { const p = onLines(arcs.map((l) => l.map(([x, y]) => [x, y])), (j + grain(EA + j, 74)) / (2 * EDGE)); put(f, EA + j, [p[0], p[1], 0], TONE.gold, 0.7, 'light'); }
    return f;
  }

  function table(flip) {
    const f = fromField(); const s = 0.55;
    const lines = []; for (let c = 0; c <= 8; c += 1) lines.push([[-1.6 + (c - 0.5) * s, 2.2 + 0.25], [-1.6 + (c - 0.5) * s, 2.2 - 7.5 * 0.5]]);
    for (let r = 0; r <= 8; r += 1) lines.push([[-1.6 - 0.5 * s, 2.2 + 0.25 - r * 0.5], [-1.6 + 7.5 * s, 2.2 + 0.25 - r * 0.5]]);
    for (let j = 0; j < 2 * EDGE; j += 1) { const p = onLines(lines, (j + grain(EA + j, 91)) / (2 * EDGE)); put(f, EA + j, [p[0], p[1], 0], TONE.thread, 0.7, 'thread'); }
    markBody(f, EA, 2 * EDGE, 2);
    let at = FIG;
    SIEVE_ROWS.forEach((row, r) => { for (let c = 0; c < 8; c += 1) if (row.has(c)) { const ctr = tableAt(r, c); const on = flip && r === c; for (let q = 0; q < 40; q += 1) put(f, at + q, shell(at + q, ctr, 0.1), on ? TONE.gold : TONE.light, on ? 1.5 : 1.0, 'light'); at += 40; } });
    if (flip) {
      const D = diagonal(SIEVE_ROWS); at = GRD;
      for (let c = 0; c < 8; c += 1) { const ctr = [tableAt(0, c)[0], FLIP_Y, 0]; const ring = !D[c]; for (let q = 0; q < 60; q += 1) { const i = at + q; const a = (q / 60) * Math.PI * 2; put(f, i, ring ? [ctr[0] + 0.12 * Math.cos(a), ctr[1] + 0.12 * Math.sin(a), 0] : shell(i, ctr, 0.12), ring ? TONE.shadow : TONE.gold, ring ? 2.0 : 1.6, 'light'); } at += 60; }
      for (let c = 0; c < 8; c += 1) { const ctr = tableAt(c, c); for (let q = 0; q < 50; q += 1) { const i = at + q; const a = (q / 50) * Math.PI * 2; put(f, i, [ctr[0] + 0.21 * Math.cos(a), ctr[1] + 0.21 * Math.sin(a), 0.02], TONE.gold, 1.1, 'light'); } at += 50; }
    }
    return f;
  }
  /** Lines of the derivation of P----- (from line a to b), with the number line below; letters hand over to brass text. */
  function derivation(a, b) {
    const f = lineBase(fromField(), { composites: 'sand', primes: 'hole' }); let at = BEADS; const per = 18;
    DERIVED.slice(a, b).forEach(({ line }, k) => {
      const c = lineAt(k);
      [...line].forEach((ch, i) => { const pts = letter(ch, per, 0.34, 30 + i); const x = c[0] + i * 0.21; for (let j = 0; j < per; j += 1) put(f, at + j, [x + pts[j * 3], c[1] + pts[j * 3 + 1], c[2]], TONE.brass, 1.0, 'brass'); at += per; });
    });
    return markBody(f, BEADS, at - BEADS, 3);
  }

  function make(key) {
    if (key === 'field') return field;
    if (key === 'diag:table') return table(false);
    if (key === 'diag:flip') return table(true);
    if (key === 'deriv:dnd') return derivation(0, 4);
    if (key === 'deriv:climb') return derivation(4, 11);
    if (key === 'cell:fig') return cellForm();
    if (key === 'cell:neg') return cellForm({ neg: true });
    if (key === 'cell:apart') return cellForm({ dxF: -APART, dxG: APART });
    if (key === 'cell:fit') return cellForm({ dxF: -APART, dxG: -APART, deg: 180 });
    if (key === 'tile') return tile();
    if (key === 'island') return isle();
    if (key === 'numbers:C') return lineBase(fromField());
    if (key === 'numbers:P') return lineBase(fromField(), { composites: 'dim', primes: 'wax' });
    if (key === 'test:7') { const f = lineBase(fromField(), { composites: 'dim', primes: 'hole' }); beads(f, Array.from({ length: 7 }, (_, k) => [(k - 3) * 0.48, 1.0, 0])); return f; }
    if (key === 'wait') return list(LIST_MAX, true);
    if (key === 'sieve:pour') return sieve(false);
    if (key === 'sieve:sort') return sieve(true);
    if (key === 'figfig') return figfig();
    let m = /^cell:turn:(\d+)$/.exec(key); if (m) return cellForm({ dxF: -APART, dxG: APART, deg: +m[1] });
    m = /^list:(\d+)$/.exec(key); if (m) return list(+m[1]);
    m = /^net:(\d+)$/.exec(key); if (m) return net(+m[1]);
    m = /^sort:(\d+)$/.exec(key); if (m) return sort(+m[1]);
    m = /^test:7:(\d)$/.exec(key); if (m) { const f = lineBase(fromField(), { composites: 'dim', primes: 'hole' }); beads(f, testBeads(7, +m[1])); return f; }
    throw new RangeError(`no formation "${key}"`);
  }

  const centroid = (pts) => pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
  return {
    get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(make(key))); return cache.get(key); },
    toWorld, tileWorld, islandWorld, tilePaths, tileFrame, islandPaths, listRows, sieveSpots, sortSpots, MESH,
    figureCentre: toWorld(centroid(figPts)), groundCentre: toWorld(centroid(grdPts)), curveMid: toWorld(C1.curve[Math.floor(C1.curve.length / 2)]),
    island: ISLE,
  };
}
