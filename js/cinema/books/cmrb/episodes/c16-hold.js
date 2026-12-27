/**
 * Film c16 (book cmrb): the station's hold, in the yoke scene (plan section 4, c16 "Hold"). The learner sets the three
 * sledges' distances and the gain g of the GO signal G = g t. In the toy (V follows T − P at once) every sledge has left
 * exp(−g t²/2) of its distance at time t (M.goIntegral), so all cross half at t = √(2 ln 2/g) together; each one's speed
 * peaks at t = 1/√g with height 0.607 d √g (M.toy). The goal: a reach that is quick (half by 0.30) yet gentle (no sledge
 * faster than 5), with one track at least twice another. Every number is computed.
 */
import * as V from './c16-values.js';
import { yokePieces, yokeSlate, YK } from './c16-sets.js';
import { FY } from './c16-kit.js';

const { f2 } = V;
export const QUICK = 0.3; export const GENTLE = 5;

/** What the toy gives for a state { d1, d2, d3, g }. */
export function holdRun(s) {
  const d = [s.d1, s.d2, s.d3]; const toys = d.map((di) => V.M.toy(s.g, di));
  const tHalf = toys[0].tHalf; const peaks = toys.map((t) => t.peak);
  return { d, tHalf, tPeak: toys[0].tPeak, peaks, top: Math.max(...peaks), spread: Math.max(...d) / Math.min(...d) };
}

export const YOKE_HOLD = Object.freeze({
  id: 'yoke',
  title: 'Your turn: one drum for three sledges',
  goal: 'Set the tracks and the GO gain so every sledge is halfway home by 0.30, no sledge runs faster than 5, and one track is at least twice another.',
  start: Object.freeze({ d1: 1, d2: 2, d3: 3, g: 4 }),
  camera: Object.freeze({ pos: [1.3, 3.0, 9.4], look: [1.1, -0.4, -0.7], phone: Object.freeze({ look: [0.4, -1.3, -0.2], span: 6.4 }) }),
  dials: Object.freeze([
    Object.freeze({ id: 'd1', label: 'track 1', min: 0.5, max: 3, step: 0.25 }),
    Object.freeze({ id: 'd2', label: 'track 2', min: 0.5, max: 3, step: 0.25 }),
    Object.freeze({ id: 'd3', label: 'track 3', min: 0.5, max: 3, step: 0.25 }),
    Object.freeze({ id: 'g', label: 'GO gain g (G = g t)', min: 1, max: 64, step: 1 }),
  ]),
  judge: (s) => {
    const r = holdRun(s);
    if (r.spread < 2 - 1e-9) return { won: false, say: `Your longest track is only ${f2(r.spread)} times your shortest. Make one at least twice another.` };
    if (r.tHalf > QUICK + 1e-9) return { won: false, say: `Every sledge is halfway at ${f2(r.tHalf)}, together. Raise g to be halfway by 0.30.` };
    if (r.top > GENTLE + 1e-9) return { won: false, say: `The fastest sledge peaks at ${f2(r.top)}. Lower g or shorten the long track.` };
    return { won: true, say: `All three halfway at ${f2(r.tHalf)}, the fastest peaking at ${f2(r.top)}: one drum, one fraction.` };
  },
  readout: (s) => {
    const r = holdRun(s);
    return `halfway for all at t = ${f2(r.tHalf)} · speed peaks at t = ${f2(r.tPeak)}: ${r.peaks.map(f2).join(', ')}`;
  },
  layout: (s, prev, mix, time) => {
    const m = (k) => prev[k] + (s[k] - prev[k]) * mix;
    const g = m('g'); const d = [m('d1'), m('d2'), m('d3')];
    const tau = (time * 0.5) % 2.2; const c = 1 - V.left(g, tau);
    return [
      ...yokePieces('yk', d, c, { spin: 3 * c * Math.PI }),
      ...yokeSlate(),
    ];
  },
  labels: (s, prev, mix, time) => {
    const r = holdRun(s); const tau = (time * 0.5) % 2.2;
    return [
      { id: 'ht', text: `t = ${f2(tau)} · each has covered ${f2(1 - V.left(s.g, tau))}`, at: [-1.0, FY + 1.05, 1.5], tone: 'gold', size: 'sm' },
      { id: 'hf', text: `toy: xᵢ = dᵢ e^(−g t²/2) · halfway at √(2 ln 2/g) · peak ${V.f3(V.E_HALF)} dᵢ √g at 1/√g`, at: [-1.2, FY + 2.05, -1.2], tone: 'light', size: 'xs' },
      { id: 'hp', text: `peaks ${r.peaks.map(f2).join(', ')} (limit 5)`, at: [YK.DRUM[0], FY + 1.25, 0], tone: 'light', size: 'xs' },
    ];
  },
});
