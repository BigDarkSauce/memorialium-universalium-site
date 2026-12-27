/**
 * Film c22, deep dive 3: "Arrows of time and dimensions of space" (plan: coverage/s6.json c22d3, cluster ch17.N). It branches
 * from the scene "balance". The plan's one scene is told in three:
 *   arrows-time       footprints in wet sand: serial learning's forward arrow; later events alter earlier percepts (ch17.N.1)
 *   dimensions-space  emergent space: completion, behind and over, a reach on one GO signal; ten, not eleven (ch17.N.2)
 *   waves-particles   ripples on a pond collapse to one point when a pebble touches; de Broglie, Higgs (ch17.N.3)
 * Every number is computed by js/core/cmrb (morph, motor, signal, c22-code); the toys are ours and the badge says so. The
 * physics comparisons are the author's reflections; the slips are shown corrected from open sources.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, floor, FLOOR_Y, FT, board, strikeOn, boardBehind, cam, shots, clamp, clamp01, cloud, trail, phonedPlay } from './c22-kit.js';
import * as V from './c22-values.js';
import { PROOFS as ALL } from './c22-rigor.js';

const { f3, f2 } = V;
const winner = V.CHOICE.winner;

/** What a phone shows per caption (c17-kit phonePlan): a named frame [look, span] per caption, arriving 0.8 s after it starts. */
export const PHONE = {
  'arrows-time': { W: [[0, -0.2, -0.4], 7.4], plan: ['W', 'W', 'W', 'W', 'W', 'W', 'W'] },
  'dimensions-space': { W: [[0, 0, 0], 9.0], S: [[0, 1.9, -0.6], 4.7], F: [[-2.6, 0, 0], 3.8], R: [[2.8, -0.6, 0.3], 4.3], plan: ['W', 'S', 'F', 'F', 'R', 'R'] },
  'waves-particles': { W: [[0, -0.6, -0.6], 7.4], plan: ['W', 'W', 'W', 'W', 'W', 'W', 'W'] },
};

export const PLAY = phonedPlay(PHONE, {
  id: 'c22d3',
  title: 'Arrows of time and dimensions of space',
  scenes: [
    {
      id: 'arrows-time', dur: 30, title: 'Footprints that point one way',
      beats: [
        { at: 0.4, say: 'Micro-laws run both ways, yet time has one direction: still an open link.' },
        { at: 4.6, say: 'Serial learning is reversible in its parameters: learning AB also learns BA.' },
        { at: 8.8, say: `After A then B: z_AB ${f3(V.AB.AB)}, z_BA ${f3(V.AB.BA)}. Backward too, but weaker.` },
        { at: 13.0, say: `A third step: z_BC ${f3(V.ABC.BC)} beats z_BA ${f3(V.ABC.BA)}. From B, the trail points on.` },
        { at: 17.2, say: `A remote link forms too, z_AC ${f3(V.ABC.AC)}; the bowed serial curve records the strain.` },
        { at: 21.4, say: 'Yet later events can change earlier percepts: delta motion, formotion.' },
        { at: 25.6, say: 'In auditory continuity and phonemic restoration, a later sound fills an earlier gap.' },
      ],
      camera: [cam(0, [0, 2.6, 9.6], [0, -0.9, 0], 10.5), cam(15, [0.8, 2.2, 9.2], [0.4, -0.9, 0], 10.5), cam(30, [0, 2.4, 9.8], [0, -0.8, 0], 10.5)],
      shots: shots(7),
      model: { text: V.SERIAL_MODEL, up: 0.86 },
    },
    {
      id: 'dimensions-space', dur: 26, title: 'Space computed, not given',
      beats: [
        { at: 0.4, say: 'Relativity curved space-time; string theories add more dimensions, still untested.' },
        { at: 4.6, say: 'Superstrings need ten dimensions; eleven is M-theory\'s. The book says eleven.' },
        { at: 8.8, say: 'Perceived space is computed: bipoles complete lines that are no rows of points.' },
        { at: 13.0, say: 'In a flat picture we see behind and over; neither exists in 2D.' },
        { at: 17.2, say: `One GO signal moves both coordinates together: the hand strays ${f3(V.VITE_BOW)} from straight.` },
        { at: 21.4, say: 'Stripe directions of path integration count the dimensions: space learned by acting.' },
      ],
      camera: [cam(1.6, [0, 0.5, 10.2], [0, 0.2, 0], 10.5), cam(26, [0.3, 0.6, 10.4], [0.1, 0.2, 0], 10.5)],
      shots: shots(6),
      model: { text: 'our reach: a VITE run, α = 30, GO g = 1, target (1, 0.5)', up: 0.86 },
    },
    {
      id: 'waves-particles', dur: 30, title: 'Ripples that collapse to a point',
      beats: [
        { at: 0.4, say: 'Light is wave and particle; neither picture alone suffices, both together do.' },
        { at: 4.6, say: 'The brain\'s wave: one cell\'s signal fanning out, arriving together over unequal axons.' },
        { at: 8.8, say: 'Longer axons are wider and faster; resonating cells absorb the lag that remains.' },
        { at: 13.0, say: `The particle: competition keeps one cell, number ${winner + 1}, the strongest start, at ${f3(V.CHOICE.x[winner])}.` },
        { at: 17.2, say: `A pebble: prime cell 1 by ${f2(V.PRIME_SIZE)} and it wins, as measurement forces choice.` },
        { at: 21.4, say: 'Bohr\'s 1913 orbits read as wavelengths: that is de Broglie\'s 1924 reading.' },
        { at: 25.6, say: 'Mass as a bound state is the author\'s guess. Higgs mechanism: Higgs, Englert-Brout, 1964.' },
      ],
      camera: [cam(1.6, [0, 3.0, 9.4], [0, -0.6, 0], 10.5), cam(15, [0.4, 2.8, 9.0], [0.2, -0.6, 0], 10.5), cam(30, [0, 3.0, 9.6], [0, -0.5, 0], 10.5)],
      shots: shots(7),
      model: { text: V.WAVE_MODEL, up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 17 (in our words); on Wikipedia, Arrow of time, M-theory, Bohr model, Wave-particle duality and Higgs mechanism (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Arrow_of_time',
  note: 'Our own words and drawings. The serial traces, the reach and the choice are our toys (morph.js serialArrow, motor.js viteRun, c22-code.js primedChoice), labelled so. Corrected from open sources: superstring theories are ten-dimensional (eleven is M-theory); Bohr orbits as wavelength resonances is de Broglie\'s 1924 reading; the Higgs mechanism is Higgs, Englert and Brout and others (1964). The physics comparisons are the author\'s reflections, not established links.',
});

export const ANCHORS = G('Beaches and ponds', A('sand', 'a beach that keeps the tilt of every step'), A('string', 'a cord pulled taut along one straight line'), A('ripple', 'a ring that spreads from one touch'), A('pebble', 'a small stone that decides where the ripples start'));

export const CAST = Object.freeze([
  part('serial learning\'s arrow of time', 'sand', 'sand', 'arrows-time',
    'one law learns both directions, yet with a third item the forward links win: a global arrow from reversible parts', 'footprints in wet sand that tilt both ways until a third step points the trail forward',
    'c22d3.arrows-time', 'Chip: the physics comparisons are the author\'s reflections.'),
  part('a synergy sweeps one dimension', 'string', 'thread', 'dimensions-space',
    'a VITE reach: one GO signal scales every coordinate\'s difference, so the hand moves on a straight line', 'a string pulled taut from hand to target',
    'c22d3.dimensions-space', 'Chip: a string is straight by tension; the reach is straight because every coordinate shares one GO signal.'),
  part('a fan-out wave and its collapse', 'ripple', 'water', 'waves-particles',
    'signals fanning to many cells, then a faster-than-linear competition keeping one', 'ripples spreading on a pond and drawing in to one bright point',
    'c22d3.wave-choice', 'Chip: nothing in quantum collapse is competitive dynamics; this is a parallel of form only.'),
  part('a prime forces the choice', 'pebble', 'stone', 'waves-particles',
    'a small input to one cell decides which cell the competition keeps', 'a pebble dropped where the ripples will gather',
    'c22d3.prime', 'Chip: a measurement is not a nudge; the parallel is the author\'s, offered as a question.'),
]);
export const PROOFS = ALL;

// ---- arrows-time --------------------------------------------------------------------------------------------------------
const PX = { A: -3.2, B: 0, C: 3.2 }; const PY = FLOOR_Y + 0.1;
const print = (id, x, o) => ({ id: `${id}-step`, kind: 'slab', material: 'stone', channel: 1, tint: '#8b7656', pos: [x, PY, 0.3], size: [0.5, 0.06, 0.9], g: 40, ...o });
/** A brass rod lying on the sand, as long and as thick as the trace w. */
const arrow = (id, x0, x1, z, w, o) => ({ id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 2, a: [x0, FT + 0.03 + 0.1 * w, z], b: [x0 + (x1 - x0) * clamp01(w * 2.4), FT + 0.03 + 0.1 * w, z], thick: 0.03 + 0.1 * w, g: 40, ...o });
const arrows = set('at', (l) => {
  const z = l < 13.0 ? V.AB : V.ABC; const grow = win(l, 9.0, 11.0); const g2 = win(l, 13.2, 15.0); const g3 = win(l, 17.4, 19.0);
  return [
    { id: 'at-sand', ...cloud('sand', [0, FLOOR_Y + 0.04, 0], [10, 0.08, 4], { g: 900, k: 0.5 }) },
    print('at-pA', PX.A), print('at-pB', PX.B, { from: 1 }), print('at-pC', PX.C, { from: 3 }),
    arrow('at-ab', PX.A + 0.3, PX.B - 0.3, 0.0, z.AB * grow, { from: 2 }),
    arrow('at-ba', PX.B - 0.3, PX.A + 0.3, 0.7, z.BA * grow, { from: 2 }),
    arrow('at-bc', PX.B + 0.3, PX.C - 0.3, 0.0, z.BC * g2, { from: 3 }),
    arrow('at-cb', PX.C - 0.3, PX.B + 0.3, 0.7, (z.CB ?? 0) * g2, { from: 3 }),
    { id: 'at-ac-arch', kind: 'tubes', material: 'brass', channel: 2, paths: [[[PX.A, FT + 0.025, -0.5], [0, PY + 0.3 + 1.2 * V.ABC.AC, -0.9], [PX.C, FT + 0.025, -0.5]]], thick: 0.025, g: 60, from: 4, alpha: g3 },
    ...board('at-sl', [0, 0.5, -1.4], [
      `z_AB ${f3(z.AB)}   z_BA ${f3(z.BA)}`,
      ...(l > 13.0 ? [`z_BC ${f3(V.ABC.BC)}   z_CB ${f3(V.ABC.CB)}`] : []),
      ...(l > 17.2 ? [`z_AC ${f3(V.ABC.AC)}   z_CA ${f3(V.ABC.CA)}`] : []),
    ], { h: 0.2, from: 2 }),
    ...board('at-law', [0, 1.75, -1.7], ['dzᵢⱼ/dt = xᵢ (−zᵢⱼ + xⱼ), the same law both ways'], { h: 0.17, from: 1, to: 5 }),
  ];
}, (l, end) => [
  lab('fw', 'forward (front row) · backward (back row)', [0, PY + 0.75, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 16.8, 17.2) }),
  lab('late', 'the arrow is global, not absolute', [0, 1.75, -1.2], { tone: 'gold', size: 'xs', alpha: end(21.6) }),
  lab('brk', 'the physics comparison is the author\'s reflection', [0, -1.75, 1.4], { tone: 'dim', size: 'xs', alpha: win(l, 0.8, 1.4, 4.2, 4.6) }),
]);

// ---- dimensions-space ---------------------------------------------------------------------------------------------------
const VX = (x) => 1.6 + 2.4 * x; const VY = (y) => -1.0 + 2.4 * y;
const dims = set('dm', (l) => {
  const prog = clamp01((l - 17.4) / 3.0); const k = Math.min(V.VITE.P[0].length - 1, Math.round(prog * (V.VITE.P[0].length - 1)));
  const hand = [VX(V.VITE.P[0][k]), VY(V.VITE.P[1][k]), 0.15];
  const st = board('dm-st', [0, 1.9, -0.6], [{ text: 'book: string theory, 11 dimensions', ink: 'chalk' }, 'superstrings: 10 · M-theory: 11'], { h: 0.18, from: 1, to: 2 });
  return [
    floor('dm-floor'),
    ...st,
    strikeOn(st, 'book: string theory, 11 dimensions', 'dm-st-slate-x', { from: 1, to: 2, thick: 0.007 }),
    // completion, drawn on a board: two blocks above and below a bar, seen as one block behind it; a dotted bipole line at each end
    ...boardBehind('dm-fig', { x: [-4.2, -1.0], y: [-1.5, 1.5], z: -0.1, from: 2 }),
    { id: 'dm-fig-top', kind: 'slab', material: 'chalk', channel: 1, pos: [-2.6, 0.9, 0], size: [1.2, 0.9, 0.06], g: 60, from: 2 },
    { id: 'dm-fig-bar', kind: 'slab', material: 'stone', channel: 1, tint: '#7a6a5a', pos: [-2.6, 0.0, 0.04], size: [3.0, 0.5, 0.06], g: 60, from: 2 },
    { id: 'dm-fig-bot', kind: 'slab', material: 'chalk', channel: 1, pos: [-2.6, -0.9, 0], size: [1.2, 0.9, 0.06], g: 60, from: 2 },
    { id: 'dm-fig-bip', kind: 'spheres', material: 'gold', channel: 3, radius: 0.035, points: Array.from({ length: 9 }, (_, i) => [-3.2, -0.45 + (0.9 * i) / 8, 0.1]).concat(Array.from({ length: 9 }, (_, i) => [-2.0, -0.45 + (0.9 * i) / 8, 0.1])), g: 30, from: 3 },
    // the reach, drawn on a board: the target, the taut string from start to target, the hand riding the VITE path
    ...boardBehind('dm-reach', { x: [1.2, 4.4], y: [-1.2, 0.7], z: 0.0, from: 4 }),
    { id: 'dm-reach-tgt', kind: 'spheres', material: 'brass', channel: 3, radius: 0.12, points: [[VX(1), VY(0.5), 0.15]], g: 12, from: 4 },
    { id: 'dm-reach-str', kind: 'tubes', material: 'thread', channel: 2, paths: [[[VX(0), VY(0), 0.1], [VX(1), VY(0.5), 0.1]]], thick: 0.02, g: 60, from: 4 },
    { id: 'dm-reach-hand', kind: 'spheres', material: 'gold', channel: 3, radius: 0.14, points: [hand], g: 14, from: 4 },
    ...board('dm-sl', [VX(0.5), -1.55, 0.6], [`hand at t = ${f2(V.VITE.t[k])}: (${f3(V.VITE.P[0][k])}, ${f3(V.VITE.P[1][k])})`], { h: 0.16, from: 4 }),
  ];
}, (l, end) => [
  lab('beh', 'one block seen behind the bar, though the picture is flat', [-2.6, 1.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 17.0, 17.4) }),
  lab('tern', 'in the Ternus display a disk jumps over the others', [-2.6, -1.75, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 13.6, 14.2, 17.0, 17.4) }),
  lab('unc', 'space learned from acting: supported in outline, still a hypothesis', [2.8, 1.2, 0], { tone: 'dim', size: 'xs', alpha: end(21.6) }),
]);

// ---- waves-particles ----------------------------------------------------------------------------------------------------
const CELLS = [[-2.4, -1.2], [2.4, -1.2], [-1.8, 1.0], [1.8, 1.0]];
const PEB = (i) => [CELLS[i][0], FLOOR_Y + 0.15, CELLS[i][1]];
const waves = set('wp', (l) => {
  const primed = l > 17.2; const run = primed ? V.CHOICE_RUN_P : V.CHOICE_RUN; const t = primed ? clamp((l - 18.0) * 8, 0, 60) : clamp((l - 13.0) * 8, 0, 60);
  const x = V.recurrentAt(run, l < 13.0 ? 0 : t); const ring = ((l * 0.9) % 1.6);
  const ph = board('wp-ph', [0, 1.6, -2.0], [
    { text: 'book: orbits as wavelengths (Bohr)', ink: 'chalk' }, 'de Broglie 1924, on Bohr\'s 1913 rule',
    { text: 'book: Higgs credited to the Standard Model', ink: 'chalk' }, 'mechanism: Higgs; Englert-Brout; 1964',
  ], { h: 0.18, from: 5 });
  return [
    { id: 'wp-pond', kind: 'water', material: 'water', channel: 2, pos: [0, FLOOR_Y + 0.06, 0], radius: 3.4, g: 300 },
    { id: 'wp-src-ball', kind: 'spheres', material: 'gold', channel: 3, radius: 0.16, points: [[0, FLOOR_Y + 0.2, 0]], g: 14 },
    ...(l < 13.0 ? [{ id: 'wp-ring', ...trail('light', Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; const r = 0.4 + ring * 1.6; return [r * Math.cos(a), FLOOR_Y + 0.12, r * Math.sin(a)]; }), { g: 200 }) }] : []),
    { id: 'wp-axons-tubes', kind: 'tubes', material: 'thread', channel: 2, paths: CELLS.map(([cx, cz]) => [[0, FLOOR_Y + 0.15, 0], [cx * 0.5, FLOOR_Y + 0.3, cz * 0.5], [cx, FLOOR_Y + 0.15, cz]]), thick: 0.012, g: 80, from: 1 },
    { id: 'wp-cells-balls', kind: 'spheres', material: 'stone', channel: 1, radius: 0.16, points: CELLS.map((_, i) => PEB(i)), g: 30 },
    ...CELLS.map((_, i) => ({ id: `wp-x${i}-col`, kind: 'slab', material: 'gold', channel: 3, pos: [PEB(i)[0], PEB(i)[1] + 0.14 + Math.max(0.04, 1.2 * x[i]) / 2, PEB(i)[2]], size: [0.18, Math.max(0.04, 1.2 * x[i]), 0.18], g: 20, from: 3 })),
    ...(primed ? [{ id: 'wp-peb-stone', kind: 'spheres', material: 'stone', channel: 3, radius: 0.12, points: [[PEB(0)[0] + 0.25, FLOOR_Y + 0.15 + 1.4 * (1 - win(l, 17.4, 18.0)), PEB(0)[2]]], g: 16, from: 4 }] : []),
    ...board('wp-sl', [0, 1.6, -2.0], [`cells ${x.map(f3).join('  ')}`, primed ? `prime +${f2(V.PRIME_SIZE)} on cell 1` : 'no prime'], { h: 0.18, from: 3, to: 5 }),
    ...ph,
    strikeOn(ph, 'book: orbits as wavelengths (Bohr)', 'wp-ph-slate-x1', { from: 5, thick: 0.006 }),
    strikeOn(ph, 'book: Higgs credited to the Standard Model', 'wp-ph-slate-x2', { from: 6, thick: 0.006 }),
  ];
}, (l, end) => [
  lab('ei', 'Einstein: light quanta, photoelectric effect (Nobel Prize for 1921)', [0, 2.9, 0], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.2, 4.6) }),
  lab('gg', 'wider axons conduct faster (Gasser and Grundfest 1939); perceptual framing', [0, 2.9, 0], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.0) }),
  lab('brk', 'a parallel of form: quantum collapse is not competitive dynamics', [0, 2.9, 0], { tone: 'dim', size: 'xs', alpha: win(l, 13.4, 14.0, 21.0, 21.4) }),
  lab('qcd', 'most ordinary mass is quark and gluon binding energy: partly a bound state', [0, 2.9, 0], { tone: 'light', size: 'xs', alpha: end(25.9) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'arrows-time': arrows, 'dimensions-space': dims, 'waves-particles': waves }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
