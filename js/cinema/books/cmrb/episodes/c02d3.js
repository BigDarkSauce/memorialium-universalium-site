/**
 * Station c02, deep dive 3: "Binary, linear and nonlinear networks" (plan dive c02d3, ch02.L and M). It branches from the
 * scene "two-traces". Dominoes that fall all or none compute AND and OR, and no straight rule computes XOR (every weight on
 * our grid tried); a post office whose routing weights are carried by hand from a back room, a slate wiped by a second task
 * (back propagation forgets, a categoriser that opens new pigeonholes keeps both); a wall of instruments: a ruler trained by
 * least mean squares, a box that clips, the horseshoe crab's facets dimming each other, the squid's spike. The plan's scene
 * "binary-models" is split in two film scenes (binary-models, backprop). Our words; numbers from js/core/cmrb (learn) and
 * c02-memory.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { forgetting } from '../../../../core/cmrb/learn.js';
import { mp, separates, forgettingSeeds, hrm } from '../../../../core/cmrb/c02-memory.js';
import { D3 as PROOFS } from './c02-rigor.js';
import { at, win, lab, set, f2, slate, column, line } from './c02-kit.js';
import { phonedAt } from './c04-parts.js';
import { easel } from './c09-kit.js';

export { PROOFS };
const F = -1.9;
const HOME = { pos: [0, 0.7, 10.2], look: [0, 0.2, 0] };
const home = (t) => at(t, HOME.pos, HOME.look, 7.2);
const floor = (tint = '#2e2a26') => ({ id: 'c02d3-floor', kind: 'slab', material: 'stone', channel: 1, tint, pos: [0, F - 0.02, 0], size: [12, 0.06, 4], g: 200, k: 0.35 });

// ---- computed --------------------------------------------------------------------------------------------------------------
const BITS = [[0, 0], [0, 1], [1, 0], [1, 1]];
export const AND = BITS.map((x) => mp([1, 1], 1.5, x));
const GRID = Array.from({ length: 41 }, (_, i) => Math.round((-2 + i * 0.1) * 10) / 10);
export const XOR = separates(BITS, [0, 1, 1, 0], GRID);
export const FORGET = forgetting();
export const SEEDS = Array.from({ length: 20 }, (_, i) => forgettingSeeds(i + 1));
const mean = (f) => SEEDS.reduce((s, r) => s + f(r), 0) / SEEDS.length;
export const SEED_MEAN = { grad: mean((r) => r.grad.aAfterB), proto: mean((r) => r.proto.aAfterB) };
export const CRAB = hrm(1, 0.2, 2);

export const PLAY = Object.freeze({
  id: 'c02d3',
  title: 'Binary, linear and nonlinear networks',
  scenes: [
    {
      id: 'binary-models', dur: 32, title: 'Dominoes that fall all or none',
      beats: [
        { at: 0.4, say: 'Neurons spike all or none: so began a binary tradition of brain models.' },
        { at: 5.0, say: 'McCulloch and Pitts, 1943: x(t+1) = sgn(Σ A·x − B).' },
        { at: 9.6, say: 'Weights 1 and 1, threshold 1.5: it fires only for both. AND.' },
        { at: 14.2, say: 'Its −1 output served logic, not neurons; Caianiello dropped it.' },
        { at: 18.8, say: 'Rosenblatt\'s Perceptron, 1958: a learned line that splits two classes.' },
        { at: 23.4, say: `No line computes XOR: none of ${XOR.tried} settings on our grid.` },
        { at: 28.0, say: 'Their STM and LTM take turns by an outside clock: not autonomous.' },
      ],
      camera: phonedAt([home(0), at(9, [-0.6, 1.0, 9.0], [-0.6, 0.3, 0], 7.2), at(22, [0.6, 1.0, 9.2], [0.8, 0.4, 0], 7.2), home(32)], [[0, [-2.4, 0.1, 0], 3.8], [19.5, [2.3, -0.2, 0], 3.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }, { at: 18.9, dur: 1.8, stagger: 0.4 }],
      model: { text: 'our grid: w1, w2, θ in −2.0 … 2.0, step 0.1', up: 0.86 },
    },
    {
      id: 'backprop', dur: 32, title: 'Weights carried from a back room',
      beats: [
        { at: 0.4, say: 'Rosenblatt named back propagation; Werbos first published it working, 1974.' },
        { at: 5.0, say: 'It is steepest descent, an idea going back to Gauss, 1814.' },
        { at: 9.6, say: 'Weights are computed in one place, then carried to where data pass.' },
        { at: 14.2, say: 'Our toy: learn task A, then task B, by gradient descent.' },
        { at: 18.8, say: `Task A falls from ${FORGET.backprop.afterA.A} to ${FORGET.backprop.afterB.A} percent: catastrophic forgetting.` },
        { at: 23.4, say: `A categoriser opening new pigeonholes keeps both: ${FORGET.art.afterB.A} and ${FORGET.art.afterB.B} percent.` },
        { at: 28.0, say: 'No clerk exists in the algorithm: the arrow means computed elsewhere.' },
      ],
      camera: phonedAt([home(0), at(9, [0, 1.2, 9.4], [0, 0.2, 0], 7.2), home(32)], [[0, [-1.6, -0.2, 0], 4.4], [14.9, [0.8, -0.4, 0.4], 3.0], [24.1, [3.2, 0.4, -0.3], 3.6], [28.7, [-1.6, -0.2, 0], 4.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
      model: { text: 'our toys: a 2-8-1 network and a fuzzy ARTMAP sketch, 50 points a task', up: 0.86 },
    },
    {
      id: 'linear-continuous', dur: 34, title: 'A wall of instruments',
      beats: [
        { at: 0.4, say: 'Widrow\'s ADALINE, 1962: a linear filter sliding down the mean square error.' },
        { at: 5.0, say: 'The book spells it ADELINE; its name is ADALINE.' },
        { at: 9.6, say: 'Anderson\'s Brain-State-in-a-Box clips at its walls, and amplifies noise.' },
        { at: 14.2, say: 'Kohonen\'s map: a filter, then a contest, first built in the early 1970s.' },
        { at: 18.8, say: `Hartline\'s crab: each facet dims its neighbours; two settle at ${f2(CRAB.closed, 3)}.` },
        { at: 23.4, say: 'Hodgkin and Huxley, 1952: the squid\'s spike, worked out in Plymouth, England.' },
        { at: 28.0, say: 'The units of behaviour are patterns across networks, not single spikes.' },
      ],
      camera: phonedAt([home(0), at(9, [-1.0, 1.0, 9.0], [-1.0, 0.5, 0], 7.2), at(20, [1.2, 0.6, 8.8], [1.4, 0.0, 0], 7.6), home(34)], [[0, [-2.8, 0.5, -0.5], 3.2], [10.3, [-0.6, 0.2, -0.2], 2.8], [14.9, [-0.6, 1.5, -0.5], 2.8], [19.5, [2.0, 0.0, 0.1], 3.2], [24.1, [2.4, 1.5, -0.5], 3.0], [28.7, [0, 0.4, -0.3], 6.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
      model: { text: 'our crab: two facets, e = 1, B = 0.2', up: 0.86 },
    },
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), chapter 2, told in our own words',
  href: 'https://en.wikipedia.org/wiki/Stephen_Grossberg',
  note: 'Truth tables, separability, forgetting and the crab\'s steady state are computed (js/core/cmrb/learn.js, c02-memory.js); toys are ours.',
});

export const ANCHORS = Object.freeze({
  domain: 'Tools and creatures', anchors: [
    Object.freeze({ noun: 'slate', shares: 'a lesson written over the last one wipes it away' }),
    Object.freeze({ noun: 'crab', shares: 'facets of one eye that dim their neighbours' }),
    Object.freeze({ noun: 'ruler', shares: 'a straight edge laid to fit points as closely as it can' }),
  ],
});

export const CAST = Object.freeze([
  part('threshold logic units', 'domino', 'chalk', 'binary-models', 'a unit that fires only when its weighted input passes threshold', 'a domino that topples only when its pushes add past its balance point', 'c02d3.domino',
    'A domino stays down once fallen; a threshold unit resets at the next tick.'),
  part('catastrophic forgetting', 'slate', 'stone', 'backprop', 'slow gradient learning of a new task overwrites the old weights', 'a slate wiped to write the second lesson', 'c02d3.slate',
    'A slate is wiped on purpose; the network forgets as a side effect of learning.'),
  part('lateral inhibition in Limulus', 'crab', 'glass', 'linear-continuous', 'n identical cells settle at e/(1 + (n − 1)B), each below its own rate', 'the horseshoe crab\'s facets dimming one another', 'c02d3.crab',
    'Real facets fire spikes with thresholds and delays; our steady state ignores the time course.'),
  part('ADALINE\'s least-mean-square rule', 'ruler', 'brass', 'linear-continuous', 'a linear unit whose weight slides down the squared error to the best fit', 'a brass ruler turned until it lies closest to the points', 'c02d3.ruler',
    'A ruler is set by eye in one move; the rule creeps there over many small steps.'),
]);

// ---- binary-models -------------------------------------------------------------------------------------------------------------
const ROW = [-3.4, -2.6]; const OUT = -1.4;
const ins = (l) => BITS[Math.min(3, Math.max(0, Math.floor((l - 9.6) / 1.1)))];
const fallen = (l) => l > 9.6 && l < 14.2 && mp([1, 1], 1.5, ins(l)) === 1;
const binary = set('bm', (l) => {
  const out = [floor()];
  const x = ins(l);
  ROW.forEach((px, i) => out.push({ kind: 'slab', material: 'chalk', channel: 2, tint: x[i] && l > 9.6 && l < 14.2 ? '#ffd36b' : '#efe6d2', pos: [px, F + 0.3, 0.3 - i * 0.6], size: [0.12, 0.6, 0.3], g: 40, to: 1 }));
  out.push({ kind: 'slab', material: 'chalk', channel: 2, tint: '#efe6d2', pos: [OUT, F + (fallen(l) ? 0.08 : 0.3), 0], size: [0.12, 0.6, 0.3], rot: [0, 0, fallen(l) ? -1.3 : 0], g: 40, to: 1 });
  out.push(...slate([-2.4, 1.3, -0.4], ['x(t+1) = sgn(Σ A·x − B)', ...BITS.map((b, i) => `${b[0]} ${b[1]} → ${AND[i] > 0 ? '+' : ''}${AND[i]}`)], { id: 'bm-truth', h: 0.18, pad: 0.4, to: 1, alphas: [1, ...BITS.map((_, i) => win(l, 9.8 + i * 1.1, 10.4 + i * 1.1))] }));
  out.push({ id: 'bm-xor-slate', kind: 'slab', material: 'wood', channel: 1, tint: '#4a3524', pos: [2.3, -0.2, -0.11], size: [2.6, 2.6, 0.08], g: 80, from: 1 }, ...easel('bm-xor-ez', { x: [1.0, 3.6], y: [-1.5, 1.1], z: -0.11, d: 0.08, floorY: F + 0.01, from: 1 }));
  BITS.forEach((b, i) => out.push({ id: `bm-xor-tile${i}`, kind: 'slab', material: 'stone', channel: 1, tint: (b[0] ^ b[1]) ? '#d8a95c' : '#6a7a92', pos: [1.6 + b[0] * 1.4, -0.9 + b[1] * 1.4, 0], size: [0.7, 0.7, 0.12], g: 50, from: 1 }));
  const a = -0.6 + 0.9 * Math.sin(0.7 * l);
  out.push({ id: 'bm-rod-bar', kind: 'bar', material: 'brass', channel: 2, a: [2.3 - 1.25 * Math.cos(a), -0.2 - 1.25 * Math.sin(a), 0.15], b: [2.3 + 1.25 * Math.cos(a), -0.2 + 1.25 * Math.sin(a), 0.15], thick: 0.03, g: 40, from: 1 },
    { id: 'bm-rod-pin', kind: 'bar', material: 'iron', channel: 1, a: [2.3, -0.2, -0.07], b: [2.3, -0.2, 0.16], thick: 0.03, g: 8, from: 1 });
  return out;
}, (l, end) => [
  lab('w', 'weights 1, 1 · threshold 1.5', [-2.4, -0.4, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 9.8, 10.4, 18, 18.6) }),
  lab('neg', '−1: logic, not neurons', [-2.4, 2.35, 0], { tone: 'ember', size: 'xs', alpha: win(l, 14.4, 15, 18, 18.6) }),
  lab('xor', 'XOR: gold opposite gold; no line splits them', [2.3, 1.35, 0.2], { tone: 'gold', size: 'xs', alpha: end(23.6) }),
  lab('tried', `${XOR.tried} weight settings tried · ${XOR.found ? 'one works' : 'none works'}`, [2.3, -1.65, 0.4], { tone: 'light', size: 'xs', alpha: end(24.4) }),
]);

// ---- backprop ---------------------------------------------------------------------------------------------------------------------
const BACK = [-3.0, 0.2, -0.6]; const HALL = [0.0, -0.4, 0];
const ferry = (l) => 0.5 - 0.5 * Math.cos(1.6 * l);
const accA = (l) => (l < 14.2 ? 0 : l < 17 ? FORGET.backprop.afterA.A * win(l, 14.4, 16.4) : FORGET.backprop.afterA.A + (FORGET.backprop.afterB.A - FORGET.backprop.afterA.A) * win(l, 18.8, 21.6));
const accB = (l) => FORGET.backprop.afterB.B * win(l, 18.8, 21.6);
const holes = (l) => Math.round(FORGET.art.categoriesAfterA * win(l, 14.4, 16.4) + (FORGET.art.categoriesAfterB - FORGET.art.categoriesAfterA) * win(l, 23.6, 25.6));
const backprop = set('bp', (l) => {
  const out = [floor()];
  const WT = 1.4; // the two rooms' walls stand on the floor
  out.push({ id: 'bp-back', kind: 'slab', material: 'stone', channel: 1, tint: '#3d3934', pos: [BACK[0], (F + 0.01 + WT) / 2, BACK[2]], size: [1.6, WT - F - 0.01, 0.15], g: 120 });
  out.push({ id: 'bp-hall', kind: 'slab', material: 'stone', channel: 1, tint: '#22252a', pos: [HALL[0] - 0.6, (F + 0.01 + WT) / 2, -0.5], size: [2.2, WT - F - 0.01, 0.1], g: 120 });
  const p = ferry(l); out.push({ id: 'bp-card', float: 'a weight card carried from the back room to the hall', kind: 'slab', material: 'chalk', channel: 2, tint: '#efe6d2', pos: [BACK[0] + 0.9 + (HALL[0] - 1.4 - BACK[0]) * p, -0.4 + 0.3 * Math.sin(Math.PI * p), 0.3], size: [0.4, 0.26, 0.02], g: 30 });
  out.push({ ...line([[BACK[0] + 0.9, F + 0.04, 0.6], [HALL[0] - 1.0, F + 0.04, 0.6], [HALL[0] - 1.2, F + 0.04, 0.45]], { mat: 'chalk', tint: '#ff9a4a', g: 60 }), straight: true, id: 'bp-arrow' }); // chalked on the floor
  out.push(column(HALL[0] + 0.6, F, accA(l) * 0.025, 0.4, { mat: 'iron', g: 40 }), column(HALL[0] + 1.0, F, accB(l) * 0.025, 0.4, { mat: 'brass', g: 40 }));
  const n = holes(l); const xs = Array.from({ length: Math.max(2, n + 1) }, (_, i) => i * 0.32 - 1.2 + 3.0 + 0.6); out.push({ id: 'bp-holes-grid', kind: 'grid', material: 'brass', channel: 1, pos: [0, 0.3, -0.3], xs, ys: [-0.5, 0, 0.5], z: 0, thick: 0.03, g: 160 });
  [xs[0], xs.at(-1)].forEach((x, k) => out.push({ id: `bp-holes-leg${k}`, kind: 'bar', material: 'brass', channel: 1, a: [x, F + 0.02, -0.3], b: [x, -0.2, -0.3], thick: 0.03, g: 12 }));
  return out;
}, (l, end) => [
  lab('back', 'back room: weights computed', [BACK[0], 1.7, -0.6], { tone: 'light', size: 'xs', alpha: end(9.8) }),
  lab('hall', 'hall: data filtered', [HALL[0] - 0.6, 1.65, -0.5], { tone: 'light', size: 'xs', alpha: end(10.2) }),
  lab('arrow', 'computed elsewhere, copied here', [-1.9, -1.55, 0.7], { tone: 'ember', size: 'xs', alpha: end(10.6) }),
  lab('a', `task A: ${Math.round(accA(l))}%`, [HALL[0] + 0.5, F + accA(l) * 0.025 + 0.3, 0.4], { tone: 'light', size: 'xs', alpha: end(14.6) }),
  lab('b', `task B: ${Math.round(accB(l))}%`, [HALL[0] + 1.2, F + accB(l) * 0.025 + 0.6, 0.4], { tone: 'gold', size: 'xs', alpha: end(19) }),
  lab('holes', `pigeonholes: ${holes(l)} · A ${FORGET.art.afterB.A}% · B ${FORGET.art.afterB.B}%`, [3.4, 1.1, -0.3], { tone: 'gold', size: 'xs', alpha: end(23.8) }),
  lab('seeds', `over 20 seeds of our own toy: A after B, ${f2(SEED_MEAN.grad, 1)}% against ${f2(SEED_MEAN.proto, 1)}%`, [3.4, 1.45, -0.3], { tone: 'dim', size: 'xs', alpha: end(25) }),
]);

// ---- linear-continuous --------------------------------------------------------------------------------------------------------------
const PTS = [[-3.6, -0.6], [-3.3, -0.35], [-3.0, -0.2], [-2.7, 0.1], [-2.4, 0.2], [-2.1, 0.5]];
const rulerA = (l) => 0.9 * Math.exp(-0.25 * Math.max(0, l - 1)) + 0.75 * (1 - Math.exp(-0.25 * Math.max(0, l - 1)));
const shadeOf = (v) => { const c = (k) => Math.round(k * v).toString(16).padStart(2, '0'); return `#${c(255)}${c(211)}${c(107)}`; };
const facet = (l, i) => (i === 1 ? CRAB.closed : 1) * (0.6 + 0.4 * win(l, 18.8, 20.4));
const wall = set('lc', (l) => {
  const WZ = -0.65; // the wall's face: points, ruler pin and map hang on it
  const out = [floor(), { id: 'lc-wall', kind: 'slab', material: 'stone', channel: 1, tint: '#2b2724', pos: [0, (F + 0.01 + 2.2) / 2, -0.7], size: [9.4, 2.2 - F - 0.01, 0.1], g: 160 }];
  out.push({ id: 'lc-points', kind: 'spheres', material: 'glass', channel: 2, radius: 0.06, points: PTS.map(([x, y]) => [x, y, WZ + 0.06]), g: 60 });
  const a = Math.atan(rulerA(l)); out.push({ id: 'lc-ruler-bar', kind: 'bar', material: 'brass', channel: 2, a: [-2.85 - 1.0 * Math.cos(a), -0.05 - 1.0 * Math.sin(a), WZ + 0.2], b: [-2.85 + 1.0 * Math.cos(a), -0.05 + 1.0 * Math.sin(a), WZ + 0.2], thick: 0.04, g: 50 },
    { id: 'lc-ruler-pin', kind: 'bar', material: 'iron', channel: 1, a: [-2.85, -0.05, WZ], b: [-2.85, -0.05, WZ + 0.22], thick: 0.03, g: 8 });
  out.push(...slate([-2.8, 1.6, -0.5], ['ADELINE  →  ADALINE'], { id: 'lc-name', h: 0.18, pad: 0.3, alpha: win(l, 5, 6), g: 60 }));
  out.push({ id: 'lc-box-glass', kind: 'slab', material: 'glass', channel: 1, pos: [-0.6, 0.2, -0.2], size: [1.2, 1.2, 0.6], g: 80 }, { id: 'lc-box-stand', kind: 'bar', material: 'iron', channel: 1, a: [-0.6, F + 0.02, -0.2], b: [-0.6, -0.41, -0.2], thick: 0.06, g: 16 });
  out.push({ id: 'lc-box-ball', float: 'a ball bouncing inside the glass box', kind: 'spheres', material: 'glass', channel: 2, radius: 0.08, points: [[-0.6 + 0.48 * Math.sin(1.3 * l), 0.2 + 0.48 * Math.cos(0.9 * l), -0.2]], g: 20 });
  out.push({ id: 'lc-map', kind: 'grid', material: 'brass', channel: 1, pos: [-0.6, 1.7, WZ + 0.03], xs: [-0.5, -0.25, 0, 0.25, 0.5], ys: [-0.25, 0, 0.25], z: 0, thick: 0.035, g: 60 });
  out.push({ id: 'lc-crab-block', kind: 'slab', material: 'stone', channel: 1, tint: '#4a443d', pos: [2.0, (F + 0.01 - 0.26) / 2, 0.1], size: [2.0, -0.26 - F - 0.01, 0.6], g: 60 });
  [[1.4, 0], [2.0, 0], [2.6, 0]].forEach(([x, y], i) => out.push({ id: `lc-crab-facet${i}`, kind: 'spheres', material: 'glass', channel: 2, tint: shadeOf(facet(l, i === 1 ? 1 : 0)), radius: 0.26, points: [[x, y, 0.1]], g: 40 }));
  out.push({ ...line(Array.from({ length: 40 }, (_, k) => { const u = k / 39; const v = Math.exp(-((u - 0.4) ** 2) / 0.004) - 0.25 * Math.exp(-((u - 0.5) ** 2) / 0.01); return [1.2 + 2.4 * u, 1.0 + v * 0.8, WZ + 0.03]; }), { mat: 'chalk', tint: '#ff9a4a', g: 100, alpha: win(l, 23.4, 24.4) }), id: 'lc-spike' }); // chalked on the wall
  return out;
}, (l, end) => [
  lab('ada', 'least mean squares: the ruler settles', [-2.85, -1.2, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1, 1.6, 9.2, 9.8) }),
  lab('bsb', 'clipped at its walls: noise kept, not suppressed', [-0.6, -0.65, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.8, 10.4, 14, 14.6) }),
  lab('som', 'a map: filter, then contest', [-0.6, 2.2, -0.5], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15, 18.6, 19.2) }),
  lab('crab', `facet with a neighbour: ${f2(CRAB.closed, 3)} of 1 (iterated ${f2(CRAB.iterated, 3)})`, [2.0, 0.6, 0.2], { tone: 'gold', size: 'xs', alpha: end(19) }),
  lab('hh', 'a spike: Plymouth, England (the book says Massachusetts)', [2.4, 2.05, -0.5], { tone: 'ember', size: 'xs', alpha: end(23.6) }),
]);

const SETS = { 'binary-models': binary, backprop, 'linear-continuous': wall };
export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
