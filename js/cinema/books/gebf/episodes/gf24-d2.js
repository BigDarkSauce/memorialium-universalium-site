/**
 * Deep dive gf24d2 of the GEB foundations (book gebf), "Ants, emergence and understanding" (plan section 4, gf24 dive 2;
 * coverage/s6.json scene `bridges`): the ant colony of our own model (js/core/geb/minds-cinema.js colony, read-only) on two wooden
 * bridges over a ditch, the long one twice the short; every ant, every trail's darkness and every share is a tick of that computed run.
 * Then twenty seeds, where three colonies lock onto the long bridge; the real experiment, stated; a panel of neurons that stays dark;
 * weak and strong emergence; knowing the rules is not understanding.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, win, floor, GROUND, clamp01, range, sproutBody } from './gf24-kit.js';
import { keyed, T6, T5, beats as B, fr, staged, BEDDIR } from './gf24-play.js';
import { shotAt, lectern } from './gf24-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf24-values.js';
import { colony, shortShare } from '../../../../core/geb/minds-cinema.js';
import { PROOFS as ALL } from './gf24-rigor.js';

export const MARK = Object.freeze({ bridges: 'tttttt', seeds: 'ttttt', emergence: 'tttttt' });
export const PAT = Object.freeze(Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, m.replace(/t/g, 'o').replace(/f/g, 'w')])));
export const PH = Object.freeze({ bridges: fr([-2.5, -1.45, -0.5], 5.0) });
const stage = (o) => staged(o, PAT[o.id], MARK[o.id], [[-2.5, -1.0, -0.4], 7.4, PH.bridges, BEDDIR]);
const A = V.ANTS;
export const PLAY = Object.freeze(keyed({
  id: 'gf24d2',
  title: 'Ants, emergence and understanding',
  scenes: [
    {
      ...stage({
        id: 'bridges', dur: 24, title: 'Two bridges over a ditch',
        beats: B(T6, [
          'Our model: a nest and sugar joined by two bridges, one twice as long.',
          'Each ant picks a bridge by scent: weight (4 + scent)² on each side.',
          'Ants on the short bridge come back sooner, so its scent builds faster.',
          `Seed 1: ${A[0].early} of the trips take the short bridge in ticks 0–100.`,
          `In ticks 300–420 the share is ${A[0].late}.`,
          'No rule in our model reads a bridge\'s length.',
        ]),
      }),
      model: 'our own ant model: 36 ants, bridges of 5 and 10 steps',
    },
    {
      ...stage({
        id: 'seeds', dur: 20, title: 'Twenty colonies',
        beats: B(T5, [
          `Seed 2 starts slower, ${A[1].early}; seed 3, ${A[2].early}; both end at ${A[1].late}.`,
          'Stated: real Argentine ants on such bridges mostly chose the short one within minutes.',
          `Our model, seeds 1–20: ${V.SHORT_WINS} settle on the short bridge, ${V.LONG_LOCKS.length} on the long.`,
          'Whether real ants use our choice rule is still argued (Perna and others, 2012).',
          'A model of ants, not a model of thought: the neurons stay dark.',
        ]),
      }),
      model: 'our own ant model, twenty seeds',
    },
    stage({
      id: 'emergence', dur: 24, title: 'What the colony knows',
      beats: B(T6, [
        { say: 'Weak emergence: the colony\'s choice follows from the rules, by running them.', concept: 'weak and strong emergence' },
        'Strong emergence: laws not derivable, even in principle, from the parts.',
        'No strong case has been shown; it is argued, not demonstrated.',
        'Neurons as ants is a loose analogy: neurons neither walk nor want.',
        'Knowing every rule is not understanding: five squares, or one walker?',
        'Arithmetic too (episode 20): its axioms known, yet, if consistent, some truths unprovable.',
      ]),
    }),
  ],
}));
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words: weak and strong emergence, positive feedback in ant trails, levels of explanation; read before the design: T. O\'Connor, "Emergent Properties", Stanford Encyclopedia of Philosophy (weak emergence consistent with physicalism, strong emergence not; Bedau\'s weak emergence as derivation only by iterating the micro-dynamics; no accepted example of strong emergence, its reality "not established empirically"); Wikipedia, "Ant colony optimization algorithms" (Goss, Aron, Deneubourg and Pasteels, 1989, Argentine ants; pheromone laid and followed, short paths reinforced faster, evaporation); A. Perna and others, "Individual rules for trail pattern formation in Argentine ants" (arXiv 1201.5827, 2012: a Weber-law response at odds with the classic non-linear choice function); Scientific American, "Swarm Smarts" (2008: Deneubourg\'s bridge, one branch twice as long, the colony usually choosing the short branch within minutes, and a long branch marked first tending to keep its traffic); on how the thing shown is built: the same article (a bridge of two branches between a nest and food)',
  href: 'https://plato.stanford.edu/entries/properties-emergent/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every ant, trail and share on screen is our own model (36 ants, bridges of 5 and 10 steps, a choice weighted by (4 + scent)², evaporation 0.05), run with fixed seeds; it tests the mechanism, it does not measure real ants. The real experiments, and the debate over strong emergence, are stated with their sources. The analogy with neurons is loose, and the film says so.',
});
export const ANCHORS = Group('Bridgework', Anchor('bridge', 'a way across that the ants choose by scent'), Anchor('nest', 'where every trip starts and ends'));
export const CAST = Object.freeze([
  part('emergence', 'ant trail', 'ink', 'bridges',
    'the ink pooled on each plank is the scent the run has laid there; the inkier bridge is the colony\'s choice', 'ink pools spreading on two wooden bridges over a ditch',
    'gf24d2.bridges', 'A model of ants, not a model of thought: real trails are chemistry, and no panel of neurons lights up here.'),
  part('the colony\'s path', 'bridge', 'wood', 'bridges',
    'two planks from the nest to the sugar, the long one twice the short: only their lengths differ', 'two wooden bridges over a dark ditch, a straight one and one that bends away',
    'gf24d2.bridges', 'A real bridge has width, slope and traffic jams; our bridges are counts of steps and nothing else.'),
  part('lock-in', 'ant', 'stone', 'seeds',
    'each ant is a black bead following the scent; when the long bridge is marked first, the beads keep to it', 'black beads of ants crossing the bridges for seed 8, which locks onto the long one',
    'gf24d2.seeds', 'Our ants never tire, never wander and never die; three of twenty seeds is a fact about our model, not about Argentine ants.'),
  part('one walker or five squares', 'sprout', 'leaf', 'emergence',
    'five sprouts listed square by square, or one walker moving at c/4: the same facts at two levels', 'five green sprouts in a row of squares beside the bridges',
    'gf24d2.bridges', 'A sprout grows; a Life cell only switches, so the picture lends the walker a body it does not have.'),
]);
export const PROOFS = Object.freeze({ 'gf24d2.bridges': ALL['gf24d2.bridges'], 'gf24d2.seeds': ALL['gf24d2.seeds'] });

// ================================================ the bridges =================================================================
const WATER_Y = GROUND + 0.05; const DECK = GROUND + 0.3;
export const NEST = [-4.15, 0.0]; export const SUGAR = [-0.85, 0.0];
/** Plan points (x, z) of each bridge from the nest to the sugar: short 3.3 long; long through two bends, twice that. */
const SZ = 0.15; const LZ = -0.15;
export const SHORT = Object.freeze([[NEST[0], SZ], [SUGAR[0], SZ]]);
const LONG_D = (() => { const s = 0.3; const L = 2 * (SUGAR[0] - NEST[0]); const mid = SUGAR[0] - NEST[0] - 2 * s; return Math.sqrt(((L - mid) / 2) ** 2 - s * s); })();
export const LONG = Object.freeze([[NEST[0], LZ], [NEST[0] + 0.3, LZ - LONG_D], [SUGAR[0] - 0.3, LZ - LONG_D], [SUGAR[0], LZ]]);
const lenOf = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
export const LENGTHS = Object.freeze({ S: lenOf(SHORT), L: lenOf(LONG) });
const pointAt = (p, u) => { let s = u * lenOf(p); for (let i = 1; i < p.length; i += 1) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s <= L || i === p.length - 1) { const w = Math.min(1, s / L); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * w, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * w]; } s -= L; } return p.at(-1); };
const LEN = { S: V.ANT.LS, L: V.ANT.LL };
const PATH = { S: SHORT, L: LONG };
/** An ant's place on the deck: node j of a branch of n segments. */
export const antAt = (br, node) => { const [x, z] = pointAt(PATH[br], node / LEN[br]); return [x, DECK + 0.05, z]; };
export const tickAt = (l, t0 = 1.0, rate = 18) => Math.max(0, Math.min(420, Math.floor((l - t0) * rate)));
const planks = (id, p) => p.slice(1).map((q, i) => { const a = p[i]; const L = Math.hypot(q[0] - a[0], q[1] - a[1]); return { id: `${id}-plank${i}`, kind: 'slab', material: 'wood', channel: 1, pos: [(a[0] + q[0]) / 2, DECK - 0.03, (a[1] + q[1]) / 2], size: [L + 0.1, 0.05, 0.16], rot: [0, -Math.atan2(q[1] - a[1], q[0] - a[0]), 0], g: 30, float: 'a plank resting on the banks and its piers' }; });
/** The scent on each segment as an ink stripe on the plank: one stripe per segment, darker with more scent. */
function trails(id, run, tick, br) {
  const sc = run.frames[tick].scent[br]; const n = LEN[br];
  return range(n).filter((j) => sc[j] > 0.3).map((j) => { const a = antAt(br, j); const b = antAt(br, j + 1); const s = clamp01(sc[j] / 6);
    return { id: `${id}${br}${j}-trail`, kind: 'water', material: 'ink', channel: 3, pos: [(a[0] + b[0]) / 2, DECK + 0.004, (a[2] + b[2]) / 2], radius: 0.05 + 0.06 * s, ripples: 1, g: 20, float: 'ink laid on the plank' }; });
}
const site = (id) => [
  floor(`${id}-floor`),
  { id: `${id}-ditch`, kind: 'slab', material: 'earth', channel: 1, tint: '#221e1a', pos: [-2.5, GROUND + 0.01, -0.85], size: [2.75, 0.02, 2.6], g: 160 },
  { id: `${id}-bankW`, kind: 'slab', material: 'earth', channel: 1, tint: '#5a4632', pos: [NEST[0] - 0.05, GROUND + 0.13, -0.75], size: [0.7, 0.26, 2.6], g: 60 },
  { id: `${id}-bankE`, kind: 'slab', material: 'earth', channel: 1, tint: '#5a4632', pos: [SUGAR[0] + 0.05, GROUND + 0.13, -0.75], size: [0.7, 0.26, 2.6], g: 60 },
  { id: `${id}-nest`, kind: 'lathe', material: 'earth', channel: 1, tint: '#4a3626', pos: [NEST[0] - 0.15, GROUND + 0.26, 0.28], profile: [[0, 0], [0.3, 0], [0.22, 0.12], [0.1, 0.2], [0, 0.22]], g: 50 },
  { id: `${id}-sugar`, kind: 'spheres', material: 'glass', channel: 1, tint: '#f2efe6', points: range(9).map((i) => [SUGAR[0] + 0.12 + 0.08 * (i % 3), GROUND + 0.3, 0.2 + 0.08 * Math.floor(i / 3)]), radius: 0.04, g: 40, float: 'sugar grains heaped on the bank' },
  { id: `${id}-pier`, kind: 'bar', material: 'wood', channel: 1, a: [(LONG[1][0] + LONG[2][0]) / 2, GROUND, LZ - LONG_D], b: [(LONG[1][0] + LONG[2][0]) / 2, DECK - 0.06, LZ - LONG_D], thick: 0.05, g: 12 },
  ...planks(`${id}s`, SHORT), ...planks(`${id}l`, LONG),
];
const ants = (id, run, tick) => { const pts = run.frames[tick].ants.map((a, i) => { const p = antAt(a.br, a.node); return [p[0] + 0.05 * (((i * 7) % 5) - 2) / 2, p[1], p[2] + 0.025 * ((i % 3) - 1)]; }); return pts.length ? [{ id: `${id}-ants`, kind: 'spheres', material: 'stone', channel: 2, tint: '#15120f', points: pts, radius: 0.04, g: Math.max(60, 4 * pts.length), float: 'ants on the planks' }] : []; };
const shareText = (run, tick) => (tick < 2 ? '-' : V.fmt(shortShare(run, 0, tick), 3));
const RUN8 = colony({ seed: 8 });
const bridgesSet = set('br', (l) => { const k = shotAt(l); const t = tickAt(l);
  return [
    ...site('brs'), ...trails('brt', V.RUN1, t, 'S'), ...trails('brt', V.RUN1, t, 'L'), ...ants('bra', V.RUN1, t),
    ...(k === 1 ? lectern('brc', -2.5, ['p(short) = (4+s)² / ((4+s)² + (4+l)²)', 's, l: scent on each first step'], { inks: ['gold', 'chalk'], z: -2.85, y: GROUND + 0.45, h: 0.18 }) : []),
    ...(k >= 3 && k <= 4 ? lectern('brk', -2.5, [`seed 1, tick ${t}:`, `short share so far ${shareText(V.RUN1, t)}`, k === 3 ? `ticks 0-100: ${A[0].early}` : `ticks 300-420: ${A[0].late}`], { inks: ['chalk', 'chalk', 'gold'], z: -2.85, y: GROUND + 0.45 }) : []),
    ...(k === 5 ? lectern('brn', -2.5, ['an ant reads scent on two', 'first steps: never a length'], { inks: ['gold', 'chalk'], z: -2.85, y: GROUND + 0.45 }) : []),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('sh', `short: ${V.ANT.LS} steps`, [-1.7, DECK + 0.3, SZ - 0.1], { tone: 'gold', size: 'xs', alpha: k === 0 || k === 2 ? 1 : 0 }),
  lab('lg', `long: ${V.ANT.LL} steps`, [-2.5, DECK + 0.15, LZ - LONG_D - 0.3], { tone: 'gold', size: 'xs', alpha: k === 0 || k === 2 ? 1 : 0 }),
  lab('ne', 'nest', [NEST[0] - 0.15, GROUND + 0.7, 0.28], { tone: 'light', size: 'xs', alpha: k === 0 ? 1 : 0 }),
  lab('su', 'sugar', [SUGAR[0] + 0.2, GROUND + 0.7, 0.28], { tone: 'light', size: 'xs', alpha: k === 0 ? 1 : 0 }),
]; });

// ================================================ seeds =========================================================================
const NZ = -3.3; const NY = GROUND + 1.85;
const neurons = (id) => { const pts = range(8).map((i) => [-2.5 + (i % 4 - 1.5) * 0.45, NY - 0.2 + Math.floor(i / 4) * 0.4, NZ + 0.1]);
  return [
    { id: `${id}-panel`, kind: 'slab', material: 'stone', channel: 1, tint: '#23262b', pos: [-2.5, NY, NZ], size: [2.1, 1.0, 0.06], g: 60, float: 'a panel on its post' },
    { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [-2.5, GROUND, NZ - 0.06], b: [-2.5, NY - 0.5, NZ - 0.06], thick: 0.04, g: 12 },
    { id: `${id}-cells`, kind: 'spheres', material: 'glass', channel: 2, tint: '#3a3f46', points: pts, radius: 0.09, g: 60, float: 'dark glass cells on the panel' },
    { id: `${id}-wires`, kind: 'tubes', material: 'thread', channel: 2, tint: '#55504a', straight: true, paths: [[pts[0], pts[5]], [pts[1], pts[6]], [pts[2], pts[7]], [pts[4], pts[1]], [pts[5], pts[2]], [pts[6], pts[3]]], thick: 0.01, g: 30, float: 'threads strung across the panel' },
  ]; };
const SEED_RUN = (k) => (k === 2 ? RUN8 : k === 0 ? colony({ seed: 2 }) : V.RUN1);
const seedsSet = set('sd', (l) => { const k = shotAt(l, T5); const run = SEED_RUN(k); const t = tickAt(l - T5[k], 0.3, 60);
  return [
    ...site('sds'), ...trails('sdt', run, t, 'S'), ...trails('sdt', run, t, 'L'), ...ants('sda', run, t),
    ...(k === 0 ? lectern('sdp', -2.5, [`seed 2: ${A[1].early} early, ${A[1].late} late`, `seed 3: ${A[2].early} early, ${A[2].late} late`], { inks: ['gold', 'gold'], z: -2.85, y: GROUND + 0.45 }) : []),
    ...(k === 1 ? lectern('sdr', -2.5, ['Stated: Deneubourg\'s bridge,', 'one branch twice the other:', 'mostly the short one, in minutes'], { inks: ['gold', 'chalk', 'chalk'], z: -2.85, y: GROUND + 0.45 }) : []),
    ...(k === 2 ? lectern('sdl', -2.5, [`seeds 1-20: ${V.SHORT_WINS} short, ${V.LONG_LOCKS.length} long`, `long: seeds ${V.LONG_LOCKS.join(', ')} (seed 8 here)`], { inks: ['gold', 'chalk'], z: -2.85, y: GROUND + 0.45 }) : []),
    ...(k === 3 ? lectern('sdq', -2.5, ['real ants: a choice rule', 'still argued (Perna, 2012)'], { inks: ['gold', 'chalk'], z: -2.85, y: GROUND + 0.45 }) : []),
    ...(k === 4 ? neurons('sdn') : []),
  ];
}, (l) => { const k = shotAt(l, T5); return [
  lab('tk', `seed ${k === 2 ? 8 : k === 0 ? 2 : 1}, ticks 0-${Math.min(420, tickAt(l - T5[k], 0.3, 60))}`, [-2.5, DECK + 0.15, 0.45], { tone: 'light', size: 'xs' }),
  lab('brk', 'a model of ants, not a model of thought', [-2.5, NY + 0.7, NZ], { tone: 'ember', size: 'xs', alpha: k === 4 ? 1 : 0 }),
]; });

// ================================================ emergence =====================================================================
const ROW5 = [0, 1, 2, 3, 4].map((x) => [-3.6 + x * 0.3, GROUND + 0.3, 0.75]);
const emergenceSet = set('em', (l) => { const k = shotAt(l); const t = 420;
  const words = [['weak: derivable by running', 'the rules, yet surprising'], ['strong: not derivable even', 'in principle (claimed)'], ['Stated: no accepted case', '(O\'Connor, SEP)'], ['neurons stay put, want', 'nothing: a loose analogy'], ['a glider: five squares a', 'generation, or one walker'], ['Episode 20: axioms known,', 'yet, if consistent, truths', 'unprovable from them']][k];
  return [
    ...site('ems'), ...trails('emt', V.RUN1, t, 'S'), ...trails('emt', V.RUN1, t, 'L'), ...ants('ema', V.RUN1, t),
    ...lectern(`emp${k}`, -2.5, words, { inks: ['gold', 'chalk', 'chalk'], z: -2.85, y: GROUND + 0.45 }),
    ...(k === 4 ? [sproutBody('emg-sprouts', ROW5, { size: 1.4 }), { id: 'emg-stand', kind: 'slab', material: 'wood', channel: 1, pos: [-3.0, GROUND + 0.15, 0.75], size: [1.6, 0.3, 0.3], g: 30 }] : []),
    ...(k === 3 ? neurons('emn') : []),
  ];
}, () => []);

export const SETS = turnSets(PLAY, { bridges: bridgesSet, seeds: seedsSet, emergence: emergenceSet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { win };
