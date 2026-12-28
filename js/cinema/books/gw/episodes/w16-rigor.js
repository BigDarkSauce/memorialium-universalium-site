/**
 * Film w16 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with the law of js/core/gw/rivals.js;
 * every case could fail, and each check takes the premise whose removal breaks it (tests/cinema-w16.test.mjs).
 */
import * as R from '../../../../core/gw/rivals.js';
import { sequence } from '../../../../core/gw/quench.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { TOP, UNIT, mat, meeting } from './w16-kit.js';
import { SETS, START, RATE, STOP, STRIP, EDGE, shaftX, shaftY } from './w16-sets.js';
import * as V from './w16-values.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const find = (pieces, id) => pieces.find((p) => p.id === id);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const near = (a, b, e) => Math.abs(a - b) <= e;
function inside(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) { const [xi, yi] = poly[i]; const [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
/** The areas a viewer sees from above: of the sheets that lie over a point, the thickest is on top. Counted on a grid, in units of the stone's 1. */
export function seen(pieces, p, step = 0.035) {
  const sheets = [1, 2, 3].map((i) => ({ i: i - 1, piece: find(pieces, `${p}-c${i}`) })).filter((s) => s.piece).sort((a, b) => b.piece.depth - a.piece.depth); const sum = [0, 0, 0];
  for (let x = -2.6; x < 2.6; x += step) for (let y = -1.8; y < 1.8; y += step) { const hit = sheets.find((s) => inside(s.piece.outline, x, y)); if (hit) sum[hit.i] += (step * step) / UNIT; } return sum;
}
/** 36 cases: at twelve moments of the run on one stone the three areas drawn are the sizes the law gives. weights: another law to compare with. */
export const crustCheck = (law = R.LAW) => { const other = law === R.LAW ? V.MAIN : R.run(V.MAIN.start, 30, { N: R.ring(law) });
  return run([0, 1.5, 3, 4, 5.5, 7, 9, 10.5, 13, 15, 18, 21.5].flatMap((t) => { const got = seen(SETS.stone.layout(START.stone + t / RATE.stone), 'st-mat'); return other.at(t).map((v, i) => [near(got[i], v, 0.012), `crust ${i + 1} at ${t}: drawn ${got[i].toFixed(3)}, law ${v.toFixed(3)}`]); })); };
/** 60 rings of random weights (alpha under 1, beta over 1): beside a nearly full leader the one that covers it grows and the other shrinks; and it is the next to lead in the run. In the picture the drawn patches do the same. beta: the heavy weight, if fixed. */
export const rimCheck = (beta) => { const r = sequence(16); const drawn = [0.2, 1, 2, 3].map((t) => seen(SETS.edge.layout(START.edge + t / RATE.edge), 'ed-mat', 0.03));
  const pic = drawn.slice(1).flatMap((a, i) => [[a[2] > drawn[i][2], `patch 3 at step ${i}`], [a[1] < drawn[i][1], `patch 2 at step ${i}`]]);
  return run([...pic, ...range(20).flatMap(() => { const law = { al: 0.1 + 0.8 * r(), be: beta ?? 1.2 + 1.5 * r() }; const N = R.ring(law); return range(3).map((who) => { const x = [0.01, 0.01, 0.01]; x[who] = 0.97; const g = R.rates(x, N); const c = R.covererOf(who); const l = R.coveredBy(who); return [g[c] > 0 && g[l] < 0 && R.run(x, 60, { N, h: 0.05 }).leaders[1] === c && R.successor(who, N) === c, `leader ${who + 1}, alpha ${law.al.toFixed(2)}, beta ${law.be.toFixed(2)}`]; }); })]); };
/** The eight strips drawn are the eight reigns, each longer than the last; and for 14 other rings the quotient of late reigns is (beta - 1)/(1 - alpha). limit: another guess at the multiple. */
export const stripCheck = (limit = R.factor) => { const p = SETS.reigns.layout(17); const r = sequence(7);
  const eight = V.REIGNS.flatMap((v, i) => { const got = find(p, `re-r${i}-sand`).size[0] / STRIP.unit + (2 * EDGE) / STRIP.unit; return [[near(got, v, 0.02), `strip ${i}: ${got}, reign ${v}`], ...(i ? [[v > V.REIGNS[i - 1], `strip ${i} is not longer`]] : [])]; });
  const rings = range(14).map(() => { const al = 0.2 + 0.5 * r(); const f = 1.5 + r(); const law = { al, be: 1 + f * (1 - al) }; const q = R.run([0.5, 0.3, 0.2], 9000, { N: R.ring(law), h: 0.1, keep: 200 }).reigns; const got = q.at(-1) / q.at(-2); return [near(got, limit(law), 0.03 * f), `alpha ${al.toFixed(2)}, beta ${law.be.toFixed(2)}: ${got.toFixed(3)} against ${limit(law).toFixed(3)}`]; });
  return run([...eight, ...rings]); };
/** 24 places of the drawn thread lie on the run; and between the turns its slope is that of the law's two rates. sink, climb: the rates claimed. */
export const shaftCheck = (sink = V.BE - 1, climb = 1 - V.AL) => { const line = find(SETS.shaft.layout(20), 'sh-line-thread').paths[0]; const { down, turn, back } = V.TRIP; const y = (t) => { const x = shaftX(t); const i = Math.max(1, line.findIndex((q) => q[0] >= x)); const [a, b] = [line[i - 1], line[i]]; return a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); };
  const places = range(24).map((i) => { const t = down + ((back - down) * (i + 0.5)) / 24; return [near(y(t), shaftY(V.MAIN.logAt(t)[1]), 0.02), `the thread at ${t}`]; });
  const per = shaftY(1) - shaftY(0); const slope = (a, b) => (y(b) - y(a)) / per / (b - a); const down2 = range(8).map((i) => { const t = down + 6 + 2.3 * i; return [near(slope(t, t + 4), -sink, 0.03), `sinking at ${t}: ${slope(t, t + 4)}`]; }); const up = range(8).map((i) => { const t = turn + 8 + 6 * i; return [near(slope(t, t + 7), climb, 0.03), `climbing at ${t}: ${slope(t, t + 7)}`]; });
  return run([...places, ...down2, ...up]); };

export const PROOFS = Object.freeze({
  'w16.crust': Pr('the areas drawn are the sizes of the law, at twelve moments', () => crustCheck()),
  'w16.rim': Pr('beside a leader the one that covers it grows, the other shrinks, and the first leads next', () => rimCheck()),
  'w16.strip': Pr('the strips are the reigns, and late reigns grow by (beta - 1)/(1 - alpha)', () => stripCheck()),
  'w16.shaft': Pr('a rival sinks at beta - 1 and climbs at 1 - alpha', () => shaftCheck()),
});
