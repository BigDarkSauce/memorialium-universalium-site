/**
 * Episode 9, deep dive 6: "Levels in nature, and what floats on them" (plan s3.dv19; chapter X, sections J to M,
 * docs/rebuild/geb-study/phase3/ch10.md). It branches from the scene of a law for each level:
 *   dust      weather nested (a dust devil in a front in a season); a football side whose beads keep their colours, a
 *             nucleus that swallows them, three quarks never pulled apart; how much a part's own motion changes as its
 *             coupling grows, computed for 20 couplings (two coupled oscillators, our model).
 *   terraces  eight levels from quarks to people: a change at the bottom, averaged upward, reaches the top as 4^-7; passed
 *             up by parity it flips the top every time (20 runs each). Cooper pairs as the book tells them, corrected by
 *             BCS theory: the lattice's pull overcomes the electrons' repulsion; pairs share one coherent state.
 *   cone      chunking against determinism: 20 seeded pours of a sandpile build the same slope; a grain 10^-9 to one side
 *             falls the other way (a chaotic map); 100 digits of pi from a short program nobody could foresee.
 *   standing  epiphenomena: a standing wave holds its height while the water passes; a closed queue of users whose
 *             response time turns up near 35 though no 35 is stored anywhere; in Go, two eyes live, checked over every
 *             small position of a 2 x 5 board.
 */

import { withModels } from '../dive-kit.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, words, tag, window, fadeIn, VIEW, seeded } from './ep09-parts.js';
import { phonedPlay, stood, holdUp, under, rod, bounds } from './ep09-stand-e.js';

export const ANCHORS = Object.freeze({
  domain: 'Land and water',
  anchors: Object.freeze([
    Object.freeze({ noun: 'dust devil', shares: 'a small whirl inside a larger weather' }),
    Object.freeze({ noun: 'staircase', shares: 'steps that each hold their own level' }),
    Object.freeze({ noun: 'funnel', shares: 'pours grains that always heap the same' }),
    Object.freeze({ noun: 'river', shares: 'a wave that stays while its water passes' }),
    Object.freeze({ noun: 'pebble', shares: 'small stones whose group lives or dies' }),
  ]),
});

// ---- computed ----------------------------------------------------------------------------------------------------------
/** Two equal oscillators coupled with strength k: the largest difference over 0..T between the first one's motion and its motion alone. */
export function coupledChange(k, T = 12, dt = 0.002) {
  let x1 = 1; let x2 = 0; let v1 = 0; let v2 = 0; let y = 1; let w = 0; let worst = 0;
  for (let t = 0; t < T; t += dt) {
    const a1 = -x1 - k * (x1 - x2); const a2 = -x2 - k * (x2 - x1);
    v1 += a1 * dt; v2 += a2 * dt; x1 += v1 * dt; x2 += v2 * dt; w += -y * dt; y += w * dt;
    worst = Math.max(worst, Math.abs(x1 - y));
  }
  return worst;
}
export const COUPLINGS = Object.freeze(Array.from({ length: 20 }, (_, i) => Math.round(0.002 * 1.3 ** i * 10000) / 10000));
export const CHANGES = Object.freeze(COUPLINGS.map((k) => coupledChange(k)));

/** Eight levels, four units below each: a bottom of 4^7 bits passed up by averaging or by parity. */
export const LEVELS = Object.freeze(['quarks', 'nucleons', 'nuclei', 'atoms', 'molecules', 'cells', 'organs', 'people']);
const BOTTOM = 4 ** 7;
function upward(bits, rule) {
  let row = bits.map(Number); const tops = [row];
  while (row.length > 1) { const next = []; for (let i = 0; i < row.length; i += 4) { const g = row.slice(i, i + 4); next.push(rule === 'mean' ? g.reduce((a, b) => a + b, 0) / 4 : g.reduce((a, b) => a ^ b, 0)); } row = next; tops.push(row); }
  return tops;
}
/** Flip one bottom bit (seeded): how much each level's unit above it moves, by averaging and by parity. */
export function leak(seed) {
  const r = seeded(seed); const bits = Array.from({ length: BOTTOM }, () => (r() < 0.5 ? 1 : 0)); const at = Math.floor(r() * BOTTOM);
  const flipped = bits.slice(); flipped[at] ^= 1;
  const by = (rule) => { const a = upward(bits, rule); const b = upward(flipped, rule); return a.map((row, k) => Math.abs(row[Math.floor(at / 4 ** k)] - b[k][Math.floor(at / 4 ** k)])); };
  return { mean: by('mean'), parity: by('parity') };
}
export const LEAK = leak(1).mean;

/** A pile of grains on columns: a grain dropped near the middle topples while a neighbour is more than two lower. */
export function pour(seed, grains = 1500, W = 70) {
  const r = seeded(seed); const h = new Array(2 * W + 1).fill(0); const mid = W;
  for (let g = 0; g < grains; g += 1) {
    h[mid + Math.floor(r() * 3) - 1] += 1;
    for (let moved = true; moved;) {
      moved = false;
      const order = r() < 0.5 ? 1 : -1;
      for (let s = 0; s < h.length; s += 1) {
        const i = order > 0 ? s : h.length - 1 - s;
        for (const j of r() < 0.5 ? [i - 1, i + 1] : [i + 1, i - 1]) if (j >= 0 && j < h.length && h[i] - h[j] > 2) { h[i] -= 1; h[j] += 1; moved = true; }
      }
    }
  }
  // the slope of the right flank, by least squares over the columns from the peak's shoulder to the foot
  const peak = h.indexOf(Math.max(...h)); let foot = peak; while (foot < h.length - 1 && h[foot + 1] > 0) foot += 1;
  const xs = []; const ys = []; for (let i = peak + 2; i <= foot - 2; i += 1) { xs.push(i); ys.push(h[i]); }
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length; const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  const slope = -xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  return { h, slope };
}
export const POURS = Object.freeze(Array.from({ length: 20 }, (_, k) => pour(k + 1).slope));
const SLOPE = POURS.reduce((a, b) => a + b, 0) / POURS.length;
const SPREAD = Math.max(...POURS.map((s) => Math.abs(s - SLOPE)));
/** A grain on a blade's edge: the logistic map from 0.3 + k * 10^-9; which side it ends on after 60 steps. */
export const blade = (k) => { let x = 0.3 + k * 1e-9; for (let i = 0; i < 60; i += 1) x = 3.9 * x * (1 - x); return x > 0.5 ? 'right' : 'left'; };
export const FALLS = Object.freeze(Array.from({ length: 20 }, (_, k) => blade(k)));
function atanInv(inv, S) { let x = S / inv; let sum = x; let k = 1n; let sign = -1n; const i2 = inv * inv; while (x > 0n) { x /= i2; sum += sign * (x / (2n * k + 1n)); sign = -sign; k += 1n; } return sum; }
/** The first 100 digits of pi, from Machin's formula in exact integers: a three-line program whose output nobody chose. */
export const PI100 = (() => { const S = 10n ** 110n; return (16n * atanInv(5n, S) - 4n * atanInv(239n, S)).toString().slice(0, 100); })();
const PI_KNOWN = '31415926535897932384626433832795028841971693993751';

/** A closed system of N users, each thinking Z seconds then asking for S seconds of one server: exact mean value analysis. */
export const QUEUE = Object.freeze({ S: 0.2, Z: 6.8 });
export function response(N, { S, Z } = QUEUE) { let q = 0; let R = S; for (let n = 1; n <= N; n += 1) { R = S * (1 + q); const X = n / (R + Z); q = X * R; } return R; }
/** The knee read off the curve: where its far asymptote (one S per extra user) meets the floor S. */
export const knee = () => { const a = response(200); const b = response(201); const slope = b - a; return (a - 200 * slope) / -slope + QUEUE.S / slope; };

// Go on a 2 x 5 board: black fills all but a few points and passes; can white, playing only legal moves, capture it?
const GW = 5; const GH = 2; const NB = (p) => { const x = p % GW; const y = Math.floor(p / GW); return [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([a, b]) => a >= 0 && a < GW && b >= 0 && b < GH).map(([a, b]) => b * GW + a); };
const groupOf = (board, p) => { const c = board[p]; const seen = new Set([p]); const st = [p]; while (st.length) { const q = st.pop(); for (const n of NB(q)) if (board[n] === c && !seen.has(n)) { seen.add(n); st.push(n); } } return seen; };
const libs = (board, g) => { const L = new Set(); for (const q of g) for (const n of NB(q)) if (board[n] === '.') L.add(n); return L.size; };
export function whiteKills(board) {
  for (let p = 0; p < board.length; p += 1) {
    if (board[p] !== '.') continue;
    const b = board.slice(); b[p] = 'W';
    const captured = NB(p).some((n) => b[n] === 'B' && libs(b, groupOf(b, n)) === 0);
    if (captured) return true;
    if (libs(b, groupOf(b, p)) === 0) continue; // suicide: not allowed
    if (whiteKills(b)) return true;
  }
  return false;
}
const regions = (board) => { const seen = new Set(); let n = 0; board.forEach((c, p) => { if (c === '.' && !seen.has(p)) { n += 1; for (const q of groupOf(board, p)) seen.add(q); } }); return n; };
export const GO_CASES = Object.freeze((() => {
  const out = [];
  for (let m = 1; m < 2 ** (GW * GH); m += 1) {
    const empties = [...Array(GW * GH).keys()].filter((p) => m & (1 << p)); if (empties.length > 3) continue;
    const board = [...Array(GW * GH)].map((_, p) => (m & (1 << p) ? '.' : 'B')); const first = board.indexOf('B');
    if (first < 0 || groupOf(board, first).size !== GW * GH - empties.length) continue;
    out.push(Object.freeze(board));
  }
  return out;
})());
export const TWO_EYES = Object.freeze('B.B.BBBBBB'.split(''));
export const ONE_EYE = Object.freeze('B.BBBBBBBB'.split(''));

// ---- the pieces ----------------------------------------------------------------------------------------------------------
const swirl = (cx, h, r0, r1) => (j, count) => { const r = seeded(j + 9); const u = r(); const a = u * 40 + r() * 0.6; const rr = r0 + (r1 - r0) * u; return [cx + rr * Math.cos(a), -1.8 + h * u, rr * Math.sin(a)]; };
const front = (j) => { const r = seeded(j + 19); const x = -5 + r() * 10; const y = 0.6 * Math.sin(x * 0.6) + r() * 1.8 - 0.2; return [x, y, -2.2 + r() * 0.8]; };
const TEAM = Object.freeze(Array.from({ length: 11 }, (_, k) => [-4.2 + (k % 4) * 0.55 + (Math.floor(k / 4) % 2) * 0.27, -0.9 + Math.floor(k / 4) * 0.55, 0]));
const TEAM_TINT = ['#ff9a4a', '#7fe0cf', '#8fc8ff', '#ffd36b', '#e07fb0', '#9be07f', '#c9a2ff', '#ff6b6b', '#6bd0ff', '#f0f0f0', '#d9b25a'];
const NUCLEUS = Object.freeze(Array.from({ length: 12 }, (_, k) => { const a = k * 2.4; const z = 1 - (2 * k + 1) / 12; const q = Math.sqrt(1 - z * z); return [0.4 * q * Math.cos(a), -0.4 + 0.4 * z, 0.4 * q * Math.sin(a)]; }));
const QUARKS = Object.freeze([[3.0, -0.1, 0], [3.7, -0.1, 0], [3.35, 0.5, 0]]);
const fmt = (x) => (x < 0.001 ? x.toExponential(1) : x.toFixed(3));
const dustSet = {
  layout: () => [
    ...tag([
      { id: 'devil', kind: 'cloud', material: 'sand', body: false, g: 1400, points: swirl(0, 2.6, 0.12, 0.7) },
      { id: 'front', kind: 'cloud', material: 'smoke', body: false, g: 1800, points: front },
      { id: 'plain', kind: 'slab', material: 'stone', channel: 2, pos: [0, -1.95, 0], size: [10, 0.2, 3], g: 400 },
      ...plate('season', 'a season, a front, a dust devil', [0, 2.6, 0], { height: 0.28 }),
    ], 0),
    ...tag([
      ...TEAM.map((p, k) => ({ id: `team${k}`, kind: 'spheres', material: 'glass', channel: 1, tint: TEAM_TINT[k], points: [p], radius: 0.22, g: 40 })),
      { id: 'nucleus', kind: 'spheres', material: 'gold', channel: 1, points: NUCLEUS, radius: 0.24, g: 260 },
      ...QUARKS.map((p, k) => ({ id: `q${k}`, kind: 'spheres', material: 'glass', channel: 1, tint: ['#ff6b6b', '#6bff8a', '#6b9bff'][k], points: [p], radius: 0.2, g: 40 })),
      { id: 'glue', kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: [[QUARKS[0], QUARKS[1]], [QUARKS[1], QUARKS[2]], [QUARKS[2], QUARKS[0]]], thick: 0.04, g: 120 },
      ...plate('k1', `coupling ${COUPLINGS[0]}: a part's motion changes ${fmt(CHANGES[0])}`, [0, 2.4, 0], { height: 0.24, w: 7.6 }),
      ...plate('k2', `coupling ${COUPLINGS.at(-1)}: it changes ${fmt(CHANGES.at(-1))}`, [0, 1.6, 0], { height: 0.24, w: 7.6 }),
    ], 1, Infinity),
  ],
  labels: (local, end) => [
    { id: 'team', text: 'a team: each keeps its colour', at: [-3.6, -1.6, 0.4], tone: 'light', alpha: end(17.0) },
    { id: 'nuc', text: 'a nucleus: parts swallowed', at: [0, -2.0, 0.4], tone: 'light', alpha: end(19.0) },
    { id: 'qk', text: 'quarks: never pulled out', at: [3.35, -1.6, 0.4], tone: 'light', alpha: end(21.0) },
  ],
};

const STEP = (k) => [-4.2 + k * 1.2, -1.7 + k * 0.5, 0];


const PEGS = Object.freeze(Array.from({ length: 18 }, (_, k) => [-3.5 + (k % 6) * 1.4, -0.6 + Math.floor(k / 6) * 0.9 + (k % 2) * 0.2, 0]));
const terracesSet = {
  layout: (local) => {
    const steps = (mode, from, to) => LEVELS.flatMap((_, k) => [
      { id: `${mode}s${k}`, kind: 'slab', material: 'stone', channel: 2, pos: [STEP(k)[0], STEP(k)[1] - 0.15, 0], size: [1.15, 0.3 + k * 0.0, 1.4], g: 90, from, to },
      { id: `${mode}w${k}`, kind: 'lens', material: 'ice', channel: 3, pos: [STEP(k)[0], STEP(k)[1] + 0.04, 0], radius: 0.42, thick: 0.05, rot: [Math.PI / 2, 0, 0], g: 50, from, to },
      { id: `${mode}d${k}`, kind: 'spheres', material: 'water', channel: 1, points: [[STEP(k)[0], STEP(k)[1] + 0.22 + 0.55 * (mode === 'm' ? LEAK[k] : 1) * Math.abs(Math.sin((local - (mode === 'm' ? 4.0 : 13.0) - k * 0.35) * 2.2)) * (local > (mode === 'm' ? 4.0 : 13.0) + k * 0.35 ? 1 : 0), 0]], radius: 0.14, g: 40, from, to },
    ]);
    const glide = ((local - 22) * 0.9) % 9;
    return [
      ...steps('m', 0, 1), ...steps('p', 1, 2),
      ...tag([
        { id: 'pegs', kind: 'spheres', material: 'stone', channel: 2, points: PEGS, radius: 0.12, g: 200 },
        { id: 'pair', kind: 'spheres', material: 'glass', channel: 1, tint: '#8fc8ff', points: [[-4.3 + glide, 0.0, 0.1], [-4.0 + glide, 0.0, 0.1]], radius: 0.14, g: 60 },
        ...plate('book', 'the book: pairs form because electrons repel', [0, 2.3, 0], { height: 0.24, w: 8.6 }),
        ...plate('bcs', 'BCS (1957): the lattice\'s pull overcomes the repulsion;\npairs share one coherent state, so the current is not scattered', [0, -1.9, 0], { height: 0.22, slab: 'stone', w: 9.4 }),
      ], 2, Infinity),
    ];
  },
  labels: (local, end) => [
    ...LEVELS.map((l, k) => ({ id: `l${k}`, text: l, at: [STEP(k)[0] + (k % 2 ? 0.45 : 0), STEP(k)[1] - (k % 2 ? 0.8 : 0.55), 0.8], tone: 'light', size: 'xs', alpha: window(local, 1.4, 2.0, 21.2, 21.8) })),
    { id: 'mean', text: `averaged upward: a bottom flip moves the top by ${LEAK[7].toExponential(1)} (4^-7)`, at: [-1.0, 2.4, 0.4], tone: 'gold', alpha: window(local, 4.0, 4.8, 11.4, 11.8) },
    { id: 'par', text: 'passed up by parity: the top flips every time', at: [-1.0, 2.4, 0.4], tone: 'ember', size: 'md', alpha: window(local, 12.6, 13.4, 21.2, 21.8) },
  ],
};

const CONE = (j) => { const r = seeded(j + 51); const u = Math.sqrt(r()); const a = r() * 6.283; const R = 1.6 * u; return [-2.4 + R * Math.cos(a), -1.85 + (1.6 - R) * (SLOPE / 2) * 0.95 * (0.96 + 0.04 * r()), R * Math.sin(a) * 0.7]; };
const STREAM = (j) => { const r = seeded(j + 61); return [-2.4 + (r() - 0.5) * 0.06, -0.3 + r() * 1.7, (r() - 0.5) * 0.06]; };
const leftN = FALLS.filter((f) => f === 'left').length;
const coneSet = {
  layout: () => [
    ...tag([
      { id: 'cone', kind: 'cloud', material: 'sand', body: false, g: 1800, points: CONE },
      { id: 'stream', kind: 'cloud', material: 'sand', body: false, g: 260, points: STREAM },
      { id: 'funnel', kind: 'bowl', material: 'brass', channel: 1, pos: [-2.4, 1.9, 0], radius: 0.6, depth: 0.45, g: 160 },
      { id: 'table', kind: 'slab', material: 'stone', channel: 2, pos: [0, -1.95, 0], size: [9.6, 0.2, 2.4], g: 300 },
      { id: 'blade', kind: 'bar', material: 'iron', channel: 3, a: [2.6, -1.85, 0], b: [2.6, 0.2, 0], thick: 0.04, g: 120 },
      { id: 'grain', kind: 'spheres', material: 'gold', channel: 3, points: [[2.6, 0.32, 0]], radius: 0.1, g: 40 },
      ...plate('p20', `20 pours: slope ${SLOPE.toFixed(2)} ± ${SPREAD.toFixed(2)}`, [-2.4, 2.75, 0], { height: 0.26 }),
      ...plate('fall', `${leftN} left · ${20 - leftN} right`, [2.6, 1.3, 0], { height: 0.26 }),
    ], 0),
    ...tag([
      { id: 'tape', kind: 'band', material: 'chalk', channel: 1, path: [[-5.2, 0.9, -0.05], [5.2, 0.9, -0.05]], width: 1.6, twist: 0, g: 300 },
      ...[0, 1, 2, 3].map((k) => words(`d${k}`, PI100.slice(k * 25, k * 25 + 25).split('').join(''), [0, 1.45 - k * 0.38, 0.06], 0.28, 'iron', { g: 300 })),
      ...plate('prog', 'pi = 16 arctan(1/5) - 4 arctan(1/239)', [0, -0.85, 0], { height: 0.28 }),
      ...plate('joke', 'a joke: laugh, or silence; not the flagpole', [0, -1.75, 0], { height: 0.26, slab: 'stone' }),
    ], 1, Infinity),
  ],
  labels: (local, end) => [
    { id: 'off', text: 'starts 10^-9 apart', at: [2.6, 0.75, 0.4], tone: 'light', alpha: window(local, 9.0, 9.8, 15.6, 16.2) },
    { id: 'gas', text: 'the gas law: exact · the cone\'s slope: rough', at: [0, -2.55, 0.4], tone: 'ember', alpha: window(local, 12.0, 12.8, 15.6, 16.2) },
    { id: 'pi', text: '100 digits of pi, computed here', at: [0, 2.55, 0.3], tone: 'gold', alpha: end(18.0) },
  ],
};

const RIVER = (j) => { const r = seeded(j + 71); const x = -5 + ((j * 0.37) % 10); const y = -1.3 + (r() - 0.5) * 0.05 + 0.35 * Math.exp(-((x - 0.8) ** 2) * 1.6) * Math.cos((x - 0.8) * 2.2); return [x, y + 0.02, (r() - 0.5) * 1.6]; };
const WAVE = Object.freeze(Array.from({ length: 24 }, (_, k) => { const x = -1.2 + k * 0.22; return [x, -1.05 + 0.4 * Math.exp(-((x - 0.8) ** 2) * 1.6) * Math.cos((x - 0.8) * 2.2), 0.6]; }));
const NQ = 60; const QX = (n) => -4.2 + (n / NQ) * 8.4; const QY = (R) => -1.7 + R * 0.55;
const CURVE = Object.freeze(Array.from({ length: NQ }, (_, i) => [QX(i + 1), QY(response(i + 1)), 0]));
const STONE = (p) => [-1.6 + (p % GW) * 0.8, 0.3 - Math.floor(p / GW) * 0.8, 0];
const goStones = (board, dx, id) => [
  { id: `${id}b`, kind: 'spheres', material: 'stone', channel: 1, tint: '#6a6a78', points: board.map((c, p) => (c === 'B' ? STONE(p) : null)).filter(Boolean).map(([x, y, z]) => [x + dx, y, z]), radius: 0.3, g: 300 },
  { id: `${id}g`, kind: 'grid', material: 'iron', channel: 3, xs: [0, 1, 2, 3, 4].map((k) => -1.6 + dx + k * 0.8), ys: [0.3, -0.5], z: -0.25, g: 120 },
];
const standingSet = {
  layout: () => [
    ...tag([
      { id: 'river', kind: 'water', material: 'water', channel: 1, pos: [0, -1.3, 0], radius: 5.0, g: 500 },
      { id: 'dye', kind: 'cloud', material: 'pollen', body: false, g: 900, points: RIVER },
      { id: 'rock', kind: 'spheres', material: 'stone', channel: 2, points: [[-0.6, -1.25, 0.4]], radius: 0.4, g: 120 },
      { id: 'wave', kind: 'tubes', material: 'brass', channel: 3, paths: [WAVE], thick: 0.035, g: 200 },
      { id: 'ruler', kind: 'bar', material: 'brass', channel: 3, a: [1.0, -1.3, 0.6], b: [1.0, 0.0, 0.6], thick: 0.03, g: 80 },
      ...plate('h', 'height held: 0.40', [2.6, 0.4, 0.6], { height: 0.26 }),
    ], 0),
    ...tag([
      { id: 'axes', kind: 'tubes', material: 'iron', channel: 2, straight: true, paths: [[[QX(0), QY(0), 0], [QX(NQ), QY(0), 0]], [[QX(0), QY(0), 0], [QX(0), QY(7), 0]]], thick: 0.02, g: 160 },
      { id: 'curve', kind: 'tubes', material: 'brass', channel: 1, paths: [CURVE], thick: 0.04, g: 400 },
      { id: 'kneeMark', kind: 'bar', material: 'gold', channel: 3, a: [QX(knee()), QY(0), 0.05], b: [QX(knee()), QY(6.5), 0.05], thick: 0.015, g: 80 },
      ...plate('params', `stored: service ${QUEUE.S} s, thinking ${QUEUE.Z} s`, [-1.2, 2.6, 0], { height: 0.24 }),
    ], 1),
    ...tag([...goStones(TWO_EYES, -2.3, 'two'), ...goStones(ONE_EYE, 2.3, 'one'),
      ...plate('live', 'two eyes: lives', [-2.3, 1.3, 0], { height: 0.26 }),
      ...plate('die', 'one eye: dies', [2.3, 1.3, 0], { height: 0.26 }),
    ], 2, Infinity),
  ],
  labels: (local, end) => [
    { id: 'n', text: `users 1 to ${NQ}: response turns up near ${knee().toFixed(1)}`, at: [2.6, 0.9, 0.4], tone: 'gold', alpha: window(local, 13.0, 13.8, 21.4, 22.0) },
    { id: 'r', text: `${response(10).toFixed(2)} s at 10 users · ${response(35).toFixed(2)} s at 35 · ${response(60).toFixed(2)} s at 60`, at: [0.8, 2.0, 0.4], tone: 'light', alpha: window(local, 15.4, 16.2, 21.4, 22.0) },
    { id: 'go', text: `every 2 x 5 position with 1 to 3 empty points (${GO_CASES.length}): lives exactly with two eyes`, at: [0, -1.55, 0.4], tone: 'gold', alpha: end(25.0) },
  ],
};

// ---- screenplay ----------------------------------------------------------------------------------------------------------
const V = (at, z, y = 0.5, x = 0, ly = 0.3, sp = 10.0) => VIEW(at, [x, y, z], [x * 0.3, ly, 0], sp);
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  dust: [[0, [0, 0.41, 0], 9.1], [12.4, [-0.1, 0.5, 0], 8.5]],
  terraces: [[0, [0.06, -0.06, 0], 9.8], [23.6, [0, 0.2, 0], 9.6]],
  cone: [[0, [-0.29, 0.46, 0], 9.35], [19.6, [0, -0.2, 0], 8.95]],
  standing: [[0, [0.05, 0.36, 0], 9.8], [6.2, [0.2, -1.27, 0.14], 8.45], [12.4, [0, 0.4, 0], 8.8], [22.8, [0, 0.4, 0], 9.0]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep09d6',
  title: 'Levels in nature, and what floats on them',
  scenes: [
    {
      id: 'dust', dur: 30, title: 'Teams, nuclei and quarks',
      beats: [
        { at: 0.4, say: 'Weather has levels too: a dust devil, a front, a season.' },
        { at: 5.2, say: 'Is a gust an assembly-level chunk? Is an ice age one event?' },
        { at: 10.4, say: 'In a team, players stay themselves, changed a little by the game.' },
        { at: 15.2, say: 'Weak coupling: each part described alone, plus a small correction.' },
        { at: 20.2, say: 'A nucleus swallows its parts; quarks cannot be pulled out at all.' },
        { at: 25.4, say: 'Still, quarks explain: real as a level, never as loose beads.' },
      ],
      camera: [V(0, 10.4, 0.6, 0, 0.3), V(15, 10.2, 0.5, 0, 0.3), V(30, 10.4, 0.5, 0, 0.3)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 10.2, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'terraces', dur: 34, title: 'Sealed off',
      beats: [
        { at: 0.4, say: 'Each science works on chunks the level below hands up.' },
        { at: 4.6, say: 'Averaged upward, a change at the bottom fades away.' },
        { at: 9.4, say: 'Sealed off like a ship\'s compartments: leaks reach only neighbours.' },
        { at: 13.0, say: 'But a chain that amplifies carries one flip all the way up.' },
        { at: 17.8, say: 'Whether sealing is nature or theory, the chapter leaves open.' },
        { at: 22.4, say: 'The book\'s Cooper pairs glide through the metal unhindered.' },
        { at: 27.4, say: 'Its reason is wrong: the lattice binds them despite repulsion.' },
      ],
      camera: [V(0, 10.4, 0.6, 0, 0.3, 10.4), V(3.0, 9.4, 3.8, 0, -0.1, 10.4), V(20, 9.4, 3.8, 0, -0.1, 10.4), V(23, 10.6, 0.6, 0, 0.3, 10.4), V(34, 10.6, 0.6, 0, 0.3, 10.4)],
      shots: [{ at: 0.4, dur: 2.8, lift: 0.6, stagger: 0.5 }, { at: 12.2, dur: 1.2, lift: 0.2, stagger: 0.2 }, { at: 21.8, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'cone', dur: 30, title: 'Chunking against determinism',
      beats: [
        { at: 0.4, say: 'Chunked models trade exact prediction for simplicity.' },
        { at: 4.6, say: 'Poured sand builds the same slope, every time.' },
        { at: 8.8, say: 'A grain on a blade falls either way at a breath.' },
        { at: 12.6, say: 'A gas cancels its parts; a pinball multiplies one.' },
        { at: 17.4, say: 'A program does only what you said, yet surprises you.' },
        { at: 22.0, say: 'You knew the digits would lie in 0 to 9, not which.' },
        { at: 26.4, say: 'A joke: we expect laughter or silence, a space of outcomes.' },
      ],
      camera: [V(0, 10.4, 0.6, 0, 0.3), V(16, 10.2, 0.6, 0, 0.4), V(30, 10.6, 0.6, 0, 0.4)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 17.0, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'standing', dur: 34, title: 'Epiphenomena',
      beats: [
        { at: 0.4, say: 'Behind a rock a wave stands still while the water runs through.' },
        { at: 5.4, say: 'Its height belongs to the flow, not to any drop of water.' },
        { at: 10.4, say: 'A system handled thirty-five users, then slowed to a crawl.' },
        { at: 15.0, say: 'There is no 35 stored anywhere to change to 60.' },
        { at: 21.0, say: 'In Go, two eyes live: no rule says so, yet it follows.' },
        { at: 26.0, say: 'Is mind such a pattern, floating free of its neurons?' },
        { at: 30.4, say: 'The fugue that follows takes these questions to an ant colony.' },
      ],
      camera: [V(0, 10.6, 0.6, 0, 0.4), V(3.0, 9.8, 2.4, 0, -0.8, 9.8), V(9, 10.2, 1.4, 0, -0.2, 10.0), V(13, 10.6, 0.5, 0, 0.3, 10.2), V(34, 10.6, 0.5, 0, 0.3, 10.2)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.6, stagger: 0.5 }, { at: 10.2, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 20.8, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
  ],
}, PHONE));

// ---- cast and proofs ---------------------------------------------------------------------------------------------------------
export const CAST = Object.freeze([
  part('nearly decomposable systems', 'dust devil', 'sand', 'dust', 'weakly coupled parts keep their own motion; strongly coupled ones lose it', 'a small whirl that keeps its shape inside a larger front',
    'levels.coupling', 'weather levels blur into each other; quarks are not beads'),
  part('sealing-off', 'staircase', 'stone', 'terraces', 'a change averaged upward fades by a quarter at every level', 'each step holds its own water and seeps only to the next',
    'levels.leak', 'water runs only downhill; influence between levels runs both ways'),
  part('a chunked law', 'funnel', 'brass', 'cone', 'many grains, one repeatable slope; one grain, an unpredictable fall', 'a funnel heaps the same cone every pour',
    'levels.repose', 'the cone\'s slope is rough; the gas law is exact'),
  part('an epiphenomenon', 'river', 'water', 'standing', 'a property of the whole stored in no part, like a load limit', 'a wave that holds its height while no water stays in it',
    'levels.queue', 'a wave is a simple pattern; a load limit belongs to an intricate system'),
  part('two eyes live', 'pebble', 'stone', 'standing', 'a consequence of the rules that no rule states', 'stones whose group survives only with two separate holes',
    'levels.go', 'real Go has two players; here black only passes'),
]);

export const PROOFS = Object.freeze({
  'levels.coupling': P('for 20 coupling strengths from 0.002 up, the change in an oscillator\'s motion caused by its coupled neighbour grows with the coupling, staying below 0.02 for the weakest and above 0.3 for the strongest', () => {
    let cases = 0;
    for (let i = 0; i < CHANGES.length; i += 1) { cases += 1; if (i && !(CHANGES[i] >= CHANGES[i - 1])) return fail(cases, `at ${COUPLINGS[i]}`); }
    return CHANGES[0] < 0.02 && CHANGES.at(-1) > 0.3 ? { ok: true, cases } : fail(cases, `${CHANGES[0]} .. ${CHANGES.at(-1)}`);
  }),
  'levels.leak': P('in 20 runs a single flipped bit at the bottom of eight levels moves each level above it by exactly 4^-k when averaged, and flips every level when passed up by parity', () => {
    let cases = 0;
    for (let s = 1; s <= 20; s += 1) {
      cases += 1; const { mean, parity } = leak(s);
      if (mean.some((d, k) => Math.abs(d - 4 ** -k) > 1e-12) || parity.some((d) => d !== 1)) return fail(cases, `run ${s}`);
    }
    return { ok: true, cases };
  }),
  'levels.repose': P('20 seeded pours of 1,500 grains each build a flank whose slope stays within 0.15 of the mean; 20 grains started 10^-9 apart fall both ways; the program\'s pi matches the known first 50 digits', () => {
    let cases = 0;
    for (const s of POURS) { cases += 1; if (Math.abs(s - SLOPE) > 0.15) return fail(cases, `slope ${s}`); }
    if (!(leftN > 0 && leftN < 20)) return fail(cases, 'all fell one way');
    if (!PI100.startsWith(PI_KNOWN)) return fail(cases, 'pi');
    return { ok: true, cases };
  }),
  'levels.queue': P('for 1 to 60 users the exact mean response time never falls, stays within twice the bare service time up to 10 users, and the curve\'s asymptotes meet at 35 users, a number set nowhere in the model', () => {
    let cases = 0;
    for (let n = 1; n <= 60; n += 1) { cases += 1; if (n > 1 && response(n) < response(n - 1) - 1e-12) return fail(cases, `n = ${n}`); if (n <= 10 && response(n) > 2 * QUEUE.S) return fail(cases, `n = ${n} too slow`); }
    return Math.abs(knee() - 35) < 0.5 && !Object.values(QUEUE).includes(35) ? { ok: true, cases } : fail(cases, `knee ${knee()}`);
  }),
  'levels.go': P('on every 2 x 5 board where one black group leaves 1 to 3 empty points and passes, white can capture it exactly when the empty points form fewer than two separate regions', () => {
    let cases = 0;
    for (const b of GO_CASES) { cases += 1; if (whiteKills([...b]) !== (regions(b) < 2)) return fail(cases, b.join('')); }
    return whiteKills([...ONE_EYE]) && !whiteKills([...TWO_EYES]) ? { ok: true, cases } : fail(cases, 'the shown positions');
  }, { cases: GO_CASES.length, domain: 'every 2 x 5 board of one black group with 1 to 3 empty points' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'BCS theory; Cooper pair; M/M/1 queue; Life and death (Go), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/BCS_theory',
  note: 'A deep dive of episode 9. Captions are original; the coupled oscillators, the eight-level stack, the sandpile, the chaotic grain, the user queue and the Go search are our own models, computed; the correction of the book\'s account of superconductivity follows BCS theory.',
});

// What holds it all up (ep09-stand-e.js): thin iron rods behind the plates, legs under the steps and the funnel's post, on the
// channel of what they hold; particles, drops in flight and the drawn graph hang on purpose.
const PARTICLE = 'a particle in a diagram of bound parts: nothing at that scale rests on the ground';
const plateTop = (p) => bounds(p).hi[1] + 0.004;
const dustStood = stood(dustSet, (ps) => {
  const k2 = ps.find((p) => p.id === 'k2-plate');
  return holdUp(ps, {
    'season-plate': (p) => under('dust-season', p, { back: true, floorY: -1.95 + 0.1 + 0.004 }),
    ...Object.fromEntries(TEAM.map((_, k) => [`team${k}`, () => PARTICLE])),
    nucleus: () => PARTICLE, q0: () => PARTICLE, q1: () => PARTICLE, q2: () => PARTICLE,
    glue: () => 'the bonds between quarks, drawn as rods of a diagram',
    'k1-plate': (p) => under('dust-k1', p, { back: true, spread: 0.2, floorY: plateTop(k2) }),
    'k2-plate': (p) => under('dust-k2', p, { back: true, spread: 0.26 }),
  });
});
const DROP = 'a drop of water tossed up by the flip below it, in flight';
const terracesStood = stood(terracesSet, (ps) => holdUp(ps, {
  ...Object.fromEntries(LEVELS.flatMap((_, k) => ['m', 'p'].flatMap((m) => [
    [`${m}s${k}`, (p) => (k ? under(`terraces-${m}step${k}`, p) : [])], [`${m}d${k}`, () => DROP]]))),
  pegs: () => 'the ions of a metal lattice, drawn as a diagram',
  pair: () => 'an electron pair gliding through the lattice',
  'book-plate': (p) => under('terraces-book', p, { back: true }),
}));
const TABLE_TOP = -1.95 + 0.1 + 0.004;
const coneStood = stood(coneSet, (ps) => holdUp(ps, {
  funnel: (p) => { const b = bounds(p); return [rod('cone-funnel-post', [b.c[0], b.hi[1] - 0.03, b.lo[2] - 0.026], p, { floorY: TABLE_TOP })]; },
  'p20-plate': (p) => under('cone-p20', p, { back: true, floorY: TABLE_TOP }),
  'fall-plate': (p) => under('cone-fall', p, { back: true, floorY: TABLE_TOP }),
  tape: (p) => under('cone-tape', p, { back: true, spread: 0.45 }),
  'prog-plate': (p) => under('cone-prog', p, { back: true, spread: 0.3 }),
}));
const GRAPH = 'a drawn graph of response time against users';
const goLegs = (id, p) => [-1, 1].map((s) => rod(`${id}-leg${s < 0 ? 'L' : 'R'}`, [p.xs[2] + s * 1.2, -0.5, -0.28], p));
const standingStood = stood(standingSet, (ps) => holdUp(ps, {
  rock: (p) => [rod('standing-rock-pin', [-0.6, -1.6, 0.4], p)],
  wave: () => 'the standing wave\'s profile drawn over the water',
  ruler: (p) => [rod('standing-ruler-foot', [1.0, -1.3, 0.6], p, { thick: 0.03 })],
  'h-plate': (p) => under('standing-h', p, { back: true }),
  axes: () => GRAPH, curve: () => GRAPH, kneeMark: () => GRAPH,
  'params-plate': (p) => under('standing-params', p, { back: true, spread: 0.25 }),
  twog: (p) => goLegs('standing-twoboard', p), oneg: (p) => goLegs('standing-oneboard', p),
  'live-plate': (p) => [-1, 1].map((s) => rod(`standing-live-leg${s < 0 ? 'L' : 'R'}`, [p.pos[0] + s * 0.4, bounds(p).lo[1] + 0.25, -0.076], p)),
  'die-plate': (p) => [-1, 1].map((s) => rod(`standing-die-leg${s < 0 ? 'L' : 'R'}`, [p.pos[0] + s * 0.4, bounds(p).lo[1] + 0.25, -0.076], p)),
}));

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: { dust: dustStood, terraces: terracesStood, cone: coneStood, standing: standingStood }, credit: CREDIT, index: INDEX, glyph, n });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  dust: "our toy: coupled oscillators",
  terraces: "our toy: an eight-level stack",
  cone: "our toys: a sandpile, a chaotic grain",
  standing: "our toys: a user queue, a tiny Go board",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
