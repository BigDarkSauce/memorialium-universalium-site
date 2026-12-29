/**
 * Deep dive gf19d1 of the GEB foundations (book gebf), "Arithmetic speaks about its own proofs" (plan section 4, gf19 dive 1;
 * coverage/s5.json scenes `tapestry` and `rigor`): Prf and sub are primitive recursive, so represented in Q; one formula read two
 * ways, through the key card of a code; Diag is functional in Q; the numeral of 320302321 symbols nobody writes; a second key
 * card gives the same cloth a second plan; GEB's proof-pair claim made exact; the cases counted. Every value is computed by
 * js/core/gebf/arith.js, gf19-cinema.js and gf18-cinema.js (./gf19-values.js). The loom weaves from cards as a Jacquard loom does:
 * a chain of cards, one card a row of the cloth, a hole lifting its thread.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, win, floor, txt, GROUND, kerb, plaque, textBoard, lamps, loom, card, range } from './gf19-kit.js';
import { keyed, fr, stage as stageBy, T6, beats as B } from './gf18-play.js';
import { shotAt, slate } from './gf18-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf19-values.js';
import * as A from '../../../../core/gebf/arith.js';
import { codonOf } from '../../../../core/gebf/gf18-cinema.js';
import { PROOFS as ALL } from './gf19-rigor.js';

export const PAT = Object.freeze({ tapestry: 'ooooo', diag: 'owwoo', card: 'ooo', rigor: 'ooo' });
/** What a phone shows at each caption: t the thing the caption speaks of, f the slate (a line that is pure formula, only on w). */
export const MARK = Object.freeze({ tapestry: 'ttttt', diag: 'tfftt', card: 'ttt', rigor: 'ttt' });
const stage = (o, pat, thing) => stageBy(o, pat, thing, MARK[o.id]);
const T5 = T6.slice(0, 5);
const LOOMP = fr([-2.6, -0.55, 0], 5.6);
export const PLAY = Object.freeze(keyed({
  id: 'gf19d1',
  title: 'Arithmetic speaks about its own proofs',
  scenes: [
    stage({
      id: 'tapestry', dur: 20, title: 'One cloth, two readings',
      beats: B(T5, [
        'Prf(x, y) is primitive recursive, so a formula Prf represents it in Q.',
        'Read by number, Prf(m̄, n̄) relates two numbers through + and ·.',
        'Read through the key card: the string coded m proves the one coded n.',
        'The link is the code, outside the formula: strings matched to numbers.',
        'GEB\'s proof-pair claim, made exact: proof-pairs are represented in Q, so in TNT.',
      ]),
    }, PAT.tapestry, [[-2.5, -1.1, 0], 6.6, LOOMP]),
    stage({
      id: 'diag', dur: 20, title: 'diag, functional in Q',
      beats: B(T5, [
        'diag(x) = sub(x, x): put the numeral of x into the formula coded x.',
        'Diag(x, y) is functional: Q ⊢ ∀y (Diag(n̄, y) ↔ y = diag(n)‾).',
        'That uniqueness is what episode 20\'s diagonal lemma leans on.',
        `GEB's codons give a=a the code ${V.CODON_AA}; its numeral has ${V.CODON_NUMERAL} symbols.`,
        `diag of a=a has ${V.grouped(V.DIAG_CODON_LEN)} symbols. Nobody writes it; Q proves facts about it.`,
      ]),
    }, PAT.diag, [[-2.5, -1.1, 0], 6.6, LOOMP]),
    stage({
      id: 'card', dur: 14, title: 'A second key card',
      beats: B([0.4, 4.4, 8.4], [
        `Our prime powers give a=a the code ${V.PRIME_AA}; GEB's codons ${V.CODON_AA}.`,
        'Another card makes the same formula about other pairs of strings.',
        'What stays: some formula of numbers expresses provability, for any decent code.',
      ]),
    }, PAT.card, [[-2.3, -0.8, 0], 7.0, fr([-2.3, -0.55, 0], 6.4)]),
    stage({
      id: 'rigor', dur: 14, title: 'The cases, counted',
      beats: B([0.4, 4.4, 8.4], [
        `β's bounded graph: ${V.BETA_GRAPH.ok} of ${V.BETA_GRAPH.total} remainders right; toy Prf: ${V.TOY_PRF.agree} of ${V.TOY_PRF.cases} verdicts.`,
        `sub(⌜a=a⌝, n) for n = 0 to 19: ${V.SUBS.agree} of ${V.SUBS.cases} codes right.`,
        'These runs test our code; representability itself is proved on paper.',
      ]),
    }, PAT.rigor, [[-2.3, -0.8, 0], 7.0, fr([-2.3, -0.4, 0], 6.4)]),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words; read before the design: the Open Logic Project, "Incompleteness and Provability" (Lemma inp.2, the fixed-point lemma, uses diag(x, y) representing diag and the uniqueness ∀y (diag(n̄, y) → y = m̄); Prf_T is decidable, hence representable in Q; Gödel\'s 45th relation xBy and 46th Bew; CC BY); the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems" section 2.2 (strong representability; exactly the decidable relations are strongly representable); Wikipedia, "Diagonal lemma" (T ⊢ δ(⌜φ⌝, y) ↔ y = ⌜φ(⌜φ⌝)⌝; Gödel 1931 used an instance, Carnap 1934 first stated it generally; computability of diag depends on the numbering); on how the thing shown is built: Wikipedia, "Jacquard machine" (cards laced into a chain, one card a row of the design; a hole lets its rod pass and its hook lift the warp threads)',
  href: 'https://builds.openlogicproject.org/content/incompleteness/incompleteness-provability/incompleteness-provability.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every code, length and count is our own computation. The loom pictures two readings of one object; the second reading is in the code we chose, not in the cloth.',
});

/** This dive's own anchors (the dive kit's mod.ANCHORS): things of a weaving room. */
export const ANCHORS = Group('Weaving room', Anchor('loom', 'weaves one cloth from a chain of cards'), Anchor('lamp', 'lights when a case is checked'));
export const CAST = Object.freeze([
  part('Prf read two ways', 'tapestry', 'thread', 'tapestry',
    'the woven cloth is the formula Prf(m̄, n̄): its rows are numbers in a pattern; read with the key card the same rows are lines of a proof', 'a loom with its warp and woven rows in two colours, a key card standing beside',
    'gf19d1.tapestry', 'The cloth seems to hold its second meaning in its threads; that meaning lives in the key card, the code we chose, and a second card reads another plan.'),
  part('the code', 'punched card', 'wax', 'card',
    'each card is one code table: its holes say which number each symbol gets; two cards, two numbers for one formula', 'two cream cards standing in wooden feet, a row of holes along the top, the table written below',
    'gf19d1.card', 'A card is chosen once and can be swapped for another without the cloth changing; a code must be computable, or the second reading is lost.'),
  part('diag', 'loom', 'wood', 'diag',
    'the loom weaves a formula with its own number put in: the warp is the formula, the weft its numeral', 'the wooden loom frame, its warp stretched between the beams',
    'gf19d1.diag', 'A loom weaves its cloth in hours; the numeral of 320302321 symbols is never woven at all, only proved about.'),
  part('the cases checked', 'lamp', 'gold', 'rigor',
    'each gold lamp is one case of the three checks, lit when it comes out right', 'three rows of brass cups on iron rails, gold lamps lit',
    'gf19d1.rigor', 'Sixty lit lamps are sixty cases; representability covers every number, which no row of lamps can hold.'),
]);

export const PROOFS = Object.freeze({
  'gf19d1.tapestry': P('One proof, two readings that agree: for 10 chains 0=0, S0=S0, …, Sⁿ0=Sⁿ0 and the same 10 with their last line broken, the toy check on the codes (arith.prf) gives the same verdict as a check on the strings written here (each line is 0=0 or is S…=S… of an earlier line t=u).',
    () => {
      let cases = 0; const num = (k) => `${'S'.repeat(k)}0`;
      const byString = (ls) => ls.every((s, i) => s === '0=0' || ls.slice(0, i).some((t) => s === `S${t.split('=')[0]}=S${t.split('=')[1]}`));
      for (let n = 1; n <= 10; n += 1) for (const broken of [false, true]) {
        cases += 1; const ls = Array.from({ length: n + 1 }, (_, k) => `${num(k)}=${num(k)}`); if (broken) ls[n] = `${num(n + 1)}=${num(n + 1)}`;
        const onCodes = A.prf(ls.map(A.code), A.code(ls.at(-1))).ok;
        if (onCodes !== byString(ls) || onCodes === broken) return { ok: false, cases, fault: `${n}${broken ? ' broken' : ''}` };
      }
      return { ok: true, cases };
    }),
  'gf19d1.diag': P('diag on twenty numerals: for n = 0..19, sub(⌜a=a⌝, n) decodes to the string Sⁿ0=Sⁿ0, whose length is 2n + 3 (two numerals of n + 1 symbols and the sign =). Negative: a code whose a is bound (∀a:a=a) is refused.',
    () => {
      let cases = 0; const x = A.code('a=a');
      for (let n = 0; n < 20; n += 1) { cases += 1; const s = A.decode(A.sub(x, BigInt(n))); if (s !== `${'S'.repeat(n)}0=${'S'.repeat(n)}0` || [...s].length !== 2 * n + 3) return { ok: false, cases, fault: `n = ${n}` }; }
      try { A.sub(A.code('∀a:a=a'), 1n); return { ok: false, cases, fault: 'a bound a was replaced' }; } catch { /* refused */ }
      return { ok: true, cases };
    }),
  'gf19d1.card': ALL['gf19d1.card'],
  'gf19d1.rigor': ALL['gf19d1.tapestry'],
});

// ================================================ sets ===================================================================
const WEFT = ['#c0442c', '#d8c08a'];
/** Rows woven by local time l (one every 0.5 s from the opening, up to 16). */
const rowsAt = (l) => Math.max(0, Math.min(16, Math.floor((l - 0.6) / 0.5)));
const sym = (f) => (s) => `${s} → ${f(s)}`;
const CARD_A = [['0', 'S'], ['=', 'a']].map((r) => r.map(sym((s) => A.CODES[s])).join('  ')).concat(`a=a → ${V.PRIME_AA}`);
const CARD_B = [['0', 'S'], ['=', 'a']].map((r) => r.map(sym((s) => codonOf(s))).join('  ')).concat(`a=a → ${V.CODON_AA}`);
const keyCard = (id, lines, x, o = {}) => card(id, x, GROUND + 0.95, 0.1, lines, { h: 0.15, ...o });
const tapestry = set('tp', (l) => [
  floor('tp-floor'),
  ...loom('tpl', -3.7, -0.1, rowsAt(l), WEFT, { w: 1.6, H: 2.2 }),
  ...keyCard('tpc', CARD_A, -1.3),
  ...kerb('tpk', -4.9, -0.2, 0.75, [[-3.7, 'by number'], [-1.3, 'by the key card', 'gold']], { h: 0.15 }),
], (l) => [
  lab('brk', 'the second reading is in the card, not the cloth', [-2.5, GROUND + 2.75, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 12.9, 13.5) }),
]);
const DGL = ['Diag(x, y) represents diag:', '  Q ⊢ ∀y (Diag(n̄, y)', '        ↔ y = diag(n)‾)', 'one value, provably'];
const diag = set('dg', (l) => {
  const k = shotAt(l);
  return [
    floor('dg-floor'),
    ...loom('dgl', -3.7, -0.1, 16, WEFT, { w: 1.6, H: 2.2 }),
    ...keyCard('dgc', CARD_B, -1.3),
    ...(k >= 3 ? plaque('dgp', -1.3, k === 3 ? [`x = ${V.CODON_AA}`, `numeral: ${V.CODON_NUMERAL} symbols`] : ['diag(⌜a=a⌝):', `${V.grouped(V.DIAG_CODON_LEN)} symbols`], { z: 0.1, y: GROUND + 2.05, h: 0.15, inks: ['chalk', 'gold'], float: 'a plaque standing above the card' }) : []),
    ...slate('dg', DGL, l, [1, 1, 1, 2], [1, 1, 1, 2], 5),
  ];
});
const cardSet = set('cd', (l) => {
  const k = shotAt(l, [0.4, 4.4, 8.4]);
  return [
    floor('cd-floor'),
    ...loom('cdl', -2.4, -0.3, 16, WEFT, { w: 1.6, H: 2.2 }),
    ...keyCard('cda', CARD_A, -4.3),
    ...keyCard('cdb', CARD_B, -0.5, { from: 0 }),
    ...kerb('cdk', -5.2, 0.4, 0.75, [[-4.3, 'our card'], [-2.4, 'one cloth'], [-0.5, 'GEB\'s codons', k >= 1 ? 'gold' : 'chalk']], { h: 0.15 }),
  ];
}, (l) => [
  lab('brk', 'aboutness lives in the card, not the cloth', [-2.4, GROUND + 2.75, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 4.9, 5.5) }),
]);
const rigor = set('rq', () => [
  floor('rq-floor'),
  ...[V.BETA_GRAPH.ok, V.TOY_PRF.agree, V.SUBS.agree].flatMap((n, r) => lamps(`rq${r}`, -4.6, 0.21, GROUND + 2.3 - r * 0.6, -0.2 + r * 0.2, 20, (i) => i < n)),
  ...kerb('rqk', -5.0, 0.4, 0.75, [[-3.9, 'β graph'], [-2.4, 'toy Prf'], [-0.9, 'sub']], { h: 0.15 }),
], (l) => [
  lab('rows', 'one lamp per case', [-2.45, GROUND + 2.8, -0.2], { tone: 'light', size: 'xs', alpha: win(l, 3.8, 4.4) }),
]);

export const SETS = turnSets(PLAY, { tapestry, diag, card: cardSet, rigor }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { range };
