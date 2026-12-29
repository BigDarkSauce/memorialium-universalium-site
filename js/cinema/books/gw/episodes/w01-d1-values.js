/** Dive w01d1: every number it shows, from js/core/gw/firstlaws.js. Runs are made once, at first use. */
import { run, quiet, PARAMS as BASE } from '../../../../core/gw/firstlaws.js';
import { fmt } from '../../../../core/cmrb/round.js';

export const PARAMS = Object.freeze({ ...BASE, c: 0.18 });
/** Time units a second of film; in the three lessons FAST. */
export const RATE = 1.6; export const FAST = 2.2;
/** What a hum of 1 measures in a plot's height. */
export const SCALE = 0.72;
const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const hum = (drop = null) => once(`hum${drop}`, () => run({ ...PARAMS, a: [0], hold: true, until: 14, drop }));
/** A struck alone over a link of strength z. */
export const answer = (z) => once(`answer${z}`, () => run({ ...PARAMS, a: [0], z0: z, hold: true, until: 12 }));
export const peak = (r) => r.xB.reduce((m, v) => Math.max(m, v), 0);
/** One lesson from a bare link: what is said, A at 0 and B one lag later (B alone at 0). */
export const lesson = (what) => once(`lesson${what}`, () => run({ ...PARAMS, u: 0, a: what.includes('A') ? [0] : [], b: what === 'AB' ? [PARAMS.tau] : what === 'B' ? [0] : [], until: 12 }));
export const laidBy = (what) => 10 * lesson(what).at(6).z;
export const laid = (what) => fmt(laidBy(what), 1);
export const kept = (t) => quiet(1, PARAMS.u, t); export const KEPT = fmt(10 * kept(50), 1);
const START = [0, 5, 10]; export const THREE = Object.freeze({ a: START, b: START.map((t) => t + PARAMS.tau), until: 15 });
export const three = () => once('three', () => run({ ...PARAMS, a: THREE.a, b: THREE.b, until: 24 }));
export const Z3 = fmt(10 * three().at(THREE.until).z, 1);
export const after = () => once('after', () => run({ ...PARAMS, a: [0], z0: three().at(THREE.until).z, until: 12 }));
export const EIGHT = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][Math.round(10 * three().at(THREE.until).z)];
