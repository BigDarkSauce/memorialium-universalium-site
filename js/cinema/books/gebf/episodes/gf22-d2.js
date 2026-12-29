/**
 * Deep dive gf22d2 of the GEB foundations (book gebf), "The canon as a group element" (plan section 4, gf22 dive 2;
 * coverage/s6.json scene `roll`): a tune as holes punched in the paper strip of a hand-crank music box (a hole's place along the
 * strip is its time, its height its pitch); transposition adds to every pitch and, mod 12, the transpositions are ℤ12;
 * retrograde and inversion about middle C commute and with e form the Klein four-group; transposition and inversion do not
 * commute (they make a dihedral group of order 24 on pitch classes); augmentation has infinite order; the crab canon. Every
 * pitch list is computed by js/core/geb/canon.js through ./gf22-values.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, win, floor, GROUND, clamp01, ease, range, proof, inksFor, SLATE, table, TBL, frame, musicBox, STRIP, MB, holeAt } from './gf22-kit.js';
import { keyed, T6, beats as B, fr } from './gf18-play.js';
import { markedStage } from './gf22-play.js';
import { shotAt } from './gf18-sets.js';
import { turnSets } from './gf17.js';
import { posted } from './gf22-sets.js';
import * as V from './gf22-values.js';
import * as G from '../../../../core/gebf/groups.js';
import { PROOFS as ALL } from './gf22-rigor.js';

const T5 = T6.slice(0, 5);
/** Transpositions and inversions of the twelve pitch classes: the group they generate, computed. */
export const TI = (() => { const T1 = range(12).map((p) => (p + 1) % 12); const I = range(12).map((p) => (12 - p) % 12); const D = G.close([T1, I]); return { order: D.length, abelian: G.isAbelian(D) }; })();
const sp = (xs) => xs.join(' ');
/** What a phone shows at each caption (t the thing, f the slate for a pure formula), as in ./gf22-play.js MARK. */
export const MARK = Object.freeze({ roll: 'tttftt', klein: 'tttfft', shift: 'tttft', crab: 'ttttt' });
/** Desktop letters from the marks: the slate comes in only for a pure formula. */
export const PAT = Object.freeze(Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, m.replace(/t/g, 'o').replace(/f/g, 'w')])));
const stage = (o, pat, spec) => markedStage(o, pat, MARK[o.id], spec);
const STRIPL = [[-2.4, -0.35, 0], 5.4, fr([-2.6, 0.0, 0], 4.2)];
const SHIFTL = [[-2.0, -0.35, 0], 6.0, [fr([-2.6, 0.0, 0], 4.2), fr([-2.6, 0.0, 0], 4.2), fr([-2.6, 0.0, 0], 4.2), fr([-2.6, 0.0, 0], 4.2), fr([-1.6, 0.0, 0], 5.4)]];
const FOUR = [[-2.6, -0.35, 0], 5.0, fr([-2.7, -0.2, 0], 4.2)];
export const PLAY = Object.freeze(keyed({
  id: 'gf22d2',
  title: 'The canon as a group element',
  scenes: [
    stage({
      id: 'roll', dur: 24, title: 'A tune punched in paper',
      beats: B(T6, [
        { say: 'A tune as holes: place along the strip is time, height is pitch.', concept: 'melody as points' },
        `Our theme, in semitones with middle C = 60: ${sp(V.THEME)}.`,
        { say: 'Transposition Tₖ adds k to every pitch, and Tₘ∘Tₖ = Tₖ₊ₘ.', concept: 'transposition' },
        'Forgetting the octave (pitch mod 12), the transpositions form ℤ12.',
        `T5 then T9 is T14, which is T${V.T5T9.mod[0]} on pitch classes.`,
        'Mod 12 forgets register: a leap of an octave counts as no move.',
      ]),
    }, PAT.roll, STRIPL),
    stage({
      id: 'klein', dur: 24, title: 'Four ways to read one strip',
      beats: B(T6, [
        { say: 'Retrograde R reads the strip backwards; inversion I maps p to 120 − p.', concept: 'retrograde and inversion' },
        `R gives ${sp(V.KLEIN.R)}; I gives ${sp(V.KLEIN.I)}.`,
        `RI gives ${sp(V.KLEIN.RI)}; so does IR: they commute.`,
        'R∘R = I∘I = e; two of R, I, RI make the third.',
        { say: '{e, R, I, RI}: the Klein four-group, not cyclic: no one move makes all.', concept: 'Klein four-group' },
        `Our run: R∘I = I∘R on all ${V.SEEDED.length + 1} themes we tried.`,
      ]),
    }, PAT.klein, FOUR),
    stage({
      id: 'shift', dur: 20, title: 'Moves that do not commute',
      beats: B(T5, [
        'Tₖ∘I = I∘Tₖ only for k = 0; mod 12, also k = 6.',
        `T5 after I: ${sp(V.T5I)}.`,
        `I after T5: ${sp(V.IT5)}: ${V.T5I[0] - V.IT5[0]} lower in every note.`,
        `On pitch classes, all Tₖ and inversions make a group of ${TI.order}, not abelian.`,
        `Augmentation doubles every length: ${V.AUG.join(', ')} beats, never back: infinite order.`,
      ]),
    }, PAT.shift, SHIFTL),
    stage({
      id: 'crab', dur: 20, title: 'The crab canon',
      beats: B(T5, [
        { say: 'A crab canon: a line played against its own retrograde.', concept: 'crab canon' },
        `Upper reads forwards, lower backwards; they meet on the middle note, ${V.CRAB.upper[2]}.`,
        `A palindrome such as ${sp(V.PAL)} makes both voices the same.`,
        'The group finds the copies; whether they sound good is up to the composer.',
        'Bach\'s Musical Offering has a crab canon. In GEB: episode 6.',
      ]),
    }, PAT.crab, STRIPL),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard music theory and mathematics in our own words; read before the design: Open Music Theory (open textbook, Pressbooks), "Basics of twelve-tone theory" (transposition measured in semitones, inversion, retrograde and retrograde inversion as the four row forms); Wikipedia, "Klein four-group" (every element its own inverse, any two make the third, not cyclic; the four row forms of twelve-tone technique as an example) and "Crab canon" (two lines, one the other backwards; Bach\'s Musical Offering; the table canon that adds inversion); on how the thing shown is built: Wikipedia, "Music box" (pins or punched holes pluck the tuned teeth of a steel comb; disc and paper-strip boxes) and accounts of hand-crank paper-strip boxes (the strip passes a toothed wheel beside each tooth of the comb: a hole\'s place across the strip picks the tooth, its place along the strip the moment)',
  href: 'https://pressbooks.nebraska.edu/openmusictheory/chapter/basics-of-twelve-tone-theory/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every pitch list is computed by js/core/geb/canon.js (transpose, invert, retrograde, augment, crab) and js/core/gebf/groups.js. That R and I commute is proved on paper (R acts on order, I on values); our run checks it on 21 themes. The group of order 24 is closed by our code on the twelve pitch classes.',
});
export const ANCHORS = Group('Music room', Anchor('comb', 'tuned teeth that each sound one pitch'));
export const CAST = Object.freeze([
  part('canon operations', 'music box', 'brass', 'roll',
    'the punched strip is the tune; transposition raises every hole by k; the box plays whatever the strip says', 'a hand-crank brass music box with its paper strip held upright in a brass frame',
    'gf22d2.roll', 'A music box plays one strip at one speed; the group acts on the tune as points, not on the sound, and forgets the octave mod 12.'),
  part('the Klein four-group', 'piano roll', 'wax', 'klein',
    'four strips: the theme, read backwards, mirrored about 60, and both; any two moves make the third', 'four punched strips stacked in the brass frame',
    'gf22d2.klein', 'A strip reversed is played backwards in time; the group only reverses the list of notes, and rhythm is ignored here.'),
  part('moves that do not commute', 'comb', 'iron', 'shift',
    'the comb\'s teeth are the pitches; shifting and mirroring the holes over the teeth give different tunes in the two orders', 'the iron comb of the music box under the strip',
    'gf22d2.shift', 'A real comb has a fixed set of teeth; transposition here may run past them, since pitches are only numbers.'),
  part('the crab canon', 'mirror', 'brass', 'crab',
    'the brass rule at the middle of time is the mirror of retrograde: each note faces its partner across it', 'a brass rule standing across the strip at its middle',
    'gf22d2.crab', 'The group finds the copies, it does not make them sound good: consonance is a rule the composer adds.'),
]);
export const PROOFS = Object.freeze({ 'gf22d2.roll': ALL['gf22d2.roll'], 'gf22d2.klein': ALL['gf22d2.klein'], 'gf22d2.shift': ALL['gf22d2.shift'], 'gf22d2.crab': ALL['gf22d2.crab'] });

// ================================================ sets ===================================================================
const slateAt = (id, lines, l, times, froms, lights) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, times, lights) });
const ONE = { h: 0.9, dp: 0.05, axis: true };
const rows1 = (ps) => [ps];
/** The theme raised by k semitones over u (the holes slide up together). */
const lifted = (k, u) => V.THEME.map((p) => p + k * ease(clamp01(u)));
const ROLL_LINES = ['place along: time; height: pitch', 'Tₖ: p ↦ p + k', 'Tₘ∘Tₖ = Tₖ₊ₘ', 'pitch mod 12: Z12', `T5 then T9: +14, mod 12 +${V.T5T9.mod[0]}`];
const roll = set('rl', (l) => { const k = shotAt(l);
  const ps = k === 2 ? lifted(5, (l - 9.4) / 1.2) : k === 4 ? lifted(2, (l - 17.4) / 1.2) : V.THEME;
  return [floor('rl-floor'), ...table('rlt'), ...musicBox('rlm', k <= 1 ? l * 2.4 : 0), ...frame('rlf', rows1(ps), ONE), ...slateAt('rl', ROLL_LINES, l, T6, [2, 2, 2, 3, 4], [2, 2, 2, 3, 4])];
}, (l) => { const k = shotAt(l); return [
  lab('t', 'time →', [STRIP.x + STRIP.w / 2 - 0.3, STRIP.y - 0.62, -0.9], { tone: 'light', size: 'xs', alpha: k <= 1 ? 1 : 0 }),
  lab('p', 'pitch 60 on the rule', [STRIP.x - STRIP.w / 2 + 0.55, STRIP.y + 0.62, -0.9], { tone: 'gold', size: 'xs', alpha: k === 1 ? 1 : 0 }),
  lab('brk', 'mod 12 forgets register: high and low count as one', [STRIP.x, STRIP.y + 0.75, -0.9], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]; });
const FOUR_ROWS = [V.KLEIN.e, V.KLEIN.R, V.KLEIN.I, V.KLEIN.RI];
const FOUR_O = { h: 0.5, dp: 0.03, axis: true, mid: true, y: GROUND + 1.65 };
const KLEIN_LINES = [`R:  ${sp(V.KLEIN.R)}`, `I:  ${sp(V.KLEIN.I)}`, `RI: ${sp(V.KLEIN.RI)} = IR`, 'R∘R = I∘I = e', 'R∘RI = I,  I∘RI = R', 'not cyclic: each order ≤ 2'];
const klein = set('kl', (l) => { const k = shotAt(l); const n = k === 0 ? 1 + Math.min(3, Math.floor(clamp01((l - 1.0) / 2.4) * 4)) : 4;
  return [floor('kl-floor'), ...frame('klf', FOUR_ROWS.map((r, i) => (i < n ? r : [])), FOUR_O), ...slateAt('kl', KLEIN_LINES, l, T6, [1, 1, 2, 3, 3, 4], [1, 1, 2, 3, 3, 4])];
}, () => ['e', 'R', 'I', 'RI'].map((t, i) => { const y = FOUR_O.y + (1.5 - i) * (FOUR_O.h + 0.12); return lab(`r${i}`, t, [STRIP.x - STRIP.w / 2 + 0.25, y + 0.17, -0.9], { tone: i ? 'gold' : 'light', size: 'xs' }); }));
const SHIFT_LINES = [`T5∘I: ${sp(V.T5I)}`, `I∘T5: ${sp(V.IT5)}`, 'differ by 2k = 10', `T and I mod 12: order ${TI.order}`, `doubling: ${V.AUG.join(', ')}, ...`];
const shift = set('sh', (l) => { const k = shotAt(l, T5); const rows = k === 0 ? [V.THEME, V.KLEIN.I] : [V.T5I, V.IT5];
  return [floor('sh-floor'), ...table('sht'), ...musicBox('shm', 0), ...frame('shf', rows, { h: 0.62, dp: 0.035, axis: true }), ...slateAt('sh', SHIFT_LINES, l, T5, [1, 2, 2, 3, 3], [1, 2, 2, 3, 3]),
    ...(k === 4 ? posted('sha', 0.05, [`${V.AUG.join(', ')} beats:`, 'infinite order'], { y: GROUND + 1.9, z: -1.05, h: 0.14, inks: ['gold', 'chalk'] }) : [])];
}, (l) => { const k = shotAt(l, T5); const y0 = STRIP.y + 0.37; const y1 = STRIP.y - 0.37; return [
  lab('a', k === 0 ? 'theme' : 'T5 after I', [STRIP.x - STRIP.w / 2 + 0.6, y0 + 0.24, -0.9], { tone: 'gold', size: 'xs' }),
  lab('b', k === 0 ? 'I' : 'I after T5', [STRIP.x - STRIP.w / 2 + 0.6, y1 + 0.24, -0.9], { tone: 'gold', size: 'xs' }),
]; });
/** The consonance meter: a brass needle on a stone dial on the table, which the group does not move. */
const meter = (id) => { const c = [MB.x - 0.95, TBL.top + 0.05 + 0.4, MB.z];
  return [
    { id: `${id}-dial`, kind: 'disc', material: 'stone', channel: 1, tint: '#3d3934', pos: c, radius: 0.32, thick: 0.08, g: 60 },
    { id: `${id}-foot`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [c[0], TBL.top + 0.05 + 0.04, c[2]], size: [0.3, 0.08, 0.16], g: 20 },
    { id: `${id}-needle`, kind: 'bar', material: 'brass', channel: 1, a: [c[0], c[1], c[2] + 0.09], b: [c[0] + 0.2, c[1] + 0.12, c[2] + 0.09], thick: 0.02, g: 10, float: 'the needle on its pin' },
  ]; };
const crabSet = set('cr', (l) => { const k = shotAt(l, T5); const rows = k === 2 ? [V.PAL, [...V.PAL].reverse()] : [V.CRAB.upper, V.CRAB.lower];
  return [floor('cr-floor'), ...table('crt'), ...musicBox('crm', l * 1.6), ...(k >= 3 ? meter('crk') : []), ...frame('crf', rows, { h: 0.62, dp: 0.035, mid: true })];
}, (l) => { const k = shotAt(l, T5); return [
  lab('u', 'upper: forwards', [STRIP.x - STRIP.w / 2 + 0.6, STRIP.y + 0.61, -0.9], { tone: 'gold', size: 'xs' }),
  lab('d', 'lower: backwards', [STRIP.x - STRIP.w / 2 + 0.6, STRIP.y - 0.13, -0.9], { tone: 'gold', size: 'xs' }),
  lab('brk', 'the group finds copies, not good sound', [-2.4, TBL.top + 0.5, 0.3], { tone: 'ember', size: 'xs', alpha: k >= 3 ? 1 : 0 }),
]; });

export const SETS = turnSets(PLAY, { roll, klein, shift, crab: crabSet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
