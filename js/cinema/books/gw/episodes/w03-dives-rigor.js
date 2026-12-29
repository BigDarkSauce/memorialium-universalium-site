/**
 * The proofs of the dives w03d1 to w03d4 (pure). A finite run is a test, not a proof: each says over how many settings it was run. Every check takes the
 * premise as an argument, so the tests can remove it and see the check fail.
 */
import { P } from '../../../dive-kit.js';
import { herd, passages, speeds, PARTNERS, lane } from '../../../../core/gw/fold.js';
import { pairs, rows, partsOf } from '../../../../core/gw/group.js';
import { sigmaLag } from '../../../../core/gw/group.js';
import { tank, newPart, straightLimit, swing, allowed } from '../../../../core/gw/pipes.js';
import { ring, rightShare, silence, mirrorRun } from '../../../../core/gw/furrows.js';
import { rests, traceAt, burn, conditions, ONE } from '../../../../core/gw/hearth.js';
import { random } from '../../../../core/gw/brake.js';
import { every } from './w01-dkit.js';

const draws = (seed, n, f) => { const r = random(seed); const u = (a, b) => a + (b - a) * r(); return Array.from({ length: n }, (_, k) => f(u, k)); }; const range24 = Array.from({ length: 24 }, (_, i) => i); const near = (a, b, e) => Math.abs(a - b) <= e;

/** A state of three cells that lies exactly on one of the two lines for sender j: 'level' (across = 0) or 'step' (up = across); traces equal both ways unless skew. */
function onLine(u, line, skew) {
  const j = Math.floor(u(0, 2.999)); const [i, k] = PARTNERS[j]; const x = [u(0.1, 1), u(0.1, 1), u(0.1, 1)]; const Z = pairs(u(0.1, 1), u(0.1, 1), u(0.1, 1));
  if (line === 'level') x[k] = x[i]; else { const s = Z[j][i] + Z[j][k]; Z[j][i] = (s * x[i]) / (x[i] + x[k]); Z[j][k] = s - Z[j][i]; Z[i][j] = Z[j][i]; Z[k][j] = Z[j][k]; }
  if (skew) { Z[i][k] *= u(1, 9); Z[k][i] *= u(0.1, 1); } return { j, X: partsOf(x), Y: rows(Z), w: Z.map((r) => r.reduce((p, q) => p + q, 0) / x.reduce((p, q) => p + q, 0) ** 2) };
}
/** On the level line `across` moves to the side of `up`; on the line of step `up` rests and `across` sinks in size. */
export const gatesCheck = (skew = false) => every([...draws(3, 60, (u) => ({ line: 'level', ...onLine(u, 'level', skew) })), ...draws(4, 60, (u) => ({ line: 'step', ...onLine(u, 'step', skew) }))], ({ line, j, X, Y, w }) => {
  const [i, k] = PARTNERS[j]; const across = 0.5 - X[i] / (X[i] + X[k]); const up = 0.5 - Y[j][i]; const v = speeds(X, Y, w, 1, j); if (Math.abs(up) < 1e-6) return true;
  if (line === 'level') return (Math.abs(across) < 1e-12 && v.across * up > 0) || `the level line is crossed the wrong way (${v.across}, ${up})`; return (Math.abs(v.up) < 1e-9 && v.across * across < 0) || `the line of step is crossed the wrong way (${v.across}, ${across})`; });
/** Whole runs: no more than one gate, never out of a pen, no more than one turn of a link's difference. */
export const onceCheck = (equal = true) => every(draws(7, 40, (u) => { const Z0 = pairs(u(0.05, 1), u(0.05, 1), u(0.05, 1)); if (!equal) { Z0[0][1] = u(0.05, 1); Z0[1][2] = u(0.05, 1); Z0[2][0] = u(0.05, 1); } return { x0: [u(0.05, 1), u(0.05, 1), u(0.05, 1)], Z0, s: u(-1, 1.5) }; }), (o) => { for (const p of herd({ ...o, b: 1, T: 30 }).paths) { const d = passages(p); if (d.gates > 1 || d.back > 0 || d.turns > 1) return `${d.gates} gates, ${d.back} back, ${d.turns} turns`; } return true; });
/** With own links: once the share is between the outer weights it stays there and the band never widens; above nought it closes. */
export const bandCheck = (light = 0, u0 = 1) => every(draws(12, 24, (u) => ({ x0: [u(0.1, 1), u(0.1, 1), u(0.1, 1)], Z0: [0, 1, 2].map(() => [u(0.1, 1), u(0.1, 1), u(0.1, 1)]), a: u(0.8, 1.1), b: 1, u: u0 })), (o) => {
  const r = lane({ ...o, T: 40, h: 0.02, ...(light ? { input: [0, light, 0] } : {}) }).out; let inside = false; let was = null; for (const { share, links } of r) { const [lo, hi] = [Math.min(...links), Math.max(...links)]; if (inside && (share < lo - 1e-9 || share > hi + 1e-9 || lo < was[0] - 1e-9 || hi > was[1] + 1e-9)) return 'the band was left, or it widened'; inside ||= share >= lo && share <= hi; was = [lo, hi]; } return (inside && near(was[0], was[1], 1e-3)) || `the band stays ${was[1] - was[0]} wide`; });
export const D1 = Object.freeze({
  'w03d1.gates': P('at 120 random states on the two lines the law points into the pens', () => gatesCheck()),
  'w03d1.once': P('in 40 random runs with links equal both ways no pair passes two gates, leaves a pen or turns twice', () => onceCheck()),
  'w03d1.band': P('in 24 random graphs with own links the outer weights close round the share and never let it out', () => bandCheck()),
});

/** Leak above gain: the longer the delay, the higher the level at every later time (six delays, four times each); with nothing returned the delay does nothing. */
export const leakCheck = (gain = 1) => every(draws(21, 24, (u) => ({ a: u(1, 3), share: u(0.2, 0.9), lag: 0.5 * Math.ceil(u(0.01, 3)), t: u(2, 5) })), ({ a, share, lag, t }) => { const b = gain * share * a; const p = tank({ a, b, lag, T: 6 }).at(t); const q = tank({ a, b, lag: lag + 1, T: 6 }).at(t); return q > p + 1e-9 || `${p} against ${q}`; });
/** The old part of an even link goes below any mark if sigma is above nought and stays above one if it is below; and sigma grows with the delay. */
export const signCheck = (flip = 1) => every(draws(22, 60, (u) => ({ a: u(1.5, 2.5), b: u(0.4, 1.2), u: u(0.5, 1.5), lag: 0.5 * Math.ceil(u(0.01, 6)) })).filter((o) => Math.abs(sigmaLag(o)) > 0.12).slice(0, 24), (o) => { const s = flip * sigmaLag(o); const r = newPart({ ...o, T: 80, h: 0.02 }); const [p, q] = [1 - r.at(40), 1 - r.at(80)]; const longer = sigmaLag({ ...o, lag: o.lag + 1 }); if (flip > 0 && sigmaLag(o) > 0 && longer <= 0) return 'a longer delay turned the sign back'; return (s > 0 ? q < 0.02 : q > 0.02 && Math.abs(p - q) < 0.02) || `sigma ${s}, old part ${p}, ${q}`; });
/** The straight-line system: each row still adds up to one, yet the row of a sender whose share is above the average moves toward evenness. */
export const straightCheck = (even = false) => every(draws(23, 24, (u) => { const v = even ? [1, 1, 1] : [u(0.1, 1), u(0.1, 1), u(0.1, 1)]; return partsOf(v); }), (Q) => { const all = [0, 1, 2].map((j) => straightLimit(Q, j)); if (!all.every((r) => near(r.reduce((p, q) => p + q, 0), 1, 1e-12))) return 'a row does not add up'; const off = Math.max(...all.map((r) => Math.max(...r.map((v, k) => Math.abs(v - Q[k]))))); return off > 1e-3 || `no miss (${off})`; });
/** Inside the printed condition the group comes to a third each (24 random starts and machines); far beyond it the check fails. */
export const swingCheck = (lagOf = null) => every(draws(24, 60, (u) => ({ a: 2, b: u(0.8, 1.1), u: u(2.7, 3.2), x0: [u(0.3, 1), u(0.3, 1), u(0.3, 1)], Z0: pairs(u(0.3, 1), u(0.3, 1), u(0.3, 1)), lag: lagOf ?? 0.5 * Math.ceil(u(0.01, 3)) })).filter((o) => lagOf || allowed({ ...o, n: 3 })).slice(0, 24), (o) => { const X = swing({ ...o, T: 60, h: 0.05 }).at(60); const off = Math.max(...X.map((v) => Math.abs(v - 1 / 3))); return off < 0.01 || `${off} from a third`; });
export const D2 = Object.freeze({
  'w03d2.leak': P('in 24 random tanks one unit more of delay leaves more water at a random later time', () => leakCheck()),
  'w03d2.sign': P('in 24 random groups the old part of a link is lost when sigma is above nought and stays when it is below', () => signCheck()),
  'w03d2.straight': P('for 24 random patterns the straight-line limits miss the pattern, though each row adds up to one', () => straightCheck()),
  'w03d2.swing': P('in 24 random groups within the printed condition the shares come to a third each', () => swingCheck()),
});
/** Silence wears every line by one factor: sizes sink, shares stay. bend: a wear that is not in proportion. */
export const silenceCheck = (bend = 0) => every(draws(31, 24, (u) => ({ c: [u(0.1, 1), u(0.1, 1), u(0.1, 1), u(0.1, 1)], k: u(0.1, 0.8) })), ({ c, k }) => { const d = silence(c, k).map((v, i) => v * (1 - bend * c[i])); const [p, q] = [partsOf(c), partsOf(d)]; return (d.every((v, i) => v < c[i]) && p.every((v, i) => near(v, q[i], 1e-12))) || `shares ${p} became ${q}`; });
/** A pulse that goes round keeps the learned line's share above 0.9 at each of 24 times; every other way of the same length loses it. */
export const roundCheck = (start = (i) => i) => { const r = ring({ start }); return every(draws(32, 24, (u, k) => ({ t: 0.75 * (k + 1) })), ({ t }) => { const s = rightShare(r.at(t)); return s > 0.9 || `share ${s} after ${t} steps`; }); };
/** Opposites obey the same law when building and wearing are equally fast: 24 random starts, every step of the run. */
export const mirrorCheck = (loss = null) => every(draws(33, 24, (u) => ({ gain: u(0.4, 1.6), y0: [u(0.05, 0.95), u(0.05, 0.95), u(0.05, 0.95)] })), ({ gain, y0 }) => { const { gap } = mirrorRun({ gain, loss: loss ?? gain, y0 }); return gap < 1e-9 || `the two fields differ by ${gap}`; });
/** All points beat at every step; what reaches the far ones is held down (hold 0) or not (1). The learned line keeps its share only if they are held down. */
export const bankCheck = (hold = 0) => every(draws(34, 24, (u) => ({ gain: u(0.3, 0.7), wear: u(0.01, 0.03), first: u(0.7, 0.95), high: u(0.5, 0.8) })), ({ gain, wear, first, high }) => { let c = [first, 0.02, 0.02, 0.02, 0.02]; const s0 = rightShare(c); const h = 0.02; for (let m = 0; m < 900; m += 1) { const w = (m * h) % 1; const a = w < 0.8 ? high * Math.sin((Math.PI * w) / 0.8) : 0; c = c.map((v, k) => { const b = k ? hold * a : a; return v + h * (gain * (1 - v) * a * b - wear * v * (1 - a) * (1 - b)); }); } const s = rightShare(c); return s >= s0 - 1e-9 || `share ${s0} fell to ${s}`; });
export const D3 = Object.freeze({
  'w03d3.bank': P('in 24 random fields the learned share does not fall if the far points are held silent', () => bankCheck()),
  'w03d3.silence': P('24 random sets of four lines keep their shares when silence wears them', () => silenceCheck()),
  'w03d3.round': P('at 24 times within 18 steps a single pulse going round keeps the learned share above 0.9', () => roundCheck()),
  'w03d3.mirror': P('24 random starts: with equal rates the opposite field obeys the same law', () => mirrorCheck()),
});
/** Both resting states rest: the two rates vanish there, for 24 machines near ours; a state between them does not rest. */
export const restCheck = (shift = 1) => every(draws(41, 24, (u) => ({ ...ONE, I: u(0.026, 0.033), G: u(0.0015, 0.0025) })), (o) => { const two = rests(o); if (two.length !== 2) return `${two.length} rests`; for (const r of two) { const x = r * shift; const z = traceAt(x, o); const dx = -o.a * x + o.b * z * Math.max(0, x - o.G) + o.I; const dz = -o.u * z + o.v * x * Math.max(0, x - o.G); if (Math.abs(dx) > 1e-8 || Math.abs(dz) > 1e-8) return `not at rest: ${dx}`; } const c = conditions(o); return (c.first > c.firstOver && c.second > c.secondOver) || 'a printed condition fails'; });
/** From 24 starts below the upper rest the cell comes to the lower one. */
export const belowCheck = (over = 0) => every(range24.map((k) => ({ from: 0.02 + 0.0405 * k + over })), ({ from }) => { const r = burn({ from, T: 80 }); return (!r.away && near(r.end.x, rests()[0], 5e-4)) || `from ${from}: ${r.away ? 'it runs away' : r.end.x}`; });
export const D4 = Object.freeze({
  'w03d4.rest': P('24 machines near ours meet both printed conditions and still have two resting states', () => restCheck()),
  'w03d4.below': P('from 24 starts below the upper rest the cell comes to the lower one', () => belowCheck()),
});
