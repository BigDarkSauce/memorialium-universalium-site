/**
 * Deep dive gf18d2 of the GEB foundations (book gebf), "The code is a choice: recoding and MIU as arithmetic" (plan section 4,
 * gf18 dive 2; coverage/s5.json scenes `maps` and `rigor`): one valley drawn in two inks with tracing paper between: GEB's
 * codons (a=a is 320302320), our primes (2700000000) and a third table (0=0 is 2430) name the same strings through a computable
 * translation, 84 of 84 both ways; an acceptable coding and a scrawled one; the MIU rules done as arithmetic (M = 3, I = 1,
 * U = 0); meta-mathematics as mathematics and the corner quotes; 20 of 20. Every number is computed by js/core/gebf/arith.js
 * and gf18-cinema.js (./gf18-values.js).
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, win, floor, proof, inksFor, GROUND, SLATE, kerb, plaque, mapSheet, tracing, slideRule, mapTable, TABLE, INK_RED, INK_BLUE, lamps } from './gf18-kit.js';
import { keyed, fr, stage as stageBy, T6, beats as B } from './gf18-play.js';
import { turnSets } from './gf17.js';
import * as V from './gf18-values.js';
import * as Ar from '../../../../core/gebf/arith.js';
import { PROOFS as ALL } from './gf18-rigor.js';

const shotAt = (l, times = T6) => Math.max(0, times.filter((t) => l >= t).length - 1);
const slate = (id, lines, l, froms, lights, n) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, T6.slice(0, n), lights) });

export const PAT = Object.freeze({ maps: 'ooooo', scrawl: 'owwo', miu: 'ooooo', meta: 'oooo', rigor: 'oo' });
/** What a phone shows at each caption: t the thing the caption speaks of, f the slate (a line that is pure formula, only on w). */
export const MARK = Object.freeze({ maps: 'ttttt', scrawl: 'tfft', miu: 'ttttt', meta: 'tttt', rigor: 'tt' });
const stage = (o, pat, thing) => stageBy(o, pat, thing, MARK[o.id]);
const ROOM = [[-2.4, -0.75, 0], 7.2, fr([-2.4, -0.1, 0], 6.2)];
const MX = Object.freeze([-4.35, -2.45, -0.55]);
const MY = GROUND + 1.6;

export const PLAY = Object.freeze(keyed({
  id: 'gf18d2',
  title: 'The code is a choice: recoding and MIU as arithmetic',
  scenes: [
    stage({
      id: 'maps', dur: 20, title: 'One valley, two inks',
      beats: B(T6, [
        { say: 'The code is a choice: many tables, one syntax.', concept: 'recoding invariance' },
        `a=a: GEB's codons give ${V.CODON_AA}; our primes give ${V.PRIME_AA}.`,
        `0=0 under the Stanford Encyclopedia's table is ${V.SEP_00}; ours is ${V.C1}.`,
        'The tracing paper: read three digits a symbol, write the prime powers, and back.',
        `All ${V.BIJ.strings} short strings over 0, S, =, a: ${V.BIJ.ok} translate both ways.`,
      ]),
    }, PAT.maps, ROOM),
    stage({
      id: 'scrawl', dur: 16, title: 'A map nobody can read',
      beats: B(T6, [
        'A coding is acceptable when a computable translation runs each way.',
        'Then decidable, listable and definable sets stay so under the other code.',
        'A scrawl: give each formula in turn the next number of an undecidable set.',
        '"x codes a formula" becomes undecidable, and the argument breaks.',
      ]),
    }, PAT.scrawl, ROOM),
    stage({
      id: 'miu', dur: 20, title: 'MIU done with arithmetic',
      beats: B(T6, [
        `Digits for MIU: M 3, I 1, U 0, so MI is ${V.MI_NUM}.`,
        `Rule 1, xI → xIU: ending in 1, times 10: ${V.MI_NUM} → ${V.MIU.find((r) => r.rule === 1).result}.`,
        `Rule 2, Mx → Mxx: ${V.MI_NUM} → ${V.MIU.find((r) => r.rule === 2).result}, and MU = ${V.MU_NUM} → ${V.MU2[0].result}.`,
        'Rules 3 and 4 cut and join digits with powers of ten.',
        `Provability becomes arithmetic: ${V.MI_NUM} is an MIU-number, ${V.MU_NUM} ${V.MIU_THM.MU ? 'is too' : 'is not'}.`,
      ]),
    }, PAT.miu, ROOM),
    stage({
      id: 'meta', dur: 16, title: 'A number is a name',
      beats: B(T6, [
        'A claim about strings becomes a claim about numbers: meta-mathematics is mathematics.',
        `${V.C1} is not the formula 0=0; it is the formula's name.`,
        `Corner quotes mark the name: ⌜0=0⌝ = ${V.C1}, written as a numeral.`,
        'Through diag, a formula can hold the numeral of its own code.',
      ]),
    }, PAT.meta, ROOM),
    stage({
      id: 'rigor', dur: 12, title: 'The cases, counted',
      beats: B([0.4, 5.6], [
        `${V.AGREE.strings} MIU strings: arithmetic and string rules agree on ${V.AGREE.agree} of ${V.AGREE.strings}.`,
        'These runs test our code. On paper, the agreement holds for every string.',
      ]),
    }, PAT.rigor, ROOM),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words; read before the design: Wikipedia, "Gödel numbering" (infinitely many numberings; effective: formulas and numbers converted back and forth mechanically; rules as arithmetical functions) and "MU puzzle" (the four rules, the invariant, the rules as arithmetic with M = 3, I = 1, U = 0); the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems" and its supplement "Gödel Numbering" (symbol numbers chosen arbitrarily, 0=0 as 2^1·3^5·5^1 = 2430 in its table, the coding must be effective, every relation decidable but provability); on how tracing paper is made and used: Wikipedia, "Tracing paper"',
  href: 'https://plato.stanford.edu/entries/goedel-incompleteness/sup1.html',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every code is our own computation; the S of the third table (3) is our choice beside the encyclopedia\'s 0 and =. A map loses detail; a coding loses nothing.',
});

export const ANCHORS = Group('Lamps', Anchor('lamp', 'lights when a case is checked'), Anchor('easel', 'holds a sheet upright to be read'));
export const CAST = Object.freeze([
  part('recoding invariance', 'map', 'wax', 'maps',
    'each parchment map is one coding of the same strings; its ink is the table; the route is one string drawn in both', 'two parchment sheets in easels, contours and a route in red and in blue ink',
    'gf18d2.maps', 'A third map drawn in an unreadable scrawl: no route can be traced onto it, as an unacceptable coding breaks the argument; and a real map loses detail, a coding none.'),
  part('the computable translation', 'tracing paper', 'glass', 'maps',
    'the tracing paper between the maps is the translation: read one code symbol by symbol, write the other', 'a pale translucent sheet in a wooden frame on its foot, the route traced on it',
    'gf18d2.recode', 'Tracing copies a line by eye and blurs it; the translation is exact and mechanical, and runs both ways.'),
  part('MIU as arithmetic', 'slide rule', 'wood', 'miu',
    'the slider moves the digits: rule 1 shifts a number one place (times 10), rule 2 sets a copy of the tail beside it', 'a wooden slide rule lying on the map table, its slider pushed out',
    'gf18d2.miu', 'A slide rule multiplies only roughly, by lengths; the MIU arithmetic is exact, with division and remainder by powers of ten.'),
  part('the cases checked', 'lamp', 'gold', 'rigor',
    'each gold lamp is one MIU string whose arithmetic rules gave exactly the strings\' numbers', 'a row of brass cups on an iron rail, gold lamps lit',
    'gf18d2.rigor', 'Twenty lamps are twenty strings tested; the agreement of the rules is proved for every string.'),
]);

export const PROOFS = Object.freeze({
  'gf18d2.maps': ALL['gf18d2.maps'],
  'gf18d2.recode': P('The translation codon ↔ prime power through the string is a bijection on the 84 strings of length 1 to 3 over 0, S, =, a: 84 different codon numbers, 84 different prime-power numbers, each mapped onto the other and back.',
    () => {
      const ss = V.G.strings(['0', 'S', '=', 'a'], 3); const cs = new Set(ss.map((s) => V.G.codonOf(s))); const ps = new Set(ss.map((s) => Ar.code(s)));
      if (cs.size !== 84 || ps.size !== 84) return { ok: false, cases: 0, fault: 'two strings share a code' };
      let cases = 0; for (const s of ss) { cases += 1; if (V.G.codonToPrime(V.G.codonOf(s)) !== Ar.code(s)) return { ok: false, cases, fault: s }; }
      return { ok: true, cases };
    }, { cases: 84, domain: 'every string of length 1 to 3 over 0, S, =, a' }),
  'gf18d2.miu': P('MIU as arithmetic on 20 strings M[IU]* of length 2 to 5: the arithmetic rules give exactly the numbers of the strings the string rules give (40 rule uses); MI → 310 and 311; MU = 30 → 300 only.',
    () => {
      const m = Ar.miuAgree(20); if (m.agree !== 20) return { ok: false, cases: m.agree, fault: 'a string disagreed' };
      const r = Ar.miuArith(31n).map((x) => x.result).sort(); if (r.join() !== '310,311') return { ok: false, cases: 20, fault: 'MI' };
      const u = Ar.miuArith(30n).map((x) => x.result); if (u.join() !== '300') return { ok: false, cases: 20, fault: 'MU' };
      return { ok: true, cases: 20 + 2 };
    }),
  'gf18d2.rigor': P('The same 20 MIU strings checked rule by rule: every rule use (40) agrees.',
    () => { const m = Ar.miuAgree(20); return m.agree === m.strings && m.applications === 40 ? { ok: true, cases: m.applications } : { ok: false, cases: m.agree, fault: 'disagreement' }; }),
});

// ================================================ sets ===================================================================
const maps = set('mp', (l) => {
  const k = shotAt(l);
  return [
    floor('mp-floor'),
    ...mapSheet('mpm0', MX[0], MY, -0.2, INK_RED),
    ...tracing('mpt', MX[1], MY, 0.05, { route: k >= 3 }),
    ...mapSheet('mpm1', MX[2], MY, -0.2, INK_BLUE),
    ...kerb('mpk', -5.2, 0.4, 0.75, k === 2
      ? [[MX[0], `0=0: ${V.SEP_00}`], [MX[2], `0=0: ${V.C1}`, 'gold']]
      : k === 4 ? [[MX[1], `${V.BIJ.ok} of ${V.BIJ.strings} both ways`, 'gold']]
        : [[MX[0], `a=a: ${V.CODON_AA}`], [MX[2], `a=a: ${V.PRIME_AA}`, 'gold']], { h: 0.165 }),
  ];
}, (l) => [
  lab('brk', 'a map loses detail; a coding loses nothing', [MX[1], MY + 1.0, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 13.0, 13.6, 16.0, 16.4) }),
]);
const SCL = ['acceptable: computable', '  translation both ways', 'scrawl: codes from an', '  undecidable set'];
const scrawl = set('sc', (l) => {
  const k = shotAt(l);
  return [
    floor('sc-floor'),
    ...mapSheet('scm0', MX[0], MY, -0.2, INK_RED),
    ...tracing('sct', MX[1], MY, 0.05, { route: k < 2 }),
    ...mapSheet('scm1', MX[2], MY, -0.2, '#4a4038', { scrawl: true }),
    ...kerb('sck', -5.2, 0.4, 0.55, [[MX[1], k >= 2 ? 'the route cannot be traced' : 'computable both ways', k >= 2 ? 'rust' : 'chalk']], { h: 0.165 }),
    ...slate('sc', SCL, l, [0, 0, 2, 2], [0, 0, 2, 2], 4),
  ];
}, (l) => [
  lab('brk', 'an unacceptable coding breaks the argument', [-2.4, MY + 1.0, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 12.9, 13.5) }),
]);
const MIU_STEPS = Object.freeze([['MI', `${V.MI_NUM}`], ['MIU', `${V.MIU.find((r) => r.rule === 1).result}`], ['MII', `${V.MIU.find((r) => r.rule === 2).result}`], ['MUU', `${V.MU2[0].result}`]]);
const miu = set('mu', (l) => {
  const k = shotAt(l);
  const shown = k === 0 ? [MIU_STEPS[0]] : k === 1 ? MIU_STEPS.slice(0, 2) : k === 2 ? [MIU_STEPS[0], MIU_STEPS[2], ['MU', `${V.MU_NUM}`], MIU_STEPS[3]] : k === 3 ? [['xIIIy → xUy', '111 → 0'], ['xUUy → xy', '00 → none']] : [[`${V.MI_NUM}: MI`, V.MIU_THM.MI ? 'theorem' : 'not one'], [`${V.MU_NUM}: MU`, V.MIU_THM.MU ? 'theorem' : 'not one']];
  return [
    floor('mu-floor'),
    ...mapTable('mut'),
    ...slideRule('mur', -3.6, k === 1 ? 0.3 : k === 2 ? 0.55 : 0),
    ...plaque('mup', -0.9, ['M 3 · I 1 · U 0', ...shown.map(([a, b]) => (k === 3 ? `${a}: ${b}` : `${a} = ${b}`))], { z: 0.95, y: GROUND + 1.55, h: 0.16, inks: ['chalk', ...shown.map((_, i) => (k === 4 && i === 1 ? 'rust' : i === shown.length - 1 && k ? 'gold' : 'chalk'))], float: 'a plaque on its stand' }),
  ];
});
const meta = set('me', (l) => {
  const k = shotAt(l);
  return [
    floor('me-floor'),
    ...mapSheet('mem0', MX[0], MY, -0.2, INK_RED),
    ...mapSheet('mem1', MX[2], MY, -0.2, INK_BLUE),
    ...plaque('mep', MX[1], k === 3 ? ['diag: a formula', 'holding its code'] : k === 0 ? ['about strings', '⇔ about numbers'] : ['0=0', `⌜0=0⌝ = ${V.C1}`], { z: 0.3, y: GROUND + 1.2, h: 0.17, inks: ['chalk', 'gold'], float: 'a plaque on its stand' }),
  ];
});
const rigor = set('rq', (l) => [
  floor('rq-floor'),
  ...lamps('rql', -4.6, 0.22, GROUND + 1.6, 0.0, V.AGREE.strings, (i) => i < V.AGREE.agree),
  ...kerb('rqk', -5.2, 0.4, 0.55, [[-2.5, `${V.AGREE.agree} of ${V.AGREE.strings} strings agree`, 'gold']], { h: 0.16 }),
], (l) => [
  lab('rows', 'one lamp per MIU string', [-2.5, GROUND + 2.05, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6) }),
]);

export const SETS = turnSets(PLAY, { maps, scrawl, miu, meta, rigor }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
