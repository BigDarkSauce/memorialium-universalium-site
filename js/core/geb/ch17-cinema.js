/**
 * Chapter XVII and the Magnificrab, the rest of their claims in small and computed (pure; for episode 15's deep dives
 * 6, 7, 8, 13 and 14: js/cinema/episodes/ep15-d6.js ... ep15-d14.js). Every figure a caption says comes from here.
 *
 *   typeTower(base, levels)            classes over a base of things, classes of classes...: sizes, then the digit count of the next
 *   automaton(rule, width, steps)      an elementary cellular automaton (wrapping), rows of 0/1 · violations(rows, rule) -> 0
 *   readout(rows)                      a top-level question asked of each row: is the left half busier than the right?
 *   burgerNet(n, steps)                two groups of threshold units, each firing crisply, whose lead keeps changing
 *   BONGARD · separating(figs)         twelve figures and the features that split them: only a redescription does
 *   phyllotaxis(n, angle) · neighbourGaps(points)   seeds at a turning angle; the index gaps to nearest neighbours
 *   liftsOf(points)                    a flat drawing and its two depth readings (z and -z)
 *   SENTENCES · behaviour(f, x0)       one-variable feedback: does the sentence settle, and with what period?
 *   twoWaysCubes(ways, limit) · threeCubesTwoWays(limit) · eulerPolynomial(limit)
 *   pellStreet(k) · sqrtFraction(d, k) · convergents(cf)
 *   dase() · glanceTime(n, span) · timingCurves(n)
 *   longMultiply(a, b) -> the top-level steps · lowCost(steps, hardware) -> operations at a lower level
 *   miuNumber(s), thesisWorlds(), crabPosterior(prior, checked), rhythmTriples(limit), noiseFaults(s), monochord(), nearMisses(k)
 */
import { derivable, toNumber } from './miu.js';

// ---- Ulam's gradation: notions, symbols, classes of symbols, classes of classes ---------------------------------------
/** Level 0 has `base` things; each next level has one class for every subset of the level below: 2^size. */
export function typeTower(base, levels) {
  const sizes = [base]; while (sizes.length < levels) sizes.push(2 ** sizes.at(-1));
  return { sizes, nextDigits: Math.floor(sizes.at(-1) * Math.log10(2)) + 1 };
}

// ---- two levels: a rule obeyed by every cell, a readout that says yes and no -------------------------------------------
export function automaton(rule, width, steps, start = null) {
  let row = start ?? Array.from({ length: width }, (_, i) => (i === Math.floor(width / 2) ? 1 : 0)); const rows = [row];
  for (let t = 1; t < steps; t += 1) {
    const r = row; row = r.map((_, i) => (rule >> ((r[(i - 1 + width) % width] << 2) | (r[i] << 1) | r[(i + 1) % width])) & 1); rows.push(row);
  }
  return rows;
}
/** Cells (after the first row) that did not do what the rule said: always 0 for a row made by automaton. */
export function violations(rows, rule) {
  let bad = 0; const w = rows[0].length;
  for (let t = 1; t < rows.length; t += 1) for (let i = 0; i < w; i += 1) {
    const p = rows[t - 1]; if (rows[t][i] !== ((rule >> ((p[(i - 1 + w) % w] << 2) | (p[i] << 1) | p[(i + 1) % w])) & 1)) bad += 1;
  }
  return bad;
}
export const readout = (rows) => rows.map((r) => { const h = r.length / 2; const L = r.slice(0, h).reduce((s, x) => s + x, 0); const R = r.slice(h).reduce((s, x) => s + x, 0); return L > R; });

// ---- the cheeseburger and the pineappleburger ---------------------------------------------------------------------------
/**
 * Two groups of n threshold units (cheese, pineapple). A unit fires (1) exactly when its drive, less the inhibition from
 * the other group's last activity, exceeds its own threshold; the drives swell and ebb out of phase (a craving that comes
 * and goes). Every unit is crisp; the lead between the groups keeps changing.
 */
export function burgerNet(n = 24, steps = 40) {
  const th = Array.from({ length: n }, (_, i) => 0.6 + ((i * 7) % n) / n);
  const drive = (t, g) => 1.3 + 0.45 * Math.cos(t * 0.7 + (g ? Math.PI : 0));
  let a = th.map(() => 0); let b = th.map(() => 0); const out = [];
  for (let t = 0; t < steps; t += 1) {
    const fa = a.reduce((s, x) => s + x, 0) / n; const fb = b.reduce((s, x) => s + x, 0) / n;
    a = th.map((h) => (drive(t, 0) - 0.5 * fb > h ? 1 : 0)); b = th.map((h) => (drive(t, 1) - 0.5 * fa > h ? 1 : 0));
    out.push({ a, b, lead: Math.sign(a.reduce((s, x) => s + x, 0) - b.reduce((s, x) => s + x, 0)), fa, fb });
  }
  const flips = out.slice(1).filter((s, i) => s.lead !== 0 && out[i].lead !== 0 && s.lead !== out[i].lead).length;
  return { steps: out, flips, th };
}

// ---- a Bongard-like pair: the split is found only by redescribing --------------------------------------------------------
export const BONGARD = Object.freeze([
  ...[[0.5, 1, 0.2], [0.9, 0, 0.7], [0.6, 0, 0.4], [0.3, 1, 0.9], [0.8, 1, 0.1], [0.4, 0, 0.6]].map(([size, filled, x], i) => Object.freeze({ side: 'left', corners: 3, size, filled, x, turn: i * 0.9 })),
  ...[[0.4, 0, 0.3], [0.8, 1, 0.8], [0.6, 1, 0.5], [0.3, 0, 0.2], [0.9, 0, 0.9], [0.5, 1, 0.6]].map(([size, filled, x], i) => Object.freeze({ side: 'right', corners: 4, size, filled, x, turn: i * 0.7 })),
]);
/** The features (first those a flat description gives, then the redescription) whose values split left from right. */
export function separating(figs = BONGARD, features = ['size', 'filled', 'x', 'corners']) {
  return features.filter((f) => { const L = figs.filter((g) => g.side === 'left').map((g) => g[f]); const R = figs.filter((g) => g.side === 'right').map((g) => g[f]); return Math.max(...L) < Math.min(...R) || Math.max(...R) < Math.min(...L); });
}

// ---- seeds of a sunflower --------------------------------------------------------------------------------------------
export const GOLDEN = Math.PI * (3 - Math.sqrt(5));
export const phyllotaxis = (n, angle = GOLDEN) => Array.from({ length: n }, (_, k) => [Math.sqrt(k + 0.5) * Math.cos(k * angle), Math.sqrt(k + 0.5) * Math.sin(k * angle)]);
/** For each seed from `from` on, the index gap to its nearest neighbour (among all seeds). */
export function neighbourGaps(pts, from = Math.floor(pts.length / 2)) {
  const gaps = [];
  for (let k = from; k < pts.length; k += 1) {
    let best = Infinity; let j0 = -1;
    for (let j = 0; j < pts.length; j += 1) if (j !== k) { const d = (pts[j][0] - pts[k][0]) ** 2 + (pts[j][1] - pts[k][1]) ** 2; if (d < best) { best = d; j0 = j; } }
    gaps.push(Math.abs(k - j0));
  }
  return gaps;
}
export const FIB = Object.freeze([1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233]);

// ---- a flat drawing, two depth readings ------------------------------------------------------------------------------
export function liftsOf(points) { const a = points.map(([x, y, z]) => [x, y, z]); const b = points.map(([x, y, z]) => [x, y, -z]); const flatA = a.map(([x, y]) => `${x.toFixed(6)},${y.toFixed(6)}`).join(';'); const flatB = b.map(([x, y]) => `${x.toFixed(6)},${y.toFixed(6)}`).join(';'); return { same: flatA === flatB, differ: a.some((p, i) => Math.abs(p[2] - b[i][2]) > 1e-9) }; }

// ---- sentences as feedback: the liar never settles -----------------------------------------------------------------
export const SENTENCES = Object.freeze({ 'snow is white': () => true, 'snow is green': () => false, 'I am true': (x) => x, 'I am false': (x) => !x });
/** Run x -> f(x) from x0; the period of the cycle it falls into (1 = settled) and where it settled. */
export function behaviour(f, x0, steps = 12) { const xs = [x0]; for (let t = 0; t < steps; t += 1) xs.push(f(xs.at(-1))); const last = xs.at(-1); return { period: xs.at(-2) === last ? 1 : 2, value: last, xs }; }

// ---- 1729 and its relatives -------------------------------------------------------------------------------------------
/** The least n up to limit that is a^3 + b^3 (0 < a <= b) in `ways` different ways, with the ways. */
export function twoWaysCubes(ways, limit) {
  const reps = new Map(); for (let a = 1; 2 * a ** 3 <= limit; a += 1) for (let b = a; a ** 3 + b ** 3 <= limit; b += 1) { const n = a ** 3 + b ** 3; if (!reps.has(n)) reps.set(n, []); reps.get(n).push([a, b]); }
  let best = null; for (const [n, r] of reps) if (r.length >= ways && (best === null || n < best.n)) best = { n, ways: r }; return best;
}
/** The least n up to limit that is a sum of three positive cubes (a <= b <= c) in two ways. */
export function threeCubesTwoWays(limit) {
  const reps = new Map(); for (let a = 1; 3 * a ** 3 <= limit; a += 1) for (let b = a; a ** 3 + 2 * b ** 3 <= limit; b += 1) for (let c = b; a ** 3 + b ** 3 + c ** 3 <= limit; c += 1) { const n = a ** 3 + b ** 3 + c ** 3; if (!reps.has(n)) reps.set(n, []); reps.get(n).push([a, b, c]); }
  let best = null; for (const [n, r] of reps) if (r.length >= 2 && (best === null || n < best.n)) best = { n, ways: r }; return best;
}
const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };
/** n² − n + 41 for n = 0..limit: the run of primes and the first n where the pattern fails. */
export function eulerPolynomial(limit = 50) { const vals = Array.from({ length: limit + 1 }, (_, n) => n * n - n + 41); const fail = vals.findIndex((v) => !isPrime(v)); return { vals, run: fail, fail, value: vals[fail] }; }

// ---- the street: a Pell equation and the continued fraction of √8 ----------------------------------------------------
/** The first k solutions (u, x) of u² − 8x² = 1 with u = 2n + 1 odd, as houses (x) in streets (n). */
export function pellStreet(k) { const out = []; let u = 3; let x = 1; while (out.length < k) { out.push({ u, x, n: (u - 1) / 2 }); [u, x] = [3 * u + 8 * x, u + 3 * x]; } return out; }
/** The continued fraction of √d: k terms. */
export function sqrtFraction(d, k) { const a0 = Math.floor(Math.sqrt(d)); const out = [a0]; let m = 0; let q = 1; let a = a0; while (out.length < k) { m = q * a - m; q = (d - m * m) / q; a = Math.floor((a0 + m) / q); out.push(a); } return out; }
export function convergents(cf) { const out = []; let [p0, q0, p1, q1] = [1, 0, cf[0], 1]; out.push([p1, q1]); for (const a of cf.slice(1)) { [p0, q0, p1, q1] = [p1, q1, a * p1 + p0, a * q1 + q0]; out.push([p1, q1]); } return out; }

// ---- lightning calculators -----------------------------------------------------------------------------------------
/** Dase's 100-digit product in digit steps, and the seconds per step at the reported eight and three quarter hours. */
export const dase = () => { const steps = 100 * 100; const seconds = 8.75 * 3600; return { steps, seconds, perStep: seconds / steps }; };
/** A model of a judgment of quantity: flat (taken in at a glance) up to `span` items, then counting at 0.3 s an item. */
export const glanceTime = (n, span) => 0.5 + 0.3 * Math.max(0, n - span);
/** Digit operations for n-digit factors: schoolbook n², two-digit tables ⌈n/2⌉² (steps), answer digit by digit 2n·4. */
export const timingCurves = (n) => ({ school: n * n, blocks: Math.ceil(n / 2) ** 2, linear: 8 * n });

// ---- one calculation at two levels -------------------------------------------------------------------------------
/** Long multiplication at the top level: each step multiplies one digit pair and records the running carry. */
export function longMultiply(a, b) {
  const A = String(a).split('').reverse().map(Number); const B = String(b).split('').reverse().map(Number); const steps = []; const cols = [];
  B.forEach((d, j) => { let carry = 0; A.forEach((e, i) => { const p = d * e + carry; carry = Math.floor(p / 10); steps.push({ i, j, d, e, digit: p % 10, carry }); cols[i + j] = (cols[i + j] ?? 0) + (p % 10); }); if (carry) cols[A.length + j] = (cols[A.length + j] ?? 0) + carry; });
  return { steps, product: a * b };
}
/** What one digit step costs below: counting beads (unary), or 4-bit shift-and-add with its bit operations. */
export function lowCost(steps, hardware) {
  if (hardware === 'beads') return steps.reduce((s, x) => s + x.d * x.e + x.carry, 0);
  return steps.reduce((s, x) => s + 4 * [0, 1, 2, 3].filter((k) => (x.d >> k) & 1).length + 4, 0);
}

// ---- tea at different strengths: a problem made a question about a number --------------------------------------------
export const miuNumber = (s) => ({ number: toNumber(s), theorem: derivable(s) });

// ---- the AI version and the AI Thesis: two independent claims ------------------------------------------------------
/**
 * Toy worlds (our model): three mental processes, each either simulable by a FlooP-power program or not, and, for each
 * simulable one, the best machine for it either works the brain's way ('like') or another way ('other'). The AI version
 * holds when all three are simulable; the AI Thesis when every machine that does one works the brain's way. Every world is
 * listed, and the worlds are counted for each of the four combinations.
 */
export function thesisWorlds(procs = 3) {
  const worlds = []; const opts = ['none', 'like', 'other'];
  const walk = (k, w) => { if (k === procs) { worlds.push(w); return; } for (const o of opts) walk(k + 1, [...w, o]); };
  walk(0, []);
  const count = { 'TT': 0, 'TF': 0, 'FT': 0, 'FF': 0 };
  for (const w of worlds) { const version = w.every((o) => o !== 'none'); const thesis = w.every((o) => o !== 'other'); count[`${version ? 'T' : 'F'}${thesis ? 'T' : 'F'}`] += 1; }
  return { worlds: worlds.length, count };
}

// ---- the Magnificrab's jokes -------------------------------------------------------------------------------------------
/** Posterior chance that the writer is a genius, from a prior (geniuses per charlatan) and whether the results all check. */
export function crabPosterior(geniusPerCharlatan, checked) {
  const pG = geniusPerCharlatan / (1 + geniusPerCharlatan); const like = checked ? [0.9, 0.01] : [1, 1];
  return (like[0] * pG) / (like[0] * pG + like[1] * (1 - pG));
}
/** Every string (a·a)+(b·b)=(c·c) with 1 <= a <= b, c <= limit has the Crab's 'shifting rhythm'; which are true? */
export function rhythmTriples(limit = 20) { let all = 0; const tru = []; for (let a = 1; a <= limit; a += 1) for (let b = a; b <= limit; b += 1) for (let c = 1; c <= limit; c += 1) { all += 1; if (a * a + b * b === c * c) tru.push([a, b, c]); } return { all, true: tru }; }
/** Why a jumble is no formula: the formation rules it breaks (brackets, quantifier heads, a dangling connective). */
export function noiseFaults(s) {
  const faults = []; const count = (c) => [...s].filter((x) => x === c).length;
  if (count('(') !== count(')')) faults.push(`( ${count('(')} against ) ${count(')')}`);
  if (count('<') !== count('>')) faults.push(`< ${count('<')} against > ${count('>')}`);
  if (/[∀∃](?![a-e]['′]*:)/.test(s)) faults.push('a quantifier without a variable and a colon');
  if (/[⊃∧∨]/.test(s) && !/<[^<>]*[⊃∧∨][^<>]*>/.test(s)) faults.push('a connective outside angle brackets');
  if (/^[0-9a-eS]/.test(s) && !/=/.test(s.split(/[<(]/)[0] ?? '')) faults.push('it starts with a term that no = follows');
  return faults;
}
/** The monochord: string lengths for the octave, fifth and fourth, and where 1/√2 falls between ratios. */
export const monochord = () => ({ octave: 1 / 2, fifth: 2 / 3, fourth: 3 / 4, root: 1 / Math.SQRT2 });
/** Near misses a/b to √2 (the Pell pairs): a² − 2b² is ±1, never 0. */
export function nearMisses(k) { const out = [[1, 1]]; while (out.length < k) { const [a, b] = out.at(-1); out.push([a + 2 * b, a + b]); } return out.map(([a, b]) => ({ a, b, miss: a * a - 2 * b * b })); }
