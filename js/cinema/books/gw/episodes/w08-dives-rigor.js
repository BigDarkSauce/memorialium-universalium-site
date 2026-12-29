/**
 * The proofs of the dives w08d1 and w08d2 (pure). A finite run is a test, not a proof: each says over how many settings it was run. Every check takes its
 * premise as an argument, so the tests can remove it and see the check fail.
 */
import { P } from '../../../dive-kit.js';
import { lessons, race, fibreFor } from '../../../../core/gw/espalier.js';
import { lagAt } from '../../../../core/gw/fibres.js';
import { RULE, chain, level, wait } from '../../../../core/gw/beacons.js';
import { every } from './w01-dkit.js';
import { LIMBS, PIPES, wound } from './w08-d1-sets.js';

const range = (n) => Array.from({ length: n }, (_, i) => i); const grid = (...lists) => lists.reduce((a, l) => a.flatMap((x) => l.map((y) => [...x, y])), [[]]); const { abs, max, min, hypot } = Math;

/** Pipes that rise side by side need the same way to a tree if they cross it at a right angle; at a slant the ways differ. */
export const rightCheck = (slant = 0) => every(grid([0.4, 0.9, 1.3, 2.6], range(6)), ([u, i]) => { const way = (v) => u + slant * v; return abs(way(PIPES[i][1]) - way(PIPES[(i + 1) % 6][1])) < 1e-12 || `${way(PIPES[i][1])}`; });
/** Under many strengths a contact is strengthened by both inputs together and by neither alone. */
export const budCheck = (product = true) => every(grid([1, 3, 6], [0.05, 0.1, 0.2], [0, 0.05, 0.1]), ([gain, lev, fade]) => { const o = { gain, level: lev, fade, n: 3 }; const alone = product ? lessons({ ...o, c: 0 }).at(-1) : lessons({ ...o, m: 0.5 }).at(-1); return (lessons(o).at(-1) > 0 && lessons({ ...o, m: 0 }).at(-1) === 0 && alone === 0) || `alone ${alone}`; });
/** Pipes of one length, fed together, are heard together at every tree; pipes of mixed length are not. */
export const layerCheck = (same = true) => every(grid([1.4, 2, 3], [0.2, 0.6, 1.2], [0.5, 1, 1.5]), ([L, d, theta]) => abs(lagAt(L, d, theta) - lagAt(same ? L : 0.9 * L, d, theta)) < 1e-12 || 'heard apart');
/** The race walked in small steps: a tie at the first tree, one answer's delay at the second. trained: every source stands where its signal needs the lag. */
export const maskCheck = (trained = true) => every(grid([0.1, 0.2, 0.3], [0.05, 0.15, 0.3], [0.6, 1.2, 2.4]), ([xi, cell, way]) => {
  const theta = 0.4 / xi; const near = trained ? way / 2 : way; const vl = theta * fibreFor(xi, theta, way); const vs = theta * fibreFor(xi, theta, way / 2); const walk = (d, v) => { const h = 1e-4; let x = 0; let t = 0; while (x < d - 1e-9) { x += h * v; t += h; } return t; };
  const long = [walk(way, vl), walk(2 * way, vl)]; const one = walk(near, vs); const links = [one, one + cell + walk(way / 2, vs)]; const r = race({ xi, cell }); return (max(...range(2).flatMap((k) => [abs(long[k] - r.long[k]), abs(links[k] - r.links[k])])) < 1e-3 && abs(long[0] - links[0]) < 1e-3 && links[1] > long[1] + 0.9 * cell) || `${long} ${links}`; });
/** A vine that winds round every limb comes close to every point where a pipe could cross; one that stops at the body does not. */
export const climbCheck = (winds = true) => { const vine = (winds ? LIMBS : LIMBS.slice(0, 1)).flatMap((p) => wound(p, 9)); const at = LIMBS.slice(1).flatMap((p) => range(6).map((j) => { const s = ((j + 0.5) / 6) * (p.length - 1); const i = Math.floor(s); return [0, 1].map((d) => p[i][d] + (p[i + 1][d] - p[i][d]) * (s - i)); })); return every(at, ([y, v]) => min(...vine.map(([, b, c]) => hypot(b - y, c - v))) < 0.08 || 'too far'); };
export const D1 = Object.freeze({
  'w08d1.right': P('in 24 cases pipes side by side have the same way to a tree', () => rightCheck()),
  'w08d1.buds': P('in 27 cases a contact grows with both inputs and with neither alone', () => budCheck()),
  'w08d1.layers': P('in 27 cases pipes of one length are heard together', () => layerCheck()),
  'w08d1.mask': P('in 27 walked races there is a tie at tree 1 and a lead at tree 2', () => maskCheck()),
  'w08d1.climb': P('at 24 points of the branches the vine is near', () => climbCheck()),
});

/** In proportion: what is left after m stretches is v to the power m. */
export const fadeCheck = (share = true) => every(grid([0.9, 0.97, 0.99, 1, 1.01, 1.03], [1, 10, 50, 100]), ([v, m]) => { const x = chain({ v, m, rule: share ? RULE.share : RULE.full(0.3) }).sent.at(-1); return abs(x / v ** m - 1) < 1e-9 || `${x}`; });
/** A full answer above the mark: whole for every factor above it, nothing below. */
export const fullCheck = (full = true) => every(grid([0.1, 0.3, 0.5], [0.5, 0.9, 1.01, 1.1, 2, 4], [10, 100]), ([mark, k, m]) => { const x = chain({ v: mark * k, m, rule: full ? RULE.full(mark) : RULE.share }).sent.at(-1); return x === (k > 1 ? 1 : 0) || `${x}`; });
/** A curve that lifts weak light and has a ceiling: weak and strong starts meet, also with a wavering way. */
export const gradedCheck = (ceiling = true) => every(grid([0.6, 0.8, 1.2, 2], [0.7, 1, 3], [0, 0.1]), ([v, start, wobble]) => { const end = (s) => chain({ v, start: s, wobble, m: 60, rule: ceiling ? RULE.graded() : RULE.share }).sent.at(-1); const [a, b] = [end(start), end(1.5)]; return (abs(a - b) < 1e-6 && a > 0.9 && a <= 1.3) || `${a} and ${b}`; });
/** The wait for a threshold: the formula against small steps, and shorter for a stronger light. */
export const waitCheck = (gate = true) => every(grid([0.6, 1, 2, 4], [0.2, 0.5], [0.2, 0.3, 0.4]), ([I, b, g]) => { const t = (J) => { let x = 0; let s = 0; while (x < (gate ? g : 0)) { x += 2e-4 * (-b * x + J * (1 - x)); s += 2e-4; } return s; }; return (abs(t(I) - wait(I, { b, gate: g })) < 2e-3 && t(1.5 * I) < t(I)) || `${t(I)}`; });
export const D2 = Object.freeze({
  'w08d2.fade': P('in 24 cases the chain gives the power of its factor', () => fadeCheck()),
  'w08d2.full': P('in 36 cases the message is whole above the mark and gone below', () => fullCheck()),
  'w08d2.graded': P('in 24 cases weak and strong starts meet at one level', () => gradedCheck()),
  'w08d2.carry': P('in 24 cases a stronger light passes the threshold sooner', () => waitCheck()),
});
export { level };
