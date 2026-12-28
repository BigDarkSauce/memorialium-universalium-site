/**
 * Film w06 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with the law of
 * js/core/gw/list.js; every case could fail, and each check takes the premise whose removal breaks it (tests/cinema-w06.test.mjs).
 */
import * as K from '../../../../core/gw/list.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { bridge, floatsOf, waterY, lake, scale } from './w06-kit.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** How low each deck drawn hangs. */
export const sagOf = (pieces, id, n) => range(n).map((i) => -Math.min(...pieces.find((p) => p.id === `${id}-deck${i + 1}`).outline.map((q) => q[1])));
const lowest = (d) => { const m = Math.max(...d); return d.flatMap((v, i) => (v > m - 1e-4 ? [i + 1] : [])); };

/** 49 settings (4 to 10 words, 7 levels): the deck drawn lowest is the link the 1971 formula names, within one place. past: false leaves the words gone by out of the shares. */
export const bridgeCheck = (past = true) => run([4, 5, 6, 7, 8, 9, 10].flatMap((L) => [0.01, 0.03, 0.05, 0.08, 0.11, 0.14, 0.18].map((G) => {
  const o = { ...K.S70, L, G }; const f = K.overlaps(o); const y = past ? K.links(o) : range(L - 1).map((i) => (1 / (L - 1) + f[1]) / (1 + range(L).reduce((s, k) => (k <= i ? s : s + f[k - i]), 0)));
  const at = lowest(sagOf(bridge('q', y), 'q', L - 1)); const M = K.closedPlace(o); return [at.every((a) => Math.abs(a - Math.min(M, L - 1)) <= 1), `${L} words, water ${G}: drawn at ${at}, formula ${M}`]; })));

/** At 24 levels and for every span of ten words, a float is afloat exactly when its overlap in the law is nought. fade: another decay for the heights. */
export const floatCheck = (fade = 1) => run(range(24).map((k) => { const G = 0.011 + 0.0137 * k; const f = K.overlaps({ ...K.S70, L: 10, G }); const w = waterY(G); const law = { ...K.S70, a: K.S70.a * fade };
  const bad = range(9).flatMap((i) => { const s = floatsOf(10, i + 1, G, { law }); return [...s.past, ...s.future]; }).find((q) => (q.at[1] <= w + 1e-9) !== (f[q.d] < 1e-15)); return [!bad, `water ${G}: the float ${bad?.d} places away`]; }));

/** The lake drawn rises over 24 levels, and the lowest deck drawn never moves back. mirror: past and future change places. */
export const lakeCheck = (mirror = false) => { let prev = 0; let high = -Infinity; const seen = new Set(); return run(range(24).map((k) => { const G = 0.0125 * k; const y0 = K.links({ ...K.S70, L: 10, G }); const y = mirror ? [...y0].reverse() : y0;
  const at = lowest(sagOf(bridge('q', y), 'q', 9)).at(-1); const w = lake('q', G).pos[1]; seen.add(at); const ok = at >= prev && w > high && (k < 23 || seen.size >= 4); prev = at; high = w; return [ok, `water ${G}: span ${at} after ${prev}`]; })); };

/** At 24 levels the pan of the stronger of the two spans hangs lower. from: which span is laid in the last pan, counted from the end. */
export const balanceCheck = (from = 1) => run(range(24).map((k) => { const G = 0.004 + 0.0125 * k; const y = K.links({ ...K.S70, L: 10, G }); const p = scale('q', y[0] / y.at(-from)); const h = (s) => p.find((q) => q.id === `q-coil${s}`).pos[1];
  return [Math.sign(h('R') - h('L')) === Math.sign(y[0] - y.at(-1)), `water ${G}: first ${y[0]}, last ${y.at(-1)}`]; }));

export const PROOFS = Object.freeze({
  'w06.bridge': Pr('In 49 settings the span drawn lowest is the one the printed formula of 1971 names, within one place.', () => bridgeCheck()),
  'w06.float': Pr('At 24 water levels a float is afloat exactly when its rival has no overlap left.', () => floatCheck()),
  'w06.lake': Pr('Over 24 rising levels the lowest span drawn never moves back, and it moves at least three times.', () => lakeCheck()),
  'w06.balance': Pr('At 24 water levels the pan of the stronger of the two spans hangs lower.', () => balanceCheck()),
});
