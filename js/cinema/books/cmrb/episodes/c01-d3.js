/**
 * Film c01, deep dive 3: "Why we are conscious, and the Hard Problem" (plan: coverage/s1.json c01d3, clusters ch01.U,
 * ch01.W). It branches from the scene "surveyors".
 *   consciousness-evolved  a lens ground stage by stage, mounted in a ship's lantern; a canyon a river deepens (ch01.U.1-U.4)
 *   towards-hard           a tuning fork that sings the feature it is struck with: the linking hypothesis (ch01.W.1-W.2)
 *   rival-lamps            lamps for rival theories and the evidence board (ch01.W.3-W.4)
 * Every number is computed by js/core/cmrb (signal, art, c01-overture); where the book goes beyond evidence it says so.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, ease, clamp01, floor, FLOOR_Y, board, word, cam, shots, lantern, candle, flame, cloud, trail, plot, chart, FLAT, TAU, FLOOR_TOP, plinth, phonedAt } from './c01-kit.js';
import { f3 } from './c01-values.js';
import { PROOFS as ALL } from './c01-rigor.js';
import { recurrent, recurrentAt, power } from '../../../../core/cmrb/signal.js';
import { matchCell } from '../../../../core/cmrb/art.js';
import { clayRun } from '../../../../core/cmrb/c01-overture.js';

const X0 = [0.2, 0.35, 0.3, 0.32, 0.28];
const RUN = recurrent(X0, power(2), { A: 0.1, B: 1, dt: 0.01, T: 8, sampleDt: 0.5 });
const share = (x) => Math.max(...x) / x.reduce((a, b) => a + b, 0);
const S0 = share(X0); const S1 = share(RUN.x);
const NOV = clayRun('ABCDEFGH', 0.8, 'match', 4).perEpoch.map((e) => e.fresh);
const CATS = clayRun('ABCDEFGH', 0.8, 'match', 4).categories;
const FORK = [1, 2].map((s) => matchCell({ A: 0.5, B: 1, C: 1, E: s + 1, N: 1 }));
const SILENT = matchCell({ A: 0.5, B: 1, C: 1, E: 1, N: 1 });

export const PLAY = Object.freeze({
  id: 'c01d3',
  title: 'Why we are conscious, and the Hard Problem',
  scenes: [
    {
      id: 'consciousness-evolved', dur: 26, title: 'A lens ground until it is clear',
      beats: [
        { at: 0.4, say: 'Early sensory signals are noisy, ambiguous and incomplete.' },
        { at: 4.6, say: `Stage by stage they sharpen: the largest share grows ${f3(S0)} to ${f3(S1)}.` },
        { at: 8.8, say: 'Only a completed, resonant pattern lights up, and then it steers action.' },
        { at: 13.0, say: 'Seeing to reach, hearing to speak, feeling to act: one self.' },
        { at: 17.2, say: 'Beliefs can shield accidental predictions; science deliberately tests expectations.' },
        { at: 21.4, say: `Resonance buffers memory, but novelty fades: new tablets ${NOV.join(', ')} per epoch.` },
      ],
      camera: phonedAt([cam(0, [0.0, 0.8, 9.8], [0, 0.2, 0], 10.5), cam(13, [0.5, 1.0, 9.2], [0.4, 0.2, 0], 10.5), cam(26, [0.0, 0.8, 9.8], [0, 0.2, 0], 10.5)], [[0, [-1.6, -0.4, 0], 5.6], [8.8, [3.1, -0.5, 0], 3.4], [13.0, [-1.6, 1.75, -0.8], 4.2]]),
      shots: shots(6),
      model: { text: 'our toys: five cells, f = w², A = 0.1, B = 1; ART 1 on our letters, vigilance 0.8', up: 0.86 },
    },
    {
      id: 'towards-hard', dur: 26, title: 'A tuning fork that sings what struck it',
      beats: [
        { at: 0.4, say: 'The Hard Problem: why is there something it is like to see red?', concept: 'the Hard Problem' },
        { at: 4.6, say: 'Easy problems ask what a brain does; the hard one, why it is felt.' },
        { at: 8.8, say: 'The book: conscious events are context-sensitive resonances. Not all dynamics resonate.' },
        { at: 13.0, say: `A fork sings what struck it: feature 1 gives ${f3(FORK[0])}, feature 2 gives ${f3(FORK[1])}.` },
        { at: 17.2, say: 'The linking hypothesis: resonances mirror the parameters of qualia, and predict new ones.' },
        { at: 21.4, say: 'No theory lets you see red; it can say when red is seen.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.8, 9.6], [0, 0.2, 0], 10.5), cam(13, [-0.5, 1.0, 9.0], [-0.3, 0.2, 0], 10.5), cam(26, [0.0, 0.8, 9.6], [0, 0.2, 0], 10.5)], [[0, [0, 0.4, 0], 9.0], [4.6, [-2.2, 1.1, -0.4], 4.0], [8.8, [-2.2, 0.4, -0.2], 4.2], [13.0, [2.0, 0.3, -0.4], 4.2], [17.2, [-2.2, 1.1, -0.4], 4.2]]),
      shots: shots(6),
      model: { text: 'beyond the evidence: the book\'s linking hypothesis, not a proof; counting values A = 0.5, B = C = 1', up: 0.86 },
    },
    {
      id: 'rival-lamps', dur: 26, title: 'Lamps for rival theories',
      beats: [
        { at: 0.4, say: 'For: perceptual learning needs attention, in seeing, hearing and touch.' },
        { at: 4.6, say: 'Attention links to synchrony; synchrony links to consciousness.' },
        { at: 8.8, say: 'Challenges: learning without attention; attention without seeing. Both explained, the book says.' },
        { at: 13.0, say: 'Global workspace: broadcasting, but of which contents? Tononi\'s Φ: one number.' },
        { at: 17.2, say: `Shannon needs fixed states; a learning brain makes new ones: ${CATS} categories here.` },
        { at: 21.4, say: 'Dennett erred on filling-in; Damasio comes closest, without a mechanism.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 9.8], [0, 0.2, 0], 11), cam(13, [0.4, 0.8, 9.4], [0.2, 0.2, 0], 11), cam(26, [0.0, 0.6, 9.8], [0, 0.2, 0], 11)], [[0, [0, 1.4, -0.8], 4.8], [13.0, [-1.6, -2.05, 0.3], 3.6], [17.2, [0, 1.4, -0.8], 4.8], [21.4, [3.2, -0.6, 0.3], 3.6]]),
      // shot 3 (used only to clear the challenges slate) comes at 11.8, so it is gone before the phone turns to the lamps
      shots: shots(6).map((sh, i) => (i === 3 ? { ...sh, at: 11.8 } : sh)),
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 1; on Wikipedia, hard problem of consciousness, global workspace theory and integrated information theory (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Hard_problem_of_consciousness',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb (signal, art, c01-overture) with our toys, labelled on screen; the linking hypothesis is marked as the book\'s proposal, beyond the evidence.',
});

export const ANCHORS = G('Ship and canyon', A('lens', 'ground stage by stage until it focuses'), A('canyon', 'deepens where the river keeps running'));

export const CAST = Object.freeze([
  part('hierarchical resolution of uncertainty', 'lens', 'glass', 'consciousness-evolved', 'a noisy pattern contrast-enhanced stage by stage by a faster-than-linear recurrent network', 'a rough glass blank ground stage by stage until it is clear',
    'c01d3.lens', 'There is no grinder inspecting the lens; matching and competition do the selecting.'),
  part('resonance controls action', 'lantern', 'fire', 'consciousness-evolved', 'only the matched features of a resonance become active and available to steer', 'a lantern lit by the finished lens, lighting the helmsman\'s channel',
    'c01d3.lantern', 'A ship has one lantern and one helmsman; brains have many resonances and no inner pilot.'),
  part('memories buffered, novelty reduced', 'canyon', 'stone', 'consciousness-evolved', 'learned categories capture more inputs, so fewer new categories form with each pass', 'a canyon that deepens where the river keeps running, so the water keeps its path',
    'c01d3.canyon', 'Rock does not unlearn; categories can still be refined or reset by a big enough surprise.'),
  part('a resonance carries its feature', 'tuning fork', 'brass', 'towards-hard', 'a matched cell\'s activity rising with its own feature\'s strength, an unmatched one silent', 'a tuning fork that sings exactly the note it is struck with',
    'c01d3.fork', 'The colour is not a sound: the real claim is that the experience is the resonance in colour-sensitive cells.'),
]);
export const PROOFS = ALL;

// ---- consciousness-evolved ----------------------------------------------------------------------------------------------------
const STAGES = [0, 2, 4, 8];
const evolved = set('ce', (l) => {
  const out = [floor('ce-floor'), { id: 'ce-bench', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4038', pos: [-1.6, -1.1, -0.2], size: [5.6, 0.12, 1.4], g: 90 },
    ...[[-4.25, -0.75], [1.05, -0.75], [-4.25, 0.35], [1.05, 0.35]].map(([x, z], k) => ({ id: `ce-lg${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x, FLOOR_TOP, z], b: [x, -1.16, z], thick: 0.09, g: 14 }))];
  STAGES.forEach((t, k) => {
    const x = -3.6 + k * 1.3; const xs = recurrentAt(RUN, t); const clear = k / 3;
    out.push({ id: `ce-l${k}`, kind: 'lens', material: 'glass', channel: 2, tint: clear > 0.9 ? '#e6f6fb' : '#9fb0b6', pos: [x, -0.64, 0], rot: [0, 0, 0], radius: 0.4, thick: 0.12, g: 50, from: 1 });
    xs.forEach((v, i) => out.push({ id: `ce-b${k}-${i}`, kind: 'bar', material: 'brass', channel: 3, a: [x - 0.36 + i * 0.18, -1.04, 0.45], b: [x - 0.36 + i * 0.18, -1.0 + 1.6 * v, 0.45], thick: 0.04, g: 10, from: 1 }));
    out.push(word(`ce-t${k}`, `t ${t}`, [x, 0.38, 0.3], { h: 0.13, ink: k === 3 ? 'gold' : 'chalk', from: 1 }));
    out.push(word(`ce-s${k}`, `share ${f3(share(xs))}`, [x, 0.15, 0.3], { h: 0.13, ink: k === 3 ? 'gold' : 'chalk', from: 1 }));
  });
  // the ship's lantern lit once the lens is mounted
  const lit = clamp01((l - 9.0) / 1.5);
  out.push(...lantern('ce-lt', [2.6, 0.2, -0.2], { fl: 0, s: 1.1, from: 2 }), ...plinth('ce-lp', 2.6, -0.2, 0.2, { from: 2 }));
  out.push({ id: 'ce-fl', ...flame([2.6, 0.32, -0.2], { g: Math.round(40 + 220 * lit), h: 0.2 + 0.3 * lit, w: 0.08 }), from: 2 });
  out.push({ id: 'ce-bm', ...trail('light', [[2.6, 0.6, -0.2], [4.6, -0.6, 0.6]], { g: Math.round(10 + 120 * lit), jitter: 0.12 }), from: 2 });
  out.push({ id: 'ce-hp', kind: 'bar', material: 'wood', channel: 1, a: [3.6, FLOOR_TOP, 0.3], b: [3.6, -1.1, 0.3], thick: 0.06, g: 12, from: 2 });
  out.push({ id: 'ce-hm', kind: 'gear', material: 'brass', channel: 2, pos: [3.6, -1.1, 0.4], radius: 0.4, teeth: 8, angle: 0.6 * ease((l - 10) / 2), thick: 0.08, g: 60, from: 2 });
  // the canyon deepening
  const deep = clamp01((l - 21.6) / 3);
  // the canyon walls stand on a rock that rises from the floor; they grow taller as the river cuts down between them
  const wh = 0.6 + 0.8 * deep;
  out.push({ id: 'ce-cb', kind: 'slab', material: 'stone', channel: 1, tint: '#6e5a46', pos: [3.85, (FLOOR_TOP + 0.9) / 2, -1.0], size: [1.6, 0.9 - FLOOR_TOP, 0.8], g: 60, from: 5 });
  out.push({ id: 'ce-cw1', kind: 'slab', material: 'stone', channel: 1, tint: '#8a6f55', pos: [3.3, 0.9 + wh / 2, -1.0], size: [0.5, wh, 0.8], g: 50, from: 5 });
  out.push({ id: 'ce-cw2', kind: 'slab', material: 'stone', channel: 1, tint: '#8a6f55', pos: [4.4, 0.9 + wh / 2, -1.0], size: [0.5, wh, 0.8], g: 50, from: 5 });
  out.push({ id: 'ce-cr', ...trail('water', [[3.85, 1.9, -1.0], [3.85, 1.3 - 0.4 * deep, -1.0]], { g: 60, jitter: 0.05 }), from: 5 });
  out.push(...board('ce-b1', [-1.6, 1.75, -0.8], ['see → reach · hear → speak · feel → act', 'resonances bind the senses into one self'], { h: 0.13, from: 3, to: 5 }));
  out.push(...board('ce-b2', [-1.6, 1.75, -0.8], [`new categories per epoch: ${NOV.join(', ')}`, 'buffered memories, less novelty with age'], { h: 0.13, from: 5 }));
  return out;
}, (l, end) => [
  lab('below', 'below deck: rough blanks, never mounted', [-1.6, -1.6, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('brk', 'no grinder inspects: matching does the selecting', [-1.6, 2.5, -0.6], { tone: 'dim', size: 'xs', alpha: end(22.4) }),
]);

// ---- towards-hard -------------------------------------------------------------------------------------------------------------
const towards = set('th', (l) => {
  const out = [floor('th-floor'), { id: 'th-rack', kind: 'slab', material: 'stone', tint: '#6a4f36', channel: 1, pos: [-2.2, (FLOOR_TOP - 1.125) / 2, 0], size: [3.6, -1.125 - FLOOR_TOP, 0.5], g: 60 }];
  [0, 1, 2, 3].forEach((k) => {
    const x = -3.5 + k * 0.85; const hit = k === 1 && l > 13.0 ? 1 : k === 2 && l > 15.0 ? 1 : 0; const a = 0.06 * hit * Math.sin(l * 30 + k);
    out.push({ id: `th-f${k}a`, kind: 'bar', material: 'brass', channel: 2, a: [x - 0.1, -1.125, 0], b: [x - 0.1 + a, 0.2 + 0.1 * k, 0], thick: 0.04, g: 20 });
    out.push({ id: `th-f${k}b`, kind: 'bar', material: 'brass', channel: 2, a: [x + 0.1, -1.125, 0], b: [x + 0.1 - a, 0.2 + 0.1 * k, 0], thick: 0.04, g: 20 });
  });
  const ch = chart('th-ch', [2.0, 0.4, -0.5], 3.4, 1.8, { T: 1, vmax: 1, from: 3 });
  const curve = (s) => Array.from({ length: 41 }, (_, j) => { const u = j / 40; return [u, 0.5 + 0.45 * matchCell({ A: 0.5, B: 1, C: 1, E: s + 1, N: 1 }) * Math.sin(TAU * 3 * u)]; });
  out.push(...ch.pieces, plot('th-c1', ch.map, curve(1), { mat: 'brass', from: 3 }), plot('th-c2', ch.map, curve(2), { mat: 'gold', from: 3 }));
  out.push({ id: 'th-pn', kind: 'disc', material: 'wax', channel: 3, tint: l > 15.0 ? '#e0633a' : '#b0302a', pos: [2.0, 1.66, -0.42], radius: 0.4, thick: 0.05, g: 40, from: 3 });
  out.push(word('th-v', `matched 1 → ${f3(FORK[0])} · 2 → ${f3(FORK[1])} · unmatched ${f3(SILENT)}`, [2.0, -0.75, -0.3], { h: 0.12, ink: 'gold', from: 3 }));
  out.push(...board('th-b1', [-2.2, 1.6, -0.8], ['easy: discriminate, report, attend', 'hard: why is it felt at all?'], { h: 0.13, from: 1, to: 4 }));
  out.push(...board('th-b2', [-2.2, 1.6, -0.8], ['linking hypothesis: dynamics ↔ qualia', 'and predictions confirmed'], { h: 0.13, from: 4 }));
  return out;
}, (l, end) => [
  lab('poles', 'Dennett: nothing left to explain · Chalmers: science cannot', [0, 2.65, 0], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('brk', 'a teaching device: the experience is the resonance in colour-sensitive cells', [0, 2.65, 0], { tone: 'dim', size: 'xs', alpha: end(22.2) }),
]);

// ---- rival-lamps --------------------------------------------------------------------------------------------------------------
const RIVALS = [['Crick and Koch', 'no linking hypothesis'], ['Dehaene', 'which contents?'], ['Tononi', 'one scalar, Φ'], ['Shannon', 'fixed states assumed'], ['Dennett', 'wrong on filling-in'], ['Damasio', 'no mechanism']];
const rivals = set('rv', (l) => {
  const out = [floor('rv-floor')];
  RIVALS.forEach(([who, verdict], k) => {
    const x = -4.0 + k * 1.6; const on = l > 8.8 + k * 1.6 ? 0.6 : 0.2; // a modest flame, clear of the names above it
    out.push(...candle(`rv-c${k}`, [x, FLOOR_Y + 0.02, 0.2], { fl: on, h: 0.6 }));
    out.push(word(`rv-w${k}`, who, [x, 0.5, 0.3], { h: 0.13, ink: 'gold', from: 2 }));
    out.push(word(`rv-v${k}`, verdict, [x, 0.25, 0.3], { h: 0.1, ink: 'chalk', from: 2 }));
  });
  out.push(...board('rv-b1', [0, 1.4, -0.8], ['attention needed: Ahissar, Ito, Lu, Gao, Krupa', 'synchrony: Engel, Fries, Singer · Buschman, Miller'], { h: 0.13, to: 2 }));
  out.push(...board('rv-b2', [0, 1.4, -0.8], ['Watanabe: learning without attention (Chapter 10)', 'Koch and Tsuchiya: surface-shroud (Chapter 6)'], { h: 0.13, from: 2, to: 3 }));
  out.push(...board('rv-b3', [0, 1.4, -0.8], [`ART keeps making states: ${CATS} categories, not fixed`, 'information needs a theory of its states'], { h: 0.13, from: 4 }));
  return out;
}, (l, end) => [
  lab('ev', 'evidence for, then challenges', [0, 2.45, -0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.4, 9.0) }),
  lab('brk', 'each lamp is one line; the theories are richer than their verdicts', [3.2, 1.0, 0.3], { tone: 'dim', size: 'xs', alpha: end(22.2) }),
]);

void FLAT; void cloud; void ease;
export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'consciousness-evolved': evolved, 'towards-hard': towards, 'rival-lamps': rivals }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
