/**
 * Film c01, deep dive 1: "A few laws, many modules, one method" (plan: coverage/s1.json c01d1, clusters ch00.B, ch00.D,
 * ch00.E, ch00.F). It branches from the scene "gap".
 *   bag-tricks                 three threads, a board of knots, garments sewn from the same knot (ch00.B.1-B.3)
 *   mental-disorders           a balance that tips both ways: the Inverted U (ch00.D.1-D.3)
 *   brains-technology          a sand sculpture that slumps beside a mosaic that grows (ch00.E.1-E.4)
 *   cognitive-impenetrability  a river whose currents show only when a stone falls (ch00.F.1-F.3)
 * Every number is computed by js/core/cmrb (shunting, art, dipole, learn); toys are labelled ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, ease, clamp01, floor, FLOOR_Y, board, word, cam, shots, chart, plot, dune, cloud, trail, hash, FLAT, TAU, FLOOR_TOP, plinth, phonedAt } from './c01-kit.js';
import { balance } from '../../../../core/cinema/props.js';
import { f3 } from './c01-values.js';
import { PROOFS as ALL } from './c01-rigor.js';
import { equilibrium } from '../../../../core/cmrb/shunting.js';
import { shuntingShare } from '../../../../core/cmrb/art.js';
import { invertedU, steady as dipoleSteady } from '../../../../core/cmrb/dipole.js';
import { forgetting } from '../../../../core/cmrb/learn.js';

const LIGHTS = equilibrium([1, 2, 4], { A: 1, B: 1 });
const CHOICE = shuntingShare(3, 1, 0.5);
const IU = { J: 0.5, G: 0.5, A: 1, B: 1 };
const IU_AT = [0.25, 0.5, 1].map((I) => invertedU(IU, I));
const IU_PTS = Array.from({ length: 41 }, (_, k) => [0.05 + (1.2 * k) / 40, invertedU(IU, 0.05 + (1.2 * k) / 40)]);
const FG = forgetting();
const DIP = dipoleSteady({ I: 0.5, J: 1, A: 1, B: 1 });

export const PLAY = Object.freeze({
  id: 'c01d1',
  title: 'A few laws, many modules, one method',
  scenes: [
    {
      id: 'bag-tricks', dur: 26, title: 'Three threads, a few knots, many garments',
      beats: [
        { at: 0.4, say: 'Some writers call the brain a bag of tricks found by evolution.' },
        { at: 4.6, say: 'Beneath the tricks: three laws, for fast, middle and slow memory.' },
        { at: 8.8, say: 'Laws tie into modules: shunting networks, gated dipoles, matching circuits.' },
        { at: 13.0, say: `One knot: lights 1, 2, 4 give ${LIGHTS.x.map(f3).join(', ')}; a choice ${f3(CHOICE.share)}.` },
        { at: 17.2, say: 'Modal architectures: narrower than a computer, broader than one algorithm.' },
        { at: 21.4, say: 'A model must link mechanism and function at several levels at once.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.4, 9.6], [0, 0.0, 0], 10.5), cam(13, [0.4, 1.8, 9.0], [0.2, -0.1, 0], 10.5), cam(26, [0.0, 1.5, 9.6], [0, 0.0, 0], 10.5)], [[0, [0, 0, 0], 10.4], [4.6, [-3.05, -0.3, 0.2], 3.2], [8.8, [0.2, -0.35, 0.1], 3.6], [13.0, [-1.2, 0.9, -0.3], 4.2], [17.2, [3.35, 0.2, 0], 3.6], [21.4, [-1.2, 1.55, -0.6], 4.5]]),
      shots: shots(6),
      model: { text: 'shunting A = B = 1 for the lights; a = 0.5 for the choice of 3 against 1', up: 0.86 },
    },
    {
      id: 'mental-disorders', dur: 26, title: 'A balance that tips both ways',
      beats: [
        { at: 0.4, say: 'Several disorders may be normal mechanisms thrown out of balance.' },
        { at: 4.6, say: 'Balance and imbalance emerge from the whole circuit, not one part.' },
        { at: 8.8, say: `The Inverted U: response ${f3(IU_AT[1])} at arousal 0.5, ${f3(IU_AT[0])} at 0.25, ${f3(IU_AT[2])} at 1.` },
        { at: 13.0, say: 'Too little arousal raises the threshold; too much flattens the response.' },
        { at: 17.2, say: 'Clinical data constrain mechanisms, but rarely suffice to find them.' },
        { at: 21.4, say: 'Adaptive processes together can choose irrationally in some uncertain worlds.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.8, 9.6], [0, 0.2, 0], 10.5), cam(13, [0.5, 0.9, 9.2], [0.4, 0.2, 0], 10.5), cam(26, [0.0, 0.8, 9.6], [0, 0.2, 0], 10.5)], [[0, [-2.4, -0.2, 0], 4.0], [8.8, [2.4, 0.6, -0.5], 4.6], [13.0, [2.4, 0.2, -0.3], 4.6], [21.4, [-2.4, -0.2, 0], 4.0]]),
      shots: shots(6),
      model: { text: 'our case: threshold Γ = 0.5 inside the signal, J = 0.5, A = B = 1', up: 0.86 },
    },
    {
      id: 'brains-technology', dur: 26, title: 'A sand sculpture and a stone mosaic',
      beats: [
        { at: 0.4, say: 'Back propagation: much data, slow learning, weights changed by distant errors.' },
        { at: 4.6, say: `Our two-task net: task A ${FG.backprop.afterA.A}% right, then ${FG.backprop.afterB.A}% after task B.` },
        { at: 8.8, say: `An ART-like learner keeps both at ${FG.art.afterB.A}%: new tiles beside the old.` },
        { at: 13.0, say: 'Deep learning inherits catastrophic forgetting; ART needs no labels and learns stably.' },
        { at: 17.2, say: 'ART has steered machines in many fields, from medicine to remote sensing.' },
        { at: 21.4, say: 'Laminar chips: spikes, tolerance of noise, layers packed in silicon.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 9.6], [0, 0.0, 0], 10.5), cam(13, [-0.4, 1.2, 9.2], [-0.3, 0.0, 0], 10.5), cam(26, [0.2, 1.0, 9.6], [0, 0.0, 0], 10.5)], [[0, [-2.6, 0.2, 0], 4.0], [4.6, [-2.6, 0.6, -0.3], 4.0], [8.8, [2.25, 0.3, -0.3], 4.0], [13.0, [0, 0.3, 0], 9.0], [21.4, [-2.0, 0.4, -0.3], 4.6]]),
      shots: shots(6),
      model: { text: `our toy: a 2-8-1 network, seed ${FG.params.seed}, ${FG.params.epochs} epochs; an ART-like categoriser`, up: 0.86 },
    },
    {
      id: 'cognitive-impenetrability', dur: 26, title: 'A river hiding its currents',
      beats: [
        { at: 0.4, say: 'Introspection shows the surface, never the currents: cognitive impenetrability.' },
        { at: 4.6, say: 'That blindness serves speed: we act without watching our machinery.' },
        { at: 8.8, say: 'Classical AI built minds from introspected concepts, and failed.' },
        { at: 13.0, say: `Drop a stone: switch the input off, and a hidden channel rebounds ${f3(DIP.rebound)}.` },
        { at: 17.2, say: 'The method: how does each brain adapt alone, without a teacher?' },
        { at: 21.4, say: 'The same mechanisms return in every chapter: watch for them.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 2.0, 9.4], [0, -0.4, 0], 10.5), cam(13, [0.4, 2.4, 8.8], [0.2, -0.5, 0], 10.5), cam(26, [0.0, 2.0, 9.4], [0, -0.4, 0], 10.5)], [[0, [0, -0.2, 0], 7.0], [13.0, [2.0, 0.2, -0.5], 5.6], [17.2, [-2.6, 1.9, -1.2], 4.2], [21.4, [0, 0.4, -0.5], 10]]),
      shots: shots(6),
      model: { text: 'our dipole: I = 0.5, J = 1, A = B = 1, linear signal', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Preface; on Wikipedia, backpropagation, catastrophic interference and the Yerkes-Dodson law (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Catastrophic_interference',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb (shunting, art, dipole, learn); the two-task forgetting run is our toy, labelled on screen.',
});

export const ANCHORS = G('Workshop and river', A('knot', 'one tie that holds in any garment'), A('balance', 'tips when any weight changes'), A('mosaic', 'grows tile by tile without disturbing the old'), A('river', 'hides its currents under a calm surface'));

export const CAST = Object.freeze([
  part('one module reused in many architectures', 'knot', 'thread', 'bag-tricks', 'the shunting on-centre off-surround network keeping ratios for lights and for choices', 'one standard knot tied into a glove, a hood and a shoe',
    'c01d1.bag-tricks', 'Garments are cut by a tailor; architectures cut and sew themselves as they develop and learn.'),
  part('balance and imbalance', 'balance', 'brass', 'mental-disorders', 'the dipole\'s response, largest at moderate arousal and smaller on both sides', 'a brass balance that tips one way or the other as a weight slides',
    'c01d1.mobile', 'A balance needs a hand to re-level it; the brain re-levels itself, and no hand exists.'),
  part('stable incremental learning', 'mosaic', 'stone', 'brains-technology', 'categories added beside old ones without overwriting them', 'a mosaic gaining one tile per pour while a sand sculpture slumps',
    'c01d1.mosaic', 'ART tiles can be re-cut in place (refined), and forgetting in back propagation depends on how tasks overlap.'),
  part('hidden mechanisms revealed by a perturbation', 'river', 'water', 'cognitive-impenetrability', 'an opponent channel invisible at steady state that rebounds when the input stops', 'a calm river whose currents show only when a stone falls',
    'c01d1.river', 'The river learns nothing; the brain\'s channels change their own wiring as the current changes.'),
]);
export const PROOFS = ALL;

// ---- bag-tricks ---------------------------------------------------------------------------------------------------------------
const SPOOLS = [['STM · fast', '#f0d38a'], ['MTM · slower', '#c9a26a'], ['LTM · slowest', '#9d7a52']];
const KNOTS = ['shunting', 'dipole', 'matching', 'instar', 'spectrum'];
const GARMENTS = ['vision', 'hearing', 'emotion'];
const knotRing = (c, r = 0.16) => Array.from({ length: 17 }, (_, j) => [c[0] + r * Math.cos((TAU * j) / 16), c[1] + r * Math.sin((TAU * j) / 16), c[2] + 0.05 * Math.sin((2 * TAU * j) / 16)]);
const bag = set('bt', (l) => {
  const out = [floor('bt-floor'), { id: 'bt-tb', kind: 'slab', material: 'stone', channel: 1, tint: '#4a3f35', pos: [0, -0.9, -0.2], size: [9.6, 0.14, 2.2], g: 120, k: 0.45 },
    // the workbench's four legs, and an upright board the knots are tied on
    ...[[-4.6, -1.15], [4.6, -1.15], [-4.6, 0.75], [4.6, 0.75]].map(([x, z], k) => ({ id: `bt-lg${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x, FLOOR_TOP, z], b: [x, -0.97, z], thick: 0.09, g: 16 })),
    { id: 'bt-kb', kind: 'slab', material: 'wood', channel: 1, tint: '#5a4a3a', pos: [0.2, -0.45, 0.0], size: [2.8, 0.75, 0.06], g: 50, from: 2 }];
  SPOOLS.forEach(([name, tint], i) => {
    const x = -4.0 + i * 0.95;
    out.push({ id: `bt-sp${i}`, kind: 'disc', material: 'wax', channel: 2, tint, pos: [x, -0.5, 0.2], radius: 0.3, thick: 0.45, g: 60 });
    out.push(word(`bt-sn${i}`, name, [x, 0.0, 0.3], { h: 0.11, ink: 'gold' }));
  });
  KNOTS.forEach((k, i) => {
    const c = [-1.0 + i * 0.6, -0.3, 0.1];
    out.push({ id: `bt-k${i}`, kind: 'band', material: 'wax', channel: 2, path: knotRing(c), width: 0.07, closed: true, g: 30, from: 2 });
    out.push(word(`bt-kn${i}`, k, [c[0], -0.6, 0.35], { h: 0.1, ink: 'chalk', from: 2 }));
  });
  GARMENTS.forEach((gname, i) => {
    const x = 2.3 + i * 1.05;
    out.push({ id: `bt-gs${i}`, kind: 'bar', material: 'wood', channel: 1, a: [x, -0.85, 0], b: [x, 0.9, 0], thick: 0.04, g: 14, from: 3 });
    out.push({ id: `bt-gb${i}`, kind: 'slab', material: 'chalk', channel: 1, tint: '#7f8ff0', pos: [x, 0.45, 0], size: [0.8, 0.9, 0.1], g: 40, from: 3 });
    out.push({ id: `bt-gk${i}`, kind: 'band', material: 'wax', channel: 2, path: knotRing([x, 0.45, 0.1], 0.14), width: 0.06, closed: true, g: 20, from: 3 });
    out.push(word(`bt-gn${i}`, gname, [x, 1.1, 0.1], { h: 0.12, ink: 'gold', from: 3 }));
  });
  const run = clamp01((l - 13.0) / 3);
  out.push({ id: 'bt-th', kind: 'tubes', material: 'thread', channel: 2, tint: '#f0d38a', paths: [[[-4.0, -0.5, 0.45], [-1.0, -0.3, 0.2], [-1.0 + 3.3 * run, 0.45, 0.15]]], thick: 0.02, g: 40, from: 3 });
  out.push({ id: 'bt-dr', kind: 'slab', material: 'iron', channel: 1, pos: [4.3, -0.65 - 0.0, 0.85 - 0.6 * ease((l - 0.0 - 3.0) / 2)], size: [0.9, 0.3, 0.7], g: 40 });
  out.push(...board('bt-b1', [-1.2, 1.55, -0.6], [`lights 1 2 4 → ${LIGHTS.x.map(f3).join(' ')}`, `choice 3 vs 1 → share ${f3(CHOICE.share)}`], { h: 0.14, from: 3, to: 4 }));
  out.push(...board('bt-b2', [-1.2, 1.55, -0.6], ['laws → modules → modal architectures', 'one model: behaviour, anatomy, cells, chemistry'], { h: 0.14, from: 4 }));
  return out;
}, (l, end) => [
  lab('drw', 'the bag of tricks: a drawer of gadgets, shut', [4.3, 0.1, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.6) }),
  lab('brk', 'no tailor: architectures cut and sew themselves', [0, 2.45, -0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- mental-disorders ---------------------------------------------------------------------------------------------------------
const mobile = set('md', (l) => {
  const I = 0.15 + 0.85 * clamp01((l - 8.8) / 10); const v = invertedU(IU, I); const peak = IU_AT[1];
  const tilt = (I < 0.5 ? -1 : 1) * 2.2 * (peak - v);
  // a beam balance (props): positive tilt here lowers the right pan, so the prop takes its negative
  const bal = balance('md-bal', { pivot: [-2.4, 0.75, 0], arm: 1.3, tilt: -Math.max(-0.5, Math.min(0.5, tilt)), floorY: FLOOR_TOP });
  const pan = I >= 0.5 ? bal.at.right : bal.at.left;
  const out = [floor('md-floor'), ...bal.pieces, { id: 'md-wt', kind: 'slab', material: 'iron', channel: 2, pos: [pan[0], pan[1] + 0.18, pan[2]], size: [0.28, 0.22, 0.28], g: 60 }];
  out.push(word('md-ul', 'under-aroused', [-3.7, -1.35, 0.5], { h: 0.13, ink: 'chalk' }), word('md-ol', 'over-aroused', [-1.1, -1.35, 0.5], { h: 0.13, ink: 'chalk' }));
  const ch = chart('md-ch', [2.4, 0.6, -0.5], 4.0, 2.4, { T: 1.25, vmax: 0.36, from: 2 });
  out.push(...ch.pieces, plot('md-iu', ch.map, IU_PTS, { mat: 'gold', from: 2 }));
  out.push({ id: 'md-dot', kind: 'spheres', material: 'brass', channel: 3, radius: 0.08, points: [ch.map(I, v)], g: 14, from: 2 });
  out.push(word('md-ax', 'tonic arousal I →', [2.4, -0.75, -0.35], { h: 0.13, ink: 'chalk', from: 2 }));
  out.push(word('md-v', `I ${f3(I)} · response ${f3(v)}`, [2.4, 1.95, -0.38], { h: 0.14, ink: 'gold', from: 2 }));
  out.push(...board('md-b1', [2.4, -1.45, 0.3], ['under: threshold raised (J > Γ − I)', 'over: the slope flattens'], { h: 0.13, from: 3 }));
  return out;
}, (l, end) => [
  lab('emg', 'perception, emotion, arousal, attention: one hanging system', [-2.4, 1.85, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 9.0) }),
  lab('brk', 'no hand re-levels the brain: it re-levels itself', [-2.4, 1.85, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- brains-technology --------------------------------------------------------------------------------------------------------
const POURS = [4.8, 9.0, 13.2, 17.4];
const tech = set('br', (l) => {
  const pours = POURS.filter((t) => l > t + 0.6).length; const slump = pours >= 2 ? 1 : 0;
  const out = [floor('br-floor')];
  out.push(dune('br-sc', -2.6, 1.2 * (1 - 0.7 * slump), 0.35 + 0.5 * slump, { depth: 0.8, g: 600 }));
  if (l > 4.8 && l < 20) out.push({ id: 'br-pr', ...trail('sand', [[-2.6, 1.8, 0], [-2.6, -1.0, 0]], { g: 80, jitter: 0.08 }) });
  const tiles = 6 + 3 * pours;
  for (let k = 0; k < tiles; k += 1) out.push({ id: `br-t${k}`, kind: 'slab', material: 'stone', channel: 1, tint: ['#8d8679', '#b0a48c', '#6f675c'][k % 3], pos: [1.2 + (k % 6) * 0.42, FLOOR_Y + 0.2 + Math.floor(k / 6) * 0.42, 0], size: [0.38, 0.38, 0.12], g: 16 });
  out.push(...board('br-b1', [-2.6, 1.85, -0.6], [`back propagation: task A ${FG.backprop.afterA.A}% → ${FG.backprop.afterB.A}%`, `after task B: task B ${FG.backprop.afterB.B}%`], { h: 0.13, from: 1, to: 3 }));
  out.push(...board('br-b2', [2.25, 1.85, -0.6], [`ART-like: A ${FG.art.afterB.A}% · B ${FG.art.afterB.B}%`, `categories ${FG.art.categoriesAfterA} → ${FG.art.categoriesAfterB}`], { h: 0.13, from: 2 }));
  out.push(...board('br-b3', [-2.6, 1.85, -0.6], ['laminar chips: spikes, noise,', 'layers stacked in glass'], { h: 0.13, from: 5 }));
  // three glass layers stacked on a stone plinth: the laminar chip
  out.push(...plinth('br-pl', -0.3, -0.4, -1.3, { from: 5 }));
  out.push(...[0, 1, 2].map((j) => ({ id: `br-gl${j}`, kind: 'slab', material: 'glass', channel: 2, pos: [-0.3, -1.3 + 0.03 + j * 0.065, -0.4], size: [0.9, 0.06, 0.6], g: 20, from: 5 })));
  return out;
}, (l, end) => [
  lab('pour', 'each pour: a new task', [-2.6, -1.4, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('brk', 'ART tiles can be re-cut in place; forgetting depends on overlap', [0, 2.6, -0.2], { tone: 'dim', size: 'xs', alpha: end(22.4) }),
]);

// ---- cognitive-impenetrability ------------------------------------------------------------------------------------------------
const LEAVES = Array.from({ length: 9 }, (_, j) => [-3 + 6 * hash(j, 81), 0.3 + 0.6 * hash(j, 83)]);
const river = set('ci', (l) => {
  const drop = 13.0; const sw = l > drop ? clamp01((l - drop) / 4) : 0;
  const out = [floor('ci-floor'),
    { id: 'ci-w', kind: 'water', material: 'water', channel: 2, pos: [0, FLOOR_Y + 0.15, 0.2], radius: 2.6, ripples: 2 + Math.round(3 * sw), g: 360, k: 0.9 },
    { id: 'ci-br', kind: 'slab', material: 'stone', channel: 1, tint: '#7a7166', pos: [0, 0.9, -1.4], size: [6.0, 0.25, 0.6], g: 90 },
    ...plinth('ci-pl', -2.8, -1.4, 0.775), ...plinth('ci-pr', 2.8, -1.4, 0.775),
    { id: 'ci-mb', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [3.2, (FLOOR_TOP + 0.2) / 2, -0.95], size: [1.2, 0.2 - FLOOR_TOP, 0.4], g: 60, from: 3 },
    { id: 'ci-lv', kind: 'spheres', material: 'stone', tint: '#86b86f', channel: 3, radius: 0.08, points: LEAVES.map(([x, z], j) => { const a = sw * (1.4 + 0.4 * j) * Math.sin(l * 0.8 + j); return [x * (1 - 0.15 * sw) + 0.4 * sw * Math.cos(a), FLOOR_Y + 0.2, z - 0.5 + 0.4 * sw * Math.sin(a)]; }), g: 110 },
  ];
  if (l > drop - 0.6) out.push({ id: 'ci-st', kind: 'spheres', material: 'stone', channel: 1, radius: 0.18, points: [[0.4, Math.max(FLOOR_Y + 0.15, 0.8 - 6 * (l - drop + 0.6)), 0.3]], g: 20, float: 'a stone in mid-fall, then resting in the river' });
  if (sw > 0) out.push({ id: 'ci-dye', ...cloud('ink', [0.4, FLOOR_Y + 0.22, 0.3], [0.4 + 2.2 * sw, 0.05, 0.3 + 1.2 * sw], { g: 200, k: 0.9 }) });
  // the engineer's wire model: two channels, ON lit while the input runs, OFF rebounding after the stone
  const off = l > drop + 1; const T1 = off ? 0.5 * DIP.y1 : DIP.T1; const T2 = DIP.T2;
  [T1, T2].forEach((T, k) => out.push({ id: `ci-m${k}`, kind: 'bar', material: 'brass', channel: 3, a: [2.9 + k * 0.6, 0.2, -0.95], b: [2.9 + k * 0.6, 0.2 + 1.6 * T, -0.95], thick: 0.08, g: 20, from: 3 }));
  out.push(word('ci-ml', off ? `ON ${f3(T1)} · OFF ${f3(T2)}: rebound ${f3(DIP.rebound)}` : `ON ${f3(DIP.T1)} · OFF ${f3(DIP.T2)}: net ${f3(DIP.on)}`, [3.2, 1.45, -0.85], { h: 0.13, ink: 'gold', from: 3 }));
  out.push(...board('ci-b1', [-2.6, 1.9, -1.2], ['the method: thought experiments', 'learning without a teacher, from yes/no'], { h: 0.13, from: 4 }));
  return out;
}, (l, end) => [
  lab('srf', 'the surface: what introspection shows', [-1.8, -1.1, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.4, 9.0) }),
  lab('brk', 'the river learns nothing; a brain rewires as its current changes', [0, 2.6, -1.0], { tone: 'dim', size: 'xs', alpha: end(22.2) }),
]);

void FLAT;
export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'bag-tricks': bag, 'mental-disorders': mobile, 'brains-technology': tech, 'cognitive-impenetrability': river }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
