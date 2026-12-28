/**
 * Station c02, deep dive 4: "The theoretical method and its critics" (plan dive c02d4, ch02.T and U). It branches from the
 * scene "three-clocks". A nautilus adds chambers along one spiral (the cycle from behaviour to principles, model,
 * predictions and brain); our shunting cell loses data whenever a part is removed (minimal anatomy, computed). A pearl
 * whose new layer keeps every old one: the Additive Model inside the Shunting Model, silent inhibition inside
 * hyperpolarisation (embedding, computed). A bridge built from both banks, a heap of unplaced stones, and a balance that
 * weighs two learning laws on one benchmark. The plan's scene "theoretical-method" is split in two film scenes
 * (theoretical-method, embedding). Our words; numbers from js/core/cmrb (shunting, learn) and c02-memory.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { equilibrium, hyperpolarizing } from '../../../../core/cmrb/shunting.js';
import { gsd, hebbBounded } from '../../../../core/cmrb/learn.js';
import { ablate, shuntRate, additiveRate, gsdGradient, backpropGrads } from '../../../../core/cmrb/c02-memory.js';
import { D4 as PROOFS } from './c02-rigor.js';
import { at, win, lab, set, f2, slate, bell } from './c02-kit.js';
import { phonedAt } from './c04-parts.js';
import { plinth } from './c09-kit.js';

export { PROOFS };
const F = -1.9;
const HOME = { pos: [0, 0.7, 10.2], look: [0, 0.2, 0] };
const home = (t) => at(t, HOME.pos, HOME.look, 7.2);
const floor = (tint = '#2e2a26') => ({ id: 'c02d4-floor', kind: 'slab', material: 'stone', channel: 1, tint, pos: [0, F - 0.02, 0], size: [12, 0.06, 4], g: 200, k: 0.35 });

// ---- computed --------------------------------------------------------------------------------------------------------------
const I = [6, 4, 2]; const P1 = { A: 1, B: 1 };
const total = (x) => x.reduce((a, b) => a + b, 0);
export const ANAT = Object.fromEntries(['none', 'ceiling', 'surround'].map((d) => { const x = ablate(I, P1, d); return [d, { x, total: total(x), ratio: x.map((v) => v / x[0]) }]; }));
const EP = { x: 0.4, A: 1, B: 1, C: 0, E: 0, F: 0.5, ex: 2, in: 1 };
export const EMBED = { shunt: shuntRate(EP.x, EP, EP.ex, EP.in), add: additiveRate(EP.x, EP, EP.ex, EP.in), hyper: hyperpolarizing([0.5, 0.3, 0.2], { A: 1, B: 1, C: 0 }).x, silent: equilibrium([0.5, 0.3, 0.2], P1).x };
export const GRAD = gsdGradient(0.3, 0.8, 1, 0.5);
export const BP = [backpropGrads({ x: 1, w1: 0.5, w2: 1, target: 2 }), backpropGrads({ x: 1, w1: 0.5, w2: 2, target: 2 })];
export const BENCH = { gsd: gsd(1, 0.2, 0.5, 1, 12), hebb: hebbBounded({ rate: 0.5, start: 1, max: 1 }).at(12) };

export const PLAY = Object.freeze({
  id: 'c02d4',
  title: 'The theoretical method and its critics',
  scenes: [
    {
      id: 'theoretical-method', dur: 32, title: 'A shell that grows by one spiral',
      beats: [
        { at: 0.4, say: 'No single derivation yields a brain: build it in stages, as evolution did.' },
        { at: 5.0, say: 'Start from hundreds of experiments, read as one mind adapting in real time.' },
        { at: 9.6, say: 'Find the design principles; write the simplest model that embodies them.' },
        { at: 14.2, say: 'Minimal: remove any part and data are lost. Our cell shows it.' },
        { at: 18.8, say: 'Without its ceiling gain it breaks its bound; without its surround, ratios go.' },
        { at: 23.4, say: 'The derived model always looks like part of a brain, and predicts more.' },
        { at: 28.0, say: 'Old mechanisms keep working, unlike a nautilus\'s sealed chambers.' },
      ],
      camera: phonedAt([home(0), at(10, [-0.4, 1.4, 9.2], [-0.6, 0.4, 0], 7.2), at(20, [0.8, 0.9, 9.2], [1.0, 0.4, 0], 7.2), home(32)], [[0, [-1.6, 0.5, 0], 3.4], [5.7, [-0.4, 0.55, 0], 4.6], [14.9, [3.3, -0.9, -0.4], 4.55], [24.1, [-3.6, 0.0, 0], 4.2], [28.7, [-1.7, 0.9, 0], 3.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
      model: { text: 'our cell: inputs 6, 4, 2, A = B = 1', up: 0.86 },
    },
    {
      id: 'embedding', dur: 28, title: 'A pearl keeps its old layers',
      beats: [
        { at: 0.4, say: 'Each new stage must embed the last: unlump it, and keep its successes.' },
        { at: 5.0, say: 'Physics did the same: Bohr\'s correspondence, Einstein with Newton\'s mechanics.' },
        { at: 9.6, say: 'Check: Shunting with C = E = 0 is the Additive Model, exactly.' },
        { at: 14.2, say: 'And hyperpolarising inhibition with C = 0 returns the silent network.' },
        { at: 18.8, say: 'A model that cannot be embedded was simply wrong: a dead end.' },
        { at: 23.2, say: 'Embedding Fields, 1964: a monograph mailed to 125 scientists.' },
      ],
      camera: phonedAt([home(0), at(10, [0.2, 0.9, 9.0], [0.2, 0.4, 0], 7.8), home(28)], [[0, [-1.8, 0.0, 0], 3.0], [10.3, [2.0, 0.15, -0.4], 4.0], [19.5, [-1.8, 0.0, 0], 3.0], [23.9, [2.0, 0.15, -0.4], 4.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
      model: { text: 'our check: x = 0.4, A = B = 1, F = 0.5, inputs 2 and 1', up: 0.86 },
    },
    {
      id: 'never-ending', dur: 32, title: 'A bridge from both banks',
      beats: [
        { at: 0.4, say: 'Why the quarrel lasts: the subject is hard, and few read its mathematics.' },
        { at: 5.0, say: 'Theory and experiment build from two banks; spans meet only on shared drawings.' },
        { at: 9.6, say: 'Piling up every fact, Big Data, makes a heap, not a span.' },
        { at: 14.2, say: 'Engineers read the equations and carry finished spans into products.' },
        { at: 18.8, say: 'Deep Learning descends one global error; its hidden steps need weights held elsewhere.' },
        { at: 23.4, say: 'Gated steepest descent descends an error held at the synapse itself.' },
        { at: 27.8, say: 'This is the author\'s diagnosis: weigh it by dated predictions and benchmarks.' },
      ],
      camera: phonedAt([home(0), at(10, [0, 1.6, 9.0], [0, 0.0, 0], 7.2), at(22, [0.8, 0.9, 9.2], [1.0, 0.3, 0], 7.2), home(32)], [[0, [-1.0, -0.6, 0], 6.8], [10.3, [-3.6, -0.4, 0.3], 3.0], [14.9, [-1.0, -0.6, 0], 6.8], [19.5, [-0.9, 2.15, -0.5], 4.9], [28.5, [3.6, 0.1, 0], 3.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
      model: { text: 'our benchmark: a capped trace asked to go from 1 to 0.2', up: 0.86 },
    },
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), chapter 2, told in our own words',
  href: 'https://en.wikipedia.org/wiki/Stephen_Grossberg',
  note: 'Ablations, embeddings, gradients and the benchmark are computed (js/core/cmrb/shunting.js, learn.js, c02-memory.js); the diagnosis is the author\'s.',
});

export const ANCHORS = Object.freeze({
  domain: 'Shells, spans and scales', anchors: [
    Object.freeze({ noun: 'nautilus', shares: 'adds each new chamber along the same spiral' }),
    Object.freeze({ noun: 'pearl', shares: 'a new layer wraps every old one and keeps it' }),
    Object.freeze({ noun: 'bridge', shares: 'built from two banks, holding only where the spans meet' }),
    Object.freeze({ noun: 'balance', shares: 'weighs two things on one beam, side by side' }),
  ],
});

export const CAST = Object.freeze([
  part('the method of minimal anatomies', 'nautilus', 'stone', 'theoretical-method', 'remove any part of the minimal model and it loses data it explained', 'a shell whose spiral breaks if one chamber is misshapen', 'c02d4.nautilus',
    'Old chambers are sealed and idle; old mechanisms keep working inside the new model.'),
  part('embedding, unlumping and correspondence', 'pearl', 'glass', 'embedding', 'the earlier model is a special case of the later one', 'a pearl whose new layer keeps every old layer inside it', 'c02d4.pearl',
    'A pearl only grows outward; unlumping splits old variables into finer ones inside.'),
  part('theory and experiment meeting', 'bridge', 'stone', 'never-ending', 'a law whose step uses only what is at the synapse, against one needing weights held elsewhere', 'spans built from both banks that meet only where the drawings agree', 'c02d4.bridge',
    'Bridges are finished once; theories keep being extended as new data arrive.'),
  part('evaluating a theory from outside', 'balance', 'brass', 'never-ending', 'two laws run on one benchmark, side by side', 'a brass balance weighing two pans on one beam', 'c02d4.balance',
    'A balance gives one verdict; a theory is weighed over many benchmarks and dated predictions.'),
]);

// ---- theoretical-method: the nautilus ------------------------------------------------------------------------------------------
const NC = [-1.6, 0.4, 0];
const spiral = (a) => { const r = 0.16 * Math.exp(0.24 * a); return [NC[0] + r * Math.cos(a), NC[1] + r * Math.sin(a), 0]; };
const CHAMBERS = Array.from({ length: 9 }, (_, k) => ({ p: spiral(k * 0.9), r: 0.07 + 0.042 * k }));
const GHOST = spiral(9 * 0.9);
const STATIONS = ['behavioural data', 'design principles', 'mathematical model', 'behavioural predictions', 'neural data and predictions'];
const SA = (i) => Math.PI / 2 - (i * 2 * Math.PI) / STATIONS.length;
const shell = set('tm', (l) => {
  const out = [floor()];
  out.push({ id: 'tm-shell-post', kind: 'bar', material: 'iron', channel: 1, a: [CHAMBERS[0].p[0], F + 0.02, -0.14], b: [CHAMBERS[0].p[0], CHAMBERS[0].p[1], -0.14], thick: 0.05, g: 20 });
  CHAMBERS.forEach((c, k) => out.push({ id: `tm-shell-ch${k}`, kind: 'disc', material: 'stone', channel: 2, tint: k % 2 ? '#d8cbb4' : '#efe2c8', pos: c.p, radius: c.r, thick: 0.18, g: 40, alpha: win(l, 1 + k * 1.1, 2 + k * 1.1) }));
  out.push({ id: 'tm-shell-ghost', kind: 'disc', material: 'rust', channel: 2, pos: [GHOST[0], GHOST[1], 0.1], radius: 0.62, thick: 0.18, rot: [0, 0, 0.6], g: 40, alpha: win(l, 26, 27, 30, 31) });
  out.push({ id: 'tm-shell-spiral', kind: 'tubes', material: 'chalk', channel: 1, tint: '#d8cbb4', paths: [Array.from({ length: 60 }, (_, k) => { const p = spiral((k / 59) * 8.6); return [p[0], p[1], 0.12]; })], thick: 0.025, g: 160 });
  STATIONS.forEach((s, i) => out.push(...slate([NC[0] + 2.6 * Math.cos(SA(i)), NC[1] + 1.6 * Math.sin(SA(i)), 0.2], [s], { id: `tm-st${i}`, h: 0.13, pad: 0.22, font: 'serif', alpha: win(l, 5 + i * 1.0, 6 + i * 1.0), g: 50 })));
  out.push(...slate([3.3, -0.9, -0.4], [`full cell: Σx = ${f2(ANAT.none.total)} < 1, ratios ${ANAT.none.ratio.map((v) => f2(v)).join(' : ')}`, `no ceiling gain: Σx = ${f2(ANAT.ceiling.total)} > 1`, `no surround: ratios ${ANAT.surround.ratio.map((v) => f2(v)).join(' : ')}`],
    { id: 'tm-anat', h: 0.14, pad: 0.3, alpha: win(l, 14.2, 15.2), alphas: [win(l, 14.2, 15.2), win(l, 19, 20), win(l, 20, 21)] }));
  return out;
}, (l, end) => [
  lab('loop', 'the cycle closes and starts again', [NC[0], -1.75, 0.3], { tone: 'gold', size: 'xs', alpha: end(10) }),
  lab('dead', 'misshapen: a dead end', [GHOST[0], GHOST[1] + 0.85, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 26.4, 27, 30, 30.6) }),
]);

// ---- embedding: the pearl -------------------------------------------------------------------------------------------------------
const PC = [-1.8, 0.2, 0];
const pearl = set('em', (l) => {
  const out = [floor()];
  out.push(...plinth('em-plinth', PC[0], PC[2], PC[1] - 0.34, { floorY: F + 0.01, radius: 0.16 }));
  [0.35, 0.6, 0.85].forEach((r, k) => out.push({ id: `em-pearl-layer${k}`, kind: 'spheres', material: 'glass', channel: 2, tint: ['#fff1d0', '#e8dcc8', '#d4cabb'][k], radius: r, points: [PC], g: 60, alpha: k === 0 ? 1 : win(l, 9.6 + (k - 1) * 4.6, 10.8 + (k - 1) * 4.6) }));
  out.push(...slate([2.0, 1.2, -0.4], [`Shunting, C = E = 0: dx/dt = ${f2(EMBED.shunt)}`, `Additive:           dx/dt = ${f2(EMBED.add)}`, `hyperpolarising, C = 0: ${EMBED.hyper.map((v) => f2(v)).join(', ')}`, `silent inhibition:      ${EMBED.silent.map((v) => f2(v)).join(', ')}`],
    { id: 'em-check', h: 0.14, pad: 0.3, alpha: win(l, 9.6, 10.6), alphas: [win(l, 9.6, 10.6), win(l, 10.6, 11.6), win(l, 14.4, 15.4), win(l, 15.2, 16.2)] }));
  out.push(...slate([2.0, -0.9, -0.4], ['Embedding Fields · 1964 · 125 copies'], { id: 'em-1964', h: 0.15, font: 'serif', pad: 0.3, alpha: win(l, 23.2, 24.4), g: 60 }));
  return out;
}, (l, end) => [
  lab('core', 'the earlier model', [PC[0], PC[1] + 0.05, 0.9], { tone: 'gold', size: 'xs', alpha: end(1.2) }),
  lab('layer', 'the new model, around it', [PC[0], PC[1] + 1.7, 0], { tone: 'light', size: 'xs', alpha: end(10.6) }),
  lab('bohr', 'Bohr · Einstein: old laws as limits of new', [PC[0], -1.6, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 5.2, 5.8, 9, 9.6) }),
]);

// ---- never-ending: the bridge ---------------------------------------------------------------------------------------------------
const reach = (l) => win(l, 5, 12); // spans slide out of their banks: fixed size, so no new geometry
const heap = (l) => Math.min(30, Math.floor(Math.max(0, l - 9.6) * 4));
const tilt = (l) => 0.18 * win(l, 25, 27);
const bridge = set('ne', (l) => {
  const out = [floor()];
  out.push({ kind: 'slab', material: 'stone', channel: 1, tint: '#5b544b', pos: [-3.6, F + 0.6, 0], size: [1.4, 1.2, 1.2], g: 80 }, { kind: 'slab', material: 'stone', channel: 1, tint: '#5b544b', pos: [1.6, F + 0.6, 0], size: [1.4, 1.2, 1.2], g: 80 });
  out.push({ kind: 'slab', material: 'stone', channel: 2, tint: '#8f877c', pos: [-3.6 + 1.65 * reach(l), F + 1.25, 0], size: [1.9, 0.12, 0.7], g: 80 });
  out.push({ kind: 'slab', material: 'stone', channel: 2, tint: '#8f877c', pos: [1.6 - 1.65 * reach(l), F + 1.25, 0], size: [1.9, 0.12, 0.7], g: 80 });
  out.push({ kind: 'spheres', material: 'stone', channel: 2, radius: 0.13, points: Array.from({ length: Math.max(1, heap(l)) }, (_, k) => [-3.6 + ((k * 0.37) % 1) * 0.9 - 0.45, F + 1.33 + Math.floor(k / 6) * 0.17, 0.12 + ((k * 0.61) % 1) * 0.4]), g: 60, id: 'ne-heap' });
  if (l > 14.2) out.push({ kind: 'spheres', material: 'brass', channel: 2, radius: 0.12, points: [[-2.9 + 3.8 * win(l, 14.4, 20), F + 1.43, 0]], g: 20 });
  const bx = 3.6; const by = 0.9;
  // a balance: post, beam on its top, a pan hung by a rod from each end
  out.push({ id: 'ne-bal-post', kind: 'bar', material: 'brass', channel: 1, a: [bx, F + 0.02, 0], b: [bx, by - 0.06, 0], thick: 0.05, g: 30 });
  out.push({ id: 'ne-bal-beam', kind: 'bar', material: 'brass', channel: 1, a: [bx - 0.9 * Math.cos(tilt(l)), by - 0.9 * Math.sin(tilt(l)), 0], b: [bx + 0.9 * Math.cos(tilt(l)), by + 0.9 * Math.sin(tilt(l)), 0], thick: 0.04, g: 30 });
  [-1, 1].forEach((k) => { const e = [bx + k * 0.9 * Math.cos(tilt(l)), by + k * 0.9 * Math.sin(tilt(l))]; const n = k < 0 ? 'L' : 'R';
    out.push({ ...bell([e[0], e[1] - 0.5, 0], 0, { radius: 0.3, depth: 0.15 }), id: `ne-pan${n}-cup` }, { id: `ne-bal-rod${n}`, kind: 'bar', material: 'brass', channel: 1, a: [e[0], e[1] - 0.06, 0], b: [e[0], e[1] - 0.48, 0], thick: 0.015, g: 10 }); });
  out.push(...slate([-0.9, 2.15, -0.5], [`far: Δw₁ = ${f2(BP[0].dw1)} with w₂ = 1, ${f2(BP[1].dw1)} with w₂ = 2`, `local: dz/dt = M·f·(h − z) = −∂E/∂z (${f2(GRAD.rate, 3)} = ${f2(GRAD.grad, 3)})`], { id: 'ne-laws', h: 0.14, pad: 0.3, alpha: win(l, 18.8, 19.8), alphas: [win(l, 18.8, 19.8), win(l, 23.6, 24.6)] }));
  return out;
}, (l, end) => [
  lab('th', 'theory', [-3.6, F + 0.35, 0.8], { tone: 'gold', size: 'xs', alpha: end(5.2) }),
  lab('ex', 'experiment', [1.6, F + 0.35, 0.8], { tone: 'light', size: 'xs', alpha: end(5.2) }),
  lab('heap', 'every fact, no drawing', [-3.6, F + 2.45, 0.9], { tone: 'ember', size: 'xs', alpha: end(10) }),
  lab('bal', `benchmark: gated ${f2(BENCH.gsd)} vs Hebb-only ${f2(BENCH.hebb)}, target 0.20`, [3.6, -0.15, 0.3], { tone: 'gold', size: 'xs', alpha: end(25.4) }),
]);

const SETS = { 'theoretical-method': shell, embedding: pearl, 'never-ending': bridge };
export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
