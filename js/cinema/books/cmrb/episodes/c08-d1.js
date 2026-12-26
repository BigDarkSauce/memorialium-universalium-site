/**
 * Film c08, deep dive 1: "Maps, learning and amnesia" (plan: coverage/s3.json c08d1, clusters ch05.B and ch05.D). It branches
 * from the scene "drifts".
 *   many-many       grains of many fonts pour into two brass funnels; a teacher ties both spouts to one bell, ay (ch05.B.1-2)
 *   rover           a seed whose roots reach four springs; a new root must not tear the old ones (ch05.B.3)
 *   hm-hippocampus  a library whose returns desk has burned, and a forge below that keeps working (ch05.D)
 * Every number is computed (js/core/cmrb/art.js, learn.js, c08-matching.js) and rounded half up; the letters are ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { art1, and, size, grid, EF } from '../../../../core/cmrb/art.js';
import { outstar } from '../../../../core/cmrb/learn.js';
import { LETTER } from '../../../../core/cmrb/c08-matching.js';
import { set, lab, win, txt, slate, cloud, trail, cam } from './c08-kit.js';
import { f3 } from './c08-values.js';
import { PROOFS as ALL } from './c08-rigor.js';

const FY = -1.5;
const KS = Object.keys(LETTER);
const same = (a, b) => a.every((v, i) => v === b[i]);
const PAIRS = KS.flatMap((x) => KS.filter((y) => y !== x).map((y) => [x, y]));
const pairRun = (rule) => PAIRS.map(([x, y]) => art1([{ id: x, v: LETTER[x] }, { id: y, v: LETTER[y] }], { rho: 0.9, rule }));
/** Of our 56 ordered letter pairs: how often the second erases the first (winner replaced), how often the first is kept (matching). */
export const ERASED = pairRun('replace').filter((r) => r.trace[1].chosen === 0).length;
export const KEPT = pairRun('match').filter((r, k) => same(r.categories[0].w, LETTER[PAIRS[k][0]])).length;
export const EFS = Object.freeze({ shared: size(and(grid(EF.E), grid(EF.F))), E: size(grid(EF.E)) });
/** An outstar thread after 3 units of time (M = f = 1): the slack left from a weight 0 pulled toward 1. */
export const SLACK = 1 - outstar([0], [1], 1, 1, 3)[0];
const ABCD = []; for (let r = 0; r < 3; r += 1) for (const k of 'ABCD') ABCD.push({ id: `${k}${r}`, v: LETTER[k] });
export const AMNESIC = art1(ABCD, { rho: 0 }); export const NORMAL = art1(ABCD, { rho: 0.9 });

export const PLAY = Object.freeze({
  id: 'c08d1',
  title: 'Maps, learning and amnesia',
  scenes: [
    {
      id: 'many-many', dur: 30, title: 'Two funnels into a single bell',
      beats: [
        { at: 0.4, say: 'Many fonts of the letter A must map to one name, ay.' },
        { at: 4.6, say: 'Stage one: similar shapes pour into a funnel, no teacher needed.', concept: 'many-to-one maps' },
        { at: 8.8, say: 'Capitals and small letters share few strokes: two funnels.' },
        { at: 13.0, say: 'Stage two: a teacher ties both funnels to one bell.', concept: 'supervised and unsupervised learning' },
        { at: 17.2, say: `Each thread tightens exponentially: after 3 time units, ${f3(SLACK)} of the slack is left.` },
        { at: 21.4, say: `E and F share ${EFS.shared} of E's ${EFS.E} cells: culture draws their border.` },
        { at: 25.6, say: 'These funnels are fixed; in ART they are learned by search.' },
      ],
      camera: [cam(0, [0.0, 1.2, 9.0], [0, 0.3, 0], 9.5), cam(15, [0.3, 1.0, 8.6], [0.3, 0.3, 0], 9.5), cam(30, [0.0, 1.2, 9.2], [0, 0.4, 0], 9.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.4, stagger: 0.3 }, { at: 13.2, dur: 1.4, stagger: 0.3 }, { at: 21.6, dur: 1.2, stagger: 0.2 }],
      model: { text: 'our 5 × 3 letters E and F; outstar M = f = 1', up: 0.86 },
    },
    {
      id: 'rover', dur: 28, title: 'A seed with four roots',
      beats: [
        { at: 0.4, say: 'One dog, many predictions: animal, mammal, Dalmatian, Rover.', concept: 'one-to-many maps' },
        { at: 4.6, say: 'Each new prediction must be added without tearing out the old.' },
        { at: 8.8, say: 'Plain association rewrites shared weights: catastrophic forgetting.', concept: 'catastrophic forgetting' },
        { at: 13.0, say: `Our letter pairs, winner replaced: the second erases the first in ${ERASED} of ${PAIRS.length}.` },
        { at: 17.2, say: `With the matching rule the first keeps its prototype in ${KEPT} of ${PAIRS.length}.` },
        { at: 21.4, say: 'The author names popular deep learning methods as forgetting this way.' },
        { at: 24.8, say: 'Expertise needs the dilemma solved: learn fast, keep the old.' },
      ],
      camera: [cam(1.6, [0.0, 1.6, 8.8], [0, 0.0, 0], 9.5), cam(14, [0.3, 1.4, 8.4], [0.2, 0.0, 0], 9.5), cam(28, [0.0, 1.6, 9.0], [0, 0.1, 0], 9.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.4, stagger: 0.3 }, { at: 17.4, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our 5 × 5 letters, ART 1 vigilance 0.9', up: 0.86 },
    },
    {
      id: 'hm-hippocampus', dur: 30, title: 'A library whose returns desk has burned',
      beats: [
        { at: 0.4, say: 'HM: both hippocampi removed at 27 to stop his epilepsy.', concept: 'medial temporal amnesia' },
        { at: 4.6, say: 'Old memories stayed; new facts and faces would not.' },
        { at: 8.8, say: 'Motor skills improved, with no memory of practising them.' },
        { at: 13.0, say: 'A library with intact shelves and a burned returns desk.' },
        { at: 17.2, say: 'In ART the desk is the orienting system: no reset, vigilance zero.' },
        { at: 21.4, say: `Our letters at vigilance 0: ${AMNESIC.categories.length} category, never reset; at 0.9: ${NORMAL.categories.length}.` },
        { at: 25.6, say: 'One lesion, then the symptoms derived from it: that is an explanation.' },
      ],
      camera: [cam(1.6, [0.0, 1.4, 9.0], [0, 0.4, 0], 9.5), cam(15, [0.4, 1.0, 8.4], [0.3, 0.0, 0], 9.5), cam(30, [0.0, 0.8, 9.0], [0, -0.2, 0], 9.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.4, stagger: 0.3 }, { at: 17.4, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our letters A-D, three passes', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 5; on Wikipedia, Henry Molaison and catastrophic interference (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Henry_Molaison',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The letters, the pairs and the runs are ours, computed by js/core/cmrb/art.js and learn.js.',
});

export const ANCHORS = Object.freeze({
  domain: 'Workshop',
  anchors: Object.freeze([
    Object.freeze({ noun: 'funnel', shares: 'gathers many shapes into one spout' }),
    Object.freeze({ noun: 'bell', shares: 'rings one note whichever cord pulls it' }),
    Object.freeze({ noun: 'root', shares: 'reaches a new spring while the old roots hold' }),
    Object.freeze({ noun: 'forge', shares: 'keeps shaping keys without a ledger of them' }),
  ]),
});

export const CAST = Object.freeze([
  part('many-to-one categorisation', 'funnel', 'brass', 'many-many', 'one category that every variant of a learned letter resonates with', 'a brass funnel that gathers grains of many fonts into one spout',
    'c08d1.many-to-one', 'Funnels are given in advance; ART categories are themselves learned by the search cycle.'),
  part('the supervised map to a name', 'bell', 'brass', 'many-many', 'outstar weights from each category pulled toward the name\'s pattern', 'threads from two spouts tied to one bell',
    'c08d1.thread', 'A thread pulls at once; an outstar learns only while its category is active, and slowly.'),
  part('one-to-many maps without forgetting', 'root', 'root', 'rover', 'a new prediction stored without rewriting the old prototype', 'a seed growing a new root to a new spring while the old roots hold',
    'c08d1.one-to-many', 'Roots grow by themselves; protecting the old weights is the work of top-down matching.'),
  part('amnesia as a lost orienting system', 'ash', 'ash', 'hm-hippocampus', 'vigilance stuck at zero: no reset, no search, no new categories', 'the ash of a burned returns desk in an intact library',
    'c08d1.amnesia', 'In ART the desk never stores books: it detects mismatch and triggers search.'),
]);

export const PROOFS = ALL;

// ---- sets ------------------------------------------------------------------------------------------------------------------
const FUN = [[-2.6, 0.9, 0], [-0.6, 0.9, 0]]; const BELL = [2.6, 1.6, 0];
const funnel = (id, c, from) => [
  { id: `${id}-cup`, kind: 'bowl', material: 'brass', channel: 2, pos: [c[0], c[1] + 0.25, c[2]], radius: 0.6, depth: 0.7, g: 160, ...(from !== undefined ? { from } : {}) },
  { id: `${id}-spout`, kind: 'bar', material: 'brass', channel: 2, a: [c[0], c[1] - 0.45, c[2]], b: [c[0], c[1] - 1.0, c[2]], thick: 0.06, g: 30, ...(from !== undefined ? { from } : {}) },
];
const dots = (id, w, cols, pos, ink = 'gold', from) => {
  const pts = []; w.forEach((v, i) => { if (v) pts.push([pos[0] + 0.12 * ((i % cols) - (cols - 1) / 2), pos[1] - 0.12 * (Math.floor(i / cols) - 2), pos[2]]); });
  return { id, kind: 'spheres', material: ink, channel: 3, radius: 0.045, points: pts, g: 40, ...(from !== undefined ? { from } : {}) };
};
const manyMany = set('mm', (l) => {
  const tie = win(l, 13.6, 15.4);
  return [
    { id: 'mm-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#2e2a26', pos: [0, FY, 0], size: [8.6, 0.06, 2.4], g: 120, k: 0.3 },
    ...funnel('mm-f0', FUN[0]), ...funnel('mm-f1', FUN[1], 1),
    { ...trail('sand', [[-3.4, 2.8, 0], [-2.9, 2.0, 0], [-2.6, 1.2, 0]], { g: 500, jitter: 0.3 }), id: 'mm-g0' },
    { ...trail('sand', [[0.2, 2.8, 0], [-0.3, 2.0, 0], [-0.6, 1.2, 0]], { g: 400, jitter: 0.3, from: 1 }), id: 'mm-g1' },
    { ...txt('A', [FUN[0][0], FUN[0][1] + 1.3, 0.2], { h: 0.36, font: 'serif', ink: 'chalk' }), id: 'mm-tA' },
    { ...txt('a', [FUN[1][0], FUN[1][1] + 1.3, 0.2], { h: 0.36, font: 'serif', ink: 'chalk', from: 1 }), id: 'mm-ta' },
    { id: 'mm-yoke', kind: 'bar', material: 'iron', channel: 1, a: [BELL[0] - 0.6, BELL[1] + 0.9, 0], b: [BELL[0] + 0.6, BELL[1] + 0.9, 0], thick: 0.05, g: 20, from: 2 },
    { id: 'mm-bell', kind: 'bowl', material: 'brass', channel: 2, pos: [BELL[0], BELL[1] + 0.4, 0], rot: [Math.PI, 0, 0.12 * Math.sin(8 * l) * win(l, 15.4, 16.0)], radius: 0.45, depth: 0.55, g: 150, from: 2 },
    { ...txt('ay', [BELL[0], BELL[1] - 0.5, 0.3], { h: 0.3, font: 'serif', ink: 'gold', from: 2 }), id: 'mm-tay' },
    ...[0, 1].map((k) => ({ id: `mm-th${k}`, kind: 'tubes', material: 'thread', channel: 1, paths: [[[FUN[k][0], FUN[k][1] - 1.0, 0], [(FUN[k][0] + BELL[0]) / 2, FUN[k][1] - 1.3 + 0.5 * tie, 0.1], [BELL[0], BELL[1] + 0.05, 0]]], thick: 0.02, g: 50, from: 2 })),
    dots('mm-E', grid(EF.E), 3, [-1.8, -0.6, 0.6], 'gold', 3), dots('mm-F', grid(EF.F), 3, [-1.1, -0.6, 0.6], 'gold', 3),
    { id: 'mm-efbd', kind: 'slab', material: 'stone', channel: 1, tint: '#1e1c21', pos: [-1.45, -0.6, 0.5], size: [1.3, 0.85, 0.05], g: 30, from: 3 },
  ];
}, (l, end) => [
  lab('u', 'unsupervised: similarity sorts', [FUN[0][0], -0.65, 0], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 21.0, 21.4) }),
  lab('s', 'supervised: a teacher ties', [BELL[0], 0.5, 0], { tone: 'gold', size: 'xs', alpha: win(l, 13.8, 14.4, 25.2, 25.6) }),
  lab('ef', `E and F: ${EFS.shared} of ${EFS.E} cells shared`, [-1.45, 0.1, 0.6], { tone: 'gold', size: 'xs', alpha: end(22.2) }),
  lab('brk', 'funnels here are fixed; ART learns its categories by search', [0, -1.95, 0.6], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);

const SEED = [0, 1.0, 0]; const SPR = [[-3.0, -0.75], [-1.0, -0.85], [1.0, -0.85], [3.0, -0.75]]; const NAMES = ['animal', 'mammal', 'Dalmatian', 'Rover'];
const rootPath = (k, grow) => { const [x, y] = SPR[k]; return [SEED, [SEED[0] + (x - SEED[0]) * 0.4, 0.2, 0.1], [x, y + 0.2, 0.05]].map((p, i) => (i === 2 ? [SEED[0] + (p[0] - SEED[0]) * grow, SEED[1] + (p[1] - SEED[1]) * grow, p[2]] : p)); };
const rover = set('rv', (l) => {
  const snap = win(l, 9.4, 10.6); const regrow = win(l, 17.8, 19.8);
  return [
    { id: 'rv-earth', kind: 'slab', material: 'stone', channel: 1, tint: '#3a2e24', pos: [0, -0.2, -0.3], size: [8.4, 3.4, 0.1], g: 160, k: 0.3 },
    { id: 'rv-seed', kind: 'spheres', material: 'gold', channel: 3, radius: 0.22, points: [SEED], g: 40 },
    ...SPR.map(([x, y], k) => ({ id: `rv-sp${k}`, kind: 'water', material: 'water', channel: 3, pos: [x, y - 0.15, 0.2], radius: 0.42, ripples: 1, g: 60 })),
    ...[0, 1, 2].map((k) => ({ id: `rv-r${k}`, kind: 'tubes', material: 'root', channel: 2, paths: [rootPath(k, 1)], thick: 0.05, g: 60, alpha: k === 0 ? Math.min(1, 1 - snap + regrow) : 1 })),
    { id: 'rv-r3', kind: 'tubes', material: 'root', channel: 2, paths: [rootPath(3, Math.max(win(l, 5.0, 8.0), regrow))], thick: 0.05, g: 60 },
    ...NAMES.map((t, k) => ({ ...txt(t, [SPR[k][0], SPR[k][1] - 0.62, 0.4], { h: 0.2, font: 'serif', ink: 'gold' }), id: `rv-n${k}` })),
    ...slate([0, 2.1, -0.2], [`winner replaced: first erased ${ERASED} / ${PAIRS.length}`, `matching rule: first kept ${KEPT} / ${PAIRS.length}`], { h: 0.18, from: 1, froms: [1, 2], ink: 'gold' }).map((p, i) => ({ ...p, id: `rv-sl${i}` })),
  ];
}, (l, end) => [
  lab('t', 'the old root torn: animal forgotten', [SPR[0][0], 0.1, 0.4], { tone: 'ember', size: 'xs', alpha: win(l, 10.4, 11.0, 17.0, 17.4) }),
  lab('g', 'matched: a new root, the old ones hold', [0, 0.1, 0.4], { tone: 'gold', size: 'xs', alpha: end(19.0) }),
  lab('brk', 'roots grow by themselves; protecting old weights is the work of top-down matching', [0, -2.15, 0.4], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

const hm = set('hm', (l) => [
  { id: 'hm-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#2c2824', pos: [0, FY + 0.3, 0], size: [8.6, 0.08, 2.8], g: 120, k: 0.35 },
  ...[-3.2, -2.0, 2.0, 3.2].flatMap((x, k) => [0, 1, 2, 3].map((r) => ({ id: `hm-sh${k}${r}`, kind: 'slab', material: 'stone', channel: 1, tint: '#6b5a48', pos: [x, -0.9 + 0.75 * r, -0.9], size: [1.0, 0.08, 0.5], g: 20 }))),
  ...[-3.2, -2.0, 2.0, 3.2].map((x, k) => ({ id: `hm-bk${k}`, kind: 'grid', material: 'brass', channel: 2, pos: [x, -0.6, -0.8], xs: [-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42], ys: [0, 0.75, 1.5, 2.25], z: 0, thick: 0.03, g: 60 })),
  { id: 'hm-desk', kind: 'slab', material: 'stone', channel: 1, tint: '#191514', pos: [0, -0.95, 0.5], size: [1.6, 0.18, 0.7], g: 60 },
  { ...cloud('ash', [0, -0.75, 0.5], [1.6, 0.4, 0.8], { g: 600, k: 0.8 }), id: 'hm-ash' },
  { ...cloud('ember', [0.2, -0.7, 0.55], [0.8, 0.2, 0.4], { g: 120, k: 1.2, to: 1 }), id: 'hm-emb' },
  { id: 'hm-pile', kind: 'slab', material: 'chalk', channel: 2, tint: '#d7cfbf', pos: [1.5, -1.12 + 0.04 * Math.min(6, Math.floor(l / 3)), 1.3], size: [0.5, 0.08 * Math.min(6, Math.floor(l / 3)) + 0.05, 0.4], g: 40 },
  { id: 'hm-grate', kind: 'grid', material: 'iron', channel: 2, pos: [-1.2, FY + 0.36, 1.0], rot: [-Math.PI / 2, 0, 0], xs: [-0.5, -0.25, 0, 0.25, 0.5], ys: [-0.4, 0, 0.4], z: 0, thick: 0.03, g: 50, from: 1 },
  { ...cloud('fire', [-1.2, FY + 0.1, 1.0], [0.6, 0.3, 0.5], { g: 260, k: 1.3, from: 1 }), id: 'hm-forge' },
  { id: 'hm-key', kind: 'bar', material: 'iron', channel: 2, a: [-1.5, FY + 0.45, 1.5], b: [-0.9, FY + 0.45, 1.5], thick: 0.035, g: 20, from: 1 },
  ...slate([0, 2.2, -0.6], [`vigilance 0: ${AMNESIC.categories.length} category, 0 resets`, `vigilance 0.9: ${NORMAL.categories.length} categories`], { h: 0.18, from: 2, ink: 'gold' }).map((p, i) => ({ ...p, id: `hm-sl${i}` })),
], (l, end) => [
  lab('old', 'shelves: old, consolidated memories', [-2.6, 2.2, -0.9], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 17.0, 17.4) }),
  lab('desk', 'the returns desk: burned', [0, -0.2, 0.5], { tone: 'ember', size: 'xs', alpha: win(l, 13.8, 14.4, 25.0, 25.4) }),
  lab('forge', 'the forge below: skills, no ledger', [-1.2, -1.95, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 9.4, 10.0, 13.0, 13.4) }),
  lab('nst', 'early versus late lesions: adaptive timing (nSTART, Chapters 13-15)', [0, 2.95, -0.6], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
  lab('brk', 'the desk never stores books: it detects mismatch and drives search', [0, -2.1, 1.0], { tone: 'dim', size: 'xs', alpha: end(18.0) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'many-many': manyMany, rover, 'hm-hippocampus': hm }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
