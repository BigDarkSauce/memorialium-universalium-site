/**
 * Episode 13, deep dive 6: "Supernatural numbers" (plan s4.dv26; chapter XIV, the two ways to plug the hole and what
 * ~G brings with it). A stone road forks at the parallel postulate and again at G; milestones show older widenings of
 * number (−1, ½, √2, i), each solving an equation the old numbers could not, with old laws rechecked in the new numbers.
 * A brass ruler's numbers run out and unmarked notches go on: in a model made of pairs, one notch past every numeral is
 * the witness ~G needs, and there is no least such notch. Faint stars above the numbered ones: i and −i swap and no law
 * notices. Two chalk tables, plus and times, that no program can fill for a countable supernatural model (Tennenbaum),
 * and an ice sliver for an infinitesimal (dual numbers give exact derivatives). Every check is computed below.
 */
import { build } from '../../core/cinema/timeline.js';
import { isProofPair } from '../../core/geb/godelnum-cinema.js';
import { makeDive, P, every, at, fade, span } from './ep13-kit.js';
import { rod, floated, phonedPlay } from './ep13-stand-h.js';

// ---- number systems, exactly: a + b·√d with rational a, b (BigInt fractions) -----------------------------------------
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
const qa = (x, y) => Q(x[0] * y[1] + y[0] * x[1], x[1] * y[1]); const qm = (x, y) => Q(x[0] * y[0], x[1] * y[1]);
const qe = (x, y) => x[0] === y[0] && x[1] === y[1];
/** The field Q(√d): numbers [a, b] meaning a + b√d. d = 0 gives the rationals (and so the integers). */
export const field = (d) => ({
  add: (x, y) => [qa(x[0], y[0]), qa(x[1], y[1])],
  mul: (x, y) => [qa(qm(x[0], y[0]), qm(qm(x[1], y[1]), Q(d))), qa(qm(x[0], y[1]), qm(x[1], y[0]))],
  eq: (x, y) => qe(x[0], y[0]) && qe(x[1], y[1]),
  num: (n, m = 1n) => [Q(n, m), Q(0)], unit: [Q(0), Q(1)],
});
/** The four milestones: the equation, the system it was unsolvable in, the wider one, and a witness that solves it there. */
export const MILESTONES = Object.freeze([
  { eq: 'Sa=0', old: 'natural numbers', wide: 'integers', name: '−1', d: 0n, x: (F) => F.num(-1), holds: (F, x) => F.eq(F.add(x, F.num(1)), F.num(0)) },
  { eq: 'a+a=S0', old: 'integers', wide: 'rationals', name: '½', d: 0n, x: (F) => F.num(1, 2), holds: (F, x) => F.eq(F.add(x, x), F.num(1)) },
  { eq: 'a·a=SS0', old: 'rationals', wide: 'the reals', name: '√2', d: 2n, x: (F) => F.unit, holds: (F, x) => F.eq(F.mul(x, x), F.num(2)) },
  { eq: 'S(a·a)=0', old: 'the reals', wide: 'complex numbers', name: 'i', d: -1n, x: (F) => F.unit, holds: (F, x) => F.eq(F.add(F.mul(x, x), F.num(1)), F.num(0)) },
]);
/** Old laws of + and · rechecked in a wider system on sampled triples (commutative, associative, distributive, 0 and 1). */
export function lawsHold(d, samples = 5) {
  const F = field(d); const pick = (k) => [Q(k * 3 - 7, (k % 4) + 1), Q(d ? (k % 3) - 1 : 0, (k % 2) + 1)];
  let n = 0;
  for (let i = 0; i < samples; i += 1) {
    const [x, y, z] = [pick(i), pick(i + 3), pick(i + 7)];
    const laws = [F.eq(F.add(x, y), F.add(y, x)), F.eq(F.mul(x, y), F.mul(y, x)), F.eq(F.add(F.add(x, y), z), F.add(x, F.add(y, z))), F.eq(F.mul(F.mul(x, y), z), F.mul(x, F.mul(y, z))), F.eq(F.mul(x, F.add(y, z)), F.add(F.mul(x, y), F.mul(x, z))), F.eq(F.add(x, F.num(0)), x), F.eq(F.mul(x, F.num(1)), x)];
    if (!laws.every(Boolean)) return { ok: false, n };
    n += laws.length;
  }
  return { ok: true, n };
}

// ---- a model made of pairs: (k, n) is the n-th notch of block k; block 0 with n >= 0 are the numerals ------------------
export const isNumeral = ([k, n]) => k === 0 && n >= 0;
export const succ = ([k, n]) => [k, n + 1];
export const plus = ([k1, n1], [k2, n2]) => [k1 + k2, n1 + n2];
export const less = ([k1, n1], [k2, n2]) => k1 < k2 || (k1 === k2 && n1 < n2);
/** A point of the model: numerals (0, n), n >= 0, and supernaturals (k, n), k >= 1, n any integer. */
const POINTS = (() => { const out = []; for (let n = 0; n < 10; n += 1) out.push([0, n]); for (let k = 1; k <= 3; k += 1) for (let n = -15; n <= 14; n += 1) out.push([k, n]); return out; })();

// ---- conjugation: i and −i cannot be told apart by any polynomial with rational coefficients -----------------------
const POLYS = Array.from({ length: 20 }, (_, s) => [s - 9, (s * 7) % 5 - 2, (s * 3) % 4, s % 3 === 0 ? 1 : -1].map((c) => Q(c, (s % 3) + 1)));
const evalPoly = (F, coeffs, x) => coeffs.reduceRight((acc, c) => F.add(F.mul(acc, x), [c, Q(0)]), F.num(0));
const conj = ([a, b]) => [a, Q(-b[0], b[1])];
export function conjugationHolds() { const F = field(-1n); const i = F.unit; const mi = [Q(0), Q(-1)]; return POLYS.map((p) => F.eq(conj(evalPoly(F, p, i)), evalPoly(F, p, mi))); }

// ---- dual numbers: x + ε with ε² = 0; f(x + ε) = f(x) + f′(x)ε, exactly, for polynomials ----------------------------
const dual = { add: ([a, b], [c, d]) => [a + c, b + d], mul: ([a, b], [c, d]) => [a * c, a * d + b * c] };
const COEFFS = [3n, -2n, 0n, 1n, 2n]; // 3 − 2x + x³ + 2x⁴
const fDual = (x) => COEFFS.reduceRight((acc, c) => dual.add(dual.mul(acc, x), [c, 0n]), [0n, 0n]);
const fPrime = (x) => COEFFS.reduce((s, c, k) => (k ? s + BigInt(k) * c * x ** BigInt(k - 1) : s), 0n);
const fVal = (x) => COEFFS.reduce((s, c, k) => s + c * x ** BigInt(k), 0n);
export const dualPoints = () => Array.from({ length: 30 }, (_, k) => BigInt(k - 15)).map((x) => { const [v, d] = fDual([x, 1n]); return v === fVal(x) && d === fPrime(x); });

/** Numbers 0..20 000 tried as proofs of MU (the MIU stand-in for G, as in episode 13's well): computed once. */
let SEARCH = null;
const searched = () => (SEARCH ??= (() => { const checked = 20000; for (let k = 0; k <= checked; k += 1) if (isProofPair(BigInt(k), 30n).ok) return { checked, none: false }; return { checked, none: true }; })());

// ---- sets --------------------------------------------------------------------------------------------------------
const seg = (id, a, b, w = 0.9) => { const dx = b[0] - a[0]; const dz = b[2] - a[2]; const len = Math.hypot(dx, dz); return { id, kind: 'slab', material: 'stone', channel: 1, pos: [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2], rot: [Math.PI / 2, 0, Math.atan2(dz, dx)], size: [len, w, 0.08], n: 260, k: 0.45 }; };
const ROAD = { s: [0, -2.2, 5], f1: [0, -2.2, 1], e: [-2.6, -2.2, -3], n: [2.6, -2.2, -3], g: [1.0, -2.2, -7], ng: [4.4, -2.2, -7] };
const sign = (id, p, text, mat = 'gold') => [
  { id: `${id}-post`, kind: 'bar', material: 'root', a: [p[0], -2.2, p[2]], b: [p[0], -0.4, p[2]], thick: 0.06, n: 80 },
  { id: `${id}-board`, kind: 'slab', material: 'stone', pos: [p[0], -0.25, p[2]], size: [Math.max(1.6, text.length * 0.17 + 0.4), 0.46, 0.08], n: 160 },
  { id: `${id}-words`, kind: 'text', text, pos: [p[0], -0.25, p[2] + 0.12], height: 0.27, font: 'serif', material: mat, channel: 3, n: Math.min(400, text.length * 22) },
];
const roadsSet = [
  seg('r0', ROAD.s, ROAD.f1), seg('r1', ROAD.f1, ROAD.e), seg('r2', ROAD.f1, ROAD.n), seg('r3', ROAD.n, ROAD.g), seg('r4', ROAD.n, ROAD.ng),
  ...sign('roads-s1', [-1.6, 0, -1.0], 'Euclid'), ...sign('roads-s2', [1.7, 0, -1.0], 'non-Euclid'), ...sign('roads-s3', [1.2, 0, -5.2], 'TNT + G'), ...sign('roads-s4', [4.0, 0, -5.2], 'TNT + ~G', 'rust'),
];
const MS_X = [-4.6, -3.0, -1.4, 0.2];
const milesSet = [
  seg('r0', [-5.4, -2.2, 2.2], [1.2, -2.2, 2.2], 1.0),
  ...MILESTONES.flatMap((m, i) => [
    { id: `m${i}`, kind: 'slab', material: 'stone', pos: [MS_X[i], -1.3, 2.2], size: [1.4, 1.7, 0.25], n: 260 },
    { id: `m${i}e`, kind: 'text', text: m.eq, pos: [MS_X[i], -0.8, 2.42], height: 0.26, material: 'gold', channel: 3, n: 220 },
    { id: `m${i}n`, kind: 'text', text: m.name, pos: [MS_X[i], -1.55, 2.42], height: 0.6, font: 'serif', material: 'gold', channel: 3, n: 140 },
  ]),
  { id: 'mG', kind: 'slab', material: 'stone', pos: [2.2, -1.3, 2.2], size: [1.6, 1.7, 0.25], n: 260 },
  { id: 'mGe', kind: 'text', text: '~G', pos: [2.2, -0.8, 2.42], height: 0.3, material: 'rust', channel: 3, n: 120 },
  { id: 'mGn', kind: 'text', text: 'I', pos: [2.2, -1.55, 2.42], height: 0.6, font: 'serif', material: 'rust', channel: 3, n: 100 },
];
const RL = -4.4; const TICK = 0.55; const NUMS = 10;
const rulerAt = (u) => [RL - 0.3 + u * (5.2 - RL + 0.3), -0.6 - 0.16 + 0.004, -6 * u];
const rulerSet = (glow) => [
  { id: 'ruler', kind: 'bar', material: 'brass', a: [RL - 0.3, -0.6, 0], b: [5.2, -0.6, -6], thick: 0.16, n: 700 },
  ...[0.1, 0.33, 0.9].map((u, k) => rod(`ruler-ruler-leg${k}`, rulerAt(u), {})),
  ...Array.from({ length: 22 }, (_, k) => { const u = k / 21; const x = RL + u * 9.6 * 0.95; const z = -6 * (x - RL + 0.3) / 9.9; return { id: `t${k}`, kind: 'bar', material: 'brass', a: [x, -0.45, z], b: [x, k < NUMS ? 0.05 : -0.1, z], thick: 0.025, n: 30 }; }),
  ...Array.from({ length: NUMS }, (_, k) => { const x = RL + (k / 21) * 9.6 * 0.95; const z = -6 * (x - RL + 0.3) / 9.9; return { id: `n${k}`, kind: 'text', text: String(k), pos: [x, 0.35, z], height: 0.36, material: 'gold', channel: 3, n: 60 }; }),
  ...(glow ? [
    { id: 'witness', kind: 'spheres', material: 'gold', channel: 1, points: [[RL + (17 / 21) * 9.6 * 0.95, 0.15, -6 * (RL + (17 / 21) * 9.6 * 0.95 - RL + 0.3) / 9.9]], radius: 0.17, n: 120 },
    { id: 'halo', kind: 'grains', material: 'light', n: 500, k: 0.6, pts: (j, g) => { const x = RL + (17 / 21) * 9.6 * 0.95; const a = g(85) * Math.PI * 2; const r = 0.25 + 0.5 * g(86); return [x + r * Math.cos(a), 0.15 + r * Math.sin(a), -6 * (x - RL + 0.3) / 9.9]; } },
  ] : []),
];
const STARS = Array.from({ length: 8 }, (_, k) => [-3.6 + k * 1.0, -0.6, 0]);
const starsSet = [
  floated({ id: 'cat', kind: 'spheres', material: 'gold', channel: 2, points: STARS, radius: 0.13, n: 320 }, 'stars of the catalogue: points of light in the night sky'),
  ...STARS.map((p, k) => ({ id: `cn${k}`, kind: 'text', text: String(k + 1), pos: [p[0], p[1] - 0.5, 0], height: 0.32, material: 'chalk', channel: 3, n: 40 })),
  floated({ id: 'pair', kind: 'spheres', material: 'glass', channel: 1, points: [[-1.2, 1.6, 0], [1.2, 1.6, 0]], radius: 0.24, n: 200, live: (l) => { const a = Math.PI * span(l, 13.5, 16.5); return { points: [[-1.2 * Math.cos(a), 1.6 + 0.6 * Math.sin(a), 1.2 * Math.sin(a) * 0.5], [1.2 * Math.cos(a), 1.6 - 0.6 * Math.sin(a), -1.2 * Math.sin(a) * 0.5]] }; } }, 'two stars in the sky, i and −i, swapping places'),
  { id: 'faint', kind: 'grains', material: 'starlight', n: 900, k: 0.35, pts: (j, g) => [(g(87) - 0.5) * 9, 0.4 + g(88) * 3.0, -1 - g(89) * 3] },
];
const CELLS = 4;
const tableSet = (x0, op, filled) => [
  { id: `${op}slab`, kind: 'slab', material: 'chalk', channel: 1, pos: [x0, 0.3, -0.1], size: [3.2, 3.2, 0.08], n: 400, k: 0.3 },
  rod(`tables-${op === '+' ? 'plus' : 'times'}-post`, [x0, 0.3 - 1.6 + 0.004, -0.1], { channel: 1 }),
  { id: `${op}grid`, kind: 'grid', material: 'iron', xs: Array.from({ length: CELLS + 1 }, (_, c) => x0 - 1.4 + c * 0.7), ys: Array.from({ length: CELLS + 1 }, (_, r) => 1.7 - r * 0.7), z: 0.0, thick: 0.02, n: 300 },
  { id: `${op}h`, kind: 'text', text: op, pos: [x0 - 1.05, 1.35, 0.06], height: 0.45, material: 'rust', channel: 3, n: 80 },
  ...Array.from({ length: (CELLS - 1) * (CELLS - 1) }, (_, i) => { const r = Math.floor(i / 3) + 1; const c = (i % 3) + 1; return { id: `${op}c${i}`, kind: 'text', text: filled ? '·' : '?', pos: [x0 - 1.05 + c * 0.7, 1.35 - r * 0.7, 0.06], height: 0.36, material: 'rust', channel: 3, n: 30 }; }),
];
const tablesSet = [...tableSet(-2.1, '+', false), ...tableSet(2.1, '×', false)];
const sliverSet = [
  floated({ id: 'sliver', kind: 'lens', material: 'ice', pos: [0, 0.4, 0], radius: 1.6, thick: 0.05, rot: [0.3, 1.2, 0.4], n: 700 }, 'a sliver of ice drifting in the falling snow, as thin as ε'),
  { id: 'eps', kind: 'text', text: 'ε² = 0', pos: [0, -1.6, 0.2], height: 0.5, material: 'ice', channel: 3, n: 300 },
  { id: 'cold', kind: 'grains', material: 'snow', n: 600, k: 0.4, pts: (j, g) => [(g(90) - 0.5) * 7, -2 + g(91) * 5, (g(92) - 0.5) * 3] },
];

const SETS = { dust: [], 'roads:fork': roadsSet, 'roads:miles': milesSet, 'ruler:plain': rulerSet(false), 'ruler:glow': rulerSet(true), stars: starsSet, tables: tablesSet, sliver: sliverSet };

// ---- screenplay ---------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({ roads: [[0, [0.91, -0.04, -2.61], 9], [6.6, [1.03, -1.73, -2.82], 8.77], [12, [0.87, -1.56, -2.43], 8.77], [17.6, [-1.1, -1.2, 2.77], 9]], ruler: [[0, [-2.37, 0.71, -1.64], 6.54], [6.8, [-0.9, -0.77, -2.67], 8.99], [12, [-0.7, -0.84, -3.19], 9.34], [18, [-0.8, -0.87, -3.6], 9.07], [27.2, [-1.1, -0.83, -3.44], 8.61]], stars: [[0, [0, 1.56, 0.09], 9], [6.4, [-0.04, 0.15, 0.43], 8.93], [22, [-0.04, 0.16, 0.03], 8.61]], tables: [[0, [-0.02, 1.5, -0.03], 8.6], [6.6, [0.07, 0.02, 0], 8.6], [23.8, [-0.07, 0.35, -0.03], 7.2]] });
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep13d6',
  title: 'Supernatural numbers',
  scenes: [
    {
      id: 'roads', dur: 30, title: 'Two forks in one road',
      beats: [
        { at: 0.5, say: 'Geometry forked at the fifth postulate: keep it, or deny it.' },
        { at: 5.8, say: 'Arithmetic forks at G: add G, the standard road, or add ~G.' },
        { at: 11.2, say: 'Saccheri denied the postulate, then flinched. Do not flinch at ~G.' },
        { at: 16.4, say: 'Number has widened before: −1, ½, √2, i each solved an equation.' },
        { at: 22.0, say: 'Those widenings were open. ~G seems to deny what each instance proves.' },
      ],
      camera: [at(0, [0.6, 2.4, 10.4], [0.8, -1.2, -2], 9), at(14, [1.4, 1.4, 9.6], [0.8, -1.2, -2.6], 9), at(17, [-1.2, 0.6, 9.6], [-1.2, -1.2, 2.2], 8.4), at(30, [-0.8, 0.8, 10], [-1.2, -1.2, 2.2], 8.4)],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'roads:fork', dur: 3.6, lift: 0.8, stagger: 0.6 }, { at: 15.8, key: 'roads:miles', dur: 2.4, lift: 0.6, stagger: 0.4 }],
    },
    {
      id: 'ruler', dur: 30, title: 'Notches past every number',
      beats: [
        { at: 0.4, say: '~G says some number proves G. The instances say: not 0, not 1…' },
        { at: 6.0, say: 'Together they look contradictory: omega-inconsistent, not inconsistent.' },
        { at: 11.2, say: 'Read "some number" more widely: notches past every numbered one.' },
        { at: 16.4, say: 'The witness is such a notch: a supernatural number.' },
        { at: 21.6, say: 'Every theorem of TNT holds there too. Supernaturals are not fractions or negatives.' },
        { at: 26.4, say: 'They are whole numbers larger than every natural one.' },
      ],
      camera: [at(2.5, [-1.6, 1.8, 7.6], [-2.6, -0.2, -1], 6.4), at(11, [0, 1.6, 9], [0, -0.2, -3], 9.4), at(30, [1.4, 1.4, 8.6], [0.8, -0.2, -3.4], 8.6)],
      shots: [{ at: 0.3, key: 'ruler:plain', dur: 3.4, lift: 0.8, stagger: 0.5 }, { at: 15.8, key: 'ruler:glow', dur: 1.6, lift: 0.3, stagger: 0.2 }],
    },
    {
      id: 'stars', dur: 26, title: 'Stars beyond the catalogue',
      beats: [
        { at: 0.4, say: 'How big is I, the number that proves G there? No word fits.' },
        { at: 5.6, say: 'Like i, it is fixed only by what it does, not by a size.' },
        { at: 11.0, say: 'i and −i can trade places, and no law of arithmetic notices.' },
        { at: 16.4, say: 'Under ~G, G becomes false: its proof is infinitely long.' },
        { at: 21.2, say: 'No finite proof of G is ever found, so nothing collides.' },
      ],
      camera: [at(2.5, [0, 0.6, 11], [0, 0.4, 0], 9), at(26, [0.6, 0.2, 10.2], [0, 0.6, 0], 8.6)],
      shots: [{ at: 0.3, key: 'stars', dur: 3.4, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'tables', dur: 30, title: 'Tables no program fills',
      beats: [
        { at: 0.4, say: 'Name each supernatural by integers; can a program fill both tables?' },
        { at: 5.8, say: 'The chapter says not both. Tennenbaum proved more: neither one.' },
        { at: 11.4, say: 'A model of addition alone, like our ruler, can be computed. TNT\'s cannot.' },
        { at: 17.0, say: 'Fractions of supernaturals give infinitesimals: an ice sliver thinner than any size.' },
        { at: 23.0, say: 'With ε² = 0, derivatives come out exact: nonstandard analysis.' },
      ],
      camera: [at(2.5, [0, 0.8, 10.6], [0, 0.4, 0], 8.6), at(16, [0, 0.6, 10.4], [0, 0.4, 0], 8.6), at(30, [0.6, 0.6, 9], [0, 0.0, 0], 7)],
      shots: [{ at: 0.3, key: 'tables', dur: 3.4, lift: 0.8, stagger: 0.5 }, { at: 16.8, key: 'sliver', dur: 2.0, lift: 0.5, stagger: 0.4 }],
    },
  ],
}, FRAMES));

// ---- labels ------------------------------------------------------------------------------------------------------
function labelsAt(scene, local, L) {
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'roads') {
    L('nat', 'adding G is the natural road; ~G is not its mirror image', [2.2, 0.9, -3], { tone: 'dim', size: 'sm', alpha: fade(local, 7.0, 7.8, 15.2, 15.6) });
    MILESTONES.forEach((m, i) => { const F = field(m.d); const ok = m.holds(F, m.x(F)); L(`ms${i}`, `${m.name} ${ok ? '✓' : '✗'}`, [MS_X[i], 0.05, 2.4], { tone: ok ? 'gold' : 'ember', size: 'sm', alpha: end(17.0 + i * 0.4, 17.8 + i * 0.4) }); });
    const laws = [0n, 2n, -1n].map((d) => lawsHold(d)); const n = laws.reduce((s, x) => s + x.n, 0);
    L('laws', `old laws rechecked in the wider numbers: ${n} ${laws.every((x) => x.ok) ? '✓' : '✗'}`, [-1.6, 1.0, 2.2], { tone: 'light', alpha: end(19.0, 19.8) });
  }
  if (scene.id === 'ruler') {
    L('none', 'numbered notches: none proves G', [-2.8, 1.1, -1], { tone: 'light', alpha: fade(local, 1.4, 2.2, 11.0, 11.6) });
    L('unmarked', 'unmarked notches: (k, n), k ≥ 1', [2.2, 0.8, -4.4], { tone: 'light', alpha: end(11.6, 12.4) });
    const noLeast = POINTS.filter((p) => !isNumeral(p)).every((p) => !isNumeral([p[0], p[1] - 1]) && less([p[0], p[1] - 1], p));
    L('least', `every supernatural has a smaller one: ${noLeast ? 'yes' : 'no'} (in our sample)`, [0.8, -1.7, -2.4], { tone: 'gold', alpha: fade(local, 17.0, 17.8, 21.0, 21.6) });
    L('brk', 'our pair model has successor, order and addition, not all of TNT', [0.4, -2.3, -2.4], { tone: 'dim', size: 'sm', alpha: end(22.0, 22.8) });
  }
  if (scene.id === 'stars') {
    const ok = conjugationHolds().every(Boolean);
    L('i', 'i', [-1.2, 2.2, 0], { tone: 'light', size: 'lg', lang: undefined, alpha: fade(local, 6.0, 6.8, 13.2, 13.6) });
    L('mi', '−i', [1.2, 2.2, 0], { tone: 'light', size: 'lg', lang: undefined, alpha: fade(local, 6.0, 6.8, 13.2, 13.6) });
    L('swap', `swapping i and −i: ${POLYS.length} expressions, ${ok ? 'no law changes' : 'a law changes'}`, [0, 2.9, 0], { tone: 'gold', alpha: end(16.8, 17.6) });
    const { checked, none } = searched();
    L('found', `numbers 0 to ${checked.toLocaleString('en')} checked against MU's number: ${none ? 'no proof' : 'a proof'}`, [0, -2.6, 0], { tone: 'light', size: 'sm', alpha: end(21.6, 22.4) });
    L('brk', 'a supernatural is a whole number in a model, not a faraway object', [0, -3.1, 0], { tone: 'dim', size: 'sm', alpha: end(22.6, 23.4) });
  }
  if (scene.id === 'tables') {
    L('ch', 'the chapter: index them by triples of integers;\n+ and × cannot both be computed', [0, 2.6, 0.2], { tone: 'light', alpha: fade(local, 1.0, 1.8, 16.2, 16.6) });
    L('tb', 'Tennenbaum (1959): in a countable nonstandard model of Peano arithmetic,\nneither + nor × is computable: stronger than "not both"', [0, -1.85, 0.2], { tone: 'gold', alpha: fade(local, 6.2, 7.0, 16.2, 16.6) });
    const ok = dualPoints().filter(Boolean).length;
    L('dual', `f(x+ε) = f(x) + f′(x)ε: exact at ${ok} of 30 points`, [0, -2.4, 0.2], { tone: 'gold', alpha: end(23.4, 24.2) });
    L('brk', 'dual numbers only sketch the hyperreals', [0, 2.4, 0.2], { tone: 'dim', size: 'sm', alpha: end(24.4, 25.2) });
  }
}

// ---- cast and proofs ---------------------------------------------------------------------------------------------
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  part('the two extensions of TNT', 'compass', 'stone', 'roads', 'a widened number system solves an equation and keeps the old laws', 'a road that forks, each branch a town that works', 'super.widen',
    'earlier widenings changed the domain openly; ~G seems to deny what each instance proves'),
  part('a supernatural number', 'mirage', 'brass', 'ruler', 'a witness past every numeral, with no least such witness', 'notches seen on a ruler past its last number', 'super.ruler',
    'the pair model has only successor, order and addition, not all of TNT'),
  part('I, fixed only by what it does', 'mirror', 'glass', 'stars', 'i and −i satisfy the same laws and can be swapped', 'two stars that are mirror images and trade places', 'super.swap',
    'a supernatural is a whole number in a model, not a faraway object'),
  part('an infinitesimal', 'shards', 'ice', 'tables', 'a number smaller than every size, whose square vanishes', 'a sliver of ice thinner than any measure', 'super.dual',
    'dual numbers only sketch the hyperreals of nonstandard analysis'),
]);

export const PROOFS = Object.freeze({
  'super.widen': P('each of the four equations is solved by its witness in the wider numbers, and 105 instances of old laws hold there on sampled values', () => {
    const r = every(MILESTONES, (m) => { const F = field(m.d); return m.holds(F, m.x(F)) || 'not solved'; });
    const laws = [0n, 2n, -1n].map((d) => lawsHold(d)); const n = laws.reduce((s, x) => s + x.n, 0);
    return r.ok && laws.every((x) => x.ok) ? { ok: true, cases: r.cases + n } : { ok: false, cases: r.cases, fault: r.fault ?? 'a law' };
  }),
  'super.ruler': P('on 100 sampled points of the pair model, successor is one more and order holds, addition commutes, no numeral lies above a supernatural, and every supernatural has a smaller supernatural', () => {
    const pts = POINTS.slice(0, 100);
    return every(pts, (p) => {
      const q = pts[(pts.indexOf(p) * 37) % pts.length];
      if (!less(p, succ(p))) return 'successor not larger';
      if (plus(p, q).join() !== plus(q, p).join()) return 'addition does not commute';
      if (!isNumeral(p) && POINTS.some((x) => isNumeral(x) && !less(x, p))) return 'a numeral above a supernatural';
      if (!isNumeral(p) && !(less([p[0], p[1] - 1], p) && !isNumeral([p[0], p[1] - 1]))) return 'a least supernatural';
      return true;
    });
  }),
  'super.swap': P('for 20 polynomials with rational coefficients, the value at −i is the mirror (conjugate) of the value at i', () => every(conjugationHolds().map((x, i) => ({ i, x })), (c) => c.x || 'differs')),
  'super.dual': P('for f = 3 − 2x + x³ + 2x⁴ at 30 integers, f(x + ε) with ε² = 0 gives f(x) and f′(x) exactly', () => every(dualPoints().map((x, i) => ({ i, x })), (c) => c.x || 'not exact')),
});

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Non-standard model of arithmetic; Tennenbaum\'s theorem, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Tennenbaum%27s_theorem',
  note: 'A deep dive of episode 13. Captions are original; the solved equations, the rechecked laws, the pair model, the swap of i and −i and the dual-number derivatives are computed. Tennenbaum\'s theorem is stated from the open source.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, labelsAt, credit: CREDIT, index: INDEX });
