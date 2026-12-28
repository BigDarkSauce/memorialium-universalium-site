/**
 * Episode 12, deep dive 7: "A Mu Offering I: the dream and the question" (plan s3.dv7; docs/rebuild/geb-study/phase3/
 * dl-a-mu-offering.md, sections 1 to 3). The plan was made for a Zen station that has no episode; it is hosted here,
 * branching from "The lock of MU", because the dialogue is the disguise of what Chapter IX does with the MU question.
 *   vine     a vine climbs an iron trellis and turns its tendrils down to trim its own root; a ladder of thread pairs
 *            A with T and C with G (computed); DNA -> RNA -> protein -> DNA found as a loop by search; a chalk line keeps
 *            the dream's regress (fancy) apart from the loop (fact).
 *   ice      a block of ice cut with the slots yes and no melts in the master's hand: unasking; twenty questions are
 *            answered or unasked by computation, and the MIU question stays on iron: a definite no.
 *   orchard  trees on a lattice seen from the road look scattered; from the mound they fall into avenues (hidden trees
 *            computed); two cards, K and not K; a brass funnel moves a question to a new domain, which helps only when
 *            that domain has a test (the count of I) and not when it has none yet.
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 1's piece helpers.
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { complement, LOOP, cycleFrom, QUESTIONS, classify, orchardTrees, hiddenFrom, gcd, ioTest, bySearch, REDUCE_STRINGS, PAIR } from '../../core/geb/zen-cinema.js';
import { miu } from '../../core/geb/index.js';
import { at, lab, set, board, cloud, trail, win, every } from './ep01-parts.js';
import { stood, legs, pin, rod, bar, behind, byId, floated } from './ep12-stand-d.js';
import { phonedPlay } from './ep07-stand.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_VINE = 'a vine grows in curves';

const FLOOR = -1.9;
// ---- the numbers ------------------------------------------------------------------------------------------------------
const STRAND = 'ATCGGATC'; const PARTNER = complement(STRAND);
const CYCLE = cycleFrom(LOOP, 'DNA');
const VERDICTS = QUESTIONS.map(classify);
const count = (v) => VERDICTS.filter((x) => x === v).length;
const R = 4; const TREES = orchardTrees(R); const HIDDEN = hiddenFrom(TREES, [0, 0]); const ROADSIDE = hiddenFrom(TREES, [0.37, -0.21]);
const REDUCED = REDUCE_STRINGS.map((s) => ({ s, test: ioTest(s), search: bySearch(s) }));

// ---- scene 1: the vine and the ladder -------------------------------------------------------------------------------------
const VX = -2.2;
const tendril = (k) => Array.from({ length: 9 }, (_, i) => { const u = i / 8; const a = 0.6 + k * 0.9 + u * 2.6; const r = 0.5 + 0.35 * Math.sin(u * Math.PI);
  return [VX + r * Math.cos(a) * 0.9, 1.1 - u * 2.9, 0.1 + r * Math.sin(a) * 0.4]; });
function vine(l) {
  const ladderX = 1.5; const n = STRAND.length;
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 240 },
    // the trellis and the vine whose tendrils come down to its own root
    { kind: 'grid', material: 'iron', channel: 1, xs: [-0.9, -0.3, 0.3, 0.9], ys: [-1.9, -1.0, -0.1, 0.8, 1.6], z: 0, pos: [VX, 0, -0.3], thick: 0.025, g: 160 },
    { kind: 'tubes', material: 'root', channel: 2, paths: [[[VX, FLOOR, 0], [VX + 0.15, -0.8, 0.05], [VX - 0.1, 0.4, 0.1], [VX + 0.05, 1.4, 0.1]], ...[0, 1, 2].map(tendril)], thick: 0.05, g: 260 },
    cloud('leaf', [VX, 0.9, 0.1], [1.6, 1.0, 0.5], { g: 260, k: 0.8 }),
    { kind: 'spheres', material: 'gold', channel: 2, points: [[VX - 0.5, 0.5, 0.35], [VX + 0.45, 0.3, 0.35], [VX + 0.1, 1.0, 0.4]], radius: 0.13, g: 60 },
    // the ladder: two thread backbones, base letters paired across
    { kind: 'tubes', material: 'thread', channel: 2, paths: [[[ladderX - 0.75, 1.5, 0], [ladderX - 0.75, -1.4, 0]], [[ladderX + 0.75, 1.5, 0], [ladderX + 0.75, -1.4, 0]]], thick: 0.035, g: 120, to: 1 },
    ...[...STRAND].flatMap((b, i) => { const y = 1.3 - i * 0.37; return [
      { kind: 'text', text: b, pos: [ladderX - 0.45, y, 0.14], height: 0.3, material: 'gold', channel: 3, to: 1 },
      { kind: 'text', text: PARTNER[i], pos: [ladderX + 0.45, y, 0.14], height: 0.3, material: 'chalk', channel: 3, to: 1 },
      { kind: 'bar', material: 'brass', channel: 2, a: [ladderX - 0.25, y, 0], b: [ladderX + 0.25, y, 0], thick: 0.02, g: 12, to: 1 }]; }),
    // the loop of molecular biology, and the line between fancy and fact
    ...board([0.5, 1.2, 0], ['DNA'], { h: 0.32, mat: 'iron', ink: 'gold', pad: 0.4, g: 100, from: 1 }),
    ...board([2.6, -0.1, 0], ['RNA'], { h: 0.32, mat: 'iron', ink: 'gold', pad: 0.4, g: 100, from: 1 }),
    ...board([0.5, -1.3, 0], ['protein'], { h: 0.32, mat: 'iron', ink: 'gold', pad: 0.4, g: 100, from: 1 }),
    { kind: 'tubes', smooth: SMOOTH_VINE, material: 'brass', channel: 2, paths: [[[1.33, 0.95, 0], [2.3, 0.3, 0]], [[2.3, -0.5, 0], [1.4, -1.1, 0]], [[-0.1, -0.91, 0], [-0.35, 0.1, 0], [-0.05, 0.81, 0]]], thick: 0.03, g: 120, from: 1 },
    { kind: 'bar', material: 'chalk', channel: 2, a: [-3.9, FLOOR + 0.05, 1.0], b: [3.9, FLOOR + 0.05, 1.0], thick: 0.03, g: 60, from: 1, alpha: win(l, 22, 23) },
  ];
}

// ---- scene 2: ice that melts, iron that does not -------------------------------------------------------------------------
function ice(l) {
  const melt = Math.min(1, Math.max(0, (l - 7) / 7)); const melt2 = Math.min(1, Math.max(0, (l - 25) / 5));
  const h = 1.8 * (1 - 0.8 * melt);
  return [
    { kind: 'slab', material: 'wax', channel: 1, pos: [0, FLOOR - 0.12, 0], size: [8.0, 0.24, 2.6], tint: '#b7a77a', g: 260 },
    // the block of ice with its two slots, in the master's brass tray
    { kind: 'bowl', material: 'brass', channel: 1, pos: [-2.2, -1.2, 0], radius: 1.3, depth: 0.3, g: 140, to: 1 },
    { id: 'ice-block', kind: 'slab', material: 'ice', channel: 2, pos: [-2.2, -1.2 + h / 2 - 0.1, 0], size: [2.0, h, 1.0], alpha: 1 - 0.85 * melt, g: 260, to: 1 },
    { id: 'ice-yes', kind: 'text', text: 'yes', pos: [-2.7, -0.45, 0.65], height: 0.4, material: 'ice', channel: 3, alpha: 1 - melt, grains: false, to: 1 },
    { id: 'ice-no', kind: 'text', text: 'no', pos: [-1.7, -0.45, 0.65], height: 0.4, material: 'ice', channel: 3, alpha: 1 - melt, grains: false, to: 1 },
    { id: 'pool', kind: 'water', material: 'water', channel: 2, pos: [-2.2, -1.25, 0], radius: 1.2 * Math.max(0.05, melt), g: 200, to: 1 },
    // the MIU question stays on iron
    ...board([1.8, 0.0, 0], ['Is MU a theorem?', 'no: the count of I', 'is never 0 mod 3'], { h: 0.26, mat: 'iron', ink: 'gold', pad: 0.4, g: 200, to: 1, alpha: win(l, 15.2, 16.2) }),
    // a second block: "attach to nothing", melting its own words; a path that strays and comes nearer
    { id: 'ice2', kind: 'slab', material: 'ice', channel: 2, pos: [-1.6, -0.6, 0], size: [3.0, 1.0 * (1 - 0.7 * melt2), 0.6], alpha: 1 - 0.8 * melt2, g: 260, from: 1 },
    { id: 'ice2-t', kind: 'text', text: 'attach to nothing', pos: [-1.6, -0.6, 0.45], height: 0.28, font: 'serif', material: 'ice', channel: 3, alpha: 1 - melt2, grains: false, from: 1 },
    trail('sand', Array.from({ length: 24 }, (_, i) => { const u = i / 23; const r = 2.0 * (1 - 0.8 * u); const a = u * 3.2 * Math.PI; return [1.8 + r * Math.cos(a) * 0.8, FLOOR + 0.05, 0.2 + r * Math.sin(a) * 0.4]; }), { g: 500, from: 1 }),
    { kind: 'spheres', material: 'gold', channel: 2, points: [[1.8, FLOOR + 0.2, 0.2]], radius: 0.14, g: 40, from: 1 },
  ];
}

// ---- scene 3: the orchard and the funnel -------------------------------------------------------------------------------------
const S = 0.72;
const treeAt = ([i, j]) => [i * S, -j * S - 0.4];
function orchard(l) {
  return [
    cloud('sand', [0, FLOOR, -1.8], [7.2, 0.04, 4.0], { g: 500, k: 0.5, to: 1 }),
    { kind: 'tubes', material: 'root', channel: 2, paths: TREES.map((t) => { const [x, z] = treeAt(t); return [[x, FLOOR, z], [x, -1.05, z]]; }), thick: 0.05, g: 500, to: 1 },
    { kind: 'cloud', material: 'leaf', body: false, g: 1400, k: 0.9, to: 1, points: (j) => { const [x, z] = treeAt(TREES[j % TREES.length]); const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; const w = (j * 0.5698403) % 1; return [x + (u - 0.5) * 0.4, -0.95 + v * 0.35, z + (w - 0.5) * 0.4]; } },
    { kind: 'disc', material: 'stone', channel: 1, pos: [0, FLOOR + 0.02, 0.2], radius: 0.5, thick: 0.15, rot: [Math.PI / 2, 0, 0], g: 80, to: 1 },
    // the two cards and the funnel that moves the question to a new domain
    ...board([-0.9, 1.55, 0], ['K: this mind is Buddha'], { h: 0.22, mat: 'stone', ink: 'gold', pad: 0.3, g: 140, from: 1 }),
    ...board([-0.9, 0.85, 0], ['~K: this mind is not Buddha'], { h: 0.22, mat: 'stone', ink: 'chalk', pad: 0.3, g: 140, from: 1 }),
    { kind: 'bowl', material: 'brass', channel: 1, pos: [2.7, 0.75, 0], radius: 0.7, depth: 0.6, g: 160, from: 1 },
    { kind: 'bar', material: 'brass', channel: 1, a: [2.7, 0.2, 0], b: [2.7, -0.5, 0], thick: 0.1, g: 60, from: 1 },
    ...board([0.6, -0.9, 0.2], ['string → count of I: a test'], { h: 0.22, mat: 'iron', ink: 'gold', pad: 0.3, g: 140, from: 1 }),
    ...board([0.4, -1.5, 0.6], ['string → theorem of TNT: no test yet'], { h: 0.2, mat: 'iron', ink: 'chalk', pad: 0.3, g: 140, from: 1, alpha: win(l, 26, 27) }),
  ];
}

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({vine: [[0, [-0.22, 0.97, -0.07], 8], [5.8, [0.1, -0.29, -0.02], 8]], ice: [[0, [-0.32, 0.52, -0.08], 7.4], [6, [-0.09, -1.07, 0.1], 7.4], [26.2, [0.11, -1.6, 0.39], 7.4]], orchard: [[0, [-0.57, -0.25, -2.26], 6.51], [5.4, [-0.01, -1.56, -2.32], 6.04], [17.1, [0.26, -0.13, 0.24], 7.15]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep12d7',
  title: 'A Mu Offering I: the dream and the question',
  scenes: [
    {
      id: 'vine', dur: 30, title: 'The dream of the double helix',
      beats: [
        { at: 0.5, say: 'After a lecture on the genetic code, a dozing friend hears names as bases.' },
        { at: 5.0, say: 'A pairs only with T, C only with G: two partners on two backbones.' },
        { at: 10.0, say: 'Copies of himself inside his DNA, holding tinier copies: a dream regress.' },
        { at: 14.6, say: 'The real loop: DNA makes RNA, RNA makes protein, protein works on DNA.' },
        { at: 19.4, say: 'Eno heard as Zeno: the puns rehearse reading one thing as another.' },
        { at: 24.0, say: 'Fancy and fact must be kept apart, as a system from its meaning.' },
      ],
      camera: [at(1, [-0.4, 0.3, 9.4], [-0.3, -0.1, 0], 8.0), at(14, [0.4, 0.4, 9.0], [0.4, -0.1, 0], 8.0), at(30, [0, 0.6, 9.6], [0.2, -0.3, 0], 8.2)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 13.8, dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'ice', dur: 32, title: 'Unasking',
      beats: [
        { at: 0.5, say: 'Figure: does a dog have Buddha-nature? Ground: Joshu said MU.' },
        { at: 5.2, say: 'MU unasks the question: neither the slot yes nor the slot no fits.' },
        { at: 10.0, say: `Twenty questions: ${count('yes')} yes, ${count('no')} no, ${count('unask')} resting on something false.` },
        { at: 15.4, say: 'Is MU a theorem of MIU? Not unasked: a definite no.' },
        { at: 20.2, say: 'Nonattachment, even to nonattachment: a rule that bends back onto itself.' },
        { at: 25.4, say: 'Approach by any path, and stray from it as you come near.' },
      ],
      camera: [at(1, [-0.4, 0.6, 9.2], [-0.4, -0.4, 0], 7.4), at(16, [0.3, 0.8, 9.0], [0.2, -0.4, 0], 7.4), at(32, [0, 1.6, 8.8], [0, -0.8, 0], 7.4)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 19.6, dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'orchard', dur: 34, title: 'The orchard and the funnel',
      beats: [
        { at: 0.5, say: 'From the road, an orchard\'s trunks stand anywhere.' },
        { at: 4.6, say: `From the mound, ${HIDDEN.length} of ${TREES.length} trees hide behind nearer ones: avenues appear.` },
        { at: 10.2, say: 'The same trees, reordered by a viewpoint, show what was hidden.' },
        { at: 15.0, say: 'Two Baso koans: K and not K. Only one, says the master, is genuine.' },
        { at: 20.2, say: 'His test: fold the koan into string, then ask if it has Buddha-nature.' },
        { at: 25.6, say: 'A new domain helps only with a test: MIU gained one, the I-count.' },
        { at: 30.4, say: 'For Buddha-nature, as for TNT, no such test is in sight.' },
      ],
      camera: [at(1, [3.6, 0.2, 3.2], [-0.6, -1.0, -1.8], 6.6), at(9, [0.6, -1.0, 1.6], [0, -1.15, -2.4], 6.0), at(13, [0.0, -1.05, 1.3], [0, -1.1, -2.6], 6.0), at(16, [0.2, 0.4, 8.6], [0.4, 0.1, 0], 8.4), at(34, [0, 0.5, 9.0], [0.4, 0.0, 0], 8.6)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.4, stagger: 0.4 }, { at: 14.4, dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
  ],
}, PHONE));

// ---- what holds it up (ep12-stand-d.js): rods under the ladder's backbones and a spine behind its rungs, rods behind the three
// boards of the loop, a pin under the tray, legs under the iron board, rods under the melting block, legs under the cards,
// the funnel's spout on a rod
const fixVine = (ps) => { const m = byId(ps); const out = [...ps]; const lad = m.get('vine5');
  if (lad) out.push(...[0.75, 2.25].map((x, k) => rod(`vine-ladder-foot${k}`, [x, -1.4, 0], lad)), rod('vine-ladder-spine', [1.5, 1.3, -0.045], lad));
  [['vine30', 'dna'], ['vine32', 'rna'], ['vine34', 'protein']].forEach(([k, n]) => { const b = m.get(k); if (b) out.push(...[-0.62, 0.62].map((dx, j) => behind(`vine-${n}-rod${j}`, b, b.pos[0] + dx))); });
  return out; };
const fixIce = (ps, l) => { const m = byId(ps); const out = [...ps];
  if (m.has('ice1')) out.push(pin('ice-tray', m.get('ice1'), { x: -2.2, z: 0, up: 0.01, thick: 0.03 }));
  if (m.has('ice6')) out.push(...legs('ice-board', m.get('ice6'), { back: true, spread: 0.36 }));
  const b2 = m.get('ice2'); if (b2) { const bot = b2.pos[1] - b2.size[1] / 2; out.push(...[-2.6, -0.6].map((x, k) => rod(`ice-block2-rod${k}`, [x, bot + 0.004, 0], b2))); }
  return out; };
const fixOrchard = (ps) => { const m = byId(ps); const out = [...ps];
  for (const [k, n] of [['orchard4', 'k'], ['orchard6', 'notk']]) if (m.has(k)) out.push(...legs(`orchard-card-${n}`, m.get(k), { back: true, spread: n === 'k' ? 0.42 : 0.3 }));
  if (m.has('orchard9')) out.push(rod('orchard-funnel-rod', [2.7, -0.49, 0], m.get('orchard9'), { thick: 0.03 }));
  for (const [k, n] of [['orchard10', 'test'], ['orchard12', 'notest']]) if (m.has(k)) out.push(...legs(`orchard-board-${n}`, m.get(k), { spread: 0.4 }));
  return out; };

const SETS0 = {
  vine: set('vine', vine, (l, end) => [
    lab('pair', 'A–T and C–G only: each strand fixes the other', [1.5, 1.95, 0], { tone: 'gold', size: 'sm', alpha: win(l, 5.4, 6.2, 13.2, 13.6) }),
    lab('loop', `found by search: ${CYCLE.join(' → ')}`, [1.2, 2.0, 0], { tone: 'gold', size: 'sm', alpha: win(l, 15.2, 16.0) * end(0) }),
    lab('dream', 'fancy: a tiny friend inside each base (no such edge)', [-1.2, FLOOR + 0.35, 1.3], { tone: 'dim', size: 'sm', alpha: win(l, 23, 24) * end(0) }),
    lab('brk', 'the vine has no code; a cell\'s root spells its fruit', [-2.2, -2.3, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 26.5, 27.3) * end(0) }),
  ]),
  ice: set('ice', ice, (l, end) => [
    lab('tab', `yes ${count('yes')} · no ${count('no')} · unask ${count('unask')}`, [-2.2, 0.75, 0], { tone: 'gold', alpha: win(l, 10.4, 11.2, 19.0, 19.6) }),
    lab('ex', 'unasked: which prime lies between 24 and 28? (none does)', [-0.4, 1.7, 0], { tone: 'light', size: 'sm', alpha: win(l, 12, 12.8, 19.0, 19.6) }),
    lab('brk', 'the MIU question does not melt: MU is no universal escape', [0.6, -2.3, 1.0], { tone: 'dim', size: 'sm', alpha: win(l, 16, 16.8, 19.0, 19.6) }),
  ]),
  orchard: set('orchard', orchard, (l, end) => [
    lab('road', `from the road: ${ROADSIDE.length} trees hidden`, [2.2, -0.4, -0.6], { tone: 'light', size: 'sm', alpha: win(l, 1.5, 2.3, 4.2, 4.6) }),
    lab('mound', `from the mound: ${TREES.length - HIDDEN.length} sight lines for ${TREES.length} trees`, [0, -0.5, -2.4], { tone: 'gold', size: 'sm', alpha: win(l, 6, 6.8, 13.4, 13.8) }),
    lab('tt', 'K and ~K: exactly one true in each row; both, never', [-0.9, 2.05, 0], { tone: 'light', size: 'xs', alpha: win(l, 16, 16.8) * end(0) }),
    lab('brk', 'from another mound the rows never align: a change of domain promises nothing', [0, 2.45, 0], { tone: 'dim', size: 'xs', alpha: win(l, 30.6, 31.4) * end(0) }),
  ]),
};
const SETS = { vine: stood(SETS0.vine, fixVine), ice: stood(SETS0.ice, fixIce), orchard: stood(SETS0.orchard, fixOrchard) };

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The night garden', anchors: Object.freeze([
  Object.freeze({ noun: 'vine', shares: 'climbs, fruits and turns back to its own root' }),
  Object.freeze({ noun: 'ice', shares: 'a carved question that melts away in the hand' }),
  Object.freeze({ noun: 'chalk', shares: 'a drawn line that keeps two fields apart' }),
  Object.freeze({ noun: 'trunk', shares: 'stands at its place; rows show only from one spot' }),
  Object.freeze({ noun: 'funnel', shares: 'moves what goes in to a narrower place below' }),
]) });
export const CAST = Object.freeze([
  part('the loop of molecular biology', 'vine', 'root', 'vine', 'DNA codes for proteins that act back on DNA', 'a vine whose tendrils come down to its own root', 'zen.loop',
    'the vine has no code; a cell\'s root spells the fruit it grows'),
  part('fancy against fact', 'chalk', 'chalk', 'vine', 'a formal system kept apart from its interpretation', 'a chalk line across the floor between the dream and the loop', 'zen.loop',
    'a line on a floor is drawn once; the discipline must be kept at every step'),
  part('unasking', 'ice', 'ice', 'ice', 'MU rejects the frame of a question with a false presupposition', 'a block carved yes and no that melts', 'zen.unask',
    'ice melts by itself; MU is a deliberate act, and the MIU question does not melt'),
  part('a change of viewpoint', 'trunk', 'root', 'orchard', 'the same information reordered shows what was hidden', 'trunks on a lattice that line up from a lattice mound', 'zen.orchard',
    'an orchard\'s order is planted and visible from some spot; Buddha-nature may stay hidden from all'),
  part('reducing one question to another', 'funnel', 'brass', 'orchard', 'moving a decision problem into a new domain', 'a brass funnel from strings to a count', 'zen.reduce',
    'the funnel never jams; a reduction can land on a question no one can decide'),
]);

const STRANDS = Array.from({ length: 20 }, (_, k) => Array.from({ length: 4 + (k % 7) }, (_, i) => 'ATCG'[(k * 7 + i * 3 + (i * i) % 5) % 4]).join(''));
export const PROOFS = Object.freeze({
  'zen.loop': P('over all four bases and 20 strands, pairing is A-T and C-G and complementing twice gives the strand back; search finds DNA → RNA → protein → DNA, and the dream\'s tiny copy is no node of the loop', () => {
    let cases = 0;
    for (const b of 'ATCG') { cases += 1; if (PAIR[PAIR[b]] !== b || !['AT', 'TA', 'CG', 'GC'].includes(b + PAIR[b])) return fail(cases, b); }
    for (const s of STRANDS) { cases += 1; if (complement(complement(s)) !== s) return fail(cases, s); }
    cases += 1; if (CYCLE.join() !== 'DNA,RNA,protein,DNA' || 'tiny copy' in LOOP) return fail(cases, 'the loop');
    return { ok: true, cases };
  }),
  'zen.unask': P('twenty questions: each unasked one rests on a presupposition computed false; each answered one is computed; MU is answered no and every MIU answer agrees with a breadth-first search of seven steps where it finds the string', () => every(QUESTIONS, (q) => {
    const v = classify(q); if (v === 'unask') return (q.presupposes && !q.presupposes()) || 'presupposition';
    const m = /(M[IU]+) a theorem/.exec(q.q); if (m) { const s = m[1]; if (s === 'MU' && v !== 'no') return 'MU'; if (bySearch(s) === 'yes' && v !== 'yes') return 'search'; if (v === 'yes' && miu.countI(s) % 3 === 0) return 'count'; }
    return true;
  })),
  'zen.orchard': P('for orchards of radius 1 to 5, the trees hidden from the lattice mound are exactly those whose coordinates share a factor, and from a roadside point off the lattice none is hidden', () => {
    let cases = 0;
    for (let r = 1; r <= 5; r += 1) {
      const t = orchardTrees(r); const h = new Set(hiddenFrom(t, [0, 0]).map(String));
      for (const p of t) { cases += 1; if (h.has(String(p)) !== (gcd(p[0], p[1]) > 1)) return fail(cases, String(p)); }
      cases += 1; if (hiddenFrom(t, [0.37, -0.21]).length) return fail(cases, `roadside ${r}`);
    }
    return { ok: true, cases };
  }),
  'zen.reduce': P('for 20 strings the count-of-I test never contradicts a seven-step search: whatever the search finds the test passes, and nothing the test refuses is ever found', () => every(REDUCED, ({ test, search }) => (search === 'yes' ? test : true) || 'test refused a found string')),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Zen; The Gateless Barrier; Nucleic acid double helix; Central dogma of molecular biology, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/The_Gateless_Barrier',
  note: 'A deep dive planned for a Zen station that has no episode, hosted on episode 12 and branching from "The lock of MU". Koans are retold, never quoted; the vine, ice and orchard are our own pictures; every pairing, verdict, hidden tree and test is computed.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
