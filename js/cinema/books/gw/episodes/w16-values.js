/** Film w16 (book gw): every number it shows and every run it draws, computed by js/core/gw/rivals.js. The starts and the weights .5 and 2 are ours. */
import { fmt } from '../../../../core/cmrb/round.js';
import * as R from '../../../../core/gw/rivals.js';

export { R };
/** A number as the film writes it: .50, not 0.50. */
export const num = (v, d = 2) => { const s = fmt(v, d); return Number(s) === 0 ? '0' : s.replace(/^0\./, '.'); };
/** A size as the film writes it; one too small for two figures is said to be so, not nought. */
export const size = (v) => (v < 0.005 ? '<.01' : num(v));
/** A reign as the film writes it: one figure after the point. */
export const len = (v) => fmt(v, 1);
export const { al: AL, be: BE } = R.LAW;
export const EVEN_LAW = Object.freeze({ al: 0.5, be: 1.5 });
export const FACTOR = R.factor();
export const MAIN = R.run([0.5, 0.3, 0.2], 300);
export const EDGE = R.run([0.9, 0.05, 0.05], 40);
export const EVEN = R.run([0.5, 0.3, 0.2], 90, { N: R.ring(EVEN_LAW) });
/** The three duels, each as [winner, loser]: the winner starts at .05 against .9. */
export const DUELS = Object.freeze([[0, 1], [1, 2], [2, 0]].map(([i, j]) => { const N = R.ring(); return Object.freeze({ winner: i, loser: j, run: R.run([0.05, 0.9], 40, { N: [[1, N[i][j]], [N[j][i], 1]] }) }); }));
export const REIGNS = Object.freeze(MAIN.reigns.slice(0, 8));
/** Who rules in reign k of REIGNS: the first strip is the reign that begins at the first turn. */
export const RULERS = Object.freeze(MAIN.leaders.slice(1, 9));
export const RATIOS = Object.freeze(REIGNS.slice(1).map((v, i) => v / REIGNS[i]));
/** The long run for the ratios to come (four more reigns), made once when first asked for. */
let far = null; export const farRatios = () => { far ??= R.run([0.5, 0.3, 0.2], 6000, { h: 0.04, keep: 50 }).reigns; return far.slice(1).map((v, i) => v / far[i]); };
/** Crust 2 on its way down and up again: it loses the lead at turn `down`, 3 takes over at `turn`, 2 leads again at `back`. */
export const TRIP = Object.freeze({ down: MAIN.turns[5].t, turn: MAIN.turns[6].t, back: MAIN.turns[7].t });

// ---- the hold: a screw on crust 1 alone --------------------------------------------------------------------------------------------------
/** Each area is a crust's part of what it could fill alone; the start is the nearly full stone of crust 1. */
export const HOLD_FROM = Object.freeze([0.9, 0.05, 0.05]);
const RUNS = new Map();
export const holdRun = (screw) => { const q = Math.round(screw * 10) / 10; if (!RUNS.has(q)) RUNS.set(q, R.run(HOLD_FROM, 400, { N: R.screwed(q), h: 0.04 })); return RUNS.get(q); };
/** What the hold shows for a state: how many turns are past, who leads, who follows (-1: nobody). */
export function holdView({ screw, turns }) { const run = holdRun(screw); const past = Math.min(Math.round(turns), run.turns.length); return Object.freeze({ run, past, asked: Math.round(turns), leader: run.leaders[past], next: run.leaders[past + 1] ?? -1 }); }
