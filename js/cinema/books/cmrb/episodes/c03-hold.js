/**
 * Film c03's interactive hold, the brightness dial (plan section 4, c03 "Hold"): at the end of `derive-4`, before the
 * membrane equation, the learner scales the whole input pattern θ = (0.5, 0.3, 0.2) by a brightness I from 1 to 1000 (the
 * dial moves in powers of ten, I = 10^e). Beside the scene's shunting jars and their total stand three uncoupled jars fed
 * the same inputs. Computed live by js/core/cmrb/shunting.js: the shunting cells x_i = B·I_i/(A + I) keep their shares and
 * their total B·I/(A + I) stays below B (equilibrium); the uncoupled cells x_i = B·I_i/(A + I_i) all climb to B (uncoupled),
 * and the pattern is lost.
 *
 * The goal is computed (judge): find a brightness at which even the weakest uncoupled cell is 99% saturated, while the
 * shunting shares still read 0.50, 0.30, 0.20. Pure: every piece is a function of (state, prev, mix, time).
 */
import { equilibrium, uncoupled } from '../../../../core/cmrb/shunting.js';
import { fmt } from '../../../../core/cmrb/round.js';
import { slate, column, jar } from './c03-kit.js';
import { P, THETA } from './c03-sets.js';

const JX = [-3.6, -2.8, -2.0]; const TOTX = -0.9; const UX = [0.6, 1.3, 2.0]; const JY0 = -1.6; const JH = 2.6;
/** The share of B at which a cell counts as saturated. */
export const SATURATED = 0.99;

export const START = Object.freeze({ e: 1 });
export const DIALS = Object.freeze([Object.freeze({ id: 'e', label: 'brightness, in powers of ten: I = 10^e', min: 0, max: 3, step: 0.05 })]);

export const brightness = (e) => 10 ** e;
/** Both networks at brightness 10^e, computed by shunting.js. */
export function cells(e) {
  const I = brightness(e); const inputs = THETA.map((t) => t * I);
  const eq = equilibrium(inputs, P); const un = uncoupled(inputs, P);
  return { I, shunt: eq.x, total: eq.total, shares: eq.x.map((x) => x / eq.total), un, weakest: Math.min(...un) / P.B };
}

export function judge({ e }) {
  const c = cells(e); const shares = c.shares.map((s) => fmt(s, 2)).join(' · ');
  if (c.weakest >= SATURATED) return { won: true, say: `At I = ${fmt(c.I, 0)} even the weakest uncoupled cell holds ${fmt(c.weakest, 3)} of B: all three read alike, the pattern is gone. The shunting shares still read ${shares}, total ${fmt(c.total, 3)} < B.` };
  return { won: false, say: `The weakest uncoupled cell holds ${fmt(c.weakest, 3)} of B. Brighten until it passes ${fmt(SATURATED, 2)}, and watch the shunting shares.` };
}

export const readout = ({ e }) => {
  const c = cells(e);
  return `I = ${fmt(c.I, 0)} · shunting total ${fmt(c.total, 3)} · weakest uncoupled ${fmt(c.weakest, 3)} of B`;
};

const tag = (pieces, id) => pieces.map((p, k) => ({ ...p, id: `${id}${k}` }));

export function layout(state, prev, mix) {
  const u = Math.min(1, Math.max(0, mix)); const e = prev.e + (state.e - prev.e) * u; const c = cells(e); const now = cells(state.e);
  const shunt = []; c.shunt.forEach((v, i) => shunt.push(...column(JX[i], JY0, v * JH, 0, 9, 0.1))); shunt.push(...column(TOTX, JY0, c.total * JH, 0, 9, 0.16));
  const un = []; c.un.forEach((v, i) => un.push(...column(UX[i], JY0, v * JH, 0, 9, 0.1)));
  return [
    { id: 'bd-floor', kind: 'slab', material: 'stone', channel: 1, pos: [-2.3, -1.78, 0], size: [3.9, 0.32, 0.9] },
    ...JX.map((x, i) => ({ ...jar(x, JY0, JH, 0, { w: 0.3 }), id: `bd-jar${i}` })),
    { ...jar(TOTX, JY0, JH, 0, { w: 0.44 }), id: 'bd-tot' },
    { id: 'bd-hg', kind: 'spheres', material: 'mercury', channel: 2, radius: 0.1, points: shunt },
    { id: 'bd-ceil', kind: 'bar', material: 'rust', channel: 1, a: [TOTX - 0.4, JY0 + JH, 0], b: [TOTX + 0.4, JY0 + JH, 0], thick: 0.025 },
    { id: 'bd-gear', kind: 'gear', material: 'brass', channel: 1, pos: [-4.45, 0.0, 0], radius: 0.38, teeth: 12, angle: 0.6 * Math.log(c.I), thick: 0.12 },
    { id: 'bd-ufloor', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4038', pos: [1.3, -1.78, 0], size: [2.3, 0.32, 0.9] },
    ...UX.map((x, i) => ({ ...jar(x, JY0, JH, 0, { w: 0.3 }), id: `bd-ujar${i}` })),
    { id: 'bd-uhg', kind: 'spheres', material: 'mercury', channel: 2, radius: 0.1, points: un },
    { id: 'bd-uceil', kind: 'bar', material: 'rust', channel: 1, a: [UX[0] - 0.3, JY0 + JH, 0], b: [UX[2] + 0.3, JY0 + JH, 0], thick: 0.025 },
    ...tag(slate([-2.3, 1.75, 0], ['shunting: B·I_i / (A + I)', `shares ${now.shares.map((s) => fmt(s, 2)).join(' · ')}`, `total ${fmt(now.total, 3)} < B`], { h: 0.17 }), 'bd-s'),
    ...tag(slate([1.3, 1.75, 0], ['uncoupled: B·I_i / (A + I_i)', `x/B ${now.un.map((x) => fmt(x / P.B, 3)).join(' · ')}`, now.weakest >= SATURATED ? 'all at B: the pattern is lost' : `spread ${fmt((Math.max(...now.un) - Math.min(...now.un)) / P.B, 3)} of B`], { h: 0.17 }), 'bd-u'),
    ...tag(slate([-0.5, 2.75, 0], [`brightness I = ${fmt(now.I, 0)}`], { h: 0.22 }), 'bd-i'),
  ];
}

export function labels({ e }) {
  const c = cells(e);
  return [
    ...c.shunt.map((v, i) => ({ id: `bd-c${i}`, text: fmt(v, 3), at: [JX[i], JY0 - 0.32, 0.3], tone: 'light', size: 'xs' })),
    { id: 'bd-ct', text: `total ${fmt(c.total, 3)}`, at: [TOTX, JY0 - 0.32, 0.3], tone: 'gold', size: 'xs' },
    ...c.un.map((v, i) => ({ id: `bd-u${i}`, text: fmt(v, 3), at: [UX[i], JY0 - 0.32, 0.3], tone: v / P.B >= SATURATED ? 'ember' : 'light', size: 'xs' })),
    { id: 'bd-B', text: 'B', at: [UX[2] + 0.5, JY0 + JH, 0.2], tone: 'ember', size: 'xs' },
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'brightness', start: START, dials: DIALS, title: 'Turn up the light',
  goal: 'Scale the whole pattern from I = 1 to 1000. Find a brightness where even the weakest uncoupled cell is 99% saturated, and read the shunting shares there.',
  judge, readout, layout, labels,
  camera: Object.freeze({ pos: [0.4, 0.7, 12.8], look: [0.4, 0.25, 0], span: 11.8 }),
});
