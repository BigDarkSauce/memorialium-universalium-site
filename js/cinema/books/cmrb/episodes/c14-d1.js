/**
 * Film c14, deep dive 1: "A universal code and two paths into layer 4" (plan: coverage/s4.json c14d1, clusters ch10.D, ch10.E).
 * It branches from the scene "trough".
 *   universal-developmental  an arch that holds itself up on shelves it carries; the regress and its escape (ch10.D.1-D.3)
 *   bottom-paths-1           LGN to 4 directly and through 6: a feedforward on-centre off-surround that keeps ratios (ch10.E.1)
 *   bottom-paths-2           a lamp with a switch and a dimmer: why the 6-to-4 on-centre must be modulatory (ch10.E.2)
 *   bottom-paths-3           two springs nearly balanced: a slight bias helps the weak and dims the strong (ch10.E.3)
 * Every number is computed by js/core/cmrb (laminar, shunting, learn); the parameters are ours and each scene says so.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { ownSet as set, lab, win, ease, txt, slateOn, tube, floor, FLOOR_Y, cloud, trail, cistern, cam, levelY, rod, phonedAt, FT } from './c14-kit.js';
import { strike } from './c04-parts.js';
import { textWidth } from '../../../dive-kit.js';
import * as V from './c14-values.js';
import { PROOFS as ALL } from './c14-rigor.js';

const { f3, f4, pct } = V;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const SHOTS = [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }, { at: 25.8, dur: 1.0, stagger: 0.2 }];
const shots = (n) => SHOTS.slice(0, n);

export const PLAY = Object.freeze({
  id: 'c14d1',
  title: 'A universal code and two paths into layer 4',
  scenes: [
    {
      id: 'universal-developmental', dur: 30, title: 'An arch on its own shelves',
      beats: [
        { at: 0.4, say: 'Any area that learns needs a matching gate, or its memories erode.' },
        { at: 4.6, say: 'Horizontal links grow with experience; a lesion reopens them. Stability is dynamic.' },
        { at: 8.8, say: 'The regress: attention needs groupings, yet grouping\'s learning needs a gate.' },
        { at: 13.0, say: 'The escape: the grouping\'s own loop through 6 and 4 is the gate.' },
        { at: 17.2, say: 'Later, attention from V2 rests on the very same shelves.' },
        { at: 21.4, say: 'A universal developmental code, 1978: growth and learning share their laws.' },
        { at: 25.6, say: `One law, z = w(1 − e^(−Lt)): ${f3(V.BAL[0].z)}, ${f3(V.BAL[1].z)}, ${f3(V.BAL[2].z)}.` },
      ],
      camera: phonedAt([cam(0, [0.0, -0.4, 8.6], [0, 0.4, 0], 9), cam(15, [0.3, 0.2, 9.4], [0.2, 0.5, 0], 9.5), cam(30, [0.0, 0.4, 9.8], [0, 0.5, 0], 10)],
        [[0, [0, -0.4, 0], 5.0], [9.2, [0, 2.55, -0.8], 7.0], [17.8, [0, -0.2, 0.4], 5.4], [21.8, [0, 2.55, -0.8], 7.0]]),
      shots: shots(7),
      model: { text: 'our toy: w = L = 1 for the balance law', up: 0.86 },
    },
    {
      id: 'bottom-paths-1', dur: 26, title: 'Two paths that keep ratios',
      beats: [
        { at: 0.4, say: 'The LGN excites layer 4 directly, and layer 6, which feeds 4 back.' },
        { at: 4.6, say: 'Together: a feedforward on-centre off-surround of shunting cells.' },
        { at: 8.8, say: 'At rest the derivative is zero: gather the x terms, divide: x_i = B·I_i/(A+I).' },
        { at: 13.0, say: `Inputs 1:2:1 give ${f3(V.NORM1.x[0])}, ${f3(V.NORM1.x[1])}, ${f3(V.NORM1.x[0])}; ten times brighter, ${f3(V.NORM10.x[0])}, ${f3(V.NORM10.x[1])}, ${f3(V.NORM10.x[0])}.` },
        { at: 17.2, say: 'Ratios survive, intensity is divided out, the total stays below B.' },
        { at: 21.4, say: 'This law is printed in the book\'s chapter 2, not only a standard form.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 10.4], [0, 0.1, 0], 10.5), cam(13, [0.3, 0.5, 10.0], [0.2, 0.1, 0], 10.5), cam(26, [0.0, 0.6, 10.4], [0, 0.1, 0], 10.5)],
        [[0, [-2.4, 0.5, 0], 5.6], [9.2, [2.6, 0.6, -0.3], 5.6], [13.4, [-2.4, -0.5, 0.3], 4.8], [21.8, [2.6, 0.6, -0.3], 5.6]]),
      shots: shots(6),
      model: { text: 'our toy: A = B = 1; the shunting law is printed (chapter 2, Fig. 2.23)', up: 0.86 },
    },
    {
      id: 'bottom-paths-2', dur: 26, title: 'A switch and a dimmer',
      beats: [
        { at: 0.4, say: 'Why keep the direct wire, if the path through 6 also excites?' },
        { at: 4.6, say: 'Because the 6-to-4 on-centre is modulatory: alone it cannot fire.' },
        { at: 8.8, say: 'x = (B(E_b + E_t) − C·J_t)/(A + E_b + E_t + J_t).' },
        { at: 13.0, say: `Switch off, balanced dimmer: x = ${f3(V.BALANCED)}. Slightly biased: ${f3(V.ALONE)}, still under 0.1.` },
        { at: 17.2, say: 'A driving on-centre would fire cells with no input, and teach them fantasy.' },
        { at: 21.4, say: 'Data agree: Stratford 1996, weak 6-to-4 drive; Callaway 1998, layer 4 stays monocular.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 9.6], [0, 0.2, 0], 10), cam(13, [0.2, 0.5, 9.2], [0.1, 0.2, 0], 10), cam(26, [0.0, 0.6, 9.6], [0, 0.2, 0], 10)],
        [[0, [-1.8, -0.3, 0], 5.2], [9.2, [3.0, 0.5, -0.3], 6.2], [17.4, [-1.8, -0.3, 0.3], 5.6]]),
      shots: shots(6),
      model: { text: 'our model: A = B = C = 1, E_t = 1, J_t = 1 (balanced) or 0.8 (bias 0.2)', up: 0.86 },
    },
    {
      id: 'bottom-paths-3', dur: 30, title: 'Two springs, nearly balanced',
      beats: [
        { at: 0.4, say: 'Unattended: x0 = B·E_b/(A + E_b). Bias e = B·E_t − C·J_t.' },
        { at: 4.6, say: 'Attended: x1 = (B·E_b + e)/(A + E_b + E_t + J_t).' },
        { at: 8.8, say: 'Cross-multiply, cancel x0(A + E_b) = B·E_b: enhanced iff e > x0(E_t+J_t).' },
        { at: 13.0, say: `Crossover x0 = ${f3(V.CROSS.x0)}, at E_b = ${f3(V.CROSS.Eb)}.` },
        { at: 17.2, say: `Weak 0.05: ${f4(V.ATT[0].x0)} → ${f4(V.ATT[0].x1)}, up ${pct(V.ATT[0].change)}. Strong 4: ${f3(V.ATT[3].x0)} → ${f3(V.ATT[3].x1)}.` },
        { at: 21.4, say: `The gain picture: ${f3(V.GAIN[0].before)} → ${f3(V.GAIN[0].after)} (${pct(V.GAIN[0].change)}), ${f3(V.GAIN[1].before)} → ${f3(V.GAIN[1].after)} (${pct(V.GAIN[1].change)}). A simplification.` },
        { at: 25.6, say: 'The cortical dimmer is a learned balance in a loop, not a knob.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 10.0], [0, 0.2, 0], 10.5), cam(15, [0.3, 0.5, 9.6], [0.2, 0.2, 0], 10.5), cam(30, [0.0, 0.6, 10.0], [0, 0.2, 0], 10.5)],
        [[0, [2.5, 0.55, -0.3], 5.8], [17.6, [-2.85, 0.4, 0.2], 4.6], [21.8, [2.5, 0.55, -0.3], 5.8], [25.8, [-2.85, 1.0, 0.1], 4.4]]),
      shots: shots(7),
      model: { text: 'our model: E_t = 1, J_t = 0.8 (bias 0.2); gain toy gT = 1, not printed in the book', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 10; on Wikipedia, cerebral cortex and lateral geniculate nucleus (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Lateral_geniculate_nucleus',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The shunting law is printed in the book (ch02); the single-cell form is its reconstruction; every number is computed by js/core/cmrb (laminar, shunting, learn) with our parameters.',
});

/** This dive's own anchors (concrete nouns, checked by js/core/cinema/metaphor.js with the station palette). */
export const ANCHORS = G('Masonry and springs', A('arch', 'a ring of stones held up by shelves it carries itself'), A('spring', 'two coils pulling against each other, nearly balanced'));

export const CAST = Object.freeze([
  part('a gate before attention exists', 'arch', 'stone', 'universal-developmental', 'the grouping\'s own 2/3 → 6 → 4 → 2/3 feedback supplying the matching gate that stabilizes its learning before higher areas develop', 'an arch whose first stones carry shelves that hold the next, later carrying a scaffold from above',
    'c14d1.universal-developmental', 'A finished arch is static, while cortical stability is dynamic and reopens after a lesion; masonry has no learning law.'),
  part('feedforward normalization', 'trough', 'water', 'bottom-paths-1', 'the direct and the layer 6 paths into layer 4 forming a shunting on-centre off-surround, x_i = B·I_i/(A + I)', 'one stream shared among channels whose levels keep their ratios as the stream grows',
    'c14d1.bottom-paths-1', 'Water is conserved; shunting activity is only bounded and decays, and channels are inhibited, not drained into each other.'),
  part('driving and modulatory input', 'lantern', 'brass', 'bottom-paths-2', 'the direct LGN switch that can fire layer 4 and the 6-to-4 dimmer that alone cannot', 'a brass lamp with a street switch and a dimmer wired through a side box',
    'c14d1.bottom-paths-2', 'A dimmer multiplies a fixed circuit; the cortical gain is a learned balance of excitation and inhibition in a loop.'),
  part('a slight bias, not a gain', 'spring', 'iron', 'bottom-paths-3', 'excitation B·E_t and inhibition C·J_t nearly balanced, their bias e enhancing only responses below e/(E_t + J_t)', 'two opposed springs in a box, the stronger by a hair',
    'c14d1.bottom-paths-3', 'Springs add forces; the membrane divides by every open channel, which is why strong responses can be dimmed.'),
]);
export const PROOFS = ALL;

// ---- universal-developmental -------------------------------------------------------------------------------------------
const ARCH_N = 11; const ARCH_R = 1.9; const ARCH_C = [0, -0.6, 0];
const archStone = (i) => { const a = Math.PI - (Math.PI * (i + 0.5)) / ARCH_N; return { x: ARCH_C[0] + ARCH_R * Math.cos(a), y: ARCH_C[1] + ARCH_R * Math.sin(a), a }; };
const universal = set('ud', (l) => {
  const placed = clamp(Math.floor((l - 0.6) / 0.9), 0, ARCH_N); const crack = win(l, 26.0, 27.0, 28.2, 29.4);
  const out = [floor('ud-floor')];
  for (let i = 0; i < ARCH_N; i += 1) {
    const s = archStone(i); const on = i < placed || l > 10.5;
    const loose = i === 5 ? crack : 0;
    out.push({ id: `ud-s${i}-stone`, kind: 'slab', material: 'stone', channel: 1, tint: i === 5 ? '#9a8f80' : '#8a8178', pos: [s.x, s.y - 0.3 * loose, 0], rot: [0, 0, s.a - Math.PI / 2], size: [0.5, 0.42, 0.6], g: 40, alpha: on ? 1 : 0.05 });
    out.push({ id: `ud-s${i}-shelf`, kind: 'slab', material: 'brass', channel: 1, pos: [s.x + 0.32 * Math.cos(s.a), s.y - 0.3 * loose + 0.32 * Math.sin(s.a) - 0.12, 0.32], size: [0.22, 0.05, 0.2], g: 12, alpha: on ? 1 : 0.05 });
  }
  // the abutments: stone blocks from the floor up to the feet of the arch (its lowest stones' corners)
  const foot = ARCH_C[1] + ARCH_R * Math.sin(Math.PI / (2 * ARCH_N)) - 0.3; const ax = ARCH_R * Math.cos(Math.PI / (2 * ARCH_N));
  [-1, 1].forEach((k, i) => out.push({ id: `ud-abut-${'LR'[i]}`, kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [k * ax, (foot + FT) / 2, 0], size: [0.7, foot - FT, 0.7], g: 60, k: 0.45 }));
  out.push({ id: 'ud-sand', ...cloud('sand', [2.9, FLOOR_Y + 0.2, 0.6], [1.0, 0.3, 0.6], { g: 200, to: 2 }) });
  const sc = ease((l - 17.6) / 1.6) * (l >= 17.4 ? 1 : 0);
  const scTop = 0.9 + 2.2 * sc - 2.2; // the scaffold grows up from the floor to the shelves' height
  out.push({ id: 'ud-scaf', kind: 'tubes', material: 'iron', channel: 2, paths: [[[-1.4, FT, 0.9], [-1.4, scTop, 0.9]], [[1.4, FT, 0.9], [1.4, scTop, 0.9]], [[-1.4, scTop, 0.9], [1.4, scTop, 0.9]]], thick: 0.04, g: 80, straight: true, from: 4 });
  out.push({ id: 'ud-sct', ...txt('V2 attention', [0, scTop + 0.25, 1.0], { h: 0.2, ink: 'gold', from: 4 }) });
  out.push(...slateOn('ud-rg', [0, 2.55, -0.8], [
    '1  groupings are the substrate attention acts on',
    '2  learning their horizontal links needs a matching gate',
    '3  attention from above needs reliable groupings first',
  ], { h: 0.17, froms: [2, 2, 2], from: 2, to: 3 }));
  out.push(...slateOn('ud-es', [0, 2.55, -0.8], [
    'escape: 2/3 → 6 → 4 → 2/3 supplies the gate from within',
    'growth of connections, tuning of synapses: one law',
    `dz/dt = L·(w − z):  z = ${V.BAL.map((b) => f3(b.z)).join(', ')} at t = 1, 2, 3`,
  ], { h: 0.17, froms: [3, 5, 6], from: 3 }));
  return out;
}, (l, end) => [
  lab('sh', 'each placed stone carries a shelf for the next', [0, 1.75, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 2.0, 2.6, 8.4, 9.0) }),
  lab('dy', 'reopened by lesions (Das and Gilbert 1995): balance, not freeze', [0, -1.55, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 8.6, 9.2) }),
  lab('pr', 'Progress in Theoretical Biology, 1978: two long articles', [0, -1.55, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 22.0, 22.6, 25.2, 25.8) }),
  lab('brk', 'a crack is re-set from the shelves: stability kept dynamically, unlike finished masonry', [0, -2.15, 0.8], { tone: 'dim', size: 'xs', alpha: end(26.2) }),
]);

// ---- bottom-paths-1 ----------------------------------------------------------------------------------------------------
const TRX = [-3.8, -2.4, -1.0];
const paths1 = set('p1', (l) => {
  const b = win(l, 13.2, 14.6); const xs = V.NORM1.x.map((x, i) => x + (V.NORM10.x[i] - x) * b);
  const out = [floor('p1-floor')];
  TRX.forEach((x, i) => out.push(...cistern(`p1-c${i}`, [x, FLOOR_Y + 0.02, 0], xs[i] / 0.6, { w: 1.2, h: 2.0, d: 0.9 })));
  out.push({ id: 'p1-st', ...trail('water', [[TRX[1], 2.2, 0], [TRX[1], levelY(0.75), 0]], { g: Math.round(120 + 200 * b), jitter: 0.06 + 0.12 * b }) });
  out.push({ id: 'p1-lgn', float: 'a wiring diagram of the two input paths, drawn above the channels', kind: 'tubes', material: 'brass', channel: 3, paths: [[[TRX[0] - 0.9, 2.0, 0.3], [TRX[2] + 0.9, 2.0, 0.3]], [[TRX[2] + 0.9, 2.0, 0.3], [TRX[2] + 1.3, 0.4, 0.3], [TRX[0] - 0.9, 0.4, 0.3]]], thick: 0.03, g: 60, from: 0, straight: true });
  out.push(...[0, 1, 2].map((i) => ({ id: `p1-v${i}`, ...txt(f3(V.NORM1.x[i]), [TRX[i], -1.68, 0.75], { h: 0.2, ink: 'gold', from: 3, to: 4 }) })));
  out.push(...[0, 1, 2].map((i) => ({ id: `p1-w${i}`, ...txt(f3(V.NORM10.x[i]), [TRX[i], -1.68, 0.75], { h: 0.2, ink: 'gold', from: 4 }) })));
  out.push(...slateOn('p1-sl', [2.6, 0.6, -0.3], [
    'dxᵢ/dt = −A·xᵢ + (B − xᵢ)·Iᵢ − xᵢ·Σ(k≠i) Iₖ',
    '0 = −(A + I)·xᵢ + B·Iᵢ,   I = Σ Iₖ',
    'xᵢ = B·Iᵢ/(A + I) = θᵢ · B·I/(A + I)',
    `total ${f3(V.NORM1.total)} → ${f3(V.NORM10.total)}  <  B = 1`,
    'printed: chapter 2, Figure 2.23 (PDF 101)',
  ], { h: 0.17, froms: [1, 2, 2, 4, 5], from: 1 }));
  return out;
}, (l, end) => [
  lab('d', 'LGN → 4: the direct path', [TRX[1], 2.3, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 8.4, 9.0) }),
  lab('i', 'LGN → 6 → 4: on-centre, off-surround', [TRX[1], 0.7, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.8, 2.4, 8.4, 9.0) }),
  lab('r', 'the middle stays exactly twice its neighbours', [TRX[1], 1.3, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 21.0, 21.6) }),
  lab('brk', 'water is conserved; activity is only bounded, and decays through the −A·x term', [0, -2.65, 0.8], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- lamps (bottom-paths-2 and -3) -------------------------------------------------------------------------------------
/** A brass lamp at x: post, glass bulb, light grains whose count is its activity x, a street switch and a dimmer box. */
function lamp(p, x, act, { sw = 1, dim = 0, from, to } = {}) {
  const o = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  return [
    { id: `${p}-post`, kind: 'bar', material: 'brass', channel: 1, a: [x, FLOOR_Y + 0.05, 0], b: [x, 0.6, 0], thick: 0.06, g: 30, ...o },
    { id: `${p}-cap`, kind: 'disc', material: 'brass', channel: 1, pos: [x, 0.65, 0], rot: [Math.PI / 2, 0, 0], radius: 0.3, thick: 0.08, g: 30, ...o },
    { id: `${p}-bulb`, kind: 'lens', material: 'glass', channel: 2, pos: [x, 1.0, 0], radius: 0.32, thick: 0.32, g: 50, ...o },
    { id: `${p}-glow`, ...cloud('light', [x, 1.0, 0], [0.3 + 0.5 * act, 0.3 + 0.5 * act, 0.3 + 0.5 * act], { g: Math.round(20 + 380 * clamp(act, 0, 1)), ...o }) },
    { id: `${p}-sw`, kind: 'slab', material: 'brass', channel: 1, pos: [x - 0.45, -0.9, 0.3], rot: [0, 0, sw ? -0.4 : 0.4], size: [0.06, 0.32, 0.06], g: 12, ...o },
    { id: `${p}-swpost`, kind: 'bar', material: 'iron', channel: 1, a: [x - 0.45, FT, 0.3], b: [x - 0.45, -1.1, 0.3], thick: 0.03, g: 12, ...o },
    { id: `${p}-swfoot`, kind: 'slab', material: 'iron', channel: 1, pos: [x - 0.45, FT + 0.02, 0.3], size: [0.2, 0.04, 0.2], g: 8, ...o },
    { id: `${p}-box`, kind: 'slab', material: 'iron', channel: 1, pos: [x + 0.45, -0.6, 0.2], size: [0.45, 0.45, 0.3], g: 30, ...o },
    { id: `${p}-boxpost`, kind: 'bar', material: 'iron', channel: 1, a: [x + 0.45, FT, 0.2], b: [x + 0.45, -0.825, 0.2], thick: 0.04, g: 12, ...o },
    { id: `${p}-boxfoot`, kind: 'slab', material: 'iron', channel: 1, pos: [x + 0.45, FT + 0.02, 0.2], size: [0.24, 0.04, 0.24], g: 8, ...o },
    { id: `${p}-knob`, kind: 'disc', material: 'brass', channel: 1, pos: [x + 0.45, -0.6, 0.38], rot: [0, 0, dim * 2.4], radius: 0.12, thick: 0.05, g: 12, ...o },
  ];
}
const LX = [-3.6, -1.8, 0.0];
const paths2 = set('p2', (l) => {
  const on = l >= 17.0 ? 1 : 0; const dim = ease((l - 9.2) / 2.0);
  const acts = on ? [0.333, 0.5, 0.3] : [l < 15 ? V.BALANCED : V.ALONE, l < 15 ? V.BALANCED : V.ALONE, 0];
  const out = [floor('p2-floor')];
  LX.forEach((x, i) => out.push(...lamp(`p2-l${i}`, x, acts[i] / 0.6, { sw: on, dim: i < 2 ? dim : 0 })));
  out.push(...slateOn('p2-sl', [3.0, 0.5, -0.3], [
    'x = (B(Eb + Eₜ) − C·Jₜ)/(A + Eb + Eₜ + Jₜ)',
    `Eb = 0, B·Eₜ = C·Jₜ  ⇒  x = ${f3(V.BALANCED)}`,
    `Eb = 0, bias 0.2:  x = 0.2/2.8 = ${f3(V.ALONE)} < 0.1`,
    'a driving on-centre: cells fire on expectation alone',
  ], { h: 0.16, froms: [2, 3, 3, 4], from: 2 }));
  out.push({ id: 'p2-t', ...txt('switch off: the dimmer lights nothing', [LX[1], -1.68, 0.75], { h: 0.2, ink: 'gold', from: 3, to: 4 }) });
  out.push({ id: 'p2-t2', ...txt('switch on: lamps light; the dimmer adjusts', [LX[1], -1.68, 0.75], { h: 0.2, ink: 'gold', from: 4 }) });
  return out;
}, (l, end) => [
  lab('sw', 'street switch: LGN → 4', [LX[0] - 0.45, -1.35, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 8.4, 9.0) }),
  lab('dm', 'dimmer through the box: 6 → 4', [LX[0] + 0.45, -0.1, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.8, 2.4, 8.4, 9.0) }),
  lab('fa', 'learning would track a fantasy: memory drifts', [LX[1], 1.9, 0.4], { tone: 'ember', size: 'xs', alpha: win(l, 18.0, 18.6, 21.0, 21.6) }),
  lab('brk', 'the box opens: two springs nearly balanced, a learned balance, not a knob', [0, -2.7, 0.8], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- bottom-paths-3 ----------------------------------------------------------------------------------------------------
const coil = (x0, y0, y1, n = 8, r = 0.13, z = 0.2) => Array.from({ length: n * 6 + 1 }, (_, i) => { const t = i / (n * 6); return [x0 + r * Math.cos(t * n * 2 * Math.PI), y0 + (y1 - y0) * t, z + r * Math.sin(t * n * 2 * Math.PI)]; });
const LINE6 = 'Phase 2: attention as a gain  →  corrected: a slight bias';
const paths3 = set('p3', (l) => {
  const att = l >= 17.2 ? ease((l - 17.4) / 1.2) : 0;
  const weak = V.ATT[0]; const strong = V.ATT[3];
  const out = [floor('p3-floor')];
  out.push(...lamp('p3-w', -3.8, (weak.x0 + (weak.x1 - weak.x0) * att) * 4, {}));
  out.push(...lamp('p3-s', -1.9, strong.x0 + (strong.x1 - strong.x0) * att, {}));
  out.push({ id: 'p3-box-glass', kind: 'slab', material: 'glass', channel: 3, pos: [-2.85, 2.3, 0.1], size: [1.6, 0.9, 0.6], g: 50, from: 0 });
  out.push({ id: 'p3-box-se', kind: 'tubes', material: 'iron', channel: 2, paths: [coil(-3.25, 1.9, 2.7)], thick: 0.02, g: 70 });
  out.push({ id: 'p3-box-si', kind: 'tubes', material: 'iron', channel: 2, tint: '#b8592e', paths: [coil(-2.45, 1.9, 2.67)], thick: 0.02, g: 70 });
  out.push(...rod('p3-box', [-2.85, 1.85, 0.1], { thick: 0.035 }));
  out.push(...slateOn('p3-sl', [2.5, 0.55, -0.3], [
    'x₀ = B·Eb/(A + Eb),   e = B·Eₜ − C·Jₜ',
    'x₁ = (B·Eb + e)/(A + Eb + Eₜ + Jₜ)',
    'x₁ > x₀  ⇔  B·Eb + e > x₀(A + Eb) + x₀(Eₜ + Jₜ)',
    '        ⇔  e > x₀·(Eₜ + Jₜ)',
    `crossover x₀ = ${f3(V.CROSS.x0)} at Eb = ${f3(V.CROSS.Eb)}`,
    `Eb 0.05: ${f4(V.ATT[0].x0)} → ${f4(V.ATT[0].x1)};  Eb 4: ${f3(V.ATT[3].x0)} → ${f3(V.ATT[3].x1)}`,
    `gain toy: ${f3(V.GAIN[0].before)} → ${f3(V.GAIN[0].after)},  ${f3(V.GAIN[1].before)} → ${f3(V.GAIN[1].after)};  0 → ${f3(V.GAIN0.after)}`,
    LINE6,
  ], { h: 0.15, froms: [0, 1, 2, 2, 3, 4, 5, 5], from: 0 }));
  const h = 0.15; const top = 0.55 + 3.5 * h * 1.6; const y6 = top - 7 * h * 1.6;
  const ix = LINE6.indexOf('a gain'); const em = h * 0.6;
  out.push(strike('p3-x', [2.5 - textWidth(LINE6, h) / 2 + (ix + 3) * em, y6 + 0.05, -0.3 + 0.07 + 0.13], 'a gain', h, { from: 5, g: 90, float: 'a strike drawn through the slate\'s words' }));
  return out;
}, (l, end) => [
  lab('w', 'dim bulb (Eb 0.05, glow ×4)', [-3.8, 1.55, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0) }),
  lab('s', 'bright bulb (Eb 4)', [-1.9, 1.55, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 1.8, 2.4) }),
  lab('sp', 'excitation and inhibition, stronger by a hair', [-2.85, 3.0, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 2.4, 3.0, 12.6, 13.2) }),
  lab('up', `up ${pct(V.ATT[0].change)}`, [-3.8, -1.3, 0.6], { tone: 'gold', size: 'sm', alpha: win(l, 18.6, 19.2) }),
  lab('dn', `down ${pct(-V.ATT[3].change)}`, [-1.9, -1.3, 0.6], { tone: 'ember', size: 'sm', alpha: win(l, 18.8, 19.4) }),
  lab('cor', 'the membrane form: enhance below the crossover, spare or suppress above', [0, -2.3, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 22.4, 23.0, 25.2, 25.8) }),
  lab('brk', 'springs add forces; the membrane divides by every open channel', [0, -2.3, 0.8], { tone: 'dim', size: 'xs', alpha: end(26.2) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'universal-developmental': universal, 'bottom-paths-1': paths1, 'bottom-paths-2': paths2, 'bottom-paths-3': paths3 }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
export { tube };
