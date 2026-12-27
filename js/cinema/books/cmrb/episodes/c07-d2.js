/**
 * Film c07, deep dive 2: "Hyperacuity and the Inverted U of illusory contours" (plan: coverage/s2.json c07d2, clusters ch04.R
 * and ch04.S). It branches from the scene "cc-loop".
 *   near         a sand trough: a test crest and a flank crest inside one brass sieve frame (one simple cell): a like flank
 *                pulls the crest toward it, an opposite one pushes it away
 *   far          the flank farther off, an iron pressure ring round it (the polarity-blind spatial competition): the crest is
 *                pushed away whatever the flank; split between the eyes, only the push survives
 *   inverted-u   candles crowding along a cake's edge: the sugar line brightens, then dims (Lesher and Mingolla's Inverted U)
 *   laminar      analog coherence, and the cake sliced into layers: the BCS recast in the laminae of V1 and V2
 * Every number is computed (js/core/cmrb/boundary.js hyperacuity, invertedU, analogLevel; gauss.js for the drawn profiles) and
 * rounded half up; the amplitudes, distances and the Inverted U's constants are ours, labelled so on screen.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { set, lab, win, at as cam, every } from '../../../episodes/ep01-parts.js';
import * as K from '../../../../core/cmrb/boundary.js';
import { sumAt } from '../../../../core/cmrb/gauss.js';
import { floor, curve, FLOOR_Y, phonedAt } from './c04-parts.js';
import { chalkBoard, pedestal } from './c03-kit.js';
import { f2, f3, HYPER, IU_CURVE, IU_PEAK, ANALOG } from './c07-values.js';

const FT = FLOOR_Y + 0.03; // the floor slab's upper face
const hash = (j, s) => { const x = Math.sin(j * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const iu = (n) => IU_CURVE.find((c) => c.n === n);

export const PLAY = Object.freeze({
  id: 'c07d2',
  title: 'Hyperacuity and the Inverted U of illusory contours',
  scenes: [
    {
      id: 'near', dur: 30, title: 'Two crests under one sieve',
      beats: [
        { at: 0.4, say: 'Judge where a test line sits while a flank line stands nearby.', concept: 'hyperacuity' },
        { at: 5.0, say: 'Close by, a like flank attracts the test; an opposite one repels.' },
        { at: 9.6, say: 'Both fall inside one simple cell, which pools a single polarity.' },
        { at: 14.2, say: `A like flank adds on its side: the crest moves to ${f3(HYPER.same.peak)}.` },
        { at: 19.0, say: `An opposite flank subtracts there: the crest moves to ${f3(HYPER.opposite.peak)}.` },
        { at: 24.0, say: 'Perceived position is the peak of activity, not the pile.' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.6, 9.0], [0.0, 0.0, 0], 8.5), cam(30, [0.3, 0.7, 8.6], [0.2, 0.0, 0], 8.5)], [[0, [0.3, -0.2, 0], 5.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 14.4, dur: 1.4, stagger: 0.3 }, { at: 19.2, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our profiles: unit Gaussians, flank 0.3 at 0.8', up: 0.86 },
    },
    {
      id: 'far', dur: 28, title: 'A ring that pushes',
      beats: [
        { at: 0.4, say: 'Farther off, the flank repels whatever its polarity.' },
        { at: 4.8, say: 'Complex cells pool both polarities; their competition is centred on the flank.' },
        { at: 9.4, say: `It lowers the test's flank side: the peak moves to ${f3(HYPER.far.peak)}.` },
        { at: 14.0, say: 'The same competition makes end cuts hyperacute.' },
        { at: 18.4, say: 'Test in one eye, flank in the other: repulsion survives, attraction goes.' },
        { at: 23.2, say: 'So monocular simple cells come first, binocular competition later.' },
      ],
      camera: phonedAt([cam(1.5, [0.0, 0.6, 9.0], [0.2, 0.0, 0], 8.5), cam(28, [0.3, 0.8, 8.8], [0.3, 0.0, 0], 8.5)], [[0, [0.6, -0.2, 0], 5.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.6, dur: 1.4, stagger: 0.3 }, { at: 18.6, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our inhibition: 0.3, centred on a flank at 2', up: 0.86 },
    },
    {
      id: 'inverted-u', dur: 34, title: 'Candles along a cake',
      beats: [
        { at: 0.4, say: 'Line ends induce an illusory edge; pack more lines along it.' },
        { at: 5.0, say: 'Bipoles alone would sum more input: always stronger.' },
        { at: 9.6, say: 'But neighbours compete first, and closer neighbours compete harder.' },
        { at: 14.2, say: `Each line nets max(0, 1 − 1.2·exp(−s²/2)); the total peaks at ${IU_PEAK.n} lines.`, concept: 'the Inverted U' },
        { at: 19.4, say: `${IU_PEAK.n} lines give ${f2(IU_PEAK.total)}; 10 give ${f2(iu(10).total)}; 20 give ${f2(iu(20).total)}.` },
        { at: 24.4, say: 'Pac-men grow one continuous edge, so their strength only rises.' },
        { at: 29.0, say: 'Dotted pac-man edges should bring the Inverted U back.' },
      ],
      camera: phonedAt([cam(1.5, [0.0, 0.9, 9.4], [0.0, 0.0, 0], 9.5), cam(34, [0.2, 0.8, 9.2], [0.0, 0.0, 0], 9.5)], [[0, [-0.7, -0.6, 0], 5.6], [14.2, [1.1, -0.5, 0], 7.6], [24.4, [-0.7, -0.6, 0], 5.6]]),
      shots: [{ at: 0.4, dur: 2.4, stagger: 0.5, lift: 0.6 }, { at: 9.8, dur: 1.4, stagger: 0.3 }, { at: 14.4, dur: 1.4, stagger: 0.3 }, { at: 19.6, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our toy: side 10, inhibition 0.6 per neighbour, width 1', up: 0.86 },
    },
    {
      id: 'laminar', dur: 26, title: 'The cake sliced',
      beats: [
        { at: 0.4, say: 'A chosen grouping must be coherent, its rivals suppressed.', concept: 'analog coherence' },
        { at: 4.8, say: `And analog: evidence 0.5 settles at ${f3(ANALOG.weak)}, evidence 2 at ${f3(ANALOG.strong)}.` },
        { at: 9.4, say: 'One parameter set gave both only once the stages met cortical layers.' },
        { at: 14.0, say: 'LAMINART: V2 repeats V1\'s circuit at a larger scale.', concept: 'LAMINART' },
        { at: 18.6, say: 'Attention and learning joined the same layers; speech models followed.' },
        { at: 22.6, say: 'Universality is a proposal, not yet a tested prediction.' },
      ],
      camera: phonedAt([cam(1.5, [0.0, 0.8, 9.0], [0.0, 0.2, 0], 9), cam(26, [0.4, 0.9, 8.8], [0.2, 0.2, 0], 9)], [[0, [0.4, -0.2, 0], 6.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.6, dur: 1.6, stagger: 0.3 }],
      model: { text: 'our level: E/(1 + E) once rivals are gone', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapters 4 and 10; on Wikipedia, hyperacuity and illusory contours (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Hyperacuity_(scientific_term)',
  note: 'Our own drawings; the data of Badcock and Westheimer, Lesher and Mingolla and Shipley and Kellman are described in words, not reproduced. The profiles, the inhibition and the Inverted U\'s numbers are our toys with the right shape.',
});

export const ANCHORS = Object.freeze({
  domain: 'Bakery and workshop',
  anchors: Object.freeze([
    Object.freeze({ noun: 'sieve', shares: 'one frame that pools what falls inside it' }),
    Object.freeze({ noun: 'candle', shares: 'adds light to a line but crowds its neighbours' }),
    Object.freeze({ noun: 'flame', shares: 'burns lower when neighbours steal its air' }),
    Object.freeze({ noun: 'cake', shares: 'layers stacked one above another, sliced to show' }),
  ]),
});

export const CAST = Object.freeze([
  part('polarity-specific attraction and repulsion', 'sand', 'sand', 'near',
    'a test profile plus a flank inside one simple cell: a like flank adds, an opposite one subtracts', 'two crests of sand in one trough: a sand flank pulls the crest toward it, a hollow pushes it away',
    'c07d2.near', 'Positions shift by a fraction of a field; sand stands for an activity profile whose peak is the perceived place.'),
  part('one simple cell pooling', 'sieve', 'brass', 'near',
    'the receptive field of one simple cell that sees both test and flank', 'a brass sieve frame over both crests',
    'c07d2.sieve', 'A sieve sorts grains by size; a simple cell sums contrast of one sign over its field.'),
  part('crowding in spatial competition', 'candle', 'wax', 'inverted-u',
    'each line end inhibited by its neighbours, harder as spacing shrinks, before bipoles sum them', 'candles along a cake\'s edge lighting a sugar line',
    'c07d2.inverted-u', 'Candles burn by chemistry; line ends interact by inhibition, and the numbers are a toy with the right shape.'),
  part('a line\'s net signal shrinking with density', 'flame', 'fire', 'inverted-u',
    'one line\'s net signal max(0, 1 − 2·inh·exp(−s²/2)), falling as spacing s shrinks', 'each flame burning lower as neighbours crowd in',
    'c07d2.flame', 'Flames steal oxygen; line ends lose activity to inhibition that recovers at once when neighbours go.'),
]);

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** The test plus flank profile written out, e^(−x²/2) + amp·e^(−(x − at)²/2), independent of gauss.js. */
const profile = (x, amp, at) => Math.exp(-(x * x) / 2) + amp * Math.exp(-((x - at) ** 2) / 2);
/** The highest point of the profile on a 0.0005 grid over [−3, 3] (a brute scan, not the slope-root search of gauss.js). */
function scanPeak(amp, at) {
  let best = -Infinity; let bx = 0;
  for (let k = 0; k <= 12000; k++) { const x = -3 + k * 0.0005; const y = profile(x, amp, at); if (y > best) { best = y; bx = x; } }
  return { peak: bx, height: best };
}
/** The pile's centre (centroid of the positive profile on the same grid): what a reading of the whole pile would report. */
function pileCentre(amp, at) {
  let m = 0; let mx = 0;
  for (let k = 0; k <= 12000; k++) { const x = -3 + k * 0.0005; const y = Math.max(0, profile(x, amp, at)); m += y; mx += x * y; }
  return mx / m;
}
/** The sieve's checks for one flank: the drawn sum is the written-out profile, the reported crest is the scanned maximum. */
function sieveCheck(peakOf, amp, at) {
  const comps = [{ mu: 0, sigma: 1 }, { mu: at, sigma: 1, amp }];
  for (let k = 0; k <= 40; k++) { const x = -3 + k * 0.15; if (Math.abs(sumAt(comps, x) - profile(x, amp, at)) > 1e-12) return 'the drawn profile is not the sum'; }
  const s = scanPeak(amp, at); const p = peakOf(amp, at);
  if (Math.abs(p - s.peak) > 1e-3) return `crest ${p} against the scanned maximum ${s.peak}`;
  if (Math.abs(profile(p, amp, at) - s.height) > 1e-6) return 'crest height';
  return true;
}
/** The continuous maximiser of n·[1 − 2·inh·e^(−(side/n)²/(2w²))]⁺ by golden-section search on [2, 60] (a real-valued n, not the curve). */
function goldenPeak(side, inh, width) {
  const f = (n) => n * Math.max(0, 1 - 2 * inh * Math.exp(-((side / n) ** 2) / (2 * width * width)));
  let a = 2; let b = 60; const g = (Math.sqrt(5) - 1) / 2;
  for (let i = 0; i < 200; i++) { const c = b - g * (b - a); const d = a + g * (b - a); if (f(c) >= f(d)) b = d; else a = c; }
  return (a + b) / 2;
}
/** The first n at which a line's net signal is gone: spacing side/n at most w·√(2 ln(2·inh)) (none when inh ≤ 0.5). */
const onset = (side, inh, width) => (inh > 0.5 ? Math.ceil(side / (width * Math.sqrt(2 * Math.log(2 * inh))) - 1e-9) : Infinity);
/** The Inverted U's checks on one parameter set for a curve maker `curveOf(n)` -> totals. */
function invertedCheck(totals, side, inh, width) {
  const c = totals; const top = c.indexOf(Math.max(...c));
  if (top === 0 || top === c.length - 1) return 'no interior peak';
  for (let i = 1; i <= top; i++) if (c[i] < c[i - 1] - 1e-12) return 'falls before the peak';
  for (let i = top + 1; i < c.length; i++) if (c[i] > c[i - 1] + 1e-12) return 'rises after the peak';
  const nStar = goldenPeak(side, inh, width); const nTop = top + 2;
  if (nTop !== Math.floor(nStar) && nTop !== Math.ceil(nStar)) return `peak at ${nTop}, continuous maximum at ${nStar}`;
  const z = onset(side, inh, width); const firstZero = c.findIndex((v) => v === 0);
  if (z <= 40 ? firstZero + 2 !== z : firstZero !== -1) return `gone at ${firstZero + 2}, expected ${z}`;
  return true;
}

export const PROOFS = Object.freeze({
  'c07d2.near': P('Inside one cell the flank\'s sign decides: a positive flank term at distance 0.4..1.2 moves the peak toward it (peak > 0), a negative one away (peak < 0), and the shift grows with the amplitude.',
    () => every(grid([0.1, 0.2, 0.3, 0.4], [0.4, 0.8, 1.2], [1, -1]), ([a, at, sgn]) => {
      const p = K.hyperacuity({ amp: sgn * a, at }).peak; const q = K.hyperacuity({ amp: sgn * (a + 0.05), at }).peak;
      if (Math.sign(p) !== sgn) return `peak ${p} for sign ${sgn}`;
      if (!(Math.abs(q) >= Math.abs(p) - 1e-9)) return 'shift does not grow';
      return true;
    })),
  'c07d2.sieve': P('The sieve pools, and the crest is the peak, not the pile: for five flank amplitudes and four distances (20 cases) the drawn profile (gauss.js sumAt) equals the written-out sum e^(−x²/2) + a·e^(−(x − d)²/2) at 41 points, and the crest hyperacuity reports (a slope-root search) lies within 0.001 of the highest point found by scanning that sum every 0.0005 over [−3, 3], at its height; the film\'s three crests (0.159, −0.185, −0.073) are among them. Negative control: the centre of the whole pile, reported as the crest, misses the scanned maximum, which the check catches.',
    () => {
      const peakOf = (amp, at) => K.hyperacuity({ amp, at }).peak;
      const r = every(grid([-0.4, -0.3, -0.2, 0.2, 0.3], [0.8, 1.2, 2, 2.5]), ([amp, at]) => sieveCheck(peakOf, amp, at));
      if (r.ok && !(Math.abs(HYPER.same.peak - scanPeak(0.3, 0.8).peak) < 1e-3 && Math.abs(HYPER.opposite.peak - scanPeak(-0.3, 0.8).peak) < 1e-3 && Math.abs(HYPER.far.peak - scanPeak(-0.3, 2).peak) < 1e-3)) return { ok: false, cases: r.cases, fault: 'the film\'s crests' };
      return control(r, () => sieveCheck(pileCentre, 0.3, 0.8) !== true, 'the pile\'s centre passed for the crest');
    }),
  'c07d2.inverted-u': P('Candles along the edge give an Inverted U: for 27 parameter sets (side 8 to 12, inhibition 0.5 to 0.7, width 0.8 to 1.2), the total n·net for n = 2..40 rises to one interior peak and never rises after it; the peak sits at the floor or ceiling of the continuous maximiser found by golden-section search over real n; and the total is gone exactly from the first n whose spacing is at most w·√(2 ln(2·inh)) (never, for inhibition 0.5); the film\'s curve peaks at 6 lines. Negative control: bipoles summing without competition (total = n) have no interior peak, which the check catches.',
    () => {
      const r = every(grid([8, 10, 12], [0.5, 0.6, 0.7], [0.8, 1, 1.2]), ([side, inh, width]) => invertedCheck(K.invertedU.curve(2, 40, { side, inh, width }).map((x) => x.total), side, inh, width));
      const ns = goldenPeak(10, 0.6, 1);
      if (r.ok && !(IU_PEAK.n === 6 && (IU_PEAK.n === Math.floor(ns) || IU_PEAK.n === Math.ceil(ns)))) return { ok: false, cases: r.cases, fault: 'the film\'s peak' };
      return control(r, () => invertedCheck(Array.from({ length: 39 }, (_, i) => i + 2), 10, 0.6, 1) !== true, 'a sum without competition passed as an Inverted U');
    }),
  'c07d2.flame': P('Each flame burns lower as candles crowd: for 18 parameter sets and every n from 2 to 39 (684 cases), a line\'s net signal never rises when one more candle is added, falls strictly while it is still lit, and is out exactly from the first n whose spacing side/n is at most w·√(2 ln(2·inh)) (never, for inhibition 0.5). Negative control: an inhibition that weakens as neighbours close in makes a flame grow, which the check catches.',
    () => {
      const check = (net, side, inh, width, n) => {
        const a = net(n); const b = net(n + 1);
        if (b > a + 1e-12) return 'a flame grew when crowded';
        if (a > 0 && !(b < a)) return 'a lit flame did not fall';
        if ((a === 0) !== (n >= onset(side, inh, width))) return `flame at n ${n}: ${a}, onset ${onset(side, inh, width)}`;
        return true;
      };
      const r = every(grid([8, 10], [0.5, 0.6, 0.7], [0.8, 1, 1.2], Array.from({ length: 38 }, (_, i) => i + 2)), ([side, inh, width, n]) => check((m) => K.invertedU(m, { side, inh, width }).perLine, side, inh, width, n));
      const wrong = (m) => Math.max(0, 1 - 1.2 * Math.exp(-((m / 10) ** 2) / 2));
      return control(r, () => check(wrong, 10, 0.6, 1, 5) !== true, 'a flame that grows with crowding');
    }),
});


// =============================================== near / far: the trough ====================================================
const TR_Y = -1.2; const HY = 1.5; const XS = 1.1; // x of the model to world: x * XS
const X = (x) => x * XS;
const heap = (comps) => (j) => { const x = -3 + ((j * 0.618034) % 1) * 6.4; const v = (j * 0.7548777) % 1; const y = Math.max(0, sumAt(comps, x)); return [X(x), TR_Y + 0.06 + v * y * HY, (((j * 0.5698403) % 1) - 0.5) * 0.4]; };
const trough = (id) => [
  floor(`${id}-floor`),
  { id: `${id}-tray`, kind: 'slab', material: 'stone', channel: 1, tint: '#6b5d4c', pos: [0, TR_Y - 0.05, 0], size: [7.4, 0.1, 0.9], g: 120 },
  { id: `${id}-back`, kind: 'slab', material: 'stone', channel: 1, tint: '#3a352f', pos: [0, (FT + TR_Y + 2.1) / 2, -0.5], size: [7.4, TR_Y + 2.1 - FT, 0.08], g: 120 },
  // the tray on four legs; a brass rail on two brackets from the back carries the pointers
  ...[-3.4, 3.4].flatMap((x) => [-0.3, 0.3].map((z) => ({ id: `${id}-leg${x > 0 ? 'R' : 'L'}${z > 0 ? 'f' : 'b'}`, kind: 'bar', material: 'wood', channel: 1, a: [x, FT, z], b: [x, TR_Y - 0.1, z], thick: 0.05, g: 12 }))),
  { id: `${id}-rail`, kind: 'bar', material: 'brass', channel: 1, a: [-3.6, TR_Y + 2.18, 0.3], b: [3.6, TR_Y + 2.18, 0.3], thick: 0.03, g: 40 },
  ...[-3.6, 3.6].map((x) => ({ id: `${id}-brk${x > 0 ? 'R' : 'L'}`, kind: 'bar', material: 'brass', channel: 1, a: [x, TR_Y + 2.18, -0.46], b: [x, TR_Y + 2.18, 0.3], thick: 0.03, g: 12 })),
];
const pointer = (id, x, o = {}) => ({ id, kind: 'bar', material: 'brass', channel: 3, a: [X(x), TR_Y + 2.15, 0.3], b: [X(x), TR_Y + 1.75, 0.3], thick: 0.03, g: 20, ...o });
const profileCurve = (id, comps, o) => curve(id, (x) => Math.max(0, sumAt(comps, x)), { x0: -3, x1: 3.2, n: 60, map: (x, y) => [X(x), TR_Y + 0.06 + y * HY, 0.25], material: 'chalk', thick: 0.025, ...o });
const T0 = [{ mu: 0, sigma: 1 }];
const SAME = [...T0, { mu: 0.8, sigma: 1, amp: 0.3 }]; const OPP = [...T0, { mu: 0.8, sigma: 1, amp: -0.3 }]; const FAR = [...T0, { mu: 2, sigma: 1, amp: -0.3 }];

const nearSet = set('nr', () => [
  ...trough('nr'),
  { id: 'nr-sand0', kind: 'cloud', material: 'sand', body: false, g: 900, k: 1, to: 1, points: heap(T0) },
  { id: 'nr-sand1', kind: 'cloud', material: 'sand', body: false, g: 900, k: 1, from: 1, to: 2, points: heap(SAME) },
  { id: 'nr-sand2', kind: 'cloud', material: 'sand', body: false, g: 900, k: 1, from: 2, points: heap(OPP) },
  { id: 'nr-sieve', kind: 'grid', material: 'brass', channel: 1, pos: [X(0.4), TR_Y + 0.9, 0.35], xs: [-1.9, -0.95, 0, 0.95, 1.9], ys: [-0.95, 0.95], z: 0, thick: 0.025, g: 100 },
  profileCurve('nr-c0', T0, { to: 1 }), profileCurve('nr-c1', SAME, { from: 1, to: 2 }), profileCurve('nr-c2', OPP, { from: 2 }),
  pointer('nr-p0', 0, { to: 1 }), pointer('nr-p1', HYPER.same.peak, { from: 1, to: 2 }), pointer('nr-p2', HYPER.opposite.peak, { from: 2 }),
  { id: 'nr-zero', kind: 'bar', material: 'iron', channel: 1, a: [0, TR_Y, 0.4], b: [0, TR_Y + 2.2, 0.4], thick: 0.008, g: 20 },
], (l, end) => [
  lab('t', 'test at 0', [0, TR_Y - 0.35, 0.5], { tone: 'light', size: 'xs', alpha: end(1.6) }),
  lab('sv', 'one simple cell\'s field', [X(0.4), TR_Y + 2.05, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 9.8, 10.4, 13.8, 14.2) }),
  lab('s', `like flank at 0.8: peak ${f3(HYPER.same.peak)}, toward it`, [X(1.2), TR_Y + 2.5, 0.3], { tone: 'gold', size: 'sm', alpha: win(l, 15.0, 15.6, 18.6, 19.0) }),
  lab('o', `opposite flank: peak ${f3(HYPER.opposite.peak)}, away`, [X(1.2), TR_Y + 2.5, 0.3], { tone: 'ember', size: 'sm', alpha: end(19.8) }),
  lab('brk', 'sand stands for an activity profile; the shifts are fractions of a field', [0, TR_Y + 2.9, 0], { tone: 'dim', size: 'xs', alpha: end(24.4) }),
]);

const RING = Array.from({ length: 25 }, (_, j) => { const a = (j / 24) * Math.PI * 2; return [X(2) + 0.55 * Math.cos(a), TR_Y + 0.5 + 0.45 * Math.sin(a), 0.32]; });
const farSet = set('fr', (l) => [
  ...trough('fr'),
  { id: 'fr-sand', kind: 'cloud', material: 'sand', body: false, g: 900, k: 1, points: heap(FAR) },
  { id: 'fr-flank', kind: 'bar', material: 'stone', channel: 1, tint: '#1e1e22', a: [X(2), TR_Y, 0.1], b: [X(2), TR_Y + 1.1, 0.1], thick: 0.05, g: 20 },
  { id: 'fr-ring', kind: 'tubes', material: 'iron', channel: 2, paths: [RING], thick: 0.035, g: 80, from: 1 },
  profileCurve('fr-c0', T0, { to: 1, material: 'chalk' }), profileCurve('fr-c1', FAR, { from: 1 }),
  pointer('fr-p0', 0, { to: 1 }), pointer('fr-p1', HYPER.far.peak, { from: 1 }),
  { id: 'fr-zero', kind: 'bar', material: 'iron', channel: 1, a: [0, TR_Y, 0.4], b: [0, TR_Y + 2.2, 0.4], thick: 0.008, g: 20 },
  { id: 'fr-split', kind: 'bar', material: 'rust', channel: 2, a: [X(1), TR_Y - 0.1, 0.45], b: [X(1), TR_Y + 2.3, 0.45], thick: 0.02, g: 30, from: 2, alpha: win(l, 19.0, 19.8) },
], (l, end) => [
  lab('fl', 'flank at 2, either polarity', [X(2), TR_Y - 0.35, 0.5], { tone: 'light', size: 'xs', alpha: end(1.6) }),
  lab('r', `peak ${f3(HYPER.far.peak)}: pushed away`, [X(-0.6), TR_Y + 2.5, 0.3], { tone: 'ember', size: 'sm', alpha: win(l, 10.2, 10.8, 18.2, 18.6) }),
  lab('ey', 'left eye: test · right eye: flank', [X(1), TR_Y + 2.55, 0.5], { tone: 'gold', size: 'xs', alpha: end(19.6) }),
  lab('surv', 'attraction lost (no shared simple cell); the push stays', [0, TR_Y + 2.9, 0], { tone: 'light', size: 'xs', alpha: end(20.4) }),
]);

// =============================================== inverted U: candles =======================================================
const CAKE_Y = -0.75; const EDGE = [-3.0, 1.6]; // the edge from x = -3 to x = 1.6 (side 10 in the model)
const SHOT_N = [3, 6, 10, 20];
const candleX = (n, i) => EDGE[0] + ((i + 0.5) / n) * (EDGE[1] - EDGE[0]);
const G0 = [2.25, -1.55, 0.2]; const GW = 1.9; const GH = 0.42; // the plot of the total against n (2..20)
const gmap = (n, y) => [G0[0] + ((n - 2) / 18) * GW, G0[1] + y * GH, G0[2]];

const candlesSet = set('cd', (l) => {
  const out = [
    floor('cd-floor'),
    { id: 'cd-cake', kind: 'slab', material: 'wax', channel: 1, tint: '#f1e2c4', pos: [(EDGE[0] + EDGE[1]) / 2, CAKE_Y - 0.55, 0], size: [5.2, 1.1, 1.4], g: 160 },
    ...chalkBoard('cd-board', [G0[0] + GW / 2 + 0.15, G0[1] + 1.0, 0.1], [2.4, 2.4], { chalk: true }),
    { id: 'cd-axes', kind: 'tubes', material: 'iron', channel: 1, paths: [[gmap(2, 0), gmap(20, 0)], [gmap(2, 0), gmap(2, 4.6)]], thick: 0.015, straight: true, g: 40 },
    curve('cd-curve', (n) => K.invertedU(Math.round(n)).total, { x0: 2, x1: 20, n: 19, map: (n, y) => gmap(n, y), material: 'brass', thick: 0.025, from: 2 }),
  ];
  SHOT_N.forEach((n, k) => {
    const net = iu(n).perLine;
    // a ridge of icing along the edge holds the candles (part of the candle row, so it shares the row's name)
    out.push({ id: `cd-c${k}-ridge`, kind: 'bar', material: 'wax', channel: 1, tint: '#f1e2c4', a: [EDGE[0], CAKE_Y + 0.035, 0.45], b: [EDGE[1], CAKE_Y + 0.035, 0.45], thick: 0.05, g: 30, from: k, to: k + 1 });
    for (let i = 0; i < n; i++) out.push({ id: `cd-c${k}-${i}`, kind: 'bar', material: 'wax', channel: 2, tint: '#f4f0e6', a: [candleX(n, i), CAKE_Y, 0.45], b: [candleX(n, i), CAKE_Y + 0.42, 0.45], thick: 0.035, g: 8, from: k, to: k + 1 });
    out.push({ id: `cd-fl${k}`, kind: 'cloud', material: 'fire', body: false, g: 40 * n, k: 1.2, from: k, to: k + 1, points: (j) => { const i = j % n; const u = hash(j, 3); return [candleX(n, i) + (hash(j, 4) - 0.5) * 0.06 * (1 - u), CAKE_Y + 0.48 + u * 0.35 * net, 0.45]; } });
    out.push({ id: `cd-sugar${k}`, kind: 'bar', material: 'glass', channel: 3, tint: '#fff2c8', a: [EDGE[0], CAKE_Y + 0.02, 0.72], b: [EDGE[1], CAKE_Y + 0.02, 0.72], thick: 0.01 + 0.012 * iu(n).total, g: 60, from: k, to: k + 1 });
    out.push({ id: `cd-dot${k}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.05, points: [gmap(n, iu(n).total)], g: 20, from: k, to: k + 1 });
  });
  return out;
}, (l, end) => {
  const k = l < 9.8 ? 0 : l < 14.4 ? 1 : l < 19.6 ? 2 : 3; const c = iu(SHOT_N[k]);
  return [
    lab('n', `${c.n} lines, spacing ${f2(c.spacing)}: each nets ${f2(c.perLine)}, total ${f2(c.total)}`, [-0.7, CAKE_Y + 1.2, 0.4], { tone: 'gold', size: 'sm', alpha: end(1.0) }),
    lab('pk', `peak: ${IU_PEAK.n} lines, ${f2(IU_PEAK.total)}`, [gmap(IU_PEAK.n, 0)[0], G0[1] + 4.6 * GH + 0.7, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 15.0, 15.6, 24.0, 24.4) }),
    lab('ax', 'contour strength against lines, 2 to 20', [G0[0] + GW / 2, G0[1] - 0.3, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 14.4, 15.0, 24.0, 24.4) }),
    lab('pac', 'pac-men: one edge grows, no new neighbours, no fall', [-0.7, CAKE_Y + 1.9, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 24.8, 25.4, 28.6, 29.0) }),
    lab('brk', 'candles burn by chemistry; line ends interact by inhibition', [-0.7, CAKE_Y + 1.9, 0.4], { tone: 'dim', size: 'xs', alpha: end(29.4) }),
  ];
});

// =============================================== laminar ===================================================================
const LAYERS = [['1', '#efe3c9'], ['2/3', '#e9c98f'], ['4', '#e0b07a'], ['5', '#d49a66'], ['6', '#c2845a']];
const laminarSet = set('lm', () => [
  floor('lm-floor'),
  ...pedestal('lm-stand', -1.6, 0, 1.0 - 4 * 0.48 - 0.22, { radius: 0.35, from: 1 }),
  { id: 'lm-step', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [2.1, (FT - 1.6) / 2, 0], size: [1.6, -1.6 - FT, 0.5], g: 30 },
  ...LAYERS.map(([, tint], i) => ({ id: `lm-l${i}`, kind: 'slab', material: 'wax', channel: 1, tint, pos: [-1.6, 1.0 - i * 0.48, 0], size: [3.0, 0.44, 1.2], g: 90, from: 1 })),
  ...LAYERS.map(([name], i) => ({ id: `lm-t${i}`, kind: 'text', text: name, pos: [-1.6, 1.0 - i * 0.48 - 0.08, 0.74], height: 0.24, font: 'mono', material: 'rust', channel: 3, from: 1 })),
  { id: 'lm-win', kind: 'bar', material: 'gold', channel: 2, a: [1.6, -1.6, 0], b: [1.6, -1.6 + 2.4 * ANALOG.strong, 0], thick: 0.12, g: 40 },
  { id: 'lm-weak', kind: 'bar', material: 'brass', channel: 2, a: [2.6, -1.6, 0], b: [2.6, -1.6 + 2.4 * ANALOG.weak, 0], thick: 0.12, g: 40 },
], (l, end) => [
  lab('w', `evidence 2: ${f3(ANALOG.strong)}`, [1.4, -1.6 + 2.4 * ANALOG.strong + 0.3, 0.3], { tone: 'gold', size: 'xs', alpha: end(5.2) }),
  lab('v', `evidence 0.5: ${f3(ANALOG.weak)}`, [2.9, -1.6 + 2.4 * ANALOG.weak + 0.3, 0.3], { tone: 'gold', size: 'xs', alpha: end(5.4) }),
  lab('co', 'coherent: rivals gone · analog: level set by its own evidence', [0.4, 2.2, 0], { tone: 'light', size: 'xs', alpha: win(l, 5.6, 6.2, 9.2, 9.6) }),
  lab('lam', 'layers of V1 and V2; V2 repeats V1 at a larger scale', [-1.6, 1.75, 0.3], { tone: 'gold', size: 'xs', alpha: end(14.4) }),
  lab('fam', '1997 bottom-up and horizontal · 1999 attention · 3D LAMINART · cARTWORD, LIST PARSE', [0.4, 2.2, 0], { tone: 'light', size: 'xs', alpha: end(18.8) }),
]);

const SETS = Object.freeze({ near: nearSet, far: farSet, 'inverted-u': candlesSet, laminar: laminarSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
