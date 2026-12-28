/**
 * Film c12, deep dive 3: "Scales, induced motion and the slow time course of capture" (plan: coverage/s4.json c12d3,
 * clusters ch08.K, N, O). It branches from the scene "plaid".
 *   multiple-scales  rain gauges of four widths under a squall: unweighted the widest always fills; capped to equal openings
 *                    and inhibited by the next wider, each prefers its own speed
 *   line-motion      wax beads along a thread melting outward from a candle: attention's gradient stalls at 1.354 cm;
 *                    induced motion is modulation (1.5 × 0 = 0)
 *   slow-time-1..3   an hourglass beside three stamped ribbons: capture needs cycles; Pack and Born's 170 ms; T = τL/(2r)
 * Every number is computed (js/core/cmrb/motion.js, c12-motion.js) and rounded half up; widths, trail, attention profile,
 * r and τ are ours; the times quoted from experiments are stated by the book.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import * as V from './c12-values.js';
import { floor, FY, ownSet as set, slateUp, rod, FT, cam, phonedAt, lab, win, every, grid, clamp01, mix, hash, arrows, curve } from './c12-kit.js';
import { board, hourglass } from '../../../../core/cinema/props.js';

const { f0, f1, f2, f3, ms } = V;
const M = V.M;
const MODEL = { up: 0.86 };
const RUNS = V.SCALE_RUNS; const WINNERS = RUNS.map((r) => V.WIDTHS[r.winner]);
const FR = V.FRONTS; const F20 = FR[2]; const F8 = FR[0];

/** One step of the slow-time scene: its beats (the set is shared). */
// Phone frames (look, span): the whole stand, the ribbons, the slate (legible: 0.15 x 390 / 5.6 > 9 px), the hourglass, the pen.
const SLOW_ALL = [[-0.25, 0.4, 0], 9.6]; const SLOW_RIB = [[-0.7, 0.2, 0], 8.4]; const SLOW_SLATE = [[-1.0, 2.5, 0], 5.6];
const SLOW_HG = [[3.6, -0.6, 0], 3.6]; const SLOW_PEN = [[-1.6, -2.5, 0], 5.0];
const SLOW_FRAMES = {
  1: [[0, ...SLOW_ALL], [9.6, ...SLOW_SLATE], [13.0, ...SLOW_RIB], [17.8, ...SLOW_SLATE], [21.4, ...SLOW_RIB], [25.6, ...SLOW_HG]],
  2: [[0, ...SLOW_ALL], [9.6, ...SLOW_SLATE], [13.0, ...SLOW_PEN], [17.8, ...SLOW_SLATE], [21.4, ...SLOW_ALL], [25.6, ...SLOW_PEN]],
  3: [[0, ...SLOW_ALL], [9.6, ...SLOW_SLATE], [13.0, ...SLOW_RIB], [17.8, ...SLOW_SLATE], [21.4, ...SLOW_RIB], [25.6, ...SLOW_ALL]],
};
const slowScene = (k, title, beats) => ({
  id: `slow-time-${k}`, dur: 30, title, beats,
  camera: phonedAt([cam(0, [0.0, 1.0, 10.2], [0.0, 0.0, 0], 10), cam(30, [0.4, 1.1, 10.2], [0.2, 0.0, 0], 10)], SLOW_FRAMES[k]),
  shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.3 }, { at: 17.4, dur: 1.2, stagger: 0.3 }],
  model: { text: `our toy: r = ${V.FRONT.r} unit per end per cycle, τ = ${ms(V.FRONT.tau, 0)} ms`, ...MODEL },
});

export const PLAY = Object.freeze({
  id: 'c12d3',
  title: 'Scales, induced motion and the slow time course of capture',
  scenes: [
    {
      id: 'multiple-scales', dur: 36, title: 'Rain gauges under a squall',
      beats: [
        { at: 0.4, say: 'Short-range motion: under 15 arcmin and 100 ms. Long-range: degrees, half a second.' },
        { at: 4.6, say: 'Many scales watch the same motion; wider fields hold more inputs.' },
        { at: 8.8, say: `Unweighted, the widest never loses: at speed 8, ${RUNS[4].raw.map(f0).join(', ')}.` },
        { at: 13.0, say: 'Cap them: weight each input 1/n, an equal total per scale.' },
        { at: 17.2, say: 'Now a wide field needs more of its inputs active to fire.' },
        { at: 21.4, say: 'Let each scale be inhibited by the next wider one.' },
        { at: 25.6, say: `Speeds ${V.SPEEDS.join(', ')}: winners ${WINNERS.join(', ')} wide.` },
        { at: 30.0, say: 'MT is binocular and speed-tuned: the long-range filter\'s earliest home.' },
      ],
      // phone: the gauges with the slate above them (0.17 x 390 / 7.0 > 9 px), then the two lenses
      camera: phonedAt([cam(0, [0.0, 1.0, 10.0], [0.0, 0.0, 0], 10), cam(36, [0.4, 1.2, 10.2], [0.2, 0.0, 0], 10)], [[0, [-0.05, 0.6, 0], 7.0], [30.8, [3.75, 0.9, 0], 3.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.2, stagger: 0.3 }, { at: 21.6, dur: 1.2, stagger: 0.3 }, { at: 30.2, dur: 1.2, stagger: 0.3 }],
      model: { text: `our scales: widths ${V.WIDTHS.join(', ')}, trail p = ${V.TRAIL}`, ...MODEL },
    },
    {
      id: 'line-motion', dur: 36, title: 'Wax beads by a candle',
      beats: [
        { at: 0.4, say: 'A cue dot flashes, then a bar: it seems to grow from the dot.' },
        { at: 4.6, say: 'Our toy: input 0.6 everywhere, attention 0.5 e^(−x²/2) around the cue.' },
        { at: 8.8, say: 'Each cell integrates dv/dt = −v + 0.6 + a(x) toward threshold 0.8.' },
        { at: 13.0, say: `It fires only where a(x) > 0.2: within ${f3(V.LINE.reach)} cm of the cue.` },
        { at: 17.2, say: `Times ${V.LINE_T.slice(0, 3).map(f3).join(', ')} at 0, 0.5, 1 cm; at 1.5 cm, never.` },
        { at: 21.4, say: 'The spotlight alone stalls; spread along the grouped bar finishes it.' },
        { at: 25.6, say: `Induced motion: 1.5 × 0 = ${f1(V.INDUCED[0])}, but 1.5 × 0.4 = ${f1(V.INDUCED[1])}.` },
        { at: 30.0, say: 'Attention can lift a dot, never paint the empty space beside it.' },
      ],
      // phone: the rack; the slate (0.14 x 390 / 5.4 > 9 px) when its lines arrive; the beads near the cue; the whole set
      camera: phonedAt([cam(0, [0.0, 0.8, 9.6], [0.0, -0.1, 0]), cam(36, [0.5, 0.9, 9.8], [0.3, -0.1, 0])],
        [[0, [-0.2, 0.0, 0], 7.6], [8.8, [0.6, 2.0, -0.4], 4.4], [13.0, [-1.4, 0.0, 0], 5.0], [14.8, [0.6, 2.0, -0.4], 4.4], [21.4, [-0.2, 0.0, 0], 7.6], [25.6, [0.6, 2.0, -0.4], 4.4], [30.0, [0.8, 0.2, 0], 9.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.3 }, { at: 21.6, dur: 1.2, stagger: 0.3 }, { at: 25.8, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our toy: L = 0.6, a = 0.5 e^(−x²/2), threshold 0.8', ...MODEL },
    },
    slowScene(1, 'An hourglass and three ribbons', [
      { at: 0.4, say: 'Feature tracking takes far longer than detecting that something moved.' },
      { at: 4.6, say: 'Castet\'s lines were shown for 167 ms; plaids shift over 60 to 150 ms.' },
      { at: 8.8, say: 'A single feedforward sweep would finish in tens of milliseconds.' },
      { at: 13.0, say: 'A loop must cycle, each pass capturing a little more.' },
      { at: 17.2, say: `At 167 ms our ends have captured ${f2(F20.perEnd)} units each.` },
      { at: 21.4, say: `The 8-unit line is done; the 20-unit line keeps ${f1(F20.uncaptured)} at its middle.` },
      { at: 25.6, say: 'Counted pinches become a stream: capture is continuous in the brain.' },
    ]),
    slowScene(2, 'The pen of pursuit', [
      { at: 0.4, say: 'Pack and Born recorded MT cells in alert macaques.' },
      { at: 4.6, say: 'At first the cells answer the perpendicular, the aperture\'s reading.' },
      { at: 8.8, say: 'Over about 170 ms they swing to the true direction.' },
      { at: 13.0, say: 'Early pursuit eye movements err the same way, then correct.' },
      { at: 17.2, say: 'Chey, Grossberg and Mingolla\'s earlier simulation maps to about 170 ms too.' },
      { at: 21.4, say: 'The same loop explains the slowness and its time course.' },
      { at: 25.6, say: 'Prediction first, data later: the shift was simulated before it was seen.' },
    ]),
    slowScene(3, 'How capture time should scale', [
      { at: 0.4, say: 'How long should capture take?' },
      { at: 4.6, say: 'Each cycle of length τ captures r more from each end.' },
      { at: 8.8, say: 'So a line of length L is done at T = τL/(2r).' },
      { at: 13.0, say: `L = 8: ${ms(F8.done, 0)} ms. L = 20: ${ms(F20.done, 0)} ms. Linear in length.` },
      { at: 17.2, say: 'Larger receptive fields give larger r: faster capture.' },
      { at: 21.4, say: 'Slower cycles, larger τ: slower capture, in proportion.' },
      { at: 25.6, say: 'Testable: capture time should grow with length, shrink with field size.' },
    ]),
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 8 (Chey, Grossberg and Mingolla 1997, 1998; Castet and colleagues 1993; Pack and Born 2001); on Wikipedia, Line-motion illusion (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Motion_perception',
  note: 'Our own drawings. The scale model, the attention profile and the capture rate are our constructions of the stated principles, labelled ours; the experimental times are quoted as the book states them.',
});

export const ANCHORS = Object.freeze({
  domain: 'Weather and wax',
  anchors: Object.freeze([
    Object.freeze({ noun: 'funnel', shares: 'scales a wide catch down to one outlet' }),
    Object.freeze({ noun: 'candle', shares: 'warms most near its flame, less farther off' }),
    Object.freeze({ noun: 'sand', shares: 'falls a pinch at a time through a neck' }),
  ]),
});

export const CAST = Object.freeze([
  part('equal total weight per scale', 'funnel', 'brass', 'multiple-scales',
    'normalized a_s = min(n_s, vp)/n_s; out_s = [a_s − a_(s+1)]+ peaks at the preferred speed n_s/p', 'brass funnel caps that scale every gauge to the same opening, so each overflows for its own squall',
    'c12d3.scales', 'Gauges keep everything they catch; cells leak and compete, as the two competitive stages show.'),
  part('attention\'s gradient', 'candle', 'wax', 'line-motion',
    'v → L + a(x) crosses θ only where a(x) > θ − L, at time −ln(1 − θ/(L + a(x)))', 'wax beads melting in order of distance from a candle flame, stalling where its warmth runs out',
    'c12d3.line', 'A candle would warm the bare thread too; attention multiplies what is there and leaves empty space empty.'),
  part('capture takes cycles', 'sand', 'sand', 'slow-time-1',
    'each cycle τ adds r per end: captured min(L/2, rt/τ) per end, uncaptured L − 2 × that', 'an hourglass whose pinches of sand mark the stamp\'s presses along three ribbons',
    'c12d3.front', 'Sand falls in counted pinches; the loop runs continuously, so the front moves smoothly.'),
  part('the ribbon of capture', 'ribbon', 'chalk', 'slow-time-2',
    'capture finishes at T = τL/(2r): linear in length, inverse in r', 'three chalk ribbons of different lengths whose middles turn gold last',
    'c12d3.ribbon', 'A ribbon is one strip; in MT the captured direction spreads through a population of cells.'),
]);

const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** The line-motion cell dx/dt = -x + v from rest, RK4 (step 0.001, up to 30): the time it first reaches θ, or Infinity. */
function meltTime(v, theta = 0.8) {
  const dt = 0.001; let x = 0; const d = (y) => -y + v;
  for (let s = 0; s < 30000; s += 1) {
    const k1 = d(x); const k2 = d(x + 0.5 * dt * k1); const k3 = d(x + 0.5 * dt * k2); const k4 = d(x + dt * k3); const nx = x + (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    if (nx >= theta) return s * dt + (dt * (theta - x)) / (nx - x);
    x = nx;
  }
  return Infinity;
}
/**
 * Capture on a line of L units simulated by the MT- to MSTv loop (motion.capture on L + 2 positions, its two ends seeded with
 * the true direction): the uncaptured length after each cycle, the cycle count, against captureFront with r = 1 per cycle.
 */
function frontFault(L, { gain = 1.5, theta = 45, tau = 0.02, front = (t) => M.captureFront({ L, r: 1, tau, t }) } = {}) {
  const run = M.capture({ n: L + 2, thetaDeg: theta, gain });
  for (let k = 0; k < run.captured.length; k += 1) { const f = front(k * tau); if (!near(f.uncaptured, L + 2 - run.captured[k], 1e-9)) return `cycle ${k}: closed form ${f.uncaptured}, loop ${L + 2 - run.captured[k]}`; }
  return near(front(0).done, run.cycles * tau, 1e-12) ? '' : `done at ${front(0).done}, loop after ${run.cycles} cycles`;
}
export const PROOFS = Object.freeze({
  'c12d3.scales': P('The caps make each gauge prefer its own squall: unweighted, the widest scale is never below a narrower one at any speed; weighted 1/n, every competitive output except the widest rises up to v = n/p and falls after it (a single peak at its preferred speed), and the winner widens as the speed grows.',
    () => every(grid([0.25, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12], [1, 2]), ([v, p]) => {
      const W = [1, 2, 4, 8]; const r = V.C.scaleResponses({ widths: W, p, v });
      for (let i = 0; i < W.length - 1; i += 1) if (r.raw[W.length - 1] < r.raw[i] - 1e-12) return 'the widest lost unweighted';
      for (let i = 0; i < W.length - 1; i += 1) {
        const pref = W[i] / p; const up = V.C.scaleResponses({ widths: W, p, v: v * 1.1 }).out[i];
        if (v * 1.1 <= pref && !(up > r.out[i] - 1e-12)) return `scale ${W[i]} fell before its preferred speed`;
        if (v >= pref && !(up < r.out[i] + 1e-12)) return `scale ${W[i]} rose past its preferred speed`;
      }
      const faster = V.C.scaleResponses({ widths: W, p, v: v * 2 });
      if (faster.winner < r.winner) return 'the winner narrowed at a higher speed';
      return true;
    })),
  'c12d3.line': P('The melt stalls where the candle\'s warmth runs out: for twenty places from 0 to 4 cm (either side) the cell dx/dt = −x + L + a(x) (L = 0.6, a the cue\'s Gaussian warmth) integrated by RK4 from rest reaches θ = 0.8 exactly where lineMotion says it fires, at its time −ln(1 − θ/(L + a(x))) (to 1e-6), and only inside the printed reach √(2 ln(amp/(θ − L))); the simulated time grows with distance; and a cell driven through attention\'s gain settles at modulate\'s value, 0 when there is nothing to amplify. Negative control: an additive attention signal (0 + 0.4) lights empty space, which the zero check rejects.',
    () => control(every([0, 0.2, 0.4, 0.6, 0.8, 1, 1.1, 1.2, 1.3, 1.35, 1.36, 1.4, 1.5, 1.7, 2, 2.5, 3, 4, -0.5, -1.36], (x) => {
      const lm = M.lineMotion({ L: 0.6 }); const a = 0.5 * Math.exp(-(x * x) / 2); const t = meltTime(0.6 + a);
      if (Number.isFinite(t) !== Number.isFinite(lm.time(x))) return `simulated ${t}, lineMotion ${lm.time(x)}`;
      if (Number.isFinite(t) && Math.abs(t - lm.time(x)) > 1e-6) return `time ${t} against ${lm.time(x)}`;
      if ((Math.abs(x) < lm.reach) !== Number.isFinite(t)) return 'reach and firing disagree';
      if (Number.isFinite(t) && Math.abs(x) + 0.05 < lm.reach && !(meltTime(0.6 + 0.5 * Math.exp(-((Math.abs(x) + 0.05) ** 2) / 2)) > t)) return 'time did not grow with distance';
      const d = Math.abs(x) < 1 ? 0 : 0.4; let cell = 0; for (let s = 0; s < 30000; s += 1) cell += 0.001 * (-cell + M.modulate(1.5, d));
      return Math.abs(cell - 1.5 * d) < 1e-9 && (d > 0 || cell === 0) ? true : `attention cell ${cell}`;
    }), () => { let y = 0; for (let s = 0; s < 30000; s += 1) y += 0.001 * (-y + 0 + 0.4); return Math.abs(y) > 1e-9; }, 'additive attention'),
  ),
  'c12d3.front': P('Sand marks the cycles: on lines of 6 to 20 units the MT- to MSTv loop (motion.capture on L + 2 positions, our toy) leaves, after each cycle k, exactly the uncaptured middle captureFront gives for r = 1 unit per cycle at t = kτ (L − 2 min(L/2, k)), finishing after exactly L/2 cycles = τL/(2r); and the film\'s printed middle at 167 ms (τ = 20 ms) lies between the loop\'s after 8 and after 9 cycles. Negative control: a front advancing from one end only (L − min(L, k)) disagrees with the loop, which the same check rejects.',
    () => control(every(grid([6, 8, 10, 14, 16, 20], [1.5, 2], [30, 45]), ([L, gain, theta]) => {
      const f = frontFault(L, { gain, theta }); if (f) return f;
      const printed = V.FRONTS.find((r) => r.L === L); if (!printed) return true;
      const run = M.capture({ n: L + 2, thetaDeg: theta, gain }); const after = (k) => L + 2 - run.captured[Math.min(k, run.captured.length - 1)];
      return printed.uncaptured <= after(8) + 1e-12 && printed.uncaptured >= after(9) - 1e-12 ? true : `printed ${printed.uncaptured} outside the loop's ${after(8)} to ${after(9)}`;
    }), () => frontFault(14, { front: (t) => { const k = t / 0.02; return { uncaptured: Math.max(0, 14 - k), done: 14 * 0.02 }; } }) !== '', 'a one-ended front'),
  ),
  'c12d3.ribbon': P('Capture time is linear in length and in τ: on lines of 4 to 20 units the MT- to MSTv loop (motion.capture, our toy, which advances r = 1 unit per cycle from each end) finishes after exactly L/2 cycles, so with cycles of τ = 10 or 20 ms its capture time equals T(L) = τL/(2r) and a line twice as long takes exactly twice the cycles. The inverse dependence on r is the closed form\'s alone: our loop does not vary r. Negative control: the one-ended time τL/r disagrees with the loop, which the same check rejects.',
    () => control(every(grid([4, 6, 8, 10, 14, 20], [0.01, 0.02], [1.5, 2]), ([L, tau, gain]) => {
      const one = M.capture({ n: L + 2, gain }); const two = M.capture({ n: 2 * L + 2, gain });
      if (!near(M.captureFront({ L, r: 1, tau, t: 0 }).done, one.cycles * tau, 1e-12)) return `T ${M.captureFront({ L, r: 1, tau, t: 0 }).done} against the loop's ${one.cycles * tau}`;
      return two.cycles === 2 * one.cycles ? true : `${two.cycles} cycles for 2L against ${one.cycles}`;
    }), () => !near((0.02 * 14) / 1, M.capture({ n: 16 }).cycles * 0.02, 1e-12), 'the one-ended time'),
  ),
});

// =============================================== multiple scales =========================================================
const GXS = [-3.2, -1.9, -0.3, 1.9]; const GW = [0.3, 0.5, 0.8, 1.3]; const GH = 1.6; const GB = FY;
const speedAt = (l) => V.SPEEDS[Math.floor(clamp01((l - 25.6) / 4.39) * 4.999)] ?? 2;
const levels = (l) => {
  const v = l < 25.6 ? 8 : speedAt(l); const r = V.C.scaleResponses({ widths: V.WIDTHS, p: V.TRAIL, v });
  if (l < 13.0) return { v, h: r.raw.map((k) => k / 8) };
  if (l < 21.4) return { v, h: r.norm };
  return { v, h: r.out.map((o) => o * 1.6) };
};
const scalesSet = set('ms', (l) => {
  const { v, h } = levels(l); const sq = ((l * 0.6 * Math.max(1, v / 4)) % 9) - 4.5;
  return [
    floor('ms-floor', { size: [12, 0.06, 5] }),
    { id: 'ms-ledge', kind: 'slab', material: 'stone', channel: 1, tint: '#6a6158', pos: [-0.45, GB + 0.06, 0], size: [6.2, 0.12, 1.2], g: 120 },
    // each gauge is one object: its glass, the water it holds and its brass funnel cap
    ...GXS.flatMap((x, i) => [
      { id: `ms-g${i}-glass`, kind: 'slab', material: 'glass', channel: 1, pos: [x, GB + 0.12 + GH / 2, 0], size: [GW[i], GH, 0.5], g: 80, k: 0.4 },
      { id: `ms-g${i}-water`, kind: 'slab', material: 'ice', channel: 2, tint: '#7fb6d8', pos: [x, GB + 0.12 + Math.max(0.03, clamp01(h[i]) * GH) / 2, 0], size: [GW[i] - 0.06, Math.max(0.03, clamp01(h[i]) * GH), 0.44], g: 60 },
      { id: `ms-g${i}-cap`, kind: 'bowl', material: 'brass', channel: 3, pos: [x, GB + GH + 0.45, 0], radius: GW[i] / 2 + 0.08, depth: 0.25, g: 60, from: 1 },
    ]),
    { id: 'ms-squall', kind: 'cloud', material: 'smoke', body: false, g: 500, k: 0.7, points: (j) => [-2.3 + (hash(j, 3) - 0.5) * 2.4, 2.4 + hash(j, 5) * 0.5, (hash(j, 7) - 0.5) * 0.8] },
    { id: 'ms-rain', kind: 'tubes', material: 'thread', channel: 2, tint: '#9bc7e6', paths: Array.from({ length: 8 }, (_, k) => [[sq + k * 0.2 - 0.7, 2.3, 0.2], [sq + k * 0.2 - 0.8, GB + GH + 0.6, 0.2]]), thick: 0.008, g: 60, float: 'rain falling from the squall' },
    // the twin lenses (dichoptic apparent motion), each on its iron rod
    { id: 'ms-eyeL-lens', kind: 'lens', material: 'glass', channel: 1, pos: [3.4, 1.0, 0], radius: 0.3, thick: 0.08, g: 60, from: 3 },
    ...rod('ms-eyeL', [3.4, 0.71, -0.02], { from: 3 }),
    { id: 'ms-eyeR-lens', kind: 'lens', material: 'glass', channel: 1, pos: [4.1, 1.0, 0], radius: 0.3, thick: 0.08, g: 60, from: 3 },
    ...rod('ms-eyeR', [4.1, 0.71, -0.02], { from: 3 }),
    { id: 'ms-glow', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffd27a', radius: 0.07, points: [[mix(3.4, 4.1, (l * 0.7) % 1), 1.0, 0.12]], g: 20, from: 3, float: 'the motion seen between the two eyes\' views: a percept, not a thing' },
    ...slateUp('ms-slate', [1.0, 2.35, -0.8], [
      { text: 'kₛ = min(nₛ, v p)', from: 0 },
      { text: 'aₛ = kₛ / nₛ   (equal total weight)', from: 1 },
      { text: 'outₛ = [aₛ − aₛ₊₁]⁺,  prefers v = nₛ / p', from: 2 },
    ], { h: 0.17 }),
  ];
}, (l, end) => {
  const { v, h } = levels(l);
  return [
    ...GXS.map((x, i) => lab(`n${i}`, `n = ${V.WIDTHS[i]}: ${f2(l < 13 ? h[i] * 8 : l < 21.4 ? h[i] : h[i] / 1.6)}`, [x, GB + 0.12 + GH + 0.75 + 0.38 * (i % 2), 0.3], { tone: 'light', size: 'xs', alpha: end(1.0 + 0.2 * i) })),
    lab('v', `squall speed v = ${v} · ${l < 13 ? 'unweighted' : l < 21.4 ? 'capped (1/n)' : 'capped and competing'}`, [-0.5, 3.3, 0], { tone: 'gold', size: 'sm', alpha: end(8.8) }),
    lab('brk', 'gauges keep what they catch; cells leak and compete', [-0.5, GB - 0.3, 0.8], { tone: 'dim', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
    lab('mt', 'Gengerelli 1948: one eye, then the other: motion between them', [3.75, 1.6, 0.3], { tone: 'dim', size: 'xs', alpha: end(30.4) }),
  ];
});

// =============================================== line motion =============================================================
const CX = -3.2; const XS = 1.6; // 1 cm = 1.6 world units from the candle
const BEADS = Array.from({ length: 16 }, (_, i) => i * 0.25);
const RACK0 = CX - 0.12; const RACK1 = CX + 4 * XS + 0.12; const FRX = 4.1; // the rack's posts; the sliding frame's centre
const lineSet = set('lm', (l) => {
  const tt = 3.2 * clamp01((l - 13.0) / 8); const spread = clamp01((l - 21.6) / 3.5);
  return [
    floor('lm-floor', { size: [12, 0.06, 5] }),
    { id: 'lm-candle', kind: 'bar', material: 'wax', channel: 2, tint: '#efe2c4', a: [CX - 0.5, FY, 0], b: [CX - 0.5, FY + 1.2, 0], thick: 0.1, g: 60 },
    { id: 'lm-fl', kind: 'cloud', material: 'fire', body: false, g: 200, k: 1.2, points: (j) => [CX - 0.5 + (hash(j, 3) - 0.5) * 0.1, FY + 1.25 + hash(j, 5) * 0.3, (hash(j, 7) - 0.5) * 0.1] },
    // a wooden rack: two posts carry the thread of beads and, below it, the ruler with its ticks
    ...[RACK0, RACK1].flatMap((x, i) => [
      { id: `lm-rack-post${'LR'[i]}`, kind: 'bar', material: 'wood', channel: 1, a: [x, FT, -0.08], b: [x, 0.32, -0.08], thick: 0.035, g: 18 },
      { id: `lm-rack-foot${'LR'[i]}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, FT + 0.025, -0.02], size: [0.1, 0.05, 0.5], g: 12 },
    ]),
    { id: 'lm-rack-thread', kind: 'tubes', material: 'thread', channel: 1, paths: [[[RACK0, 0.2, 0], [RACK1, 0.2, 0]]], thick: 0.012, g: 60 },
    ...BEADS.map((x, i) => {
      const t = M.lineMotion().time(x); const melted = Number.isFinite(t) ? tt >= t : spread * 4 >= x;
      return { id: `lm-b${i}`, kind: 'disc', material: 'wax', channel: 2, tint: melted ? '#f2c54a' : '#d8cbb0', pos: [CX + x * XS, 0.2, 0.06], radius: melted ? 0.1 : 0.07, thick: 0.06, g: 30 };
    }),
    { id: 'lm-stall', kind: 'bar', material: 'rust', channel: 3, a: [CX + V.LINE.reach * XS, -0.2, 0.05], b: [CX + V.LINE.reach * XS, 0.6, 0.05], thick: 0.015, g: 20, from: 1 },
    { id: 'lm-rack-ruler', kind: 'bar', material: 'chalk', channel: 1, a: [RACK0, -0.45, 0], b: [RACK1, -0.45, 0], thick: 0.02, g: 40 },
    ...[0, 1, 2, 3, 4].map((c) => ({ id: `lm-rack-t${c}`, kind: 'bar', material: 'chalk', channel: 1, a: [CX + c * XS, -0.55, 0.01], b: [CX + c * XS, -0.35, 0.01], thick: 0.012, g: 8 })),
    { ...curve('lm-a', (x) => 0.6 + 0.5 * Math.exp(-(x * x) / 2), { x0: 0, x1: 4, n: 40, map: (x, y) => [CX + x * XS, FY + y * 1.0, -0.3], material: 'brass', thick: 0.02, from: 1 }), float: 'a plotted profile: attention against distance from the cue' },
    { id: 'lm-th', kind: 'bar', material: 'chalk', channel: 2, a: [CX, FY + 0.8, -0.3], b: [CX + 4 * XS, FY + 0.8, -0.3], thick: 0.01, g: 30, from: 1, float: 'the threshold line of the plotted profile' },
    // induced motion: a dot on a frame sliding along a rail on two posts; the gain multiplies the dot and leaves the paper blank
    { id: 'lm-frame', kind: 'slab', material: 'stone', channel: 1, tint: '#cfc8b8', pos: [FRX + 0.3 * Math.sin(l), 1.65, -0.4], size: [1.4, 0.9, 0.04], g: 60, from: 3 },
    { id: 'lm-rail-bar', kind: 'bar', material: 'wood', channel: 1, a: [FRX - 0.95, 1.175, -0.4], b: [FRX + 0.95, 1.175, -0.4], thick: 0.025, g: 20, from: 3 },
    ...[FRX - 0.95, FRX + 0.95].flatMap((x, i) => [
      { id: `lm-rail-post${'LR'[i]}`, kind: 'bar', material: 'wood', channel: 1, a: [x, FT, -0.46], b: [x, 1.2, -0.46], thick: 0.035, g: 18, from: 3 },
      { id: `lm-rail-foot${'LR'[i]}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, FT + 0.025, -0.4], size: [0.1, 0.05, 0.4], g: 12, from: 3 },
    ]),
    { id: 'lm-dot', kind: 'cloud', material: 'salt', body: false, g: 160, k: 1.2, from: 3, points: (j) => [FRX + 0.3 * Math.sin(l) + (hash(j, 3) - 0.5) * 0.1, 1.65 + (hash(j, 5) - 0.5) * 0.1, -0.33] },
    ...slateUp('lm-slate', [0.6, 1.85, -0.8], [
      { text: 'dv/dt = −v + 0.6 + 0.5 exp(−x²/2);  θ = 0.8', from: 1 },
      { text: `reach √(2 ln 2.5) = ${f3(V.LINE.reach)} cm`, from: 1 },
      { text: `t = ${V.LINE_T.slice(0, 3).map(f3).join(', ')}, never`, from: 1 },
      { text: '(x = 0, 0.5, 1, 1.5)', from: 1 },
      { text: `gain × activity: 1.5 × 0 = ${f1(V.INDUCED[0])};  1.5 × 0.4 = ${f1(V.INDUCED[1])}`, from: 3 },
    ], { h: 0.14 }),
  ];
}, (l, end) => [
  lab('cue', 'cue dot', [CX - 0.5, FY + 1.8, 0.3], { tone: 'light', size: 'xs', alpha: end(1.0) }),
  lab('st', `the spotlight stalls at ${f3(V.LINE.reach)} cm`, [CX + V.LINE.reach * XS, 0.9, 0.3], { tone: 'ember', size: 'xs', alpha: end(13.4) }),
  lab('ru', '0 · 1 · 2 · 3 · 4 cm', [CX + 2 * XS, -0.78, 0.4], { tone: 'dim', size: 'xs', alpha: end(1.4) }),
  lab('gr', 'grouping spreads along the bar', [CX + 3 * XS, 0.5, 0.3], { tone: 'gold', size: 'xs', alpha: end(21.8) }),
  lab('brk', 'a candle would warm bare thread too; attention only multiplies', [0.6, -1.55, 1.0], { tone: 'dim', size: 'xs', alpha: end(30.2) }),
]);

// =============================================== slow time (three steps share one set) ==================================
const HGX = 3.6; const HGH = 2.2; // the hourglass's foot and height
const LENS = [8, 14, 20]; const RYS = [1.1, 0.2, -0.7]; const UX = 0.3; // world units per line unit
const tSlow = (l) => 0.167 * clamp01((l - 9.0) / 9.0);
function ribbons(id, t, { capturedTint = '#f2c54a' } = {}) {
  return LENS.flatMap((L, k) => {
    const f = M.captureFront({ L, ...V.FRONT, t }); const x0 = -L * UX / 2 - 0.6;
    const isCap = (i) => i < f.perEnd - 1e-9 || i >= L - f.perEnd + 1e-9;
    return [
      { id: `${id}-band${k}`, kind: 'band', material: 'chalk', channel: 1, tint: '#e9e1cf', path: [[x0 - 0.1, RYS[k], 0], [x0 + L * UX + 0.1, RYS[k], 0]], width: 0.38, g: 120 },
      ...arrows(`${id}-c${k}`, Array.from({ length: L }, (_, i) => i).filter(isCap).map((i) => ({ p: [x0 + (i + 0.15) * UX, RYS[k], 0.05], deg: 0, len: 0.2 })), { mat: 'brass', tint: capturedTint, g: 40 }),
      ...arrows(`${id}-u${k}`, Array.from({ length: L }, (_, i) => i).filter((i) => !isCap(i)).map((i) => ({ p: [x0 + (i + 0.3) * UX, RYS[k] + 0.08, 0.05], deg: -45, len: 0.18 })), { mat: 'chalk', tint: '#9a9080', g: 40 }),
    ];
  });
}
const slowSet = (step) => set(`st${step}`, (l) => {
  const t = tSlow(l); const shut = t >= 0.167 - 1e-9;
  return [
    floor(`st${step}-floor`, { size: [12, 0.06, 5] }),
    // the ribbons are pinned to a framed board on its own legs
    ...board(`st${step}-rib`, { pos: [-0.6, 0.2, -0.1], size: [6.6, 2.5], floorY: FT }).pieces,
    ...ribbons(`st${step}`, t),
    // the hourglass (props): the share of the 167 ms that has run is the share of its sand that has fallen
    ...hourglass(`st${step}-hg`, { foot: [HGX, FT, 0], height: HGH, done: t / 0.167 }).pieces,
    // the shutter that closes the view at 167 ms: an iron bar sliding down between two posts
    { id: `st${step}-gate-bar`, kind: 'slab', material: 'iron', channel: 3, pos: [-1.0, shut ? 2.0 : 3.0, 0.35], size: [7.4, 0.08, 0.06], g: 60, from: 1 },
    ...[-4.75, 2.75].map((x, i) => ({ id: `st${step}-gate-post${'LR'[i]}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FT, 0.35], b: [x, 3.15, 0.35], thick: 0.035, g: 20, from: 1 })),
    ...(step === 2 ? [curve('st2-pen', (x) => 0.4 * Math.exp(-x / 0.06) * Math.sin(x * 40) - 0.3 * Math.exp(-x / 0.08), { x0: 0, x1: 0.3, n: 40, map: (x, y) => [-3.6 + x * 12, -1.5 + y, 0.2], material: 'iron', thick: 0.015, from: 1 })] : []),
    ...slateUp(`st${step}-slate`, [-1.0, 2.55, -0.8], step === 1 ? [
      { text: `per end: min(L/2, r t/τ);  at 167 ms: ${f2(F20.perEnd)}`, from: 1 },
      { text: `uncaptured at 167 ms: ${FR.map((f) => f1(f.uncaptured)).join(', ')}  (L = ${LENS.join(', ')})`, from: 2 },
    ] : step === 2 ? [
      { text: 'MT: perpendicular first, true direction after ~170 ms', from: 1 },
      { text: 'pursuit errs early the same way (Pack and Born 2001)', from: 2 },
    ] : [
      { text: 'T = τ L / (2 r)', from: 1 },
      { text: `L = ${LENS.join(', ')}:  T = ${FR.map((f) => ms(f.done, 0)).join(', ')} ms`, from: 2 },
    ], { h: 0.15 }),
  ];
}, (l, end) => {
  const t = tSlow(l);
  return [
    lab('t', `t = ${ms(t, 0)} ms`, [HGX, FT + HGH + 0.3, 0.3], { tone: 'gold', size: 'sm', alpha: end(9.2) }),
    ...LENS.map((L, k) => lab(`L${k}`, `L = ${L}`, [-L * UX / 2 - 1.3, RYS[k], 0.3], { tone: 'light', size: 'xs', alpha: end(1.0 + 0.2 * k) })),
    lab('brk', step === 1 ? 'pinches are counted; the loop runs continuously' : step === 2 ? 'a pen trace: early pursuit (our sketch of the stated finding)' : 'larger fields, larger r; slower cycles, larger τ', [-1.0, -1.45, 1.0], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
  ];
});

const SETS = Object.freeze({ 'multiple-scales': scalesSet, 'line-motion': lineSet, 'slow-time-1': slowSet(1), 'slow-time-2': slowSet(2), 'slow-time-3': slowSet(3) });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
