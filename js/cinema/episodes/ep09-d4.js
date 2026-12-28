/**
 * Episode 9, deep dive 4: "Descriptions that do and do not meet" (plan s3.dv16; chapter X, sections A to C,
 * docs/rebuild/geb-study/phase3/ch10.md). It branches from the chessboard scene:
 *   tapestry  one picture, two descriptions: an original laughing face woven as 64 x 64 dots (4,096 numbers) against a
 *             caption of a few words; the face is told from a frown only from a computed resolution up; which is more real
 *             depends on who looks (a dog, the set, a person); G and a fugue are two more such things. The book's
 *             twenty-five trillion cells is corrected on screen: today's estimate is about 30 to 37 trillion.
 *   sky       de Groot's finding as stars: a master's toy memory of seven chunks recalls a real position far better than a
 *             novice and no better on a random one (20 trials, our model); errors move whole groups; implicit pruning as
 *             a fan of 35 moves a ply against 5 considered (counts to depth 8); Deep Blue (1997) marked as later fact.
 *   dolls     levels that resemble each other: twenty statements filed at three levels of a program, with shared words
 *             and with each level's own words, ambiguity counted exactly; nesting dolls painted alike and painted apart.
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, words, tag, window, fadeIn, VIEW, seeded } from './ep09-parts.js';
import { legs, backLegs, plated, rodsAt, phonedPlay } from './ep09-stand.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ARROW = 'arrows of action arc between levels';

export const ANCHORS = Object.freeze({
  domain: 'A ship at night',
  anchors: Object.freeze([
    Object.freeze({ noun: 'sky', shares: 'scattered stars the eye gathers into figures' }),
    Object.freeze({ noun: 'branch', shares: 'a fork that forks again at every step' }),
    Object.freeze({ noun: 'nesting dolls', shares: 'each one holds a smaller copy inside' }),
  ]),
});

// ---- the face: our own laughing face, as dots -------------------------------------------------------------------------
export const SIDE = 64;
const C0 = (SIDE - 1) / 2;
/** An original face on a 64 x 64 field (1 = ink): ring head, eyes shut with laughing, and a mouth of the given kind. */
export function face(kind = 'laugh', n = SIDE) {
  const out = new Uint8Array(n * n); const s = n / SIDE;
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
    const X = (x + 0.5) / s - 0.5; const Y = (y + 0.5) / s - 0.5; const d = Math.hypot(X - C0, Y - C0); let ink = d >= 26 && d <= 29;
    for (const ex of [21, 42]) { const e = Math.hypot(X - ex, Y - 25); if (Y <= 25 && e >= 4 && e <= 6) ink = true; }
    if (kind === 'laugh') { const m = Math.hypot(X - C0, Y - 37); if (Y >= 37 && m <= 12) ink = true; }
    if (kind === 'frown') { const m = Math.hypot(X - C0, Y - 52); if (Y <= 52 && m >= 10 && m <= 12.5) ink = true; }
    if (kind === 'flat') { if (Y >= 40 && Y <= 42.5 && Math.abs(X - C0) <= 11) ink = true; }
    out[y * n + x] = ink ? 1 : 0;
  }
  return out;
}
const TEMPLATES = Object.freeze({ laugh: face('laugh'), frown: face('frown'), flat: face('flat'), blank: face('none') });
/** The face seen through r x r dots: each dot the mean of its block, spread back over the field. */
export function blur(img, r) {
  const sum = new Float64Array(r * r); const cnt = new Float64Array(r * r); const cell = (v) => Math.min(r - 1, Math.floor((v * r) / SIDE));
  for (let y = 0; y < SIDE; y += 1) for (let x = 0; x < SIDE; x += 1) { const k = cell(y) * r + cell(x); sum[k] += img[y * SIDE + x]; cnt[k] += 1; }
  const out = new Float64Array(SIDE * SIDE); for (let y = 0; y < SIDE; y += 1) for (let x = 0; x < SIDE; x += 1) { const k = cell(y) * r + cell(x); out[y * SIDE + x] = sum[k] / cnt[k]; }
  return out;
}
/** Which template the face seen at resolution r lies nearest to. */
export function seenAs(r) {
  const b = blur(TEMPLATES.laugh, r); let best = null; let bd = Infinity;
  for (const [k, t] of Object.entries(TEMPLATES)) { let d = 0; for (let i = 0; i < t.length; i += 1) d += (b[i] - t[i]) ** 2; if (d < bd) { bd = d; best = k; } }
  return best;
}
export const RES = Object.freeze(Array.from({ length: 20 }, (_, k) => k + 1));
export const FROM = (() => { let r = RES.length; while (r > 1 && seenAs(RES[r - 2]) === 'laugh') r -= 1; return RES[r - 1]; })();
const CAPTION = 'a face, laughing';

// ---- the sky: de Groot's finding in a toy memory (our model) ------------------------------------------------------------
const PIECES = ['K', 'Q', 'R', 'B', 'N', 'P'];
/** The master's library: 30 recurring groups of 3 or 4 pieces, as offsets from an anchor square. */
export const LIBRARY = Object.freeze(Array.from({ length: 30 }, (_, k) => {
  const r = seeded(100 + k); const size = 3 + (r() < 0.5 ? 1 : 0); const cells = [[0, 0]];
  while (cells.length < size) { const [x, y] = cells[Math.floor(r() * cells.length)]; const c = [x + Math.floor(r() * 3) - 1, y + Math.floor(r() * 3) - 1]; if (c[0] >= 0 && c[0] < 3 && c[1] >= 0 && c[1] < 3 && !cells.some((q) => q[0] === c[0] && q[1] === c[1])) cells.push(c); }
  return Object.freeze(cells.map(([x, y]) => Object.freeze({ x, y, p: PIECES[Math.floor(r() * PIECES.length)] })));
}));
const key = (x, y) => `${x},${y}`;
/** A real position: six library groups placed apart; a random one: the same pieces on random squares. */
export function position(seed, random = false) {
  const r = seeded(seed); const board = new Map(); const placed = [];
  for (let tries = 0; placed.length < 6 && tries < 400; tries += 1) {
    const g = Math.floor(r() * LIBRARY.length); const ax = Math.floor(r() * 6); const ay = Math.floor(r() * 6);
    const cells = LIBRARY[g].map((c) => ({ x: ax + c.x, y: ay + c.y, p: c.p }));
    if (cells.some((c) => [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => board.has(key(c.x + dx, c.y + dy)))))) continue;
    cells.forEach((c) => board.set(key(c.x, c.y), c.p)); placed.push({ g, ax, ay });
  }
  if (!random) return { board, placed };
  const all = [...board.values()]; const rb = new Map(); const r2 = seeded(seed + 999);
  for (const p of all) { let x; let y; do { x = Math.floor(r2() * 8); y = Math.floor(r2() * 8); } while (rb.has(key(x, y))); rb.set(key(x, y), p); }
  return { board: rb, placed: [] };
}
/** Seven slots of memory: the master fills them with the largest library groups found on the board, the novice with single pieces. */
export function recall(board, master) {
  const found = [];
  if (master) for (const [g, cells] of LIBRARY.entries()) for (let ax = 0; ax < 8; ax += 1) for (let ay = 0; ay < 8; ay += 1) {
    if (cells.every((c) => board.get(key(ax + c.x, ay + c.y)) === c.p)) found.push({ g, ax, ay, n: cells.length });
  }
  found.sort((a, b) => b.n - a.n); const used = new Set(); let pieces = 0; let slots = 7; const chunks = [];
  for (const f of found) {
    if (!slots) break; const cells = LIBRARY[f.g].map((c) => key(f.ax + c.x, f.ay + c.y));
    if (cells.some((c) => used.has(c))) continue; cells.forEach((c) => used.add(c)); pieces += f.n; slots -= 1; chunks.push(f);
  }
  const loose = board.size - used.size;
  return { pieces: pieces + Math.min(slots, loose), chunks };
}
export const TRIALS = Object.freeze(Array.from({ length: 20 }, (_, k) => {
  const real = position(k + 1).board; const rand = position(k + 1, true).board;
  return Object.freeze({ size: real.size, masterReal: recall(real, true).pieces, novice: recall(real, false).pieces, masterRandom: recall(rand, true).pieces, noviceRandom: recall(rand, false).pieces });
}));
const mean = (f) => Math.round((TRIALS.reduce((a, t) => a + f(t), 0) / TRIALS.length) * 10) / 10;
export const AVG = Object.freeze({ size: mean((t) => t.size), master: mean((t) => t.masterReal), novice: mean((t) => t.novice), random: mean((t) => t.masterRandom) });
/** Leaves of a game tree of branching b and depth d, by enumeration. */
export const leaves = (b, d) => (d === 0 ? 1 : Array.from({ length: b }, () => leaves(b, d - 1)).reduce((a, x) => a + x, 0));
const big = (x) => (x >= 1e9 ? `${(x / 1e12).toFixed(2)} trillion` : x.toLocaleString('en-US'));

// ---- the dolls: twenty statements filed at three levels --------------------------------------------------------------------
export const LEVELS = Object.freeze(['machine', 'assembly', 'source']);
const SHARED = ['store', 'value', 'move', 'add', 'jump', 'name', 'read', 'step'];
const OWN = Object.freeze({ machine: ['voltage', 'bit', 'gate', 'pulse', 'wire', 'clock'], assembly: ['register', 'opcode', 'address', 'label', 'accumulator', 'mnemonic'], source: ['variable', 'loop', 'function', 'list', 'type', 'module'] });
export const vocab = (alike) => Object.fromEntries(LEVELS.map((l) => [l, alike ? [...SHARED, ...OWN[l].slice(0, 2)] : OWN[l]]));
/** Twenty statements, each two words drawn from its own level's vocabulary. */
export function statements(alike) {
  const V = vocab(alike); const r = seeded(alike ? 7 : 8);
  return Array.from({ length: 20 }, (_, i) => { const level = LEVELS[i % 3]; const w = V[level]; const a = w[Math.floor(r() * w.length)]; let b; do { b = w[Math.floor(r() * w.length)]; } while (b === a); return { level, words: [a, b] }; });
}
/** Levels whose vocabulary holds every word of the statement: a statement fitting two or more can be filed wrongly. */
export const fits = (s, V) => LEVELS.filter((l) => s.words.every((w) => V[l].includes(w)));
export const misfiled = (alike) => { const V = vocab(alike); return statements(alike).filter((s) => fits(s, V).length > 1).length; };

// ---- the pieces --------------------------------------------------------------------------------------------------------------
const WEAVE = 32; const TW = 5.2; const TX = -2.0; const TY = 0.25; const PITCH = TW / WEAVE;
const WOVEN = face('laugh', WEAVE);
/** The weave: each row's runs of ink and ground as straight threads. */
function runs(ink) {
  const paths = [];
  for (let y = 0; y < WEAVE; y += 1) {
    let x = 0;
    while (x < WEAVE) { const v = WOVEN[y * WEAVE + x]; let e = x; while (e + 1 < WEAVE && WOVEN[y * WEAVE + e + 1] === v) e += 1; if ((v === 1) === ink) { const yy = TY + TW / 2 - (y + 0.5) * PITCH; paths.push([[TX - TW / 2 + x * PITCH, yy, 0], [TX - TW / 2 + (e + 1) * PITCH, yy, 0]]); } x = e + 1; }
  }
  return paths;
}
const INK = Object.freeze(runs(true)); const GROUND = Object.freeze(runs(false));
const WARP = Object.freeze(Array.from({ length: 9 }, (_, k) => [[TX - TW / 2 + (k / 8) * TW, TY + TW / 2 + 0.1, -0.06], [TX - TW / 2 + (k / 8) * TW, TY - TW / 2 - 0.1, -0.06]]));
const CARDS = Object.freeze([['the set', `${(SIDE * SIDE).toLocaleString('en-US')} dots`], ['a dog', 'a flicker'], ['a person', CAPTION]]);
const tapestrySet = {
  layout: (local) => [
    ...tag([
      { id: 'ink', kind: 'tubes', material: 'thread', channel: 1, straight: true, paths: INK, thick: 0.07, tint: '#3a2416', g: 1400 },
      { id: 'ground', kind: 'tubes', material: 'thread', channel: 2, straight: true, paths: GROUND, thick: 0.07, tint: '#e8d8b0', g: 1600 },
      { id: 'warp', kind: 'tubes', material: 'thread', channel: 3, straight: true, paths: WARP, thick: 0.02, g: 160 },
    ], 0, Infinity),
    ...tag((() => { const cards = CARDS.flatMap(([who, sees], k) => plate(`card${k}`, `${who}:\n${sees}`, [3.3, 1.6 - k * 1.45, 0.1], { height: 0.3, w: 3.4, alpha: fadeIn(local, 19.6 + k * 1.2, 20.4 + k * 1.2) }));
      return [...cards, ...backLegs('tapestry-cards', cards[0])]; })(), 1),
    ...tag([
      ...plated('tapestry-g', plate('g', 'G: a statement about numbers\n...and about itself', [2.75, 1.2, 0.1], { height: 0.26 })),
      ...plate('fugue', 'a fugue: four voices\n...and one texture', [2.75, -0.6, 0.1], { height: 0.26 }),
    ], 2, Infinity),
  ],
  labels: (local, end) => [
    { id: 'moth', text: 'a moth on the cloth meets only threads', at: [-2.0, 1.15, 0.4], tone: 'light', alpha: window(local, 1.6, 2.4, 6.4, 7.0) },
    { id: 'dots', text: `${(SIDE * SIDE).toLocaleString('en-US')} dots against "${CAPTION}": ${CAPTION.length} characters`, at: [-2.0, -2.75, 0.4], tone: 'gold', alpha: window(local, 12.0, 12.8, 18.0, 18.4) },
    { id: 'res', text: `told from a frown only from ${FROM} x ${FROM} dots up`, at: [-2.0, 3.25, 0.4], tone: 'ember', size: 'md', alpha: window(local, 13.2, 14.0, 26.8, 27.4) },
    { id: 'cells', text: 'the book: 25 trillion cells · today: about 30 to 37 trillion', at: [0, -2.75, 0.4], tone: 'light', alpha: end(30.4) },
  ],
};

// the sky: a real position's stars, the master's groups as lines, the scramble, then the two fans
const SQ = 0.62; const BX = (x) => -2.2 + (x - 3.5) * SQ; const BY = (y) => 0.5 + (3.5 - y) * SQ;
const REAL = position(3); const RAND = position(3, true);
const starsOf = (board, shift = null) => { const cells = [...board.keys()].map((k) => k.split(',').map(Number)); return (j) => { const [x, y] = cells[j % cells.length]; const r = seeded(j + 3); const a = r() * 6.283; const d = 0.1 * Math.sqrt(r()); const sh = shift && shift.has(key(x, y)) ? shift.get(key(x, y)) : [0, 0]; return [BX(x + sh[0]) + d * Math.cos(a), BY(y + sh[1]) + d * Math.sin(a), 0.1]; }; };
const SEEN = recall(REAL.board, true).chunks;
const linesOf = (chunks, dx = 0) => chunks.map((f) => LIBRARY[f.g].map((c) => [BX(f.ax + c.x + dx), BY(f.ay + c.y), 0.12]));
/** The master's slip: one whole group misplaced by a square, the rest kept. */
const SLIP = new Map(LIBRARY[SEEN[1].g].map((c) => [key(SEEN[1].ax + c.x, SEEN[1].ay + c.y), [1, 0]]));
const fan = (x0, b, spread, depth = 2) => {
  const out = []; const root = [x0, -2.0, 0]; const ys = [-2.0, -0.4, 1.5];
  const xsAt = (lvl) => { const n = b ** lvl; return Array.from({ length: n }, (_, i) => x0 + (n === 1 ? 0 : -spread / 2 + (spread * i) / (n - 1))); };
  for (let lvl = 1; lvl <= depth; lvl += 1) { const xs = xsAt(lvl); const up = xsAt(lvl - 1); xs.forEach((x, i) => out.push([[up[Math.floor(i / b)], ys[lvl - 1], 0], [x, ys[lvl], 0]])); }
  return [root, out];
};
const [, BRUTE] = fan(-2.6, 35, 4.6); const [, MASTER] = fan(2.6, 5, 3.6);
const skySet = {
  layout: (local) => [
    ...tag([
      { id: 'deck', kind: 'grid', material: 'iron', channel: 3, xs: Array.from({ length: 9 }, (_, k) => BX(k - 0.5)), ys: Array.from({ length: 9 }, (_, k) => BY(k - 0.5)), z: -0.1, g: 260 },
      { id: 'stars', kind: 'cloud', material: 'starlight', body: false, g: 1600, points: starsOf(REAL.board, local > 5.0 ? SLIP : null) },
      { id: 'groups', kind: 'tubes', straight: true, material: 'brass', channel: 1, paths: linesOf(SEEN), thick: 0.025, g: 300 },
      ...plated('sky-m', plate('m', `master: ${recall(REAL.board, true).pieces} of ${REAL.board.size}`, [3.1, 1.3, 0], { height: 0.3, w: 3.4 })),
      ...plate('n', `novice: ${recall(REAL.board, false).pieces} of ${REAL.board.size}`, [3.1, 0.3, 0], { height: 0.3, w: 3.4 }),
    ], 0),
    ...tag([
      { id: 'deck2', kind: 'grid', material: 'iron', channel: 3, xs: Array.from({ length: 9 }, (_, k) => BX(k - 0.5)), ys: Array.from({ length: 9 }, (_, k) => BY(k - 0.5)), z: -0.1, g: 260 },
      { id: 'scatter', kind: 'cloud', material: 'starlight', body: false, g: 1600, points: starsOf(RAND.board) },
      ...plated('sky-m2', plate('m2', `master: ${recall(RAND.board, true).pieces} of ${RAND.board.size}`, [3.1, 1.3, 0], { height: 0.3, w: 3.4 })),
      ...plate('n2', `novice: ${recall(RAND.board, false).pieces} of ${RAND.board.size}`, [3.1, 0.3, 0], { height: 0.3, w: 3.4 }),
    ], 1),
    ...tag([
      { id: 'brute', kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: BRUTE, thick: 0.006, g: 900 },
      { id: 'lit', kind: 'tubes', material: 'root', channel: 2, straight: true, paths: MASTER, thick: 0.03, tint: '#f2c45a', g: 500 },
      ...plated('sky-b', plate('b', `35 a move, 8 deep:\n${big(35 ** 8)}`, [-2.6, 2.6, 0], { height: 0.26, w: 3.9 })),
      ...plated('sky-f', plate('f', `5 a move, 8 deep:\n${big(5 ** 8)}`, [2.6, 2.6, 0], { height: 0.26, w: 3.9 })),
    ], 2, Infinity),
  ],
  labels: (local, end) => [
    { id: 'slip', text: 'the master\'s slip: a whole group, one square off', at: [-2.2, -2.3, 0.4], tone: 'gold', alpha: window(local, 5.4, 6.2, 9.2, 9.6) },
    { id: 'avg', text: `20 trials (our model): master every piece (${AVG.master} on average), novice ${AVG.novice}; at random, master ${AVG.random}`, at: [0, -2.6, 0.4], tone: 'light', alpha: window(local, 12.6, 13.4, 19.0, 19.4) },
    { id: 'blue', text: 'later fact: Deep Blue beat Kasparov in 1997, mostly by search', at: [0, -2.65, 0.4], tone: 'ember', alpha: end(30.0) },
  ],
};

// the dolls: two sets, painted alike and painted apart
const SIZES = [1, 0.8, 0.62, 0.46];
const doll = (id, x, s, tint, material = 'glass') => [
  { id: `${id}b`, kind: 'spheres', material, channel: 1, tint, points: [[x, -1.2 + 0.5 * s, 0]], radius: 0.5 * s, g: 90 },
  { id: `${id}h`, kind: 'spheres', material, channel: 1, tint, points: [[x, -1.2 + 1.25 * s, 0]], radius: 0.32 * s, g: 60 },
];
const APART = ['#d9b25a', '#7fe0cf', '#ff9a4a', '#8fc8ff'];
const DX = (set, k) => (set ? 1.1 : -4.3) + k * 1.05;
/** Where a thin rod passes between two dolls of a set (first and second gap, second and third), and the shelf's top. */
const DOLL_GAPS = [0, 1].map((set) => [0, 2].map((k) => (DX(set, k) + 0.5 * SIZES[k] + DX(set, k + 1) - 0.5 * SIZES[k + 1]) / 2));
const SHELF_TOP = -1.22;
const dollsSet = {
  layout: (local) => [
    ...tag([
      ...SIZES.flatMap((s, k) => doll(`a${k}`, DX(0, k), s, '#c9a24a')),
      ...SIZES.flatMap((s, k) => doll(`p${k}`, DX(1, k), s, APART[k])),
      { id: 'shelf', kind: 'slab', material: 'stone', channel: 2, pos: [0, -1.32, 0], size: [9.6, 0.2, 1.2], g: 300 },
      ...legs('dolls-shelf', { id: 'shelf', kind: 'slab', channel: 2, pos: [0, -1.32, 0], size: [9.6, 0.2, 1.2] }, { spread: 0.36 }),
      // the plates stand on thin rods down to the shelf, in the gaps between the dolls
      ...(() => { const p = plate('ma', `same words:\n${misfiled(true)} of 20 fit two levels`, [-2.7, 1.5, 0.1], { height: 0.26 }); return [...p, ...rodsAt('dolls-ma', p[0], DOLL_GAPS[0], { floorY: SHELF_TOP })]; })(),
      ...(() => { const p = plate('mp', `own words:\n${misfiled(false)} of 20 fit two levels`, [2.7, 1.5, 0.1], { height: 0.26 }); return [...p, ...rodsAt('dolls-mp', p[0], DOLL_GAPS[1], { floorY: SHELF_TOP })]; })(),
    ], 0, Infinity),
    ...tag([
      ...['machine', 'assembly', 'source'].map((l, k) => words(`lv${k}`, l, [DX(1, k + 1), -1.72, 0.7], 0.22, 'gold')),
      { id: 'acts', kind: 'tubes', smooth: SMOOTH_ARROW, material: 'brass', channel: 3, float: 'arrows of action between levels: a diagram drawn over the dolls, not a thing on the shelf', paths: [[[DX(1, 1), 0.3, 0.3], [DX(1, 1) + 0.52, 0.55, 0.35], [DX(1, 2), 0.0, 0.3]], [[DX(1, 2), 0.0, 0.3], [DX(1, 2) + 0.52, 0.3, 0.35], [DX(1, 3), -0.2, 0.3]], [[DX(1, 3), -0.35, 0.45], [DX(1, 2) + 0.2, 0.75, 0.5], [DX(1, 1) - 0.1, 0.45, 0.45]]], thick: 0.03, g: 200 },
      ...(() => { const p = plate('chunk', 'a chunk: an inside\nand an outside', [-2.7, 2.75, 0], { height: 0.26, w: 3.6 }); return [...p, ...rodsAt('dolls-chunk', p[0], DOLL_GAPS[0].map((x) => x - 0.06), { floorY: SHELF_TOP })]; })(),
    ], 1, Infinity),
  ],
  labels: (local, end) => {
    const V = vocab(true); const s = statements(true).find((x) => fits(x, V).length > 1);
    return [
      { id: 'ex', text: `"${s.words.join(' ')}": machine, assembly or source?`, at: [0, 2.75, 0.4], tone: 'gold', size: 'md', alpha: window(local, 6.0, 6.8, 10.8, 11.2) },
      { id: 'psy', text: 'drives for power or fame: from which level?', at: [0, 2.75, 0.4], tone: 'light', alpha: window(local, 11.4, 12.0, 15.6, 16.2) },
      { id: 'act', text: 'levels act on each other; dolls only hold', at: [2.0, 2.75, 0.4], tone: 'ember', alpha: end(22.0) },
    ];
  },
};

// ---- screenplay -----------------------------------------------------------------------------------------------------------
const PHONE = Object.freeze({tapestry: [[0,[-2.2,1.5,0],4], [6.6,[-2.0,0.3,0],6.2], [20.4,[0.25,0.3,0],10.6]], sky: [[0,[0,0.5,0],10.2]], dolls: [[0,[0,0.5,0],10], [17.0,[2.2,0.2,0],5.6], [27.4,[0.1,0.5,0],9.3]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep09d4',
  title: 'Descriptions that do and do not meet',
  scenes: [
    {
      id: 'tapestry', dur: 36, title: 'Dots and a face',
      beats: [
        { at: 0.4, say: 'Up close, only threads. A moth here would never meet a face.' },
        { at: 6.4, say: 'We are trillions of cells, and also a person. Both are true.' },
        { at: 12.0, say: 'We keep the two pictures apart, and rarely need to cross.' },
        { at: 18.4, say: 'A screen of dots shows a laughing face. Which is more real?' },
        { at: 23.4, say: 'It depends who looks: the set sees dots, a person a face.' },
        { at: 28.0, say: 'G and a fugue are such things: each read on two levels.' },
        { at: 32.4, say: 'They baffle only when the levels sound alike.' },
      ],
      camera: [VIEW(0, [-3.1, 1.6, 1.9], [-3.1, 1.6, 0], 1.6), VIEW(5.0, [-2.8, 1.4, 2.6], [-2.8, 1.3, 0], 2.4), VIEW(14.0, [-0.6, 0.3, 10.6], [-0.4, 0.3, 0], 9.8), VIEW(22, [0.3, 0.3, 10.8], [0.3, 0.3, 0], 10.8), VIEW(36, [0.4, 0.3, 10.8], [0.35, 0.3, 0], 10.8)],
      shots: [{ at: 0.4, dur: 3.2, lift: 0.4, stagger: 0.4 }, { at: 18.6, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 27.6, dur: 2.0, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'sky', dur: 36, title: 'Stars, chunks and pruning',
      beats: [
        { at: 0.4, say: 'After a glance, a master rebuilds a real position; a novice cannot.' },
        { at: 5.4, say: 'The master\'s errors move whole groups, and the game hardly changes.' },
        { at: 9.8, say: 'Scatter the pieces at random, and the master is hardly better.' },
        { at: 14.4, say: 'So the master sees chunks: a higher-level description of the board.' },
        { at: 19.6, say: 'A master looks no deeper, and weighs only a handful of moves.' },
        { at: 24.6, say: 'Bad moves never come to mind: implicit pruning, at no cost.' },
        { at: 30.0, say: 'Programs of the time searched by brute force, and lost.' },
      ],
      camera: [VIEW(0, [-0.3, 0.6, 10.4], [-0.2, 0.4, 0], 10.0), VIEW(18, [0.2, 0.6, 10.4], [0, 0.4, 0], 10.0), VIEW(24, [0, 0.4, 10.8], [0, 0.3, 0], 10.4), VIEW(36, [0, 0.4, 10.6], [0, 0.3, 0], 10.4)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.6, stagger: 0.5 }, { at: 9.6, dur: 2.2, lift: 0.5, stagger: 0.3 }, { at: 19.4, dur: 2.6, lift: 0.6, stagger: 0.4 }],
    },
    {
      id: 'dolls', dur: 32, title: 'Levels that look alike',
      beats: [
        { at: 0.4, say: 'Levels far apart sit in separate drawers, without friction.' },
        { at: 5.6, say: 'Levels that resemble each other are easily mixed up.' },
        { at: 11.0, say: 'Psychology names drives, but not the level they come from.' },
        { at: 16.4, say: 'In a computer every level speaks computer science.' },
        { at: 21.6, say: 'Painted apart, each level is known at a glance.' },
        { at: 26.6, say: 'A chunk has a border, like a membrane: an inside and an outside.' },
      ],
      camera: [VIEW(0, [0, 0.6, 10.4], [0, 0.2, 0], 10.0), VIEW(16, [0.4, 0.8, 10.2], [0.2, 0.3, 0], 10.0), VIEW(32, [0, 0.8, 10.4], [0, 0.3, 0], 10.0)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.6, stagger: 0.5 }, { at: 16.2, dur: 2.2, lift: 0.4, stagger: 0.3 }],
    },
  ],
}, PHONE));

// ---- cast and proofs ---------------------------------------------------------------------------------------------------------
export const CAST = Object.freeze([
  part('one picture, two descriptions', 'tapestry', 'thread', 'tapestry', 'thousands of dots and a few words describe the same face', 'threads up close, a laughing face from across the room',
    'levels.face', 'a woven face was made for the viewer; nobody designed the person-level of a human'),
  part('chunks in perception', 'sky', 'starlight', 'sky', 'a master stores groups of pieces, a novice single pieces', 'the sailor sees figures where the novice sees scattered stars',
    'levels.recall', 'figures in the sky are conventions; chess chunks matter for winning'),
  part('the tree of moves', 'branch', 'root', 'sky', 'brute force walks every branch; a master grows only a few', 'a few lit branches beside a full fan of thin ones',
    'levels.branching', 'a tree grows in wood; the game tree is never built whole'),
  part('levels that resemble each other', 'nesting dolls', 'glass', 'dolls', 'levels described in shared words are easily confused', 'dolls painted alike are mistaken for one another',
    'levels.vocab', 'dolls only contain each other; real levels act on each other'),
]);

export const PROOFS = Object.freeze({
  'levels.face': P('the laughing face seen through r x r dots, for r = 1..20, lies nearest the laughing template exactly from a single resolution up, and nearer a blank or other face below it', () => {
    let cases = 0; for (const r of RES) { cases += 1; if ((seenAs(r) === 'laugh') !== (r >= FROM)) return fail(cases, `r = ${r}: ${seenAs(r)}`); }
    return FROM > 1 ? { ok: true, cases } : fail(cases, 'recognised from one dot');
  }),
  'levels.recall': P('in 20 trials of our seven-slot memory, the master recalls every piece of a real position (12 to 19 pieces) against the novice\'s seven, and with the same pieces scattered at random at most three pieces more than the novice (a chunk found by chance)', () => {
    let cases = 0;
    for (const t of TRIALS) { cases += 1; if (t.masterReal !== t.size || !(t.masterReal > t.novice) || !(t.masterRandom <= t.noviceRandom + 3)) return fail(cases, JSON.stringify(t)); }
    return { ok: true, cases };
  }),
  'levels.branching': P('a game tree of branching b and depth d, enumerated, has b^d leaves for every b = 2..5 and d = 1..5', () => {
    let cases = 0; for (let b = 2; b <= 5; b += 1) for (let d = 1; d <= 5; d += 1) { cases += 1; if (leaves(b, d) !== b ** d) return fail(cases, `${b}, ${d}`); }
    return { ok: true, cases };
  }, { cases: 20, domain: 'branching 2 to 5 and depth 1 to 5' }),
  'levels.vocab': P('of twenty statements drawn from each level\'s own words, none fits a second level; drawn from levels that share most of their words, some fit two or three', () => {
    const own = vocab(false); const alike = vocab(true); let cases = 0;
    for (const s of statements(false)) { cases += 1; if (fits(s, own).length !== 1) return fail(cases, s.words.join(' ')); }
    for (const s of statements(true)) if (!fits(s, alike).includes(s.level)) return fail(cases, 'own level');
    return misfiled(true) > 0 ? { ok: true, cases } : fail(cases, 'no ambiguity with shared words');
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Adriaan de Groot; Chunking (psychology), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Chunking_(psychology)',
  note: 'A deep dive of episode 9. Captions are original; the face is our own drawing; the recall memory and the filing of statements are our own models, computed; the cell estimate is Sender, Fuchs and Milo (2016).',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: { tapestry: tapestrySet, sky: skySet, dolls: dollsSet }, credit: CREDIT, index: INDEX, glyph, n });
