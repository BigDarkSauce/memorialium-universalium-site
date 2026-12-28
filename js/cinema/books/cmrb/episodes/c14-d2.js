/**
 * Film c14, deep dive 2: "Self-similar hierarchy, one model for many data, learning without awareness" (plan: coverage/s4.json
 * c14d2, clusters ch10.H, ch10.K, ch10.L). It branches from the scene "pedestals".
 *   self-similar        two iron sieves of one weave, the upper with the longer reach (ch10.H.1-H.3)
 *   model-many          a brass balance: flankers lift a light pan and sink a heavy one; the crossover b = e/k (ch10.K.1, K.2)
 *   many-data           a lantern that shields a target from its mask; parallel and perpendicular neighbours (ch10.K.3)
 *   learning-attention  a courtyard whose rim wears smooth in one direction though nobody watched (ch10.L.1-L.3)
 * Every number is computed by js/core/cmrb (laminar, boundary, c14-laminar); the parameters are ours and each scene says so.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { ownSet as set, lab, win, ease, txt, slateOn, tube, floor, FLOOR_Y, cloud, trail, flame, cam, loom, rod, phonedAt, FT } from './c14-kit.js';
import { chalkBoard } from './c03-kit.js';
import { balance } from '../../../../core/cinema/props.js';
import { flanker } from '../../../../core/cmrb/boundary.js';
import { gapNet } from '../../../../core/cmrb/c14-laminar.js';
import * as V from './c14-values.js';
import { PROOFS as ALL } from './c14-rigor.js';

const { f3 } = V;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const shotOf = (l, ats) => { let k = 0; ats.forEach((a, i) => { if (l >= a) k = i; }); return k; };
const SHOTS = [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }, { at: 25.8, dur: 1.0, stagger: 0.2 }];
const AT = SHOTS.map((s) => s.at);
const shots = (n) => SHOTS.slice(0, n);

export const PLAY = Object.freeze({
  id: 'c14d2',
  title: 'Self-similar hierarchy, one model for many data, learning without awareness',
  scenes: [
    {
      id: 'self-similar', dur: 30, title: 'Two sieves of one weave',
      beats: [
        { at: 0.4, say: 'LGN feeds V1\'s layers 4 and 6; V1\'s 2/3 feeds V2\'s 4 and 6.', concept: 'self-similar hierarchy' },
        { at: 4.6, say: 'The same two-path design, at a larger scale, with longer horizontal axons.' },
        { at: 8.8, say: 'Short V1 groupings lift signal above noise; long V2 groupings segment figures.' },
        { at: 13.0, say: `Flanks fade as e^(−d/λ). Two fire only if each exceeds ${f3(V.REACH1.s)}.` },
        { at: 17.2, say: `So V1 bridges half-gaps up to ${f3(V.REACH1.d)}, and V2 up to ${f3(V.REACH2.d)}.` },
        { at: 21.4, say: 'Close inducers: contours in V1 and V2. Wide ones: only in V2.' },
        { at: 25.6, say: 'Sieves sort by size; cortex groups by orientation, recurrently.' },
      ],
      camera: phonedAt([cam(0, [0.0, 2.7, 9.4], [0, 0.3, 0], 10.5), cam(15, [0.4, 2.5, 9.2], [0.2, 0.3, 0], 10.5), cam(30, [0.0, 2.7, 9.6], [0, 0.3, 0], 10.5)],
        [[0, [0, 0.0, 0], 8.6], [13.4, [0, 1.95, -1.6], 6.3], [21.6, [0, 0.0, 0], 8.6]]),
      shots: shots(7),
      model: { text: 'our toy: reach λ = 1 (V1) and 3 (V2), w = v = 1, a = 0.1, threshold 0.3', up: 0.86 },
    },
    {
      id: 'model-many', dur: 30, title: 'A balance with flankers',
      beats: [
        { at: 0.4, say: 'Fields learned in simulated infancy then fit adult data, with nothing re-tuned.' },
        { at: 4.6, say: 'Polat 1998: collinear flankers help a faint target and hurt a strong one.' },
        { at: 8.8, say: 'Flankers add e above and below the line, and k below only.' },
        { at: 13.0, say: `Faint b = 0.1: ${f3(V.FL[0].alone)} → ${f3(V.FL[0].flanked)}. Strong b = 3: ${f3(V.FL[2].alone)} → ${f3(V.FL[2].flanked)}.` },
        { at: 17.2, say: 'Set equal, cross-multiply, expand: b² and b·e cancel, leaving b·k = e.' },
        { at: 21.4, say: `Crossover b = e/k = ${f3(V.FL_X.b)}, where both read ${f3(V.FL_X.x)}.` },
        { at: 25.6, say: 'e and k are toy constants standing for whole circuits.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 10.2], [0, 0.2, 0], 10.5), cam(15, [0.3, 0.5, 9.8], [0.2, 0.2, 0], 10.5), cam(30, [0.0, 0.6, 10.2], [0, 0.2, 0], 10.5)],
        [[0, [-2.6, -0.2, 0], 4.6], [9.2, [2.4, 1.2, -0.4], 6.8], [13.2, [-2.85, -0.4, 0], 4.6], [17.6, [2.4, 1.2, -0.4], 6.8]]),
      shots: shots(7),
      model: { text: 'our toy: e = 0.3, k = 0.6 (the book reports the data, not these numbers)', up: 0.86 },
    },
    {
      id: 'many-data', dur: 26, title: 'A lantern against a mask',
      beats: [
        { at: 0.4, say: 'Reynolds, Chelazzi, Desimone 1999: attention shields a cell from a nearby mask.' },
        { at: 4.6, say: `Alone ${f3(V.MASK.alone)}; with the mask ${f3(V.MASK.masked)}.` },
        { at: 8.8, say: `Attention's off-surround dims the mask to ${f3(V.MASK.maskLevelAttended)}: target ${f3(V.MASK.attendedNoBias)}; with the bias ${f3(V.MASK.attended)}.` },
        { at: 13.0, say: 'De Weerd 1999: attention helps low-contrast targets most, like flankers.' },
        { at: 17.2, say: `Knierim and Van Essen: parallel neighbours ${f3(V.ORI.parallel)}, perpendicular ${f3(V.ORI.perpendicular)}, alone ${f3(V.ORI.alone)}.` },
        { at: 21.4, say: 'One parameter set from development: fixing one balance constrains every fit.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.8, 9.8], [0, 0.2, 0], 10), cam(13, [0.3, 0.7, 9.4], [0.2, 0.2, 0], 10), cam(26, [0.0, 0.8, 9.8], [0, 0.2, 0], 10)],
        [[0, [-1.7, 0.2, 0], 4.4], [9.6, [1.0, 4.8, -0.6], 5.1], [13.2, [-0.3, 0.9, -0.3], 7.4], [17.6, [1.7, 1.0, -0.4], 7.0], [21.6, [1.0, 2.55, -0.8], 5.4]]),
      shots: shots(6),
      model: { text: 'our toys: mask weight 2, bias 0.1, surround 2; neighbour weights 0.5 and 0.1', up: 0.86 },
    },
    {
      id: 'learning-attention', dur: 30, title: 'A rim worn smooth unwatched',
      beats: [
        { at: 0.4, say: 'Watanabe 2001: letters at the centre hold attention; dots drift at the rim.' },
        { at: 4.6, say: 'One dot in twenty moves coherently; nobody attends, nobody notices.' },
        { at: 8.8, say: 'Yet that direction is learned: letters run in What, motion in Where.' },
        { at: 13.0, say: `The coherent grouping resonates in its own loop: y = ${f3(V.RIM[0].y)}; random, none.` },
        { at: 17.2, say: `Slowly: ${V.RIM.slice(1).map((r, i) => `${V.RIM_NIGHTS[i + 1]} nights ${f3(r.z)}`).slice(0, 3).join(', ')}.` },
        { at: 21.4, say: `Attended letters learn fast: ${f3(V.RIM[0].zLetters)} in one night. Inside the surround: ${f3(V.RIM_IN.z)}.` },
        { at: 25.6, say: 'LAMINART, 1999, came before the data, 2001. Next: 3D LAMINART.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 5.6, 6.0], [0, -0.6, 0], 10), cam(15, [0.4, 4.8, 6.4], [0.2, -0.6, 0], 10), cam(30, [0.0, 3.4, 8.4], [0, -0.3, 0], 10)],
        [[0, [0, -0.8, 0], 7.6], [13.4, [0, 1.5, -3.4], 7.6], [17.6, [0.0, -0.65, -0.6], 6.4], [21.6, [0.0, -0.3, -0.6], 5.2], [26.0, [0.1, -0.1, -2.5], 5.2]]),
      shots: shots(7),
      model: { text: 'our toy: 20 aligned dots per path, slow rate 0.05 a night, fast rate 1', right: 0.1, up: 0.6 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 10; on Wikipedia, perceptual learning and illusory contours (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Perceptual_learning',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The experiments are named as the book cites them; every number is our toy\'s, computed by js/core/cmrb (laminar, boundary, c14-laminar).',
});

/** This dive's own anchors (concrete nouns, checked by js/core/cinema/metaphor.js with the station palette). */
export const ANCHORS = G('Sieves, scales and ripples', A('sieve', 'a mesh that passes some spans and bridges others'), A('balance', 'a beam whose reading tips one way or the other'), A('ripple', 'a small wave that reinforces others running its way'));

export const CAST = Object.freeze([
  part('a self-similar hierarchy', 'sieve', 'iron', 'self-similar', 'V2 repeating V1\'s two-path laminar design at a larger scale, its bipoles reaching farther (λ 3 against 1)', 'two stacked sieves of one weave, the upper coarser and wider',
    'c14d2.self-similar', 'Sieves sort by grain size and have no feedback; cortex groups by orientation, recurrently.'),
  part('one model for many data', 'balance', 'brass', 'model-many', 'flankers adding excitation e to numerator and denominator and normalized inhibition k to the denominator only', 'a brass balance whose flanker weights lift a light pan and sink a heavy one',
    'c14d2.model-many', 'A balance is linear in weight while the shunting response saturates; a drag proportional to load is the toy\'s assumption.'),
  part('attention protects from a mask', 'lantern', 'gold', 'many-data', 'attention\'s on-centre bias at the target and its off-surround dimming the mask', 'a lantern held over one candle that shades its neighbour',
    'c14d2.many-data', 'A lantern adds light; attention adds a slight bias and takes inhibition away, and the numbers are our toy\'s.'),
  part('learning without attention', 'ripple', 'water', 'learning-attention', 'a coherent motion grouping resonating through 2/3 → 6 → 4 → 2/3 long enough for slow learning, outside the task\'s off-surround', 'aligned ripples at a courtyard\'s rim wearing the stones smooth in their direction',
    'c14d2.learning-attention', 'Stone wears passively; cortical learning is gated by a resonant selection in the rim\'s own circuit.'),
]);
export const PROOFS = ALL;

// ---- self-similar ------------------------------------------------------------------------------------------------------
const V1Y = -1.0; const V2Y = 0.9;
/** A sieve: an iron grid in the xz plane at height y, half-width hw, mesh m. */
const sieve = (p, y, hw, m) => ({ id: p, kind: 'grid', material: 'iron', channel: 1, pos: [0, y, 0], rot: [-Math.PI / 2, 0, 0], xs: Array.from({ length: Math.round((2 * hw) / m) + 1 }, (_, i) => -hw + i * m), ys: Array.from({ length: Math.round(2.4 / m) + 1 }, (_, i) => -1.2 + i * m), z: 0, thick: 0.02, g: 260 });
const GAP_SHOW = [0.25, 0.5, 1, 1.5];
const selfSimilar = set('sm', (l) => {
  const k = shotOf(l, AT); const gi = k < 3 ? 1 : k === 3 ? 0 : k === 4 ? 1 : k === 5 ? 3 : 2;
  const d = GAP_SHOW[gi]; const scale = 1.4; const obl = k === 6;
  const out = [floor('sm-floor'), sieve('sm-v1', V1Y, 2.6, 0.26), sieve('sm-v2', V2Y, 4.0, 0.5)];
  [[V1Y, 2.6, 'v1'], [V2Y, 4.0, 'v2']].forEach(([y, hw, n]) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], i) => out.push(...rod(`sm-${n}leg${i}`, [sx * hw, y - 0.02, sz * 1.2], { thick: 0.035 }))));
  [[V1Y, 1], [V2Y, 3]].forEach(([y, lambda], j) => {
    const fires = !obl && gapNet(d, { lambda }).fires; const a = [-(d * scale), y + 0.12, 0]; const b = [d * scale, y + 0.12, obl ? 0.9 : 0];
    out.push({ id: `sm-ind${j}`, kind: 'spheres', material: 'stone', channel: 3, radius: 0.16, points: [a, b], g: 40 });
    out.push({ id: `sm-rib${j}`, kind: 'band', material: 'gold', channel: 2, path: [a, [(a[0] + b[0]) / 2, y + 0.14, (a[2] + b[2]) / 2], b], width: 0.14, g: 80, alpha: fires ? ease((l - AT[k] - 0.8) / 1.0) : 0 });
  });
  out.push({ id: 'sm-sand', ...cloud('sand', [0, V1Y + 0.1, 0], [3.4, 0.08, 1.8], { g: 260 }) });
  out.push({ id: 'sm-n1', ...txt('V1  reach λ = 1', [0, V1Y - 0.32, 1.5], { h: 0.2, ink: 'gold' }) });
  out.push({ id: 'sm-n2', ...txt('V2  reach λ = 3', [0, V2Y - 0.32, 1.5], { h: 0.2, ink: 'gold' }) });
  const gaps = V.GAP.map((g) => `${g.d}: ${f3(g.v1.u)} / ${f3(g.v2.u)}`); const half = Math.ceil(gaps.length / 2);
  out.push(...slateOn('sm-sl', [0, 2.3, -1.6], [
    'u = 2s − 2s/(0.1 + 2s),  s = e^(−d/λ)',
    `u > 0.3  ⇔  s > ${f3(V.REACH1.s)}  ⇔  d < λ·${f3(-Math.log(V.REACH1.s))}`,
    `half-gap ${gaps.slice(0, half).join('   ')}`,
    `         ${gaps.slice(half).join('   ')}`,
  ], { h: 0.17, froms: [3, 3, 4, 4], from: 3 }));
  return out;
}, (l, end) => {
  const k = shotOf(l, AT); const gi = k < 3 ? 1 : k === 3 ? 0 : k === 4 ? 1 : k === 5 ? 3 : 2; const d = GAP_SHOW[gi];
  return [
    lab('io', 'LGN → V1 4, 6 · V1 2/3 → V2 4, 6', [0, 2.0, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 8.4, 9.0) }),
    lab('gap', `half-gap ${d}: V1 ${f3(gapNet(d, { lambda: 1 }).u)}, V2 ${f3(gapNet(d, { lambda: 3 }).u)}`, [3.0, 0.0, 1.3], { tone: 'gold', size: 'xs', alpha: k >= 3 && k < 6 ? end(13.6) : 0 }),
    lab('dat', 'Grosof, Shapley, Hawken 1993 · von der Heydt 1984 · simulated with Ross and Mingolla 1997', [1.6, 0.06, 1], { fixed: true, tone: 'dim', size: 'xs', alpha: win(l, 22.0, 22.6, 25.4, 26.0) }),
    lab('brk', 'an oblique pair bridges on neither sieve: grouping is orientation-specific and recurrent', [0, -0.9, 1], { tone: 'dim', size: 'xs', alpha: end(26.0) }),
  ];
});

// ---- model-many --------------------------------------------------------------------------------------------------------
const BAL_C = [-2.6, 0.4, 0];
const bOf = (l) => (l < 13.2 ? 0.1 : l < 15.4 ? 0.1 : l < 17.2 ? 3 : l < 21.6 ? 0.1 + (3 - 0.1) * ease((l - 17.4) / 3.6) : 0.5);
const modelMany = set('mm', (l) => {
  const b = bOf(l); const r = flanker(b, V.FL_P); const hooked = l >= 4.6;
  const x = hooked ? r.flanked : r.alone; const tilt = clamp(1.2 * (x - 0.5), -0.6, 0.6);
  const bal = balance('mm-bal', { pivot: BAL_C, arm: 1.5, tilt, floorY: FT }); const R = bal.at.right; const rl = 0.08 + 0.05 * Math.min(3, b);
  const out = [
    floor('mm-floor'),
    ...bal.pieces,
    { id: 'mm-bal-load', kind: 'spheres', material: 'brass', channel: 3, radius: rl, points: [[R[0], R[1] + rl, R[2]]], g: 30 },
    { id: 'mm-bal-fl', kind: 'spheres', material: 'gold', channel: 3, radius: 0.09, points: [[R[0] - 0.24, R[1] + 0.09, R[2] + 0.06], [R[0] + 0.24, R[1] + 0.09, R[2] + 0.06]], g: 20, from: 1 },
  ];
  // the plot of x0 and x against b on 0..3
  const map = ([bb, xx]) => [0.6 + 1.25 * bb, -1.6 + 3.0 * xx, -0.24];
  out.push(...chalkBoard('mm-pl-board', [2.55, -0.25, -0.3], [4.4, 2.9], { from: 2 }));
  const bs = Array.from({ length: 31 }, (_, i) => i * 0.1);
  out.push({ id: 'mm-ax', kind: 'tubes', material: 'iron', channel: 1, paths: [[map([0, 0.9]), map([0, 0]), map([3.1, 0])]], thick: 0.02, straight: true, g: 40, from: 2 });
  out.push({ id: 'mm-x0', ...tube(bs.map((bb) => map([bb, flanker(bb, V.FL_P).alone])), { mat: 'chalk', thick: 0.025, from: 2 }) });
  out.push({ id: 'mm-x', ...tube(bs.map((bb) => map([bb, flanker(bb, V.FL_P).flanked])), { mat: 'brass', thick: 0.03, from: 2 }) });
  out.push({ id: 'mm-pt', kind: 'spheres', material: 'gold', channel: 3, radius: 0.07, points: [map([b, r.flanked])], g: 20, from: 2 });
  out.push({ id: 'mm-xo', kind: 'spheres', material: 'glass', channel: 3, radius: 0.09, points: [map([V.FL_X.b, V.FL_X.x])], g: 20, from: 5 });
  out.push(...slateOn('mm-sl', [2.4, 2.55, -0.6], [
    'alone x₀ = b/(1 + b),   flanked x = (b + e)/(1 + b + e + k)',
    'set equal:  b + b² + b·e + b·k = b + b² + e + e·b',
    `b·k = e  ⇒  b = e/k = ${f3(V.FL_X.b)}`,
  ], { h: 0.17, froms: [2, 4, 5], from: 2 }));
  return out;
}, (l, end) => {
  const b = bOf(l); const r = flanker(b, V.FL_P);
  return [
    lab('dev', 'Galuske and Singer 1996 · Ruthazer and Stryker 1996 → adult: Fitzpatrick 1996, Grinvald 1994, Polat and Sagi 1993', [0, 2.6, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 1.2, 1.8, 4.2, 4.8) }),
    lab('rd', `target b = ${f3(b)}: alone ${f3(r.alone)}, flanked ${f3(r.flanked)}`, [BAL_C[0], -2.15, 0.6], { tone: r.facilitated ? 'gold' : 'ember', size: 'sm', alpha: end(9.6) }),
    lab('px', 'alone (chalk) and flanked (brass) against b', [2.4, -1.95, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 10.0, 10.6, 16.6, 17.2) }),
    lab('brk', 'e and k are toy constants for whole circuits; the dial saturates where a balance would not', [0, -2.6, 0.8], { tone: 'dim', size: 'xs', alpha: end(26.0) }),
  ];
});

// ---- many-data ---------------------------------------------------------------------------------------------------------
const TG = [-2.4, 0.2, 0]; const MK = [-1.0, 0.2, 0];
const manyData = set('md', (l) => {
  const k = shotOf(l, AT); const att = k >= 2 ? ease((l - 9.0) / 1.2) : 0;
  const tgt = k < 1 ? V.MASK.alone : k < 2 ? V.MASK.masked : V.MASK.masked + (V.MASK.attended - V.MASK.masked) * att;
  const msk = k < 1 ? 0 : k < 2 ? V.MASK.maskLevel : V.MASK.maskLevel + (V.MASK.maskLevelAttended - V.MASK.maskLevel) * att;
  const out = [
    floor('md-floor'),
    { id: 'md-tg', kind: 'spheres', material: 'gold', channel: 3, radius: 0.12 + 0.5 * tgt, points: [TG], g: 50 },
    ...rod('md-tgst', [TG[0], TG[1] - 0.12 - 0.5 * tgt, TG[2]], { thick: 0.03 }),
    { id: 'md-mk', kind: 'spheres', material: 'glass', channel: 3, radius: 0.1 + 0.5 * msk, points: [MK], g: 40, from: 1 },
    ...rod('md-mkst', [MK[0], MK[1] - 0.1 - 0.5 * msk, MK[2]], { thick: 0.03, from: 1 }),
    { id: 'md-lamp-box', kind: 'slab', material: 'gold', channel: 1, pos: [TG[0], 1.7, 0], size: [0.36, 0.5, 0.36], g: 40, from: 2, to: 4 },
    { id: 'md-lamp-hang', kind: 'bar', material: 'gold', channel: 1, a: [TG[0], 1.95, 0], b: [TG[0], 2.5, 0], thick: 0.03, g: 12, from: 2, to: 4 },
    { id: 'md-lamp-arm', kind: 'bar', material: 'iron', channel: 1, a: [TG[0] - 0.8, 2.53, -0.4], b: [TG[0], 2.53, 0], thick: 0.03, g: 12, from: 2, to: 4 },
    { id: 'md-lamp-post', kind: 'bar', material: 'iron', channel: 1, a: [TG[0] - 0.8, FT, -0.4], b: [TG[0] - 0.8, 2.53, -0.4], thick: 0.035, g: 20, from: 2, to: 4 },
    { id: 'md-lamp-foot', kind: 'slab', material: 'iron', channel: 1, pos: [TG[0] - 0.8, FT + 0.02, -0.4], size: [0.3, 0.04, 0.3], g: 10, from: 2, to: 4 },
    { id: 'md-lf', ...flame([TG[0], 1.7, 0], { g: 200, h: 0.25, mat: 'light', from: 2, to: 4 }) },
    { id: 'md-sh', ...cloud('shadow', [MK[0], 0.2, 0.3], [0.8, 0.8, 0.4], { g: 160, from: 2, to: 4 }) },
    ...[['alone', V.MASK.alone, 0], ['masked', V.MASK.masked, 1], [`attended ${f3(V.MASK.attended)}`, V.MASK.attended, 2]].map(([t, v, f], i) => ({ id: `md-t${i}`, ...txt(i < 2 ? `${t} ${f3(v)}` : t, [-1.7, -1.5, 0.6], { h: 0.22, ink: 'gold', from: f, to: f + 1 }) })),
  ];
  // Knierim and Van Essen: a target bar ringed by eight parallel or perpendicular bars
  const RZ = -0.17; // the bars lie on the boards' faces
  const ring = (c, perp, from, to) => Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; const x = c[0] + 0.85 * Math.cos(a); const y = c[1] + 0.85 * Math.sin(a); return { id: `md-r${perp ? 'p' : 'q'}${i}`, kind: 'bar', material: 'iron', channel: 1, a: perp ? [x - 0.2, y, RZ] : [x, y - 0.2, RZ], b: perp ? [x + 0.2, y, RZ] : [x, y + 0.2, RZ], thick: 0.04, g: 12, from, to }; });
  const C1 = [1.6, 0.4, 0]; const C2 = [4.0, 0.4, 0];
  out.push(...chalkBoard('md-bq', [C1[0], C1[1], -0.25], [2.2, 2.2], { from: 4 }), ...chalkBoard('md-bp', [C2[0], C2[1], -0.25], [2.2, 2.2], { from: 4 }));
  out.push(...ring(C1, false, 4), ...ring(C2, true, 4));
  out.push({ id: 'md-b1', kind: 'bar', material: 'gold', channel: 2, a: [C1[0], C1[1] - 0.25, RZ], b: [C1[0], C1[1] + 0.25, RZ], thick: 0.03 + 0.08 * V.ORI.parallel, g: 20, from: 4 });
  out.push({ id: 'md-b2', kind: 'bar', material: 'gold', channel: 2, a: [C2[0], C2[1] - 0.25, RZ], b: [C2[0], C2[1] + 0.25, RZ], thick: 0.03 + 0.08 * V.ORI.perpendicular, g: 20, from: 4 });
  out.push({ id: 'md-o1', ...txt(f3(V.ORI.parallel), [C1[0], -0.85, 0.5], { h: 0.22, ink: 'gold', from: 4 }) });
  out.push({ id: 'md-o2', ...txt(f3(V.ORI.perpendicular), [C2[0], -0.85, 0.5], { h: 0.22, ink: 'gold', from: 4 }) });
  out.push(...slateOn('md-sl', [1.0, 2.55, -0.8], [
    'mask: xₘ = 1/(1 + 1 + surround)',
    'target: xₜ = (1 + bias)/(1 + 1 + bias + 2·xₘ)',
    'neighbours: x = 1/(1 + 1 + k·n)',
    'k 0.5 parallel, 0.1 perpendicular, n = 8',
  ], { h: 0.17, froms: [2, 2, 4, 4], from: 2 }));
  return out;
}, (l, end) => [
  lab('t', 'target cell', [TG[0], -0.6, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 8.4, 9.0) }),
  lab('m', 'mask: inhibits the target', [MK[0], -0.6, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 8.4, 9.0) }),
  lab('dw', 'faint targets gain most: the same sign rule as the flankers', [-0.4, 1.3, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.4) }),
  lab('kv', 'like orientations compete most (6-to-4 and the horizontal pool)', [2.7, 1.55, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 18.0, 18.6, 21.0, 21.6) }),
  lab('brk', 'a lantern adds light; attention adds a slight bias and removes inhibition', [0, -0.2, 0.8], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- learning-attention ------------------------------------------------------------------------------------------------
const YARD = -1.15; const RIM_R = 3.0; const LETTERS = ['K', 'V', 'R', 'D', 'T', 'H', 'N', 'S', 'P', 'Z'];
const zAt = (l) => { const nights = clamp((l - 17.4) * 3.0, 0, 40); return 1 - Math.exp(-0.05 * V.RIM[0].y * nights); };
const learning = set('la', (l) => {
  const k = shotOf(l, AT); const night = 0.5 + 0.5 * Math.cos(l * 2.2); const z = k >= 4 ? zAt(l) : 0;
  const out = [
    floor('la-floor'),
    { id: 'la-yard', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [0, (YARD + FT) / 2, 0], size: [8, YARD - FT, 8], g: 220, k: 0.4 },
    { id: 'la-pool', kind: 'water', material: 'water', channel: 2, pos: [0, -1.12, 0], radius: RIM_R + 0.4, ripples: 4, g: 200 },
    { id: 'la-isle', kind: 'disc', material: 'stone', channel: 1, pos: [0, -1.05, 0], rot: [Math.PI / 2, 0, 0], radius: RIM_R - 0.4, thick: 0.12, g: 160 },
    { id: 'la-post', kind: 'bar', material: 'brass', channel: 1, a: [0, -1.0, 0], b: [0, 0.4, 0], thick: 0.05, g: 20 },
    { id: 'la-lamp', ...flame([0, 0.55, 0], { g: 260, h: 0.4, mat: 'light' }) },
    ...LETTERS.map((ch, i) => { const a = (i * 2 * Math.PI) / LETTERS.length; return { id: `la-l${i}`, ...txt(ch, [1.1 * Math.cos(a), -0.98, 1.1 * Math.sin(a)], { h: 0.3, ink: i === 1 || i === 3 ? 'gold' : 'chalk', font: 'serif', ...{} }), rot: [-Math.PI / 2, 0, 0] }; }),
    { id: 'la-rand', ...cloud('light', [0, -1.0, 0], [2 * RIM_R, 0.08, 2 * RIM_R], { g: 220 + Math.round(60 * night) }) },
    { id: 'la-coh', ...trail('water', Array.from({ length: 9 }, (_, i) => { const a = -0.6 + (i * 1.2) / 8; return [RIM_R * Math.cos(a), -1.0, RIM_R * Math.sin(a)]; }), { g: 120, jitter: 0.08, from: 1 }) },
    { id: 'la-polish', kind: 'band', material: 'gold', channel: 3, path: Array.from({ length: 9 }, (_, i) => { const a = -0.6 + (i * 1.2) / 8; return [(RIM_R + 0.55) * Math.cos(a), -1.08, (RIM_R + 0.55) * Math.sin(a)]; }), width: 0.12, g: 60, from: 4, alpha: clamp(z / 0.6, 0, 1) },
    { id: 'la-z', ...txt(`groove ${f3(z)}`, [RIM_R + 0.9, -0.6, 0.6], { h: 0.24, ink: 'gold', from: 4, to: 6 }) },
  ];
  const LY0 = YARD + 3.25; // a loom frame of six bars is 3.25 tall below its top bar: it stands on the yard
  if (k >= 6) out.push(...loom('la-lm', { x0: 0, y0: LY0, w: 1.6, z: -2.4, names: false, warp: 0.5, from: 6 }), ...loom('la-lm2', { x0: 0.25, y0: LY0, w: 1.6, z: -2.6, names: false, warp: 0, path: false, from: 6 }));
  out.push(...slateOn('la-sl', [0, 1.9, -3.4], [
    'y = max(0, E − J)/(1 + E + J),  E = 0.05 × 20',
    'z = 1 − e^(−0.05·y·n):',
    `${V.RIM.slice(1).map((r, i) => `${V.RIM_NIGHTS[i + 1]}: ${f3(r.z)}`).join('  ')}`,
    `letters, attended: ${f3(V.RIM[0].zLetters)} in one night`,
    `inside the surround: ${f3(V.RIM_IN.z)}`,
  ], { h: 0.18, froms: [3, 4, 4, 5, 5], from: 3, to: 6, floorY: YARD }));
  return out;
}, (l, end) => [
  lab('ls', 'the attended letters: V and D among distractors', [0, 0.95, 0], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 8.4, 9.0) }),
  lab('co', '5% coherent, 95% random', ([RIM_R, -0.4, 0.6]).map((v, i) => v + [0.4, -0.9, 0][i]), { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 12.6, 13.2) }),
  lab('ws', 'What: the letters · Where: the motion, outside the off-surround', [0, 0.95, 0], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 12.8, 13.4) }),
  lab('fs', 'fast, stable, conscious: top-down attention · slow, unconscious: the area\'s own resonance', [0, -2.2, 2.2], { tone: 'gold', size: 'xs', alpha: win(l, 22.0, 22.6, 25.2, 25.8) }),
  lab('brk', 'stone wears passively; here only the coherent direction is selected, by a resonant gate', [0, -2.2, 2.2], { tone: 'dim', size: 'xs', alpha: end(26.0) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'self-similar': selfSimilar, 'model-many': modelMany, 'many-data': manyData, 'learning-attention': learning }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
