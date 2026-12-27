/**
 * Film gf04, deep dive 2: "Three keys called complete" (plan: coverage/s1.json gf04d2, cluster ch04.F). It branches from the
 * scene "beyond". The plan's one scene `keys` is split into three film scenes:
 *   keys    semantic completeness (H has it) against negation completeness (logic proves neither p nor ¬p)  (ch04.F.1)
 *   godel   Gödel 1929 and 1931 reconciled: G holds in the standard numbers, fails in a nonstandard model    (ch04.F.2)
 *           (external facts, labelled with their open source; proved at gf10 and gf20)
 *   ring    functional completeness ({¬, →} reach all 16; {∧, ∨} never ¬), unrelated uses, GEB's geometry  (ch04.F.3)
 * Every number is computed (js/core/gebf/hilbert.js, gf04-cinema.js, normal.js, js/core/geb/logic.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { at as cam } from '../../../episodes/ep01-parts.js';
import { set, lab, win, ease, txt, words, floor, standingBoard, key, door, frame, legs, post, shelf, plinth, FLOOR_Y } from './gf04-kit.js';
import * as V from './gf04-values.js';
import { PROOFS } from './gf04-rigor.js';
import { phoned, cuts, fr } from './gf04-play.js';

export { PROOFS };
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });

export const PLAY = Object.freeze({
  id: 'gf04d2',
  title: 'Three keys called "complete"',
  scenes: [
    {
      id: 'keys', dur: 30, title: 'Three keys, three doors',
      beats: [
        { at: 0.4, say: 'Three keys on one ring, all stamped complete. They open different doors.' },
        { at: 4.6, say: 'Semantic completeness: every valid formula is provable. H has it.' },
        { at: 8.8, say: 'Negation completeness of a theory: it proves A or ¬A, for every A.', concept: 'negation-completeness' },
        { at: 13.0, say: `Logic's key fails that door: p is true on ${V.P_ROWS} row, ¬p on ${V.NP_ROWS}.` },
        { at: 17.2, say: 'So neither p nor ¬p is a theorem. No defect: logic serves every valuation.' },
        { at: 21.6, say: 'A theory of one structure, like arithmetic, should decide everything.' },
        { at: 25.8, say: 'There, leaving a sentence undecided is news.' },
      ],
      camera: phoned([cam(0, [0.0, 1.4, 11.6], [0.0, 0.6, 0], 11), cam(28.4, [0.3, 1.4, 11.2], [0.1, 0.6, 0], 11)], cuts([[0, fr([0, 0, 0], 10.0)], [5.3, fr([-3.4, -0.3, 0], 4.4)], [9.5, fr([0.4, -0.3, 0], 4.0)]])),
      shots: [{ at: 0.4, ...first }, step(13.0)],
    },
    {
      id: 'godel', dur: 26, title: '1929 and 1931',
      beats: [
        { at: 0.4, say: 'Gödel, 1929: first-order logic proves what holds in all models.' },
        { at: 4.6, say: 'Gödel, 1931: a consistent, listable theory with enough arithmetic leaves something undecided.' },
        { at: 9.0, say: 'No clash: the two theorems speak of different completeness.' },
        { at: 13.2, say: 'G is true in the standard numbers, false in some nonstandard model.' },
        { at: 17.4, say: 'Not true in all models: its unprovability is what completeness predicts.' },
        { at: 21.6, say: 'Proved at gf10 and gf20; here only the two words are untangled.' },
      ],
      camera: phoned([cam(0, [0.0, 1.2, 11.2], [0.0, 0.4, 0], 10.5), cam(24.4, [0.2, 1.2, 10.8], [0.1, 0.4, 0], 10.5)], cuts([[0, fr([0.4, 0.4, 0], 8.6)], [13.9, fr([1.0, -0.3, 0], 8.6)]])),
      shots: [{ at: 0.4, ...first }, step(13.2)],
    },
    {
      id: 'ring', dur: 30, title: 'The third key and a fourth that hangs apart',
      beats: [
        { at: 0.4, say: 'The third key: functional completeness of a set of connectives.' },
        { at: 4.6, say: `{¬, →} reach all ${V.NEGIMP.size} truth functions of two atoms.` },
        { at: 8.8, say: '{∧, ∨} cannot: every such formula is true when all atoms are true.' },
        { at: 13.0, say: 'A fourth key hangs apart: complete reals, NP-complete. Unrelated words.' },
        { at: 17.4, say: 'GEB\'s geometry station means a theory deciding every sentence: negation completeness.' },
        { at: 22.0, say: 'Euclid\'s first four postulates decide neither the fifth nor its negation (gf09).' },
        { at: 26.4, say: 'Same word, three mechanisms. Ask which door before turning the key.' },
      ],
      camera: phoned([cam(0, [0.0, 1.2, 11.4], [0.0, 0.4, 0], 11), cam(28.4, [0.3, 1.2, 11.0], [0.1, 0.4, 0], 11)], cuts([[0, fr([0.3, 0, 0], 9.4)], [5.3, fr([-2.15, 0.1, 0], 4.6)], [13.7, fr([3.0, 0.6, 0], 4.6)], [18.1, fr([-2.15, 0.1, 0], 4.6)], [27.1, fr([3.0, 0.6, 0], 4.6)]])),
      shots: [{ at: 0.4, ...first }, step(13.0)],
    },
    {
      id: 'coda', dur: 12, title: 'Back through the mill\'s door',
      beats: [
        { at: 0.4, say: 'Back through the mill\'s door: H is complete in the first sense only.' },
        { at: 5.6, say: 'Next station: gf05, sets, functions and isomorphism.' },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 10.4], [0.0, 0.3, 0], 9.5), cam(11, [0.2, 1.2, 10.8], [0.0, 0.3, 0], 9.5)], cuts([[0, fr([0, -0.2, 0], 5.0)]])),
      shots: [{ at: 0.4, ...first }],
    },
  ],
});

export const INDEX = indexOf(PLAY);

// ================================================ keys ===================================================================
const DOORS = [[-2.2, ['every valid formula', 'is provable']], [0.6, ['every sentence:', 'A or ¬A provable']], [3.4, ['every truth function', 'is written']]];
const RING = [-4.6, 1.6, 0.2];
/** Where key one is at local l: on the ring, then at door one (4.6), then at door two (13.0). */
function keyOne(l) {
  const atRing = [RING[0] + 0.15, RING[1] - 0.4, 0.3]; const atDoor = (k) => [DOORS[k][0] - 1.35, FLOOR_Y + 1.1, -0.31];
  const u1 = ease((l - 4.8) / 1.6); const u2 = ease((l - 13.2) / 1.8); const u3 = ease((l - 17.4) / 1.4);
  const a = atRing.map((v, d) => v + (atDoor(0)[d] - v) * u1); const b = a.map((v, d) => v + (atDoor(1)[d] - v) * u2);
  return b.map((v, d) => v + (atRing[d] - v) * u3);
}
const keyMoving = (l) => [[4.8, 1.6], [13.2, 1.8], [17.4, 1.4]].some(([t, d]) => l > t && l < t + d);
const keys = set('ke', (l) => [
  floor('ke-floor'),
  post('ke-nailp', [RING[0], RING[1] + 0.4, -0.38], { thick: 0.06 }),
  { id: 'ke-nail', kind: 'bar', material: 'iron', channel: 1, a: [RING[0], RING[1] + 0.4, -0.3], b: [RING[0], RING[1] + 0.4, 0.3], thick: 0.04, g: 20 },
  { id: 'ke-ring', kind: 'band', material: 'gold', channel: 1, path: Array.from({ length: 25 }, (_, k) => [RING[0] + 0.35 * Math.cos((k / 24) * 2 * Math.PI), RING[1] + 0.35 * Math.sin((k / 24) * 2 * Math.PI), RING[2]]), width: 0.05, closed: true, g: 60 },
  ...key('ke-k1', keyOne(l), { L: 0.9 }).map((p) => (keyMoving(l) ? { ...p, float: 'carried between the ring and a lock' } : p)),
  ...[1, 2].flatMap((k) => key(`ke-k${k + 1}`, [RING[0] - 0.1 + 0.18 * k, RING[1] - 0.45 - 0.08 * k, 0.25 + 0.05 * k], { L: 0.8 })),
  ...DOORS.flatMap(([x, words], k) => door(`ke-d${k}`, [x, FLOOR_Y, -0.4], words, k === 0 ? win(l, 6.4, 8.4) * (1 - win(l, 12.0, 13.0)) : 0, { w: 1.5, H: 2.1, ph: 0.15 })),
  ...standingBoard('ke-p1', [-0.6, -1.05, 0.6], [['p', true]], true, { w: 1.3, H: 0.8, from: 1 }),
  ...standingBoard('ke-p0', [1.8, -1.05, 0.6], [['p', false]], false, { w: 1.3, H: 0.8, from: 1 }),
], (l, end) => [
  lab('k1', 'key 1: semantic completeness', [RING[0], RING[1] + 0.85, 0.4], { tone: 'gold', size: 'xs', alpha: end(1.2) }),
  lab('open', 'H: tautologies are theorems', [-2.2, 1.3, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 7.0, 7.6, 12.0, 12.4) }),
  lab('shut', 'shut: neither p nor ¬p is a theorem', [0.6, 1.3, 0.6], { tone: 'ember', size: 'xs', alpha: end(15.2) }),
]);

// ================================================ godel ==================================================================
const stoneRow = (x0, n, y, gap = 0.36) => Array.from({ length: n }, (_, i) => [x0 + i * gap, y, 0]);
const godel = set('go', (l) => [
  floor('go-floor'),
  ...words([-2.6, 1.7, -0.4], ['1929  completeness', 'true in every model', '  ⟹  provable'], { h: 0.2, ink: 'chalk', inks: ['gold', 'chalk', 'chalk'] }),
  ...words([2.6, 1.7, -0.4], ['1931  incompleteness', 'consistent, listable, arithmetic', '  ⟹  some sentence undecided'], { h: 0.2, ink: 'chalk', inks: ['gold', 'chalk', 'chalk'] }),
  ...shelf('go-sh0', -4.7, -0.15, -0.12),
  ...shelf('go-sh1', -4.7, 3.95, -1.12, { from: 1 }),
  { id: 'go-std', kind: 'spheres', material: 'stone', channel: 2, points: stoneRow(-4.4, 12, 0.0), radius: 0.12, g: 200, tint: '#d8d0c2' },
  { id: 'go-ns1', kind: 'spheres', material: 'stone', channel: 2, points: stoneRow(-4.4, 12, -1.0), radius: 0.12, g: 200, tint: '#d8d0c2', from: 1 },
  { id: 'go-ns2', kind: 'spheres', material: 'gold', channel: 1, points: stoneRow(1.6, 7, -1.0, 0.36), radius: 0.12, g: 160, from: 1 },
  { ...txt('G true', [3.8, 0.0, 0.2], { h: 0.24, ink: 'gold' }), id: 'go-gt' },
  { ...txt('G false', [4.6, -1.0, 0.2], { h: 0.24, ink: 'rust', from: 1 }), id: 'go-gf' },
], (l, end) => [
  lab('std', 'the standard numbers 0, 1, 2, …', [-2.4, 0.4, 0.4], { tone: 'light', size: 'xs', alpha: end(13.4) }),
  lab('ns', 'a nonstandard model: more after all of them', [0.6, -1.45, 0.4], { tone: 'light', size: 'xs', alpha: end(13.8) }),
  lab('ext', 'external: SEP, Gödel\'s Incompleteness Theorems', [0, -2.2, 0.6], { tone: 'dim', size: 'xs', alpha: end(1.2) }),
]);

// ================================================ ring ===================================================================
const grid = (cx, cy, codes, id, o = {}) => {
  const pts = []; const lit = []; for (let c = 0; c < 16; c += 1) { const p = [cx + ((c % 4) - 1.5) * 0.34, cy + (1.5 - Math.floor(c / 4)) * 0.34, 0.15]; (codes.has(c) ? lit : pts).push(p); }
  return [
    ...(lit.length ? [{ id: `${id}-on`, kind: 'spheres', material: 'glass', channel: 2, points: lit, radius: 0.11, g: 120, tint: '#ffd36b', ...o }] : []),
    ...(pts.length ? [{ id: `${id}-off`, kind: 'spheres', material: 'glass', channel: 2, points: pts, radius: 0.11, g: 120, tint: '#3a3f46', ...o }] : []),
    { id: `${id}-pl`, kind: 'slab', material: 'iron', channel: 1, pos: [cx, cy, 0], size: [1.6, 1.6, 0.1], g: 80, tint: '#3d434b', ...o },
    ...legs(`${id}-leg`, [cx, cy, 0], 1.6, 1.6, o),
    ...frame([cx, cy, 0.06], 1.66, 1.66, { thick: 0.03, ...o }).map((p, k) => ({ ...p, id: `${id}-fr${k}` })),
  ];
};
// normal.andOrClosure indexes a table by mask (bit 0: p true, bit 1: q true); tableCode by logic.assignments' row k
// (p true on rows 0, 1; q true on rows 0, 2): the same lamps, read in one order.
const maskOfRow = (k) => ((k >> 1) === 0 ? 1 : 0) | ((k & 1) === 0 ? 2 : 0);
const andOrCodes = new Set(V.ANDOR.map((t) => [0, 1, 2, 3].reduce((c, k) => c | (t[maskOfRow(k)] ? 1 << k : 0), 0)));
const ring = set('ri', (l) => [
  floor('ri-floor'),
  ...grid(-3.4, 1.0, new Set([...V.NEGIMP.keys()]), 'ri-ni'),
  ...grid(-0.9, 1.0, andOrCodes, 'ri-ao'),
  ...key('ri-k4', [1.0, -1.0, 0.2], { L: 0.8, tint: '#8a7d68', from: 1 }),
  plinth('ri-k4p', 1.4, -1.17, { w: 1.2, z: 0.2, from: 1 }),
  ...words([2.9, 1.2, -0.4], ['{¬, →}: all 16', `{∧, ∨}: ${andOrCodes.size}, all true on T, T`, 'no ¬ from ∧, ∨'], { h: 0.2, ink: 'chalk', inks: ['gold', 'chalk', 'chalk'] }),
  ...words([2.9, -1.0 + 0.0, -0.4].map((v, d) => (d === 0 ? v + 0.9 : v)), ['reals, NP: unrelated'], { h: 0.18, ink: 'chalk', from: 1 }),
], (l, end) => [
  lab('a', '{¬, →}', [-3.4, 2.05, 0.3], { tone: 'gold', size: 'sm', alpha: end(4.8) }),
  lab('b', '{∧, ∨}', [-0.9, 2.05, 0.3], { tone: 'light', size: 'sm', alpha: end(9.0) }),
  lab('geo', 'GEB: cinema.html#ep04 (geometry)', [-2.2, -0.8, 0.5], { tone: 'gold', size: 'xs', alpha: end(17.6) }),
  lab('euc', 'four postulates: fifth undecided (gf09)', [-2.2, -1.3, 0.5], { tone: 'dim', size: 'xs', alpha: end(22.2) }),
]);

const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...door('cd-d', [0, FLOOR_Y, -0.4], ['the mill'], 1 - win(l, 1.0, 4.0), { w: 1.6, H: 2.4 }),
  ...words([0, -0.5, 0.6], ['complete: every tautology proved', 'next: gf05 sets'], { h: 0.2, ink: 'chalk', inks: ['gold', 'chalk'] }),
]);

const SETS = { keys, godel, ring, coda };

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: semantic, negation and functional completeness; the 1929 and 1931 theorems as stated in the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems"',
  href: 'https://plato.stanford.edu/entries/goedel-incompleteness/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The tables and the 16 truth functions are computed by js/core/gebf/gf04-cinema.js and normal.js; Gödel\'s two theorems are external facts, labelled on screen and proved at gf10 and gf20.',
});

/** Our own anchor for this dive (held to the palette's rules: a concrete noun in the lexicon that says what it shares). */
export const ANCHORS = Object.freeze({ domain: 'Timber', anchors: Object.freeze([Object.freeze({ noun: 'door', shares: 'a passage a key opens only when it fits' })]) });

export const CAST = Object.freeze([
  part('meanings of completeness', 'key ring', 'gold', 'keys',
    'three notions called complete; logic\'s own key fails negation completeness: neither p nor ¬p is a theorem', 'a gold ring of keys stamped complete, key one shut out by door two',
    'gf04d2.keys', 'The keys share a word, not a mechanism; a fourth unmarked key (complete reals, NP-complete) hangs apart, unrelated.'),
  part('what each completeness opens', 'door', 'wood', 'keys',
    'semantic completeness opens the door of valid formulas: every all-lit table has a checked derivation', 'a wooden door that swings open for key one and stays shut for the rest',
    'gf04d2.board', 'A door is open or shut once; the theorem is about every valid formula, infinitely many doors at once.'),
  part('functional completeness of {¬, →}', 'switchboard', 'brass', 'ring',
    'every one of the 16 truth functions of two atoms is the table of some formula in ¬ and →', 'a brass-framed board of 16 lamps, all lit',
    'gf04d2.switch', 'A board shows sixteen lamps for two atoms only; the theorem holds for every number of atoms.'),
  part('{∧, ∨} is not complete', 'switch', 'brass', 'ring',
    'every formula in ∧ and ∨ is true when all atoms are true, so ¬p is never built', 'a second board whose lamps for every table false on the all-true row stay dark',
    'gf04d2.door', 'Dark lamps look like a fault in the wiring; here they are a theorem about what ∧ and ∨ can never make.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
