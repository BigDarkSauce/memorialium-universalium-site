/**
 * The cell laws and the trace laws of Grossberg's works of 1964 to 1972, in one notation (pure; for the films of the book gw).
 * Study: docs/rebuild/grossberg-study/10-WAVE1-SYNTHESIS.md, sections 1.2 to 1.5. Works are named by their year and page there.
 *
 * One link runs from a sender to a receiver. s is the sender's activity one lag ago, x the receiver's activity now, z the
 * trace of the link. Every law says: grow while both are active, fade otherwise. The laws differ in the word "otherwise".
 *
 *   moments(s, x) -> { both, receiver, sender, silence }   the four moments at a link; they always add up to one
 *   family([a1, a2, a3])   1964, p. 122: the loss split into three moments, weighted: receiver alone, sender alone, silence
 *   LAWS, lawById(id)      sixteen laws: { id, year, says, bounded?, inhibit?, rests?, store?, dz(z, s, x, o), signal(z, i, s, o, Z) }
 *   held(law, o, z0, s, x, T)    the trace alone, both ends held still
 *   fadeOf(weights, s, x)        the share of the loss rate that acts, for the family: the exact course is e^(-u f t) with growth off
 *   run(law, o, z0, T, input)    a sender with two receivers, the lag, the cells and the traces, by Heun's method
 *   experiment(law, o)           eight lessons, then silence, sender alone, receiver alone, eight recalls, each from the lesson's end
 *   yearOf(weights)              which work of this wave has these weights, or null
 *
 * That the family of 1964 contains later laws is our reading: it needs equal rates of growth and loss, and its page does not
 * say so. Which work has the gated law first is open. Settings and the experiment are ours; no paper prints them.
 */
const pos = (v) => (v > 0 ? v : 0);
const over = (v, o) => pos(v - o.G);
/** Where an untaught trace stands in the experiment, so that all laws start alike. */
export const REST = 0.1;

export const moments = (s, x) => Object.freeze({ both: s * x, receiver: (1 - s) * x, sender: s * (1 - x), silence: (1 - s) * (1 - x) });

/** The share of the loss rate acting at (s, x) under three weights (receiver alone, sender alone, silence). */
export const fadeOf = ([a1, a2, a3], s, x) => { const m = moments(s, x); return a1 * m.receiver + a2 * m.sender + a3 * m.silence; };
/** The trace law of 1964, p. 122: growth into the room left, loss by the three weights. */
export const family = (weights) => (z, s, x, o) => o.v * (1 - z) * s * x - o.u * z * fadeOf(weights, s, x);

const free = (z, s, x, o) => o.v * s * x - o.u * z;
const freeOver = (z, s, x, o) => o.v * over(s, o) * x - o.u * z;
const itself = (z, i, s) => s * z[i];
const itselfOver = (z, i, s, o) => over(s, o) * z[i];
const byShare = (z, i, s) => (s * z[i]) / (z[0] + z[1]);
const firstLoss = family([0, 0, 1]);

const L = (id, year, says, rest) => Object.freeze({ id, year, says, ...rest });
export const LAWS = Object.freeze([
  L('64share', 1964, 'fades when both ends are idle; the share of the trace passes', { bounded: true, dz: firstLoss, signal: byShare }),
  L('64own', 1964, 'fades when both ends are idle; the trace itself passes', { bounded: true, dz: firstLoss, signal: itself }),
  L('64(1,1,1)', 1964, 'all three losses', { bounded: true, dz: family([1, 1, 1]), signal: itself }),
  L('64(0,1,0)', 1964, 'loss while the sender is active alone', { bounded: true, dz: family([0, 1, 0]), signal: itself }),
  L('64(1,0,0)', 1964, 'loss while the receiver is active alone', { bounded: true, dz: family([1, 0, 0]), signal: itself }),
  L('64spent', 1964, 'what is sent is taken from the trace', { bounded: true, dz: (z, s, x, o) => firstLoss(z, s, x, o) - o.spend * s * z, signal: itself }),
  // It loses only while the receiver is above its threshold and the sender below its own.
  L('64p305', 1964, 'the active receiver decides: growth if the sender is above its threshold, loss if below', { bounded: true,
    dz: (z, s, x, o) => over(x, o) * (o.v * (1 - z) * over(s, o) - o.v * z * pos(o.G - s)), signal: itself }),
  L('67ratio', 1967, 'fades always; the share passes', { dz: free, signal: byShare }),
  L('69ratio0', 1969, 'never fades; the share passes', { dz: (z, s, x, o) => o.v * s * x, signal: byShare }),
  L('69ratioG', 1969, 'fades always; a threshold on the sender; the share passes', { dz: freeOver, signal: (z, i, s, o) => (over(s, o) * z[i]) / (z[0] + z[1]) }),
  L('68plain', 1968, 'fades always; the trace itself passes', { dz: free, signal: itself }),
  L('69signed', 1969, 'fades always, to a rest value; thresholds at both ends; receivers inhibit each other', { inhibit: true, rests: true,
    dz: (z, s, x, o) => o.u * (REST - z) + o.v * over(s, o) * over(x, o), signal: (z, i, s, o) => over(s, o) * pos(z[i] - REST) }),
  L('69store', 1969, 'fades always, to a rest value; a store made from the trace is spent in its place', { store: true, rests: true,
    dz: (z, s, x, o) => o.u * (REST - z) + o.v * (1 - z) * over(s, o) * over(x, o), signal: (z, i, s, o, Z) => over(s, o) * pos(Z[i] - REST) }),
  L('70free', 1970, 'fades always; a threshold on the sender', { dz: freeOver, signal: itselfOver }),
  L('70gated', 1970, 'learns and fades only while the signal runs', { dz: (z, s, x, o) => over(s, o) * (o.v * x - o.u * z), signal: itselfOver }),
  L('71never', 1971, 'never fades; a threshold on the sender', { dz: (z, s, x, o) => o.v * over(s, o) * x, signal: itselfOver }),
]);
export function lawById(id) { const l = LAWS.find((q) => q.id === id); if (!l) throw new RangeError(`no law "${id}"`); return l; }

/** The settings of the experiment: decay a, coupling b, fading u, learning v, threshold G, lag tau, pulses of size J and length len, one every gap. */
export const BASE = Object.freeze({ a: 1, b: 0.8, u: 0.05, v: 0.5, G: 0.1, tau: 1, J: 2, len: 0.5, gap: 8, level: 0.5, spend: 0.3 });
export const LESSONS = 8; export const CALLS = 8; export const SILENCE = 40;
const H = 0.025; const RUNAWAY = 1e6;

/** The trace alone, sender and receiver held at s and x for T units (Heun's method). */
export function held(law, o, z0, s, x, T = SILENCE) {
  if (!(T >= 0) || !Number.isFinite(z0)) throw new RangeError('held needs a finite start and a time of zero or more');
  let z = z0;
  for (let m = 0; m < Math.round(T / H); m += 1) { const d = law.dz(z, s, x, o); z += 0.5 * H * (d + law.dz(z + H * d, s, x, o)); }
  return z;
}

/** Rates of the cells A, B, C, the traces AB and AC and their stores. */
function rates(law, o, q, lag, [IA, IB]) {
  const [xA, xB, xC, z1, z2, Z1, Z2] = q; const z = [z1, z2]; const Z = [Z1, Z2];
  const room = (x) => (law.bounded ? 1 - x : 1); const push = [0, 1].map((i) => o.b * law.signal(z, i, lag, o, Z));
  const [toB, toC] = law.inhibit ? [o.b * over(xC, o), o.b * over(xB, o)] : [0, 0];
  const store = (i) => (law.store ? 0.5 * (z[i] - Z[i]) - over(lag, o) * pos(Z[i] - REST) : 0);
  return [
    -o.a * xA + room(xA) * IA, -o.a * xB + room(xB) * (IB + push[0]) - toB, -o.a * xC + room(xC) * push[1] - toC,
    law.dz(z1, lag, pos(xB), o), law.dz(z2, lag, pos(xC), o), store(0), store(1),
  ];
}

/** One sender A, receivers B (taught) and C (never taught), for T units under input(t) = [to A, to B]; peaks: the tallest answer of B in each gap. */
export function run(law, o, z0, T, input) {
  const wait = Math.round(o.tau / H); const past = [0]; const N = Math.round(T / H); const every = Math.round(o.gap / H);
  let q = [0, 0, 0, z0[0], z0[1], z0[0], z0[1]]; let peak = 0; const peaks = [];
  const lagAt = (m, now) => (m < wait ? 0 : m === past.length ? now : past[m - wait]);
  for (let m = 0; m < N; m += 1) {
    past[m] = q[0];
    const d1 = rates(law, o, q, lagAt(m), input(m * H)); const p = q.map((v, i) => v + H * d1[i]);
    const next = m + 1 < wait ? 0 : wait === 0 ? p[0] : past[m + 1 - wait];
    const d2 = rates(law, o, p, next, input(m * H + H));
    q = q.map((v, i) => v + 0.5 * H * (d1[i] + d2[i])); peak = Math.max(peak, q[1]);
    if (!(Math.abs(q[1]) < RUNAWAY)) return { z: [Infinity, Infinity], peaks: [...peaks, Infinity], runaway: true };
    if ((m + 1) % every === 0) { peaks.push(peak); peak = 0; }
  }
  return { z: [q[3], q[4]], peaks, runaway: false };
}

export const share = ([p, q]) => (p + q > 0 ? p / (p + q) : NaN);
const pulse = (t, at, o) => (t >= at && t < at + o.len ? o.J : 0);

/** The small experiment. kept: the size of AB as a part of what the lessons left; share: AB against AC. */
export function experiment(law, o = BASE) {
  const lesson = run(law, o, [REST, REST], LESSONS * o.gap, (t) => { const c = t % o.gap; return [pulse(c, 0, o), pulse(c, o.tau, o)]; });
  if (lesson.runaway) return { runaway: true };
  const z = lesson.z;
  const above = (q) => (law.rests ? q.map((v) => pos(v - REST)) : q); // where an untaught trace is silent, only what stands above its rest value counts
  const line = (q) => ({ kept: above(q)[0] / above(z)[0], share: share(above(q)) });
  const alone = (s, x) => line([held(law, o, z[0], s, x), held(law, o, z[1], s, 0)]);
  const recall = run(law, o, z, CALLS * o.gap, (t) => [pulse(t % o.gap, 0, o), 0]);
  return {
    z, share: share(above(z)), silence: alone(0, 0), sender: alone(o.level, 0), receiver: alone(0, o.level),
    recall: line(recall.z), answers: [recall.peaks[0], recall.peaks.at(-1)], runaway: recall.runaway,
  };
}

/**
 * Whose law three weights are, by our reading at equal rates: 1964's own first law; free fading, used from 1967; fading gated by the
 * sender, a named type in 1970; no fading at all, in 1969 and 1971. We found no work of this wave built on any other choice of nought and one.
 * The years say where we read a law, not where it was first.
 */
export const WORKS = Object.freeze([
  Object.freeze({ weights: [0, 0, 1], id: 'first', year: '1964', name: 'fades when nobody speaks' }),
  Object.freeze({ weights: [1, 1, 1], id: 'free', year: '1967', name: 'fades always' }),
  Object.freeze({ weights: [0, 1, 0], id: 'gated', year: '1970', name: 'fades while the sender speaks alone' }),
  Object.freeze({ weights: [0, 0, 0], id: 'never', year: '1969', name: 'never fades' }),
]);
export const yearOf = (w) => WORKS.find((k) => k.weights.every((v, i) => v === w[i])) ?? null;
