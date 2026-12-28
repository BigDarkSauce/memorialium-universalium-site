/**
 * Film w12 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with the law of
 * js/core/gw/quench.js; every case could fail, and each check takes the premise whose removal breaks it (tests/cinema-w12.test.mjs).
 */
import * as Q from '../../../../core/gw/quench.js';
import { speeds } from '../../../../core/gw/competition.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { TOP, TINT, slopeX, slopeY } from './w12-kit.js';
import { SETS, START, RATE, CORD, cordX, ROW, stateAt, lawPlaces } from './w12-sets.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const find = (pieces, id) => pieces.find((p) => p.id === id);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const near = (a, b, e) => Math.abs(a - b) <= e;
const heightOf = (p) => p.profile.at(-1)[1];
/** 60 woods of three or four unequal trees from a fixed sequence, whose totals lie between .3 and 1. */
export function woods(count = 60, seed = 5) {
  const r = Q.sequence(seed); return range(count).map((c) => { const x = Q.shares(range(3 + (c % 2)).map(() => 0.1 + 0.9 * r())); const T = 0.3 + 0.7 * r(); return x.map((v) => v * T); });
}

/** 54 cases: three trunks at six moments of three woods, each as tall as the law makes it. straight: true gives the law a signal without a bend. */
export const saplingCheck = (straight = false) => run(['low', 'tall', 'side'].flatMap((id) => {
  const q = { low: 'lo', tall: 'ta', side: 'si' }[id]; const start = { low: [0.15, 0.16, 0.17], tall: [0.15, 0.35, 0.44], side: [0.21, 0.35, 0.44] }[id];
  return [0, 1, 2, 3.5, 5, 6.5].flatMap((s) => { const want = Q.grow(start, s * RATE[id], { straight }); const pieces = SETS[id].layout(START[id] + s); return want.map((v, i) => { const got = heightOf(find(pieces, `${q}-t${i}-trunk`)) / 5.6; return [near(got, v, 0.004), `${id}, ${s} s, tree ${i}: drawn ${got}, law ${v}`]; }); });
}));

/** Every one of 60 woods whose least tree the mark condemns loses it in the run, and the drawn planks are cut at the shares. by: 'height' judges by height under the bend instead of by share. */
export const plankCheck = (by = 'share') => {
  const drawn = [2, 12, 19, 20.5].flatMap((l) => [['up', [0.15, 0.16, 0.17]], ['dn', [0.15, 0.35, 0.44]]].flatMap(([id, start]) => { const p = SETS.mark.layout(l); const X = Q.shares(Q.grow(start, Math.max(0, (l - 17.6) * 2.4))); return X.map((v, i) => { const part = find(p, `ma-${id}-part${i}`); const got = part ? (part.size[0] + 0.02) / ROW.k : 0; return [near(got, v, 0.005), `plank ${id}${i} at ${l}: ${got}, share ${v}`]; }); }));
  const judged = woods().flatMap((x) => { const least = Math.min(...x); const i = x.indexOf(least); const says = by === 'share' ? least / Q.total(x) < Q.mark() : least < Q.LAW.bend; return says ? [[!Q.fate(x).lives[i], `a wood ${x.map((v) => v.toFixed(3))}: its least tree lives`]] : []; });
  return judged.length >= 20 ? run([...drawn, ...judged]) : fail(judged.length, 'too few woods judged');
};

/** 21 places on the drawn slope, 9 potted trees on it, and 60 woods in which each share moves the way of its earning against the average. bend: false makes every unit earn the same. */
export const terraceCheck = (bend = true) => {
  const g = (w) => (bend ? Q.perUnit(w) : 1); const drawn = SETS.law.layout(2); const o = find(drawn, 'la-slope').outline; const lev = find(drawn, 'la-level');
  const at = (x) => { if (x > lev.pos[0] - lev.size[0] / 2 + 1e-9) return lev.pos[1] + lev.size[1] / 2; const [b, a] = o.slice(2, 4); return TOP + a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); };
  const ground = range(21).map((i) => { const w = 0.025 * i; return [near(at(slopeX(w)), slopeY(g(w)), 1e-6), `the slope at ${w}`]; });
  const pots = [2, 16, 19].flatMap((l) => lawPlaces(l).map((q, i) => { const p = find(SETS.law.layout(l), `la-t${i}-pot`); return [near(p.pos[0], slopeX(q.v), 1e-9) && near(p.pos[1], slopeY(g(q.v)), 0.061), `pot ${i} at ${l}`]; }));
  const moves = woods().flatMap((x) => { const X = Q.shares(x); const d = speeds(x, { A: Q.LAW.A, B: Q.LAW.B, f: Q.signal() }); const D = Q.total(d); const T = Q.total(x); const G = X.reduce((s, v, i) => s + v * g(x[i]), 0); return x.map((v, i) => { const dX = (d[i] - X[i] * D) / T; const want = Q.LAW.B * X[i] * (g(v) - G); return [near(dX, want, 1e-9), `share ${i} of ${x.map((q) => q.toFixed(2))}: ${dX}, by its earning ${want}`]; }); });
  return run([...ground, ...pots, ...moves]);
};

/** At 13 moments both tall tops touch the drawn cord; and 20 pairs past the bend keep their ratio through a run. scale: how tall the wood is at the start, against ours. */
export const cordCheck = (scale = 1) => {
  const top = range(13).flatMap((k) => { const l = 2 + k; const p = SETS.frozen.layout(l); const [a, b] = find(p, 'fr-cord').paths[0]; return [1, 2].map((i) => { const y = a[1] + ((cordX(i) - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); const got = TOP + heightOf(find(p, `fr-t${i}-trunk`)); return [near(got, y, 0.02) && near(got - TOP, stateAt('frozen', l)[i] * CORD.scale, 0.013), `top ${i} at ${l}: ${got}, cord ${y}`]; }); });
  const r = Q.sequence(9); const pairs = range(20).map(() => { const x = [0.05 + 0.1 * r(), 0.25 + 0.1 * r(), 0.36 + 0.14 * r()].map((v) => v * scale); const e = Q.grow(x, 20); return [near(e[1] / e[2], x[1] / x[2], 1e-6), `ratio ${x[1] / x[2]} became ${e[1] / e[2]}`]; });
  return run([...top, ...pairs]);
};

export const PROOFS = Object.freeze({
  'w12.sapling': Pr('Three trunks at six moments of each of three woods stand as tall as the law of 1973 makes their cells.', () => saplingCheck()),
  'w12.plank': Pr('The planks are cut at the shares; and in every one of our woods whose least share is under the mark, that tree is lost.', () => plankCheck()),
  'w12.terrace': Pr('The slope has the height of what a unit earns, the pots stand on it, and each share moves by its earning less the average.', () => terraceCheck()),
  'w12.cord': Pr('Both tall tops touch the cord at 13 moments, and 20 pairs that start past the bend keep their ratio.', () => cordCheck()),
});
export { TINT };
