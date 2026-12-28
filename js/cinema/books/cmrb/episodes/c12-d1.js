/**
 * Film c12, deep dive 1: "The G-wave, step by step: the 2K limit and the equal half-time" (plan: coverage/s4.json c12d1,
 * clusters ch08.F, G). It branches from the scene "formotion".
 *   simple-mechanisms-1  a wax column that rises while a flash lasts and fades after; the slip in Fig 8.18's timing
 *   simple-mechanisms-2  one dune alone: the bell only scales, its summit never moves
 *   simple-mechanisms-3  two dunes, one fading and one building: the summit glides (L = 1.5, K = 1)
 *   g-wave-1             Theorem 1 derived line by line: the bridge holds below 2K and breaks past it; the p. 329 slip
 *   g-wave-2             Theorem 2: the summit reaches L/2 when x0 = xL, whatever L and K; the printed formula's slip
 *   g-wave-3             nested widths meet only at 0, L/2 and L (against the book's "stay superimposed")
 * Every number is computed (js/core/cmrb/gwave.js, c12-motion.js) and rounded half up; τ, A, T and the widths are ours.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import * as V from './c12-values.js';
import { floor, strike, FY, ownSet as set, lab, win, every, grid, clamp01, mix, dune, ridge, gw, needle, arrow, curve, trace, gauge, slateUp as slate, easel, rod, cam, phonedAt, FT } from './c12-kit.js';
import { kernel } from '../../../../core/cmrb/gwave.js';

const { f1, f2, f3, ms } = V;
const W = V.W;
/** A dark chalk board on a wooden easel (a plotted figure is drawn on its face): centre (cx, cy), size w × h, face at z. */
const chalkBoard = (id, cx, cy, w, h, z, { from, to } = {}) => {
  const t = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  return [
    { id: `${id}-face`, kind: 'slab', material: 'stone', channel: 1, tint: '#24222a', pos: [cx, cy, z], size: [w, h, 0.05], g: 140, k: 0.4, ...t },
    ...easel(`${id}-ez`, { x: [cx - w / 2, cx + w / 2], y: [cy - h / 2, cy + h / 2], z, d: 0.05, floorY: FT, from, to }),
  ];
};
const PK = V.PEAKS_15; const R = V.SCALE_ROWS;
const MODEL = { up: 0.86 };

export const PLAY = Object.freeze({
  id: 'c12d1',
  title: 'The G-wave, step by step: the 2K limit and the equal half-time',
  scenes: [
    {
      id: 'simple-mechanisms-1', dur: 32, title: 'A cell that rises and fades',
      beats: [
        { at: 0.4, say: 'Three familiar parts make long-range motion: a cell, a spread, a choice.' },
        { at: 4.6, say: 'Part one: a cell obeying dx/dt = −Ax + I, from rest.' },
        { at: 8.8, say: `While the flash lasts: x = (I/A)(1 − e^(−At)), reaching ${f3(V.X_T)}.` },
        { at: 13.0, say: 'After it: x = x(T) e^(−A(t − T)), a slow fade.' },
        { at: 17.2, say: 'Visual inertia lasts up to half a second: 1/A is 100 ms or more.' },
        { at: 21.4, say: 'Fig. 8.18 starts flash two at I; Theorem 2 needs T + ISI.' },
        { at: 25.6, say: 'Part two: each cell spreads its activity as a Gaussian, g(w).' },
        { at: 29.0, say: 'Part three: a competition picks the summit of the sum.' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.9, 9.8], [0.0, 0.1, 0]), cam(32, [0.4, 1.0, 9.6], [0.3, 0.1, 0])], [[0, [-1.9, -0.2, 0], 4.8], [4.6, [2.6, 0.75, -0.6], 4.8], [8.8, [-1.9, -0.2, 0], 4.8], [21.4, [2.6, 0.75, -0.6], 4.8], [25.6, [2.6, 0.2, -0.2], 4.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.0, stagger: 0.3 }, { at: 13.2, dur: 1.0, stagger: 0.3 }, { at: 21.6, dur: 1.0, stagger: 0.3 }, { at: 25.8, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our cell: A = 10/s, I = 1, flash T = 50 ms', ...MODEL },
    },
    {
      id: 'simple-mechanisms-2', dur: 24, title: 'One dune alone',
      beats: [
        { at: 0.4, say: 'One flash alone: its cells rise and fade together.' },
        { at: 4.6, say: 'Spread through the kernel, the field is x(t) g(w).' },
        { at: 8.8, say: 'Each moment the same bell, scaled: its summit stays at w = 0.' },
        { at: 13.0, say: `Heights ${[0.02, 0.05, 0.1, 0.2].map((t) => f3(V.C.flashCell(t, V.FLASH))).join(', ')}: the needle never moves.` },
        { at: 17.2, say: 'A single flash sends out no wave.' },
        { at: 20.6, say: 'No sand is carried: grains rise and settle in place.' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.6, 9.2], [0.0, -0.4, 0], 9), cam(24, [0.6, 0.8, 9.4], [0.3, -0.4, 0], 9)], [[0, [-1.0, -0.6, 0], 5.4], [4.6, [2.9, 0.9, -0.6], 4.6], [8.8, [-1.0, -0.6, 0], 5.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.0, stagger: 0.3 }, { at: 17.4, dur: 1.0, stagger: 0.3 }],
      model: { text: 'our cell: A = 10/s, I = 1, T = 50 ms; K = 1', ...MODEL },
    },
    {
      id: 'simple-mechanisms-3', dur: 30, title: 'Two dunes, one fading',
      beats: [
        { at: 0.4, say: 'Now two flashes, at 0 and L: one fading, one building.' },
        { at: 4.6, say: 'G(w, t) = x0(t) g(w) + xL(t) g(w − L).' },
        { at: 8.8, say: 'Our weights: x0 = e^(−t/τ), xL = 1 − e^(−t/τ), τ = 100 ms.' },
        { at: 13.0, say: `L = 1.5, K = 1. By 10, 30, 50 ms: ${f2(PK[0])}, ${f2(PK[1])}, ${f2(PK[2])}.` },
        { at: 17.2, say: `At ${ms(V.T_HALF)} ms it stands at ${f2(PK[3])}, exactly the midpoint.` },
        { at: 21.4, say: `Then ${f2(PK[4])}, ${f2(PK[5])}, ${f2(PK[6])} by 90, 120, 200 ms: a glide.` },
        { at: 25.6, say: 'The kernel never travels; only the two weights change.' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.6, 9.2], [0.0, -0.4, 0], 9), cam(30, [0.5, 0.8, 9.4], [0.4, -0.4, 0], 9)], [[0, [-0.2, -0.9, 0], 5.4], [4.6, [0.6, 1.95, -0.7], 4.6], [13.0, [0.4, -0.5, 0], 6.6], [25.6, [-0.2, -0.9, 0], 5.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.0, stagger: 0.3 }, { at: 13.2, dur: 1.0, stagger: 0.3 }],
      model: { text: 'our weights: τ = 100 ms; L = 1.5, K = 1', ...MODEL },
    },
    {
      id: 'g-wave-1', dur: 44, title: 'A bridge that holds or breaks',
      beats: [
        { at: 0.4, say: 'Where can the summit sit? Set dG/dw = 0.' },
        { at: 4.6, say: 'Then x0 w e^(−w²/2K²) = xL (L − w) e^(−(w−L)²/2K²).' },
        { at: 8.8, say: 'Take logs: ln(xL/x0) = h(w) = ln(w/(L − w)) + L(L − 2w)/2K².' },
        { at: 13.0, say: 'As xL/x0 climbs from 0 to ∞, the summit glides only if h rises.' },
        { at: 17.2, say: 'h′(w) = L/(w(L − w)) − L/K²; w(L − w) peaks at the midpoint.' },
        { at: 21.4, say: 'So h′ ≥ 4/L − L/K², positive exactly when L < 2K.' },
        { at: 25.6, say: `L = 1.5: G(0) = ${f3(V.G15.end)} < G(0.75) = ${f3(V.G15.mid)}: one summit.` },
        { at: 29.8, say: `L = 2.5: G(0) = ${f3(V.G25.end)} > G(1.25) = ${f3(V.G25.mid)}. A saddle.` },
        { at: 34.0, say: `At equal heights the summit leaps from ${f2(V.LEAP.from)} to ${f2(V.LEAP.to)}.` },
        { at: 38.2, say: 'The book says larger K narrows the kernel; K is its width.' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.9, 10.2], [0.0, 0.1, 0], 10), cam(25, [0.0, 0.7, 10.0], [0.0, -0.1, 0], 10), cam(44, [0.3, 0.8, 10.2], [0.2, 0.0, 0], 10)], [[0, [0.9, 1.75, -0.7], 5.6], [21.4, [0.9, 1.6, -0.5], 4.4], [25.6, [-2.6, -1.0, 0], 4.8], [27.4, [0.9, 1.6, -0.5], 4.4], [29.8, [-2.6, -1.0, 0], 4.8], [31.6, [0.9, 1.6, -0.5], 4.4], [34.0, [-2.6, -1.0, 0], 4.8], [35.8, [0.9, 1.6, -0.5], 4.4]]),
      shots: [
        { at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.0, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 17.4, dur: 1.0, stagger: 0.2 },
        { at: 21.6, dur: 1.0, stagger: 0.2 }, { at: 25.8, dur: 1.0, stagger: 0.2 }, { at: 34.2, dur: 1.0, stagger: 0.2 }, { at: 38.4, dur: 1.0, stagger: 0.2 },
      ],
      model: { text: 'standard calculus, our steps; K = 1', ...MODEL },
    },
    {
      id: 'g-wave-2', dur: 38, title: 'Every summit reaches the middle together',
      beats: [
        { at: 0.4, say: 'Put w = L/2 into h: both terms vanish, so h(L/2) = 0.' },
        { at: 4.6, say: 'So the summit is at L/2 exactly when x0 = xL.' },
        { at: 8.8, say: `Our weights meet at τ ln 2 = ${ms(V.T_HALF)} ms, any L, any K.` },
        { at: 13.0, say: 'Real flashes: x0 fades from T, xL rises from T + ISI.' },
        { at: 17.2, say: 'Theorem 2: t½ = T + (1/A) ln(e^(A·ISI) + 1 − e^(−AT)).' },
        { at: 21.4, say: `A=10/s, T=50 ms: ${ms(V.HALF50)} ms at ISI 50, ${ms(V.HALF100)} at 100.` },
        { at: 25.6, say: `The printed leading t is T; reading I as onset gives ${ms(V.HALF_ONSET)} ms.` },
        { at: 29.8, say: `Midpoint speeds ${V.MID_SPEED.map(f1).join(', ')} per second, for L = 0.5 to 1.9.` },
        { at: 34.0, say: 'Farther flashes, faster summit, same time: the speed half of Motion ESP.' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.8, 10.4], [0.0, 0.0, 0], 10), cam(38, [0.4, 0.9, 10.4], [0.2, 0.0, 0], 10)], [[0, [2.2, 0.85, -0.7], 4.6], [4.6, [-2.5, 0.2, 0], 5.4], [10.6, [2.0, 0.85, -0.6], 4.2], [34.0, [-2.5, 0.2, 0], 5.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 17.4, dur: 1.0, stagger: 0.2 }, { at: 25.8, dur: 1.0, stagger: 0.2 }, { at: 30.0, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our flash cell: A = 10/s, T = 50 ms; τ = 100 ms', ...MODEL },
    },
    {
      id: 'g-wave-3', dur: 30, title: 'Nested dunes',
      beats: [
        { at: 0.4, say: `Nest three widths on the same two flashes: K = ${V.SCALES.join(', ')}.` },
        { at: 4.6, say: `L = ${f1(V.SCALE_L)} is under every 2K, so each wave glides.` },
        { at: 8.8, say: `At 20 ms the summits stand at ${R[0].map(f2).join(', ')}: apart.` },
        { at: 13.0, say: `At ${ms(V.T_HALF)} ms all three sit at ${f2(R[1][0])}: together.` },
        { at: 17.2, say: `By 120 ms: ${R[2].map(f2).join(', ')}. The narrow one lags early, leads late.` },
        { at: 21.4, say: 'The book says they stay superimposed; they meet only at 0, L/2 and L.' },
        { at: 25.6, say: 'Meeting at the midpoint still keeps every scale in step there.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.0, 10.0], [0.0, 0.0, 0], 10), cam(30, [0.3, 1.1, 10.2], [0.2, 0.0, 0], 10)], [[0, [-1.2, -1.0, 0], 6.4], [8.8, [2.9, 1.7, -0.8], 4.6], [13.0, [-1.6, -1.0, 0], 5.8], [14.8, [2.9, 0.9, -0.8], 4.6], [25.6, [-1.6, -1.0, 0], 5.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }],
      model: { text: `our widths ${V.SCALES.join(', ')}; L = ${f1(V.SCALE_L)}; τ = 100 ms`, ...MODEL },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 8, and Grossberg and Rudd (1989); on Wikipedia, Beta movement and Gaussian function (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Beta_movement',
  note: 'The book states Theorems 1 and 2; the steps here are ours, standard calculus. Two slips of the printed page are shown with the computed truth. τ, A, T and the widths are our toy values.',
});

export const ANCHORS = Object.freeze({
  domain: 'Workshop and time',
  anchors: Object.freeze([
    Object.freeze({ noun: 'candle', shares: 'burns while lit and its glow lingers after' }),
    Object.freeze({ noun: 'needle', shares: 'points at one place on a rail' }),
    Object.freeze({ noun: 'bridge', shares: 'holds a span up to a limit, then breaks' }),
    Object.freeze({ noun: 'metronome', shares: 'keeps the same time whatever the distance' }),
  ]),
});

export const CAST = Object.freeze([
  part('a cell that rises and fades', 'candle', 'wax', 'simple-mechanisms-1',
    'dx/dt = −Ax + I: x = (I/A)(1 − e^(−At)) while the flash lasts, x(T)e^(−A(t−T)) after', 'a wax column that grows while the candle burns and slumps slowly after',
    'c12d1.cell', 'Wax does not drain back exponentially; the cell decays because its membrane leaks at rate A.'),
  part('one flash sends no wave', 'sand dune', 'sand', 'simple-mechanisms-2',
    'x(t) g(w) is one bell scaled by x(t) > 0: its maximum stays at w = 0', 'a single dune that heaps and thins in place while its needle stays put',
    'c12d1.one-dune', 'No sand is carried anywhere; grains do not move between cells, only the weights change.'),
  part('the summit glides', 'needle', 'brass', 'simple-mechanisms-3',
    'the argmax of x0 g(w) + xL g(w − L) moves from 0 to L as xL/x0 climbs, when L < 2K', 'a brass needle on a rail that always points at the highest sand',
    'c12d1.glide', 'The needle has no momentum: it goes wherever the summit is, and its speed is not constant.'),
  part('the 2K limit', 'bridge', 'stone', 'g-wave-1',
    'h′(L/2) = 4/L − L/K²: positive iff L < 2K; past it a saddle opens and the summit leaps', 'a ridge between two dunes that holds as one span when close and breaks into two summits when far',
    'c12d1.limit', 'A real bridge fails by load; here nothing fails, the sum of two bells simply gains a dip.'),
  part('the equal half-time', 'metronome', 'brass', 'g-wave-2',
    'h(L/2) = 0: the summit is at L/2 when x0 = xL, whatever L and K; t½ = T + (1/A) ln(e^(A·ISI) + 1 − e^(−AT))', 'a metronome whose beat marks the midpoint for every pair of dunes at once',
    'c12d1.half', 'The speed along the path is not constant: the summit accelerates and decelerates around its midpoint.'),
  part('nested scales meet at the middle', 'glass', 'glass', 'g-wave-3',
    'for K₁ ≠ K₂ the summits differ at every time except the start, t½ and the end', 'three nested glass dunes of different widths whose needles coincide only at the midpoint',
    'c12d1.scales', 'Glass dunes are rigid; the waves are activities, and the book\'s claim that they stay together is too strong.'),
]);

const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** Brute-force summit of a field over w = -3 to 3 in steps of 0.01. */
const fieldSummit = (field) => { let bw = NaN; let by = -Infinity; for (let i = -300; i <= 300; i += 1) { const w = i * 0.01; const y = field(w); if (y > by) { by = y; bw = w; } } return bw; };
/**
 * One dune over time: the flash cell integrated by RK4 (gwave.integrateFlashes; a second flash `second` away, at ISI 0.002, or
 * none, pushed past the run), sampled at five moments; '' when the summit stays at w = 0 and the profile keeps its shape.
 */
function duneFault(A, K, T, second = 0) {
  const run = W.integrateFlashes({ A, J: 1, T, ISI: second ? 0.002 : 10, dt: 0.0005, tEnd: 0.3 }); let ref = null;
  for (const t of [0.01, 0.03, 0.08, 0.15, 0.25]) {
    const k = Math.round(t / 0.0005); const x = run.x0[k]; const y = second ? run.xL[k] : 0;
    const field = (w) => V.C.oneFlashField(w, x, K) + V.C.oneFlashField(w - second, y, K);
    const w0 = fieldSummit(field); if (Math.abs(w0) > 1e-12) return `summit at ${w0} at t = ${t}`;
    const shape = [0.3, 0.7, 1.4].map((w) => field(w) / field(0));
    if (ref && shape.some((v, i) => Math.abs(v - ref[i]) > 1e-12)) return `the profile changed shape at t = ${t}`;
    ref = shape;
  }
  return '';
}
export const PROOFS = Object.freeze({
  'c12d1.cell': P('The wax column follows the cell exactly: the closed form (I/A)(1 − e^(−At)) while on and x(T)e^(−A(t−T)) after agrees with an RK4 run, never exceeds I/A, rises while the flash lasts and falls after it.',
    () => every(grid([5, 10, 20], [0.03, 0.05, 0.1], [0.02, 0.06, 0.12, 0.25]), ([A, T, t]) => {
      const run = W.integrateFlashes({ A, J: 1, T, ISI: 1, dt: 0.0005, tEnd: 0.3 });
      const k = Math.round(t / 0.0005); const x = V.C.flashCell(t, { A, J: 1, T });
      if (!near(run.x0[k], x, 1e-6)) return `RK4 ${run.x0[k]} against ${x}`;
      if (x > 1 / A + 1e-12) return 'above I/A';
      const later = V.C.flashCell(t + 0.005, { A, J: 1, T });
      if (t < T - 0.005 && !(later > x)) return 'not rising while on';
      if (t > T && !(later < x)) return 'not falling after';
      return true;
    })),
  'c12d1.one-dune': P('One dune\'s summit never moves: for flash cells with A 5 to 20 and flashes of 0.05 or 0.1 s integrated by RK4, at five moments from 0.01 to 0.25 s (rising, then falling) a brute-force search over 601 positions finds the maximum of x(t) g(w) at w = 0 for every width K from 0.5 to 2, and the bell keeps one shape (its values at 0.3, 0.7 and 1.4 over its peak never change). Negative control: a second flash one unit away (ISI 0.002) moves the summit off w = 0, which the same check rejects.',
    () => control(every(grid([5, 10, 20], [0.5, 1, 1.5, 2], [0.05, 0.1]), ([A, K, T]) => duneFault(A, K, T) || true),
      () => duneFault(10, 1, 0.05, 1) !== '', 'two flashes'),
  ),
  'c12d1.glide': P('The needle glides from flash to flash: for L < 2K the global summit is an increasing function of xL/x0, starting within 0.05 L of 0 and ending within 0.05 L of L, and it never moves faster than the slope bound 1/(4/L − L/K²) per unit of ln(xL/x0).',
    () => every(grid([0.5, 0.8, 1, 1.2, 1.5, 1.8], [1, 1.25, 1.5, 2]), ([L, K]) => {
      const qs = Array.from({ length: 121 }, (_, i) => Math.exp(-12 + i * 0.2)); const ws = W.track(L, K, qs);
      const bound = 0.2 / W.hPrimeMid(L, K); // dw/d ln(xL/x0) = 1/h'(w) <= 1/(4/L - L/K^2)
      for (let i = 1; i < ws.length; i += 1) { if (!(ws[i] > ws[i - 1] - 1e-12)) return 'not increasing'; if (ws[i] - ws[i - 1] > bound * 1.0001) return `a step ${ws[i] - ws[i - 1]} past the slope bound ${bound}`; }
      if (ws[0] > 0.05 * L || ws.at(-1) < 0.95 * L) return 'does not reach the flashes';
      return true;
    })),
  'c12d1.limit': P('The bridge holds below 2K and breaks past it: the slope at the midpoint 4/L − L/K² is positive exactly when L < 2K; equal weights make the midpoint a summit below 2K and a saddle (a dip between two summits) past it; and a leap exists exactly past 2K.',
    () => every(grid([0.5, 1, 1.5, 1.9, 2, 2.1, 2.5, 3, 3.5], [0.75, 1, 1.5]), ([L, K]) => {
      const s = W.hPrimeMid(L, K); const rg = W.regime(L, K); const below = rg !== 'leaps';
      if (rg === 'critical' ? Math.abs(s) > 1e-9 : (s > 0) !== (rg === 'travels')) return 'slope sign';
      const mid = W.Gw(L / 2, 1, 1, L, K); const side = Math.max(W.Gw(L / 2 - 0.01, 1, 1, L, K), W.Gw(L / 2 + 0.01, 1, 1, L, K));
      if (below && !(mid >= side)) return 'the midpoint is not the summit below 2K';
      if (!below && !(mid < side)) return 'no saddle at the midpoint past 2K';
      if ((W.leap(L, K) !== null) === below) return 'leap where none should be';
      return true;
    })),
  'c12d1.half': P('Every summit reaches the middle together: at the crossing x0 = xL the summit is at L/2 for every L < 2K and K; Theorem 2\'s closed form agrees with the RK4 crossing of the flash cells; and it does not depend on L or K at all (the onset reading of the printed formula gives a different time).',
    () => every(grid([0.5, 1, 1.5], [1, 2], [0.02, 0.05, 0.1], [0.05, 0.08]), ([L, K, ISI, T]) => {
      if (!near(W.peak(L, K, 1).w, L / 2, 1e-9)) return 'summit not at L/2';
      const r = W.integrateFlashes({ A: 10, J: 1, T, ISI, dt: 0.0005, tEnd: 0.5 });
      const th = W.halfTime({ T, ISI, A: 10 });
      if (!near(r.crossing, th, 3e-5)) return `RK4 ${r.crossing} against ${th}`;
      if (near(W.halfTimeOnset({ T, onset: ISI, A: 10 }), th, 1e-4)) return 'the misreading agrees';
      return true;
    })),
  'c12d1.scales': P('Nested widths meet only at the middle: for every pair of widths both travelling, the summits coincide (to 1e-9) at t½ = τ ln 2 and differ by more than 0.005 at every other sampled time between 10% and 90% of the way.',
    () => every(grid([[0.75, 1], [1, 1.5], [0.75, 1.5], [0.8, 2]], [1.2, 1.4], [0.02, 0.04, 0.1, 0.15]), ([[Ka, Kb], L, t]) => {
      const rows = W.multiScale(L, [Ka, Kb], [V.T_HALF, t], V.TAU);
      if (!near(rows[0][0], rows[0][1], 1e-9)) return 'not together at t½';
      if (!(Math.abs(rows[1][0] - rows[1][1]) > 0.005)) return `together at ${t}`;
      return true;
    })),
});

// =============================================== simple mechanisms 1 =====================================================
const PL = { x0: -3.8, y0: -1.3, sx: 10, sy: 30 }; // the plot: t in seconds × 10, x × 22
const tmOf = (l) => 0.3 * clamp01((l - 9.0) / 9.0);
const sm1Set = set('s1', (l) => {
  const tm = tmOf(l); const x = V.C.flashCell(tm, V.FLASH); const lit = tm > 0 && tm < V.FLASH.T;
  return [
    floor('s1-floor', { size: [12, 0.06, 5] }),
    ...chalkBoard('s1-board', PL.x0 + 1.55, PL.y0 + 1.0, 3.8, 2.6, -0.06),
    { id: 's1-axis', kind: 'bar', material: 'chalk', channel: 1, a: [PL.x0, PL.y0, 0], b: [PL.x0 + 3.2, PL.y0, 0], thick: 0.015, g: 40 },
    { id: 's1-yax', kind: 'bar', material: 'chalk', channel: 1, a: [PL.x0, PL.y0, 0], b: [PL.x0, PL.y0 + 2.4, 0], thick: 0.015, g: 30 },
    { id: 's1-flash', kind: 'bar', material: 'gold', channel: 2, tint: '#ffb04a', a: [PL.x0, PL.y0 - 0.2, 0], b: [PL.x0 + V.FLASH.T * PL.sx, PL.y0 - 0.2, 0], thick: 0.05, g: 30 },
    trace('s1-x', (t) => V.C.flashCell(t, V.FLASH), { x0: 0, x1: 0.3, xNow: tm, n: 60, map: (t, y) => [PL.x0 + t * PL.sx, PL.y0 + y * PL.sy, 0.05], material: 'gold', radius: 0.035, from: 1 }),
    // the wax column: its height is x(t)
    { id: 's1-dish', kind: 'disc', material: 'brass', channel: 1, pos: [0.0, FY + 0.03, 0.3], rot: [Math.PI / 2, 0, 0], radius: 0.3, thick: 0.05, g: 40 },
    { id: 's1-wax', kind: 'bar', material: 'wax', channel: 2, tint: '#e8d6b0', a: [0.0, FY + 0.06, 0.3], b: [0.0, FY + 0.06 + Math.max(0.03, x * PL.sy), 0.3], thick: 0.16, g: 80 },
    { id: 's1-glow', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffb04a', radius: 0.09, points: [[0.0, FY + 0.06 + Math.max(0.03, x * PL.sy) + 0.03, 0.3]], g: 20, alpha: lit ? 1 : 0.03 },
    // the printed timing struck through, the reading the theorem needs
    ...slate('s1-slate', [2.6, 0.75, -0.6], [
      { text: 'dx/dt = −A x + I', from: 0 },
      { text: 'x = (I/A)(1 − e^(−A t)),  t ≤ T', from: 1 },
      { text: 'x = x(T) e^(−A (t − T)),  t > T', from: 2 },
      { text: 'printed: flash 2 starts at I', from: 3 },
      { text: 'needed:  flash 2 starts at T + ISI', from: 3 },
      { text: 'g(w) = exp(−w² / 2K²)', from: 4 },
    ], { h: 0.17 }),
    strike('s1-slate-strike', [2.6, 0.75 + (2.5 - 3) * 0.17 * 1.55, -0.6 + 0.06 + 0.12], 'printed: flash 2 starts at I', 0.17, { from: 3 }),
    dune('s1-dune', 2.6, 0.5, 0.5, { s: 1, y0: FY + 0.05, z: 0.6, g: 300, from: 4 }),
  ];
}, (l, end) => {
  const tm = tmOf(l); const x = V.C.flashCell(tm, V.FLASH);
  return [
    lab('t', `model t = ${ms(tm, 0)} ms · x = ${f3(x)}`, [-2.2, 1.35, 0.3], { tone: 'gold', size: 'sm', alpha: win(l, 9.2, 9.8, 21.0, 21.4) }),
    lab('fl', 'the flash: 50 ms', [PL.x0 + 1.4, PL.y0 - 0.2, 0.3], { tone: 'light', size: 'xs', alpha: Math.max(win(l, 1.2, 1.8, 4.2, 4.6), win(l, 9.0, 9.6, 21.0, 21.4)) }),
    lab('in', 'Anstis and Ramachandran 1987: inertia up to about 0.5 s', [-0.6, 2.25, 0], { tone: 'dim', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
    lab('brk', 'wax does not drain exponentially; the membrane leaks at rate A', [-0.6, 2.25, 0], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
  ];
});

// =============================================== simple mechanisms 2 =====================================================
const DX = -1.0; const DS = 1.4; const DY = FY + 0.05;
const sm2Set = set('s2', (l) => {
  const tm = 0.25 * ((Math.max(0, l - 4.6) / 6) % 1); const x = V.C.flashCell(tm, V.FLASH) / (1 / V.FLASH.A);
  return [
    floor('s2-floor', { size: [12, 0.06, 5] }),
    dune('s2-dune', DX, 1.0, 1, { s: DS, y0: DY, z: -0.3, g: 900 }),
    ridge('s2-ridge', (w) => x * kernel(w, 1), { w0: -2.6, w1: 2.6, x0: DX, s: DS, y0: DY, scale: 2.4, z: 0.2, from: 1, thick: 0.035 }),
    ...needle('s2-n', DX, { x0: DX - 3.6, x1: DX + 3.6, z: 0.6 }),
    // wind arrows, struck through: nothing is carried
    ...arrow('s2-wind', [DX - 2.6, DY + 1.6, 0.3], 0, 1.2, { mat: 'brass', from: 2 }).map((p) => ({ ...p, float: 'a drawn wind arrow, struck through: a sign that nothing is carried' })),
    { id: 's2-x', kind: 'bar', material: 'rust', channel: 3, a: [DX - 2.7, DY + 1.85, 0.36], b: [DX - 1.2, DY + 1.35, 0.36], thick: 0.025, g: 30, from: 2, float: 'the strike through the drawn wind arrow' },
    ...slate('s2-slate', [2.9, 0.9, -0.6], [
      { text: 'field = x(t) g(w)', from: 0 },
      { text: 'argmax over w:  w = 0  for every t', from: 1 },
    ], { h: 0.17 }),
  ];
}, (l, end) => {
  const tm = 0.25 * ((Math.max(0, l - 4.6) / 6) % 1);
  return [
    lab('t', `model t = ${ms(tm, 0)} ms · x = ${f3(V.C.flashCell(tm, V.FLASH))} · summit at w = 0.00`, [DX, DY + 1.95, 0.3], { tone: 'gold', size: 'sm', alpha: end(4.8) }),
    lab('brk', 'no sand is carried: each grain rises and settles where it is', [DX, DY - 0.35, 1.0], { tone: 'dim', size: 'xs', alpha: end(20.8) }),
  ];
});

// =============================================== simple mechanisms 3 =====================================================
const L15 = 1.5;
const tm3 = (l) => 0.2 * clamp01((l - 12.6) / 13);
const sm3Set = set('s3', (l) => {
  const tm = tm3(l); const { x0, xL } = W.toyWeights(Math.max(1e-4, tm), V.TAU); const p = W.peak(L15, 1, xL / x0);
  return [
    floor('s3-floor', { size: [12, 0.06, 5] }),
    dune('s3-d0', DX, 0.9, 1, { s: DS, y0: DY, z: -0.4, g: 700 }),
    dune('s3-dL', DX + L15 * DS, 0.9, 1, { s: DS, y0: DY, z: -0.4, g: 700 }),
    ridge('s3-c0', (w) => x0 * kernel(w, 1), { w0: -2.4, w1: L15 + 2.4, x0: DX, s: DS, y0: DY, scale: 1.1, z: 0.05, mat: 'chalk', thick: 0.014, from: 1 }),
    ridge('s3-cL', (w) => xL * kernel(w - L15, 1), { w0: -2.4, w1: L15 + 2.4, x0: DX, s: DS, y0: DY, scale: 1.1, z: 0.05, mat: 'chalk', thick: 0.014, from: 1 }),
    ridge('s3-ridge', gw(x0, xL, L15, 1), { w0: -2.4, w1: L15 + 2.4, x0: DX, s: DS, y0: DY, scale: 1.1, z: 0.2, from: 1, thick: 0.035 }),
    ...needle('s3-n', DX + p.w * DS, { x0: DX - 3.4, x1: DX + (L15 + 2.4) * DS, z: 0.6 }),
    gauge('s3-g0', [3.4, FY, 0.4], x0, { scale: 1.2, mat: 'iron', thick: 0.09 }),
    gauge('s3-gL', [3.8, FY, 0.4], xL, { scale: 1.2, mat: 'gold', thick: 0.09 }),
    ...slate('s3-slate', [0.6, 1.95, -0.7], [
      { text: 'G(w, t) = x0(t) g(w) + xL(t) g(w − L)', from: 0 },
      { text: 'x0 = e^(−t/τ),  xL = 1 − e^(−t/τ)', from: 1 },
      { text: `summit: ${PK.map(f2).join(', ')}`, from: 2 },
    ], { h: 0.16 }),
  ];
}, (l, end) => {
  const tm = tm3(l); const { x0, xL } = W.toyWeights(Math.max(1e-4, tm), V.TAU); const p = W.peak(L15, 1, xL / x0);
  return [
    lab('t', `t = ${ms(tm, 0)} ms · x0 = ${f2(x0)}, xL = ${f2(xL)} · summit w = ${f2(p.w)}`, [0.4, DY + 1.75, 0.4], { tone: 'gold', size: 'sm', alpha: end(13.2) }),
    lab('g', 'x0 · xL', [3.6, FY + 1.45, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 13.2, 13.8, 25.2, 25.6) }),
    lab('brk', 'the kernel does not travel; only the weights change', [0.4, DY - 0.35, 1.0], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
  ];
});

// =============================================== g-wave 1 ================================================================
const LS = [1, 1.5, 2, 2.5]; const HX = 1.2; const HS = 0.9; const HY = -0.9;
/** The separation shown at local time l: 1 until 25.6, then 1.5, 2 and 2.5. */
const sepAt = (l) => (l < 25.6 ? 1.5 : l < 28.2 ? 1.5 : l < 29.8 ? mix(1.5, 2.5, clamp01((l - 28.2) / 1.4)) : 2.5);
/** The weight ratio at local time l: equal, except during the leap demonstration (34.0-38.0) where it sweeps 0.5 → 2. */
const ratioAt = (l) => (l >= 34.2 && l < 38.0 ? Math.exp(mix(-0.7, 0.7, clamp01((l - 34.4) / 3.2))) : 1);
const g1Set = set('g1', (l) => {
  const L = sepAt(l); const q = ratioAt(l); const x0 = 1 / (1 + q); const xL = q / (1 + q); const p = W.peak(L, 1, q);
  const hx = (w, Lh) => [HX + (w / Lh) * 2.4 * HS, HY + Math.max(-0.8, Math.min(0.8, W.h(w, Lh, 1) * 0.28)), 0.05];
  const pierTop = DY + gw(x0 * 2, xL * 2, L, 1)(L / 2) * 0.7 - 0.03; // just under the ridge's tube at the pier
  return [
    floor('g1-floor', { size: [12, 0.06, 5] }),
    // the dunes and the ridge (equal weights unless the leap is shown), the stone notch at a saddle
    dune('g1-d0', -3.2, 0.6, 0.6, { s: 1, y0: DY, z: -0.5, g: 400, to: 5 }),
    ridge('g1-ridge', gw(x0 * 2, xL * 2, L, 1), { w0: -1.6, w1: L + 1.6, x0: -3.6, s: 0.8, y0: DY, scale: 0.7, z: 0.2, from: 5, thick: 0.03 }),
    ...needle('g1-n', -3.6 + p.w * 0.8, { x0: -3.6 - 1.3, x1: -3.6 + 4.1 * 0.8, z: 0.55, h: 0.4, from: 5 }),
    // the pier stands on the floor under the back of the ridge's middle and holds it up, clear of the notch in front (it stood behind the ridge, which hovered)
    { id: 'g1-pier', kind: 'slab', material: 'stone', channel: 1, tint: '#7a6f62', pos: [-3.6 + (L / 2) * 0.8, (FT + pierTop) / 2, 0.152], size: [0.14, pierTop - FT, 0.068], g: 60, from: 5 },
    ...(p.saddle !== null ? [{ id: 'g1-notch', kind: 'slab', material: 'stone', channel: 3, pos: [-3.6 + p.saddle * 0.8, DY + W.Gw(p.saddle, x0 * 2, xL * 2, L, 1) * 0.7 - 0.04, 0.25], rot: [0, 0, Math.PI / 4], size: [0.12, 0.12, 0.12], g: 30, from: 5 }] : []),
    // the plotter: h(w) for L = 1, 1.5, 2, 2.5 as chalk and glass rods, drawn on a board
    ...chalkBoard('g1-board', HX + 1.2 * HS, -0.85, 2.4 * HS + 0.8, 1.9, -0.06, { from: 3 }),
    { id: 'g1-hax', kind: 'bar', material: 'chalk', channel: 1, a: [HX - 0.2, HY, 0], b: [HX + 2.4 * HS + 0.2, HY, 0], thick: 0.012, g: 30, from: 3 },
    ...LS.map((Lh, i) => curve(`g1-h${i}`, (w) => W.h(w, Lh, 1), { x0: Lh * 0.02, x1: Lh * 0.98, n: 50, map: (w) => hx(w, Lh), material: Lh === L || (Lh === 2.5 && L > 2.4) ? 'brass' : 'chalk', thick: Lh === 2.5 ? 0.022 : 0.012, from: 3 })),
    ...slate('g1-slate', [0.9, 1.75, -0.7], [
      { text: 'dG/dw = 0', from: 0 },
      { text: 'x0 w e^(−w²/2K²) = xL (L − w) e^(−(w−L)²/2K²)', from: 1 },
      { text: 'ln(xL/x0) = h(w) = ln(w/(L − w)) + L(L − 2w)/2K²', from: 2 },
      { text: "h'(w) = L/(w(L − w)) − L/K²  ≥  4/L − L/K²", from: 3 },
      { text: '4/L − L/K² > 0  ⇔  L < 2K', from: 4 },
      { text: `L = 1.5: ${f3(V.G15.end)} < ${f3(V.G15.mid)};  L = 2.5: ${f3(V.G25.end)} > ${f3(V.G25.mid)}`, from: 5 },
      { text: `leap ${f2(V.LEAP.from)} → ${f2(V.LEAP.to)} at equal heights`, from: 6 },
      { text: 'printed (p. 329): larger K, narrower kernel', from: 7 },
      { text: 'kernel exp(−(j − i)²/2K²): K is the width', from: 7, ink: 'chalk' },
    ], { h: 0.135 }),
    strike('g1-slate-strike', [0.9, 1.75 + (8 / 2 - 7) * 0.135 * 1.55, -0.7 + 0.06 + 0.12], 'printed (p. 329): larger K, narrower kernel', 0.135, { from: 7 }),
  ];
}, (l, end) => {
  const L = sepAt(l);
  return [
    lab('hl', `h(w) for L = ${LS.join(', ')} (K = 1): the L = 2.5 rod dips`, [HX + 1.1, 0.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 17.6, 18.2, 25.2, 25.6) }),
    lab('sep', `L = ${f2(L)} · slope at the midpoint ${f2(W.hPrimeMid(L, 1))}`, [-0.9, DY + 1.25, 0.4], { tone: 'gold', size: 'sm', alpha: end(26.0) }),
    lab('brk', 'past the leap the brain may show no motion, or an attention jump', [-2.6, DY - 0.35, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 34.4, 35.0, 37.8, 38.2) }),
  ];
});

// =============================================== g-wave 2 ================================================================
const ROWS = [0.8, 1.4, 1.9]; const RY = [0.9, -0.2, -1.3]; const RX = -3.9; const RS = 1.0;
const tm5 = (l) => 0.16 * (((Math.max(0, l - 9.0)) / 4) % 1);
const g2Set = set('g2', (l) => {
  const tm = tm5(l); const { x0, xL } = W.toyWeights(Math.max(1e-4, tm), V.TAU);
  return [
    floor('g2-floor', { size: [12, 0.06, 5] }),
    ...chalkBoard('g2-board', RX + 1.45, 0.2, 4.1, 3.5, 0.03),
    ...ROWS.flatMap((L, i) => {
      const p = W.peak(L, 1, xL / x0);
      return [
        ridge(`g2-r${i}`, gw(x0, xL, L, 1), { w0: -1.0, w1: L + 1.0, x0: RX, s: RS, y0: RY[i], scale: 0.8, z: 0.1, thick: 0.03 }),
        { id: `g2-m${i}`, kind: 'bar', material: 'chalk', channel: 1, a: [RX + (L / 2) * RS, RY[i], 0.12], b: [RX + (L / 2) * RS, RY[i] + 0.9, 0.12], thick: 0.01, g: 20 },
        { id: `g2-n${i}`, kind: 'spheres', material: 'brass', channel: 2, radius: 0.06, points: [[RX + p.w * RS, RY[i] + W.Gw(p.w, x0, xL, L, 1) * 0.8 + 0.06, 0.15]], g: 16 },
      ];
    }),
    // the metronome: a brass rod swinging once per pass, upright exactly at the midpoint time
    { id: 'g2-met', kind: 'bar', material: 'brass', channel: 2, a: [-0.3, -1.85, 0.3], b: [-0.3 + 0.9 * Math.sin(1.2 * (tm - V.T_HALF) / 0.08), -1.85 + 0.9 * Math.cos(1.2 * (tm - V.T_HALF) / 0.08), 0.3], thick: 0.03, g: 30 },
    ...slate('g2-slate', [2.2, 0.85, -0.7], [
      { text: 'h(L/2) = ln 1 + 0 = 0', from: 0 },
      { text: `x0 = xL  ⇒  w = L/2;  τ ln 2 = ${ms(V.T_HALF)} ms`, from: 1 },
      { text: 't½ = T + (1/A) ln(e^(A·ISI) + 1 − e^(−AT))', from: 2 },
      { text: `ISI 50: ${ms(V.HALF50)} ms (RK4 ${ms(V.RUN50.crossing)});  ISI 100: ${ms(V.HALF100)}`, from: 2 },
      { text: 'printed: t½ = t + (1/A) ln[...]', from: 3 },
      { text: `I as onset: ${ms(V.HALF_ONSET)} ms; as ISI with T: ${ms(V.HALF50)} ms`, from: 3, ink: 'chalk' },
      { text: `speed = (2/τ)/(4/L − L/K²): ${V.MID_SPEED.map(f1).join(', ')}`, from: 4 },
    ], { h: 0.13 }),
    strike('g2-slate-strike', [2.2, 0.85 + (7 / 2 - 0.5 - 4) * 0.13 * 1.55, -0.7 + 0.06 + 0.12], 'printed: t½ = t + (1/A) ln[...]', 0.13, { from: 3 }),
  ];
}, (l, end) => {
  const tm = tm5(l);
  return [
    lab('t', `model t = ${ms(tm, 0)} ms · midpoints at ${ms(V.T_HALF)} ms`, [0.0, 0.75, 0.4], { tone: 'gold', size: 'sm', alpha: Math.max(win(l, 9.2, 9.8, 12.6, 13.0), win(l, 34.0, 34.6, 40, 41)) }),
    ...ROWS.map((L, i) => lab(`L${i}`, `L = ${f1(L)}`, [RX - 0.5, RY[i] + 0.25, 0.3], { tone: 'light', size: 'xs', alpha: Math.max(win(l, 4.8 + 0.3 * i, 5.4 + 0.3 * i, 12.6, 13.0), win(l, 34.0, 34.6, 40, 41)) })),
    lab('brk', 'the summit speeds up and slows down along its path', [2.2, -0.5, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 30.0, 30.6, 33.6, 34.0) }),
  ];
});

// =============================================== g-wave 3 ================================================================
const NK = V.SCALES; const NZ = [-0.4, 0.0, 0.4]; const NX = -2.6; const NS = 2.0; const NMAT = ['brass', 'chalk', 'brass'];
const tm6 = (l) => 0.2 * (((Math.max(0, l - 8.6)) / 12) % 1);
const g3Set = set('g3', (l) => {
  const tm = l < 21.4 ? tm6(l) : V.T_HALF; const { x0, xL } = W.toyWeights(Math.max(1e-4, tm), V.TAU); const L = V.SCALE_L;
  return [
    floor('g3-floor', { size: [12, 0.06, 5] }),
    ...NK.flatMap((K, i) => {
      const p = W.peak(L, K, xL / x0);
      return [
        ridge(`g3-r${i}`, gw(x0, xL, L, K), { w0: -1.6, w1: L + 1.6, x0: NX, s: NS, y0: DY, scale: 1.0, z: NZ[i], mat: NMAT[i], thick: i === 1 ? 0.02 : 0.03 }),
        { id: `g3-n${i}`, kind: 'bar', material: 'brass', channel: 2, a: [NX + p.w * NS, DY, NZ[i] + 0.05], b: [NX + p.w * NS, DY + 0.25 + 0.15 * i, NZ[i] + 0.05], thick: 0.025, g: 20 },
        { id: `g3-bead${i}`, kind: 'spheres', material: 'glass', channel: 3, radius: 0.09, points: [[NX + p.w * NS, DY + W.Gw(p.w, x0, xL, L, K) + 0.08, NZ[i]]], g: 30 },
        // a wide dune's ends stand clear of the floor: a thin brass post holds each up
        ...[-1.6, L + 1.6].flatMap((w, e) => { const y = W.Gw(w, x0, xL, L, K); return y > 0.04 ? rod(`g3-r${i}-post${e}`, [NX + w * NS, DY + y, NZ[i]], { mat: 'brass', thick: 0.018 }) : []; }),
      ];
    }),
    { id: 'g3-mid', kind: 'bar', material: 'gold', channel: 3, a: [NX + (V.SCALE_L / 2) * NS, DY, 0.6], b: [NX + (V.SCALE_L / 2) * NS, DY + 1.6, 0.6], thick: 0.012, g: 30 },
    ...slate('g3-slate', [2.9, 1.7, -0.8], [
      { text: `t = 20 ms:  ${R[0].map(f2).join(', ')}`, from: 1 },
      { text: `t = ${ms(V.T_HALF)} ms:  ${R[1].map(f2).join(', ')}`, from: 1 },
      { text: `t = 120 ms:  ${R[2].map(f2).join(', ')}`, from: 1 },
      { text: 'printed: they stay superimposed', from: 2 },
      { text: 'computed: they meet at 0, L/2 and L', from: 2, ink: 'chalk' },
    ], { h: 0.15 }),
    strike('g3-slate-strike', [2.9, 1.7 + (5 / 2 - 0.5 - 3) * 0.15 * 1.55, -0.8 + 0.06 + 0.12], 'printed: they stay superimposed', 0.15, { from: 2 }),
  ];
}, (l, end) => {
  const tm = l < 21.4 ? tm6(l) : V.T_HALF;
  return [
    lab('t', `model t = ${ms(tm, 0)} ms`, [-1.2, DY + 1.85, 0.4], { tone: 'gold', size: 'sm', alpha: Math.max(win(l, 13.0, 13.6, 16.8, 17.2), win(l, 25.6, 26.2, 31, 32)) }),
    lab('k', `K = ${NK.join(' · ')} (back to front)`, [-1.2, DY - 0.35, 1.0], { tone: 'light', size: 'xs', alpha: Math.max(win(l, 1.2, 1.8, 8.4, 8.8), win(l, 13.0, 13.6, 16.8, 17.2), win(l, 25.6, 26.2, 31, 32)) }),
    lab('brk', 'rigid glass is a picture; the waves are activities', [-1.2, DY + 1.5, 0.4], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
  ];
});

const SETS = Object.freeze({ 'simple-mechanisms-1': sm1Set, 'simple-mechanisms-2': sm2Set, 'simple-mechanisms-3': sm3Set, 'g-wave-1': g1Set, 'g-wave-2': g2Set, 'g-wave-3': g3Set });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
