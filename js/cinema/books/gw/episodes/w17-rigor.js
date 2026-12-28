/**
 * Film w17 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with the law of js/core/gw/net.js;
 * every case could fail, and each check takes the premise whose removal breaks it (tests/cinema-w17.test.mjs).
 */
import * as N from '../../../../core/gw/net.js';
import * as R from '../../../../core/gw/rivals.js';
import { sequence } from '../../../../core/gw/quench.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { corkLevel, levelOf } from './w17-kit.js';
import { SETS, momentOf, NUMBERS } from './w17-sets.js';
import * as V from './w17-values.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const find = (pieces, id) => pieces.find((p) => p.id === id);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const near = (a, b, e) => Math.abs(a - b) <= e;
/** 32 cases: at eight moments each stone drawn hangs at the height of its activity in a run by finer steps. table: another net to compare with. */
export const heightCheck = (table = V.NET.C) => { const own = N.run(N.plain(table), V.START, 30, { h: 0.01, keep: 10 });
  return run([0, 0.6, 1.4, 3, 8, 15, 20, 26].flatMap((t) => { const p = SETS.release.layout(momentOf('release', t)); return own.at(t).map((v, i) => [near(find(p, `re-net-stone${i + 1}`).pos[1], levelOf(v), 0.004), `stone ${i + 1} at ${t}`]); })); };
/** 48 cases: the cork drawn stands at the number, counted anew with every cord once, and stands lower at each later moment. share: how much of a cord is counted. */
export const corkCheck = (share = 1) => { const y = (t) => find(SETS.number.layout(momentOf('number', t)), 'nu-gauge-cork').pos[1]; const E = V.NET.C;
  const count = (x) => share * range(4).reduce((s, i) => s + range(i).reduce((v, k) => v + E[i][k] * x[i] * x[k], 0), 0) + x.reduce((s, v) => s + (v * v) / 2 - v, 0);
  return run(range(24).flatMap((j) => { const t = j * 0.5; return [[near(y(t) + 0.05, corkLevel(count(V.RUN.at(t)), NUMBERS.span), 0.004), `the cork at ${t}`], [y(t + 0.5) < y(t), `the cork from ${t}`]]; })); };
/** A state away from rest, and the rate of the number along the law by a central difference, with step h. */
const slopeBy = (net, x, h) => (N.value(net, N.step(net, x, h)) - N.value(net, N.step(net, x, -h))) / (2 * h);
/** 48 nets of four by lot, at a random state: the rate of the number, measured, is minus the sum of the squares; half the step brings it nearer still. equal: false takes away the equality. */
export const squaresCheck = (equal = true) => { const r = sequence(17); const nets = N.lot(24, 5); return run([...nets.even, ...N.lot(24, 9).even].flatMap(({ net }) => {
  const C = equal ? net.C : net.C.map((row, i) => row.map((v, k) => (i < k ? 2 * v : i > k ? 0.05 * v : v))); const u = N.dividing(C, [0.2, 0.2, 0.2, 0.2], [0.1, 0.15, 0.2, 0.25]); const x = range(4).map(() => 0.3 + 0.9 * r());
  const want = -N.squares(u, x).reduce((a, b) => a + b, 0); const e = [2e-3, 1e-3].map((h) => Math.abs(slopeBy(u, x, h) - want)); return [[e[1] <= 1e-3 * (1 + Math.abs(want)) && (e[0] < 1e-7 || e[1] < 0.3 * e[0]) && want < 0, `rate ${slopeBy(u, x, 1e-3)} against ${want}`]]; })); };
/** 20 rings, one strength under 1 and one over it, sum over 2: the number rises again, and the lead changes at least four times; and the drawn cork climbs above its own lowest mark. equal: both strengths alike. */
export const ringCheck = (equal = false) => { const r = sequence(4); const drawn = [6, 9, 12, 14].map((l) => SETS.ring.layout(l)).some((p) => find(p, 'ri-gauge-cork').pos[1] + 0.05 > find(p, 'ri-gauge-least').pos[1] + 0.05);
  return run([[drawn, 'the cork never climbs'], ...range(20).map(() => { const al = 0.2 + 0.6 * r(); const be = 2.2 - al + r(); const law = equal ? { al: be, be } : { al, be }; const net = N.ringNet(law); const q = R.run([0.5, 0.3, 0.2], 200, { N: R.ring(law), h: 0.05 }); const v = range(400).map((i) => N.value(net, q.at(i * 0.1))); return [v.some((w, i) => i && w > v[i - 1] + 1e-6) && q.turns.length >= 4, `strengths ${law.al.toFixed(2)}, ${law.be.toFixed(2)}: ${q.turns.length} turns`]; })]); };

export const PROOFS = Object.freeze({
  'w17.height': Pr('the stones hang at the activities of the law, at eight moments', () => heightCheck()),
  'w17.cork': Pr('the cork stands at the number, every cord counted once, and only falls', () => corkCheck()),
  'w17.squares': Pr('with equal strengths the number falls by the sum of squares, in 48 nets', () => squaresCheck()),
  'w17.ring': Pr('in a one-way ring the number rises again and the lead never settles', () => ringCheck()),
});
