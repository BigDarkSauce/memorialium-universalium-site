/**
 * Station c18 of Conscious Mind, Resonant Brain (book `cmrb`), "From knowing to feeling" (Chapter 13): the computations its
 * films need that js/core/cmrb/cogem.js, dipole.js and gate.js do not already give. Every parameter here is ours (the chapter
 * prints the outstar, transmitter and dipole laws, but no circuit below with numbers), and the films label each so.
 *
 *   blockingEquilibrium()  the closed form of cogem.js blockingRun's rest point: c w x1^2 + (3 - c w) x1 - 1 = 0,
 *                          x2 = 1/(3 + c w x1); c = 4, w = 1 gives (1 + sqrt 17)/8 = 0.640 and 0.180 (ch13.C, G, I)
 *   isiRun(), isiCurve()   the ISI inverted-U (ch13.D.2, G.3) [toy]: a CS and a US cell compete by faster-than-linear
 *                          recurrent shunting; the US alone is amplified through its innate drive loop; the CS learns while it
 *                          is above its sampling threshold and the drive is active. Zero ISI: the US blocks the CS; long ISI:
 *                          the CS has habituated and faded; a short positive ISI learns best
 *   unblocking()           equal novelty, opposite sign (ch13.F.1): a dipole equilibrated to shock J meets J + dJ or J - dJ
 *                          (dipole.js jump); a rise adds fear; a fall rebounds into relief iff dJ > J A/(A + I)
 *   saturation()           why raw traces would saturate and READ's net traces cannot (ch13.S.1-S.2) [toy]
 *   hysteresis()           READ's stable baseline with rapid switching (ch13.R.3) [toy]: a recurrent opponent pair stores its
 *                          state; a small distraction cannot topple it, a large one flips it into an equally stable state
 *   reconsolidate()        a recalled affective trace is labile while READ's read-in channel is open (ch13.T.1-T.2) [toy]
 *   hearth()               the station's hold: pairing (cogem.js), sating, the shock's relief rebound and the novelty
 *                          rebound (dipole.js), on one house
 *
 * Pure: no DOM, no clock, no randomness. The ODEs are integrated by fixed-step RK4 (signal.js) and cached by argument.
 */
import { rk4 } from './signal.js';
import { jump, steady, noveltyRebound } from './dipole.js';
import { pairing, readTeach } from './cogem.js';

const pos = (x) => Math.max(x, 0);
const cache = new Map();
function cached(key, make) {
  if (cache.has(key)) return cache.get(key);
  const v = make();
  if (cache.size >= 96) cache.delete(cache.keys().next().value);
  cache.set(key, v);
  return v;
}

// --- blocking by limited capacity plus feedback (closed form) ------------------------------------------------------------

/**
 * Rest point of the blocking loop of cogem.js blockingRun (A = B = 1, equal inputs 1, the conditioned cue's incentive gain c and
 * its conditioned reinforcer weight w; the drive d settles at w x1). Setting dx1/dt = 0 with d = w x1:
 * x1 (3 + c w x1) = 1 + c w x1, i.e. c w x1^2 + (3 - c w) x1 - 1 = 0; and x2 = 1/(3 + c w x1).
 * With no feedback (c w = 0) both cues share 1/3.
 * @param {{ c?: number, w?: number }} [o] @returns {{ x1: number, x2: number, d: number, k: number }} k = c w
 */
export function blockingEquilibrium({ c = 4, w = 1 } = {}) {
  const k = c * w;
  if (!(k >= 0) || !Number.isFinite(k)) throw new RangeError(`blockingEquilibrium: c w must be a non-negative number (got ${k})`);
  const x1 = k === 0 ? 1 / 3 : ((k - 3) + Math.sqrt((3 - k) ** 2 + 4 * k)) / (2 * k);
  return { x1, x2: 1 / (3 + k * x1), d: w * x1, k };
}

// --- the ISI inverted-U [toy] ---------------------------------------------------------------------------------------------

/**
 * [ours] Parameters of the ISI toy: US duration Du, the US's innate incentive gain c, the faster-than-linear competition g x^2,
 * self-excitation h x^2, sampling threshold G, the CS input's habituation (recovery a, depletion k), learning rate, step.
 */
export const ISI = Object.freeze({ Du: 1, c: 4, g: 16, h: 2, G: 0.2, a: 0.15, k: 0.6, rate: 100, dt: 0.01 });

/**
 * One delay-conditioning trial at an interstimulus interval (ch13.D.2, G.3) [toy]: the CS is on from 0 to isi + Du, the US
 * from isi to isi + Du; the trial runs one more time unit.
 *   dxc/dt = -xc + (1 - xc)(Ic y + h xc^2) - xc g xu^2
 *   dxu/dt = -xu + (1 - xu)(Iu + c d + h xu^2) - xu g xc^2
 *   dd/dt  = -d + xu                 (the US's innate drive loop; the novice CS has none)
 *   dy/dt  = a(1 - y) - k Ic y       (the CS input habituates while it lasts)
 *   dw/dt  = rate [xc - G]^+ d       (the CS samples the drive only while above its sampling threshold)
 * @param {number} isi @param {Partial<typeof ISI>} [p]
 * @returns {{ learn: number, dt: number, T: number, xc: Float64Array, xu: Float64Array, d: Float64Array, w: Float64Array }}
 */
export function isiRun(isi, p = {}) {
  const q = { ...ISI, ...p };
  if (!(isi >= 0) || !Number.isFinite(isi)) throw new RangeError(`isiRun: isi must be a non-negative number (got ${isi})`);
  return cached(JSON.stringify(['isi', isi, q]), () => {
    const T = isi + q.Du + 1; const steps = Math.round(T / q.dt);
    const on = (a, b, t) => (t >= a - 1e-9 && t < b - 1e-9 ? 1 : 0);
    const xc = new Float64Array(steps + 1); const xu = new Float64Array(steps + 1); const d = new Float64Array(steps + 1); const w = new Float64Array(steps + 1);
    let s = [0, 0, 0, 1, 0];
    const rec = (k) => { xc[k] = s[0]; xu[k] = s[1]; d[k] = s[2]; w[k] = s[4]; };
    rec(0);
    for (let n = 0; n < steps; n += 1) {
      const t = n * q.dt; const Ic = on(0, isi + q.Du, t); const Iu = on(isi, isi + q.Du, t);
      s = rk4((v, out) => {
        const [c0, u0, d0, y0] = v;
        out[0] = -c0 + (1 - c0) * (Ic * y0 + q.h * c0 * c0) - c0 * q.g * u0 * u0;
        out[1] = -u0 + (1 - u0) * (Iu + q.c * d0 + q.h * u0 * u0) - u0 * q.g * c0 * c0;
        out[2] = -d0 + u0;
        out[3] = q.a * (1 - y0) - q.k * Ic * y0;
        out[4] = q.rate * pos(c0 - q.G) * d0;
      }, s, q.dt, 1);
      rec(n + 1);
    }
    return Object.freeze({ learn: s[4], dt: q.dt, T, xc, xu, d, w });
  });
}

/** Learning at each ISI of a list (ch13.D.2). @param {number[]} isis @param {Partial<typeof ISI>} [p] @returns {number[]} */
export const isiCurve = (isis, p = {}) => isis.map((isi) => isiRun(isi, p).learn);

// --- unblocking: novelty against sign -------------------------------------------------------------------------------------

/**
 * A dipole equilibrated to tonic I and shock J meets a changed shock J + dJ (more) or J - dJ (less), equally novel (ch13.F.1).
 * Net ON just after the change (gates not yet moved): a rise always adds fear; a fall rebounds into relief exactly when
 * (J - dJ)(A + I) < I J, i.e. dJ > J A/(A + I).
 * @param {{ I?: number, J?: number, dJ?: number, A?: number, B?: number }} [o]
 * @returns {{ up: number, down: number, reliefIf: number }} reliefIf = J A/(A + I)
 */
export function unblocking({ I = 2, J = 2, dJ = 1, A = 1, B = 1 } = {}) {
  if (!(dJ > 0) || dJ > J) throw new RangeError(`unblocking: dJ must lie in (0, J] (got ${dJ})`);
  const before = { I, J };
  return {
    up: jump({ before, after: { I, J: J + dJ }, A, B }),
    down: jump({ before, after: { I, J: J - dJ }, A, B }),
    reliefIf: (J * A) / (A + I),
  };
}

// --- saturation and READ ------------------------------------------------------------------------------------------------

/**
 * Raw traces that only grow toward their ceiling 1 (w <- w + eta (1 - w) on each trial their channel is active) after a fear
 * phase and then a relief phase (ch13.S.1) [toy]: both end near the ceiling and read out an almost uniform pattern, which READ's
 * opponent competition turns into zero teaching (ch13.S.2): w = 1 - (1 - eta)^n.
 * @param {{ eta?: number, fear?: number, relief?: number }} [o]
 * @returns {{ fear: number, relief: number, teach: { on: number, off: number }, room: number }} room: the most either trace
 *   could still grow
 */
export function saturation({ eta = 0.3, fear = 10, relief = 10 } = {}) {
  const wF = 1 - (1 - eta) ** fear; const wR = 1 - (1 - eta) ** relief;
  return { fear: wF, relief: wR, teach: readTeach(wF, wR), room: Math.max(1 - wF, 1 - wR) };
}

/**
 * The READ circuit's recurrent opponent pair (ch13.R.3) [toy]: each channel excites itself through its loop and inhibits the
 * other, f(x) = x^2/(q^2 + x^2):
 *   dx1/dt = -x1 + (1 - x1)(I + J1 + h f(x1)) - x1 (J2 + k f(x2)), and symmetrically for x2.
 * An ON input (J1 = 1 for 3 time units) is stored; then a distraction delta enters the OFF channel for D time units; then
 * nothing for 8. A small distraction leaves the ON state; a large one flips it into an equally self-sustaining OFF state.
 * [ours] h = 3, k = 8, q = 0.3, I = 0.1, D = 2.
 * @param {{ delta: number, h?: number, k?: number, q?: number, I?: number, D?: number, dt?: number }} o
 * @returns {{ stored: number[], final: number[], toppled: boolean, dt: number, x1: Float64Array, x2: Float64Array,
 *   marks: { stored: number, on: number, off: number, end: number } }}
 */
export function hysteresis({ delta, h = 3, k = 8, q = 0.3, I = 0.1, D = 2, dt = 0.01 }) {
  if (!(delta >= 0)) throw new RangeError(`hysteresis: delta must be non-negative (got ${delta})`);
  return cached(JSON.stringify(['hyst', delta, h, k, q, I, D, dt]), () => {
    const f = (x) => (x > 0 ? (x * x) / (q * q + x * x) : 0);
    const der = (J1, J2) => (v, o) => {
      const [a, b] = v;
      o[0] = -a + (1 - a) * (I + J1 + h * f(a)) - a * (J2 + k * f(b));
      o[1] = -b + (1 - b) * (I + J2 + h * f(b)) - b * (J1 + k * f(a));
    };
    const legs = [[1, 0, 3], [0, 0, 5], [0, delta, D], [0, 0, 8]];
    const total = legs.reduce((s, l) => s + Math.round(l[2] / dt), 0);
    const x1 = new Float64Array(total + 1); const x2 = new Float64Array(total + 1);
    let s = [0, 0]; let at = 0; const ends = [];
    for (const [J1, J2, dur] of legs) {
      s = rk4(der(J1, J2), s, dt, Math.round(dur / dt), (v, kk) => { x1[at + kk] = v[0]; x2[at + kk] = v[1]; });
      at += Math.round(dur / dt); ends.push(at);
    }
    const stored = [x1[ends[1]], x2[ends[1]]]; const final = [s[0], s[1]];
    return Object.freeze({ stored, final, toppled: final[1] > final[0], dt, x1, x2, marks: { stored: ends[0] * dt, on: ends[1] * dt, off: ends[2] * dt, end: ends[3] * dt } });
  });
}

/**
 * A recalled affective memory in READ (ch13.T.1-T.2) [toy]. The trace pair w = [fear, relief] is read out by a probe; while the
 * read-in channel is open (reactivated, and the event arrives before `window` hours), each of `cycles` read-in cycles moves the
 * traces by eta toward READ's teaching signal (readTeach) of the read-out plus any new input. Extinction trials add rho to the
 * relief channel's activity, b + rho (1 - b); a protein-synthesis inhibitor blocks read-in, so the opened trace is not rewritten and fades by eta a cycle.
 * Unopened, or after the window, the trace is not touched; a net pattern recalled with no new input is rewritten unchanged.
 * [ours] window 4 h (the data: an infusion 6 h after reactivation left the memory intact), rho = 1, eta = 0.5, 6 cycles.
 * @param {{ w?: number[], reactivated?: boolean, at?: number, window?: number, event?: 'none'|'extinction'|'anisomycin',
 *   rho?: number, cycles?: number, eta?: number }} [o]
 * @returns {{ before: number[], after: number[], open: boolean, changed: boolean, history: number[][] }}
 */
export function reconsolidate({ w = [1, 0], reactivated = true, at = 0, window = 4, event = 'extinction', rho = 1, cycles = 6, eta = 0.5 } = {}) {
  let [a, b] = w; const history = [[a, b]];
  const open = reactivated && at < window;
  for (let n = 0; n < cycles; n += 1) {
    if (reactivated && (event !== 'anisomycin' || !open)) {
      const inR = open && event === 'extinction' ? rho : 0;
      const t = readTeach(a, b + inR * (1 - Math.min(b, 1))); // the relief channel's activity, bounded by 1
      a += eta * (t.on - a); b += eta * (t.off - b);
    } else if (open && event === 'anisomycin') { a *= 1 - eta; b *= 1 - eta; }
    history.push([a, b]);
  }
  const after = [a, b];
  return { before: [...w], after, open, changed: Math.abs(after[0] - w[0]) + Math.abs(after[1] - w[1]) > 1e-12, history };
}

// --- the hold: the hearth house ------------------------------------------------------------------------------------------

/**
 * The hearth house in one state (the station's hold): trials of pairing the bell with food and the hunger drive D
 * (cogem.js pairing: the table, an object-value cell, fires on the bell alone only if pairing taught the paths and the drive is
 * not sated); a shock J on the fear side of a dipole (I = 1, A = B = 1: fear ON, and the relief rebound when it is switched off);
 * and an arousal flood dI with the shock held (dipole.js noveltyRebound: positive only if dI > A).
 * @param {{ trials?: number, D?: number, J?: number, dI?: number, I?: number, A?: number, B?: number }} [o]
 */
export function hearth({ trials = 0, D = 1, J = 0, dI = 0, I = 1, A = 1, B = 1 } = {}) {
  const p = pairing({ trials: Math.round(trials), D });
  const d = J > 0 ? steady({ I, J, A, B }) : null;
  const novelty = J > 0 ? noveltyRebound({ I, J, dI, A, B }) : 0;
  return {
    pairing: p, table: p.fires[0], value: p.after.v, ov: p.after.ov[0], theta: p.theta,
    fear: d ? d.on : 0, relief: d ? d.rebound : 0, novelty, flips: J > 0 && novelty > 0, A,
  };
}

// --- lesson u18 additions: the macrocircuit's firing order, and a felt versus an unfelt emotion [toys, ours] -----------------

/**
 * The CogEM macrocircuit as a chain (ch13.A, lesson u18) [toy, ours]: after `trials` pairings (cogem.js pairing) the bell
 * alone starts the object category charging; each stage charges as x(t) = s (1 - e^-(t - t0)) from the moment the stage
 * before it fires, and fires on reaching its threshold, after tau = -ln(1 - theta/s) (never if s <= theta). Sources: object
 * s = 1; value s = D w (the conditioned reinforcer, gated by the drive); object-value s = 1 + z D w against pairing's theta
 * (polyvalent: object input alone only primes); action s = 1. [ours] stage threshold 0.5.
 * @param {{ trials?: number, D?: number, theta?: number }} [o]
 * @returns {{ stages: Array<{ id: 'object'|'value'|'ov'|'motor', s: number, theta: number, t: number|null }>, w: number, z: number }}
 */
export function cogemChain({ trials = 6, D = 1, theta = 0.5 } = {}) {
  const p = pairing({ trials, D });
  const w = p.w[0]; const z = p.z[0];
  const spec = [['object', 1, theta], ['value', D * w, theta], ['ov', 1 + z * D * w, p.theta], ['motor', 1, theta]];
  let t0 = 0; const stages = [];
  for (const [id, s, th] of spec) {
    const t = t0 === null || !(s > th) ? null : t0 - Math.log(1 - th / s);
    stages.push({ id, s, theta: th, t });
    t0 = t;
  }
  return { stages, w, z };
}

/**
 * A felt and an unfelt emotion (ch13.V, lesson u18) [toy, ours]: the bell alone after pairing. The value category (amygdala)
 * gets D w o from the object category o; the object-value cell (orbitofrontal) gets 1 + z v and is active at pairing's theta;
 * its feedback a [ov - theta]+ adds to the object category unless that path is cut. At rest
 * o = 1 + a [1 + z D w o - theta]+, so while the cell is active o = (1 + a (1 - theta))/(1 - a z D w). A cognitive-emotional
 * resonance (the conscious feeling of our toy) needs the cell active AND its feedback amplifying the object (o > 1); cut
 * feedback leaves a value response with no resonance; a sated drive leaves the cell below theta. [ours] a = 0.5.
 * @param {{ trials?: number, D?: number, cut?: boolean, a?: number }} [o]
 * @returns {{ object: number, value: number, ov: number, active: boolean, resonates: boolean, theta: number, w: number, z: number }}
 */
export function feeling({ trials = 6, D = 1, cut = false, a = 0.5 } = {}) {
  const p = pairing({ trials, D });
  const w = p.w[0]; const z = p.z[0]; const k = a * z * D * w;
  if (!cut && !(k < 1)) throw new RangeError(`feeling: the loop gain a z D w must stay below 1 (got ${k})`);
  let o = 1;
  if (!cut && 1 + z * D * w >= p.theta) o = (1 + a * (1 - p.theta)) / (1 - k);
  const value = D * w * o; const ov = 1 + z * value;
  const active = ov >= p.theta;
  return { object: o, value, ov, active, resonates: !cut && active && o > 1, theta: p.theta, w, z };
}
