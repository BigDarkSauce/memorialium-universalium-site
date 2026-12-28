/**
 * Film c10, deep dive 4: "Swaps, stable stereo and Where's Waldo" (plan: coverage/s3.json c10d4, clusters ch06.P, Q and R). It
 * branches from the scene "reset-lid".
 *   target-swapping       a magician's swap under the cloth during a saccade: no reset, one thread for two objects (ch06.P)
 *   perceptual-stability  a random dot stereogram built and fused; an iron scaffold held still while the lenses jump (ch06.Q)
 *   wheres-waldo          a name bell priming its view lanterns; the primed place wins the shroud (ch06.R)
 * Every number is computed (js/core/cmrb/attention.js, art.js, c10-seeing.js) and rounded half up; the toys are ours.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { artscan, shroud, SHROUD_SIGNALS } from '../../../../core/cmrb/attention.js';
import { matchCases } from '../../../../core/cmrb/art.js';
import { stereogram, fuseShare } from '../../../../core/cmrb/c10-seeing.js';
import { set, lab, win, slate, txt, cloud, table, waxShape, cloth, beadString, resetBox, lens, cam, clamp01, FY, easel, phonedAt } from './c10-kit.js';
import { bell as propBell } from '../../../../core/cinema/props.js';
/** A lens standing on edge on the table at (x, z), on a small iron foot. */
const standLens = (id, x, z, o = {}) => [lens(`${id}-glass`, [x, FY + 0.33, z], { radius: 0.3, ...o }), { id: `${id}-foot`, kind: 'slab', material: 'iron', channel: 1, pos: [x, FY + 0.02, z], size: [0.34, 0.04, 0.14], g: 12 }];
import * as V from './c10-values.js';

const { f3, f1 } = V;
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const S3 = { at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 };

export const PLAY = Object.freeze({
  id: 'c10d4',
  title: 'Swaps, stable stereo and Where\'s Waldo',
  scenes: [
    {
      id: 'target-swapping', dur: 30, title: 'A magician\'s swap under the cloth',
      beats: [
        { at: 0.4, say: 'Li and DiCarlo swapped one object for another during the eye\'s jump.' },
        { at: 4.8, say: 'IT cells then answered both as one object, at that position.' },
        { at: 9.2, say: `The swap precedes any attention shift: no reset, ${V.SWAP.categories.length} category for both.` },
        { at: 13.6, say: `If attention shifts first, the hammer falls: ${V.SWAP_LATE.categories.length} categories, ${V.SWAP_LATE.resets} reset.` },
        { at: 18.0, say: 'Prediction: no parietal burst at the usual swap; a longer delay brings one.' },
        { at: 22.4, say: 'Tolerance trades against selectivity; passive viewing suggests low vigilance.' },
        { at: 26.4, say: `Attention brightens: a tripled focus gets ${f3(V.FOCUS.focus)} against ${f3(V.FOCUS.other)}.` },
      ],
      camera: phonedAt([cam(0, [0.0, 1.8, 9.0], [0, -0.1, 0], 9.5), cam(15, [0.4, 1.6, 8.6], [0.3, -0.1, 0], 9.5), cam(30, [0.0, 1.8, 9.2], [0, 0.0, 0], 9.5)], [[0.0, [0.2, -0.6, -0.2], 6.6], [10.2, [0.0, 1.6, -1.4], 5.2], [13.6, [0.2, -0.6, -0.2], 6.6]]),
      shots: [S3, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 9.4, dur: 1.0, stagger: 0.2 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our ARTSCAN event logic; the focus toy x = I/(1 + ΣI)', up: 0.86 },
    },
    {
      id: 'perceptual-stability', dur: 30, title: 'An iron scaffold behind two jumping lenses',
      beats: [
        { at: 0.4, say: 'Two eyes, two views: the disparities between them give depth.' },
        { at: 4.8, say: 'A random dot stereogram: copy a random image, shift the hidden square.' },
        { at: 9.2, say: `The shift covers dots and leaves a gap: ${V.RDS.refilled.length} cells refilled at random.` },
        { at: 13.6, say: `At disparity ${V.RDS.d}, ${f3(V.RDS_IN_D)} of the square's dots match; at zero, ${f3(V.RDS_IN_0)}.` },
        { at: 18.0, say: 'Every saccade changes every retinotopic match, yet the shape stays fused.' },
        { at: 22.4, say: 'An iron scaffold, kept head-centred by gain fields, holds the boundary.' },
        { at: 26.4, say: 'Rods carry it back to each new eye position to guide filling-in.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.2, 9.0], [0, 0.3, 0], 9.5), cam(15, [0.0, 1.0, 8.6], [0, 0.3, 0], 9.5), cam(30, [0.3, 1.2, 9.2], [0.2, 0.3, 0], 9.5)], [[0.0, [-2.6, 0.2, -0.3], 3.4], [4.8, [0.0, 2.1, -1.5], 4.4], [6.6, [2.6, 0.2, -0.3], 3.4], [9.2, [0.0, 2.1, -1.5], 4.4], [13.6, [0.0, 2.0, -1.5], 4.4], [18.0, [0.0, 0.4, 0.0], 5.0], [23.4, [-0.75, -1.25, -0.6], 3.0]]),
      shots: [S3, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 9.4, dur: 1.0, stagger: 0.2 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our stereogram: 16 × 12 dots, square 6 × 6 shifted by 2, fixed seed', up: 0.86 },
    },
    {
      id: 'wheres-waldo', dur: 28, title: 'A bell that lights its lanterns',
      beats: [
        { at: 0.4, say: 'An invariant category knows what, never where: position was stripped away.' },
        { at: 4.8, say: 'To find Waldo, What must reach back into Where.' },
        { at: 9.2, say: 'The name bell sounds down the threads by which its views were learned.' },
        { at: 13.6, say: `A primed lantern alone stays dark (${f3(V.MATCH.prime.x)}); with its view present, it lights.` },
        { at: 18.0, say: `Four objects at ${f1(0.5)}, the primed one ${f1(0.8)}: it wins the shroud, ${f3(V.WALDO.final[1])}.` },
        { at: 22.4, say: 'With no bell, equal inputs: no winner, and nowhere to look.' },
        { at: 25.4, say: 'Context, value and goals join later, in Chapters 12 to 14.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 2.0, 9.4], [0, 0.4, 0], 10), cam(14, [0.0, 2.2, 9.0], [0, 0.3, 0], 10), cam(28, [0.3, 1.8, 9.4], [0.2, 0.2, 0], 10)], [[0.0, [0.0, 0.0, 0.0], 7.0], [10.2, [0.0, 1.0, -0.4], 6.4], [14.6, [-0.9, -0.8, 0.2], 3.0], [18.0, [-0.9, -0.8, 0.5], 3.6], [21.6, [2.6, 1.4, -1.4], 4.0]]),
      shots: [S3, { at: 9.4, dur: 1.0, stagger: 0.2 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our toy: bottom-up 0.5, the prime adds 0.3; choice net f = 4x²', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 6; on Wikipedia, random dot stereogram and visual search (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Random_dot_stereogram',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The swap events, the stereogram, the priming values and the choice network are ours, computed by js/core/cmrb/attention.js, art.js and c10-seeing.js.',
});

export const ANCHORS = Object.freeze({
  domain: 'Workshop and stage tricks',
  anchors: Object.freeze([
    Object.freeze({ noun: 'curtain', shares: 'hides a swap made behind it' }),
    Object.freeze({ noun: 'scaffold', shares: 'holds a frame still while the work moves' }),
    Object.freeze({ noun: 'dice', shares: 'scatter marks that carry no pattern alone' }),
  ]),
});

export const CAST = Object.freeze([
  part('target swapping', 'thread', 'thread', 'target-swapping', 'a swap during a saccade, with no attention shift, binds the new object\'s views to the active invariant category', 'beads of a second object strung on the first object\'s thread because the cloth never lifted',
    'c10d4.target-swapping', 'The delay at which reset appears is an untested prediction, and attention shifts, not clock time, are the trigger.'),
  part('stable binocular boundaries', 'scaffold', 'iron', 'perceptual-stability', 'a head-centred binocular boundary that keeps the fused square while every retinotopic match changes', 'an iron scaffold held still behind two lenses that jump across a random dot sheet',
    'c10d4.perceptual-stability', 'The scaffold is a predictively updated neural boundary representation, not a fixed frame.'),
  part('What-to-Where search', 'bell', 'brass', 'wheres-waldo', 'the invariant category primes its view categories; the primed place with matching input wins the shroud', 'a name bell whose sound runs down the threads and lights lanterns where its views are',
    'c10d4.wheres-waldo', 'In the brain the priming combines with bottom-up input and value signals; the bell broadcasts nothing by itself.'),
  part('priming obeys the matching rule', 'lantern', 'glass', 'wheres-waldo', 'a top-down prime alone leaves a cell at rest; with bottom-up input it fires', 'a lantern that stays dark on the bell\'s sound alone and lights where its view is present',
    'c10d4.lantern', 'Lanterns burn by themselves once lit; a primed cell needs its input every moment, and its gain is set by the matching circuit.'),
]);

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** The lantern's cell dx/dt = -A x + (B - x) E - (C + x) N integrated by RK4 from x0 until it has settled (40 time constants). */
function lanternCell({ A, B, C, E, N }, x0) {
  const d = (x) => -A * x + (B - x) * E - (C + x) * N; const rate = A + E + N; const dt = 0.05 / rate; let x = x0;
  for (let s = 0; s < 800; s += 1) { const k1 = d(x); const k2 = d(x + 0.5 * dt * k1); const k3 = d(x + 0.5 * dt * k2); const k4 = d(x + dt * k3); x += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); }
  return x;
}
export const PROOFS = Object.freeze({
  'c10d4.target-swapping': P('For one to three glimpses of the first object and one to three of the swapped one, with or without a saccade marked at the swap: when the swap comes with no attention shift, all glimpses join one category and nothing resets; when attention shifts to the second object first, the two get separate categories and exactly one reset.',
    () => every(grid([1, 2, 3], [1, 2, 3], [true, false], ['swap', 'shift']), ([k, m, sacc, mode]) => {
      const ev = []; const pv = Array.from({ length: k }, (_, i) => `p${i}`); const qv = Array.from({ length: m }, (_, i) => `q${i}`);
      pv.forEach((v) => ev.push({ look: 0, view: v })); if (sacc) ev.push({ saccade: true });
      qv.forEach((v, i) => ev.push(mode === 'swap' ? (i === 0 ? { swap: 1, view: v } : { look: 0, view: v }) : { look: 1, view: v }));
      const r = artscan(ev);
      if (mode === 'swap') return r.categories.length === 1 && r.resets === 0 && sameSet(r.categories[0], [...pv, ...qv]) ? true : 'swap separated';
      return r.categories.length === 2 && r.resets === 1 && sameSet(r.categories[0], pv) ? true : 'shift merged';
    })),
  'c10d4.perceptual-stability': P('For stereograms with five seeds, disparities 1 to 3 and two square sizes: inside the square every dot of the left image matches the right image at the disparity; outside it every dot matches at zero; exactly d cells per square row were refilled; and each image alone has between 30% and 70% dots, no monocular cue.',
    () => every(grid([1, 2, 3, 4, 5], [1, 2, 3], [[5, 11, 3, 9], [6, 12, 2, 10]]), ([seed, d, region]) => {
      const r = stereogram({ seed, d, region }); const [x0, x1, y0, y1] = region;
      const xs = []; for (let x = x0; x < x1; x += 1) xs.push(x); const ys = []; for (let y = y0; y < y1; y += 1) ys.push(y);
      if (fuseShare(r, d, { xs, ys }) !== 1) return 'square not fused at d';
      const ox = []; for (let x = 0; x < 16; x += 1) if (x < x0 - d || x >= x1) ox.push(x);
      if (fuseShare(r, 0, { xs: ox, ys: [...Array(12).keys()] }) !== 1) return 'outside not fused at 0';
      if (r.refilled.length !== d * (y1 - y0)) return 'refill count';
      const dens = (img) => img.flat().reduce((a, b) => a + b, 0) / (16 * 12);
      return [r.left, r.right].every((img) => dens(img) > 0.3 && dens(img) < 0.7) ? true : 'density';
    })),
  'c10d4.wheres-waldo': P('Two to four objects with equal bottom-up input (0.3 to 0.5), one primed by 0.3 or 0.4 (first or last place): the primed place alone keeps the shroud in the choice network (f = 4x², 20 units on, 40 off); with no prime, equal inputs choose nothing.',
    () => every(grid([2, 3, 4], [0.3, 0.4, 0.5], [0.3, 0.4], ['first', 'last']), ([k, base, prime, where]) => {
      const j = where === 'first' ? 0 : k - 1; const inputs = Array.from({ length: k }, (_, i) => base + (i === j ? prime : 0));
      const r = shroud({ f: SHROUD_SIGNALS.square, inputs, dt: 0.02 });
      if (r.winner !== j) return `winner ${r.winner} of ${inputs}`;
      return shroud({ f: SHROUD_SIGNALS.square, inputs: Array(k).fill(base), dt: 0.02 }).winner === null ? true : 'equal inputs chose';
    })),
  'c10d4.lantern': P('A prime alone leaves its cell at rest; with matching input it fires: for A from 0.1 to 8 and B = C from 0.5 to 3, the cell dx/dt = −A x + (B − x)E − (C + x)N integrated by RK4 from rest and from a leftover activity of 0.4 settles at matchCases\' value in every case (to 1e-9), at 0 for the prime alone (E = N = 1), above 0 for the prime with bottom-up input (E = 2, N = 1) and for input alone (E = 1, N = 0). Negative control: with the off-surround\'s reversal halved (C = B/2) the prime alone settles above 0, which the rest check rejects.',
    () => control(every(grid([0.1, 0.25, 0.5, 1, 2, 4, 8], [0.5, 1, 3]), ([A, B]) => {
      const c = matchCases({ A, B, C: B });
      for (const [k, E, N] of [['prime', 1, 1], ['match', 2, 1], ['bottomUp', 1, 0]]) {
        for (const x0 of [0, 0.4]) { const x = lanternCell({ A, B, C: B, E, N }, x0); if (Math.abs(x - c[k].x) > 1e-9) return `${k} from ${x0}: ${x} against ${c[k].x}`; }
      }
      const prime = lanternCell({ A, B, C: B, E: 1, N: 1 }, 0.4);
      if (Math.abs(prime) > 1e-9) return `prime ${prime}`;
      return lanternCell({ A, B, C: B, E: 2, N: 1 }, 0) > 0 && lanternCell({ A, B, C: B, E: 1, N: 0 }, 0) > 0 ? true : 'match silent';
    }), () => Math.abs(lanternCell({ A: 1, B: 1, C: 0.5, E: 1, N: 1 }, 0)) > 1e-9, 'an unbalanced prime stayed at rest'),
  ),
});

// ---- sets ------------------------------------------------------------------------------------------------------------------
const OBJ = { c: [-1.6, 0.2], w: 1.1, d: 0.9, top: FY + 0.45 }; const OBJ2 = { c: [0.6, 0.2], w: 1.0, d: 0.8, top: FY + 0.45 }; const BX = [2.3, FY, 0];
const swapSet = set('sw', (l) => {
  const swapped = l >= 7.0 && l < 13.6 ? 1 : l >= 13.6 ? 0 : 0; const blink = win(l, 6.6, 7.0, 7.0, 7.4);
  const late = l >= 13.6; const slide = late ? clamp01((l - 14.4) / 1.0) : 0; const strike = late ? win(l, 15.4, 15.7, 16.6, 17.2) : 0;
  const out = [
    table('sw-table', [0, 0], 8.0, 2.4, { tint: '#262226' }),
    ...waxShape('sw-p', OBJ.c, [OBJ.w, 0.45, OBJ.d], { tint: swapped ? '#9fc3cf' : '#efe2c4', lit: 0.8 - 0.6 * blink }),
    ...waxShape('sw-q', OBJ2.c, [OBJ2.w, 0.45, OBJ2.d], { tint: '#9fc3cf', lit: 0.5, from: 3 }),
    ...cloth('sw-c', [OBJ, OBJ2], [1 - slide, slide], { Y: 0.45 }),
    ...resetBox('sw-box', BX, { strike }),
    // the threads of beads rest on a wooden rack behind the objects
    { id: 'sw-rack-rail', kind: 'bar', material: 'wood', channel: 1, a: [-2.9, 0.795, -0.8], b: [1.2, 0.795, -0.8], thick: 0.03, g: 30, from: 1 },
    ...[-2.9, 1.2].map((x, i) => ({ id: `sw-rack-post${'LR'[i]}`, kind: 'bar', material: 'wood', channel: 1, a: [x, FY, -0.8], b: [x, 0.81, -0.8], thick: 0.04, g: 16, from: 1 })),
  ];
  if (!late) out.push(...beadString('sw-s', [-2.6, 0.9, -0.8], [0.4, 0.9, -0.8], l < 5 ? 1 : l < 7.2 ? 2 : 3, { from: 1, to: 3 }));
  else {
    out.push(...beadString('sw-a', [-2.6, 0.9, -0.8], [-1.1, 0.9, -0.8], 2, { from: 3 }));
    out.push(...beadString('sw-b', [-0.6, 0.9, -0.8], [0.9, 0.9, -0.8], l > 16 ? 1 : 0, { from: 3, tint: '#9fc3cf' }));
  }
  out.push(...slate('sw-sl', [0, 1.9, -1.6], [`swap in the blink: ${V.SWAP.categories.map((c) => c.join(' ')).join(' | ')}, resets ${V.SWAP.resets}`, `attention first: ${V.SWAP_LATE.categories.map((c) => c.join(' ')).join(' | ')}, resets ${V.SWAP_LATE.resets}`], { h: 0.16, from: 2, froms: [2, 3], ink: 'gold' }));
  return out;
}, (l, end) => [
  lab('bl', 'the blink of a saccade: swapped', [OBJ.c[0], 0.6, 0.6], { tone: 'ember', size: 'sm', alpha: win(l, 6.8, 7.2, 9.0, 9.4) }),
  lab('one', 'the cloth never lifted: one thread', [-1.1, 1.3, -0.8], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('two', 'the cloth left first: the hammer falls, two threads', [-0.3, 1.3, -0.8], { tone: 'gold', size: 'xs', alpha: win(l, 16.0, 16.6, 21.8, 22.2) }),
  lab('zk', 'Zoccolan and colleagues (2007); morphs: Akrami and colleagues (2009), high vigilance', [0, FY - 0.35, 1.4], { tone: 'light', size: 'xs', alpha: win(l, 22.8, 23.4, 26.0, 26.4) }),
  lab('brk', 'the analogy breaks: the reset delay is an untested prediction; attention shifts, not clocks, trigger it', [0, FY - 0.35, 1.4], { tone: 'dim', size: 'xs', alpha: end(26.6) }),
]);

const DOT = 0.16;
const dots = (id, img, x0, y0, z, o = {}) => {
  const pts = []; img.forEach((row, y) => row.forEach((v, x) => { if (v) pts.push([x0 + DOT * x, y0 - DOT * y, z]); }));
  return { id, kind: 'spheres', material: 'stone', channel: 2, tint: '#1b1a1e', radius: 0.05, points: pts, g: 300, ...o };
};
const fusedPts = () => { const [x0, x1, y0, y1] = V.RDS.region; const pts = []; for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) if (V.RDS.left[y][x]) pts.push([-1.2 + DOT * (x - 1), 1.1 - DOT * y, 0.15]); return pts; };
const stability = set('st', (l) => {
  const jump = Math.floor(Math.max(0, l - 18.0) / 1.3) % 3; const lx = [-0.6, 0, 0.6][jump];
  return [
    table('st-table', [0, 0], 8.4, 2.0, { tint: '#2b2622' }),
    // each eye's image is a sheet on its own easel on the table
    { id: 'st-bl-sheet', kind: 'slab', material: 'chalk', channel: 1, tint: '#f4efe2', pos: [-2.6, 0.2, -0.3], size: [2.8, 2.2, 0.06], g: 120, k: 0.7 },
    ...easel('st-bl-ez', { x: [-4.0, -1.2], y: [-0.9, 1.3], z: -0.3, d: 0.06, floorY: FY }),
    { id: 'st-br-sheet', kind: 'slab', material: 'chalk', channel: 1, tint: '#f4efe2', pos: [2.6, 0.2, -0.3], size: [2.8, 2.2, 0.06], g: 120, k: 0.7, from: 1 },
    ...easel('st-br-ez', { x: [1.2, 4.0], y: [-0.9, 1.3], z: -0.3, d: 0.06, floorY: FY, from: 1 }),
    dots('st-bl-dots', V.RDS.left, -3.8, 1.1, -0.22),
    dots('st-br-dots', V.RDS.right, 1.4, 1.1, -0.22, { from: 1 }),
    { id: 'st-sq', kind: 'spheres', material: 'gold', channel: 3, radius: 0.055, points: fusedPts(), g: 120, from: 3, float: 'the fused square: a percept seen in depth in front of both images' },
    ...lensPair(lx),
    ...[-1.25, -0.3].map((x, i) => ({ id: `st-sc-foot${'LR'[i]}`, kind: 'slab', material: 'iron', channel: 1, pos: [x, FY + 0.02, -0.85], size: [0.2, 0.04, 0.3], g: 10, from: 4 })),
    ...[[-1.25, 1.2, -1.25, FY + 0.04], [-0.3, 1.2, -0.3, FY + 0.04], [-1.25, 1.2, -0.3, 1.2], [-1.25, -0.0, -0.3, -0.0]].map(([a, b, c, d], i) => ({ id: `st-sc-bar${i}`, kind: 'bar', material: 'iron', channel: 1, a: [a, b, -0.85], b: [c, d, -0.85], thick: 0.035, g: 30, from: 4 })),
    ...slate('st-sl', [0, 2.25, -1.6], ['1 copy  2 shift the square  3 refill the gap', `fused at ${V.RDS.d}: ${f3(V.RDS_IN_D)} · at 0: ${f3(V.RDS_IN_0)} ·`, `outside at 0: ${f3(V.RDS_OUT_0)}`], { h: 0.15, from: 1, froms: [1, 3, 3], ink: 'gold' }),
  ];
}, (l, end) => [
  lab('l', 'left eye', [-2.6, -1.05, -0.2], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 5.6, 6.0) }),
  lab('r', 'right eye: each image alone is noise', [2.6, -1.05, -0.2], { tone: 'light', size: 'xs', alpha: win(l, 6.0, 6.6, 12.8, 13.2) }),
  lab('f', 'fused: the hidden square stands out', [-0.75, 1.5, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 14.2, 14.8, 21.8, 22.2) }),
  lab('fg', 'Fang and Grossberg (2009): first fusion takes tens to hundreds of ms', [0, FY - 0.35, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 14.2, 14.8, 21.8, 22.2) }),
  lab('brk', 'the analogy breaks: the scaffold is a predictively updated neural boundary, not a fixed frame (3D ARTSCAN)', [0, FY - 0.35, 1.2], { tone: 'dim', size: 'xs', alpha: end(22.8) }),
]);
function lensPair(x) { return [...standLens('st-le0', x - 0.5, 0.75), ...standLens('st-le1', x + 0.5, 0.75)]; }

const SPOT = [-2.7, -0.9, 0.9, 2.7]; const BELL = [0, 2.75, -0.6]; const LIP = [0, 2.2, -0.6]; const LY = FY + 0.4 + 0.17; // the bell's crown and lip; a lantern stands on each object
const waldo = set('wd', (l) => {
  const ring = win(l, 9.6, 10.4); const choose = l >= 18.0 && l < 22.4 ? 1 : 0; const none = l >= 22.4;
  const out = [table('wd-table', [0, 0], 8.0, 2.4, { tint: '#262124' }), ...propBell('wd-bell', { top: BELL, height: 0.5, swing: 0.2 * Math.sin(7 * l) * ring, floorY: FY }).pieces];
  SPOT.forEach((x, i) => {
    out.push(...waxShape(`wd-o${i}`, [x, 0.3], [0.8, 0.4, 0.7], { tint: i === 1 ? '#d9b26a' : '#cfc6b4', lit: 0.5 }));
    out.push({ id: `wd-t${i}`, kind: 'tubes', material: 'thread', channel: 1, tint: '#f0d38a', paths: [[LIP, [x * 0.6, 1.0, -0.4], [x, LY + 0.18, 0.1]]], thick: 0.012, g: 30, from: 1, alpha: 0.4 + 0.6 * ring });
    const lit = i === 1 && !none ? (l > 13.6 ? 1 : 0.15) : 0.08;
    out.push({ id: `wd-l${i}`, kind: 'slab', material: 'glass', channel: 2, tint: '#e8d8a8', pos: [x, LY, 0.1], size: [0.26, 0.34, 0.26], g: 30, from: 1 });
    if (lit > 0.1) out.push({ ...cloud('fire', [x, LY, 0.1], [0.12, 0.2, 0.12], { g: 120, k: 1.2, from: 2 }), id: `wd-f${i}` });
  });
  out.push(...cloth('wd-c', [{ c: [SPOT[1], 0.3], w: 0.8, d: 0.7, top: LY + 0.17 }], [choose], { Y: 0.2, from: 3 }));
  out.push(...standLens('wd-eye', none ? 0 : choose ? SPOT[1] : 0, 1.0));
  out.push(...slate('wd-sl', [3.0, 1.9, -1.6], [`inputs ${V.WALDO_INPUT.map(f1).join(' ')}`, `shroud ${V.WALDO.final.map(f3).join(' ')}`, `no bell: winner ${V.NO_BELL.winner === null ? 'none' : V.NO_BELL.winner}`], { h: 0.15, from: 3, froms: [3, 3, 4], ink: 'gold' }));
  return out;
}, (l, end) => [
  lab('ring', 'the name bell rings', [BELL[0], BELL[1] + 0.6, BELL[2]], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('lit', 'lit only where Waldo\'s view is present', [SPOT[1], 1.2, 0.1], { tone: 'gold', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('gz', 'the gaze goes to the winner', [SPOT[1], -0.6, 1.2], { tone: 'gold', size: 'xs', alpha: win(l, 18.6, 19.2, 22.0, 22.4) }),
  lab('brk', 'the analogy breaks: priming combines with input and value; the bell broadcasts nothing by itself', [0, FY - 0.35, 1.4], { tone: 'dim', size: 'xs', alpha: end(22.8) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'target-swapping': swapSet, 'perceptual-stability': stability, 'wheres-waldo': waldo }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
