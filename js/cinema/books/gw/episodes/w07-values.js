/**
 * Film w07 (book gw): every number it shows and every run it draws, computed by js/core/gw/avalanche.js. The movement is the study's own (a spot that
 * swings over four points in 6 units, eight units long); the film reads the four shares as the parts of four key poses. Runs are kept once made.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import { sharesOf } from '../../../../core/gw/recall.js';
import * as A from '../../../../core/gw/avalanche.js';

export const num = (v, d = 2) => fmt(v, d).replace('-', '−');
export const LENGTH = A.LENGTH;
const seen = new Map(); const once = (key, make) => { if (!seen.has(key)) seen.set(key, make()); return seen.get(key); };
export const REST = Object.freeze([3, 5]); const rest = (t) => (t > REST[0] && t < REST[1] ? 0 : 1);

/** The dance at a moment, as four shares. */
export const danceAt = (t, o) => once(`dance|${o?.speed ?? 1}|${o?.swing ?? 1}`, () => A.spot(o))(Math.max(0, Math.min(LENGTH, t)));

/**
 * A wheel: taught, and asked once. o: { K, speed, swing, law, rested, trials, slow, off (the second key goes off at this moment), slack (a lamp that fades slowly) }.
 * -> { K, xi, stills (shares), at(t) -> { Y (shares on the screen), loud (0..1), lit (0..1: the signal at each still), own (0..1: its part of what is on the screen) }, error, delay, late (how long after the runner a still is brightest) }
 */
export function wheel(o = {}) {
  return once(JSON.stringify(o), () => {
    const { K = 8, speed = 1, swing = 1, law = 'ratio', rested = false, trials = 12, slow = 1, off = null, slack = false } = o; const pattern = A.spot({ speed, swing });
    const m = A.train({ xi: LENGTH / K, law, trials, pattern, ...(rested ? { light: rest } : {}), ...(slack ? { fast: 1.5, G0: 0, G1: 0 } : {}) }); const p = A.play(m, { slow, ...(off === null ? {} : { gate: (t) => (t < off ? 1 : 0) }) });
    const [error, delay] = A.playError(p, m.xi, pattern); let top = 0; let late = 0; m.sig.forEach((s, q) => { if (s > top) { top = s; late = q * m.o.h; } });
    const sums = p.map(([, x]) => x.reduce((a, b) => a + b, 0)); const peak = Math.max(...sums); const wide = Math.round((0.5 * m.xi * slow) / m.o.h);
    const loud = (q) => { let most = 0; for (let j = Math.max(0, q - wide); j <= Math.min(sums.length - 1, q + wide); j += 1) most = Math.max(most, sums[j]); return most / peak; };
    const at = (t) => { const q = Math.max(0, Math.min(p.length - 1, Math.round(t / m.o.h))); return { Y: t < 0 || !(sums[q] > 0) ? null : sharesOf(p[q][1]), loud: t < 0 ? 0 : loud(q), lit: t < 0 ? m.z.map(() => 0) : p[q][2].map((s) => s / top), own: t < 0 || !(sums[q] > 0) ? m.z.map(() => 0) : p[q][3].map((v) => v / sums[q]) }; };
    return Object.freeze({ K: m.K, xi: m.xi, stills: m.z.map(sharesOf), size: m.z.map((z) => z.reduce((a, b) => a + b, 0)), at, error, delay, late, machine: m, played: p });
  });
}
/** The stills after n lessons. */
export const after = (n, K = 8) => wheel({ K, trials: n }).stills;
export const ERRORS = Object.freeze([4, 8, 16, 32].map((K) => wheel({ K }).error));
export const PERFECT = Object.freeze([4, 8, 16, 32].map((K) => A.perfect(LENGTH / K)[0]));
export const GREY = A.greyError();
export const SLACK = wheel({ slack: true }).error; export const QUICK = wheel({ speed: 2 }).error;
const quiet = (law) => { const p = wheel({ K: 16, law, rested: true }).played; return A.loudness(p, 3.8, 5) / A.loudness(p, 1, 2.8); };
export const NOISE = Object.freeze({ ratio: quiet('ratio'), free: quiet('free') });
/** The moments between which nine tenths of a still was taken, and a few between them. */
export function moments(o, k, n = 3) { const w = A.exposure(wheel(o).machine, k); const marks = Array.from({ length: n }, (_, i) => 0.05 + (0.9 * i) / (n - 1)); let c = 0; const out = []; for (const [t, q] of w) { c += q; while (out.length < n && c >= marks[out.length] - 1e-9) out.push(t); } return out; }
export const frameAt = A.frameAt;
