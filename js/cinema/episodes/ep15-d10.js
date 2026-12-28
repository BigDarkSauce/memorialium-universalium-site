/**
 * Episode 15, deep dive 10: "Goldbach, its mirror and the wondrous path" (plan s4.dv15; docs/rebuild/geb-study/coverage/s4.json).
 * It branches from the church scene, where some questions end in a fixed number of looks and others need a search with no
 * bound, and works the Aria with Diverse Variations through: the even numbers 6 to 30 as sums of two primes, the Tortoise's
 * 1729 that is no prime, the near misses (three primes, a prime and an almost-prime), why a sum test ends and a difference
 * test need not, how parity settles 7 at once, and the wondrous path of 15 and 27 down a stone cascade. Every number is
 * computed in js/core/geb/goldbach-cinema.js. Built with ep15-kit.js.
 */
import { solidity } from '../../core/cinema/bodies.js';
import { isPrime, goldbachWays, factor, threePrimes, primePlusAlmost, sumSearch, differenceSearch, collatz } from '../../core/geb/goldbach-cinema.js';
import { makeDive, FRONT, fade, lerp, ease, vlerp, textProp, part, P, L } from './ep15-kit.js';
import { rod, strut, floated, standing, phonedScenes, FLOOR } from './ep15-stand-m.js';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];

export const ANCHORS = Object.freeze({
  domain: 'Weights and stones',
  anchors: Object.freeze([
    Object.freeze({ noun: 'balance', shares: 'two sides that must come out equal' }),
    Object.freeze({ noun: 'cairn', shares: 'a few stones that settle a whole path' }),
  ]),
});

// ---- computed ----------------------------------------------------------------------------------------------------------------
const EVENS = Array.from({ length: 13 }, (_, i) => 6 + 2 * i); const WAYS = EVENS.map((n) => goldbachWays(n));
const F1729 = factor(1729);
const NEAR = [641, 643, 653];
const DIFF = Array.from({ length: 500 }, (_, i) => 2 + 2 * i).map((n) => ({ n, ...differenceSearch(n) }));
const WORST = DIFF.reduce((a, b) => (b.p > a.p ? b : a));
const C15 = collatz(15); const C27 = collatz(27);

// ---- scene 1: a table of sums, and 1729 -----------------------------------------------------------------------------------
const COL = (i) => [-4.0 + i * 0.62, -1.6, 0];
const sums = {
  id: 'sums', dur: 30, title: 'Sums of two primes',
  beats: [
    { at: 0.4, say: 'Even numbers from 6 to 30, each a sum of two odd primes.' },
    { at: 5.6, say: 'The number of ways wanders up and down: no simple pattern.' },
    { at: 10.8, say: 'No finite table can prove it for every even number.' },
    { at: 15.6, say: 'The Tortoise writes 1742 as 1729 plus 13. But 1729 is no prime.' },
    { at: 21.0, say: 'Achilles\' difference holds: 1747 is prime, and 1747 − 5 = 1742.' },
    { at: 25.6, say: 'Goldbach wrote to Euler in 1742; the joke names hide Gödel and Escher.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.8, 0, 10.2, [0, 0.3, 0]) }, { at: 30, ...FRONT(10.0, 1.2, 0.6, 10.2, [0, 0.3, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const crack = ease((local - 16.4) / 1.4);
    const beads = EVENS.flatMap((n, i) => WAYS[i].map((_, k) => X(COL(i), 0, 0.2 + k * 0.32, 0)));
    const big = [2.3, 1.0, 0.3]; const parts = F1729.map((p, k) => vlerp(big, [1.4 + k * 0.9, 1.0, 0.3], crack));
    return [
      { id: 'base', kind: 'bar', material: 'brass', channel: 1, solid: s, a: [-4.3, -1.6, 0], b: [3.8, -1.6, 0], thick: 0.04, grains: 200 },
      { id: 'beads', kind: 'spheres', material: 'glass', channel: 2, solid: s, radius: 0.13, points: beads, grains: 400 },
      { id: 'whole', kind: 'spheres', material: 'gold', channel: 3, solid: s * fade(local, 15.4, 16.0) * (1 - crack), radius: 0.5, points: [big], grains: 120 },
      { id: 'parts', kind: 'spheres', material: 'stone', channel: 3, solid: s * fade(local, 16.4, 16.8), radius: 0.3, points: parts, grains: 0 },
    ];
  },
  labels(local) {
    const a = fade(local, 3.0, 3.6, this.dur - 0.8, this.dur);
    return [
      ...EVENS.map((n, i) => L(`n${i}`, String(n), X(COL(i), 0, -0.35, 0.2), { tone: 'sand', size: 'xs', alpha: a })),
      ...EVENS.map((n, i) => L(`w${i}`, WAYS[i].map(([p, q]) => `${p}+${q}`).join(' '), X(COL(i), 0, 0.25 + WAYS[i].length * 0.32 + 0.1, 0.2), { tone: 'light', size: 'xs', alpha: fade(local, 5.6, 6.2, 15.0, 15.6) })),
      L('f', `1729 = ${F1729.join(' × ')}: not prime, so 1729 + 13 is no sum of two primes`, [2.4, 2.0, 0.3], { tone: 'ember', size: 'xs', alpha: fade(local, 17.2, 17.8, this.dur - 0.8, this.dur) }),
      L('d', `1747 prime: ${isPrime(1747) ? 'yes' : 'no'} · 1747 − 5 = ${1747 - 5}`, [2.3, 2.45, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 21.2, 21.8, this.dur - 0.8, this.dur) }),
      L('names', 'Goldbach · Kupfergödel · Silberescher: gold, copper, silver', [0, 2.75, 0], { tone: 'sand', size: 'xs', alpha: fade(local, 25.8, 26.4, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 2: near misses ---------------------------------------------------------------------------------------------------
const nearmiss = {
  // 300,000 is the dialogue's figure; Schnirelmann's own constant is usually given as about 800,000 (phase3,
  // dl-aria-with-diverse-variations B.1, marked uncertain there): said as the book's, with the usual figure beside it.
  id: 'nearmiss', dur: 31, title: 'Near misses',
  beats: [
    { at: 0.4, say: 'The book: Schnirelmann proved every number a sum of at most 300,000 primes.' },
    { at: 5.4, say: "That is the book's figure; his own bound is usually given as about 800,000." },
    { at: 10.4, say: 'Weak as it is, it puts a fixed ceiling where none was known.' },
    { at: 15.4, say: 'Vinogradov: every sufficiently large odd number is a sum of three primes.' },
    { at: 20.6, say: '1937 = 641 + 643 + 653, all three prime.' },
    { at: 25.4, say: 'Every large enough even number: a prime plus at most two primes multiplied.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.8, 0, 9.6, [0, 0.4, 0]) }, { at: 31, ...FRONT(9.8, 1.1, -0.6, 9.6, [0, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const shrink = ease((local - 15.4) / 3.0);
    const rope = Array.from({ length: 28 }, (_, i) => [lerp(-4.2 + i * 0.31, -1.2 + (i % 3) * 1.2, shrink * (i < 3 ? 1 : 0)), 1.6 + 0.12 * Math.sin(i * 1.3), 0]);
    return [
      { id: 'rope', kind: 'tubes', material: 'thread', channel: 1, solid: s * (1 - shrink), paths: [rope.map((p) => X(p, 0, -0.02, -0.1))], thick: 0.02, grains: 200 },
      { id: 'many', kind: 'spheres', material: 'glass', channel: 2, solid: s * (1 - 0.9 * shrink), radius: 0.12, points: rope.slice(3), grains: 300 },
      { id: 'three', kind: 'spheres', material: 'gold', channel: 3, solid: s, radius: 0.34, points: NEAR.map((_, k) => [-1.2 + k * 1.2, lerp(1.6, 0.6, shrink), 0]), grains: 300 },
    ];
  },
  labels(local) {
    const a = fade(local, 20.8, 21.4, this.dur - 0.8, this.dur);
    return [
      L('bound', "at most 300,000 primes: the book's figure;\nSchnirelmann's own is usually\ngiven as about 800,000", [0, 2.55, 0.3], { tone: 'ember', size: 'sm', alpha: fade(local, 5.6, 6.2, 14.8, 15.4) }),
      L('ceil', 'either way: a fixed ceiling, not a growing one', [0, 0.9, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 10.6, 11.2, 14.8, 15.4) }),
      ...NEAR.map((p, k) => L(`p${k}`, `${p}${isPrime(p) ? ' (prime)' : ''}`, [-1.2 + k * 1.2, 0.05, 0.4], { tone: 'gold', size: 'xs', alpha: a })),
      L('chk', 'checked: every odd 7 to 10,001 as three primes; every even 4 to 10,000 as a prime plus at most two factors', [0, -1.0, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 25.6, 26.2, this.dur - 0.8, this.dur) }),
      L('large', '"sufficiently large": no finite check reaches it · since 2013 (Helfgott): every odd number above 5 is three primes', [0, -1.5, 0.3], { tone: 'sand', size: 'xs', alpha: fade(local, 26.6, 27.2, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 3: a ruler and an endless tape --------------------------------------------------------------------------------------
const RULER = { x0: -4.2, y: 0.6, w: 3.4 };
const TAPE = { x0: -4.2, y: -0.9 };
const tape = {
  id: 'tape', dur: 26, title: 'A ruler and an endless tape',
  beats: [
    { at: 0.4, say: 'Testing a sum must end: both primes lie below the number itself.' },
    { at: 5.6, say: 'A difference has no ruler: the larger prime may lie anywhere beyond.' },
    { at: 11.0, say: 'For every even number to 1,000 a difference turned up; nothing promised it.' },
    { at: 16.4, say: 'A cleverer search might prove a stopping point. None is known.' },
    { at: 21.4, say: 'That every even number is a difference of two primes is unproved.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.6, 0, 10.4, [0, 0.0, 0]) }, { at: 26, ...FRONT(10.0, 0.9, 1.0, 10.4, [1.0, 0.0, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const unroll = ease((local - 5.4) / 6);
    const tapePath = Array.from({ length: 30 }, (_, i) => [TAPE.x0 + i * 0.33 * lerp(0.3, 1.1, unroll), TAPE.y + 0.04 * Math.sin(i), 0]);
    const primes = []; for (let p = 3; primes.length < 24; p += 2) if (isPrime(p)) primes.push(p);
    return [
      { id: 'ruler', kind: 'slab', material: 'brass', channel: 1, solid: s, pos: [RULER.x0 + RULER.w / 2, RULER.y, 0], size: [RULER.w, 0.3, 0.1], grains: 300 },
      { id: 'stop', kind: 'bar', material: 'iron', channel: 1, solid: s, a: [RULER.x0 + RULER.w, RULER.y - 0.4, 0.1], b: [RULER.x0 + RULER.w, RULER.y + 0.4, 0.1], thick: 0.04, grains: 60 },
      { id: 'tape', kind: 'band', material: 'brass', channel: 2, solid: s, path: tapePath, width: 0.3, twist: 0, closed: false, grains: 400 },
      { id: 'marks', kind: 'spheres', material: 'glass', channel: 2, solid: s, radius: 0.07, points: primes.map((p, i) => X(tapePath[Math.min(29, i + 1)], 0, 0.28, 0.05)), grains: 0 },
      textProp('n', 'N', [RULER.x0 + RULER.w, RULER.y + 0.65, 0], { height: 0.34, material: 'gold', channel: 3, solid: s }),
    ];
  },
  labels(local) {
    const s1 = sumSearch(1742); const d1 = differenceSearch(1742);
    return [
      L('sum', `1742 as a sum: found after ${s1.looks} looks (${s1.p} + ${s1.q}); never more than 1742/4`, ([RULER.x0 + RULER.w / 2, RULER.y + 1.1, 0]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: fade(local, 1.0, 1.6, this.dur - 0.8, this.dur) }),
      L('diff', `1742 as a difference: ${d1.q} − ${d1.p}, after ${d1.looks} look${d1.looks === 1 ? '' : 's'}`, [0.8, TAPE.y - 0.5, 0.2], { tone: 'light', size: 'xs', alpha: fade(local, 6.0, 6.6, this.dur - 0.8, this.dur) }),
      L('worst', `evens 2 to 1,000: every one found; the farthest smaller prime needed: ${WORST.p} (for ${WORST.n})`, [0.8, TAPE.y - 0.95, 0.2], { tone: 'light', size: 'xs', alpha: fade(local, 11.2, 11.8, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 4: two stones settle 7 ------------------------------------------------------------------------------------------------
const ODD = (() => { const out = []; for (let p = 3; p <= 10000; p += 2) if (isPrime(p)) out.push(p); return out; })();
const coincidence = {
  id: 'coincidence', dur: 22, title: 'Two stones, or endless posts',
  beats: [
    { at: 0.4, say: '7 is no difference of odd primes: 7 plus one is never prime.' },
    { at: 5.4, say: 'Two stones settle every case at once: odd plus odd is even.' },
    { at: 10.6, say: 'A failure for a trillion might rest on infinitely many separate facts.' },
    { at: 15.8, say: 'An infinite coincidence, with no finite proof. Achilles finds it absurd.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 1.0, 0, 9.8, [0, 0.1, 0]) }, { at: 22, pos: [3.2, 1.6, 9.2], look: [1.0, 0.0, -2.0], span: 9.8 }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const posts = Math.max(0, Math.min(40, Math.floor((local - 10.6) * 6)));
    return [
      { id: 'stones', kind: 'spheres', material: 'stone', channel: 1, solid: s, radius: 0.42, points: [[-2.8, -1.4, 0.3], [-1.9, -1.45, 0.5], [-2.35, -0.75, 0.4]], grains: 400 },
      textProp('par', 'odd + odd = even', [-2.4, 0.3, 0.4], { height: 0.34, font: 'serif', material: 'gold', channel: 3, solid: s * fade(local, 5.4, 6.2) }),
      ...Array.from({ length: 40 }, (_, i) => ({ id: `post${i}`, kind: 'bar', material: 'root', channel: 2, solid: s * (i < posts ? 1 : 0), a: [-0.2 + (i % 20) * 0.28, -1.8, -0.2 - Math.floor(i / 20) * 0.9 - (i % 20) * 0.25], b: [-0.2 + (i % 20) * 0.28, -0.8, -0.2 - Math.floor(i / 20) * 0.9 - (i % 20) * 0.25], thick: 0.04, grains: 20 })),
    ];
  },
  labels(local) {
    return [
      L('chk', `checked: 7 + p for all ${ODD.length} odd primes p up to 10,000 — never prime`, [-2.3, -2.1, 0.5], { tone: 'light', size: 'xs', alpha: fade(local, 2.8, 3.4, this.dur - 0.8, this.dur) }),
      L('post', 'each post: "not this pair", without end (a picture, not a proof)', [2.6, -0.3, -2], { tone: 'sand', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 5: the wondrous path -------------------------------------------------------------------------------------------------
const FALL = { x0: -4.2, dx: 0.48, y0: -1.7, k: 0.5 };
const ly = (v) => FALL.y0 + FALL.k * Math.log2(v);
const stepAt = (local) => Math.max(0, Math.min(C15.steps, (local - 11.2) * 1.6));
const wondrous = {
  id: 'wondrous', dur: 30, title: 'The wondrous path',
  beats: [
    { at: 0.4, say: 'Three kinds of test: a candle of known length; sealed, of unknown length; none.' },
    { at: 5.8, say: 'Wondrous numbers: halve if even, triple and add one if odd, until 1.' },
    { at: 11.2, say: '15 takes 17 steps, peaks at 160, and passes 16 after 13.' },
    { at: 16.6, say: '27 takes 111 steps and climbs to 9232. Take a large sheet of paper.' },
    { at: 22.0, say: 'Every start to 10,000 reaches 1. The general claim, Collatz\'s, is open.' },
    { at: 26.6, say: 'Open is not the same as undecidable; neither is known here.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 1.0, 0, 10.4, [0, 0.6, 0]) }, { at: 30, ...FRONT(10.0, 1.4, 0.6, 10.4, [0, 0.6, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const t = stepAt(local); const k = Math.floor(t); const u = t - k;
    const pts = C15.path.map((v, i) => [FALL.x0 + i * FALL.dx, ly(v), 0]);
    const drop = k >= C15.steps ? pts.at(-1) : vlerp(pts[k], pts[k + 1], ease(u));
    const candle = (i, h) => ({ id: `candle${i}`, kind: 'bar', material: 'wax', channel: 1, solid: s * (1 - fade(local, 5.4, 6.2)), a: [-2.4 + i * 2.4, -1.8, 0.4], b: [-2.4 + i * 2.4, -1.8 + h, 0.4], thick: 0.16, grains: 160 });
    return [
      candle(0, 1.6), candle(1, 1.6), { id: 'seal', kind: 'disc', material: 'wax', channel: 1, solid: s * (1 - fade(local, 5.4, 6.2)), pos: [0, -0.1, 0.625], radius: 0.25, thick: 0.12, tint: '#9a2a1e', grains: 40 },
      { id: 'whirl', kind: 'water', material: 'water', channel: 1, solid: s * (1 - fade(local, 5.4, 6.2)), pos: [2.4, -1.75, 0.4], radius: 0.8, ripple: [0, 0, local % 1.6, 1], grains: 0 },
      ...pts.slice(0, -1).map((p, i) => ({ id: `ledge${i}`, kind: 'slab', material: 'stone', channel: 2, solid: s * fade(local, 6.0 + i * 0.15, 6.6 + i * 0.15), pos: X(p, FALL.dx / 2, -0.12, 0), size: [FALL.dx, 0.16, 0.7], grains: 50 })),
      { id: 'drop', kind: 'spheres', material: 'water', channel: 3, solid: s * fade(local, 11.0, 11.6), radius: 0.16, points: [X(drop, 0, 0.18, 0)], grains: 0 },
      { id: 'fall', kind: 'water', material: 'water', channel: 3, solid: s * fade(local, 11.0, 11.6), pos: X(pts.at(-1), 0.6, -0.2, 0), radius: 0.7, ripple: [0, 0, local % 1.3, 1], grains: 0 },
    ];
  },
  labels(local) {
    const t = Math.floor(stepAt(local));
    return [
      ...['ends, and we know when', 'ends, but when?', 'may never end'].map((w, i) => L(`k${i}`, w, [-2.4 + i * 2.4, -2.15, 0.6], { tone: 'light', size: 'xs', alpha: fade(local, 1.4, 2.0, 5.2, 5.8) })),
      L('v', `step ${t}: ${C15.path[t]}`, [FALL.x0 + t * FALL.dx, ly(C15.path[t]) + 0.55, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 11.4, 11.8, 16.4, 16.8) }),
      L('27', `27: ${C27.steps} steps, peak ${C27.peak}`, [0, 3.0, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 16.8, 17.4, this.dur - 0.8, this.dur) }),
      L('all', 'every start from 1 to 10,000 reaches 1 (checked)', [0, 2.55, 0], { tone: 'light', size: 'xs', alpha: fade(local, 22.2, 22.8, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- rigor ------------------------------------------------------------------------------------------------------------------------
const PROOFS = {
  'halting.d10.table': P('the even numbers 6 to 30 written every way as a sum of two odd primes: the counts 1, 1, 2, 1, 2, 2, 2, 2, 3, 3, 3, 2, 3, and none is zero', () => {
    const want = [1, 1, 2, 1, 2, 2, 2, 2, 3, 3, 3, 2, 3];
    for (let i = 0; i < EVENS.length; i += 1) if (WAYS[i].length !== want[i] || WAYS[i].some(([p, q]) => !isPrime(p) || !isPrime(q) || p + q !== EVENS[i])) return { ok: false, cases: i + 1, fault: String(EVENS[i]) };
    return F1729.join() === '7,13,19' && isPrime(1747) ? { ok: true, cases: EVENS.length } : { ok: false, cases: EVENS.length, fault: '1729 or 1747' };
  }, { cases: 13, domain: 'every even number from 6 to 30' }),
  'halting.d10.tape': P('for every even number 2 to 1,000 the difference search finds two primes, but no bound fixed in advance covers the search; the sum search always ends within n/4 looks', () => {
    let cases = 0;
    for (const d of DIFF) { cases += 1; if (!d.found || !isPrime(d.p) || !isPrime(d.q) || d.q - d.p !== d.n) return { ok: false, cases, fault: String(d.n) }; }
    for (let n = 6; n <= 1000; n += 2) { cases += 1; const r = sumSearch(n); if (!r.found || r.looks > n / 4) return { ok: false, cases, fault: String(n) }; }
    return { ok: true, cases };
  }),
  'halting.d10.near': P('every odd number from 7 to 10,001 is a sum of three primes and every even from 4 to 10,000 a prime plus a number with at most two prime factors; 1937 = 641 + 643 + 653', () => {
    let cases = 0;
    for (let n = 7; n <= 10001; n += 2) { cases += 1; if (!threePrimes(n)) return { ok: false, cases, fault: String(n) }; }
    for (let n = 4; n <= 10000; n += 2) { cases += 1; if (!primePlusAlmost(n)) return { ok: false, cases, fault: String(n) }; }
    return NEAR.every(isPrime) && NEAR.reduce((a, b) => a + b) === 1937 ? { ok: true, cases } : { ok: false, cases, fault: '1937' };
  }),
  'halting.d10.parity': P('7 + p is even, hence not prime, for every odd prime p up to 10,000: two facts (odd plus odd is even; even numbers above 2 are not prime) settle all cases', () => {
    let cases = 0;
    for (const p of ODD) { cases += 1; if (isPrime(7 + p) || (7 + p) % 2 !== 0) return { ok: false, cases, fault: String(p) }; }
    return { ok: true, cases };
  }),
  'halting.d10.collatz': P('15 takes 17 steps with peak 160 and reaches 16 after 13; 27 takes 111 with peak 9232; every start to 10,000 reaches 1', () => {
    let cases = 0;
    for (let n = 1; n <= 10000; n += 1) { cases += 1; if (collatz(n).path.at(-1) !== 1) return { ok: false, cases, fault: String(n) }; }
    const ok = C15.steps === 17 && C15.peak === 160 && C15.path.indexOf(16) === 13 && C27.steps === 111 && C27.peak === 9232;
    return ok ? { ok: true, cases } : { ok: false, cases, fault: 'the paths' };
  }),
};

const CAST = [
  part('sums weighed', 'balance', 'brass', 'sums', 'an even number balanced by two primes, in every way it can be', 'a brass rule on which each sum is laid out bead by bead', 'halting.d10.table',
    'no number of balanced rows proves the rest'),
  part('a search without a ruler', 'ribbon', 'brass', 'tape', 'the larger prime of a difference may lie anywhere along the number line', 'a tape of primes that unrolls past any ruler', 'halting.d10.tape',
    'a cleverer method could still decide the property; none is known'),
  part('parity settles it', 'cairn', 'stone', 'coincidence', 'two facts about odd and even decide every case for 7 at once', 'a few stones that mark a whole path', 'halting.d10.parity',
    'the endless posts are a picture; a proof might exist that we have not found'),
  part('a wondrous path', 'waterfall', 'water', 'wondrous', 'a number halved or tripled-plus-one, falling to 1 by an unpredictable path', 'a drop falling down a stone cascade, sometimes thrown up again', 'halting.d10.collatz',
    'open is not the same as undecidable, and neither is shown'),
  part('a test that surely ends', 'candle', 'wax', 'wondrous', 'a test whose length is known before it starts', 'a candle of known length', 'halting.d10.tape',
    'a candle burns whether or not anything is tested; the test advances only as it looks'),
];

// ---- what holds each scene up (ep15-stand-m.js): thin rods on the channel and solidity of what they hold ----------------------
const byId = (ps) => Object.fromEntries(ps.filter((p) => p.id).map((p) => [p.id, p]));
const mid = (a, b) => a.map((x, d) => (x + b[d]) / 2);
const STAND = {
  sums: (ps) => { const { base, whole, parts } = byId(ps);
    return [...ps, ...[base.a[0] + 0.2, base.b[0] - 0.2].map((x, k) => rod(`base-post${k}`, [x, base.a[1] - base.thick + 0.004, base.a[2]], base)),
      rod('whole-post', X(whole.points[0], 0, -whole.radius + 0.004, 0), whole),
      ...parts.points.map((q, k) => rod(`parts-post${k}`, X(q, 0, -parts.radius + 0.004, 0), parts))]; },
  nearmiss: (ps) => { const { rope, three } = byId(ps); const r = rope.paths[0];
    return [...ps, ...[mid(r[3], r[4]), mid(r[26], r[27])].map((q, k) => rod(`rope-post${k}`, X(q, 0, -rope.thick, 0), rope)),
      ...three.points.map((q, k) => rod(`three-post${k}`, X(q, 0, -three.radius + 0.004, 0), three))]; },
  tape: (ps) => { const { ruler, tape: band, marks } = byId(ps); const lo = RULER.y - 0.15;
    return [...ps,
      ...[RULER.x0 + 0.4, RULER.x0 + RULER.w - 0.4].map((x, k) => strut(`ruler-leg${k}`, [x, lo, -0.02], [x, FLOOR, -0.42], ruler)),
      ...[1, 10, 19, 28].map((i, k) => rod(`tape-post${k}`, X(band.path[i], 0, -0.01, 0), band)),
      { id: 'marks-pins', kind: 'tubes', material: 'iron', tint: '#4a4440', grains: false, channel: marks.channel, solid: marks.solid, straight: true, thick: 0.008,
        paths: marks.points.map((q) => [[q[0], q[1] - 0.28, q[2]], [q[0], q[1] - marks.radius + 0.004, q[2]]]) }]; },
  wondrous: (ps) => [...ps.map((p) => (p.id === 'drop' ? floated(p, 'a drop in flight down the cascade, thrown up and falling between ledges') : p)),
    ...ps.filter((p) => /^ledge\d+$/.test(p.id) && p.pos[1] - p.size[1] / 2 > FLOOR + 0.05).map((p) => rod(`${p.id}-post`, [p.pos[0], p.pos[1] - p.size[1] / 2 + 0.004, p.pos[2]], p))],
};
/** What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay). */
export const FRAMES = Object.freeze({
  sums: [[0,[-0.25,-0.94,0.04],8.4], [6.4,[-0.25,-1.31,0.07],8.4], [16.6,[-0.25,-0.41,0.04],8.4], [26.6,[0.8,1.8,0.04],6]],
  nearmiss: [[0,[0.05,0.58,0.02],9.6], [6.2,[0.05,-0.04,0.04],9.6], [16.2,[-0.03,-0.53,0.04],9.6], [21.4,[0,0.3,0.04],5.6], [26.2,[0,-0.4,0.04],5.6]],
  tape: [[0,[0.04,-0.14,-0.01],10.4], [6.4,[0.34,-0.34,0.02],10.4], [11.8,[0.3,-0.34,0.06],9.4]],
  coincidence: [[0,[0,-0.22,0.01],9.8], [6.2,[0.27,-0.81,-0.57],9.8], [13.7,[0.45,-0.93,-1.25],9.8], [17.3,[0.32,-1.01,-1.69],9.8]],
  wondrous: [[0,[-0.09,-1.13,0.09],10.4], [8.8,[-0.12,-0.13,0.28],10.4], [17.4,[-0.12,-0.13,0.28],9.6]],
});
const SCENES = phonedScenes([sums, nearmiss, tape, coincidence, wondrous].map((s) => (STAND[s.id] ? standing(s, STAND[s.id]) : s)), FRAMES);

const DIVE = makeDive({
  id: 'ep15d10', title: 'Goldbach, its mirror and the wondrous path',
  scenes: SCENES,
  credit: { text: 'Goldbach\'s conjecture; Collatz conjecture; Chen\'s theorem, Wikipedia, CC BY-SA 4.0', href: 'https://en.wikipedia.org/wiki/Goldbach%27s_conjecture', note: 'A deep dive of episode 15. Captions are original; every sum, search, check and path is computed (js/core/geb/goldbach-cinema.js).' },
  cast: CAST, proofs: PROOFS,
});
export const { PLAY, INDEX, CREDIT, makeEpisode } = DIVE;
const { CAST: CAST_OUT, PROOFS: PROOFS_OUT } = DIVE;
export { CAST_OUT as CAST, PROOFS_OUT as PROOFS };
