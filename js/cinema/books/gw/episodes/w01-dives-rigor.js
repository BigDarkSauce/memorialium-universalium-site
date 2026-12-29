/**
 * The proofs of the dives w01d1 and w01d2 (pure). A finite run is a test, not a proof: each says over how many settings it was run. Every check takes the
 * law as an argument, so the tests can remove one premise and see it fail.
 */
import { P } from '../../../dive-kit.js';
import { run, humAfter } from '../../../../core/gw/firstlaws.js';
import * as Store from '../../../../core/gw/store.js';
import { every } from './w01-dkit.js';

const grid = (...lists) => lists.reduce((out, list) => out.flatMap((a) => list.map((b) => [...a, b])), [[]]);
const ALPHA = [0.3, 0.5, 0.8, 1.2]; const TAU = [0.5, 1, 1.5]; const Z = [0.25, 0.5, 1]; const peak = (v) => v.reduce((m, x) => Math.max(m, x), 0); const close = (a, b, e) => Math.abs(a - b) <= e;

/** A hum loses the same share in equal times, and is nearly gone after a day (here ten times 1/alpha). */
export const humCheck = (drop = null) => every(grid(ALPHA, [1, 2, 4, 8, 12]), ([alpha, t]) => { const r = run({ alpha, a: [0], hold: true, until: 40, drop }); const x = r.at(0.2 + t).xA; return !close(x, humAfter(t, alpha), 1e-6) ? `x is ${x}` : r.at(0.2 + 10 / alpha).xA < 1e-4 || 'the old hum is still there'; });
/** B answers only after the lag, in proportion to the strength, and not at all without a link. */
export const wayCheck = (drop = null) => every(grid(ALPHA, TAU, Z), ([alpha, tau, z]) => { const f = (z0) => run({ alpha, tau, a: [0], z0, hold: true, until: 8, drop }); const r = f(z); if (peak(f(0).xB) > 0) return 'an answer without a link'; if (r.at(tau - 0.02).xB !== 0) return 'before the lag'; return close(peak(r.xB), z * peak(f(1).xB), 1e-9) && peak(r.xB) > 0 ? true : 'not in proportion'; });
/** Of the four cases only "both" makes the link grow. */
export const meetCheck = (drop = null) => every(grid(ALPHA, TAU, [0.1, 0.2]), ([alpha, tau, c]) => { const f = (a, b) => run({ alpha, tau, c, u: 0, a, b, until: 10, drop }).at(10).z; if (!(f([0], [tau]) > 0.01)) return 'both, and nothing learned'; return (f([0], []) === 0 && f([], [0]) === 0 && f([], []) === 0) || 'something learned from one alone'; });
/** After lessons A alone is answered, by any constants tried; before them it is not. */
export const lawsCheck = (drop = null, u = 0.02) => every(grid(ALPHA, TAU, [0.05, 0.15]), ([alpha, tau, c]) => { const o = { alpha, tau, c, u, drop }; const z = run({ ...o, a: [0, 5, 10], b: [tau, 5 + tau, 10 + tau], until: 15 }).at(15).z; const asks = (z0) => peak(run({ ...o, a: [0], z0, until: 8 }).xB); return asks(0) > 0 ? 'answered before the lessons' : asks(z) > 0.01 || 'not answered after them'; });
export const D1 = Object.freeze({
  'w01d1.hum': P('in 20 settings the hum loses equal shares in equal times and an old one is as good as gone', () => humCheck()),
  'w01d1.way': P('in 36 settings B answers only after the lag, in proportion to the strength, and never over a bare link', () => wayCheck()),
  'w01d1.meet': P('in 24 settings only A followed by B lays strands: A alone, B alone and silence lay none', () => meetCheck()),
  'w01d1.laws': P('in 24 settings A alone is answered after three lessons and not before', () => lawsCheck()),
});

const K = [0.2, 0.4, 0.8]; const M = [0.05, 0.1, 0.3]; const F = [0.5, 1, 2, 5]; const RUN = grid(K, M, F);
/** Taken from the trace: the closed form is the stepped law, a rush leaves less than a rest, and rest returns nothing. */
export const ovenCheck = (law = 'trace') => every(RUN, ([k, m, f]) => { const z = law === 'trace' ? Store.fromTrace(1, f, 10, { k }) : 1; if (!close(z, Store.step('trace', { z: 1, F: f, t: 10, k, m, n: 1500 }), 1e-6)) return 'not the stepped law'; return Store.fromTrace(z, 0, 50, { k }) === z && z < 0.4 ? true : 'the memory outlives the rush'; });
/** Made in proportion to the trace, given in proportion to the store: the closed form is the stepped law, and the loaves add up. */
export const askCheck = (extra = 0) => every(RUN, ([k, m, f]) => { const o = { k, m }; const S = Store.store(0.7, 1, f, 6, o); const v = Store.flows(0.7, 1, f, 6, o); if (!close(S, Store.step('store', { z: 1, S: 0.7, F: f, t: 6, n: 1500, ...o }), 1e-6)) return 'not the stepped law'; return close(0.7 + v.made - v.out + extra, S, 1e-9) || 'the loaves do not add up'; });
/** Taken from the store: after any rush a rest brings it back, since the trace that refills it is whole; with a spent trace it does not come back. */
export const shelfCheck = (spent = false) => every(RUN, ([k, m, f]) => { const o = { k, m }; const S = Store.store(1, 1, f, 10, o); const z = spent ? Store.fromTrace(1, f, 10, o) : 1; if (!(S < 0.95 && S > Store.steady(1, f, o) - 1e-12 && Store.steady(1, f, o) > 0)) return 'the shelf is not low, or is empty'; return Store.store(S, z, 0, 10 / m, o) > 0.99 || 'the shelf does not come back'; });
/** From rest the first rate over the steady one is (m + k F)/m; the steady rate grows with F and stays under m z. */
export const burstCheck = (rested = true) => every(RUN, ([k, m, f]) => { const o = { k, m }; const s = Store.steady(1, f, o); const first = Store.sent(rested ? 1 : s, f, o); const last = Store.sent(Store.store(1, 1, f, 400, o), f, o); if (!close(first / last, Store.firstOverSteady(f, o), 1e-6)) return 'another ratio'; return (last < m && Store.sent(Store.steady(1, 2 * f, o), 2 * f, o) > last) || 'over the ceiling'; });
export const D2 = Object.freeze({
  'w01d2.oven': P('in 36 settings a rush of ten units wears the trace below 0.4 and a rest returns nothing', () => ovenCheck()),
  'w01d2.ask': P('in 36 settings what is made less what is sent is the change of the store', () => askCheck()),
  'w01d2.shelf': P('in 36 settings a rest brings the store back over 0.99, because the trace is whole', () => shelfCheck()),
  'w01d2.burst': P('in 36 settings first over steady is (m + k F)/m, and the steady rate stays under m z', () => burstCheck()),
});
