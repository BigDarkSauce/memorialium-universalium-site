/**
 * Film c04's interactive hold, the arousal dials (plan section 4, c04 "Hold"): at the end of `twin-cisterns` the learner
 * sets the tonic arousal I (to both channels) and the strength of the phasic input J (to ON). The twin cisterns then run a
 * cycle of CYCLE seconds: J flows for half of it, is shut off for the other half, and the OFF wheel rebounds. Levels, wheels
 * and beam move by js/core/cmrb/dipole.js simulate (one model time unit per real second); the slate prints the steady ON
 * response, the rebound just after offset and their ratio OFF/ON = f(I)/A, all from dipole.js steady (A = B = 1, f(w) = w).
 *
 * The goal is computed (judge): find a setting where the rebound is larger than the ON response itself (I > A).
 * Pure: every piece is a function of (state, prev, mix, time).
 */
import * as dipole from '../../../../core/cmrb/dipole.js';
import { cistern, wheel, slate, integral, at, FLOOR_Y, floor } from './c04-parts.js';
import { f3, f2 } from './c04-values.js';

export const GATES = Object.freeze({ A: 1, B: 1 });
/** Real seconds of one cycle: J on for the first half, off for the second. */
export const CYCLE = 12;
const HALF = CYCLE / 2;
const CON = [-3.7, FLOOR_Y + 0.02, 0]; const COFF = [3.7, FLOOR_Y + 0.02, 0];
const WON = [-2.15, -1.0, 0.1]; const WOFF = [2.15, -1.0, 0.1]; const WR = 0.5;

export const START = Object.freeze({ I: 0.5, J: 1 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'I', label: 'tonic arousal I', min: 0.1, max: 2, step: 0.05 }),
  Object.freeze({ id: 'J', label: 'phasic input J', min: 0, max: 2, step: 0.05 }),
]);

/** The dipole at a setting: its steady values (dipole.steady) and one cycle of its run (dipole.simulate). */
const runs = new Map();
export function cycleOf({ I, J }) {
  const key = `${I}|${J}`; const hit = runs.get(key); if (hit) return hit;
  const run = dipole.simulate({ I: [[0, I]], J: [[0, J], [HALF, 0]] }, { ...GATES, dt: 0.02, T: CYCLE });
  const c1 = integral(run, 'T1'); const c2 = integral(run, 'T2');
  const res = Object.freeze({ run, c1, c2, turn1: c1.cum.at(-1), turn2: c2.cum.at(-1), steady: dipole.steady({ I, J, ...GATES }) });
  if (runs.size > 64) runs.delete(runs.keys().next().value);
  runs.set(key, res);
  return res;
}

export function judge({ I, J }) {
  const d = dipole.steady({ I, J, ...GATES });
  if (!(J > 0)) return { won: false, say: 'With no phasic input both channels are fed alike: no ON response, nothing to rebound from.' };
  if (d.rebound > d.on) return { won: true, say: `The rebound ${f3(d.rebound)} beats the ON response ${f3(d.on)}: OFF/ON = I/A = ${f2(d.ratio)} > 1. High arousal makes the relief larger than the push it follows.` };
  return { won: false, say: `OFF/ON = I/A = ${f2(d.ratio)}: the rebound is smaller than the ON response. Find a setting where it is larger.` };
}

export const readout = ({ I, J }) => {
  const d = dipole.steady({ I, J, ...GATES });
  return `ON ${f3(d.on)} · rebound ${f3(d.rebound)} · OFF/ON ${f3(d.ratio)}`;
};

/** Where the cycle stands at real time `time`: phase in 0..CYCLE, and whole cycles done. */
const phaseOf = (time) => { const k = Math.floor(time / CYCLE); return { k, ph: time - k * CYCLE }; };
function stateAt(s, time) {
  const c = cycleOf(s); const { k, ph } = phaseOf(time);
  return {
    y1: at(c.run, 'y1', ph), y2: at(c.run, 'y2', ph), net: at(c.run, 'net', ph),
    a1: -1.2 * (k * c.turn1 + at(c.c1, 'cum', ph)), a2: 1.2 * (k * c.turn2 + at(c.c2, 'cum', ph)),
  };
}

export function layout(state, prev, mix, time) {
  const u = Math.min(1, Math.max(0, mix)); const a = stateAt(prev, time); const b = stateAt(state, time);
  const m = (k) => a[k] + (b[k] - a[k]) * u;
  const dx = Math.min(0.9, Math.max(-0.9, 1.6 * m('net'))); const jOn = phaseOf(time).ph < HALF && state.J > 0 ? 1 : 0;
  const d = dipole.steady({ ...state, ...GATES });
  return [
    floor('dh-floor'),
    ...cistern('dh-on', CON, m('y1')), ...cistern('dh-off', COFF, m('y2')),
    wheel('dh-won', WON, m('a1'), { radius: WR }), wheel('dh-woff', WOFF, m('a2'), { radius: WR }),
    { id: 'dh-beam', kind: 'bar', material: 'brass', channel: 1, a: [-1.6 + dx, -1.0, 0.1], b: [1.6 + dx, -1.0, 0.1], thick: 0.07 },
    { id: 'dh-needle', kind: 'bar', material: 'brass', channel: 1, a: [dx, -1.0, 0.1], b: [dx, -0.35, 0.1], thick: 0.025 },
    { id: 'dh-scale', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [0, -0.25, 0], size: [2.2, 0.1, 0.3] },
    { id: 'dh-pipe', kind: 'tubes', material: 'iron', channel: 1, paths: [[[-3.7, 0.0, 0], [-3.7, 0.55, 0], [3.7, 0.55, 0], [3.7, 0.0, 0]]], thick: 0.05, straight: true },
    { id: 'dh-jpipe', kind: 'tubes', material: 'brass', channel: 1, paths: [[[-5.2, 0.9, 0.2], [-4.2, 0.9, 0.2], [-4.0, 0.0, 0.2]]], thick: 0.03 + 0.04 * Math.min(1, state.J / 2), alpha: jOn },
    ...slate('dh-s', [0, 1.85, -0.3], [
      { text: `ON = A²B·J / ((A+I)(A+I+J)) = ${f3(d.on)}` },
      { text: `rebound = AB·I·J / (same) = ${f3(d.rebound)}` },
      { text: `OFF / ON = f(I) / A = ${f3(d.ratio)}` },
      { text: `after offset it fades by e^−${f2(d.decayRate)} per unit` },
    ], { h: 0.23 }),
  ];
}

export function labels(state, prev, mix, time) {
  const b = stateAt(state, time); const on = phaseOf(time).ph < HALF && state.J > 0;
  return [
    { id: 'dh-net', text: `net ${f3(b.net)}  ${b.net > 0.005 ? '(ON wins)' : b.net < -0.005 ? '(OFF rebounds)' : '(balanced)'}`, at: [0, 0.12, 0.3], tone: b.net < -0.005 ? 'light' : 'gold', size: 'sm' },
    { id: 'dh-phase', text: on ? 'J flowing' : 'J shut off: watch the OFF wheel', at: [-4.6, 1.25, 0.2], tone: on ? 'ember' : 'light', size: 'xs' },
    { id: 'dh-ion', text: 'ON: I + J', at: [CON[0], 0.35, 0.6], tone: 'ember', size: 'xs' },
    { id: 'dh-ioff', text: 'OFF: I alone', at: [COFF[0], 0.35, 0.6], tone: 'light', size: 'xs' },
    { id: 'dh-par', text: `A = B = 1, f(w) = w · I = ${f2(state.I)}, J = ${f2(state.J)}`, at: [0, 3.1, 0], tone: 'dim', size: 'xs' },
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'dipole', start: START, dials: DIALS, title: 'Work the twin cisterns',
  goal: `Set tonic arousal I and the phasic input J. Every ${CYCLE} seconds J flows, then shuts off and the OFF wheel rebounds. Find a setting where the rebound beats the ON response.`,
  judge, readout, layout, labels,
  // pulled back and looking right of centre, so both cisterns stand clear of the dial panel on a desktop
  camera: Object.freeze({ pos: [1.5, 1.1, 14.2], look: [1.5, 0.2, 0], span: 13.4 }),
});
