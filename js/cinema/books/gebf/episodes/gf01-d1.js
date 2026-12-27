/**
 * Deep dive gf01d1, "Deciding and listing" (branches from gf01:mill; plan dive gf01d1, coverage/s1.json, questions ch01.D.1-3).
 * Words are our own, from docs/rebuild/gebf-study/phase3/ch01.md (cluster D). Every string and number drawn is computed by
 * js/core/geb/pq.js, js/core/gebf/formal.js and gf01-cinema.js.
 *
 *   pq      the pq-system: alphabet, axiom schema, one rule; a derivation of --p---q----- pressed by an iron stamp   [ladder]
 *   ladder  the decision theorem, both directions, one step per beat; two strings on a ladder of lengths          [ladder]
 *   climb   rules that never shorten bound the search; MIU climbs to six letters and falls to four                 [ladder]
 *   doors   listing all theorems; yes in finite time, no never; two lists decide; a door that may have no lantern   [doors]
 */
import { makeDive, indexOf, part, P as proof, fail } from '../../../dive-kit.js';
import { every, flame } from '../../../episodes/ep01-parts.js';
import { MIU, PQ, search, checkDerivation, successors, layers } from '../../../../core/gebf/formal.js';
import { parse, isTheorem, derivation } from '../../../../core/geb/pq.js';
import { listTheorems, listNonTheorems, twoListsDecide, lengthsAlong, alwaysLengthens, allStrings } from '../../../../core/gebf/gf01-cinema.js';
import { set, lab, win, txt, slate, tablet } from './gf01-kit.js';
import { ANCHORS } from './gf01-play.js';
import { words, afloat, legs, floor, one } from './gf01-sets.js';
import { FLOOR_Y } from './gf02-kit.js';
import { phonedAt } from '../../cmrb/episodes/c04-parts.js';

export { ANCHORS };

const YES = '--p---q-----'; const NO = '--p--q---';
const DER = derivation(YES);
const runs = (s) => { const t = parse(s); return [t.x, t.y, t.z]; };
/** The 30 test strings: hyphen runs 1..3 for x, y, z, and three malformed strings. */
export const TESTS = Object.freeze([...[1, 2, 3].flatMap((x) => [1, 2, 3].flatMap((y) => [1, 2, 3].map((z) => `${'-'.repeat(x)}p${'-'.repeat(y)}q${'-'.repeat(z)}`))), 'p-q--', '-pq-', '--q-p---']);
export const AGREE = TESTS.filter((s) => isTheorem(s) === Boolean(search(PQ, s, { maxLen: s.length }))).length;
export const CLIMB = Object.freeze(['MI', 'MII', 'MIIII', 'MIIIIU', 'MUIU']);
export const CLIMB_LEN = lengthsAlong(CLIMB);
export const NO_STEPS = twoListsDecide(NO).steps;
export const FIRST_YES = Object.freeze(listTheorems(PQ, 4, { maxLen: 12 }));
export const FIRST_NO = Object.freeze(listNonTheorems(4));

const SCREENPLAY = {
  id: 'gf01d1',
  title: 'Deciding and listing',
  scenes: [
    {
      id: 'pq', dur: 24, title: 'A system that only grows',
      beats: [
        { at: 0.4, say: 'A second system, pq: its letters are p, q and the hyphen.' },
        { at: 3.8, say: 'Axioms by schema: x p - q x-, for any run x of hyphens.' },
        { at: 7.6, say: 'One rule: from x p y q z, infer x p y- q z-.' },
        { at: 11.4, say: `From the axiom ${DER[0]}, two presses give ${YES}.` },
        { at: 15.0, say: 'Every press adds two hyphens: pq strings only ever grow.' },
        { at: 18.6, say: 'Can one test decide any string, without searching?' },
      ],
      camera: phonedAt([{ at: 0, pos: [-0.4, 0.5, 11.0], look: [-0.3, 0.3, 0], span: 10.2 }, { at: 24, pos: [0.2, 0.7, 10.6], look: [0, 0.2, 0], span: 10 }], [[0, [-3.0, 0.6, 0], 5.0], [12.1, [2.0, 0.6, 0], 5.0]]),
      shots: [{ at: 0.4, dur: 2.8, lift: 0.8, stagger: 0.5 }, { at: 11.4, dur: 0.9, stagger: 0.2 }, { at: 13.2, dur: 0.9, stagger: 0.2 }],
    },
    {
      id: 'ladder', dur: 34, title: 'Decided by counting',
      beats: [
        { at: 0.4, say: 'Claim: a pq string is a theorem exactly when |x| + |y| = |z|.', concept: 'decision procedure' },
        { at: 4.0, say: 'Only if: every axiom obeys it, since |x| + 1 = |x| + 1.' },
        { at: 7.6, say: 'The rule adds one to both sides, so the equation survives.' },
        { at: 11.2, say: 'By induction on derivations, every theorem obeys it.' },
        { at: 14.8, say: 'If: begin at the axiom with the same x.' },
        { at: 18.4, say: 'Press |y| − 1 times: the runs reach |y| and |z| together.' },
        { at: 22.0, say: 'That press yields exactly x p y q z. Proved both ways.' },
        { at: 25.6, say: `${YES} has runs ${runs(YES).join(', ')}: a theorem.` },
        { at: 28.6, say: `${NO} has runs ${runs(NO).join(', ')}: not a theorem.` },
        { at: 31.4, say: `All ${AGREE} test strings: the count agrees with the search.` },
      ],
      camera: phonedAt([{ at: 0, pos: [0.2, 0.5, 11.4], look: [0.2, 0.3, 0], span: 10.8 }, { at: 34, pos: [0.5, 0.7, 11.0], look: [0.4, 0.2, 0], span: 10.6 }], [[0, [-1.6, 0.4, 0], 6.4], [26.3, [4.4, 0.0, 0], 4.0]]),
      shots: [{ at: 0.4, dur: 2.4, lift: 0.7, stagger: 0.4 }, { at: 4.0, dur: 0.8, stagger: 0.2 }, { at: 7.6, dur: 0.8, stagger: 0.2 }, { at: 11.2, dur: 0.8, stagger: 0.2 },
        { at: 14.8, dur: 0.8, stagger: 0.2 }, { at: 18.4, dur: 0.8, stagger: 0.2 }, { at: 22.0, dur: 0.8, stagger: 0.2 }, { at: 25.6, dur: 1.0, stagger: 0.2 }, { at: 28.6, dur: 1.0, stagger: 0.2 }],
    },
    {
      id: 'climb', dur: 26, title: 'Climbing and falling',
      beats: [
        { at: 0.4, say: 'Why counting can work: pq\'s rule always lengthens a string.' },
        { at: 4.0, say: 'A derivation of a string of length n never exceeds length n.' },
        { at: 7.6, say: 'Finitely many such strings: a search through them must stop.' },
        { at: 11.2, say: 'MIU is different: rules 3 and 4 shorten strings.' },
        { at: 14.8, say: `${CLIMB.join(', ')}: up to ${CLIMB_LEN.peak} letters, then down to ${CLIMB_LEN.lens.at(-1)}.` },
        { at: 18.4, say: 'No length bound, so that search has no stopping point.' },
        { at: 22.0, say: 'No obvious bound is not undecidable: the I-count test still decides MIU.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0.2, 0.6, 11.2], look: [0.2, 0.3, 0], span: 10.6 }, { at: 26, pos: [0.4, 0.8, 10.8], look: [0.3, 0.2, 0], span: 10.4 }], [[0, [2.0, 0.3, 0], 4.4], [15.5, [-2.6, -0.3, 0], 5.0]]),
      shots: [{ at: 0.4, dur: 2.6, lift: 0.7, stagger: 0.4 }, { at: 11.2, dur: 1.2, stagger: 0.3 }, { at: 18.4, dur: 1.0, stagger: 0.3 }],
    },
    {
      id: 'doors', dur: 32, title: 'Two lanterns at two doors',
      beats: [
        { at: 0.4, say: 'A set is listable if some procedure prints all its members.', concept: 'enumerable set' },
        { at: 4.0, say: 'List derivations by length, print each last line: every theorem appears.' },
        { at: 7.6, say: 'Is s a theorem? If yes, its lantern lights in finite time.' },
        { at: 11.2, say: 'If not, the list runs forever; no moment says it never will.' },
        { at: 14.8, say: 'Now list the non-theorems too, one step of each in turn.' },
        { at: 18.4, say: 's is in exactly one list, so one lantern lights: decided.' },
        { at: 22.0, say: `For ${NO}, the second lantern lights at step ${NO_STEPS}.` },
        { at: 25.6, say: 'Some sets have a list, but their misses have none.' },
        { at: 28.8, say: 'That is figure and ground, proved at the halting station.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0, 0.6, 11.6], look: [0, 0.3, 0], span: 11 }, { at: 32, pos: [0, 0.9, 11.2], look: [0, 0.2, 0], span: 10.8 }], [[0, [-2.4, 0.2, 0], 4.0], [15.5, [2.4, 0.2, 0], 4.0], [19.1, [0, 0.2, 0], 7.3], [22.7, [2.4, 0.2, 0], 4.0], [26.3, [0, -0.3, 0], 3.2]]),
      shots: [{ at: 0.4, dur: 2.8, lift: 0.8, stagger: 0.5 }, { at: 7.6, dur: 1.0, stagger: 0.3 }, { at: 14.8, dur: 1.2, stagger: 0.3 }, { at: 25.6, dur: 1.2, stagger: 0.3 }],
    },
  ],
};
export const PLAY = Object.freeze({ ...SCREENPLAY, scenes: SCREENPLAY.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Decidability (logic) and recursively enumerable set, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Recursively_enumerable_set',
  note: 'Captions are our own words (docs/rebuild/gebf-study/phase3/ch01.md, cluster D); no text or figure of Gödel, Escher, Bach is reproduced. Every number on screen is computed (js/core/geb/pq.js, js/core/gebf/formal.js, gf01-cinema.js).',
});

// ---- sets ------------------------------------------------------------------------------------------------------------------
/** The press of the stamp at scene time l: it drops at 11.4 s and 13.2 s and lifts again. */
const pressAt = (l) => Math.max(0, 1 - Math.abs(l - 11.9) / 0.5) + Math.max(0, 1 - Math.abs(l - 13.7) / 0.5);
/** The tablet of the pq derivation stands here, under the stamp's gantry. */
const TX = 2.0;
const pqSet = set('pq', (l) => [
  floor('pq-floor'),
  ...words([-3.0, 1.2, 0], ['alphabet   -  p  q', 'axioms     x p - q x-', 'rule       x p y q z  →  x p y- q z-'], { h: 0.2, from: 0, align: 'left' }),
  ...one('pq-tab', tablet([TX, -0.5, 0], DER.map((s, i) => `${s.padEnd(13)} ${i === 0 ? 'axiom' : 'press'}  length ${s.length}`), { h: 0.22, froms: [0, 1, 2], from: 0, align: 'left' })),
  ...legs('pq-tleg', [TX, -0.5, 0], 4.2, 1.4, { d: 0.14, from: 0 }),
  // the stamp rides on its rod from a wooden gantry over the tablet
  ...one('pq-press', [
    { kind: 'slab', material: 'iron', channel: 2, pos: [TX, 1.25 - 0.45 * pressAt(l), 0.35], size: [2.2, 0.5, 0.5], g: 160, from: 0 },
    { kind: 'bar', material: 'iron', channel: 2, a: [TX, 1.5 - 0.45 * pressAt(l), 0.35], b: [TX, 2.6, 0.35], thick: 0.06, g: 30, from: 0 },
    { kind: 'bar', material: 'wood', channel: 1, a: [TX - 2.1, 2.62, 0.35], b: [TX + 2.1, 2.62, 0.35], thick: 0.07, g: 40, from: 0 },
    ...[TX - 2.05, TX + 2.05].map((x) => ({ kind: 'bar', material: 'wood', channel: 1, a: [x, FLOOR_Y, 0.35], b: [x, 2.66, 0.35], thick: 0.07, g: 40, from: 0 })),
  ]),
], (l, end) => [
  lab('st', 'the stamp: one rule, two hyphens a press', [TX, 2.95, 0.4], { tone: 'light', size: 'xs', alpha: end(12.2) }),
  lab('grow', `lengths ${DER.map((s) => s.length).join(' → ')}`, [TX, -1.7, 0.4], { tone: 'gold', size: 'xs', alpha: end(15.2) }),
]);

const RY = (len) => -1.75 + (len - 2) * 0.37; const LX = 3.7;
const rungs = (from) => [
  { kind: 'bar', material: 'wood', channel: 1, a: [LX - 0.4, -1.9, 0], b: [LX - 0.4, RY(12.6), 0], thick: 0.05, g: 40, from },
  { kind: 'bar', material: 'wood', channel: 1, a: [LX + 0.4, -1.9, 0], b: [LX + 0.4, RY(12.6), 0], thick: 0.05, g: 40, from },
  ...Array.from({ length: 11 }, (_, i) => ({ kind: 'bar', material: 'wood', channel: 1, a: [LX - 0.4, RY(i + 2), 0], b: [LX + 0.4, RY(i + 2), 0], thick: 0.03, g: 16, from })),
];
export const DECIDE_LINES = Object.freeze([
  'theorem  ⇔  x p y q z with |x| + |y| = |z|',
  '1  axiom x p - q x-:  |x| + 1 = |x| + 1',
  '2  the rule adds 1 to |y| and to |z|: still equal',
  '3  so every theorem obeys it          induction',
  '4  conversely, start at the axiom x p - q x-',
  '5  press |y| − 1 times: runs reach |y| and |z|',
  '6  that is x p y q z itself  ∎',
]);
const ladderSet = set('ld', () => [
  floor('ld-floor'),
  ...words([-1.6, 0.55, 0], DECIDE_LINES, { h: 0.2, froms: [0, 1, 2, 3, 4, 5, 6], from: 0, align: 'left' }),
  ...one('ld-lad', rungs(0)),
  txt(YES, [LX + 0.55, RY(YES.length), 0.2], { h: 0.24, align: 'left', from: 7 }),
  txt(NO, [LX + 0.55, RY(NO.length), 0.2], { h: 0.24, align: 'left', ink: 'rust', from: 8 }),
  flame([LX, RY(12.6) + 0.1, 0.2], { from: 7, h: 0.45, w: 0.14 }),
], (l, end) => [
  lab('y', `${runs(YES)[0]} + ${runs(YES)[1]} = ${runs(YES)[2]}: yes`, [LX + 1.4, RY(YES.length) - 0.35, 0.3], { tone: 'gold', size: 'xs', alpha: end(26.4) }),
  lab('n', `${runs(NO)[0]} + ${runs(NO)[1]} ≠ ${runs(NO)[2]}: no`, [LX + 1.2, RY(NO.length) - 0.35, 0.3], { tone: 'ember', size: 'xs', alpha: end(29.4) }),
  lab('lad', 'rungs: string length', [LX, -2.1, 0.3], { tone: 'dim', size: 'xs', alpha: end(26.4) }),
  lab('agree', `${AGREE} / ${TESTS.length} agree with a derivation search`, [-1.6, -1.75, 0.3], { tone: 'gold', size: 'xs', alpha: end(31.8) }),
]);

const PQLEN = DER.map((s) => s.length);
const pts = (lens, x0) => lens.map((n, k) => [x0 + k * 0.62, RY(n), 0.15]);
const climbSet = set('cl', () => [
  floor('cl-floor'),
  ...one('cl-lad', rungs(0).map((p) => ({ ...p, a: [p.a[0] - 3.1, p.a[1], p.a[2]], b: [p.b[0] - 3.1, p.b[1], p.b[2]] }))),
  ...afloat([
    { kind: 'band', material: 'brass', channel: 2, width: 0.06, path: pts(PQLEN, 1.3), g: 120, from: 0 },
    { kind: 'spheres', material: 'brass', channel: 2, radius: 0.09, points: pts(PQLEN, 1.3), g: 60, from: 0 },
    { kind: 'band', material: 'gold', channel: 2, width: 0.06, path: pts(CLIMB_LEN.lens, 1.3), g: 160, from: 1 },
    { kind: 'spheres', material: 'gold', channel: 2, radius: 0.1, points: pts(CLIMB_LEN.lens, 1.3), g: 80, from: 1 },
  ], 'a chart: each derivation\'s lengths read against the ladder\'s rungs'),
  ...one('cl-tab', tablet([-2.6, 0.3, 0], CLIMB.map((s, i) => `${s.padEnd(7)} ${CLIMB_LEN.lens[i]}`), { h: 0.24, from: 1, align: 'left' })),
  ...legs('cl-tleg', [-2.6, 0.3, 0], 1.8, 2.27, { d: 0.14, from: 1 }),
  ...words([-2.6, -1.45, 0.2], ['no bound: the search may never stop'], { h: 0.19, ink: 'chalk', from: 2 }),
], (l, end) => [
  lab('pq', `pq: ${PQLEN.join(' → ')}, only up`, [3.4, RY(PQLEN.at(-1)) + 0.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 15.0, 15.5) }),
  lab('mu', `MIU: ${CLIMB_LEN.lens.join(' → ')}`, [3.4, RY(CLIMB_LEN.peak) + 0.4, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 11.6, 12.2, 15.0, 15.5) }),
  lab('ax', 'derivation step →', [2.3, -2.1, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 1.0, 1.6, 15.0, 15.5) }),
]);

const DX = 2.3;
const doorsSet = set('do', () => [
  floor('do-floor'),
  { kind: 'slab', material: 'wood', channel: 1, pos: [-DX, -0.75, -0.15], size: [1.3, 2.3, 0.12], g: 120, from: 0 },
  { kind: 'slab', material: 'wood', channel: 1, pos: [DX, -0.75, -0.15], size: [1.3, 2.3, 0.12], g: 120, from: 0 },
  ...words([-DX + 0.2, 1.35, 0], ['theorems, listed:', ...FIRST_YES], { h: 0.17, from: 0 }),
  ...words([DX - 0.2, 1.35, 0], ['non-theorems, listed:', ...FIRST_NO], { h: 0.17, from: 2 }),
  { kind: 'bar', material: 'iron', channel: 2, a: [-DX - 0.85, -1.9, 0.1], b: [-DX - 0.85, -0.05, 0.1], thick: 0.04, g: 30, from: 0 },
  { kind: 'bar', material: 'iron', channel: 2, a: [DX + 0.85, -1.9, 0.1], b: [DX + 0.85, -0.05, 0.1], thick: 0.04, g: 30, from: 0 },
  flame([-DX - 0.85, 0.0, 0.1], { from: 1, h: 0.6, w: 0.2, g: 420 }),
  flame([DX + 0.85, 0.0, 0.1], { from: 2, h: 0.6, w: 0.2, g: 420 }),
  { kind: 'slab', material: 'stone', channel: 3, tint: '#5d5650', pos: [0, -1.0, -0.1], size: [0.95, 1.8, 0.16], g: 100, from: 3 },
  txt('?', [0, -0.9, 0.2], { h: 0.5, ink: 'chalk', from: 3 }),
], (l, end) => [
  lab('yes', 'yes: lights in finite time', [-DX, -2.1, 0.3], { tone: 'gold', size: 'xs', alpha: Math.max(win(l, 8.2, 8.8, 14.9, 15.4), win(l, 19.2, 19.8, 22.1, 22.6)) }),
  lab('no', `no: lights at step ${NO_STEPS} for ${NO}`, [DX, -2.1, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 22.4, 23.0, 25.7, 26.2) }),
  lab('q', 'a door that may have no lantern', [0, 0.2, 0.3], { tone: 'ember', size: 'xs', alpha: end(26.2) }),
]);

const SETS = Object.freeze({ pq: pqSet, ladder: ladderSet, climb: climbSet, doors: doorsSet });

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}

// ---- cast and proofs -------------------------------------------------------------------------------------------------------
export const CAST = Object.freeze([
  part('a rule that only lengthens', 'stamp', 'iron', 'pq', 'the pq rule x p y q z → x p y- q z-, adding one hyphen to each of two runs',
    'an iron stamp that presses two more marks onto every line it meets', 'gf01d1.rule',
    'A stamp presses one line at a time in one order; the rule may be applied to any theorem, in any order, or never.'),
  part('the decision procedure for pq', 'ladder', 'wood', 'ladder', 'a string is a theorem exactly when |x| + |y| = |z|, read off by counting',
    'a wooden ladder whose rungs are string lengths, each string stopping at its own rung', 'gf01d1.ladder',
    'The ladder only orders lengths; the decision needs the three runs counted, which no rung shows by itself.'),
  part('a derivation that grows and shrinks', 'wax tablet', 'wax', 'climb', 'MI, MII, MIIII, MIIIIU, MUIU: lengths 2, 3, 5, 6, 4',
    'a wax tablet whose lines climb and fall, pressed and scraped', 'gf01d1.climb',
    'Scraping wax loses the old line; a derivation keeps every earlier line, and a shorter line is no step back.'),
  part('a yes in finite time', 'lantern', 'fire', 'doors', 'the listing of all theorems reaching s at some finite stage',
    'a lantern at the theorem door that lights when the list reaches the string', 'gf01d1.doors',
    'A lantern lights at a moment; a listing gives no deadline we can know in advance, so waiting proves nothing.'),
  part('a question about one string', 'door', 'wood', 'doors', 'run both lists in turn: the string is in exactly one, so one lantern lights',
    'two wooden doors, theorem and non-theorem, watched side by side', 'gf01d1.two-lists',
    'A hall with no second lantern proves nothing; showing a complement has no list needs a theorem, not an absence.'),
]);

const PQ_THEOREMS = layers(PQ, 6, { maxLen: 16 }).flat();
export const PROOFS = Object.freeze({
  'gf01d1.rule': proof('The pq rule makes every string it applies to exactly two symbols longer, and the film\'s derivation of --p---q----- checks: over every pq theorem within six presses (axioms up to 16 symbols).', () => every(PQ_THEOREMS, (s) => {
    for (const { result } of successors(PQ, s)) if (result.length !== s.length + 2) return `${s} → ${result}`;
    return checkDerivation(PQ, DER.flatMap((x, i) => (i === 0 ? [x] : [1, x]))).ok ? true : 'film derivation refused';
  })),
  'gf01d1.ladder': proof('Counting decides pq: on the 30 test strings (runs 1..3 for x, y, z, and three malformed) the test |x| + |y| = |z| agrees with a full derivation search bounded by the string\'s length (complete, since the rule only lengthens).', () => every(TESTS, (s) => (isTheorem(s) === Boolean(search(PQ, s, { maxLen: s.length })) ? true : 'count and search disagree')), { cases: 30, domain: 'hyphen runs 1..3 for x, y, z, plus three malformed strings' }),
  'gf01d1.climb': proof('MIU derivations can climb and fall: the film\'s MI, MII, MIIII, MIIIIU, MUIU checks rule by rule and peaks at 6 before ending at 4; among the strings within five steps, every one reached from a longer one is counted, and pq never shortens on any of its theorems.', () => {
    if (!checkDerivation(MIU, ['MI', 2, 'MII', 2, 'MIIII', 1, 'MIIIIU', 3, 'MUIU']).ok) return fail(1, 'climb refused');
    const strs = layers(MIU, 4).flat(); let shorter = 0;
    const r = every(strs, (s) => { for (const { result } of successors(MIU, s)) if (result.length < s.length) shorter += 1; return true; });
    if (!(shorter > 0)) return fail(r.cases, 'no MIU step shortens');
    return alwaysLengthens(PQ, PQ_THEOREMS).ok ? r : fail(r.cases, 'a pq step shortens');
  }),
  'gf01d1.doors': proof('The breadth-first listing prints only theorems, every pq theorem of up to 16 symbols, in order of derivation length (each printed string\'s shortest derivation is no longer than the next one\'s).', () => {
    const list = listTheorems(PQ, 200, { maxLen: 16 });
    const all = PQ_THEOREMS;
    const r = every(list, (s) => (isTheorem(s) ? true : `${s} printed but not a theorem`));
    if (!r.ok) return r;
    if (!all.every((s) => list.includes(s))) return fail(r.cases, 'a theorem never printed');
    const depth = (s) => parse(s).y - 1;
    for (let i = 1; i < list.length; i += 1) if (depth(list[i]) < depth(list[i - 1])) return fail(r.cases, 'out of order');
    return r;
  }),
  'gf01d1.two-lists': proof('Running the theorem list and the non-theorem list in turn answers every string correctly: on 40 strings (24 well-formed with runs 1..3 or more, 16 short malformed ones) the list that prints it is the right one.', () => {
    const strs = [...TESTS.slice(0, 24), ...allStrings('-pq', 3).slice(0, 16)];
    return every(strs, (s) => { const d = twoListsDecide(s); return d.answer === isTheorem(s) ? true : `answered ${d.answer}`; });
  }),
});
