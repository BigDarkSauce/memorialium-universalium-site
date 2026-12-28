/**
 * Film w03 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with the law of
 * js/core/gw/group.js; every case could fail, and each check takes the premise whose removal breaks it (tests/cinema-w03.test.mjs).
 */
import * as G from '../../../../core/gw/group.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { group, bowl, scale, jug, tiltFor, levelOf, BED, M } from './w03-kit.js';
import { LESSON, FREEZE, drift } from './w03-values.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i);
const near = (a, b, t) => Math.abs(a - b) <= t;
/** Starts and rates spread by a fixed low-discrepancy walk. */
const walk = (i, g, lo, hi) => lo + (hi - lo) * (((i + 1) * g) % 1);
const START = (i) => ({ x0: [0.618034, 0.754878, 0.56984].map((g) => walk(i, g, 0.1, 1)), Z0: G.pairs(...[0.819173, 0.671044, 0.549700].map((g) => walk(i, g, 0.1, 1))) });
const wide = (pieces, id) => { const o = pieces.find((p) => p.id === id).outline; return o[5][0] - o[2][0]; };
const drawn = (Y, X = [1 / 3, 1 / 3, 1 / 3]) => { const p = group('q', { X, Y }); return range(3).map((i) => range(3).map((j) => (i === j ? 0 : wide(p, `q-c${i}${j}-bank`) / M.whole))); };

/** At 24 moments of the run the heights drawn stand in the order and at the level of the law's own amounts. b2: another gain in the law. */
export const bowlCheck = (b2 = 1) => run(range(24).map((k) => { const t = k / 2; const { x } = G.field({ ...LESSON, a: 1, b: b2, u: 0.5, T: t }); const { X } = drift(t);
  const y = X.map((v, i) => bowl('q', [0, 0], v, i).find((p) => p.id === 'q-water').pos[1]); return [y.every((v, i) => near(v, BED + 0.008 + levelOf(x[i]), 2e-3)), `time ${t}: ${y}`]; }));

/** From 24 starts with sigma above nought the six channels drawn at the end have one width. Leak added until sigma is below nought breaks it. */
export const canalCheck = (leak = 0) => run(range(24).map((k) => { const b = walk(k, 0.38, 0.6, 1.4); const u = walk(k, 0.27, 0.4, 1.2); const a = b + leak; const { Y } = G.endOf({ ...START(k), a, b, u });
  const w = drawn(Y); return [range(3).every((i) => range(3).every((j) => i === j || near(w[i][j], 0.5, 0.011))), `start ${k}: ${w}`]; }));

/** At 24 settings the balance sinks to the side the law's own run takes: right when the shares grow alike, left when they stay apart. times: how often the leak counts. */
export const balanceCheck = (times = 2) => run(range(24).map((k) => { const a = walk(k, 0.618034, 0.5, 2.5); const b = walk(k, 0.754878, 0.5, 1.5); const u = walk(k, 0.56984, 0.1, 1); const s = G.sigma({ a, b, u });
  const { Y } = G.endOf({ ...START(k), a, b, u }); const alike = Math.max(...Y.map((r, j) => Math.abs(r[(j + 1) % 3] - 0.5))) < 1e-3; const tilt = tiltFor(u + 2 * b - times * a);
  const p = scale('q', [0, 0], { a, b, u }); const beam = p.find((q) => q.id === 'q-beam').rot[2]; return [(tilt < 0) === alike && Math.sign(beam) === (alike ? -1 : 1), `leak ${a}, gain ${b}, wind ${u}, sigma ${s}: tilt ${tilt}`]; }));

/** From 24 starts the channels of a dried group differ from the dug ones by no more than the printed bound. part: only a fraction of the bound. */
export const mudCheck = (part = 1) => run(range(24).map((k) => { const o = { ...START(k), ...FREEZE, a: 2 + walk(k, 0.38, 0, 3) }; const s = G.sigma(o); const w = drawn(G.endOf(o).Y); const w0 = drawn(G.rows(o.Z0)); const B = G.printedBound({ ...o, s });
  return [w.every((r, j) => r.every((v, i) => Math.abs(v - w0[j][i]) <= part * B[j] + 0.01)), `start ${k}: bound ${B}`]; }));

/** 24 pictures poured over a group with loops: the streams drawn have the picture's order, and every bowl ends sending the picture. loops false: no channel back. */
export const pitcherCheck = (loops = true) => run(range(24).map((k) => { const th = G.partsOf([0.618034, 0.754878, 0.56984].map((g) => walk(k, g, 0.15, 1))); const Z0 = [[0.3, 0.3, 0.3], [0.3, 0.3, 0.3], [0.3, 0.3, 0.3]];
  const r = G.field({ x0: [1, 1, 1], Z0, a: 2, b: 1, u: 0.5, input: th, loops, T: 60, h: 0.04 }); const Y = G.rows(r.Z, loops); const s = th.map((v, i) => (jug('q', [0, 0], [1, 0], v, i, 1, 1).find((p) => p.id === 'q-stream').thick - 0.012) / 0.13);
  return [s.every((v, i) => near(v, th[i], 1e-9)) && Y.every((row) => row.every((v, i) => near(v, s[i], 1e-3))), `picture ${th}: ${Y}`]; }));

export const PROOFS = Object.freeze({
  'w03.bowl': Pr('At 24 moments of the run the water drawn in the three bowls stands at the amounts of the law.', () => bowlCheck()),
  'w03.canal': Pr('From 24 starts with sigma above nought the six channels drawn at the end have one width.', () => canalCheck()),
  'w03.balance': Pr('At 24 settings the balance sinks to the side that the law\'s own run takes.', () => balanceCheck()),
  'w03.mud': Pr('From 24 starts the channels of a dried group have moved by no more than the printed bound.', () => mudCheck()),
  'w03.pitcher': Pr('After 24 steady pictures every bowl sends out the picture whose streams are drawn.', () => pitcherCheck()),
});
