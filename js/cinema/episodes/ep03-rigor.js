/**
 * The rigor of episode 3, "Figure and ground" (docs/rebuild/cinema/02-MATTER.md): each cast part's mapping, computed over
 * many cases. The film draws with the same functions these proofs check (ep03-forms.js and ep03-film.js import them): the
 * interlocking cell and the tessellation (js/core/geb/figure-cinema.js), the island, the C-system and the P-system run by
 * their own rules, the listing of MIU theorems, the sieve's verdict and the figure-figure sequence.
 *
 *   PROOFS: { [id]: { says, run() -> { ok, cases, fault? } } }
 *   listed(k) · listedAfter · sieveSide(s) · SIEVED · SORTED (the strings the learner sorts) · rectangleOf(z) · NUMBERS
 */
import { miu } from '../../core/geb/index.js';
import { grain } from './ep01-forms.js';
import { cell, inside, halfTurn, island, raster, shapes, puzzleTone, puzzleEdges, tileAt, cTheorems, pTheorems, figureFigure, dndTheorems, dfTheorems, derivePrime } from '../../core/geb/figure-cinema.js';

const SEEDS = [0, 1, 2, 3, 4, 5, 6, 7];
/** Edge bends the tessellation proof tries (the film's own first). */
const LACE_BENDS = [1, 0.8, 0.6, 0.4].map((k) => ({ a: 0.13 * k, b: -0.035 * k })); // the film's bend and gentler ones of the same shape
const BUMPS = [0.12, 0.18, 0.22, 0.26, 0.3, 0.34];
const GRID = (k) => Array.from({ length: k * k }, (_, i) => [((i % k) + 0.5) / k, (Math.floor(i / k) + 0.5) / k]);

/** The machine's list: theorems layer by layer from MI (each string once). */
const LIST = (() => { const out = []; for (const l of miu.layers(miu.AXIOM, 8)) out.push(...l); return Object.freeze(out); })();
export const listed = (k) => LIST.slice(0, k);
export const listedAfter = (() => { let n = 0; return Object.freeze(miu.layers(miu.AXIOM, 8).map((l) => (n += l.length))); })();
/** The sieve: count the I in threes; a remainder lets the string through (a theorem), none keeps it on the mesh. */
export const sieveSide = (s) => (miu.countI(s) % 3 !== 0 ? 'through' : 'stays');
export const SIEVED = Object.freeze(['MI', 'MU', 'MIU', 'MIII', 'MIIU', 'MUU', 'MIIII', 'MIIIU']);
/** The strings the learner sorts in the hold (new ones, not the sieve's). */
export const SORTED = Object.freeze(['MIIIII', 'MUUU', 'MIIUII', 'MIUIUI', 'MUIIU', 'MIIIIII', 'MUIUI', 'MUIII']);
/** The net: a number of beads it catches is a rectangle with both sides at least 2 (X x Y = Z); null if none exists. */
export function rectangleOf(z) { for (let x = Math.floor(Math.sqrt(z)); x >= 2; x -= 1) if (z % x === 0) return [x, z / x]; return null; }
/** The number line of the film: 2 .. 31. */
export const NUMBERS = Object.freeze(Array.from({ length: 30 }, (_, i) => i + 2));
export const C_SET = Object.freeze(cTheorems(200)); export const P_SET = Object.freeze(pTheorems(200));
export const TILE_OPTS = Object.freeze({ a: 0.13, b: -0.035 }); // gentle at the corners (slope under 1), so edges meet only there

const REACHED = (() => {
  const seen = new Set([miu.AXIOM]); let frontier = [miu.AXIOM];
  while (frontier.length) { const next = []; for (const s of frontier) for (const { result } of miu.successors(s)) { if (result.length > 18 || seen.has(result)) continue; seen.add(result); next.push(result); } frontier = next; }
  return seen;
})();
const SHORT = (() => { const out = []; for (let L = 0; L <= 6; L += 1) for (let k = 0; k < (1 << L); k += 1) { let s = 'M'; for (let b = 0; b < L; b += 1) s += (k >> b) & 1 ? 'U' : 'I'; out.push(s); } return out; })();
const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };

const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
const CELLS = SEEDS.flatMap((seed) => BUMPS.map((bump) => ({ seed, bump })));
const PTS = GRID(36);
const segDist = (p, a, b) => { const dx = b[0] - a[0]; const dy = b[1] - a[1]; const L = dx * dx + dy * dy || 1e-12; const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy); };

const BASE = {
  'figure.negative': P('every point of the cell is lit in exactly one of the two readings, so the negative swaps figure and ground', () => every(CELLS, (o) => {
    const { figure, ground } = cell({ ...o, samples: 32 });
    for (const p of PTS) { const f = inside(figure, p); const g = inside(ground, p); if (f === g) return `point ${p} is in ${f ? 'both' : 'neither'}`; }
    return true;
  })),
  'figure.twins': P('turned half a turn about the centre, the ground covers the figure exactly', () => every(CELLS, (o) => {
    const { figure, ground } = cell({ ...o, samples: 32 });
    for (const p of PTS) if (inside(figure, p) !== inside(ground, halfTurn(p))) return `point ${p} misses`;
    return true;
  })),
  'figure.lace': P('in the tessellation, at the film\'s bend and gentler ones of its shape, every tile is a translate of one prototile, light and dark tiles alternate across every thread, and no piece has a hole', () => every([3, 4, 5, 6, 7].flatMap((n) => LACE_BENDS.map((o) => ({ n, o }))), ({ n, o }) => {
    for (const p of GRID(40)) {
      const q = [p[0] * n, p[1] * n]; const [i, j] = tileAt(q, o);
      const [i0, j0] = tileAt([q[0] - i, q[1] - j], o); if (i0 !== 0 || j0 !== 0) return `not a translate at ${p}`;
    }
    const tone = puzzleTone(n, o); const edges = puzzleEdges(n, o); const res = 72; const g = raster(tone, res);
    if (shapes(g, res, { minHole: 12 }).some((r) => r.holes)) return 'a piece with a hole';
    for (const e of edges) for (let k = 2; k + 2 < e.length; k += 3) {
      const a = e[k]; const b = e[k + 1]; const nx = -(b[1] - a[1]); const ny = b[0] - a[0]; const l = Math.hypot(nx, ny); const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const d = 0.004;
      if (Math.hypot(m[0] * n - Math.round(m[0] * n), m[1] * n - Math.round(m[1] * n)) < 0.08) continue; // where four tiles meet
      if (tone([m[0] + (nx / l) * d, m[1] + (ny / l) * d]) === tone([m[0] - (nx / l) * d, m[1] - (ny / l) * d])) return `no change of tone across a thread at ${m}`;
    }
    for (let y = 0; y < res; y += 1) for (let x = 0; x + 1 < res; x += 1) {
      if (g[y * res + x] === g[y * res + x + 1]) continue;
      const p = [(x + 1) / res, (y + 0.5) / res]; if (!edges.some((e) => e.some((q, i) => i + 1 < e.length && segDist(p, q, e[i + 1]) < 2.5 / res))) return `a change of tone with no thread at ${p}`;
    }
    return true;
  })),
  'figure.island': P('an island is one region with one edge; the sea around it is one region with a hole, so two edges', () => every(Array.from({ length: 24 }, (_, s) => s), (seed) => {
    const res = 72; const g = raster((p) => (inside(island({ seed }), p) ? 1 : 0), res); const r = shapes(g, res);
    const land = r.filter((x) => x.tone === 1); const sea = r.filter((x) => x.tone === 0);
    return (land.length === 1 && land[0].holes === 0 && !land[0].touches && sea.length === 1 && sea[0].holes === 1) || JSON.stringify(r);
  })),
  'figure.net': P('the C-system, run by its own rules, makes exactly the numbers the net catches: rectangles with both sides 2 or more, which are the composites', () => every(Array.from({ length: 199 }, (_, i) => i + 2), (z) => ((C_SET.includes(z) === (rectangleOf(z) !== null)) && (C_SET.includes(z) === !isPrime(z))) || 'disagrees')),
  'figure.mould': P('the P-system, testing divisors only upward, makes exactly the primes: the hollow of the C-system cast as a figure of its own', () => every(Array.from({ length: 199 }, (_, i) => i + 2), (z) => ((P_SET.includes(z) === isPrime(z)) && (P_SET.includes(z) !== C_SET.includes(z))) || 'disagrees')),
  'figure.list': P('the machine lists only theorems, none twice, and MU never among them', () => {
    const seen = new Set();
    return every([...REACHED], (s) => { if (seen.has(s)) return 'twice'; seen.add(s); return (miu.derivable(s) && s !== 'MU') || 'not a theorem'; });
  }),
  'figure.sieve': P('the sieve\'s verdict on every string of up to seven letters agrees with the machine\'s list', () => every([...SHORT, ...SORTED], (s) => ((sieveSide(s) === 'through') === REACHED.has(s)) || `${sieveSide(s)} but ${REACHED.has(s) ? 'listed' : 'never listed'}`)),
  'figure.figfig': P('the figure-figure sequence grows by steps that are exactly the numbers it leaves out, each once', () => {
    const { R, S } = figureFigure(400); const inR = new Set(R); const top = R.at(-1);
    const gaps = []; for (let k = 1; k < top; k += 1) if (!inR.has(k)) gaps.push(k);
    return every(gaps.slice(0, S.length - 1).map((g, i) => [g, i]), ([g, i]) => (S[i] === g && R[i + 1] - R[i] === g) || `step ${i}`);
  }),
};

// ---- deep dive 1: the diagonal (ep03-d1.js) ----------------------------------------------------------------------------
/** Eight sieves over the numbers 0..7, each a rule, row by row: the table the diagonal walks. */
export const SIEVE_ROWS = Object.freeze([
  ['even', (n) => n % 2 === 0], ['odd', (n) => n % 2 === 1], ['a multiple of 3', (n) => n % 3 === 0], ['1 left in threes', (n) => n % 3 === 1],
  ['prime', (n) => n > 1 && [2, 3, 5, 7].includes(n)], ['a square', (n) => [0, 1, 4].includes(n)], ['less than 4', (n) => n < 4], ['a power of 2', (n) => [1, 2, 4].includes(n)],
].map(([name, has]) => Object.freeze({ name, has })));
/** The diagonal set: i is in it exactly when row i does not hold i. */
export const diagonal = (rows) => rows.map((r, i) => !r.has(i));
/** Families of n sets over 0..n-1 from a fixed sequence, for the proof. */
const FAMILIES = Array.from({ length: 300 }, (_, f) => { const n = 4 + (f % 13); return Array.from({ length: n }, (_, r) => ({ has: (i) => grain(f * 997 + r * 31 + i, 7) < 0.5 })); });

// ---- deep dive 2: the P-system written out (ep03-d2.js) -----------------------------------------------------------------
export const DERIVED = Object.freeze(derivePrime(5));
const DND = new Set(dndTheorems(40).map(([a, b]) => `${a},${b}`)); const DF = new Set(dfTheorems(40).map(([z, x]) => `${z},${x}`));
const hyph = (s) => s.length;

export const PROOFS = Object.freeze({
  ...BASE,
  'figure.diagonal': P('flipping the diagonal of any table of sets makes a set that differs from every row at that row\'s own number, so it is no row', () => every([SIEVE_ROWS, ...FAMILIES], (rows) => {
    const D = diagonal(rows); return rows.every((r, i) => D[i] !== r.has(i)) || 'the diagonal matches a row';
  })),
  'figure.dnd': P('the DND rules make x DND y exactly when x does not divide y, for every pair up to 40', () => {
    const cases = []; for (let x = 2; x <= 40; x += 1) for (let y = 1; y <= 40; y += 1) cases.push([x, y]);
    return every(cases, ([x, y]) => (DND.has(`${x},${y}`) === (y % x !== 0)) || 'disagrees');
  }),
  'figure.df': P('climbing only upward, z DF x is a theorem exactly when no number from 2 to x divides z; and the derivation of P----- uses only theorems', () => {
    const cases = []; for (let z = 3; z <= 40; z += 1) for (let x = 2; x < z; x += 1) cases.push([z, x]);
    const r = every(cases, ([z, x]) => (DF.has(`${z},${x}`) === Array.from({ length: x - 1 }, (_, k) => k + 2).every((d) => z % d !== 0)) || 'disagrees');
    if (!r.ok) return r;
    const lines = every(DERIVED, ({ line }) => {
      let m = /^(-+)DND(-+)$/.exec(line); if (m) return DND.has(`${hyph(m[1])},${hyph(m[2])}`) || line;
      m = /^(-+)DF(-+)$/.exec(line); if (m) return DF.has(`${hyph(m[1])},${hyph(m[2])}`) || line;
      return /^P-+$/.test(line) && P_SET.includes(line.length - 1) ? true : line;
    });
    return lines.ok ? { ok: true, cases: r.cases + lines.cases } : lines;
  }),
});
