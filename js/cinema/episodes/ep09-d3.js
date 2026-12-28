/**
 * Episode 9, deep dive 3: "Prelude: the gift" (plan s3.dv14; the Prelude that opens Part II, docs/rebuild/geb-study/
 * phase3/dl-prelude.md). It branches from the closing "all levels at once" scene and goes back to the dialogue that
 * plants the chapter's themes:
 *   scales   a proof and a counterexample of Fermat's claim in one balance: from P and not-P any Q follows (20 Qs checked
 *            by truth table); the search a^n + b^n = c^n for n = 3..6 finds nothing among all pairs to 60, while n = 1 and
 *            n = 2 have solutions (the dialogue's wording is wrong for n = 1); pi's continued fraction expanded from 4,000
 *            digits: 3,878 reliable terms, every integer 1 to 63 seen, 64 not yet, so "the one integer missing" names
 *            nothing that a search could ever confirm.
 *   ripples  acoustico-retrieval as a lake run backwards: an exactly reversible wave lattice (integer arithmetic) returns
 *            its splash exactly; one cell nudged by one unit at the turn and the splash never comes back. Three lanterns:
 *            a solution, a proof of none, neither (the case the condition forgets).
 *   ember    the gift: two records, 24 keys each (enumerated); a prelude and its fugue share a key, not a subject
 *            (computed from public-domain notes); ash that a newcomer's breath wakes.
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 9's parts (ep09-parts.js).
 */
import { withModels } from '../dive-kit.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, words, tag, fadeIn, window, VIEW, seeded } from './ep09-parts.js';
import { legs, backLegs, plated, pinned, floated, phonedPlay } from './ep09-stand.js';

export const ANCHORS = Object.freeze({
  domain: 'The tea table',
  anchors: Object.freeze([
    Object.freeze({ noun: 'balance', shares: 'two pans that cannot both sink at once' }),
    Object.freeze({ noun: 'sieve', shares: 'lets every grain through that fits, keeps none back' }),
    Object.freeze({ noun: 'ribbon', shares: 'a tape that unrolls term after term, never ending' }),
    Object.freeze({ noun: 'ripple', shares: 'rings that carry the splash outward, in principle back' }),
    Object.freeze({ noun: 'lantern', shares: 'lit or dark, a signal you can read from afar' }),
    Object.freeze({ noun: 'gramophone record', shares: 'a disc that holds sound until a needle wakes it' }),
    Object.freeze({ noun: 'ember', shares: 'a glow that sleeps under ash until breath reaches it' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
/** Every pair 1 <= a <= b <= limit for exponent n whose a^n + b^n is an n-th power. */
export function fermatHits(n, limit = 60) {
  const out = [];
  for (let a = 1; a <= limit; a += 1) for (let b = a; b <= limit; b += 1) {
    const s = a ** n + b ** n; const c = Math.round(s ** (1 / n));
    for (const cc of [c - 1, c, c + 1]) if (cc > 0 && cc ** n === s) out.push([a, b, cc]);
  }
  return out;
}
const PAIRS = (60 * 61) / 2;
export const SEARCH = Object.freeze([1, 2, 3, 4, 5, 6].map((n) => Object.freeze({ n, hits: n === 1 ? PAIRS : fermatHits(n).length })));

function atanInv(inv, S) { let x = S / inv; let sum = x; let k = 1n; let sign = -1n; const i2 = inv * inv; while (x > 0n) { x /= i2; sum += sign * (x / (2n * k + 1n)); sign = -sign; k += 1n; } return sum; }
const cfOf = (a0, b0) => { let a = a0; let b = b0; const o = []; while (b) { const q = a / b; o.push(q); [a, b] = [b, a - q * b]; } return o; };
let piMemo = null;
/** Pi's continued fraction from `digits` decimals (Machin's formula); only the terms both bounds agree on are kept. */
export function piTerms(digits = 4000) {
  if (piMemo && piMemo.digits === digits) return piMemo.terms;
  const S = 10n ** BigInt(digits + 10); const p = 16n * atanInv(5n, S) - 4n * atanInv(239n, S);
  const lo = cfOf(p - 100n, S); const hi = cfOf(p + 100n, S); let n = 0; while (n < lo.length && lo[n] === hi[n]) n += 1;
  piMemo = { digits, terms: Object.freeze(lo.slice(0, n - 1).map(Number)) };
  return piMemo.terms;
}
export const smallestAbsent = (terms) => { const s = new Set(terms.slice(1)); let m = 1; while (s.has(m)) m += 1; return m; };

/** From P and not-P: P gives P or Q (addition); P or Q and not-P give Q. Twenty Qs over p, q, r, checked by truth table. */
export const QS = Object.freeze([
  ['q', (v) => v.q], ['r', (v) => v.r], ['¬q', (v) => !v.q], ['q ∧ r', (v) => v.q && v.r], ['q ∨ r', (v) => v.q || v.r], ['q → r', (v) => !v.q || v.r],
  ['¬r', (v) => !v.r], ['q ∧ ¬q', (v) => v.q && !v.q], ['r → q', (v) => !v.r || v.q], ['q ↔ r', (v) => v.q === v.r], ['¬(q ∨ r)', (v) => !(v.q || v.r)],
  ['q ∨ ¬r', (v) => v.q || !v.r], ['¬q ∧ r', (v) => !v.q && v.r], ['(q ∧ r) ∨ ¬q', (v) => (v.q && v.r) || !v.q], ['r ∧ ¬r', (v) => v.r && !v.r],
  ['¬p', (v) => !v.p], ['p ∧ q', (v) => v.p && v.q], ['q → ¬q', (v) => !v.q || !v.q], ['¬(q ∧ r)', (v) => !(v.q && v.r)], ['p ∨ r', (v) => v.p || v.r],
].map(([s, f]) => Object.freeze({ s, f })));
const VALS = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => ({ p: Boolean(k & 1), q: Boolean(k & 2), r: Boolean(k & 4) }));
export function explodes(Q) {
  const or = (v) => v.p || Q.f(v);
  const addition = VALS.every((v) => !v.p || or(v));
  const syllogism = VALS.every((v) => !(or(v) && !v.p) || Q.f(v));
  const noModel = VALS.every((v) => !(v.p && !v.p));
  return addition && syllogism && noModel;
}

// The lake: an exactly reversible wave lattice. Integer cells; next = 2 cur - prev + floor(laplacian / 2), so prev = 2 cur - next + same term.
export const LAKE = Object.freeze({ N: 201, T: 150, mid: 100 });
const lap = (c, i) => Math.floor(((c[i - 1] ?? 0) + (c[i + 1] ?? 0) - 2 * c[i]) / 2);
const stepOn = (p, c) => c.map((x, i) => (i === 0 || i === LAKE.N - 1 ? 0 : 2 * x - p[i] + lap(c, i)));
export const SPLASH = Object.freeze((() => { const u = Array(LAKE.N).fill(0); [16, 48, 64, 48, 16].forEach((v, k) => { u[LAKE.mid - 2 + k] = v; }); return u; })());
const STILL = Object.freeze(Array(LAKE.N).fill(0));
let lakeMemo = null;
export function lakeRun() {
  if (lakeMemo) return lakeMemo;
  let p = STILL; let c = SPLASH; const front = [0];
  for (let t = 0; t < LAKE.T; t += 1) { const n = stepOn(p, c); p = c; c = n; let o = 0; c.forEach((v, i) => { if (Math.abs(v) >= 2) o = Math.max(o, Math.abs(i - LAKE.mid)); }); front.push(o); }
  lakeMemo = { prev: p, cur: c, front: Object.freeze(front) };
  return lakeMemo;
}
export function runBack(prev, cur) {
  let x = cur; let y = prev;
  for (let t = 0; t < LAKE.T; t += 1) { const older = y.map((v, i) => (i === 0 || i === LAKE.N - 1 ? 0 : 2 * v - x[i] + lap(y, i))); x = y; y = older; }
  return { u0: y, u1: x };
}
const misfit = (r) => r.u0.reduce((s, v, i) => s + Math.abs(v - STILL[i]), 0) + r.u1.reduce((s, v, i) => s + Math.abs(v - SPLASH[i]), 0);
/** Back from the turn with k cells nudged by one unit (seeded): how far the recovered splash is from the real one. */
export function nudged(k, seed) {
  const L = lakeRun(); const rnd = seeded(seed); const c = L.cur.slice();
  for (let j = 0; j < k; j += 1) { const i = 1 + Math.floor(rnd() * (LAKE.N - 2)); c[i] += rnd() < 0.5 ? 1 : -1; }
  return misfit(runBack(L.prev, c));
}
export const SPLASH_SUM = SPLASH.reduce((a, b) => a + b, 0);
const ONE_OFF = nudged(1, 1);

// The gift: the 24 keys, and a prelude against its fugue (Book I in C major: the prelude's first bar, the fugue's first five notes).
const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
export const KEYS = Object.freeze(NAMES.flatMap((n) => [`${n} major`, `${n} minor`]));
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
export const PRELUDE_C = Object.freeze([60, 64, 67, 72, 76]);
export const FUGUE_C = Object.freeze([60, 62, 64, 65, 67]);
const steps = (ns) => ns.slice(1).map((x, i) => x - ns[i]);
const name = (m) => NAMES[m % 12];
export const inC = (ns) => ns.every((m) => MAJOR.includes(m % 12));
export function sharedFigure(a, b, len = 3) {
  const A = steps(a); const B = steps(b); const keys = new Set();
  for (let i = 0; i + len - 1 <= A.length; i += 1) keys.add(A.slice(i, i + len - 1).join());
  for (let i = 0; i + len - 1 <= B.length; i += 1) if (keys.has(B.slice(i, i + len - 1).join())) return true;
  return false;
}

// ---- the pieces --------------------------------------------------------------------------------------------------------
const PIVOT = [0, 1.55, 0]; const ARM = 2.3;
/** The beam: level, bent as both pans sink (5 to 8 s), snapped (from 9 s) with its halves falling away. */
function beamAt(local) {
  const bend = fadeIn(local, 5.0, 8.0); const snap = fadeIn(local, 9.0, 10.6);
  const end = (s) => [s * ARM + s * snap * 0.5, PIVOT[1] - 0.95 * bend - 0.85 * snap * snap, 0];
  const root = (s) => [s * 0.06 + s * snap * 0.3, PIVOT[1] - 0.35 * snap * snap, 0];
  return { L: [root(-1), end(-1)], R: [root(1), end(1)], snap };
}
const PAN_Y = 1.55;
const panAt = (e) => [e[0], e[1] - PAN_Y, 0];
const CHIPS = Object.freeze(Array.from({ length: 14 }, (_, k) => { const r = seeded(k + 3); return [(r() - 0.5) * 4.2, -1.75 + r() * 0.15, (r() - 0.5) * 0.8]; }));
const TERMS = piTerms();
const TAPE_TXT = `${TERMS[0]}; ${TERMS.slice(1, 40).join(', ')}, ...`;
const TAPE_H = 0.34; const TAPE_W = TAPE_TXT.length * TAPE_H * 0.6;

const scalesSet = {
  layout: (local) => {
    const b = beamAt(local); const pl = panAt(b.L[1]); const pr = panAt(b.R[1]);
    const scroll = -2.5 - (TAPE_W - 8) * fadeIn(local, 26.0, 33.0);
    const fall = (p) => (b.snap > 0 ? floated(p, 'the snapped beam and its pans caught mid-fall: a balance cannot tip both ways, so it breaks') : p);
    const page = { id: 'page', kind: 'slab', material: 'stone', channel: 2, pos: [-2.6, 0.4, -0.1], size: [4.6, 4.2, 0.12], g: 420 };
    const search = [3, 4, 5, 6].flatMap((n, k) => plate(`s${n}`, `n = ${n}   ${SEARCH[n - 1].hits} of ${PAIRS}`, [3.0, 1.6 - k * 0.78, 0], { height: 0.3, w: 3.9 }));
    const tape = { id: 'tape', kind: 'band', material: 'chalk', channel: 1, path: [[-6.5, 0.6, -0.06], [6.5, 0.6, -0.06]], width: 0.62, twist: 0, g: 300 };
    const slot = { id: 'slot', kind: 'slab', material: 'wax', channel: 1, pos: [3.4, -1.0, 0], size: [1.2, 1.0, 0.2], g: 160 };
    return [
      // shot 0: the balance
      ...tag([
        { id: 'post', kind: 'bar', material: 'brass', channel: 2, a: [0, -1.85, 0], b: PIVOT, thick: 0.07, g: 160 },
        { id: 'foot', kind: 'disc', material: 'brass', channel: 2, pos: [0, -1.85, 0], radius: 0.7, thick: 0.1, rot: [Math.PI / 2, 0, 0], g: 140 },
        fall({ id: 'armL', kind: 'bar', material: 'brass', channel: 2, a: b.L[0], b: b.L[1], thick: 0.06, g: 140 }),
        fall({ id: 'armR', kind: 'bar', material: 'brass', channel: 2, a: b.R[0], b: b.R[1], thick: 0.06, g: 140 }),
        fall({ id: 'hangL', kind: 'bar', material: 'brass', channel: 2, a: b.L[1], b: [pl[0], pl[1] - 0.27, 0], thick: 0.012, g: 50 }),
        fall({ id: 'hangR', kind: 'bar', material: 'brass', channel: 2, a: b.R[1], b: [pr[0], pr[1] - 0.27, 0], thick: 0.012, g: 50 }),
        fall({ id: 'panL', kind: 'bowl', material: 'brass', channel: 1, pos: pl, radius: 0.75, depth: 0.28, g: 180 }),
        fall({ id: 'panR', kind: 'bowl', material: 'brass', channel: 1, pos: pr, radius: 0.75, depth: 0.28, g: 180 }),
        words('wL', 'a solution', [pl[0], pl[1] + 0.5, 0.9], 0.3, 'gold'),
        words('wR', 'no solution', [pr[0], pr[1] + 0.5, 0.9], 0.3, 'gold'),
      ], 0, 2),
      ...tag([
        { id: 'chips', kind: 'spheres', material: 'brass', channel: 1, points: CHIPS, radius: 0.07, g: 120, alpha: fadeIn(local, 9.6, 10.6) },
        ...plated('scales-anyq', plate('anyq', 'P, ¬P  ⊢  P ∨ Q  ⊢  Q', [0, 2.75, -0.35], { height: 0.36, alpha: fadeIn(local, 10.8, 11.6) })).map((q) => ({ alpha: fadeIn(local, 10.8, 11.6), ...q })),
      ], 1),
      // shot 1: the margin and the search
      ...tag([
        page, ...legs('scales-page', page, { spread: 0.38 }),
        words('eq', 'aⁿ + bⁿ = cⁿ', [-2.6, 1.7, 0.1], 0.5, 'gold'),
        words('m1', 'n > 2: no', [-2.6, 0.8, 0.1], 0.36, 'chalk'),
        words('m2', 'solution. A proof', [-2.6, 0.25, 0.1], 0.36, 'chalk'),
        words('m3', 'too long for this ma', [-2.0, -0.3, 0.1], 0.36, 'chalk'),
        ...search, ...backLegs('scales-search', search[0], { spread: 0.36 }),
        { id: 'sieve', kind: 'grid', material: 'iron', channel: 1, xs: [1.05, 1.45, 1.85, 2.25, 2.65, 3.05, 3.45, 3.85, 4.25, 4.65, 4.95], ys: [-2.27, -1.97, -1.67, -1.37, -1.07], z: 0, g: 260 },
      ], 2),
      // shot 2: the tape
      ...tag([
        tape, ...legs('scales-tape', tape, { spread: 0.45 }),
        words('terms', TAPE_TXT, [scroll + TAPE_W / 2, 0.6, 0.05], TAPE_H, 'iron', { g: 900 }),
        ...plated('scales-seen', plate('seen', `${TERMS.length.toLocaleString('en-US')} terms: every integer 1 to ${smallestAbsent(TERMS) - 1} occurs`, [0, 2.2, 0], { height: 0.3 }), { floorY: 0.6 + 0.31, z: -0.06 }),
        ...plated('scales-miss', plate('miss', `smallest not yet seen: ${smallestAbsent(TERMS)}`, [-1.2, -1.0, 0], { height: 0.34 })),
        slot, ...legs('scales-slot', slot),
        words('q', '?', [3.4, -1.0, 0.2], 0.6, 'gold'),
      ], 3, Infinity),
    ];
  },
  labels: (local, end) => [
    { id: 'both', text: 'proof and counterexample: both pans sink', at: [0, -2.45, 0.4], tone: 'gold', size: 'md', alpha: window(local, 5.0, 5.8, 8.6, 9.2) },
    { id: 'q20', text: `checked by truth table for ${QS.length} different Qs`, at: [0, 2.05, 0.4], tone: 'light', alpha: window(local, 11.4, 12.0, 12.4, 12.6) },
    { id: 'n12', text: `n = 2: ${SEARCH[1].hits} pairs · n = 1: every pair (a + b = c)`, at: [0, -2.7, 0.4], tone: 'ember', size: 'md', alpha: window(local, 18.0, 18.8, 24.0, 24.4) },
    { id: 'wiles', text: 'proved by Wiles, with Taylor, 1994-95', at: [-2.6, -1.2, 0.4], tone: 'light', alpha: window(local, 20.6, 21.4, 24.0, 24.4) },
    { id: 'none', text: 'no finite search can confirm a missing integer', at: [0, 3.0, 0.4], tone: 'ember', alpha: end(30.6) },
  ],
};

const LAKE_Y = -1.3; const STONE0 = [0, 3.2, 0];
const R_SCALE = 0.042;
/** The lake's front at a scene moment: forward over 2-14 s, backward over 14-24 s, read off the computed lattice. */
function frontAt(local) {
  const L = lakeRun(); const u = local < 14 ? fadeIn(local, 2.0, 14.0) : 1 - fadeIn(local, 14.0, 24.0);
  return L.front[Math.round(u * LAKE.T)] * R_SCALE;
}
const ring = (r, y) => Array.from({ length: 28 }, (_, k) => { const a = (k / 28) * Math.PI * 2; return [r * Math.cos(a), y, r * Math.sin(a)]; });
const LANTERNS = Object.freeze([[-3.2, 'a solution'], [0, 'a proof of none'], [3.2, 'neither']]);
const flame = (x) => (j) => { const r = seeded(j + 11); const a = r() * 6.283; const h = r(); return [x + 0.22 * (1 - h) * Math.cos(a), 0.15 + 0.7 * h, 0.22 * (1 - h) * Math.sin(a)]; };
const ripplesSet = {
  layout: (local) => {
    const r = Math.max(0.05, frontAt(local)); const fall = fadeIn(local, 0.6, 2.0); const rise = fadeIn(local, 23.6, 25.0) * (1 - fadeIn(local, 25.0, 26.2));
    const stoneY = local < 14 ? STONE0[1] + (LAKE_Y - STONE0[1]) * fall * fall - 0.6 * fadeIn(local, 2.0, 4.0) : LAKE_Y - 0.6 + 2.2 * rise;
    return [
      ...tag([
        { id: 'lake', kind: 'water', material: 'water', channel: 1, pos: [0, LAKE_Y, 0], radius: 4.6, g: 600 },
        { id: 'stone', kind: 'spheres', material: 'stone', channel: 2, points: [[0, stoneY, 0]], radius: 0.24, g: 80, alpha: local > 2.6 && local < 22.8 ? 0 : 1, float: 'a stone in flight into the lake, and run backward, out of it' },
        ...[1, 0.72, 0.45].map((f, k) => ({ id: `ring${k}`, kind: 'band', material: 'glass', channel: 3, closed: true, path: ring(Math.max(0.05, r * f), LAKE_Y + 0.04), width: 0.06, twist: 0, g: 120, alpha: r > 0.12 ? 1 : 0, float: 'ripples on the lake: the water carries them' })),
      ], 0),
      ...tag([
        { id: 'pond', kind: 'water', material: 'water', channel: 1, pos: [0, LAKE_Y, 0], radius: 4.6, g: 400 },
        ...LANTERNS.flatMap(([x, t], k) => [
          { id: `glass${k}`, kind: 'slab', material: 'glass', channel: 2, pos: [x, 0.5, 0], size: [0.8, 1.2, 0.8], g: 200 },
          { id: `cap${k}`, kind: 'slab', material: 'brass', channel: 3, pos: [x, 1.2, 0], size: [1.0, 0.18, 1.0], g: 90 },
          { id: `base${k}`, kind: 'slab', material: 'brass', channel: 3, pos: [x, -0.18, 0], size: [1.0, 0.16, 1.0], g: 90 },
          ...legs(`ripples-lantern${k}`, { id: `base${k}`, kind: 'slab', channel: 3, pos: [x, -0.18, 0], size: [1.0, 0.16, 1.0] }, { spread: 0.3 }),
          ...(k < 2 ? [{ id: `fire${k}`, kind: 'cloud', material: 'fire', body: false, g: 600, points: flame(x) }] : []),
          ...plated(`ripples-lp${k}`, plate(`lp${k}`, t, [x, -0.85, 0.3], { height: 0.26 })),
        ]),
      ], 1, Infinity),
    ];
  },
  labels: (local, end) => [
    { id: 'fw', text: `forward ${LAKE.T} steps`, at: [0, 2.2, 0], tone: 'light', size: 'md', alpha: window(local, 4.0, 4.8, 13.4, 14.0) },
    { id: 'bk', text: `and back ${LAKE.T}: the splash returns exactly`, at: [0, 2.2, 0], tone: 'gold', size: 'md', alpha: window(local, 14.4, 15.2, 25.6, 26.2) },
    { id: 'note', text: 'a harpsichord note', at: [0, 0.9, 0.3], tone: 'gold', alpha: window(local, 24.2, 24.8, 25.8, 26.3) },
    { id: 'noise', text: `one cell off by one unit at the turn: error ${ONE_OFF.toLocaleString('en-US')} (splash: ${SPLASH_SUM})`, at: [0, -2.6, 0.4], tone: 'ember', alpha: window(local, 19.6, 20.4, 25.6, 26.2) },
    { id: 'rsa', text: 'number theory found its use: RSA, 1977', at: [0, 2.35, 0.3], tone: 'light', alpha: end(33.0) },
  ],
};

const DISC = (x) => [x, 0.9, 0];
const flames24 = (x) => (j, count) => { const k = j % 24; const a = (k / 24) * Math.PI * 2; const r = seeded(j + 5); const h = r(); const rr = 1.2 + 0.28 * h * h; return [x + rr * Math.cos(a) + (r() - 0.5) * 0.05 * (1 - h), 0.9 + rr * Math.sin(a) + (r() - 0.5) * 0.05 * (1 - h), 0.1]; };
const ash = (j) => { const r = seeded(j + 31); const u = Math.sqrt(r()); const a = r() * 6.283; return [2.2 + 1.2 * u * Math.cos(a), -1.55 + 0.45 * (1 - u) * (0.7 + 0.3 * r()), 0.5 * u * Math.sin(a)]; };
const glow = (j) => { const r = seeded(j + 77); const a = r() * 6.283; const h = r(); return [2.2 + 0.3 * Math.cos(a) * (1 - h), -1.25 + 0.9 * h * h, 0.3 * Math.sin(a) * (1 - h)]; };
const COALS = Object.freeze([[2.0, -1.45, 0.1], [2.35, -1.48, -0.1], [2.2, -1.4, 0.25]]);
const emberSet = {
  layout: (local) => [
    ...tag([
      { id: 'case', kind: 'slab', material: 'iron', channel: 2, pos: [-2.2, -0.6, 0], size: [3.6, 0.9, 1.6], g: 360 },
      ...legs('ember-case', { id: 'case', kind: 'slab', channel: 2, pos: [-2.2, -0.6, 0], size: [3.6, 0.9, 1.6] }, { spread: 0.4 }),
      { id: 'lid', kind: 'slab', material: 'iron', channel: 2, pos: [-2.2, 0.56, -0.55], size: [3.6, 1.5, 0.06], rot: [-0.35, 0, 0], g: 200 },
      { id: 'keys', kind: 'grid', material: 'brass', channel: 3, xs: Array.from({ length: 15 }, (_, k) => -3.8 + k * 0.23), ys: [-0.12, 0.05], z: 0.6, g: 200 },
      { id: 'hearth', kind: 'slab', material: 'stone', channel: 2, pos: [2.2, -1.75, 0], size: [3.0, 0.25, 1.6], g: 220 },
      { id: 'ash', kind: 'cloud', material: 'ash', body: false, g: 900, points: ash },
      { id: 'coals', kind: 'spheres', material: 'stone', channel: 1, tint: '#3b2a22', points: COALS, radius: 0.16, g: 90 },
    ], 0, 2),
    ...tag([{ id: 'flare', kind: 'cloud', material: 'ember', body: false, g: 700, points: glow }], 1, 2),
    ...tag([
      { id: 'rec1', kind: 'disc', material: 'iron', channel: 1, pos: DISC(-2.4), radius: 1.0, thick: 0.06, g: 220 },
      pinned('ember-rec1', { id: 'rec1', kind: 'disc', channel: 1, pos: DISC(-2.4), radius: 1.0, thick: 0.06 }),
      { id: 'rec2', kind: 'disc', material: 'iron', channel: 1, pos: DISC(2.4), radius: 1.0, thick: 0.06, g: 220 },
      pinned('ember-rec2', { id: 'rec2', kind: 'disc', channel: 1, pos: DISC(2.4), radius: 1.0, thick: 0.06 }),
      { id: 'lab1', kind: 'disc', material: 'gold', channel: 3, pos: [-2.4, 0.9, 0.05], radius: 0.3, thick: 0.04, g: 70 },
      { id: 'lab2', kind: 'disc', material: 'gold', channel: 3, pos: [2.4, 0.9, 0.05], radius: 0.3, thick: 0.04, g: 70 },
      { id: 'f1', kind: 'cloud', material: 'fire', body: false, g: 720, points: flames24(-2.4) },
      { id: 'f2', kind: 'cloud', material: 'fire', body: false, g: 720, points: flames24(2.4) },
      ...plated('ember-b1', plate('b1', 'Book I: 24 keys', [-2.4, -0.75, 0.1], { height: 0.28 })),
      ...plated('ember-b2', plate('b2', 'Book II: 24 keys', [2.4, -0.75, 0.1], { height: 0.28 })),
      ...plate('frag', `prelude: ${PRELUDE_C.map(name).join(' ')}\nfugue:   ${FUGUE_C.map(name).join(' ')}`, [0, -1.9, 0.2], { height: 0.3, slab: 'stone', ink: 'gold' }),
    ], 2, Infinity),
  ],
  labels: (local, end) => [
    { id: 'blow1', text: 'the host blows: nothing', at: [2.2, 0.2, 0.3], tone: 'dim', alpha: window(local, 6.0, 6.8, 12.6, 13.4) },
    { id: 'blow2', text: 'a newcomer leans in: the old tune flares', at: [1.6, 0.6, 0.3], tone: 'ember', size: 'md', alpha: window(local, 14.6, 15.4, 21.6, 22.2) },
    { id: 'keys', text: `${KEYS.length} keys, major and minor, each once a book: ${2 * KEYS.length} pieces`, at: [0, 2.55, 0.3], tone: 'gold', size: 'md', alpha: window(local, 24.6, 25.4, 28.6, 29.2) },
    { id: 'same', text: 'one key, C major · no shared figure', at: [0, 2.55, 0.3], tone: 'gold', size: 'md', alpha: end(29.4) },
  ],
};

// ---- screenplay ----------------------------------------------------------------------------------------------------------
const V = (at, z, y = 0.5, x = 0, ly = 0.2, sp = 9.8) => VIEW(at, [x, y, z], [x * 0.3, ly, 0], sp);
const PHONE = Object.freeze({scales: [[0,[0,0.2,0],8.8], [13.4,[0,0.3,0],10.6], [25.4,[0,0.6,0],8.8]], ripples: [[0,[0,0.6,0],9.6], [6.0,[0,-1.0,0],9.8], [27.2,[0,0.2,0],8.8]], ember: [[0,[0,-0.3,0],8.6], [15.2,[1.0,-0.3,0],8], [23.4,[0,0.4,0],8.6]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep09d3',
  title: 'Prelude: the gift',
  scenes: [
    {
      id: 'scales', dur: 36, title: 'Proof and counterexample',
      beats: [
        { at: 0.4, say: 'Fermat wrote: for powers above two, no whole-number solutions.' },
        { at: 5.0, say: 'The Tortoise claims both a proof and a counterexample.' },
        { at: 9.0, say: 'Both cannot hold. A system holding both proves anything at all.' },
        { at: 12.6, say: 'Searched here: no solution for powers three to six, numbers to sixty.' },
        { at: 18.0, say: 'As worded, it even fails for n = 1: a + b = c.' },
        { at: 24.6, say: 'Achilles names n only as the integer missing from pi\'s fraction.' },
        { at: 30.4, say: 'Nobody knows if one is missing. A search could never confirm it.' },
      ],
      camera: [V(0, 10.4, 0.8, 0, 0.3), V(12, 10.2, 0.6, 0, 0.2, 11.2), V(24, 10.6, 0.5, 0, 0.4, 10.4), V(36, 10.4, 0.5, 0, 0.4)],
      shots: [{ at: 0.4, dur: 3.2, lift: 0.8, stagger: 0.5 }, { at: 9.0, dur: 1.4, lift: 0.3, stagger: 0.2 }, { at: 12.4, dur: 2.6, lift: 0.6, stagger: 0.4 }, { at: 24.4, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'ripples', dur: 34, title: 'Acoustico-retrieval',
      beats: [
        { at: 0.4, say: 'Can the sound of a stone be rebuilt from the rings it left?' },
        { at: 5.2, say: 'The laws below run both ways: the present fixes the past.' },
        { at: 10.4, say: 'Run this lake backward and the rings close on the splash.' },
        { at: 15.6, say: 'Nudge one cell by one unit, and the splash never returns.' },
        { at: 20.8, say: 'Scattered information is lost for every practical purpose.' },
        { at: 26.4, say: 'The condition: a solution, or a proof that there is none.' },
        { at: 30.4, say: 'It forgets the third case: true, but never proved.' },
      ],
      camera: [V(0, 10.4, 0.6, 0, 0.3, 9.8), V(3.0, 9.6, 3.0, 0, -0.8, 9.6), V(14, 9.4, 3.4, 0.4, -0.9, 9.6), V(26, 10.6, 1.2, 0, 0.1, 9.8), V(34, 10.4, 1.0, 0, 0.1, 9.8)],
      shots: [{ at: 0.4, dur: 2.4, lift: 0.6, stagger: 0.4 }, { at: 26.2, dur: 2.6, lift: 0.6, stagger: 0.4 }],
    },
    {
      id: 'ember', dur: 34, title: 'The gift',
      beats: [
        { at: 0.4, say: 'The gift: two records, a whole book of preludes and fugues on each.' },
        { at: 5.6, say: 'The Crab knows them well; the first thrill has gone to ash.' },
        { at: 10.8, say: 'He cannot revive it himself; it waits for a trigger from outside.' },
        { at: 15.2, say: 'Through a newcomer\'s ears, the old excitement flares again.' },
        { at: 22.6, say: 'Each book walks all twenty-four keys, major and minor.' },
        { at: 27.4, say: 'A prelude shares its fugue\'s key and mood, never its subject.' },
        { at: 31.0, say: 'Then silence, before the fugue begins.' },
      ],
      camera: [V(0, 10.0, 0.6, 0, -0.3), V(14, 9.4, 0.4, 1.0, -0.6, 9.2), V(22, 10.4, 0.6, 0, 0.2), V(34, 10.6, 0.6, 0, 0.2)],
      shots: [{ at: 0.4, dur: 2.8, lift: 0.6, stagger: 0.4 }, { at: 13.8, dur: 1.4, lift: 0.4, stagger: 0.2 }, { at: 22.4, dur: 2.6, lift: 0.6, stagger: 0.4 }],
    },
  ],
}, PHONE));

// ---- cast and proofs -------------------------------------------------------------------------------------------------------
export const CAST = Object.freeze([
  part('a proof and a counterexample at once', 'balance', 'brass', 'scales', 'a system holding a claim and its denial derives every statement', 'both pans sinking bend the beam until it snaps',
    'levels.explosion', 'a real balance cannot tip both ways; a formal system can hold both'),
  part('the search for a counterexample', 'sieve', 'iron', 'scales', 'every pair of numbers tried, and none satisfies the equation', 'a mesh every grain is shaken through, none kept',
    'levels.fermat', 'a finite search proves nothing about every exponent; Wiles\'s proof does'),
  part('pi\'s continued fraction', 'ribbon', 'chalk', 'scales', 'an endless list of terms in which a missing integer could never be confirmed', 'a tape that unrolls term after term with no end',
    'levels.pi-cf', 'a tape ends somewhere; the expansion of pi never does'),
  part('acoustico-retrieval', 'ripple', 'water', 'ripples', 'reversible laws let the present determine the past', 'rings run backward close on the splash that made them',
    'levels.reverse', 'real ripples fade and mix; only our exact lattice runs back cleanly'),
  part('the gift of records', 'gramophone record', 'iron', 'ember', 'a book of preludes and fugues, one in each of the 24 keys', 'a disc ringed by 24 small flames',
    'levels.keys', 'a disc holds sound in a groove; keys are a system of pitches, not places'),
]);

export const PROOFS = Object.freeze({
  'levels.explosion': P('for each of twenty statements Q over p, q and r, every valuation agrees that p gives p-or-Q, that p-or-Q with not-p gives Q, and that no valuation makes p and not-p both true', () => {
    let cases = 0; for (const Q of QS) { cases += 1; if (!explodes(Q)) return fail(cases, Q.s); }
    return { ok: true, cases };
  }),
  'levels.fermat': P('no pair 1 <= a <= b <= 60 gives a^n + b^n = c^n for n = 3, 4, 5 or 6; yet n = 2 has solutions (3, 4, 5 among them) and n = 1 is solved by every pair', () => {
    let cases = 0;
    for (const n of [3, 4, 5, 6]) for (let a = 1; a <= 60; a += 1) for (let b = a; b <= 60; b += 1) {
      cases += 1; const s = a ** n + b ** n; const c = Math.round(s ** (1 / n));
      if ([c - 1, c, c + 1].some((cc) => cc > 0 && cc ** n === s)) return fail(cases, `${a}, ${b}, n = ${n}`);
    }
    const two = fermatHits(2);
    return two.some(([a, b, c]) => a === 3 && b === 4 && c === 5) && SEARCH[0].hits === PAIRS ? { ok: true, cases } : fail(cases, 'n = 2 or n = 1');
  }, { cases: 4 * PAIRS, domain: 'every pair 1 <= a <= b <= 60 for n = 3, 4, 5 and 6' }),
  'levels.pi-cf': P('pi\'s continued fraction from 4,000 digits keeps only terms both error bounds agree on; it begins 3; 7, 15, 1, 292; every integer 1 to 63 occurs in it and 64 does not yet', () => {
    const t = piTerms(); const head = [3, 7, 15, 1, 292, 1, 1, 1, 2, 1, 3, 1, 14];
    if (head.some((x, i) => t[i] !== x)) return fail(13, 'head');
    if (smallestAbsent(t) !== 64 || t.length < 3800) return fail(t.length, `absent ${smallestAbsent(t)}`);
    return { ok: true, cases: t.length };
  }),
  'levels.reverse': P('the integer wave lattice run forward 150 steps and back returns the splash exactly from 20 starting splashes; nudging k cells (k = 1..20) by one unit at the turn always spoils the splash', () => {
    let cases = 0;
    for (let s = 1; s <= 20; s += 1) {
      cases += 1; const start = SPLASH.map((v) => v * s / 4 | 0);
      let p = STILL; let c = start; for (let t = 0; t < LAKE.T; t += 1) { const n = stepOn(p, c); p = c; c = n; }
      const r = runBack(p, c); if (r.u1.some((v, i) => v !== start[i]) || r.u0.some((v) => v !== 0)) return fail(cases, `splash ${s}`);
    }
    for (let k = 1; k <= 20; k += 1) { cases += 1; if (!(nudged(k, k) > 0)) return fail(cases, `nudge ${k}`); }
    return { ok: true, cases };
  }),
  'levels.keys': P('twelve pitch names, each major and minor, give 24 distinct keys; the C major prelude\'s opening and its fugue\'s subject both lie in C major and share no three-note figure', () => {
    if (new Set(KEYS).size !== 24 || !inC(PRELUDE_C) || !inC(FUGUE_C) || sharedFigure(PRELUDE_C, FUGUE_C)) return fail(1, 'keys or fragments');
    return { ok: true, cases: KEYS.length };
  }, { cases: 24, domain: 'the 24 major and minor keys' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Fermat\'s Last Theorem; The Well-Tempered Clavier, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Fermat%27s_Last_Theorem',
  note: 'A deep dive of episode 9. Captions are original; the Fermat search, pi\'s continued fraction, the reversible lake (our own model) and the keys are computed; the notes are Bach\'s (public domain).',
});

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: { scales: scalesSet, ripples: ripplesSet, ember: emberSet }, credit: CREDIT, index: INDEX, glyph, n });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  ripples: "our model: a reversible lake",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
