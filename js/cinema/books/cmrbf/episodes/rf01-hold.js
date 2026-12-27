/**
 * The station's interactive hold, "Shape the signal" (plan section 4, rf01 "Hold"), played at the end of the scene `fates`.
 * Two dials: the power p of f = wᵖ (the third ledge) and the half-saturation K of the sigmoid w²/(K² + w²) (the bottom
 * row). Both rows start from the plan's pattern 0.30, 0.25, 0.20, 0.05, 0.02 and run c03's loop to t = 400
 * (signal.recurrent, RK4 dt = 0.01, cached per dial setting). The film resumes when the sigmoid row stores exactly three
 * items and the power row exactly one (counted: activities above 0.001). Pure: pieces are functions of the state.
 */
import { recurrent } from '../../../../core/cmrb/signal.js';
import { survivors } from '../../../../core/cmrbf/rf01-film.js';
import { floor, txt } from './rf01-kit.js';
import { shelfPieces, fateRows, rowNames, LEDGES } from './rf01-sets2.js';
import * as V from './rf01-values.js';

export const START = Object.freeze({ p: 1, K: 0.05 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'p', label: 'power p of f = wᵖ', min: 0.5, max: 2.5, step: 0.25 }),
  Object.freeze({ id: 'K', label: 'sigmoid half-point K', min: 0.05, max: 0.5, step: 0.05 }),
]);
const snap = (v, d) => Math.min(d.max, Math.max(d.min, Math.round((v - d.min) / d.step) * d.step + d.min));
const pOf = (s) => Math.round(snap(s.p ?? START.p, DIALS[0]) * 100) / 100;
const kOf = (s) => Math.round(snap(s.K ?? START.K, DIALS[1]) * 100) / 100;
/** The two runs at a dial setting: { pow, sig } stored activities. */
export function stored(s) {
  const pow = recurrent([...V.X0], V.powerOf(pOf(s)), V.LOOP).x; const sig = recurrent([...V.X0], V.sigmoidOf(kOf(s)), V.LOOP).x;
  return { pow, sig, nPow: survivors(pow), nSig: survivors(sig) };
}
export function judge(s) {
  const r = stored(s);
  if (r.nSig === 3 && r.nPow === 1) return { won: true, say: `Done: K = ${V.fmt(kOf(s), 2)} keeps three at ${V.fmt(r.sig[0], 3)}, p = ${V.fmt(pOf(s), 2)} keeps one at ${V.fmt(r.pow[0], 3)}.` };
  const hintSig = r.nSig > 3 ? 'raise K: a wider slow start quenches more' : r.nSig < 3 ? 'lower K' : 'the sigmoid row is right';
  const hintPow = r.nPow === 5 ? 'raise p above 1: only faster than linear chooses' : r.nPow === 0 ? 'lower p: so steep a signal quenches everyone' : 'the power row is right';
  return { won: false, say: `The sigmoid keeps ${r.nSig}, the power keeps ${r.nPow}: ${hintSig}; ${hintPow}.` };
}
export const readout = (s) => { const r = stored(s); return `wᵖ, p = ${V.fmt(pOf(s), 2)}: ${r.pow.map((v) => V.fmt(v, 3)).join(' ')} · sigmoid K = ${V.fmt(kOf(s), 2)}: ${r.sig.map((v) => V.fmt(v, 3)).join(' ')}`; };

export function layout(state, prev = state, mix = 1) {
  const m = Math.min(1, Math.max(0, mix)); const a = stored(prev); const b = stored(state);
  const blend = (u, v) => u.map((x, i) => x + (v[i] - x) * m);
  const levels = (s, k) => (k === 2 ? blend(a.pow, b.pow) : k === 3 ? blend(a.sig, b.sig) : V.runOf(s.f).x);
  return [
    floor('fa-floor'),
    ...shelfPieces(),
    ...fateRows(levels),
    ...rowNames(['w', '√w', `p ${V.fmt(pOf(state), 2)}`, `K ${V.fmt(kOf(state), 2)}`], { inks: ['chalk', 'chalk', b.nPow === 1 ? 'gold' : 'rust', b.nSig === 3 ? 'gold' : 'rust'] }),
    txt('hold-n2', `keeps ${b.nPow}`, [-2.25, LEDGES[2] + 0.32, 0.15], { h: 0.17, align: 'left', ink: b.nPow === 1 ? 'gold' : 'chalk' }),
    txt('hold-n3', `keeps ${b.nSig}`, [-2.25, LEDGES[3] + 0.32, 0.15], { h: 0.17, align: 'left', ink: b.nSig === 3 ? 'gold' : 'chalk' }),
  ];
}

export const HOLD = Object.freeze({
  id: 'shape', start: START, dials: DIALS, title: 'Shape the signal', grains: true,
  goal: 'Turn K until the sigmoid row stores exactly three items, and p until the power row stores exactly one. Each setting reruns the loop to t = 400.',
  judge, readout, layout,
  camera: Object.freeze({ pos: [-2.6, 0.6, 7.2], look: [-3.4, -0.6, 0], span: 6 }),
});
