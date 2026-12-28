/**
 * Deep dive gf07d2 of the GEB foundations (book gebf), "Liars, adjectives and the smallest undefinable number" (plan section 4,
 * gf07 dive 2; coverage/s2.json): oil lanterns lit exactly when the next is dark (the liar alone, a ring of two that settles,
 * a ring of three that flickers), Grelling's adjectives sorted into two columns with "heterological" bouncing between them,
 * Berry's phrase catching fire and Richard's diagonal, and rings of one to eight side by side where the station's hold,
 * "Light the ring", is played. Every count is diagonal-pattern.ringLightings, every column paradox-cinema.sortAdjectives.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, ease, floor, proof, inksFor, txt, plate, wall, GROUND, cheapRing, lamp, ringAt, tagLine, tag, RAIL_Y } from './gf07-kit.js';
import { phoned, cuts, fr } from './gf07-play.js';
import { HOLD } from './gf07-hold.js';
import * as V from './gf07-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_WIRE = 'a wire strung between lanterns sags';

export { PROOFS } from './gf07-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d, look = [0, -0.3, 0], span = 10.5) => [at(0, [0.0, 1.4, 10.0], look, span), at(d, [0.3, 1.5, 9.6], [look[0] + 0.1, look[1], 0], span)];
const L = (xs) => xs.join(', ');
const range = (n) => Array.from({ length: n }, (_, i) => i);
const LIAR = fr([-3.6, -0.8, 0], 3.6); const RINGS = fr([-0.45, -0.8, 0], 4.8); const TABLE = fr([2.3, -0.8, 0], 5.8);
const COLS = fr([-0.4, -0.1, 0], 6.6); const TAGS = fr([-1.6, 0.6, 0], 5.2); const BPL = fr([3.6, -0.5, 0], 4.2);
const ROW8 = fr([0, -1.0, 0], 10.6); const HOLDV = fr([0, -0.9, 0], 5.0);

export const PLAY = Object.freeze(keyed({
  id: 'gf07d2',
  title: 'Liars, adjectives and the smallest undefinable number',
  scenes: [
    {
      id: 'lanterns', dur: 26, title: 'Lanterns that answer one another',
      beats: [
        { at: 0.4, say: 'The liar: one lantern, lit exactly when it is dark.', concept: 'liar' },
        { at: 4.4, say: `Lit forces dark, dark forces lit: ${V.LIAR_RINGS[0]} consistent lightings.` },
        { at: 8.6, say: `A ring of two, each "the next is dark": ${V.LIAR_RINGS[1]} lightings.` },
        { at: 12.8, say: `Rings of 1 to 8: ${L(V.LIAR_RINGS)}.` },
        { at: 17.0, say: `Every "the next is lit" ring has ${V.TELLER_RINGS[0]}: all lit or all dark.` },
        { at: 21.2, say: 'The flicker stands for no consistent lighting; nothing happens in time.' },
      ],
      camera: phoned([at(0, [0.2, 0.4, 8.2], [0.25, -0.85, 0], 10), at(26, [0.5, 0.5, 7.9], [0.35, -0.85, 0], 10)], cuts([[0, LIAR], [9.3, RINGS], [13.5, TABLE], [21.9, RINGS]])),
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8)],
    },
    {
      id: 'adjectives', dur: 22, title: 'Words that describe themselves',
      beats: [
        { at: 0.4, say: 'Autological words describe themselves; heterological words do not.', concept: 'heterological' },
        { at: 4.4, say: `Autological: ${L(V.AUTO)}.` },
        { at: 8.6, say: `Heterological: ${L(V.HETERO)}.` },
        { at: 12.8, say: 'Is "heterological" heterological? Then it describes itself: autological.' },
        { at: 17.0, say: 'Is it autological? Then it fails itself: heterological. Both fail.' },
      ],
      camera: phoned(wide(22, [0, 0, 0]), cuts([[0, COLS], [5.1, fr([-2.4, 0.0, 0], 3.8)], [9.3, fr([1.6, 0.0, 0], 3.8)], [13.5, COLS]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6)],
    },
    {
      id: 'berry', dur: 28, title: 'The smallest undefinable number',
      beats: [
        { at: 0.4, say: 'Berry: phrases under sixty characters are finitely many.', concept: 'Berry\'s paradox' },
        { at: 4.4, say: 'So some least number is named by none of them.' },
        { at: 8.6, say: `"The smallest number not definable in under sixty characters": ${V.BERRY_LEN} characters.` },
        { at: 12.8, say: 'Richard: list every definable real, flip the diagonal: defined, yet unlisted.', concept: 'Richard\'s paradox' },
        { at: 17.0, say: 'Fix one formal language: "definable in it" is not definable in it.' },
        { at: 21.2, say: 'Tarski at gf20; description length is uncomputable at gf25.' },
        { at: 24.6, say: 'Gödel swaps "false" for "unprovable": in a consistent system, a limit.' },
      ],
      camera: phoned(wide(28, [0, 0.2, 0]), cuts([[0, TAGS], [9.3, fr([-0.4, 0.6, 0], 5.4)], [13.5, BPL]])),
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8)],
    },
    {
      id: 'odd-even', dur: 17, title: 'Odd rings and even rings',
      hold: { at: 7.2, id: 'ring' },
      beats: [
        { at: 0.4, say: 'Rings of one to eight lanterns, each "the next is dark".' },
        { at: 4.4, say: 'Your turn: give ring A two lightings and ring B none.' },
        { at: 8.6, say: `The rule, on all ${V.PARITY.patterns} link patterns: none iff odd dark links.` },
        { at: 12.8, say: 'An odd loop of negations has no consistent lighting.' },
      ],
      camera: phoned(wide(17, [0, -0.6, 0], 11), cuts([[0, fr([-3.0, -1.0, 0], 5.4)], [5.1, HOLDV], [9.3, fr([2.4, -0.8, 0], 5.6)]])),
      shots: [{ at: 0.4, ...first }, step(8.6)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the liar and rings of sentences, the Grelling-Nelson paradox, Berry\'s and Richard\'s paradoxes and their dissolution in a formal language; on Wikipedia, Liar paradox, Grelling–Nelson paradox and Berry paradox (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Berry_paradox',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every lighting count is computed by js/core/gebf/diagonal-pattern.js (ringLightings, through paradox-cinema.chainFits), every column by paradox-cinema.sortAdjectives, Berry\'s count by gf07-cinema.phraseBound.',
});

// ================================================ lanterns ===============================================================
const blink = (l, k) => (Math.sin(l * 2.4 + k * 1.9) > 0);
/** A ring of full oil lanterns (props.lantern) with wires; `lit` per lantern; a lone lantern's wire loops back to itself. */
function lampRing(id, c, R, links, lit) {
  const n = links.length; const feet = range(n).map((k) => ringAt(c, R, n, k)); const lamps = feet.map((f, k) => lamp(`${id}${k}`, f, lit[k], { height: 1.15, fire: 110 }));
  const top = (k) => lamps[k].at.top; const wire = (k) => { const a = top(k); const b = top((k + 1) % n); if (n === 1) return range(13).map((i) => { const t = (i / 12) * 2 * Math.PI; return [a[0] + 0.3 * Math.sin(t), a[1] + 0.3 - 0.3 * Math.cos(t), a[2] + 0.02]; }); return [a, [(a[0] + b[0]) / 2, a[1] + 0.3, (a[2] + b[2]) / 2], b]; };
  return [
    ...lamps.flatMap((x) => x.pieces),
    { id: `${id}-wire`, kind: 'tubes', smooth: SMOOTH_WIRE, material: 'iron', tint: '#9a4030', channel: 1, paths: range(n).map(wire), thick: 0.012, g: 30 * n, float: 'wires strung between lanterns' },
  ];
}
const TBL = ['n           1 2 3 4 5 6 7 8', `next dark   ${V.LIAR_RINGS.join(' ')}`, `next lit    ${V.TELLER_RINGS.join(' ')}`];
const lanterns = set('la', (l) => {
  const two = V.lightingOf([false, false]);
  return [
    floor('la-floor'),
    ...lampRing('lal', [-3.6, 0, 0.2], 0, [false], [blink(l, 0)]),
    ...lampRing('la2', [-1.5, 0, 0.2], 0.7, [false, false], two),
    ...(l >= 8.6 ? lampRing('la3', [0.75, 0, 0.2], 0.8, [false, false, false], [blink(l, 1), blink(l, 2), blink(l, 3)]) : []),
    txt('la-n1', 'liar', [-3.6, GROUND + 1.95, 0.3], { h: 0.18, ink: 'chalk' }),
    txt('la-n2', 'two: settles', [-1.5, GROUND + 1.95, 0.3], { h: 0.18, ink: 'chalk', from: 1 }),
    l >= 8.6 ? txt('la-n3', 'three: flickers', [0.75, GROUND + 1.95, 0.3], { h: 0.18, ink: 'rust', from: 1 }) : null,
    ...plate('la-tb', 3.3, TBL, { z: 0.6, h: 0.14, from: 2, inks: ['chalk', 'gold', l >= 17.0 ? 'gold' : 'chalk'] }),
  ];
}, (l, end) => [
  lab('wire', 'a rust wire: "the next is dark"', [-1.5, GROUND + 2.45, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.2, 9.8, 12.4, 12.8) }),
  lab('time', 'flicker means: no consistent labelling exists', [0.75, GROUND + 2.45, 0.3], { tone: 'ember', size: 'xs', alpha: end(21.4) }),
]);

// ================================================ adjectives =============================================================
const AUTO_COL = ['autological', ...V.AUTO]; const HET_COL = ['heterological', ...V.HETERO];
const adjectives = set('ad', (l) => {
  const swing = l >= 12.8 ? (Math.sin((l - 12.8) * 1.5) > 0 ? 1 : -1) : 0;
  return [
    floor('ad-floor'),
    ...wall('adw1', [-2.4, 1.0, -0.4], AUTO_COL, { h: 0.17, froms: [0, 1, 1, 1, 1], inks: AUTO_COL.map((_, i) => (i === 0 ? 'gold' : 'chalk')) }),
    ...wall('adw2', [1.6, 1.0, -0.4], HET_COL, { h: 0.17, froms: [0, 2, 2, 2, 2], inks: HET_COL.map((_, i) => (i === 0 ? 'gold' : 'chalk')) }),
    l >= 12.8 ? txt('ad-h', '"heterological"', [swing > 0 ? -2.4 : 1.6, GROUND + 0.5, 0.6], { h: 0.2, ink: 'rust', from: 2 }) : null,
    l >= 12.8 ? { id: 'ad-ped', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [swing > 0 ? -2.4 : 1.6, GROUND + 0.18, 0.5], size: [1.9, 0.36, 0.2], g: 30, from: 2 } : null,
  ];
}, (l, end) => [
  lab('jump', 'each supposition sends it to the other column', [-0.4, GROUND + 1.05, 0.6], { tone: 'ember', size: 'xs', alpha: end(13.4) }),
]);

// ================================================ berry ==================================================================
const TX = [-5.0, -3.6, -2.2, -0.8, 0.6];
const TAGW = ['twelve', 'a dozen', 'ten squared', 'the least prime', 'the smallest number not…'];
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const BPLATE = ['phrases < 60 chars:', `a count of ${V.BERRY_DIGITS} digits`, `Berry's phrase: ${V.BERRY_LEN} chars`, 'Richard: flip digit n of rₙ', 'definable-in-L: not in L'];
const berry = set('be', (l) => {
  const burn = ease((l - 8.6) / 1.2);
  return [
    floor('be-floor'),
    ...tagLine('bel', -5.6, 1.75, -0.2),
    ...TAGW.flatMap((w, i) => tag(`bet${i}`, [TX[i], RAIL_Y - 0.7 - (i % 2) * 0.45, -0.2], w, { h: i === 4 ? 0.13 : 0.15 })),
    burn > 0 ? { id: 'be-fire', kind: 'cloud', material: 'fire', body: false, g: 420, from: 1, points: (j) => { const u = hash(j, 1); return [TX[4] + (hash(j, 2) - 0.5) * 1.5 * (1 - u * 0.6), RAIL_Y - 0.9 + u * 0.75 * burn, -0.2 + (hash(j, 3) - 0.5) * 0.2]; } } : null,
    ...proof('be-pf', [3.6, -0.3, -0.2], BPLATE, { h: 0.15, froms: [0, 0, 1, 2, 2], inks: inksFor(l, [0.4, 8.6, 12.8, 17.0], [0, 2, 3, 4]).map((k, i) => (i === 1 && l < 8.6 ? 'gold' : k)) }),
  ];
}, (l, end) => [
  lab('burn', 'the phrase names the number it says no short phrase names', [TX[4], RAIL_Y + 0.35, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 9.4, 10.0, 16.6, 17.0) }),
]);

// ================================================ odd-even ===============================================================
const RR = (n) => 0.12 + 0.07 * n;
const RX = range(8).map((k) => -4.9 + range(k).reduce((x, i) => x + 2 * RR(i + 1) + 0.35, 0) + RR(k + 1));
const oddEven = set('oe', (l) => [
  floor('oe-floor'),
  ...range(8).flatMap((k) => { const n = k + 1; const links = new Array(n).fill(false); const lit = V.lightingOf(links) ?? links.map((_, i) => blink(l, i + k)); return cheapRing(`oer${n}`, [RX[k], 0, 0.3], RR(n), links, lit, { fire: 30 * n }); }),
  ...range(8).map((k) => txt(`oe-c${k}`, String(V.LIAR_RINGS[k]), [RX[k], GROUND + 0.95, 0.6], { h: 0.3, ink: V.LIAR_RINGS[k] ? 'gold' : 'rust' })),
  txt('oe-r0', `all ${V.PARITY.patterns} link patterns, n ≤ 8:`, [2.4, GROUND + 1.95, 0.6], { h: 0.18, ink: 'chalk', from: 1 }),
  txt('oe-r1', 'no lighting iff odd dark links', [2.4, GROUND + 1.6, 0.6], { h: 0.2, ink: 'gold', from: 1 }),
], (l, end) => [
  lab('count', 'consistent lightings above each ring', [-1.0, GROUND + 1.45, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.0, 4.4) }),
]);

export const SETS = Object.freeze({ lanterns, adjectives, berry, 'odd-even': oddEven });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('the liar ring', 'lantern', 'fire', 'lanterns',
    'a lantern is a sentence; "lit exactly when the next is dark" is "the next sentence is false"; a lone lantern is the liar', 'oil lanterns in rings of one, two and three, wired to the next',
    'gf07d2.lanterns', 'A flicker is a process in time; a paradox has no time, it only has no consistent labelling.'),
  part('no consistent value', 'flicker', 'fire', 'odd-even',
    'an odd ring\'s flames keep changing: no lighting of it fits; an even ring stands still in one of its two lightings', 'rings of one to eight lanterns, the odd ones flickering',
    'gf07d2.lanterns', 'Real flames flicker for physical reasons; here the flicker only marks that no assignment exists.'),
  part('a sentence\'s value', 'lantern', 'glass', 'lanterns',
    'a glass chimney lit amber is "true", dark is "false"; a lighting is one value for every sentence of the ring', 'the glass chimneys of the lanterns, lit or dark',
    'gf07d2.lanterns', 'A lamp can be half lit or go out slowly, while a sentence has exactly two values and no in-between.'),
  part('a phrase that names a number', 'scroll', 'wood', 'berry',
    'each wooden tag carries a phrase under sixty characters naming at most one number; the tags are finitely many', 'wooden tags hanging from a rail, one of them burning',
    'gf07d2.berry', `Real tags are few and hand-written; the phrases are all strings under sixty characters, an ${V.BERRY_DIGITS}-digit count of them.`),
]);
