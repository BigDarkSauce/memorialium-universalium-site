/**
 * Film c20, deep dive 4: "Autism, the circadian pacemaker and imitation" (plan: coverage/s6.json c20d4, clusters ch15.M, ch15.Q,
 * ch15.R). It branches from the scene "sluice-blocks".
 *   autism-fragile      a mill whose sluices are set wrong and keep each other wrong: iSTART and Fragile X (ch15.M.1-M.3)
 *   tonic-go            a tide that never stops turning a walled-in wheel, and a gate with two levers (ch15.Q.1-Q.3)
 *   imitation-learning  a mirror flash across a valley teaches where to look: CRIB (ch15.R.1-R.3)
 * The cerebellar gate, the Gated Pacemaker, the pathways and CRIB are our toys (js/core/cmrb timing, c20-gates), labelled.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, ease, clamp01, floor, FLOOR_Y, board, word, cam, chart, plot, marker, ticks, trail, cloud, waterWheel } from './c20-kit.js';
import * as V from './c20-values.js';
import { phonedAt } from './c04-parts.js';
import { pacemaker } from '../../../../core/cmrb/timing.js';
import { pathways, crib } from '../../../../core/cmrb/c20-gates.js';
import { PROOFS as ALL } from './c20-rigor.js';
import { shots } from './c20-play.js';

const { f1, f2, f3 } = V;

const PM = [0.1, 0.2, 0.5].map((I) => pacemaker({ I }));
const PM_RUN = PM[1];
const GATES = [
  ['GO', { d: 1, i: 0 }], ['GO + STOP', { d: 1, i: 1 }], ['GO + STOP, big accumbens', { d: 1, i: 1, a: 0.8 }],
].map(([name, o]) => ({ name, ...pathways(o) }));
const CR = crib({ eps: 0.3 });

export const PLAY = Object.freeze({
  id: 'c20d4',
  title: 'Autism, the circadian pacemaker and imitation',
  scenes: [
    {
      id: 'autism-fragile', dur: 26, title: 'A mill with its sluices set wrong',
      beats: [
        { at: 0.4, say: 'Many autistic people blink early and strongly in eyeblink conditioning.' },
        { at: 4.6, say: `Rabbits without cerebellar cortex do too. Our toy: onset ${f3(V.CB_ABL.onset)} s, not ${f3(V.CB.onset)}.` },
        { at: 8.8, say: 'iSTART: four gains can be set wrong: timing, vigilance, arousal, gating.' },
        { at: 13.0, say: 'Each failure keeps the next failing: drives sink, resets multiply, rewards shrink.' },
        { at: 17.2, say: 'Fragile X: one silenced gene, FMR1; its protein follows mGluR activation.' },
        { at: 21.4, say: 'Autism in Fragile X: early estimates 5 to 60 percent, recent 18 to 33.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.2, 9.6], [0, 0.0, 0], 10), cam(13, [0.5, 1.4, 9.0], [0.3, 0.0, 0], 10), cam(26, [0.0, 1.3, 9.8], [0, 0.0, 0], 10.5)], [[0, [-2.6, 0.2, 0], 4.6], [5.3, [2.6, 0.2, 0], 4.6], [13.7, [-2.6, 0.2, 0], 4.6], [17.9, [2.6, 0.2, 0], 4.6]]),
      shots: shots(6),
      model: { text: [[0, 'our toy cerebellar gate, trained at 0.5 s'], [8.8, 'our model of mechanisms, not of persons']], up: 0.86 },
    },
    {
      id: 'tonic-go', dur: 26, title: 'A tide mill and a gate with two levers',
      beats: [
        { at: 0.4, say: 'Animals kept in small enclosures often repeat a movement endlessly.' },
        { at: 4.6, say: 'The circadian clock keeps GO on; unable to explore, it powers repetition.' },
        { at: 8.8, say: 'The Gated Pacemaker: ON and OFF cells, habituating gates, tonic arousal.' },
        { at: 13.0, say: `Our pacemaker: arousal 0.1, 0.2, 0.5 gives periods ${f1(PM[0].period)}, ${f1(PM[1].period)}, ${f1(PM[2].period)}.` },
        { at: 17.2, say: 'Direct pathway: GO. Indirect: STOP. D1 favours GO; D2 damps STOP.', concept: 'basal ganglia gating' },
        { at: 21.4, say: 'An enlarged accumbens may hold the gate open: repetition (Qiu 2010).' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.4, 9.6], [0, -0.1, 0], 10), cam(13, [0.5, 1.4, 9.2], [0.3, -0.1, 0], 10), cam(26, [0.0, 1.4, 9.8], [0, -0.1, 0], 10.5)], [[0, [-2.25, 0.2, 0], 5.0], [13.7, [2.85, 0.2, 0], 4.5], [17.8, [2.4, 0.2, 0], 4.9]]),
      shots: shots(6),
      model: { text: [[0, 'our toys: a gated pacemaker, a pathways gate'], [8.8, 'our toys: the book prints no equations']], up: 0.86 },
    },
    {
      id: 'imitation-learning', dur: 26, title: 'A mirror flash across a valley',
      beats: [
        { at: 0.4, say: 'Imitation needs more than reward: the learner sees from another place.' },
        { at: 4.6, say: 'Mirror neurons describe the bridge; they do not explain it.' },
        { at: 8.8, say: 'CRIB: a surface-shroud resonance binds teacher and learner coordinates.' },
        { at: 13.0, say: 'First learn the face, its poses, and the warmth it brings.' },
        { at: 17.2, say: 'A head turn sends attention flowing from face to hand, like a G-wave.' },
        { at: 21.4, say: `Our toy, learning rate 0.3: the student looks ahead after ${CR.trials} trials.` },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.4, 9.8], [0, 0.0, 0], 10.5), cam(13, [-0.6, 1.6, 9.2], [-0.3, 0.0, 0], 10.5), cam(26, [0.0, 1.5, 10.0], [0, 0.0, 0], 10.5)], [[0, [-0.5, 0.2, 0], 8.0], [13.7, [2.3, 0.2, 0], 5.2]]),
      shots: shots(6),
      model: { text: [[0, 'our toy: z ← z + 0.3·(1 − z) per glint'], [8.8, 'our toy: look ahead once z > 0.8']], up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 15; on Wikipedia, fragile X syndrome, circadian rhythm, basal ganglia and joint attention (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Fragile_X_syndrome',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The cerebellar gate, the Gated Pacemaker, the pathways gate and CRIB are our toys in js/core/cmrb (timing, c20-gates), labelled on screen; the prevalence figures are the book\'s.',
});

export const ANCHORS = G('Mill and valley', A('millstone', 'grinds as much grain as the wheel is fed'), A('lever', 'lifts or drops a bar across the gate'), A('mirror', 'flashes the sun where the teacher looks'), A('telescope', 'swings to the spot the flash has taught'));

export const CAST = Object.freeze([
  part('miscalibrated gains', 'sluice gate', 'wood', 'autism-fragile', 'timing, vigilance, arousal and gating gains, each able to start a vicious circle', 'a mill whose sluices open too early, too fine, too low or jam open',
    'c20d4.autism-fragile', 'This is a model of mechanisms, not a portrait of persons; routes differ between individuals.'),
  part('the circadian GO source', 'tide', 'water', 'tonic-go', 'a slow pacemaker that keeps GO signals on through the day', 'a tide that fills and empties a basin, turning whatever wheel is left',
    'c20d4.tonic-go', 'The SCN keeps its own time and light only sets it; the tide is an image.'),
  part('direct and indirect pathways', 'lever', 'iron', 'tonic-go', 'GO disinhibiting thalamus, STOP restoring the inhibition, dopamine tilting the balance', 'a gate with two bars and two levers, one lifting, one dropping',
    'c20d4.gate-levers', 'Levers act at once; the pathways compete continuously and are set by learning and dopamine.'),
  part('the learned pose-to-place association', 'mirror', 'glass', 'imitation-learning', 'the teacher\'s facial pose associated with the place she looks, gated by the SNr', 'a mirror flash crossing the valley to the spot the telescope learns to find',
    'c20d4.imitation-learning', 'No deliberate signalling is assumed and no mirror neuron does the work: the pairing is learned.'),
]);
export const PROOFS = ALL;

// ---- autism-fragile ---------------------------------------------------------------------------------------------------------
const NPTS = V.curveOf(V.CB, 'n', 1.2, 60); const APTS = V.curveOf(V.CB_ABL, 'n', 1.2, 60);
const SLU = ['timing: opens too early', 'vigilance: set too fine', 'arousal: runs too low', 'gating: jammed open'];
const autism = set('au', (l) => {
  const k = Math.floor(Math.max(0, l - 8.8) / 2.4); const loop = clamp01((l - 13.0) / 2);
  const out = [floor('au-floor'),
    { id: 'au-ml', kind: 'slab', material: 'stone', channel: 1, tint: '#76705f', pos: [-2.6, FLOOR_Y + 0.8, -0.5], size: [3.4, 1.6, 0.4], g: 160, k: 0.45 },
    ...waterWheel('au-wh', [-2.6, FLOOR_Y + 0.75, 0.0], l * (0.9 - 0.15 * Math.min(4, k)), { r: 0.6, front: true }),
  ];
  SLU.forEach((s, j) => {
    const x = -4.0 + j * 0.95; const bad = l > 8.8 && j <= k;
    out.push({ id: `au-s${j}-b`, kind: 'bar', material: 'wood', channel: 1, a: [x, FLOOR_Y + 1.6, -0.5], b: [x, FLOOR_Y + 1.6 + (bad ? 0.15 + 0.12 * j : 0.45), -0.5], thick: 0.14, g: 30 });
  });
  out.push({ id: 'au-gr', ...cloud('sand', [-1.0, FLOOR_Y + 0.1, 0.6], [0.35 - 0.05 * Math.min(4, k), 0.08, 0.25], { g: 120, seed: 4 }) });
  if (loop > 0.05) out.push({ id: 'au-lp', kind: 'band', material: 'gold', channel: 3, path: Array.from({ length: 33 }, (_, j) => [-2.6 + 1.25 * Math.cos((2 * Math.PI * j) / 32), FLOOR_Y + 0.8 + 0.7 * Math.sin((2 * Math.PI * j) / 32), -0.25]), width: 0.04, closed: true, g: 60, alpha: loop });
  const ch = chart('au-ch', [2.6, 0.75, -0.6], 4.0, 2.2, { T: 1.2, vmax: 1.05, to: 2 });
  out.push(...ch.pieces, plot('au-n', ch.map, NPTS, { mat: 'brass', to: 2 }), plot('au-a', ch.map, APTS, { mat: 'chalk', to: 2 }), marker('au-isi', ch.map, V.CB_ISI, 1.05, { to: 2 }));
  out.push(...ticks('au-tk', ch.map, [0, 0.4, 0.8, 1.2], { to: 2, fmt: (t) => `${t} s` }));
  out.push(word('au-cn', 'deep nuclei: intact (brass), cerebellar cortex removed (chalk)', [2.6, 1.98, -0.48], { h: 0.11, ink: 'chalk', to: 2 }));
  out.push(...board('au-sl', [2.6, 0.75, -0.5], SLU.map((s, j) => `${j + 1} ${s}`), { h: 0.14, from: 2, to: 4 }));
  out.push(...board('au-fx', [2.6, 0.75, -0.5], [
    'Fragile X: FMR1 silenced; FMRP after mGluR',
    'FMR1 mice: trace fear conditioning impaired',
    'Purkinje FMR1 deletion: delay eyeblink disturbed',
    'autism in FXS: 5 to 60 % early, 18 to 33 % recent',
  ], { h: 0.13, froms: [4, 4, 4, 5], from: 4 }));
  return out;
}, (l, end) => [
  lab('loop', 'less grain, lower water, worse sluice: a circle', [-2.6, 1.95, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 16.6, 17.2) }),
  lab('brk', 'a model of mechanisms, not a portrait of persons', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- tonic-go ----------------------------------------------------------------------------------------------------------------
const PT = Array.from({ length: 101 }, (_, k) => { const t = 400 + (200 * k) / 100; return [t - 400, PM_RUN.x1[Math.round(t / PM_RUN.dt)]]; });
const tonic = set('tm', (l) => {
  const tide = 0.5 + 0.5 * Math.sin(l * 0.5); const g = l > 17.2 ? GATES[Math.min(2, Math.floor((l - 17.2) / 2.8))] : GATES[0];
  const out = [floor('tm-floor'),
    { id: 'tm-sea', kind: 'water', material: 'water', channel: 2, pos: [-3.2, FLOOR_Y + 0.2 + 0.6 * tide, 0.0], radius: 1.3, ripples: 2, g: 260, k: 0.9 },
    { id: 'tm-yd', kind: 'slab', material: 'stone', channel: 1, tint: '#6f675c', pos: [-1.0, FLOOR_Y + 0.5, -0.6], size: [2.0, 1.0, 0.2], g: 80, k: 0.45 },
    ...waterWheel('tm-wh', [-1.0, FLOOR_Y + 0.6, 0.0], 1.2 * l, { r: 0.45 }),
    { id: 'tm-b1-b', kind: 'bar', material: 'iron', channel: 1, a: [0.4, FLOOR_Y + 0.5 + (g.open ? 0.72 : 0), 0.4], b: [1.4, FLOOR_Y + 0.5 + (g.open ? 0.72 : 0), 0.4], thick: 0.06, g: 30, from: 4 },
    { id: 'tm-b2-b', kind: 'bar', material: 'iron', channel: 1, a: [0.4, FLOOR_Y + 0.25 + (g.GPi > 0.5 ? 0 : 0.85), 0.4], b: [1.4, FLOOR_Y + 0.25 + (g.GPi > 0.5 ? 0 : 0.85), 0.4], thick: 0.06, g: 30, from: 4 },
  ];
  out.push({ id: 'tm-p1', kind: 'slab', material: 'stone', channel: 1, tint: '#7d746a', pos: [0.3, FLOOR_Y + 0.75, 0.4], size: [0.16, 1.5, 0.16], g: 30, k: 0.45, from: 4 }, { id: 'tm-p2', kind: 'slab', material: 'stone', channel: 1, tint: '#7d746a', pos: [1.5, FLOOR_Y + 0.75, 0.4], size: [0.16, 1.5, 0.16], g: 30, k: 0.45, from: 4 });
  out.push(word('tm-g', g.open ? 'gate open' : 'gate shut', [0.9, FLOOR_Y + 2.05, 0.5], { h: 0.15, ink: g.open ? 'gold' : 'rust', from: 4 }));
  out.push(word('tm-gn', g.name, [0.9, FLOOR_Y + 1.8, 0.5], { h: 0.12, ink: 'chalk', from: 4 }));
  const ch = chart('tm-ch', [2.9, 0.75, -0.6], 3.6, 2.0, { T: 200, vmax: 1.0, from: 2, to: 4 });
  out.push(...ch.pieces, plot('tm-x1', ch.map, PT, { mat: 'gold', from: 2, to: 4 }));
  out.push(word('tm-cn', 'our pacemaker: ON activity, arousal 0.2 (time units)', [2.9, 1.9, -0.48], { h: 0.11, ink: 'chalk', from: 2, to: 4 }));
  out.push(...board('tm-pd', [2.9, -1.3, -0.4], [
    `arousal 0.1 / 0.2 / 0.5: period ${f1(PM[0].period)} / ${f1(PM[1].period)} / ${f1(PM[2].period)}`,
    'no arousal, fast gates or light on ON: no cycle',
  ], { h: 0.12, from: 3, to: 4 }));
  out.push(...board('tm-pw', [2.9, 0.5, -0.5], [
    'direct: striatum ⊣ GPi ⊣ thalamus (GO, D1)',
    'indirect: striatum ⊣ GPe ⊣ GPi (STOP, D2)',
    ...GATES.map((x) => `${x.name}: thalamus ${f2(x.thalamus)}`),
  ], { h: 0.12, froms: [4, 4, 4, 5, 5], from: 4 }));
  return out;
}, (l, end) => [
  lab('yard', 'a walled yard: the tide turns any wheel left', [-1.6, 1.0, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('homo', 'the pacemaker\'s ON/OFF pair: an eating dipole', [-1.6, 1.0, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.6, 13.2) }),
  lab('brk', 'the SCN keeps its own time; light only sets it', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- imitation-learning -------------------------------------------------------------------------------------------------------
const TH = [-3.6, FLOOR_Y, 0]; const LH = [2.6, FLOOR_Y, -0.2]; const ANT = [-0.4, FLOOR_Y + 0.08, 1.0];
const imitation = set('im', (l) => {
  const cyc = (l % 4.2) / 4.2; const trial = Math.min(CR.trials, 1 + Math.floor(Math.max(0, l - 4.6) / 3.2));
  const z = CR.z[trial - 1]; const ahead = z > 0.8;
  const glint = win(cyc, 0.15, 0.25, 0.55, 0.65);
  const aim = ahead ? 1 : ease((cyc - 0.4) / 0.3);
  const out = [floor('im-floor'),
    { id: 'im-h1', kind: 'slab', material: 'stone', channel: 1, tint: '#6f675c', pos: [TH[0], FLOOR_Y + 0.5, TH[2]], size: [1.4, 1.0, 1.2], g: 120, k: 0.45 },
    { id: 'im-h2', kind: 'slab', material: 'stone', channel: 1, tint: '#6f675c', pos: [LH[0], FLOOR_Y + 0.5, LH[2]], size: [1.4, 1.0, 1.2], g: 120, k: 0.45 },
    { id: 'im-m-lens', kind: 'lens', material: 'glass', channel: 2, pos: [TH[0] + 0.3, FLOOR_Y + 1.4, TH[2]], radius: 0.25, thick: 0.05, rot: [0, -0.6 + 0.4 * Math.sin(cyc * 2 * Math.PI), 0], g: 40 },
    { id: 'im-m-post', kind: 'bar', material: 'brass', channel: 1, a: [TH[0] + 0.3, FLOOR_Y + 1.0, TH[2] - 0.08], b: [TH[0] + 0.3, FLOOR_Y + 1.4, TH[2] - 0.08], thick: 0.035, g: 12 },
    { id: 'im-t-post', kind: 'bar', material: 'brass', channel: 1, a: [LH[0] - 0.1, FLOOR_Y + 1.0, LH[2]], b: [LH[0] - 0.1, FLOOR_Y + 1.3, LH[2]], thick: 0.05, g: 12 },
    { id: 'im-t-arm', kind: 'bar', material: 'brass', channel: 1, a: [LH[0] - 0.1, FLOOR_Y + 1.3, LH[2]], b: [LH[0] - 0.1 - 0.85 * aim - 0.2, FLOOR_Y + 1.3 + 0.25 - 0.35 * aim, LH[2] + 0.3 * aim], thick: 0.06, g: 30 },
    { id: 'im-an', ...cloud('sand', ANT, [0.25, 0.08, 0.25], { g: 80, seed: 2 }) },
    { id: 'im-st', kind: 'bar', material: 'wood', channel: 1, a: [ANT[0] - 0.6, FLOOR_Y + 0.05, ANT[2] - 0.2], b: [ANT[0] + 0.1, FLOOR_Y + 0.25, ANT[2]], thick: 0.03, g: 16 },
  ];
  if (glint > 0.05) out.push({ id: 'im-gl', ...trail('light', [[TH[0] + 0.3, FLOOR_Y + 1.4, TH[2]], [ANT[0], ANT[1] + 0.1, ANT[2]]], { g: Math.round(40 + 60 * glint), jitter: 0.02 }) });
  out.push(word('im-z', `trial ${trial}: association ${f3(z)}${ahead ? ', looks ahead' : ''}`, [LH[0], FLOOR_Y + 1.75, LH[2] + 0.2], { h: 0.14, ink: ahead ? 'gold' : 'chalk', from: 4 }));
  out.push(...board('im-st2', [1.75, 2.0, -1.4], [
    '1 learn the face (ITa) and its poses (ITp)',
    '2 feel warmth toward it (amygdala, OFC)',
    '3 head turn: attention flows to the hand',
    '4 pose → place, gated by SNr: joint attention',
  ], { h: 0.13, froms: [3, 3, 4, 4], from: 3 }));
  return out;
}, (l, end) => [
  lab('view', 'teacher and learner see from different hills', [-0.4, 0.6, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.2, 4.8) }),
  lab('mn', 'mirror neurons describe the bridge, not why', [-0.4, 0.6, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('brk', 'no deliberate signal, no mirror cell: learned', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'autism-fragile': autism, 'tonic-go': tonic, 'imitation-learning': imitation }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
void f2;
