/**
 * The proofs of the dive w04d1 (pure). A finite run is a test, not a proof: each says over how many settings it was run. Every check takes the premise as an
 * argument, so the tests can remove it and see the check fail.
 */
import { P } from '../../../dive-kit.js';
import { safeMark, exactEdge, grow, power, places } from '../../../../core/gw/mutual.js';
import { star, sharesOf, gapOf } from '../../../../core/gw/shares.js';
import { random } from '../../../../core/gw/brake.js';
import { every } from './w01-dkit.js';

const draws = (seed, n, f) => { const r = random(seed); const u = (a, b) => a + (b - a) * r(); return Array.from({ length: n }, (_, k) => f(u, k)); };
const machine = (u) => ({ a: u(0.5, 2), b: u(0.5, 2), u: u(0.1, 0.8), v: u(0.3, 1.5) }); const parts = (u) => { const w = [u(0.1, 1), u(0.1, 1), u(0.1, 1)]; return sharesOf(w); };
/** Under the printed bound the product never outweighs the two squares, whatever x and z. */
export const boundCheck = (times = 1) => every(draws(41, 200, (u) => { const q = machine(u); const z = u(0.05, 3); return { q, z, x: z * Math.sqrt(q.u / q.a) * u(0.8, 1.25), S: times * safeMark('free', q) * u(0.95, 0.9999) }; }), ({ q, x, z, S }) => { const p = power(x, z, S, q); return p.gain < p.loss || `gain ${p.gain} against loss ${p.loss}`; });
/** 5 % under the exact edge a pair dies out, 5 % above it grows; and the printed bound is never above the edge. */
export const edgeCheck = (shift = 1) => every(draws(42, 12, (u) => machine(u)).flatMap((q) => ['free', 'gated'].map((law) => ({ q, law }))), ({ q, law }) => { const e = shift * exactEdge(law, q); const end = (k) => grow({ law, S: k * e, q, T: 80, h: 0.04 }).at(80).z; const lo = end(0.95); const hi = end(1.05); return (lo < 1 && hi > 1 && safeMark(law, q) <= exactEdge(law, q) + 1e-12) || `${law}: ${lo}, ${hi}`; });
/** In silence every part of the trace stands still if all fade at one rate. */
export const partsCheck = (same = true) => every(draws(43, 24, (u) => ({ z0: [u(0.1, 2), u(0.1, 2), u(0.1, 2)], rate: u(0.1, 0.8), t: u(1, 6), other: u(1.5, 3) })), ({ z0, rate, t, other }) => { const z = z0.map((v, i) => v * Math.exp(-rate * (same || i ? 1 : other) * t)); const run = same ? star({ u: rate, v: 1, theta: [0.5, 0.3, 0.2], x0: [1, 2, 3], z0, T: t, h: 0.01 }).z : z; const g = gapOf(sharesOf(run), sharesOf(z0)); return g < 1e-9 || `a part moved by ${g}`; });
/** After one short signal the parts of the trace are still off the pattern without forgetting; with forgetting and signals that go on they reach it. */
export const zeroCheck = (goesOn = false) => every(draws(44, 24, (u) => ({ theta: parts(u), S: u(0.5, 1.5) })).filter((o) => gapOf(o.theta, [1 / 3, 1 / 3, 1 / 3]) > 0.1), ({ theta, S }) => { const run = (T) => gapOf(sharesOf(star({ law: 'ratio', u: goesOn ? 0.3 : 0, v: 1, theta, light: () => 1, signal: (t) => (goesOn || t < 1 ? S : 0), x0: [0.1, 0.1, 0.1], z0: [1, 1, 1], T, h: 0.05 }).z), theta); const g = run(60); return (g > 0.03 && Math.abs(g - run(30)) < 1e-9) || `the parts are ${g} away, and moving`; });
/** The bounded law never sends out more than there are, whatever the signal and the light. */
export const roomCheck = (bounded = true) => every(draws(45, 24, (u) => ({ S: u(0.5, 5), I: u(0, 200), room: u(0.5, 2) })), ({ S, I, room }) => { if (!bounded) { const x = grow({ S, z0: 1, T: 20 }).at(20).x; return x <= room || `${x} over ${room}`; } const r = places({ S, room, light: () => I, T: 10, h: 0.002 }); return r.most <= room + 1e-9 || `${r.most} over ${room}`; });
export const D1 = Object.freeze({
  'w04d1.edge': P('12 random machines under each law die out 5 % under the exact edge and grow 5 % above it', () => edgeCheck()),
  'w04d1.bound': P('at 200 random states just under the printed bound the two squares outweigh the product', () => boundCheck()),
  'w04d1.parts': P('in 24 random silences the parts stand still, since all fade at one rate', () => partsCheck()),
  'w04d1.zero': P('without forgetting, one short signal leaves the parts off the pattern for good, for every random pattern far enough from the start', () => zeroCheck()),
  'w04d1.room': P('in 24 random runs with inputs up to 200 the bounded law never passes its number of places', () => roomCheck()),
});
