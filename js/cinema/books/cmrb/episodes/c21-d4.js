/**
 * Film c21, deep dive 4: "Remapping, theta and three kinds of model" (plan: coverage/s6.json c21d4, clusters ch16.P, ch16.Q,
 * ch16.R, ch16.S). It branches from the scene "surveyor".
 *   remapping-realignment  stakes blurred by wind once the plan stops: hippocampal inactivation, the book's 1.41 → 0.05 beside our
 *                          toy's 1.37 → −0.12 (ch16.P.1-P.3)
 *   medial-septum          oil that keeps the shutters quick: septum, acetylcholine and theta; the printed slips (ch16.Q.1-Q.3)
 *   kinds-grid             three looms: self-organizing maps, interference, continuous attractors (ch16.R.1-R.3)
 *   intrinsic-theta        a printing press: read-out then read-in, and phase precession t* (ch16.S.1-S.3)
 * Every number is computed by js/core/cmrb (grid.inactivation, gridMap, gridScore, cellWindow, precessionTime), or stated as the
 * book's and labelled so.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, txt, FLOOR_Y, boardUp as board, rod, FT, phonedPlay, strike, cam, clamp01, cloud, ground, onFloor, stake, honeycomb } from './c21-kit.js';
import * as V from './c21-values.js';
import { PROOFS as ALL } from './c21-rigor.js';
import { shots } from './c21-play.js';

const { f1, f2, f3, list } = V;

/** What a phone shows per caption (c17-kit phonePlan): a named frame [look, span] per caption, arriving 0.8 s after it starts. */
const PHONE = {
  'remapping-realignment': { O: [[-1.1, -0.9, -2.8], 5.9], S: [[1.18, -0.9, -2.8], 5.85], plan: ['o', 'o', 'o', 'o', 's', 's'] },
  'medial-septum': { O: [[-1.5, -0.2, -1.4], 4.3], S: [[2.85, -0.3, -1.0], 4.0], plan: ['o', 'o', 's', 'o', 'o', 's'] },
  'kinds-grid': { O: [[-1.35, -0.2, -1.2], 6.0], S: [[1.45, -0.2, -1.2], 6.1], plan: ['o', 'o', 'o', 's', 's'] },
  'intrinsic-theta': { O: [[-2.6, -0.2, -0.6], 4.4], S: [[2.3, -0.2, -1.0], 4.4], plan: ['o', 'o', 'o', 's', 's', 's'] },
};
export const PLAY = phonedPlay(PHONE, {
  id: 'c21d4',
  title: 'Remapping, theta and three kinds of model',
  scenes: [
    {
      id: 'remapping-realignment', dur: 26, title: 'Stakes in the wind',
      beats: [
        { at: 0.4, say: 'Fyhn 2007: place cells remap between rooms; grids shift but keep phases.' },
        { at: 4.6, say: 'Bonnevie 2013: silence the hippocampus and grids lose their periodicity.' },
        { at: 8.8, say: 'The model: noisy path integration plus uniform inhibition from released neighbours.' },
        { at: 13.0, say: `The book's run: gridness ${f2(V.INACTIVATION_BOOK.before.gridness)} → ${f2(V.INACTIVATION_BOOK.after.gridness)}; peak 14.56 → 11.33 Hz.` },
        { at: 17.2, say: `Our toy: ${f2(V.INACT.before.score)} → ${f2(V.INACT.after.score)}, in arbitrary units.` },
        { at: 21.4, say: 'Data: 1.12 → 0.09 and 0.6 → 0.047; recovery after six hours.' },
      ],
      camera: [cam(0, [0.0, 4.2, 7.8], [0, -1.0, -0.6], 10.5), cam(13, [0.3, 4.0, 7.6], [0.2, -1.0, -0.6], 10.5), cam(26, [0.0, 4.2, 8.0], [0, -1.0, -0.6], 10.5)],
      shots: shots(6),
      model: { text: 'our toy: phase noise 0.5 period, tonic inhibition 0.4, 12 visits a bin', up: 0.86 },
    },
    {
      id: 'medial-septum', dur: 26, title: 'When the oiler stops',
      beats: [
        { at: 0.4, say: 'Septum inactivation lowers theta, gridness and rate (Brandon, Koenig 2011).', concept: 'theta and acetylcholine' },
        { at: 4.6, say: 'Theta: 6-10 Hz in active behaviour; the book also prints 6-12.' },
        { at: 8.8, say: 'Pilly and Grossberg 2013: losing acetylcholine raises leak and AHP conductances.' },
        { at: 13.0, say: `More leak, less window: ${f1(V.LEAKY[0].window)} → ${f1(V.LEAKY[1].window)} cm, peak ${f3(V.LEAKY[0].peak)} → ${f3(V.LEAKY[1].peak)}.` },
        { at: 17.2, say: 'Place cells keep their fields; bats have grids without theta.' },
        { at: 21.4, say: 'A printed slip: delta given as 104 Hz, meaning 1-4 Hz.' },
      ],
      camera: [cam(1.6, [0.0, 1.8, 9.2], [0, -0.3, -0.4], 10.5), cam(13, [0.3, 2.0, 8.8], [0.2, -0.3, -0.4], 10.5), cam(26, [0.0, 2.0, 9.4], [0, -0.3, -0.4], 10.5)],
      shots: shots(6),
      model: { text: 'our leak toy: the window of one cell at μ = 1 with A = 1 and 1.5; the book\'s run gave g 1.13 → −0.46', up: 0.86 },
    },
    {
      id: 'kinds-grid', dur: 24, title: 'Three looms, one cloth',
      beats: [
        { at: 0.4, say: 'Three kinds of grid model: maps, interference, continuous attractors.' },
        { at: 4.6, say: 'Only self-organizing maps learn grids and places by local laws on real paths.' },
        { at: 8.8, say: `Interference needs 60°: our 0/45/90° coincidence map scores ${f2(V.SCORE_45)}.` },
        { at: 13.0, say: 'Attractors need finely tuned, lopsided 2D inhibition that nobody has observed.' },
        { at: 17.2, say: 'Kropff and Treves learn grids from place cells, by algorithmic normalization.' },
      ],
      camera: [cam(1.6, [0.0, 1.8, 9.2], [0, -0.4, -0.4], 10.5), cam(12, [0.3, 2.0, 8.8], [0.2, -0.4, -0.4], 10.5), cam(24, [0.0, 2.0, 9.4], [0, -0.4, -0.4], 10.5)],
      shots: shots(5),
      model: { text: 'our coincidence maps; the comparisons are the book\'s', right: 0.1, up: 0.4 },
    },
    {
      id: 'intrinsic-theta', dur: 26, title: 'A press that inks, then prints',
      beats: [
        { at: 0.4, say: 'Theta separates reading out from reading in.' },
        { at: 4.6, say: 'Read out Sₖ·zₖᵢ; contrast-enhance; read in the result; repeat.' },
        { at: 8.8, say: 'A uniform pattern is suppressed: a grey plate prints nothing.' },
        { at: 13.0, say: 'Phase precession: a shunting cell, dx/dt = −Ax + (B − x)I, crosses Γ.' },
        { at: 17.2, say: 'Its moment: t* = −ln(1 − Γ(A + I)/(B·I))/(A + I).' },
        { at: 21.4, say: `I = ${V.PREC_I.join(', ')} gives t* = ${list(V.PREC, f3)} s.` },
      ],
      camera: [cam(1.6, [0.0, 1.6, 9.2], [0, -0.3, -0.4], 10.5), cam(13, [0.3, 1.8, 8.8], [0.2, -0.3, -0.4], 10.5), cam(26, [0.0, 1.8, 9.4], [0, -0.3, -0.4], 10.5)],
      shots: shots(6),
      model: { text: 'our cell: A = B = 1, Γ = 0.3, timing its phase', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 16; on Wikipedia, grid cell and theta wave (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Theta_wave',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Gridness 1.41 → 0.05 and the data values are the book\'s, stated; 1.37 → −0.12 is our toy, computed by js/core/cmrb/grid.js and labelled ours.',
});

export const ANCHORS = G('Wind, oil, looms and presses', A('oil', 'what keeps shutters and drums moving at their rate'), A('loom', 'a frame that weaves cloth by its own fixed rule'), A('printing press', 'inks the type, then presses the sheet'), A('metronome', 'a beat that keeps time for the stroke'));

export const CAST = Object.freeze([
  part('hippocampal inactivation', 'surveyor\'s stake', 'wood', 'remapping-realignment', 'grid fields losing their regularity when top-down feedback stops: noisy path integration plus tonic inhibition', 'stakes jostled by wind and pressed down once the evening plan stops coming',
    'c21d4.remapping-realignment', 'Noise and uniform inhibition stand in for the missing feedback; they are not the whole circuit.'),
  part('acetylcholine', 'oil', 'honey', 'medial-septum', 'acetylcholine keeping response rates high; its loss read as a larger leak', 'oil from the septum that keeps the shutters quick',
    'c21d4.medial-septum', 'Oil is a crude stand-in for acetylcholine acting on many channels.'),
  part('three kinds of grid model', 'loom', 'thread', 'kinds-grid', 'models that weave hexagons by competition, by exact interference, or by tuned attractor weights', 'three looms weaving the same honeycomb cloth',
    'c21d4.kinds-grid', 'Models are not built by weavers; what each loom needs is that model\'s assumption.'),
  part('intrinsic theta and phase precession', 'printing press', 'iron', 'intrinsic-theta', 'read-out then read-in each theta cycle; stronger input reaching threshold earlier', 'a press that inks, clears faint smears, then prints; a harder stroke prints first',
    'c21d4.intrinsic-theta', 'No outside clock drives this press; the rhythm emerges when inhibition is slow.'),
]);
export const PROOFS = ALL;

// ---- remapping-realignment ------------------------------------------------------------------------------------------------
const MA = { c: [-2.7, -0.6], w: 0.046 }; const MB = { c: [2.7, -0.6], w: 0.046 };
/** Bins of a 30 x 30 rate map, every other one, split into high and middle thirds of its own peak (box positions, cm). */
function bins(map) {
  const hi = []; const mid = [];
  for (let j = 0; j < map.n; j += 2) for (let i = 0; i < map.n; i += 2) {
    const v = map.data[j * map.n + i] / map.peak; const p = [((i + 0.5) * map.L) / map.n, ((j + 0.5) * map.L) / map.n];
    if (v > 0.66) hi.push(p); else if (v > 0.33) mid.push(p);
  }
  return { hi, mid };
}
const BEFORE = bins(V.INACT.before.map); const AFTER = bins(V.INACT.after.map);
const spots = (p, b, box, from) => [
  { id: `${p}-hi`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.1, points: b.hi.map((q) => onFloor(q, { ...box, lift: 0.06 })), g: 120, from },
  { id: `${p}-md`, kind: 'spheres', material: 'brass', channel: 3, radius: 0.06, points: b.mid.map((q) => onFloor(q, { ...box, lift: 0.04 })), g: 80, from },
];
const STK = V.HEX1.slice(0, 14);
const remap = set('rm', (l) => {
  const out = [ground('rm-floor', { tint: '#3d4a2c' })];
  out.push(...spots('rm-b', BEFORE, MA, 1));
  out.push(...spots('rm-a', AFTER, MB, 3));
  const wind = clamp01((l - 8.8) / 3);
  STK.forEach((p, i) => { const q = onFloor(p, MB); const jx = 0.18 * wind * Math.sin(i * 2.3 + l * 3); out.push(...stake(`rm-s${i}`, q[0] + jx, q[2], { h: 0.55 - 0.25 * wind, pulled: 0.3 * wind * ((i % 3) / 2) })); });
  out.push({ id: 'rm-wind', ...cloud('ash', [MB.c[0], FLOOR_Y + 1.0, MB.c[1]], [2.4, 0.6, 2.2], { g: 160, from: 2 }) });
  // each score in two lines, held clear of the slate between the floors
  out.push({ id: 'rm-ta', ...txt(`intact: ${f2(V.INACT.before.score)}`, [MA.c[0] - 0.45, FLOOR_Y + 0.62, MA.c[1] - 2.65], { h: 0.19, ink: 'gold', from: 1 }) });
  out.push({ id: 'rm-ta2', ...txt('(ours)', [MA.c[0] - 0.45, FLOOR_Y + 0.36, MA.c[1] - 2.65], { h: 0.19, ink: 'gold', from: 1 }) });
  out.push({ id: 'rm-tb', ...txt(`inactivated: ${f2(V.INACT.after.score)}`, [MB.c[0] + 0.25, FLOOR_Y + 0.62, MB.c[1] - 2.65], { h: 0.19, ink: 'gold', from: 4 }) });
  out.push({ id: 'rm-tb2', ...txt('(ours)', [MB.c[0] + 0.25, FLOOR_Y + 0.36, MB.c[1] - 2.65], { h: 0.19, ink: 'gold', from: 4 }) });
  // a narrow slate between the two floors, so a phone can frame it with either one
  out.push(...board('rm-sl', [0, -0.1, -3.7], [
    `book: gridness ${f2(V.INACTIVATION_BOOK.before.gridness)} → ${f2(V.INACTIVATION_BOOK.after.gridness)},`, 'peak 14.56 → 11.33 Hz',
    `our toy: ${f2(V.INACT.before.score)} → ${f2(V.INACT.after.score)}`, '(arbitrary units)',
    'data: 1.12 → 0.09', 'and 0.6 → 0.047',
    'head direction', 'tuning appears;', 'back in 6 h',
  ], { h: 0.17, froms: [3, 3, 4, 4, 5, 5, 5, 5, 5], from: 3, inks: ['gold', 'gold', 'chalk', 'chalk', 'gold', 'gold', 'gold', 'gold', 'gold'] }));
  return out;
}, (l, end) => [
  lab('realign', 'remapping: places reshuffle; grids shift as a whole', [0, 0.3, 1.6], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.6) }),
  lab('brk', 'noise and uniform inhibition approximate the missing feedback, not the whole circuit', [0, -1.3, 2.3], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- medial-septum ---------------------------------------------------------------------------------------------------------
const septum = set('ms', (l) => {
  const oiled = l < 4.6 ? 1 : l < 13.0 ? 1 - clamp01((l - 4.6) / 4) : 0;
  const out = [ground('ms-floor', { tint: '#2f2c28' })];
  // a stone bench carries the shutters and the drum; the oil can stands on an iron rod from it
  out.push({ id: 'ms-bench', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [-1.0, (FT - 1.0) / 2, -0.6], size: [6.0, -1.0 - FT, 0.9], g: 120, k: 0.4 });
  out.push(...rod('ms-can-rod', [-3.6, 0.3, -0.6], { floorY: -1.0 }));
  out.push({ id: 'ms-can', kind: 'slab', material: 'brass', channel: 1, pos: [-3.6, 0.6, -0.6], size: [0.5, 0.6, 0.5], g: 60 });
  out.push({ id: 'ms-oil', kind: 'water', material: 'honey', channel: 2, pos: [-3.6, 0.92, -0.6], radius: 0.2, ripples: 1, g: 40, k: 1 });
  out.push({ id: 'ms-spout', kind: 'bar', material: 'brass', channel: 1, a: [-3.3, 0.7, -0.6], b: [-2.4, 0.3, -0.6], thick: 0.05, g: 20 });
  if (oiled > 0.05) out.push({ id: 'ms-drip', ...cloud('ember', [-2.35, 0.0, -0.6], [0.05, 0.25 * oiled, 0.05], { g: 50 }) });
  // three shutters (wheels) and a drum: their speed falls as the oil stops
  [0, 1, 2].forEach((i) => out.push({ id: `ms-sh${i}`, kind: 'gear', material: 'iron', channel: 2, pos: [-1.6 + i * 1.0, -0.6, -0.6], radius: 0.38, teeth: 10, angle: l * (0.6 + 2.4 * oiled) * (i + 1) * 0.5, thick: 0.12, g: 90 }));
  out.push({ id: 'ms-drum', kind: 'disc', material: 'brass', channel: 1, pos: [1.6, -0.53, -0.6], radius: 0.45, thick: 0.3, g: 80, from: 1 });
  out.push({ id: 'ms-beat', ...txt(oiled > 0.5 ? 'theta 6-10 Hz' : 'theta slows', [1.6, 0.15, -0.3], { h: 0.16, ink: 'gold', from: 1 }) });
  // the printed rates and the misprint, on a slate of their own
  const pb = board('ms-pb', [3.5, 0.3, -1.2], ['6-12 Hz (once)', '6-10 Hz (later, active)', 'delta "104 Hz"', '= 1-4 Hz'], { h: 0.15, froms: [1, 1, 5, 5], from: 1, inks: ['chalk', 'gold', 'chalk', 'gold'] });
  const pbl = pb.find((q) => q.text === 'delta "104 Hz"');
  out.push(...pb, { ...strike('ms-pb-slate-st', pbl.pos, 'delta "104 Hz"', 0.15, { from: 5 }), id: 'ms-pb-slate-st' });
  out.push(...board('ms-sl', [-1.45, 1.3, -2.2], [
    `leak A = ${V.LEAKS[0]}: peak ${f3(V.LEAKY[0].peak)}, window ${f1(V.LEAKY[0].window)} cm`,
    `leak A = ${V.LEAKS[1]}: peak ${f3(V.LEAKY[1].peak)}, window ${f1(V.LEAKY[1].window)} cm`,
    'book run: gridness 1.13 → −0.46',
    'HCN1 knockout: scales remain; bats: no theta',
  ], { h: 0.15, froms: [3, 3, 3, 4], from: 3 }));
  return out;
}, (l, end) => [
  lab('stop', 'the oiler stops: shutters stick and the drum slows, one cause for both', [-1.0, 0.6, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 8.8) }),
  lab('brk', 'oil is a crude stand-in for acetylcholine acting on many channels', [2.85, -1.3, 1.5], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- kinds-grid ------------------------------------------------------------------------------------------------------------
const LOOMS = [{ x: -3.0, name: 'SOM: any angles, learned' }, { x: 0, name: 'interference: exactly 3 at 60°' }, { x: 3.0, name: 'attractor: tuned 2D weights' }];
const looms = set('kg', (l) => {
  const out = [ground('kg-floor', { tint: '#3a3430' })];
  LOOMS.forEach((lm, i) => {
    out.push({ id: `kg-f${i}`, kind: 'tubes', material: 'wood', channel: 1, paths: [[[lm.x - 1.1, FLOOR_Y, -0.6], [lm.x - 1.1, 0.9, -0.6]], [[lm.x + 1.1, FLOOR_Y, -0.6], [lm.x + 1.1, 0.9, -0.6]], [[lm.x - 1.1, 0.9, -0.6], [lm.x + 1.1, 0.9, -0.6]]], thick: 0.06, g: 80, straight: true });
    const warp = Array.from({ length: 9 }, (_, k) => [[lm.x - 0.9 + k * 0.225, -1.6, -0.6], [lm.x - 0.9 + k * 0.225, 0.8, -0.6]]);
    out.push({ id: `kg-w${i}`, kind: 'tubes', material: 'thread', channel: 2, paths: warp, thick: 0.012, g: 90, straight: true, from: 1 });
    const cloth = i === 1 && l >= 8.8 ? V.PEAK_45 : V.PEAK_HEX;
    out.push({ id: `kg-c${i}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.045, points: cloth.map(([x, y]) => [lm.x - 0.9 + x * 0.018, -1.5 + y * 0.022, -0.5]), g: 60, from: 1 });
    out.push({ id: `kg-n${i}`, ...txt(lm.name, [lm.x, 1.25, -0.4], { h: 0.16, ink: 'gold', from: 1 }) });
  });
  out.push({ id: 'kg-jam', ...txt(`45°: gridness ${f2(V.SCORE_45)},`, [0, -1.15, 0.5], { h: 0.16, ink: 'chalk', from: 2 }) });
  out.push({ id: 'kg-jam2', ...txt('the cloth tangles', [0, -1.4, 0.5], { h: 0.16, ink: 'chalk', from: 2 }) });
  out.push(...board('kg-sl', [0, 2.4, -2.2], [
    'SOM: isotropic inhibition;', 'asymmetry only in 1D rings',
    'interference: no stage', 'suppresses weaker meetings',
    'Kropff-Treves: anywhere,', 'algorithmic normalization',
  ], { h: 0.17, froms: [1, 1, 2, 2, 4, 4], from: 1 }));
  return out;
}, (l, end) => [
  lab('brk', 'models are not built by weavers: what each loom needs is its model\'s assumption', [0, -1.3, 2.3], { tone: 'dim', size: 'xs', alpha: end(18.0) }),
]);

// ---- intrinsic-theta --------------------------------------------------------------------------------------------------------
const PX = -2.6;
const press = set('it', (l) => {
  const cyc = (l % 2.4) / 2.4; const down = cyc > 0.6 ? Math.sin(((cyc - 0.6) / 0.4) * Math.PI) : 0;
  const out = [ground('it-floor', { tint: '#2f2c28' })];
  // the press: a bed on the floor, two iron columns and a crossbeam that carries the screw
  out.push({ id: 'it-bed', kind: 'slab', material: 'iron', channel: 1, pos: [PX, (FT - 1.15) / 2, -0.6], size: [2.2, -1.15 - FT, 1.2], g: 120 });
  [-1, 1].forEach((k, i) => out.push({ id: `it-col${i}`, kind: 'bar', material: 'iron', channel: 1, a: [PX + k * 1.06, -1.15, -0.6], b: [PX + k * 1.06, 1.44, -0.6], thick: 0.04, g: 30 }));
  out.push({ id: 'it-beam', kind: 'slab', material: 'iron', channel: 1, pos: [PX, 1.5, -0.6], size: [2.3, 0.12, 0.2], g: 40 });
  out.push({ id: 'it-plat', kind: 'slab', material: 'iron', channel: 1, pos: [PX, 0.2 - 0.9 * down, -0.6], size: [2.0, 0.2, 1.0], g: 100 });
  out.push({ id: 'it-screw', kind: 'bar', material: 'iron', channel: 1, a: [PX, 0.3 - 0.9 * down, -0.6], b: [PX, 1.4, -0.6], thick: 0.08, g: 30 });
  const grey = l >= 8.8 && l < 13.0;
  out.push({ id: 'it-ink', kind: 'water', material: 'ink', channel: 2, pos: [PX, -1.12, -0.6], radius: 0.7, ripples: 1, g: 60, k: grey ? 0.4 : 1, from: 1 });
  out.push({ id: 'it-sheet', ...txt(grey ? '(nothing printed)' : 'read out · enhance · read in', [PX, -1.6, 0.6], { h: 0.15, ink: grey ? 'chalk' : 'gold', from: 1 }) });
  // phase precession: four presses of input I; the stronger reaches threshold first
  V.PREC_I.forEach((I, i) => {
    const x = 0.6 + i * 1.15; const t = V.PREC[i]; const hit = Math.min(1, ((l - 13.0) * 0.8) / Math.max(t, 0.05));
    out.push({ id: `it-b${i}`, kind: 'bar', material: 'brass', channel: 1, a: [x, FLOOR_Y + 0.03, -0.3], b: [x, FLOOR_Y + 0.05 + 1.6 * clamp01(hit) * 0.3 / 0.3, -0.3], thick: 0.14, g: 30, from: 3 });
    out.push({ id: `it-t${i}`, ...txt(`I = ${I}`, [x, FLOOR_Y + 2.1, -0.2], { h: 0.14, ink: 'chalk', from: 3 }) });
    out.push({ id: `it-u${i}`, ...txt(`${f3(t)} s`, [x, FLOOR_Y + 1.85, -0.2], { h: 0.15, ink: 'gold', from: 5 }) });
  });
  out.push({ id: 'it-thr', kind: 'bar', material: 'rust', channel: 2, a: [0.2, FLOOR_Y + 1.65, -0.35], b: [4.6, FLOOR_Y + 1.65, -0.35], thick: 0.015, g: 20, from: 3 });
  out.push(...board('it-sl', [2.4, 1.4, -2.2], [
    'x(t) = (B·I/(A + I))(1 − e^(−(A + I)t))',
    't* = −ln(1 − Γ(A + I)/(B·I))/(A + I)',
    `I = 0.3: never (rest ${f3(0.3 / 1.3)} < Γ)`,
  ], { h: 0.15, froms: [3, 4, 5], from: 3 }));
  out.push({ id: 'it-ach', ...txt('septal ACh modulates, does not create, this theta', [PX, 1.75, -0.4], { h: 0.13, ink: 'chalk', from: 2 }) });
  return out;
}, (l, end) => [
  lab('grey', 'a uniform plate: the squeegee clears it all', [PX, 0.2, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 9.2, 9.8, 12.4, 13.0) }),
  lab('brk', 'no outside clock: the rhythm emerges when inhibition is slow', [2.3, -1.3, 1.5], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'remapping-realignment': remap, 'medial-septum': septum, 'kinds-grid': looms, 'intrinsic-theta': press }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
export { honeycomb };
