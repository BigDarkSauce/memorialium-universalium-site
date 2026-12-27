/**
 * Film c21, deep dive 3: "Spectral spacing and grid modules" (plan: coverage/s6.json c21d3, clusters ch16.M, ch16.N). It branches
 * from the scene "cogs".
 *   spectral-laws     the printed Fig. 16.25 laws term by term on a film strip; Phase 2's sketch struck (ch16.M.1-M.3)
 *   spectral-windows  hourglasses of ten speeds on a carriage: slower cells sample longer stretches (ch16.M.2-M.3)
 *   grid-modules      a head-direction compass driving walking carousels; modules against 2s/√3 (ch16.N.1-N.3)
 * Every number is computed by js/core/cmrb (grid.cellWindow, ltmEquilibrium, moduleCheck, hexSpacing).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, txt, FLOOR_Y, boardUp as board, rod, FT, phonedPlay, strike, cam, clamp01, cloud, ground, fence } from './c21-kit.js';
import * as V from './c21-values.js';
import { PROOFS as ALL } from './c21-rigor.js';
import { shots } from './c21-play.js';

const { f1, f2, f3, list } = V;
const pct = (x) => `${V.f1(100 * x)}%`;

/** What a phone shows per caption (c17-kit phonePlan): a named frame [look, span] per caption, arriving 0.8 s after it starts. */
const PHONE = {
  'spectral-laws': { O: [[-1.6, -0.2, -1.6], 5.0], S: [[3.2, 0.2, -1.4], 4.4], plan: ['o', 'o', 'o', 'o', 's', 'o'] },
  // the hourglass row whole, or the slate with the hourglasses between the frame's edges
  'spectral-windows': { O: [[0, -0.6, 0.0], 9.9], S: [[-0.03, 0.2, -1.4], 6.14], plan: ['o', 's', 'o', 'o', 's', 's'] },
  'grid-modules': { O: [[-2.0, -1.0, -0.6], 5.4], S: [[2.88, -0.3, -1.0], 4.25], plan: ['o', 'o', 's', 's', 's', 'o'] },
};
export const PLAY = phonedPlay(PHONE, {
  id: 'c21d3',
  title: 'Spectral spacing and grid modules',
  scenes: [
    {
      id: 'spectral-laws', dur: 28, title: 'The printed laws, term by term',
      beats: [
        { at: 0.4, say: 'Ten groups of map cells along the axis, each with its own rate μ.' },
        { at: 4.6, say: 'STM: μ[−AV + (B − V)(Σwx + f(V)·z) − (C + V)·Σg(Vₖ)].' },
        { at: 8.8, say: 'μ multiplies everything: it sets the speed, not where the cell settles.' },
        { at: 13.0, say: 'MTM: dz/dt = η[(1 − z) − γ·z·f(V)²]: strong self-excitation uses up the gate.' },
        { at: 17.2, say: 'The gate multiplies self-excitation, not the input: our earlier sketch erred.' },
        { at: 21.4, say: `LTM: grow by own input, shrink by others: w = ${list(V.LTM_W, f3)}.` },
      ],
      camera: [cam(0, [0.0, 1.2, 9.4], [0, 0.2, -0.6], 10.5), cam(14, [0.3, 1.3, 9.0], [0.2, 0.2, -0.6], 10.5), cam(28, [0.0, 1.3, 9.6], [0, 0.2, -0.6], 10.5)],
      shots: shots(6),
      model: { text: 'the laws as printed in Fig. 16.25; the input (0.5, 1, 0, 2.5) is ours', up: 0.86 },
    },
    {
      id: 'spectral-windows', dur: 28, title: 'Hourglasses of ten speeds',
      beats: [
        { at: 0.4, say: 'Our single cell: the printed STM and MTM laws, a 0.2 s input.' },
        { at: 4.6, say: `μ = 1: peak ${f3(V.WINDOWS[0].peak)}, active ${f2(V.WINDOWS[0].duration)} s: ${f1(V.WINDOWS[0].window)} cm at 25 cm/s.` },
        { at: 8.8, say: `μ = 0.1: peak ${f3(V.WINDOWS[9].peak)}, active ${f2(V.WINDOWS[9].duration)} s: ${f1(V.WINDOWS[9].window)} cm of path.` },
        { at: 13.0, say: 'Slower cells rise less and stay active longer: longer stretches sampled.', concept: 'spectral spacing' },
        { at: 17.2, say: `With gated self-excitation too: windows from ${f1(V.GATED[0].window)} to ${f1(V.GATED[4].window)} cm.` },
        { at: 21.4, say: 'Longer stretches hold wider meetings: slower cells learn larger grids.' },
      ],
      camera: [cam(1.6, [0.0, 2.0, 9.2], [0, -0.3, -0.4], 10.5), cam(14, [0.3, 2.2, 8.8], [0.2, -0.3, -0.4], 10.5), cam(28, [0.0, 2.2, 9.4], [0, -0.3, -0.4], 10.5)],
      shots: shots(6),
      model: { text: 'our cell: A = B = 1, η = 0.2, γ = 20, f = kV²/(0.25 + V²), pulse 1 for 0.2 s, 25 cm/s', up: 0.86 },
    },
    {
      id: 'grid-modules', dur: 26, title: 'A compass and its carousels',
      beats: [
        { at: 0.4, say: 'Grid cells cluster into a few overlapping modules, each with its scale (Stensola 2012).' },
        { at: 4.6, say: `Trigonometry predicts 2s/√3: ${f2(V.MODULES.modules[0].predicted)} and ${f2(V.MODULES.modules[1].predicted)} cm for s = 20, 35.` },
        { at: 8.8, say: `The book's learned modules, 23.58 and 41 cm, sit within ${pct(V.MODULES.modules[0].relError)} and ${pct(V.MODULES.modules[1].relError)}.` },
        { at: 13.0, say: `A third module, 63.64 cm, would need ${f1(V.MODULES.thirdEffectiveStripe)} cm stripes: none were given.` },
        { at: 17.2, say: 'It appears only with slower cells: rate, not wiring, selects the scale.' },
        { at: 21.4, say: 'Head direction is a ring too, turned by angular velocity, adultlike early.' },
      ],
      camera: [cam(1.6, [0.0, 2.6, 8.8], [0, -0.5, -0.4], 10.5), cam(13, [0.3, 2.8, 8.4], [0.2, -0.5, -0.4], 10.5), cam(26, [0.0, 2.8, 9.0], [0, -0.5, -0.4], 10.5)],
      shots: shots(6),
      model: { text: 'learned spacings and scores are the book\'s; 2s/√3 is our check', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 16; on Wikipedia, grid cell (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Grid_cell',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The Fig. 16.25 laws are transcribed in our notation; the single-cell windows are our toy (the book prints no constants), computed by js/core/cmrb/grid.js.',
});

export const ANCHORS = G('Graded shutters and rings', A('film strip', 'frames that keep what the shutter let through'), A('hourglass', 'sand that takes longer to run in a wider glass'), A('railway', 'rails along which the carriage carries every glass at one speed'));

export const CAST = Object.freeze([
  part('the printed Spectral Spacing laws', 'film strip', 'chalk', 'spectral-laws', 'the LTM law settling each map cell\'s weights on the normalized input, μ only rescaling time', 'frames of a film strip that end up holding the pattern each camera saw',
    'c21d3.spectral-laws', 'A film is exposed once; the weights keep learning while the cell\'s gate is open.'),
  part('rate-dependent sampling windows', 'hourglass', 'glass', 'spectral-windows', 'slower response rates giving longer activity windows, hence longer stretches of path', 'hourglasses of ten sizes on a moving carriage, the wider ones running longer',
    'c21d3.spectral-windows', 'Hourglasses are passive; map cells compete, and competition decides which scale each settles on.'),
  part('ring attractors of walking', 'carousel', 'brass', 'grid-modules', 'walking rings advancing by the share of motion along their direction', 'carousels pushed by the walker, each by the share along its own direction',
    'c21d3.grid-modules', 'A carousel keeps turning by momentum; a ring\'s bump stops the moment the velocity input stops.'),
  part('head direction', 'compass', 'iron', 'grid-modules', 'head direction cells reporting the heading as a population vector', 'a compass needle read by eight cosine-tuned riders',
    'c21d3.grid-modules', 'A compass reads the earth\'s field; head direction cells integrate angular velocity and are calibrated by learning.'),
]);
export const PROOFS = ALL;

// ---- spectral-laws -----------------------------------------------------------------------------------------------------------
const laws = set('sl', (l) => {
  const out = [ground('sl-floor', { tint: '#2e2b28' })];
  // the three laws on one slate on its easel, each line arriving with its caption
  out.push(...board('sl-stm', [-1.6, 0.45, -1.6], [
    'STM  dVⱼ/dt = μₘ [ −A·Vⱼ',
    '   + (B − Vⱼ)( Σ w(dps, j)·x(dps) + f(Vⱼ)·zⱼ )',
    '   − (C + Vⱼ) Σ(k ≠ j) g(Vₖ) ]',
    'MTM  dzⱼ/dt = η [ (1 − zⱼ) − γ·zⱼ·f(Vⱼ)² ]',
    'LTM  dw/dt = λ·g(Vⱼ)[ (1 − w)·x(dps) − w·Σ(others) x ]',
    `x = (${V.LTM_X.join(', ')})`,
    `→  w = x/Σx = (${list(V.LTM_W, f3)})`,
    'print: Σ over (p,q,r) ≠ (d,p,s)',
    'reuses p; read "every other input"',
  ], { h: 0.15, froms: [1, 1, 1, 3, 5, 5, 5, 5, 5], from: 1, inks: ['gold', 'gold', 'gold', 'gold', 'gold', 'gold', 'gold', 'chalk', 'chalk'] }));
  // the sketch struck and the printed term, on a small slate of their own
  const sketch = 'sketch: (B − V)·z·Σ w·x';
  const sk = board('sl-sk', [3.2, 0.95, -1.2], [sketch, 'printed: z gates f(V), the self-excitation'], { h: 0.15, from: 4, inks: ['chalk', 'gold'] });
  const skl = sk.find((q) => q.text === sketch);
  out.push(...sk, { ...strike('sl-sk-slate-st', skl.pos, sketch, 0.15, { from: 4 }), id: 'sl-sk-slate-st' });
  // a film strip of four frames whose bars are the settled weights
  // a film strip of four frames hung from a brass rail on two rods
  out.push({ id: 'sl-rail', kind: 'bar', material: 'brass', channel: 1, a: [2.25, -0.32, -1.4], b: [4.6, -0.32, -1.4], thick: 0.03, g: 20, from: 5 });
  out.push(...rod('sl-rail-l', [2.3, -0.32, -1.45], { from: 5 }), ...rod('sl-rail-r', [4.55, -0.32, -1.45], { from: 5 }));
  V.LTM_W.forEach((w, i) => {
    const x = 2.6 + i * 0.55;
    out.push({ id: `sl-fr${i}`, kind: 'slab', material: 'chalk', channel: 1, pos: [x, -0.8, -1.4], size: [0.48, 0.9, 0.04], g: 40, from: 5 });
    out.push({ id: `sl-wb${i}`, kind: 'bar', material: 'gold', channel: 3, a: [x, -1.22, -1.3], b: [x, -1.2 + 0.8 * w, -1.3], thick: 0.08, g: 14, from: 5 });
  });
  out.push({ id: 'sl-mu', ...txt('μ: same path, slower clock', [3.2, 1.5, -1.2], { h: 0.16, ink: 'gold', from: 2 }) });
  return out;
}, (l, end) => [
  lab('term', 'decay · capped excitation (input + gated self-excitation) · off-surround', [-1.6, 2.5, -0.8], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 12.4, 13.0) }),
  lab('brk', 'a film is exposed once; the weights keep learning while the gate is open', [0, -1.3, 2.3], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- spectral-windows ------------------------------------------------------------------------------------------------------
const HX = (i) => -4.3 + i * 0.95; const FENCE_Z = 1.3; const CMW = 0.02; // world units per cm of path
const windows = set('sw', (l) => {
  const out = [ground('sw-floor', { tint: '#36312b' }),
    { id: 'sw-rail', kind: 'tubes', material: 'iron', channel: 1, paths: [[[-5.2, FLOOR_Y + 0.05, 0.5], [5.2, FLOOR_Y + 0.05, 0.5]], [[-5.2, FLOOR_Y + 0.05, -0.1], [5.2, FLOOR_Y + 0.05, -0.1]]], thick: 0.035, g: 80, straight: true }];
  const shown = l < 4.6 ? 1 : l < 8.8 ? 1 : 10;
  V.WINDOWS.forEach((w, i) => {
    if (i >= shown && !(l >= 8.8)) return;
    const x = HX(i); const run = clamp01((l - 4.6 - 0.25 * i) / 4); const H = 0.5 + 0.18 * w.duration;
    out.push({ id: `sw-g${i}`, kind: 'slab', material: 'glass', channel: 1, pos: [x, FLOOR_Y + 0.12 + H / 2, 0.2], size: [0.34, H, 0.34], g: 50, k: 0.5 });
    out.push({ id: `sw-sd${i}`, ...cloud('sand', [x, FLOOR_Y + 0.15 + H * (0.25 + 0.5 * (1 - run)) / 2, 0.2], [0.1, 0.12 + 0.2 * H * (1 - run), 0.1], { g: 40, seed: i }) });
    out.push({ id: `sw-st${i}`, kind: 'band', material: 'gold', channel: 3, path: [[x - (w.window * CMW) / 2, FLOOR_Y + 0.08, FENCE_Z], [x + (w.window * CMW) / 2, FLOOR_Y + 0.08, FENCE_Z]], width: 0.1, g: 30, from: 1 });
    out.push({ id: `sw-mu${i}`, ...txt(`μ ${f1(V.MUS[i])}`, [x, FLOOR_Y + 0.3 + H + 0.44, 0.3], { h: 0.24, ink: 'chalk', from: 1 }) });
    out.push({ id: `sw-w${i}`, ...txt(`${f1(w.window)}`, [x, FLOOR_Y + 0.3 + H + 0.14, 0.3], { h: 0.24, ink: 'gold', from: 1 }) });
  });
  out.push({ id: 'sw-fence', kind: 'tubes', material: 'wood', channel: 1, paths: Array.from({ length: 27 }, (_, k) => [[-5.2 + k * 0.4, FLOOR_Y + 0.05, FENCE_Z - 0.3], [-5.2 + k * 0.4, FLOOR_Y + 0.4, FENCE_Z - 0.3]]), thick: 0.03, g: 80 });
  // the slate in two turns: the rule and μ = 1 first; after the row of ten, all of it with the gated windows
  out.push(...board('sw-sla', [0, 1.4, -2.2], [
    'window = active time × running speed',
    `μ = 1: ${f3(V.WINDOWS[0].peak)} peak, ${f1(V.WINDOWS[0].window)} cm`,
  ], { h: 0.18, from: 1, to: 2 }));
  out.push(...board('sw-sl', [0, 1.2, -2.2], [
    'window = active time × running speed',
    `μ = 1: ${f3(V.WINDOWS[0].peak)} peak, ${f1(V.WINDOWS[0].window)} cm`,
    `μ = 0.1: ${f3(V.WINDOWS[9].peak)}, ${f1(V.WINDOWS[9].window)} cm`,
    'gated (k = 0.5):',
    `${V.GATED.map((g) => f1(g.window)).join(', ')} cm`,
  ], { h: 0.18, from: 4 }));
  return out;
}, (l, end) => [
  lab('ex', 'gold: the stretch of path each cell samples, in cm', [0, -0.4, 2.2], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 12.4, 13.0) }),
  lab('brk', 'hourglasses are passive; real cells compete, and competition picks each scale', [0, -1.3, 2.3], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- grid-modules ---------------------------------------------------------------------------------------------------------
const OUT = [0, 72, 144, 216, 288].map((a) => [Math.cos((a * Math.PI) / 180) * 2.2, Math.sin((a * Math.PI) / 180) * 1.2]);
const ring = (id, c, r, mat = 'brass', o = {}) => ({ id, kind: 'band', material: mat, channel: 1, path: Array.from({ length: 33 }, (_, j) => [c[0] + r * Math.cos((2 * Math.PI * j) / 32), c[1], c[2] + r * Math.sin((2 * Math.PI * j) / 32)]), width: 0.1, closed: true, g: 60, ...o });
const modules = set('gm', (l) => {
  const turn = l * 0.4; const out = [ground('gm-floor', { tint: '#3a3430' })];
  const C = [-2.0, FLOOR_Y + 0.13, -0.6]; // the hoops (bands 0.1 wide, upright) stand on the ground's drawn top
  out.push(ring('gm-hd', C, 0.55));
  out.push({ id: 'gm-needle', kind: 'bar', material: 'iron', channel: 2, a: [C[0] - 0.45 * Math.cos(turn), C[1] + 0.05, C[2] - 0.45 * Math.sin(turn)], b: [C[0] + 0.45 * Math.cos(turn), C[1] + 0.05, C[2] + 0.45 * Math.sin(turn)], thick: 0.05, g: 30 });
  OUT.forEach(([dx, dz], i) => {
    const c = [C[0] + dx, FLOOR_Y + 0.13, C[2] + dz];
    out.push(ring(`gm-c${i}`, c, 0.32, 'brass', { from: 1 }));
    out.push({ id: `gm-rein${i}`, kind: 'tubes', material: 'thread', channel: 2, paths: [[[C[0] + 0.55 * dx / Math.hypot(dx, dz), C[1] + 0.015, C[2] + 0.55 * dz / Math.hypot(dx, dz)], [c[0], c[1] + 0.015, c[2]]]], thick: 0.015, g: 30, straight: true, from: 1 });
  });
  // the module spacings: predicted 2s/√3 against the book's learned values, as brass columns
  const cols = [
    ['2s/√3, s = 20', V.MODULES.modules[0].predicted, 'chalk'], ['learned', V.MODULES.modules[0].learned, 'gold'],
    ['2s/√3, s = 35', V.MODULES.modules[1].predicted, 'chalk'], ['learned', V.MODULES.modules[1].learned, 'gold'],
    ['third module', 63.64, 'gold'],
  ];
  cols.forEach(([name, v, ink], i) => {
    const x = 1.4 + i * 0.75;
    out.push({ id: `gm-col${i}`, kind: 'bar', material: 'brass', channel: 1, a: [x, FLOOR_Y + 0.03, -0.4], b: [x, FLOOR_Y + 0.05 + v * 0.035, -0.4], thick: 0.2, g: 40, from: 1 });
    out.push({ id: `gm-v${i}`, ...txt(f2(v), [x, FLOOR_Y + 0.25 + v * 0.035, -0.2], { h: 0.15, ink, from: 2 }) });
    out.push({ id: `gm-n${i}`, ...txt(name, [x, FLOOR_Y + 0.45 + v * 0.035, -0.2], { h: 0.1, ink: 'chalk', from: 2 }) });
  });
  out.push(...board('gm-sl', [2.9, 1.4, -2.4], [
    `ratio 41/23.58 = ${f2(V.MODULES.learnedRatio)}, 35/20 = ${f2(V.MODULES.stripeRatio)}`,
    'one rate (μ = 1): two modules',
    'μ = 1 and 0.6: a third, 63.64 cm',
    'book grid scores 1.07, 0.5, 0.67',
  ], { h: 0.15, froms: [2, 3, 3, 4], from: 2 }));
  return out;
}, (l, end) => [
  lab('hd', 'the compass turns with the head; reins drive the walking carousels', [-2.0, 0.4, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 21.8, 22.4) }),
  lab('brk', 'a carousel coasts; a ring\'s bump stops when the velocity input stops', [0, -1.3, 2.3], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'spectral-laws': laws, 'spectral-windows': windows, 'grid-modules': modules }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
export { fence };
