/**
 * Film w19 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with a run of its own, straight from the
 * two rules and sharing no code with js/core/gw/listorder.js; each takes the premise whose removal breaks it.
 */
import { P as Pr, fail } from '../../../dive-kit.js';
import { SETS, COMES, RULE_AT, K1, K8, X0, BOW, KH, holdLayout } from './w19-sets.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i); const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** The gaps drawn: lengths of the pieces of cord, divided by the scale. */
export const drawnGaps = (pieces, q, k) => pieces.filter((p) => new RegExp(`^${q}-cord\\d+$`).test(p.id)).map((p) => (p.paths[0][1][0] - p.paths[0][0][0]) / k);
/** The law, item by item: what is left of the new whole is shared among the old in proportion. unlike: how much each older gap's factor strays from the common one. */
function own(u, S, unlike = 0) { let x = [u[0]]; for (let k = 1; k < u.length; k += 1) { const all = x.reduce((a, v) => a + v, 0); const left = S[k] - u[k]; x = [...x.map((v, i) => (v * left * (1 + unlike * i)) / all), u[k]]; } return x; }
const wholes = (M, theta, n) => { const S = [1]; while (S.length < n) S.push(M - (M - S.at(-1)) * theta); return S; };

/** 40 cases: while the third word comes, both old gaps have at 20 moments the one factor their whole demands. unlike: a factor of its own for the second. */
export const factorCheck = (unlike = 0) => run(range(20).flatMap((i) => { const l = COMES.factor[0] + 0.15 + ((COMES.factor[1] - COMES.factor[0]) * i) / 19; const g = drawnGaps(SETS.factor.layout(l), 'fa', K1); const left = (1 - (g[2] ?? 0)); return [0, 1].map((j) => [near(g[j], [0.7, 0.3][j] * left * (1 + unlike * j)), `gap ${j + 1} at ${l.toFixed(2)}: ${g[j]}`]); }));
/** 300 random lists of nine and the row that turns twice as drawn: no two older gaps change places when something new comes. positive: false lets the factor fall below nought. */
export function orderCheck(positive = true) {
  const r = rng(78); const cases = range(300).map(() => { let x = [0.1 + r()]; const order = []; let ok = true; for (let k = 0; k < 8; k += 1) { const f = positive ? 0.1 + 1.4 * r() : 1.5 - 2 * r(); x = [...x.map((v) => v * f), 0.1 + r()]; const m = x.length - 1; for (let i = 0; i < m; i += 1) order.push([i, m, x[i] > x[m]]); ok &&= order.every(([i, j, up]) => (x[i] > x[j]) === up); } return [ok, 'two older gaps changed places']; });
  const g = range(9).map((i) => drawnGaps(SETS.odd.layout(8.3 + i), 'od', 1)); const early = drawnGaps(SETS.odd.layout(5.9), 'od', 1).slice(0, 4); return run([...cases, ...g.map((row) => [row.length === 14 && early.every((v, i) => i === 0 || (v > early[i - 1]) === (row[i] > row[i - 1])), 'the drawn row'])]);
}
/** 25 cases: after each word the drawn cord is as long as the rule says, and the old gaps have grown or shrunk by what the lengths alone demand. theta: another share of the way. */
export const wholeCheck = (theta = 0.8) => { const S = wholes(8, theta, 5); const at = [T(0) - 0.2, ...range(4).map((i) => T(i) + 1.1)]; const rows = at.map((l) => drawnGaps(SETS.rule.layout(l), 'ru', K8));
  return run(rows.flatMap((g, k) => [[near(g.reduce((a, v) => a + v, 0), S[k]), `whole ${k + 1}`], ...(k ? g.slice(0, k).map((v, i) => [near(v / rows[k - 1][i], (S[k] - 1) / S[k - 1]), `factor ${k + 1}`]) : [[g.length === 1, 'one ring']]), ...range(k ? 2 : 1).map((j) => [g.length === k + 1 && near(g[k], 1), `newcomer ${j}`])])); };
const T = (i) => RULE_AT[i];
const lowestOf = (x) => { const m = Math.min(...x); return x.findIndex((v) => v < m + 1e-9) + 1; };
/** 38 cases: 8 strips stand at our own run; at all 15 settings of the screws the seven gaps drawn, and the lowest is where steps longer than one newcomer end. equal: false lets newcomers weaken. */
export const bowCheck = (equal = true) => { const u = (n) => range(n).map((i) => (equal ? 1 : 0.9 ** i)); const strips = SETS.bow.layout(6).filter((p) => /^bo-strip\d$/.test(p.id)).map((p) => (p.b[1] - BOW.y0) / BOW.up); const mine = own(u(8), wholes(8, 0.8, 8));
  return run([...mine.map((v, i) => [near(strips[i], v), `strip ${i + 1}`]), ...[4, 6, 8, 10, 12].flatMap((M) => [0.7, 0.8, 0.9].flatMap((theta) => { const S = wholes(M, theta, 7); const x = own(u(7), S); const st = range(7).map((i) => ({ M, theta, guess: i + 1 })); const p = st.map((s) => holdLayout(s, 9)).find((d) => drawnGaps(d, 'ch', KH).length > 1 || d.some((q) => q.id === 'ch-strip1')); const g = p.filter((q) => /^ch-strip\d$/.test(q.id)).map((q) => (q.b[1] - q.a[1]) / 0.31); const steps = S.slice(1).map((v, i) => v - S[i]); return [[x.every((v, i) => near(g[i], v, 1e-3)), `gaps at ${M}, ${theta}`], [lowestOf(x) === 1 + steps.filter((s) => s > 1 + 1e-9).length, `lowest at ${M}, ${theta}`]]; }))]); };

export { X0 };
export const PROOFS = Object.freeze({
  'w19.factor': Pr('while the third word comes, both older gaps carry the one factor their whole demands, at 20 moments', () => factorCheck()),
  'w19.order': Pr('in 300 random lists and in the drawn row no two older gaps change places', () => orderCheck()),
  'w19.whole': Pr('the drawn cord is as long as the ceiling rule says, and its length alone gives every factor', () => wholeCheck()),
  'w19.bow': Pr('the strips are those of a separate run; at all 15 settings the lowest ring is where steps above one newcomer end', () => bowCheck()),
});
