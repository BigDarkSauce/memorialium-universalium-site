/**
 * Film c21 (book cmrb): the station's hold (plan section 4, c21 "Hold"): two picket fences crossed at an angle. The learner turns
 * fence B (θ) and chooses two or three fences (the third at 2θ). Along a walk on fence A's direction the slate counts at which of
 * 60 pickets fence B lines up too (c21-space runCount: |k cos θ − round| within a picket's thickness, 0.05 of a period, ours);
 * in the 100 cm box it counts the points where all fences meet (c21-space tripleCount, pairCount) and the inputs they deliver
 * (3 per triple, 2 per pair; grid.js coactivationEnergy for the square reference). Won by a computed path: the angle with the
 * most crossings (60°, every second picket, cos θ = 1/2) with the third fence added (23 triples, 69 inputs against 50).
 * Pure: every piece is a function of the state.
 */
import { runCount, pairCount, tripleCount, bestRunAngle } from '../../../../core/cmrb/c21-space.js';
import { coactivationEnergy, placePeriod } from '../../../../core/cmrb/grid.js';
import { ground, fence, nodes, onFloor, boardUp as board, txt, walker, FLOOR_Y } from './c21-kit.js';
/** Fence B's rails rest on fence A's and the third fence's on B's; A's short posts stand in from the box's edge, below the rails above. */
const FEN = { inset: 0.25, postH: 0 };
import { f0, f2, f3, thousands } from './c21-values.js';

export const START = Object.freeze({ theta: 40, fences: 2 });
export const S = 20; export const L = 100;
export const BOX = Object.freeze({ c: [-2.2, -0.2], w: 0.048 });
const BEST = bestRunAngle(20, 89);
const SQUARE = coactivationEnergy(S, L);
const LCM = placePeriod([41, 53, 59]);
const th = (s) => Math.round(s.theta);
const nf = (s) => Math.round(s.fences);
/** A third fence at 2θ is a new direction only when 2θ is not 0 or 180 degrees. */
export const third = (s) => nf(s) >= 3 && th(s) % 90 !== 0;
export const runOf = (s) => runCount(th(s));
export function meetOf(s) {
  if (third(s)) { const t = tripleCount(th(s), S, L); return { count: t.count, points: t.points, inputs: 3 * t.count, kind: 'triples' }; }
  return { count: pairCount(th(s), S, L), points: [], inputs: 2 * pairCount(th(s), S, L), kind: 'pairs' };
}

export function judge(s) {
  const r = runOf(s); const m = meetOf(s);
  if (th(s) === 90) return { won: false, say: 'At 90° fence B\'s count never moves as you walk (n = 0): it fires always or never. Turn below 90°.' };
  if (r.count < BEST.count) return { won: false, say: `At θ = ${th(s)}°, ${r.count} of 60 pickets line up (cos θ = ${f3(r.cos)}). Find the angle where B lines up most often.` };
  if (!third(s)) return { won: false, say: `Every second picket: cos θ = ${f3(r.cos)} = 1/2, the most frequent meeting. Now add the third fence.` };
  return { won: true, say: `Three fences at 0, 60 and 120° meet ${m.count} times in the box: ${m.inputs} inputs against ${SQUARE.energySquare} for the square pair. A hexagonal grid.` };
}
export const readout = (s) => `θ ${th(s)}° · ${runOf(s).count}/60 pickets line up · ${meetOf(s).count} ${meetOf(s).kind}, ${meetOf(s).inputs} inputs`;

/** The fences for state s, θ drawn as prev flows into s by mix. */
export function fencesFor(prefix, s, { prev = s, mix = 1 } = {}) {
  const a = th(prev) + (th(s) - th(prev)) * Math.min(1, Math.max(0, mix)); const r = runOf(s); const m = meetOf(s);
  const out = [ground(`${prefix}-floor`, { tint: '#4a4136' })];
  out.push(...fence(`${prefix}-A`, { thetaDeg: 0, s: S, L, box: BOX, ...FEN }));
  out.push(...fence(`${prefix}-B`, { thetaDeg: a, s: S, L, box: BOX, mat: 'brass', thick: 0.03, ...FEN, posts: false, rise: 0.09 }));
  if (third(s)) out.push(...fence(`${prefix}-C`, { thetaDeg: 2 * a, s: S, L, box: BOX, mat: 'iron', thick: 0.025, ...FEN, posts: false, rise: 0.155 }));
  // the walk along fence A's direction (y = 0): the pickets of A where B lines up too, inside the box
  const hits = r.hits.filter((k) => k * S < L);
  out.push(...nodes(`${prefix}-hit`, [[0, 0], ...hits.map((k) => [k * S, 0])], { box: BOX, L, radius: 0.16, mat: 'gold', lift: 0.05 }));
  const w = onFloor([Math.min(L - 4, (hits[0] ?? 1) * S), 0], { ...BOX, L });
  out.push(...walker(`${prefix}-w`, w[0], w[2] + 0.25));
  if (m.points.length) out.push({ id: `${prefix}-tri`, kind: 'spheres', material: 'stone', channel: 3, tint: '#d8d0c0', radius: 0.11, points: m.points.map((pt) => onFloor(pt, { ...BOX, L, lift: 0.08 })), g: 120 });
  out.push(...board(`${prefix}-sl`, [0.4, -0.15, -3.6], [
    `θ = ${th(s)}°   cos θ = ${f3(r.cos)}`,
    `walk 60 pickets: B lines up at ${r.count}`,
    r.first ? `first at picket ${r.first}` : 'never within a picket\'s width',
    `box 100 cm: ${m.count} ${m.kind} × ${third(s) ? 3 : 2} = ${m.inputs}`,
    `square pair: ${SQUARE.square} × 2 = ${SQUARE.energySquare}`,
    `cogs 41, 53, 59: one place in ${thousands(LCM.cm)} cm`,
  ], { h: 0.2, inks: ['gold', 'gold', 'chalk', 'gold', 'chalk', 'chalk'] }));
  out.push({ id: `${prefix}-a`, ...txt('fence A', [BOX.c[0] - 0.4, FLOOR_Y + 0.4, BOX.c[1] - 2.65], { h: 0.2, ink: 'gold' }) });
  out.push({ id: `${prefix}-b`, ...txt(`fence B at ${th(s)}°`, [BOX.c[0] + 1.7, FLOOR_Y + 0.4, BOX.c[1] - 2.65], { h: 0.2, ink: 'gold' }) });
  return out;
}

export const HOLD = Object.freeze({
  id: 'fences', start: START, title: 'Turn the fence',
  goal: 'Turn fence B until its pickets line up with fence A\'s as often as possible on the walk, then add the third fence: count the meetings and their inputs in the box.',
  dials: Object.freeze([
    Object.freeze({ id: 'theta', label: 'angle θ of fence B', min: 20, max: 90, step: 1, unit: '°' }),
    Object.freeze({ id: 'fences', label: 'fences (the third at 2θ)', min: 2, max: 3, step: 1 }),
  ]),
  judge, readout,
  layout: (s, prev, mix) => fencesFor('hd', s, { prev, mix }),
  labels: (s) => [
    { id: 'hd-a', text: judge(s).won ? 'a hexagonal lattice: the commonest, strongest meeting' : `${runOf(s).count} of 60 pickets line up`, at: [BOX.c[0], 0.2, 1.4], tone: 'gold', size: 'xs' },
    { id: 'hd-b', text: 'gold: pickets of A where B lines up too', at: [BOX.c[0], -0.3, 2.2], tone: 'light', size: 'xs' },
  ],
  camera: Object.freeze({ pos: [0.0, 4.4, 8.0], look: [0, -1.0, -0.6], span: 10.5, phone: Object.freeze({ look: [-0.15, -1.0, -2.2], span: 6.3 }) }),
});

export { f0, f2 };
