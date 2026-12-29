/**
 * The proofs of the dives w02d1, w02d2 and w02d3 (pure). A finite run is a test, not a proof: each says over how many settings it was run. Every check
 * takes the premise as an argument, so the tests can remove it and see the check fail.
 */
import { P } from '../../../dive-kit.js';
import { walk, turns, crossings } from '../../../../core/gw/meeting.js';
import { poured, needs, duel, leak } from '../../../../core/gw/wells.js';
import { crowd } from '../../../../core/gw/envelope.js';
import { NET, random } from '../../../../core/gw/brake.js';
import { every } from './w01-dkit.js';

const grid = (...lists) => lists.reduce((out, list) => out.flatMap((a) => list.map((b) => [...a, b])), [[]]); const near = (a, b, e) => Math.abs(a - b) <= e;
const draws = (seed, n, f) => { const r = random(seed); const u = (a, b) => a + (b - a) * r(); return Array.from({ length: n }, (_, k) => f(u, k)); };
const flicker = (a, w) => (t) => a * (1 + Math.cos(w * t));

/** In the dark one share only rises, the other only falls, and the gap keeps its sign and shrinks; without a signal both stand. */
export const darkCheck = (extra = 0) => every(grid([0.1, 0.45, 0.9], [0.2, 0.6, 0.8], [0, 0.1, 1]), ([X0, y0, s0]) => { const r = walk({ X0, y0, s0, extra, T: 20, h: 0.02 }); const up = Math.sign(y0 - X0); for (let m = 1; m < r.X.length; m += 1) { const [dx, dy] = [r.X[m] - r.X[m - 1], r.y[m] - r.y[m - 1]]; if (s0 === 0 ? Math.abs(dx) + Math.abs(dy) > 1e-12 : dx * up < -1e-12 || dy * up > 1e-12) return `a step the wrong way at ${m}`; if ((r.y[m] - r.X[m]) * up < -1e-9) return 'they passed each other'; } return true; });
/** With fixed proportions the memory share turns at most once, and never from a start with X between; still = false lets the post move. */
export const turnCheck = (still = true) => every(draws(5, 36, (u) => ({ X0: u(0.05, 0.95), y0: u(0.05, 0.95), theta: u(0.1, 0.9), cue: [u(0.2, 1), u(0.5, 3)], light: [u(0.2, 1), u(0.5, 3)], z0: u(0.2, 2) })), (o) => {
  const run = (theta) => walk({ ...o, theta, cue: flicker(...o.cue), light: flicker(...o.light), T: 40, h: 0.02 }); const r = still ? run(o.theta) : swung(o); const n = turns(r); if (n > 1) return `${n} turns`; if (!still) return true;
  const like = (o.y0 - o.X0) * (o.X0 - o.theta) >= 0; return crossings(r, o.theta) <= (like ? 0 : 1) || 'too many crossings'; });
/** The same machine under a picture whose proportions swing: two lights of different rhythm on ours and on the rest. */
function swung(o) { const h = 0.02; let [s, a, b, p, q] = [1, o.X0, 1 - o.X0, o.y0 * o.z0, (1 - o.y0) * o.z0]; const X = []; const y = []; for (let m = 0; m <= 3000; m += 1) { const t = m * h; X.push(a / (a + b)); y.push(p / (p + q)); const th = 0.5 + 0.45 * Math.sin(0.5 * t); const v = p / (p + q); [s, a, b, p, q] = [s + h * (0.8 - s), a + h * (-a + s * v + th), b + h * (-b + s * (1 - v) + 1 - th), p + h * (-0.3 * p + s * a), q + h * (-0.3 * q + s * b)]; } return { X, y }; }
/** With light and cue kept up both shares come to the post from every start; light that stops leaves them beside it. */
export const limitCheck = (U = Infinity) => every(grid([0.1, 0.5, 0.9], [0.15, 0.6, 0.85], [0.2, 0.7], [0.4, 1]), ([X0, y0, theta, w]) => { const on = (t) => (t < U ? 0.5 * (1 + Math.cos(w * t)) : 0); const e = walk({ X0, y0, theta, cue: on, light: on, T: 160, h: 0.04 }).at(160); return (near(e.X, theta, 0.005) && near(e.y, theta, 0.005)) || `they end at ${e.X}, ${e.y}`; });
export const D1 = Object.freeze({
  'w02d1.dark': P('in 27 settings without light one share only rises, the other only falls, and they never pass; without a signal both stand', () => darkCheck()),
  'w02d1.turn': P('in 36 random settings with flickering cue and light the memory share turns at most once, never from a start in between', () => turnCheck()),
  'w02d1.limit': P('in 36 settings with cue and light kept up both shares end within 0.005 of the taught one', () => limitCheck()),
});

const LEVELS = grid([0.5, 1.4, 5], [0.3, 0.8, 3], [0.2, 1.2, 4, 12]);
/** Under the ratio what a place gives needs the levels of all; with a sill it needs its own alone. */
export const placeCheck = (o = { law: 'sill', sill: 0.1 }) => every(LEVELS, (z) => { for (const i of [0, 1, 2]) if (needs({ law: 'ratio' }, z, i).length !== 3) return 'the ratio did not need all three'; for (const i of [0, 1, 2]) { const n = needs(o, z, i); if (n.length !== 1 || n[0] !== i) return `place ${i} needs ${n}`; } return true; });
/** The ratio gives no more than the signal in all; dropped, a level over one makes the answer louder than the signal, and a place never asked for feeds itself. */
export const dropCheck = (law = 'ratio') => every(LEVELS.filter((z) => z[2] > 1), (z) => { const out = poured(z, 0.1, { law }); if (out.reduce((p, q) => p + q, 0) > 0.1 + 1e-12) return 'more comes out than was sent'; const l = leak({ z0: z[1], T: 20, h: 0.05 }); return poured(z, 0.1, { law: 'free' })[2] > 0.1 && l.at(20) > z[1] ? true : 'no fault without the ratio'; });
/** A lone cell keeps the other silent; equal weak signals silence both when the braking comes in time and is strong; every circuit has a signal too large. */
export const duelCheck = (brake = 1) => every(draws(9, 24, (u) => ({ gain: u(7, 12), G24: u(0.03, 0.08), G43: u(0.03, 0.08), h43: u(15, 40), t24: u(0.03, 0.07), t43: u(0.03, 0.07), I: u(0.8, 1.6) })), (o) => { const q = { ...NET, ...o, h43: o.h43 * brake, T: 6 }; const s = (a, b) => duel({ ...q, I: [a, b] }).speaks; if (String(s(o.I, 0)) !== 'true,false') return 'a lone cell'; if (String(s(o.I, o.I)) !== 'false,false') return 'equal signals were heard'; return String(s(200, 200)) === 'true,true' || 'even the largest signal was silenced'; });
export const D2 = Object.freeze({
  'w02d2.place': P('at 36 sets of levels a share needs all three levels, and a spill over a sill needs its own alone', () => placeCheck()),
  'w02d2.drop': P('at 27 sets of levels the shares add up to the signal, and without them the deep place shouts and the unasked one grows', () => dropCheck()),
  'w02d2.duel': P('in 24 random pairs a lone signal silences the rival, equal weak ones silence each other, and one large enough breaks through', () => duelCheck()),
});

/** Random machines of the general law: 3 receivers, 2 to 6 senders, speeds that depend on time and on the state, none on the receiver. */
const MACHINES = draws(31, 24, (u, k) => { const K = 2 + (k % 5); const some = (a, b) => Array.from({ length: K }, () => u(a, b)); const w = u(0.4, 2); return { theta: [0.5, 0.3, 0.2], x0: [u(0.1, 1), u(0.1, 1), u(0.1, 1)], z0: Array.from({ length: K }, () => [u(0.1, 1), u(0.1, 1), u(0.1, 1)]), A: (t) => -1 - 0.4 * Math.sin(w * t), C: flicker(u(0.6, 1.2), w), B: some(0.05, 0.12).map((b, j) => (t, s) => b * (1 + s[j % 3] / (1 + s[j % 3]))), E: some(0.3, 0.8), D: some(-1.2, -0.6) }; });
/** The highest of all shares only sinks or rests, the lowest only rises or rests, for each receiver. */
export const highCheck = (skew = null) => every(MACHINES, (o) => { const r = crowd({ ...o, skew, T: 12, h: 0.02 }); for (const i of [0, 1, 2]) for (let m = 1; m <= r.N; m += 1) { if (r.high(m, i) > r.high(m - 1, i) + 1e-7) return `the highest rose at ${m}`; if (r.low(m, i) < r.low(m - 1, i) - 1e-7) return `the lowest sank at ${m}`; } return true; });
/** With steady learning and light every share comes to the picture. change: what is taken away. */
export const allCheck = (change = (o) => o) => every(MACHINES, (m) => { const o = change(m); const r = crowd({ ...o, T: 160, h: 0.05 }); const e = r.at(160); return (near(e.X, 0.5, 2e-3) && e.y.every((v) => near(v, 0.5, 2e-3))) || `it ends at ${e.X}, ${e.y}`; });
export const D3 = Object.freeze({
  'w02d3.high': P('in 24 random laws with 2 to 6 senders the highest share never rises and the lowest never sinks', () => highCheck()),
  'w02d3.all': P('in 24 random laws with light and learning kept up every share comes within 0.002 of the picture', () => allCheck()),
});
