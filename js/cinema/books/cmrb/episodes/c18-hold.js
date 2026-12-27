/**
 * Film c18 (book cmrb): the station's hold, the hearth house (plan section 4, c18 "Hold"). The learner pairs a bell with food
 * (the conditioned reinforcer and incentive paths wear in: cogem.js pairing), sates the hunger drive (the polyvalent table no
 * longer fires on the bell alone), switches a shock on (fear, and the relief rebound it would leave: dipole.js steady), and floods
 * the arousal with the shock held: a novelty rebound only when the jump exceeds the recovery rate, dI > A (dipole.js
 * noveltyRebound). All through js/core/cmrb/c18-feeling.js hearth(). Pure: every piece is a function of the state.
 */
import { hearth } from '../../../../core/cmrb/c18-feeling.js';
import { house, HX, bellIn as bell, slate, clamp01 } from './c18-kit.js';
import { f3, f2 } from './c18-values.js';

export const START = Object.freeze({ trials: 0, D: 1, J: 0, dI: 0 });
export const stateOf = (s) => hearth({ trials: s.trials, D: s.D, J: s.J, dI: s.dI });
const lerp = (a, b, u) => a + (b - a) * clamp01(u);

/** The house for state s (prev blended into s by mix for the glow, the cistern and the door). */
export function hearthPieces(prefix, s, { prev = s, mix = 1 } = {}) {
  const c = stateOf(s); const p = stateOf(prev);
  const glow = lerp(Math.min(1, p.value), Math.min(1, c.value), mix);
  const door = lerp(p.table ? 1 : 0, c.table ? 1 : 0, mix);
  const ink = (on) => (on ? 'gold' : 'chalk');
  return [
    ...house(`${prefix}-h`, { loaf: 0, glow: 0.12 + 0.88 * glow, level: lerp(prev.D, s.D, mix), set: c.table ? 1 : 0, door }),
    ...bell(`${prefix}-bl`, [HX.window, 1.75, -0.3], { r: 0.3, swing: s.trials > 0 ? 0.25 : 0 }),
    // the bell hangs from an iron bracket out of the back wall; the slate hangs on the wall above the hearth
    { id: `${prefix}-bl-arm`, kind: 'bar', material: 'iron', channel: 1, a: [HX.window, 1.905, -0.83], b: [HX.window, 1.905, -0.24], thick: 0.03, g: 16 },
    ...slate(`${prefix}-sl`, [-0.6, 2.3, -0.76], [
      { text: `pairings ${Math.round(s.trials)} · hunger D = ${f2(s.D)}`, ink: 'gold' },
      { text: `bell alone: hearth ${f3(c.value)}, table ${f3(c.ov)} ${c.table ? '≥' : '<'} 1.2`, ink: ink(c.table) },
      { text: s.J > 0 ? `shock ${f2(s.J)}: fear ${f3(c.fear)} · off: relief ${f3(c.relief)}` : 'no shock: the fear side rests', ink: ink(s.J > 0) },
      { text: s.J > 0 ? `flood ΔI = ${f2(s.dI)}: rebound ${f3(c.novelty)} ${c.flips ? '> 0' : '≤ 0'}` : 'flood: needs a shock to flip', ink: ink(c.flips) },
    ], { h: 0.17 }),
  ];
}

export function judge(s) {
  const c = stateOf(s);
  if (Math.round(s.trials) < 1) return { won: false, say: 'Pair the bell with food (first dial): the window-to-hearth and hearth-to-table paths wear in.' };
  if (c.table) return { won: false, say: `The bell alone lights the hearth (${f3(c.value)}) and sets the table (${f3(c.ov)} ≥ 1.2). Now sate the hunger (second dial).` };
  if (s.D > 0.5) return { won: false, say: `Pairings ${Math.round(s.trials)}, but the table stays at ${f3(c.ov)}. Pair once more.` };
  if (!(s.J > 0)) return { won: false, say: `Sated: the hearth gives ${f3(c.value)}, so the table stays at ${f3(c.ov)} < 1.2. The bell has lost its pull. Now switch a shock on.` };
  if (!c.flips) return { won: false, say: `Fear ${f3(c.fear)}; switched off it would rebound into relief ${f3(c.relief)}. A flood of ΔI = ${f2(s.dI)} ≤ A = 1 only feeds fear (${f3(c.novelty)}). Flood harder.` };
  return { won: true, say: `ΔI = ${f2(s.dI)} > A = 1: the rested relief side wins, rebound ${f3(c.novelty)}. Novelty flips a feeling, whatever its sign.` };
}
export const readout = (s) => { const c = stateOf(s); return `table ${f3(c.ov)} (${c.table ? 'set' : 'dark'}) · fear ${f3(c.fear)} · relief ${f3(c.relief)} · novelty ${f3(c.novelty)} (our toys)`; };

export const HOLD = Object.freeze({
  id: 'hearth', start: START, title: 'Pair, sate, shock, flood',
  goal: 'Pair the bell with food until the bell alone sets the table; sate the hunger until it does not; switch a shock on; then flood the arousal past the recovery rate A = 1 for a novelty rebound.',
  dials: Object.freeze([
    Object.freeze({ id: 'trials', label: 'pairings of bell and food', min: 0, max: 6, step: 1 }),
    Object.freeze({ id: 'D', label: 'hunger drive D', min: 0, max: 1, step: 0.05 }),
    Object.freeze({ id: 'J', label: 'shock J', min: 0, max: 3, step: 0.5 }),
    Object.freeze({ id: 'dI', label: 'arousal flood ΔI', min: 0, max: 2, step: 0.1 }),
  ]),
  judge, readout,
  layout: (s, prev, mix) => hearthPieces('yh', s, { prev, mix }),
  labels: (s) => {
    const c = stateOf(s);
    return [
      { id: 'yh-t', text: c.table ? 'the table is set: the door opens' : 'the table stays dark', at: [HX.table, -0.35, 0.5], tone: c.table ? 'gold' : 'light', size: 'xs' },
      { id: 'yh-c', text: `hunger ${f2(s.D)}`, at: [HX.hearth - 1.2, -1.3, 0.6], tone: 'light', size: 'xs' },
    ];
  },
  camera: Object.freeze({ pos: [2.6, 0.9, 12.6], look: [2.6, 0.4, 0], span: 12, phone: Object.freeze({ look: [-0.8, 0.95, 0], span: 7.6 }) }),
});
