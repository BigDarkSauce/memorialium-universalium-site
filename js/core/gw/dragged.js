/**
 * A sorting that learns (pure): Grossberg 1976, Adaptive pattern classification and universal recoding, part I, with hard choice.
 *
 *   A pattern P_k is a vector of shares (its sum is 1). A cell j holds a vector z_j of the same length.
 *   signal S_j(k) = P_k . z_j        the cell with the largest signal wins; equal signals (within TIE): the first of them
 *   the winner alone learns while the pattern stays, for a time L (measured in time constants of learning):
 *     z_j <- (1 - a) z_j + a P_k,  a = 1 - exp(-L)
 *
 * Every z_j that starts as one of the patterns stays a mixture of patterns, so a run is stepped on the mixture's weights with the
 * table of products G[k][v] = P_k . P_v; tests/gw-dragged.test.mjs steps the vectors themselves and finds the same. The mean number
 * of the patterns in the mixture is the cell's `place`: the fading average of the visitors it has won.
 *
 * Whose is what: the law and the theorem (part I, theorem 2: `guarded`) are the paper's. The 24 patterns, the four cells, the orders
 * of visits and every count are ours.
 */
const range = (n) => Array.from({ length: n }, (_, i) => i);
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 1) s += a[i] * b[i]; return s; };
/**
 * Signals closer than this part of the largest count as equal, and the first cell gets the pattern. It lies between the rounding noise of a true tie (5e-15 at
 * the start of film w15's runs) and the smallest gap that decides one of its counts (7.4e-14, confirmed with 400-bit numbers in tests/gw-dragged.test.mjs).
 */
export const TIE = 2e-14;
export const top = (v) => { const least = Math.max(...v) * (1 - TIE); return v.findIndex((x) => x >= least); };

/** The part of the way a winner moves in a practice of length L. */
export const part = (L) => 1 - Math.exp(-L);
/** Bell-shaped patterns over a row of inputs, one for each centre, each a vector of shares. */
export function patterns(centres, { inputs = 200, width = 8 } = {}) {
  return centres.map((c) => { const v = range(inputs).map((i) => Math.exp(-(((i - c) / width) ** 2))); const sum = v.reduce((a, b) => a + b, 0); return Object.freeze(v.map((x) => x / sum)); });
}
/** `n` centres at even distances over the row. */
export const evenly = (n, inputs = 200) => range(n).map((k) => (inputs * (k + 0.5)) / n);
/** Centres in tight groups: `size` of them, `pitch` inputs apart, round the middle of each of `groups` equal stretches. */
export const inGroups = (groups, size, pitch, inputs = 200) => range(groups).flatMap((g) => range(size).map((i) => (inputs * (g + 0.5)) / groups + pitch * (i - (size - 1) / 2)));
/** The table of products of a set of patterns. */
export const products = (P) => P.map((p) => P.map((q) => dot(p, q)));

/** Signals of all cells for pattern k; w[j] are the mixture weights of cell j. */
export const signals = (G, w, k) => w.map((u) => dot(G[k], u));
export const winner = (G, w, k) => top(signals(G, w, k));
/** Which cell each pattern would win if asked now. */
export const classes = (G, w) => G.map((_, k) => winner(G, w, k));
/** Cell j's mixture after a practice of the part a on pattern k; the other cells keep theirs. */
export const haul = (w, j, k, a) => w.map((u, i) => (i === j ? u.map((x, v) => x * (1 - a) + (v === k ? a : 0)) : u));
/** The mean number (1 for the first pattern) of a mixture. */
export const place = (u) => u.reduce((s, x, k) => s + x * (k + 1), 0);

/** Orders of visits: a function of the round's number (0 for the first). */
export const same = (n) => { const up = Object.freeze(range(n)); return () => up; };
export const turned = (n) => { const up = Object.freeze(range(n)); const down = Object.freeze([...up].reverse()); return (t) => (t % 2 ? down : up); };
export function shuffled(n, seed) {
  let s = seed >>> 0; const next = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return () => { const v = range(n); for (let i = n - 1; i > 0; i -= 1) { const j = Math.floor(next() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };
}

/**
 * A whole run. start: the pattern each cell begins as. Returns for each round its visits in time order ({ k, j, w: the weights after the pull }),
 * the classes and places after it, and `changed`: how many patterns are in another class than after the round before (before the first: at the start).
 * light: keep no weights of the single visits (long runs).
 */
export function run(G, { start, order, L, rounds, light = false }) {
  const n = G.length; const a = part(L); let w = start.map((s) => range(n).map((v) => (v === s ? 1 : 0))); let before = classes(G, w);
  const first = Object.freeze({ w, classes: before, places: w.map(place) }); const out = [];
  for (let t = 0; t < rounds; t += 1) {
    const visits = []; const who = Array(n).fill(-1);
    for (const k of order(t)) { const j = winner(G, w, k); w = haul(w, j, k, a); who[k] = j; visits.push(light ? { k, j } : { k, j, w }); }
    const now = classes(G, w); const last = out.at(-1);
    out.push(Object.freeze({ visits, who, w, classes: now, places: w.map(place), changed: now.filter((c, k) => c !== before[k]).length, otherAtVisit: last ? who.filter((c, k) => c !== last.who[k]).length : null })); before = now;
  }
  return Object.freeze({ first, rounds: out });
}
/** The same run with every signal at a visit multiplied by 1 + noise x, x even in -1..1 (seeded): the changes of class in each round, and how many patterns met another cell than a round before. */
export function trembling(G, { start, order, L, rounds, noise, seed }) {
  const n = G.length; const a = part(L); let s = seed; const x = () => { s = (s * 1103515245 + 12345) % 2147483648; return (s / 2147483648) * 2 - 1; };
  let w = start.map((q) => range(n).map((v) => (v === q ? 1 : 0))); let was = classes(G, w); let met = null; const out = [];
  for (let t = 0; t < rounds; t += 1) { const who = Array(n); for (const k of order(t)) { const j = top(signals(G, w, k).map((v) => v * (1 + noise * x()))); who[k] = j; w = haul(w, j, k, a); } const now = classes(G, w); out.push(Object.freeze({ changed: now.filter((c, k) => c !== was[k]).length, other: met ? who.filter((c, k) => c !== met[k]).length : 0 })); was = now; met = who; }
  return out;
}
/** Mean number of changes a round over rounds from..to (counted from 1, both included). */
export const perRound = (r, from, to) => { const v = r.rounds.slice(from - 1, to); return v.reduce((s, x) => s + x.changed, 0) / v.length; };

/**
 * Theorem 2 of part I (1976): split the patterns into parts, one for each cell, each part joined by the pattern its cell starts as. If for every cell the
 * least product inside its joined part is above the largest product between its patterns and any other joined part, no pattern ever changes its cell,
 * whatever the order and length of the visits. Returns { ok, inside, across } with the least and largest products (inside: over all cells the least).
 */
export function guarded(G, parts, start) {
  const joined = parts.map((p, j) => [...new Set([...p, start[j]])]); let ok = true; let inside = Infinity; let across = -Infinity;
  parts.forEach((p, j) => { let lo = Infinity; let hi = -Infinity; for (const u of p) { for (const v of joined[j]) lo = Math.min(lo, G[u][v]); joined.forEach((q, i) => { if (i !== j) for (const v of q) hi = Math.max(hi, G[u][v]); }); } if (!(lo > hi)) ok = false; inside = Math.min(inside, lo); across = Math.max(across, hi); });
  return Object.freeze({ ok, inside, across });
}
