/**
 * Formations of episode 5, "Recursion" (pure given a glyph sampler; built once, cached by key). Every formation is the
 * whole cloud of n grains. The network, the walk of the reading and its stack come from ep05-rigor.js (network B of lesson
 * 4, read by js/core/geb/rtn.js), the same functions the proofs check.
 *
 * Grain map by formation:
 *   dolls: [0, 4500) five glass dolls (900 each) · [4500, 4800) the stone pebble
 *   tunnel: [0, 1500) the glass mirror · [1500, 7800) fourteen receding frames of light
 *   brackets: [0, 1200) the string · [1200, 4800) gold arcs pairing each bracket with its partner
 *   networks: [0, 3600) stone rooms (3 levels x 4 x 300) · [3600, 6300) brass corridors · [6300, 7300) call links of light ·
 *     [7400, 7600) the gold bead · [7600, 8800) brass bowls (stack) or [7600, 9400) the thread
 *   the rest: dust far behind.
 * Body channels: 1 rooms, pebble · 2 dolls, corridors, the mirror · 3 bead, bowls, thread.
 *
 *   createForms({ glyph, n }) -> { get(key) }   and the geometry below, shared with the film
 * Keys: dust, dolls:k (1..5), pebble, tunnel, brackets, net:1, net:3, stack, thread.
 */
import { hex } from '../../core/cinema/compose.js';
import { blankForm, stamp, markBody, MATERIALS } from '../../core/cinema/materials.js';
import { rtn } from '../../core/geb/index.js';
import { grain } from './ep01-forms.js';
import { GRAMMAR, INPUT, walk, SPRING, springTop, bowlHeight, fiboCalls, fiboForward, G, FM, Q, TREE, CUT } from './ep05-rigor.js';

const C = (name) => hex(MATERIALS[name].color);
export const TONE = Object.freeze({ leaf: C('leaf'), ember: C('ember'), glass: C('glass'), stone: C('stone'), brass: C('brass'), gold: C('gold'), light: C('light'), thread: C('thread'), shadow: C('shadow') });

// ---- dolls -----------------------------------------------------------------------------------------------------
const FLOOR_Y = -1.0;
export const DOLLS = Object.freeze((() => {
  const out = []; let x = -3.6; let prev = 0;
  for (let k = 0; k < 5; k += 1) { const r = 0.9 * 0.74 ** k; if (k) x += prev + r + 0.45; out.push(Object.freeze({ x, r, body: [x, FLOOR_Y + r, 0], head: [x, FLOOR_Y + 2 * r + 0.5 * r, 0], hr: 0.55 * r })); prev = r; }
  return out;
})());
export const PEBBLE = Object.freeze({ r: 0.2, c: [DOLLS[4].x + DOLLS[4].r + 0.2 + 0.45, FLOOR_Y + 0.2, 0] });

// ---- the network and its copies ------------------------------------------------------------------------------
export const LEVELS = Object.freeze([{ s: 1, y: 2.0, x0: -1.0 }, { s: 0.62, y: 0.05, x0: 0.9 }, { s: 0.42, y: -1.5, x0: 2.3 }].map(Object.freeze));
export const roomPos = (d, i) => { const L = LEVELS[d - 1]; return [L.x0 + (i - 1.5) * 2.3 * L.s, L.y, 0]; };
const ROOM_R = 0.36;
/** The corridors of network B at a level: [{ from, to, label, path }] (arcs 1 -> 3 bow over, 3 -> 1 under). */
export function corridors(d) {
  const L = LEVELS[d - 1]; const r = ROOM_R * L.s;
  return GRAMMAR.networks.B.arcs.map((a) => {
    const p = roomPos(d, a.from); const q = roomPos(d, a.to); const dir = Math.sign(q[0] - p[0]);
    const bow = a.from === 1 && a.to === 3 ? 0.7 * L.s : a.from === 3 && a.to === 1 ? -0.7 * L.s : 0;
    const path = Array.from({ length: 13 }, (_, k) => {
      const u = k / 12; const x = p[0] + dir * r + (q[0] - p[0] - 2 * dir * r) * u;
      return [x, L.y + bow * Math.sin(Math.PI * u) + (bow ? Math.sign(bow) * r * Math.sin(Math.PI * u) : 0), 0];
    });
    return { ...a, path };
  });
}
/** The call link from level d's B corridor down to level d + 1's first room, and the way back up from its last room. */
export const links = (d) => {
  const b = corridors(d).find((c) => c.label === 'B').path[6]; const s = roomPos(d + 1, 0); const e = roomPos(d + 1, 3); const back = roomPos(d, 2);
  return [[b, [b[0], (b[1] + s[1]) / 2, 0], [s[0], s[1] + ROOM_R * LEVELS[d].s, 0]], [[e[0], e[1] + ROOM_R * LEVELS[d].s, 0], [e[0] + 0.2, (e[1] + back[1]) / 2, 0], [back[0], back[1] - ROOM_R * LEVELS[d - 1].s, 0]]];
};
export const TRACE = Object.freeze(rtn.parse(GRAMMAR, rtn.tokens(INPUT)).trace);
export const WALK = Object.freeze(walk(TRACE));
export const STACKS = Object.freeze(rtn.stacks(TRACE));
/** Where the bead stands after move k: just above its room. */
export const beadSpot = (k) => { const w = WALK[Math.max(0, Math.min(WALK.length - 1, k))]; const p = roomPos(w.depth, w.state); return [p[0], p[1] + 0.52 * LEVELS[w.depth - 1].s, 0.15]; };
export const THREAD_PATH = Object.freeze(WALK.map((_, k) => { const p = beadSpot(k); return [p[0], p[1] - 0.12, 0.22 + 0.012 * k]; }));
export const BOWLS = Object.freeze({ x: 5.0, step: SPRING.step, radius: 0.62, depth: 0.32 });
/** The coil of the spring under k bowls: seven turns from the floor to the spring's top. */
export const springPath = (k) => Array.from({ length: 113 }, (_, i) => { const u = i / 112; const a = u * Math.PI * 2 * 7; return [BOWLS.x + 0.42 * Math.cos(a), SPRING.base + (springTop(k) - BOWLS.depth - SPRING.base) * u, 0.42 * Math.sin(a)]; });
export const MIRROR = Object.freeze({ pos: [0, 0.2, 0.3], size: [4.4, 3.2, 0.12] });

// ---- recursive sequences ----------------------------------------------------------------------------------------------
/** The tree of calls of FIBO(5), laid out: leaves left to right, each inner call above the middle of its two. */
export const FIBO_TREE = Object.freeze((() => {
  const nodes = []; const edges = []; let leaf = 0;
  const place = (t, depth) => {
    const kids = t.kids.map((k) => place(k, depth + 1));
    const x = kids.length ? (kids[0].x + kids[1].x) / 2 : -2.4 + 1.2 * leaf++;
    const node = { n: t.n, value: t.value, depth, x, y: 2.3 - depth * 1.15, base: !kids.length };
    nodes.push(node); for (const k of kids) edges.push([[x, node.y, 0], [k.x, k.y, 0]]);
    return node;
  };
  place(fiboCalls(5), 0);
  return { nodes, edges };
})());
export const FIBO_ROW = Object.freeze(fiboForward(8).map((v, i) => [-3.85 + i * 1.1, -1.0, 0]));
/** Diagram G for 1..34: n hangs from G(n); the root 1 at the bottom, each level ordered left to right. */
export const DIAGRAM_G = Object.freeze((() => {
  const N = 34; const depth = [0, 0];
  for (let n = 2; n <= N; n += 1) depth[n] = depth[G(n)] + 1;
  const levels = new Map(); for (let n = 1; n <= N; n += 1) { if (!levels.has(depth[n])) levels.set(depth[n], []); levels.get(depth[n]).push(n); }
  const pos = {};
  for (const [d, ns] of levels) ns.forEach((n, i) => { pos[n] = [(i - (ns.length - 1) / 2) * Math.min(1.1, 8.4 / ns.length), -2.3 + d * 0.78, 0]; });
  const edges = []; for (let n = 2; n <= N; n += 1) { const a = pos[G(n)]; const b = pos[n]; edges.push([a, [a[0] * 0.6 + b[0] * 0.4, a[1] * 0.5 + b[1] * 0.5 + 0.08, 0], b]); }
  return { pos, edges, N };
})());
/** Where each bracket of the film's string stands (the brackets scene). */
export const BRACKET_X = Object.freeze([...INPUT].map((_, i) => (i - (INPUT.length - 1) / 2) * 0.62));
/** The look-ahead tree laid out (deep dive 1): leaves left to right, each move above the middle of its replies. */
export function layoutTree(tree) {
  const nodes = []; const edges = []; let leaf = 0;
  const go = (t, depth) => {
    const kids = t.kids.map((k) => go(k, depth + 1));
    const x = kids.length ? kids.reduce((a, k) => a + k.x, 0) / kids.length : -3.0 + 1.5 * leaf++;
    const node = { x, y: 2.5 - depth * 1.35, depth, value: t.value, move: t.move, floor: !kids.length };
    nodes.push(node); for (const k of kids) edges.push([[x, node.y, 0], [(x + k.x) / 2, (node.y + k.y) / 2 + 0.1, 0], [k.x, k.y, 0]]);
    return node;
  };
  go(tree, 0); return { nodes, edges };
}
export const TREE_LAYOUT = Object.freeze(layoutTree(TREE)); export const CUT_LAYOUT = Object.freeze(layoutTree(CUT));
/** The stone steps of the depth parameter (deep dive 1): one step per level still to look. */
export const STEPS = Object.freeze([0, 1, 2].map((k) => ({ pos: [2.2 + k * 0.6, -1.9 + k * 0.4, 0], size: [0.6, 0.4 + k * 0.8, 0.6] })));
export const QX = (n) => -6.2 + n * 0.155; export const QY = (q) => -2.2 + q * 0.085;
export const FMX = (n) => -5.4 + n * 0.54; export const FMY = (v) => -2.1 + v * 0.34;

function put(f, i, p, tone, k, mat) {
  f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
  const b = k * (0.75 + 0.5 * grain(i, 5));
  f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
  stamp(f, i, 1, mat); f.body[i] = 0;
}
const shell = (i, c, r, salt = 11) => { const z = grain(i, salt) * 2 - 1; const a = grain(i, salt + 1) * Math.PI * 2; const q = Math.sqrt(1 - z * z); return [c[0] + r * q * Math.cos(a), c[1] + r * z, c[2] + r * q * Math.sin(a)]; };

export function createForms({ glyph, n = 12000 }) {
  if (n < 10000) throw new RangeError('episode 5 needs at least 10000 grains');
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
  function along(f, at, count, polys, tone, k, mat, thick = 0.03) {
    const lens = polys.map((p) => { let s = 0; for (let i = 0; i + 1 < p.length; i += 1) s += Math.hypot(...p[i + 1].map((x, d) => x - p[i][d])); return s; });
    const total = lens.reduce((a, b) => a + b, 0);
    for (let j = 0; j < count; j += 1) {
      let u = ((j + grain(at + j, 21)) / count) * total; let q = 0;
      while (q < polys.length - 1 && u > lens[q]) { u -= lens[q]; q += 1; }
      const p = polys[q]; let i = 0; let seg = 0;
      for (; i + 1 < p.length; i += 1) { seg = Math.hypot(...p[i + 1].map((x, d) => x - p[i][d])); if (u <= seg || i + 2 === p.length) break; u -= seg; }
      const v = seg ? Math.min(1, u / seg) : 0; const b = p[Math.min(i + 1, p.length - 1)];
      put(f, at + j, [p[i][0] + (b[0] - p[i][0]) * v + (grain(at + j, 22) - 0.5) * thick, p[i][1] + (b[1] - p[i][1]) * v + (grain(at + j, 23) - 0.5) * thick, p[i][2] + (b[2] - p[i][2]) * v + (grain(at + j, 24) - 0.5) * thick], tone, k, mat);
    }
    return at + count;
  }

  function dolls(k, pebbleOut = false) {
    const f = fresh();
    DOLLS.forEach((d, j) => {
      const home = j < k ? d : DOLLS[k - 1]; const s = j < k ? 1 : 0.35; // a doll not yet out waits inside the last one out
      for (let q = 0; q < 900; q += 1) { const i = j * 900 + q; const head = q >= 620; put(f, i, shell(i, head ? home.head : home.body, (head ? home.hr : home.r) * s), TONE.glass, 0.45, 'glass'); }
    });
    markBody(f, 0, 4500, 2);
    const home = pebbleOut ? PEBBLE.c : DOLLS[k - 1].body; const r = pebbleOut ? PEBBLE.r : 0.12;
    for (let q = 0; q < 300; q += 1) { const i = 4500 + q; put(f, i, shell(i, home, r * Math.cbrt(grain(i, 13))), TONE.stone, 0.9, 'stone'); }
    return markBody(f, 4500, 300, 1);
  }

  function tunnel() {
    const f = fresh(); const [w, h] = MIRROR.size;
    for (let q = 0; q < 1500; q += 1) put(f, q, [MIRROR.pos[0] + (grain(q, 31) - 0.5) * w, MIRROR.pos[1] + (grain(q, 32) - 0.5) * h, MIRROR.pos[2]], TONE.glass, 0.3, 'glass');
    markBody(f, 0, 1500, 2);
    for (let k = 1; k <= 14; k += 1) {
      const s = 0.85 ** k; const z = -0.75 * k; const hw = (w / 2) * s; const hh = (h / 2) * s; const c = [0, MIRROR.pos[1], z];
      const sq = [[c[0] - hw, c[1] - hh, z], [c[0] + hw, c[1] - hh, z], [c[0] + hw, c[1] + hh, z], [c[0] - hw, c[1] + hh, z], [c[0] - hw, c[1] - hh, z]];
      along(f, 1500 + (k - 1) * 450, 450, [sq], TONE.light, 1.1 * (0.92 ** k), 'light', 0.03);
    }
    return f;
  }

  function brackets() {
    const f = fresh(); const adv = 0.62; const xs = [...INPUT].map((_, i) => (i - (INPUT.length - 1) / 2) * adv);
    [...INPUT].forEach((ch, i) => { const pts = letter(ch, 150, 1.1, 40 + i); for (let j = 0; j < 150; j += 1) put(f, i * 150 + j, [xs[i] + pts[j * 3], 0.9 + pts[j * 3 + 1], pts[j * 3 + 2]], TONE.light, 1.2, 'light'); });
    const pairs = []; const open = [];
    [...INPUT].forEach((ch, i) => { if (ch === '(') open.push(i); else pairs.push([open.pop(), i, open.length + 1]); });
    const arcs = pairs.map(([a, b, d]) => Array.from({ length: 17 }, (_, k) => { const u = k / 16; return [xs[a] + (xs[b] - xs[a]) * u, 0.1 - (0.25 + 0.32 * (4 - d)) * Math.sin(Math.PI * u), 0]; }));
    along(f, 1200, 3600, arcs, TONE.gold, 0.9, 'light', 0.03);
    return markBody(f, 0, 1200, 1); // the brackets hand over to brass text (ep05-film.js)
  }

  function network(levels, extra) {
    const f = fresh();
    for (let d = 1; d <= 3; d += 1) {
      if (d > levels) continue;
      const L = LEVELS[d - 1];
      for (let i = 0; i < 4; i += 1) { const c = roomPos(d, i); for (let q = 0; q < 300; q += 1) { const g = (d - 1) * 1200 + i * 300 + q; const a = grain(g, 41) * Math.PI * 2; const r = ROOM_R * L.s * Math.sqrt(grain(g, 42)); put(f, g, [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), (grain(g, 43) - 0.5) * 0.1], TONE.stone, i === 3 ? 0.9 : 0.65, 'stone'); } }
      markBody(f, (d - 1) * 1200, 1200, 1);
      along(f, 3600 + (d - 1) * 900, 900, corridors(d).map((c) => c.path), TONE.brass, 0.8, 'brass', 0.03); markBody(f, 3600 + (d - 1) * 900, 900, 1);
      if (d < levels) along(f, 6300 + (d - 1) * 500, 500, links(d), TONE.light, 0.7, 'light', 0.025);
    }
    // the bead's grains wait inside the first room's stone, so nothing of them shows while the gold bead is solid
    const b = roomPos(1, 0); for (let q = 0; q < 200; q += 1) put(f, 7400 + q, shell(7400 + q, [b[0], b[1], -0.09], 0.08), TONE.gold, 0.6, 'brass');
    markBody(f, 7400, 200, 2);
    if (extra === 'stack') {
      for (let k = 0; k < 3; k += 1) { const c = [BOWLS.x, bowlHeight(k, 3), 0]; for (let q = 0; q < 400; q += 1) { const i = 7600 + k * 400 + q; const a = Math.PI * (1 + grain(i, 51)); const ph = grain(i, 52) * Math.PI * 2; put(f, i, [c[0] + BOWLS.radius * Math.cos(a) * Math.cos(ph), c[1] + BOWLS.depth * Math.sin(a), BOWLS.radius * Math.cos(a) * Math.sin(ph)], TONE.brass, 0.8, 'brass'); } }
      markBody(f, 7600, 1200, 3);
      along(f, 8800, 600, [springPath(3)], TONE.brass, 0.8, 'brass', 0.02); markBody(f, 8800, 600, 3);
    }
    if (extra === 'thread') { along(f, 7600, 1800, [THREAD_PATH], TONE.thread, 0.9, 'thread', 0.03); markBody(f, 7600, 1800, 3); }
    return f;
  }

  function fibo(which) {
    const f = fresh();
    if (which === 'tree') {
      FIBO_TREE.nodes.forEach((nd, k) => { for (let q = 0; q < 300; q += 1) { const i = k * 300 + q; put(f, i, shell(i, [nd.x, nd.y, 0], nd.base ? 0.2 : 0.26), nd.base ? TONE.stone : TONE.glass, nd.base ? 0.9 : 0.5, nd.base ? 'stone' : 'glass'); } });
      FIBO_TREE.nodes.forEach((nd, k) => markBody(f, k * 300, 300, nd.base ? 1 : 2));
      along(f, 3000, 2400, FIBO_TREE.edges, TONE.brass, 0.8, 'brass', 0.02); markBody(f, 3000, 2400, 3);
      return f;
    }
    FIBO_ROW.forEach((c, k) => { for (let q = 0; q < 300; q += 1) { const i = k * 300 + q; const floor = k < 2; put(f, i, shell(i, c, floor ? 0.2 : 0.26), floor ? TONE.stone : TONE.glass, floor ? 0.9 : 0.5, floor ? 'stone' : 'glass'); } markBody(f, k * 300, 300, k < 2 ? 1 : 2); });
    const arcs = FIBO_ROW.slice(2).flatMap((c, k) => [FIBO_ROW[k], FIBO_ROW[k + 1]].map((a) => Array.from({ length: 9 }, (_, j) => { const u = j / 8; return [a[0] + (c[0] - a[0]) * u, a[1] + 0.4 + 0.5 * Math.sin(Math.PI * u) * (1 + (c[0] - a[0]) / 3), 0]; })));
    along(f, 3000, 2400, arcs, which === 'lucas' ? TONE.ember : TONE.gold, 0.6, 'light', 0.02);
    return f;
  }
  function diagramG() {
    const f = fresh(); const { pos, edges, N } = DIAGRAM_G;
    for (let n = 1; n <= N; n += 1) for (let q = 0; q < 70; q += 1) { const i = n * 70 + q; put(f, i, shell(i, pos[n], 0.09), TONE.gold, 1.1, 'light'); }
    along(f, 3000, 4000, edges, C('leaf'), 0.8, 'leaf', 0.02); markBody(f, 3000, 4000, 3);
    return f;
  }
  function married() {
    const f = fresh();
    for (let n = 0; n <= 20; n += 1) for (const [k, v, tone] of [[0, FM.F[n], TONE.gold], [1, FM.M[n], TONE.light]]) for (let q = 0; q < 90; q += 1) { const i = (n * 2 + k) * 90 + q; put(f, i, shell(i, [FMX(n) + (k ? 0.1 : -0.1), FMY(v), 0], 0.08), tone, 1.2, 'light'); }
    const step = (arr, dx) => Array.from({ length: 21 }, (_, n) => [FMX(n) + dx, FMY(arr[n]), 0]);
    along(f, 4000, 2000, [step(FM.F, -0.1)], TONE.gold, 0.5, 'light', 0.02); along(f, 6000, 2000, [step(FM.M, 0.1)], TONE.light, 0.5, 'light', 0.02);
    return f;
  }
  function qseq() {
    const f = fresh(); const per = Math.floor(8800 / 80);
    for (let n = 1; n <= 80; n += 1) for (let q = 0; q < per; q += 1) { const i = (n - 1) * per + q; { const top = q < per * 0.55; put(f, i, top ? [QX(n) + (grain(i, 91) - 0.5) * 0.1, QY(Q[n]) + (grain(i, 92) - 0.5) * 0.1, 0] : [QX(n) + (grain(i, 91) - 0.5) * 0.02, QY(0) + (QY(Q[n]) - QY(0)) * grain(i, 92), 0], top ? TONE.gold : TONE.light, top ? 1.2 : 0.35, 'light'); } }
    return f;
  }

  function lookTree(layout, steps) {
    const f = fresh();
    layout.nodes.forEach((nd, k) => { for (let q = 0; q < 200; q += 1) { const i = k * 200 + q; put(f, i, shell(i, [nd.x, nd.y, 0], nd.floor ? 0.18 : 0.22), nd.floor ? TONE.stone : TONE.glass, nd.floor ? 0.9 : 0.5, nd.floor ? 'stone' : 'glass'); } markBody(f, k * 200, 200, nd.floor ? 1 : 2); });
    along(f, 3000, 2400, layout.edges, TONE.leaf, 0.8, 'leaf', 0.02); markBody(f, 3000, 2400, 3);
    if (steps) STEPS.forEach((st, k) => { for (let q = 0; q < 300; q += 1) { const i = 6000 + k * 300 + q; put(f, i, [st.pos[0] + (grain(i, 93) - 0.5) * st.size[0], st.pos[1] + (grain(i, 94) - 0.5) * st.size[1], (grain(i, 95) - 0.5) * st.size[2]], TONE.stone, 0.6, 'stone'); } markBody(f, 6000 + k * 300, 300, 1); });
    return f;
  }
  /** Bowls on the spring for a piece's keys (deep dive 2), their letters, and the score as a thread above. */
  function keys() {
    const f = network(1, 'stack');
    for (let i = 0; i < 3600; i += 1) put(f, i, dust.pos.subarray(i * 3, i * 3 + 3), TONE.shadow, 0.2, 'shadow'); // the network stays out of this piece
    for (let i = 3600; i < 7600; i += 1) { f.body[i] = 0; put(f, i, dust.pos.subarray(i * 3, i * 3 + 3), TONE.shadow, 0.2, 'shadow'); }
    ['G', 'D', 'A'].forEach((ch, k) => { const pts = letter(ch, 200, 0.4, 20 + k); const c = [BOWLS.x, bowlHeight(k, 3) + 0.08, BOWLS.radius + 0.05]; for (let j = 0; j < 200; j += 1) put(f, 3600 + k * 200 + j, [c[0] + pts[j * 3], c[1] + pts[j * 3 + 1], c[2]], TONE.brass, 1.2, 'brass'); });
    markBody(f, 3600, 600, 2);
    along(f, 4400, 1500, [[[0.6, 2.2, 0], [6.4, 2.2, 0]]], TONE.thread, 0.8, 'thread', 0.02); markBody(f, 4400, 1500, 1);
    for (let k = 0; k < 6; k += 1) for (let q = 0; q < 60; q += 1) { const i = 6000 + k * 60 + q; put(f, i, shell(i, [1.0 + k * 1.05, 2.2 + 0.25 * Math.sin(k * 1.7), 0], 0.1), TONE.light, 1.3, 'light'); } // notes on the score
    return f;
  }

  function make(key) {
    if (key === 'dust') return dust;
    if (key === 'ttt:tree') return lookTree(TREE_LAYOUT, false);
    if (key === 'ttt:cut') return lookTree(CUT_LAYOUT, true);
    if (key === 'keys') return keys();
    if (key === 'fibo:tree') return fibo('tree');
    if (key === 'fibo:line') return fibo('line');
    if (key === 'lucas:line') return fibo('lucas');
    if (key === 'diagramG') return diagramG();
    if (key === 'married') return married();
    if (key === 'qseq') return qseq();
    if (key === 'pebble') return dolls(5, true);
    if (key === 'tunnel') return tunnel();
    if (key === 'brackets') return brackets();
    if (key === 'net:1') return network(1);
    if (key === 'net:3') return network(3);
    if (key === 'stack') return network(3, 'stack');
    if (key === 'thread') return network(3, 'thread');
    const m = /^dolls:([1-5])$/.exec(key); if (m) return dolls(+m[1]);
    throw new RangeError(`no formation "${key}"`);
  }
  return { get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(make(key))); return cache.get(key); } };
}
