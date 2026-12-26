/**
 * Film c05's interactive hold, the inducers on a floor (plan section 4, c05 "Hold"): in the coda, over the Kanizsa paper, the
 * learner moves the four pac-man stones apart or together (the square's half side), turns them away from alignment and may
 * open one side. A rope boundary strings itself between the mouths only as far as the turned stones still support it
 * (tuning(turn, 40°)); filling-in runs the diffusion law on the grid inside the computed walls (js/core/cmrb/c05-surface.js
 * inducers); the square glows by the jump in filled-in level across its sides, and an opened side lets the ink run out.
 *
 * The goal is computed (judge): make the square glow, a jump of at least 0.3 across its sides. Pure: every piece is a
 * function of (state, prev, mix, time).
 */
import * as C from '../../../../core/cmrb/c05-surface.js';
import { floor, paper, pacman, FLOOR_Y } from './c05-parts.js';
import { f2, f3 } from './c05-values.js';

const CELL = 0.09; const R = 4 * CELL; const Y0 = 0.7; const Z = -0.35;
export const GOAL = 0.3;
export const START = Object.freeze({ s: 7, turn: 40, open: 0 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 's', label: 'half side of the square (cells)', min: 5, max: 8, step: 1 }),
  Object.freeze({ id: 'turn', label: 'turn the stones', min: 0, max: 45, step: 5, unit: '°' }),
  Object.freeze({ id: 'open', label: 'open the top side', min: 0, max: 1, step: 1 }),
]);

export const solve = ({ s, turn, open }) => C.inducers({ s, turn, open: open >= 0.5 });

export function judge(state) {
  const r = solve(state);
  if (r.support === 0) return { won: false, say: `Turned ${Math.round(state.turn)}°, past the 40° band: no rope holds, the paper fills evenly (jump ${f3(r.step)}). Turn the stones back.` };
  if (r.step >= GOAL) return { won: true, say: `The rope holds (support ${f2(r.support)}) and the square fills ${f3(r.step)} brighter than the paper beside it: it glows.${state.open >= 0.5 ? ' Close the top side and it glows more.' : ''}` };
  return { won: false, say: `Support ${f2(r.support)}, but the jump is only ${f3(r.step)}: the mouths' contours are spread over too large a square. Bring the stones closer.` };
}

export const readout = (state) => { const r = solve(state); return `support ${f2(r.support)} · jump ${f3(r.step)}`; };

function stones(s, turn) {
  const ks = s * CELL;
  return [[-1, 1], [1, 1], [-1, -1], [1, -1]].flatMap(([sx, sy], i) => pacman(`ho-p${i}`, [sx * ks, Y0 + sy * ks, Z], R, [-sx, -sy], { turn: turn * (sx * sy > 0 ? 1 : -1) }));
}

export function layout(state, prev, mix) {
  const u = Math.min(1, Math.max(0, mix)); const m = (k) => prev[k] + (state[k] - prev[k]) * u;
  const s = m('s'); const turn = m('turn'); const r = solve(state); const ks = s * CELL; const open = state.open >= 0.5;
  const sag = 0.18 * (1 - r.support);
  const side = (a, b) => [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag * (a[1] === b[1] ? 1 : 0), Z + 0.08], b];
  const corners = [[-ks + R, Y0 + ks], [ks - R, Y0 + ks], [ks, Y0 + ks - R], [ks, Y0 - ks + R], [ks - R, Y0 - ks], [-ks + R, Y0 - ks], [-ks, Y0 - ks + R], [-ks, Y0 + ks - R]].map(([x, y]) => [x, y, Z + 0.08]);
  const ropes = [[0, 1], [2, 3], [4, 5], [6, 7]].filter((_, i) => !(open && i === 0)).map(([a, b]) => side(corners[a], corners[b]));
  return [
    floor('ho-floor'),
    paper('ho-paper', [0, Y0, Z - 0.05], [33 * CELL + 0.2, 33 * CELL + 0.2]),
    ...stones(s, turn),
    { id: 'ho-rope', kind: 'tubes', material: 'thread', channel: 2, paths: ropes, thick: 0.015, alpha: r.support },
    { id: 'ho-glow', kind: 'slab', material: 'glass', channel: 3, tint: '#fff2c4', pos: [0, Y0, Z + 0.02], size: [2 * ks - 0.04, 2 * ks - 0.04, 0.01], alpha: Math.min(1, Math.max(0, r.step / 0.6)) },
    { id: 'ho-leak', kind: 'water', material: 'ink', channel: 2, pos: [0, Y0 + ks + 0.15, Z + 0.1], radius: 0.25, ripples: 1, alpha: open && r.support > 0 ? 1 : 0 },
  ];
}

export function labels(state) {
  const r = solve(state);
  return [
    { id: 'ho-v', text: `jump across the sides ${f3(r.step)}`, at: [0, Y0 + 1.85, 0], tone: r.step >= GOAL ? 'gold' : 'light', size: 'sm' },
    { id: 'ho-s', text: `support ${f2(r.support)} (turn ${Math.round(state.turn)}°)`, at: [0, Y0 - 1.75, 0], tone: 'thread', size: 'xs' },
    { id: 'ho-m', text: 'our grid model: walls of strength 30 × support', at: [0, FLOOR_Y + 0.3, 1.0], tone: 'dim', size: 'xs' },
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'inducers', start: START, dials: DIALS, title: 'Move the inducers',
  goal: 'Move the four stones and turn them. A rope boundary strings itself between the mouths only while they are aligned; filling-in runs inside it. Make the square glow.',
  judge, readout, layout, labels,
});
