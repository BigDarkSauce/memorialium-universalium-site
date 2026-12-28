/**
 * Film w11 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with js/core/gw/bubbles.js and
 * competition.js; every case could fail, and each check takes the premise whose removal breaks it (tests/cinema-w11.test.mjs).
 */
import * as U from '../../../../core/gw/bubbles.js';
import { speeds, contest } from '../../../../core/gw/competition.js';
import { sequence } from '../../../../core/gw/quench.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { LEDGE, drawnHeight } from './w11-kit.js';
import { SETS, THREE, FLOW, TRADE_UNIT, HILL, skinTime } from './w11-sets.js';
import { SLOW, T6 } from './w11-play.js';
import * as V from './w11-values.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i); const near = (a, b, e) => Math.abs(a - b) <= e;
const find = (pieces, id) => pieces.find((p) => p.id === id);
/** The volume a drawn skin encloses: a turned outline, summed in slices. */
export const volumeOf = (p) => p.profile.slice(1).reduce((s, [r, h], i) => { const [q, g] = p.profile[i]; return s + (Math.PI * (h - g) * (q * q + q * r + r * r)) / 3; }, 0);
/** The curvature of a drawn skin, from its rim and its height. */
export const curveOf = (p) => { const [a] = p.profile[0]; const h = p.profile.at(-1)[1]; return (2 * h) / (a * a + h * h); };
const skin = (pieces, id) => find(pieces, `${id}-film`) ?? find(pieces, `${id}-rubber`);

/** 36 cases: at six moments the volumes of six drawn bubbles are the sizes of the law. laws: other signals to compare with. */
export const sizeCheck = (laws = V.LAW) => run(V.SKINS.flatMap((k, i) => range(6).flatMap((m) => { const l = SLOW.skins[i + 1] - 0.6 + 0.3 * m; const x = contest(V.START, skinTime(i, l), { h: 0.02, ...laws[k] }); const pieces = SETS.skins.layout(l);
  return x.map((v, j) => { const p = skin(pieces, `sk-${k}-b${j}`); const got = p ? volumeOf(p) / THREE.unit : 0; return [near(got, v, 0.012), `${k}, cell ${j}, ${l}: drawn ${got.toFixed(3)}, law ${v.toFixed(3)}`]; }); })));
/** The bubble drawn with the tighter curve loses air at 16 moments, and at rest the curves agree; in 24 random fields the cell with the lower signal per unit loses share. harder: who is claimed to lose, 1 the one that presses harder, -1 the other. */
export const filmCheck = (harder = 1) => {
  const at = (l) => { const p = SETS.open.layout(l); return [0, 1].map((i) => skin(p, `op-b${i}`)); }; const [a, b] = FLOW;
  const drawn = range(16).map((i) => { const l = a + ((b - a) * i) / 20; const now = at(l); const next = at(l + (b - a) / 20); const c = now.map(curveOf); const loser = (c[0] - c[1]) * harder > 0 ? 0 : 1; return [volumeOf(next[loser]) < volumeOf(now[loser]), `at ${l.toFixed(2)} the claimed loser gains air`]; });
  const rest = at(b + 1).map(curveOf); const r = sequence(21);
  const fields = range(24).map(() => { const x = [0.05 + 0.4 * r(), 0.05 + 0.4 * r()]; const k = V.SKINS[r() < 0.5 ? 0 : 2]; const law = { ...V.LAW[k], A: 0.05 + 0.2 * r() }; const v = speeds(x, law); const S = x[0] + x[1]; const share = v[0] / S - (x[0] * (v[0] + v[1])) / (S * S); const g = U.ledger(x, law).gain; const press = [-g[0], -g[1]]; const loser = (press[0] - press[1]) * harder > 0 ? 0 : 1; return [(loser === 0 ? share : -share) < 0, `${k} ${x}: the claimed loser gains share`]; });
  return run([...drawn, [near(rest[0], rest[1], 0.02), `at rest the curves are ${rest}`], ...fields]);
};
/** The drawn columns and rod are gain and loss at the start, and for 30 random fields gain less loss is the law's own speed per unit. lossOf: another account of the loss. */
export const ledgerCheck = (lossOf = (x, law) => U.ledger(x, law).loss) => {
  const p = SETS.trade.layout(T6[4]); const loss = lossOf(V.START, V.LAW.rising); const r = sequence(8);
  const drawn = [...V.START.map((s, i) => [near(drawnHeight(find(p, `tr-gain${i}-column`)) / TRADE_UNIT, (s * s) / s, 1e-6), `column ${i}`]), [near((find(p, 'tr-loss-rod').a[1] - LEDGE) / TRADE_UNIT, loss, 1e-6), 'the rod']];
  return run([...drawn, ...range(30).flatMap(() => { const x = range(3).map(() => 0.03 + 0.3 * r()); const law = { A: 0.05 + 0.3 * r(), B: 1, f: U.SIGNALS[V.SKINS[Math.floor(3 * r())]] }; const v = speeds(x, law); return x.map((q, i) => [near(v[i] / q, law.f(q) / q - lossOf(x, law), 1e-9), `cell ${i} of ${x}`]); })]);
};
/** The drawn rod meets the drawn hill over the two sizes named; and for 24 random leaks a start under the lower one fades, one above it grows to the upper. rests: another claim. */
export const restsCheck = (rests = U.aloneRests) => {
  const p = SETS.whole.layout(T6[3] + 1); const y = find(p, 'wh-loss-rod').a[1]; const path = find(p, 'wh-hill').paths[0]; const cut = []; path.slice(1).forEach((b, i) => { const a = path[i]; if ((a[1] - y) * (b[1] - y) < 0) cut.push((a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]) - HILL.x) / HILL.w); }); const r = sequence(13);
  return run([[cut.length === 2, `${cut.length} crossings`], ...rests(V.A).map((v, i) => [near(cut[i], v, 0.004), `crossing ${cut[i]} against ${v}`]), ...range(24).flatMap(() => { const A = 0.08 + 0.13 * r(); const [lo, hi] = rests(A); return [[contest([lo * 0.95], 500, { A, h: 0.1 })[0] < 1e-3, `leak ${A}: under ${lo} it does not fade`], [near(contest([lo * 1.05], 500, { A, h: 0.1 })[0], hi, 1e-3), `leak ${A}: from above ${lo} it does not come to ${hi}`]]; })]);
};

export const PROOFS = Object.freeze({
  'w11.size': Pr('the volumes drawn are the sizes of the law, for three signals', () => sizeCheck()),
  'w11.film': Pr('the tighter film loses its air, and the lower signal per unit loses share', () => filmCheck()),
  'w11.ledger': Pr('gain less loss, per unit, is the speed of the law, and the loss is the same for all', () => ledgerCheck()),
  'w11.rests': Pr('a cell alone fades below one crossing and comes to rest at the other', () => restsCheck()),
});
