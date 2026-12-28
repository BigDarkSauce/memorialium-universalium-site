/**
 * Deep dive gf16d1 of the GEB foundations (book gebf), "Hilbert's decision problem" (plan section 4, gf16 dive 1; coverage/s4.json
 * scene `notary`): the question of 1928; validity is listable (completeness) but a notary can only wait on an unproved
 * sentence; a machine's run written as sentences in the style of the Open Logic Project's τ(M, w), whose rules, applied step by
 * step, force the halting state exactly when the machine halts (gf16-cinema.tau and chainFacts, on the unary adder); eight rows
 * decide a three-letter formula, while structures have no bound; decidable fragments and theories, stated.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G as Grp, A } from '../palettes/kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, kerb, range, boardFrame, board, desk, papers, sealed, sealPress, DESK } from './gf16-kit.js';
import { phoned, cuts, fr, keyed, shots, W } from './gf16-play.js';
import { fog } from './gf13-kit.js';
import * as V from './gf16-values.js';

export { PROOFS } from './gf16-rigor.js';

const tt = [0.4, 4.4, 8.4, 12.4, 16.4, 20.4];
const shotAt = (l, times) => Math.max(0, times.filter((t) => l >= t).length - 1);
const PH = Object.freeze({ slate: fr([2.95, -0.3, 0], 4.6), desk: fr([-2.6, -0.85, 0], 4.8), board: fr([-2.45, 0.35, 0], 4.9), rows: fr([-2.45, 0.2, 0], 5.2) });
const W1 = (d) => W(d, [-0.3, -0.45, 0], 10.4, 1.45, 8.7);
const NEAR = (d) => W(d, [-0.1, -0.95, 0], 9.6, 1.2, 8.0);
const B = (ts, lines) => lines.map((s, i) => (typeof s === 'string' ? { at: ts[i], say: s } : { at: ts[i], ...s }));

export const ANCHORS = Grp('Notary\'s office', A('gear', 'shows the notary is clockwork, following rules without judgement'));

// ---- values -------------------------------------------------------------------------------------------------------------
/**
 * A rule sentence as the board writes it: the universal prefix stated once above, the outer brackets dropped, commas unspaced,
 * and φ(x, y) written φ (its meaning is a line of its own on the board): at most 40 letters.
 */
export const ruleLine = (s) => s.replace(/^∀x∀y \(\((.*)\) → \((.*)\)\)$/u, '$1 → $2').replace(/, /g, ',').replace(/ ∧ /g, '∧').replace(/∧φ\(x′?,y\)$/u, '∧φ');
export const RULE_LINES = Object.freeze(V.TAU.rules.map(ruleLine));
export const STEPS = V.TAU_RUN.steps;
/** The fact the rules force about the state at each time n (cells numbered from 1, as τ numbers them). */
const num = (n) => `0${'′'.repeat(n)}`;
export const stateFact = (n) => { const f = V.FACTS[n]; return `Q${f.state}(${num(f.head)}, ${n ? num(n) : '0'})`; };
/** The reduce scene's beats; the run is applied step by step under the fourth caption, one shot per step. */
export const RT = Object.freeze([0.4, 4.4, 8.4, 12.4, 16.4, 20.4, 24.4]);
export const REDUCE_SHOTS = Object.freeze([0.4, 4.4, 8.4, 12.4, 13.0, 13.6, 14.2, 14.8, 15.4, 16.4, 20.4, 24.4]);
const factAt = (l) => Math.min(STEPS, Math.max(0, shotAt(l, REDUCE_SHOTS) - 3));
export const ROWS_SHOWN = V.FORMULA_TABLE.rows.length;

export const PLAY = Object.freeze(keyed({
  id: 'gf16d1',
  title: 'Hilbert\'s decision problem',
  scenes: [
    {
      id: 'question', dur: 18, title: 'The question of 1928',
      beats: B(tt.slice(0, 4), [
        'Hilbert and Ackermann, 1928: decide by method whether any first-order sentence is valid.',
        'Valid: true in every structure, of any size, finite or infinite.',
        'A yes needs only a method; a no needs "method" made precise.',
        'Church, 1936, with λ-calculus; Turing, 1936, with machines: no method exists.',
      ]),
      camera: phoned(NEAR(18), cuts([[0, PH.desk], [13.1, PH.slate]])),
      shots: shots(tt.slice(0, 4)),
    },
    {
      id: 'notary', dur: 20, title: 'A notary who cannot refuse',
      beats: B(tt.slice(0, 4), [
        'Completeness: valid exactly when provable, so the valid sentences can be listed.',
        'The notary checks each proof brought and seals it: validity is semi-decidable.',
        'Asked about a sentence with no proof yet, it can only wait.',
        'The notary is a program, not a judge: clockwork under the seal.',
      ]),
      camera: phoned(NEAR(20), cuts([[0, PH.desk], [17.1, PH.slate]])),
      shots: shots(tt.slice(0, 4)),
    },
    {
      id: 'reduce', dur: 30, title: 'A run written as sentences', model: 'our machine: the unary adder on 1 0 1',
      beats: B(RT, [
        'Qq(x, y): state q at cell x, time y; Sσ: what each cell holds.',
        `τ: ${V.TAU.start.length} start facts, ${V.TAU.order.length} order sentences, ${V.TAU.rules.length} rules: ${V.TAU.count} sentences.`,
        'φ in every rule: every other cell keeps its symbol from y to y′.',
        `Applied ${STEPS} times, rules, φ and order force QH at time ${STEPS}.`,
        'So if e halts on x, τ → ∃x∃y QH(x, y) is valid.',
        'If e never halts, its real run is a counter-model: τ true, α false.',
        'A validity decider would decide halting: so none exists.',
      ]),
      camera: phoned(W1(30), cuts([[0, PH.board], [21.1, PH.slate], [25.1, PH.board]])),
      shots: [{ at: REDUCE_SHOTS[0], dur: 3.0, stagger: 0.6, lift: 0.8 }, ...REDUCE_SHOTS.slice(1).map((t) => ({ at: t, dur: 0.6, stagger: 0.1 }))],
    },
    {
      id: 'rows', dur: 20, title: 'Eight rows, and no last row',
      beats: B(tt.slice(0, 4), [
        `Propositional logic: three letters, ${ROWS_SHOWN} rows, done. This one is a ${V.FORMULA_VERDICT.verdict}.`,
        'Quantifiers range over structures of every size: no table ends.',
        'Fragments stay decidable: one-place predicates only, for one.',
        'Addition alone, Presburger 1929, is decidable; with multiplication, not.',
      ]),
      camera: phoned(W1(20), cuts([[0, PH.rows], [17.1, PH.slate]])),
      shots: shots(tt.slice(0, 4)),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the Entscheidungsproblem and its negative answer; read before the design: R. Zach and the Open Logic Project, "Undecidability" (the sentences τ(M, w) and α(M, w), and τ → α valid iff M halts; open textbook, CC BY), the Stanford Encyclopedia of Philosophy, "The Church-Turing Thesis" (Hilbert and Ackermann 1928, Church and Turing 1936), and Wikipedia, "Entscheidungsproblem" (decidable fragments and theories); on how a seal is struck: Wikipedia, "Seal (emblem)" (matrices pressed into wax, lever and screw presses)',
  href: 'https://builds.openlogicproject.org/content/turing-machines/undecidability/undecidability.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The sentences are written by js/core/gebf/gf16-cinema.js tau from the adder\'s table, and the facts at each time are derived from their text by chainFacts and checked against turing.run; the truth table is js/core/geb/logic.js. Monadic logic and Presburger arithmetic are stated, not proved here.',
});

// ================================================ question ===============================================================
const QL = ['1928: decide validity', '  of any first-order sentence', 'valid: true in every structure', 'yes: show a method', 'no: define "method" first', '1936: Church (λ), Turing', '  (machines): no method'];
const officeBase = (pre, o = {}) => [
  ...desk(`${pre}d`),
  ...papers(`${pre}p`, DESK.x - 1.0, o.waiting ?? 8),
  ...sealPress(`${pre}s`, DESK.x, o.press ?? 0),
  ...sealed(`${pre}e`, DESK.x + 0.95, o.sealed ?? 0),
];
const question = set('qn', (l) => [
  floor('qn-floor'),
  ...officeBase('qn', { sealed: 3 }),
  ...proof('qn-pf', SLATE, QL, { h: 0.15, froms: [0, 0, 1, 2, 2, 3, 3], inks: inksFor(l, tt.slice(0, 4), [0, 0, 1, 2, 2, 3, 3]) }),
], (l) => [
  lab('desk', 'the notary\'s desk', [DESK.x, GROUND + 1.9, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
]);

// ================================================ notary =================================================================
const NL = ['valid ⇔ provable (completeness)', 'list all proofs: the valid', '  sentences are listable', 'unproved so far: wait', '  yes may come; no never', 'a program, not a judge'];
const notary = set('nt', (l) => {
  const k = shotAt(l, tt);
  return [
    floor('nt-floor'),
    ...officeBase('nt', { waiting: k >= 1 ? 4 : 8, sealed: k >= 1 ? 4 : 0, press: k === 1 ? 1 : 0 }),
    ...(k >= 2 ? [{ id: 'ntq-paper', kind: 'slab', material: 'stone', channel: 2, tint: '#d8c8a8', pos: [DESK.x, DESK.top + 0.007, DESK.z + 0.35], size: [0.4, 0.014, 0.28], g: 20, float: 'a sentence with no proof lying on the desk' }] : []),
    ...(k >= 3 ? [{ id: 'ntg-gear', kind: 'gear', material: 'brass', channel: 2, pos: [DESK.x, DESK.top + 0.55, DESK.z - 0.05 + 0.27], radius: 0.18, teeth: 12, angle: l * 0.6, thick: 0.04, g: 50, float: 'a gear turning in the press' }] : []),
    ...kerb('ntk', -4.4, -0.8, 1.0, [[-3.6, 'waiting'], [-1.65, `sealed ${k >= 1 ? 4 : 0}`]], { h: 0.15 }),
    ...proof('nt-pf', SLATE, NL, { h: 0.15, froms: [0, 0, 0, 2, 2, 3], inks: inksFor(l, tt.slice(0, 4), [0, 1, 1, 2, 2, 3]) }),
  ];
}, (l) => [
  lab('noproof', 'no proof yet: it waits', [DESK.x, GROUND + 2.3, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 12.0, 12.4) }),
]);

// ================================================ reduce =================================================================
const RB = boardFrame([-2.45, GROUND + 2.2, -0.4], 4.3, 2.95);
const RDL = ['Δ = τ(adder, 1 0 1)', `${V.TAU.start.length} start, ${V.TAU.order.length} order, ${V.TAU.rules.length} rules: ${V.TAU.count}`, 'φ: every other cell', '  keeps its symbol', `forced: ${stateFact(STEPS)}`, 'halts ⇒ τ → ∃x∃y QH valid', 'never halts: the real run', '  is a counter-model', 'decide validity ⇒', '  decide halting: no'];
/** The board's line for φ and for the order sentences (their full text is in τ; tests read them there). */
export const PHI_LINE = 'φ: every other cell keeps its symbol';
export const ORDER_LINE = 'order: x < x′, and < is transitive';
const LH = 0.255;
const reduce = set('rd', (l) => {
  const n = factAt(l); const k = shotAt(l, REDUCE_SHOTS);
  return [
    floor('rd-floor'),
    ...board('rdb', RB),
    txt('rdb-q', 'each line holds for every x, y and z:', [RB.x - 2.0, RB.y + 1.2, RB.z + 0.12], { h: 0.13, align: 'left', ink: 'chalk' }),
    txt('rdb-s', `start: ${V.TAU.start[0]}, tape ${V.TAU_X.join(' ')}, blanks`, [RB.x - 2.0, RB.y + 1.2 - LH, RB.z + 0.12], { h: 0.14, align: 'left', ink: 'chalk', from: 1 }),
    ...RULE_LINES.map((r, i) => txt(`rdb-r${i}`, r, [RB.x - 2.0, RB.y + 1.2 - (i + 2) * LH, RB.z + 0.12], { h: 0.14, align: 'left', ink: k >= 3 && n >= 1 && i === ruleUsed(n) ? 'gold' : 'chalk', from: 1 })),
    txt('rdb-p', PHI_LINE, [RB.x - 2.0, RB.y + 1.2 - 7 * LH, RB.z + 0.12], { h: 0.14, align: 'left', ink: k === 2 ? 'gold' : 'chalk', from: 1 }),
    txt('rdb-o', ORDER_LINE, [RB.x - 2.0, RB.y + 1.2 - 8 * LH, RB.z + 0.12], { h: 0.14, align: 'left', ink: 'chalk', from: 1 }),
    txt('rdb-a', `α: ${V.TAU.alpha}`, [RB.x - 2.0, RB.y + 1.2 - 9 * LH, RB.z + 0.12], { h: 0.14, align: 'left', ink: n === STEPS && k >= 3 ? 'gold' : 'chalk', from: 1 }),
    ...kerb('rdk', -4.7, -0.2, 0.9, [[-3.7, `time ${n}`], [-1.7, stateFact(n), n === STEPS && k >= 3 ? 'gold' : 'chalk']], { h: 0.15 }),
    ...proof('rd-pf', SLATE, RDL, { h: 0.15, froms: [0, 1, 2, 2, 8, 9, 10, 10, 11, 11], inks: inksFor(l, RT, [0, 1, 2, 2, 3, 4, 5, 5, 6, 6]) }),
  ];
});
/** The rule used to go from time n - 1 to time n. */
function ruleUsed(n) {
  if (n < 1) return -1; const f = V.FACTS[n - 1]; const read = String(f.cells.get(f.head) ?? '0');
  return V.TAU.rules.findIndex((s) => { const m = /^∀x∀y \(\(Q(\w)\(x′?, y\) ∧ S(\w)/u.exec(s); return m && m[1] === f.state && m[2] === read; });
}

// ================================================ rows ===================================================================
const TB = boardFrame([-3.3, GROUND + 2.0, -0.4], 2.6, 2.65);
const SB = boardFrame([-0.85, GROUND + 2.0, -0.4], 1.6, 2.65);
const bit = (b) => (b ? 'T' : 'F');
const TROWS = V.FORMULA_TABLE.rows.map((r) => `${r.atoms.map(bit).join(' ')}   ${bit(r.value)}`);
const ROWL = [`${ROWS_SHOWN} rows: a ${V.FORMULA_VERDICT.verdict}`, 'quantifiers: every structure', '  size 1, 2, 3, … no end', 'decidable: monadic (one-', '  place predicates only)', 'Presburger 1929: +, decidable', 'with ×: undecidable'];
const rows = set('rw', (l) => {
  const k = shotAt(l, tt);
  return [
    floor('rw-floor'),
    ...board('rwt', TB),
    txt('rwt-h', 'p q r   value', [TB.x - 1.05, TB.y + 1.08, TB.z + 0.12], { h: 0.14, align: 'left', ink: 'gold' }),
    ...TROWS.map((t, i) => txt(`rwt-r${i}`, t, [TB.x - 1.05, TB.y + 0.78 - i * 0.26, TB.z + 0.12], { h: 0.14, align: 'left', ink: 'chalk' })),
    ...board('rws', SB, { from: 1 }),
    txt('rws-h', 'size', [SB.x - 0.6, SB.y + 1.08, SB.z + 0.12], { h: 0.14, align: 'left', ink: 'gold', from: 1 }),
    ...range(6).map((i) => txt(`rws-r${i}`, String(i + 1), [SB.x - 0.4, SB.y + 0.78 - i * 0.26, SB.z + 0.12], { h: 0.14, align: 'left', ink: 'chalk', from: 1 })),
    txt('rws-more', '…', [SB.x - 0.4, SB.y - 0.85, SB.z + 0.12], { h: 0.16, align: 'left', ink: 'chalk', from: 1 }),
    fog('rws-fog', SB.x - 0.7, SB.x + 0.7, l, { from: 1, g: 300 }),
    ...kerb('rwk', -4.7, 0.0, 0.9, [[-3.3, `${ROWS_SHOWN} rows: done`, k === 0 ? 'gold' : 'chalk'], [-0.85, 'no last size']], { h: 0.15 }),
    ...proof('rw-pf', SLATE, ROWL, { h: 0.15, froms: [0, 1, 1, 2, 2, 3, 3], inks: inksFor(l, tt.slice(0, 4), [0, 1, 1, 2, 2, 3, 3]) }),
  ];
}, (l) => [
  lab('formula', V.FORMULA, [TB.x, TB.y + 1.6, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.0, 4.4) }),
]);

export const SETS = Object.freeze({ question, notary, reduce, rows });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('the decision problem', 'wax seal', 'wax', 'notary',
    'each sealed paper is a valid sentence whose proof was checked; the notary seals what comes with a proof and never stamps a refusal', 'a wooden desk with a seal press, a stack of papers waiting and a stack sealed with red wax',
    'gf16d1.notary', 'A notary judges and could refuse; the procedure only checks proofs, so the notary turns out to be clockwork, a program and not a judge.'),
  part('a checked proof', 'stamp', 'iron', 'notary',
    'the press strikes a seal only when a proof has been checked, line by line, as a program would', 'an iron screw press with a brass matrix on the notary\'s desk',
    'gf16d1.notary', 'A press can strike any paper laid under it; a proof checker strikes only the sentences whose proofs pass, and it never says no.'),
  part('one proof at a time', 'desk', 'wood', 'notary',
    'papers wait on the left, are checked one at a time under the press, and the sealed ones pile on the right; an unproved sentence lies in front, waiting', 'the wooden desk with its two stacks and one paper waiting in front',
    'gf16d1.notary', 'A desk gets cleared by evening; the list of valid sentences never ends, and a sentence with no proof may lie on it for ever.'),
  part('clockwork under the seal', 'gear', 'brass', 'notary',
    'the gear that turns inside the press shows the seal is struck by rule, not by judgement', 'a brass gear turning in the seal press',
    'gf16d1.notary', 'A gear turns whether or not a proof is there; the checker moves only when a proof arrives, and a gear says nothing about which sentences are valid.'),
]);
