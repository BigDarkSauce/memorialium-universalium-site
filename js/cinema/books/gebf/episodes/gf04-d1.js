/**
 * Film gf04, deep dive 1: "Finite proofs, infinite sets, and axioms that can be dropped" (plan: coverage/s1.json gf04d1,
 * cluster ch04.E). It branches from the scene "fold". The plan's one scene `chain` is split into four film scenes:
 *   chain    compactness proved from completeness, one step per beat, over an iron chain of formulas (our model): the
 *            failing links found by search lie far apart                                                    (ch04.E.1)
 *   decide   theoremhood decided by the table: all rows lit, Kalmár's derivation; a dark row, no derivation (ch04.E.2)
 *   drop     independence of N: ¬ read as "always true" keeps K, S, MP and refutes N at A = F, B = T; the
 *            three-position switch: 181 of 531441 table pairs                                              (ch04.E.3)
 *   explode  adding p (consistent, unsound) and then p and ¬p (every formula in seven lines)               (ch04.E.3)
 * Every number is computed (js/core/gebf/hilbert.js, gf04-cinema.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { at as cam } from '../../../episodes/ep01-parts.js';
import { set, lab, win, txt, words, floor, strip, standingBoard, chainLinks, litAt, afloat, post, RED, FLOOR_Y } from './gf04-kit.js';
import * as V from './gf04-values.js';
import { PROOFS } from './gf04-rigor.js';
import { phoned, cuts, fr } from './gf04-play.js';

export { PROOFS };
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const coreLinks = V.CORE.map((i) => i + 1).join(', ');

export const PLAY = Object.freeze({
  id: 'gf04d1',
  title: 'Finite proofs, infinite sets, and axioms that can be dropped',
  scenes: [
    {
      id: 'chain', dur: 32, title: 'An infinite chain held by finitely many links',
      model: 'our model: a chain of 13 formulas',
      beats: [
        { at: 0.4, say: 'Compactness: a set is satisfiable iff every finite part is.', concept: 'compactness' },
        { at: 4.6, say: 'One way is trivial. Suppose, then, that Γ is unsatisfiable.' },
        { at: 8.8, say: 'Then Γ ⊨ p ∧ ¬p, and completeness gives Γ ⊢ p ∧ ¬p.' },
        { at: 13.0, say: 'A derivation is finite: it lifts only finitely many links of Γ.' },
        { at: 17.2, say: 'Those links derive p ∧ ¬p; by soundness they are unsatisfiable.' },
        { at: 21.4, say: 'Example: p₁, p₁ → p₂, p₂ → p₃, … All true satisfies every link.' },
        { at: 25.6, say: `Our chain fails on links ${coreLinks}: far apart.` },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 11.6], [0.0, 0.4, 0], 11), cam(30.4, [0.3, 1.0, 11.2], [0.1, 0.4, 0], 11)], cuts([[0, fr([0, 0.3, 0], 10.4)], [5.3, fr([-0.6, 0.6, 0], 6.4)]])),
      shots: [{ at: 0.4, ...first }, step(4.6), step(8.8), step(13.0), step(17.2)],
    },
    {
      id: 'decide', dur: 24, title: 'The table decides',
      beats: [
        { at: 0.4, say: 'Theoremhood in H is decidable: compute the truth table.' },
        { at: 4.6, say: 'Every row true: a tautology, so a theorem, by completeness.' },
        { at: 8.8, say: 'A false row: not a tautology, so no theorem, by soundness.' },
        { at: 13.0, say: `${V.CONTRA}: all rows lit; Kalmár: ${V.CONTRA_KAL.lines} lines.` },
        { at: 17.6, say: 'Arithmetic differs: no procedure at all decides its theorems (gf11, gf16).' },
      ],
      camera: phoned([cam(0, [0.0, 1.1, 11.2], [0.0, 0.3, 0], 10.5), cam(22.4, [0.2, 1.1, 10.8], [0.1, 0.3, 0], 10.5)], cuts([[0, fr([-1.17, 0.5, 0], 6.9)]])),
      shots: [{ at: 0.4, ...first }, step(8.8)],
    },
    {
      id: 'drop', dur: 34, title: 'A switch read the strange way',
      beats: [
        { at: 0.4, say: 'Is N needed? Read ¬ as always true; keep → as usual.', concept: 'independence' },
        { at: 4.6, say: `K and S have no ¬: still true on ${V.SCHEMA_ROWS.K} and ${V.SCHEMA_ROWS.S} rows.` },
        { at: 8.8, say: 'The press still keeps truth. So K, S and MP prove only such formulas.' },
        { at: 13.0, say: 'But N fails at A = F, B = T, as the board shows:' },
        { at: 17.2, say: '(T → T) → (T → F) is F. So N is independent.' },
        { at: 21.4, say: `Three values: ${V.INDEP.pairs} of ${V.INDEP.checked} table pairs keep K, S, MP, refute N.` },
        { at: 26.0, say: 'Independence by a model: how gf09 frees the parallel postulate.' },
        { at: 30.0, say: 'The same reading refutes ¬¬p → p: it becomes T → p.' },
      ],
      camera: phoned([cam(0, [0.0, 1.1, 11.2], [0.0, 0.4, 0], 10.5), cam(32.4, [0.3, 1.1, 10.8], [0.1, 0.4, 0], 10.5)], cuts([[0, fr([-3.7, 0.2, 0], 3.6)], [5.3, fr([1.4, 0.6, 0], 6.7)], [22.1, fr([-3.7, 0.2, 0], 3.6)], [26.7, fr([1.4, 0.6, 0], 6.7)]])),
      shots: [{ at: 0.4, ...first }, step(4.6), step(13.0), step(21.4)],
    },
    {
      id: 'explode', dur: 18, title: 'Adding axioms',
      beats: [
        { at: 0.4, say: 'Add p as an axiom: still consistent; the row p = T satisfies everything.' },
        { at: 4.8, say: 'But no longer sound: p is a theorem, false when p = F.' },
        { at: 9.0, say: `Add p and ¬p: ex falso derives every B in ${V.EXPLODE.length} lines.` },
        { at: 13.4, say: 'The chain gives way everywhere at once: every formula is a theorem.' },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 11.0], [0.0, 0.3, 0], 10.5), cam(16.4, [0.2, 1.0, 10.6], [0.1, 0.3, 0], 10.5)], cuts([[0, fr([0, 0.3, 0], 7.7)]])),
      shots: [{ at: 0.4, ...first }, step(9.0)],
    },
    {
      id: 'coda', dur: 12, title: 'Back to the wall of boards',
      beats: [
        { at: 0.4, say: 'Back to the wall of boards: finite proofs carried the infinite set.' },
        { at: 5.6, say: 'Next in this station: three keys called complete.' },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 10.4], [0.0, 0.2, 0], 9.5), cam(11, [0.2, 1.2, 10.8], [0.0, 0.2, 0], 9.5)], cuts([[0, fr([0, 0, 0], 6.9)]])),
      shots: [{ at: 0.4, ...first }],
    },
  ],
});

export const INDEX = indexOf(PLAY);

// ================================================ chain ==================================================================
const LINK = 0.39; const X0 = -((V.CHAIN.length * 2 - 2) * LINK) / 2; const CY = 0.15;
const CENTRES = Array.from({ length: V.CHAIN.length * 2 - 1 }, (_, k) => [X0 + k * LINK, CY + 0.05 * Math.cos((k / (V.CHAIN.length * 2 - 2)) * Math.PI * 2), 0]);
const tagX = (i) => X0 + 2 * i * LINK;
const PROOF = ['Γ unsatisfiable  ⟹  Γ ⊨ p ∧ ¬p', 'completeness:   Γ ⊢ p ∧ ¬p', 'a derivation uses finitely many: Γ₀', 'soundness:      Γ₀ unsatisfiable'];
const inCore = (i) => V.CORE.includes(i);
const chain = set('ch', (l) => {
  const glow = l > 25.6;
  return [
    floor('ch-floor'),
    { ...chainLinks(CENTRES, { a: 0.21, b: 0.11 }), id: 'ch-links' },
    { id: 'ch-pul', kind: 'gear', material: 'iron', channel: 1, pos: [X0 - 0.55, CY + 0.33, -0.1], radius: 0.5, teeth: 20, angle: 0.25 * l, thick: 0.14, g: 140 },
    { id: 'ch-axl', kind: 'bar', material: 'iron', channel: 1, a: [X0 - 0.55, CY + 0.33, -0.3], b: [X0 - 0.55, CY + 0.33, 0.0], thick: 0.06, g: 12 },
    post('ch-pulp', [X0 - 0.55, CY + 0.33, -0.35], { thick: 0.07 }),
    post('ch-endp', [-X0 + 0.25, CY + 0.06, -0.02], { thick: 0.06 }),
    ...V.CHAIN.flatMap((f, i) => [
      { id: `ch-th${i}`, kind: 'bar', material: 'iron', channel: 1, a: [tagX(i), CENTRES[2 * i][1] - 0.07, 0], b: [tagX(i), CY - 0.4, 0], thick: 0.014, g: 10 },
      { id: `ch-tg${i}`, kind: 'slab', material: 'iron', channel: 1, pos: [tagX(i), CY - 0.62, 0], size: [0.7, 0.4, 0.08], g: 30, tint: glow && inCore(i) ? '#8a3a2a' : '#40474f' },
      { ...txt(f, [tagX(i), CY - 0.62, 0.17], { h: 0.15, ink: glow && inCore(i) ? 'gold' : 'chalk' }), id: `ch-tt${i}` },
    ]),
    ...words([0, 2.05, -0.4], PROOF, { h: 0.19, ink: 'chalk', align: 'left', froms: [1, 2, 3, 4], inks: PROOF.map((_, i) => (litAt(l, [4.6, 8.8, 13.0, 17.2]) === i ? 'gold' : 'chalk')), w: 5.6 }),
  ];
}, (l, end) => [
  ...V.CHAIN.map((_, i) => lab(`n${i}`, String(i + 1), [tagX(i), CY - 1.05, 0.3], { tone: inCore(i) && l > 25.6 ? 'ember' : 'dim', size: 'xs', alpha: end(1.2) })),
  lab('all', 'p₁ … pₙ all true: every link holds', [0, -1.55, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 22.2, 25.2, 25.6) }),
  lab('far', 'a real chain breaks in one place; this break is scattered', [0, -1.55, 0.5], { tone: 'ember', size: 'xs', alpha: end(26.4) }),
]);

// ================================================ decide =================================================================
const BXS = [-3.9, -2.0, -0.1, 1.8];
const ROWS4 = [[true, true], [true, false], [false, true], [false, false]];
const decide = set('de', (l) => [
  floor('de-floor'),
  ...ROWS4.flatMap(([p, q], i) => standingBoard(`de-a${i}`, [BXS[i], 1.5, 0], [['p', p], ['q', q]], V.logic.evaluate(V.CONTRA, { p, q }), { w: 1.7 })),
  ...afloat([...strip('de-sa', [-1.05, 0.6, 0.1], V.CONTRA, { h: 0.2 }), ...strip('de-ka', [3.9, 1.5, 0.1], `Kalmár: ${V.CONTRA_KAL.lines} lines ✓`, { h: 0.18 })]),
  ...ROWS4.flatMap(([p, q], i) => standingBoard(`de-b${i}`, [BXS[i], -0.5, 0], [['p', p], ['q', q]], V.logic.evaluate(V.UNPROV, { p, q }), { w: 1.7, from: 1 })),
  ...afloat([...strip('de-sb', [-1.05, -1.4, 0.1], V.UNPROV, { h: 0.2, from: 1 }), ...strip('de-kb', [3.9, -0.5, 0.1], 'a false row: no theorem', { h: 0.18, from: 1, ink: 'rust' })]),
], (l, end) => [
  lab('dec', 'a procedure that always stops with yes or no', [3.9, 2.35, 0.3], { tone: 'dim', size: 'xs', alpha: end(1.2) }),
]);

// ================================================ drop ===================================================================
const DROP = ['read:  ¬A = T for every A;  → as usual', `K, S: true on ${V.SCHEMA_ROWS.K} and ${V.SCHEMA_ROWS.S} rows; MP keeps truth`, 'N at A = F, B = T:  (T → T) → (T → F) = F', `three values: ${V.INDEP.imps} → tables, ${V.INDEP.pairs} pairs`];
const dropScene = set('dr', (l) => {
  const pos = Math.floor(l / 1.6) % 3; const lever = -0.9 + pos * 0.9;
  const fail = V.TWO.fails[0];
  return [
    floor('dr-floor'),
    ...words([1.4, 1.75, -0.4], DROP, { h: 0.19, ink: 'chalk', align: 'left', froms: [0, 1, 2, 3], inks: DROP.map((_, i) => (litAt(l, [0.4, 4.6, 13.0, 21.4]) === i ? 'gold' : 'chalk')), w: 6.4 }),
    post('dr-dialp', [-3.8, 0.0, -0.1], { thick: 0.05 }),
    { id: 'dr-dial', kind: 'disc', material: 'brass', channel: 1, pos: [-3.8, 0.0, 0], radius: 0.65, thick: 0.12, g: 140 },
    { id: 'dr-lev', kind: 'bar', material: 'brass', channel: 2, a: [-3.8, 0.0, 0.1], b: [-3.8 + 0.6 * Math.sin(lever), 0.6 * Math.cos(lever), 0.15], thick: 0.05, g: 40 },
    ...[0, 1, 2].map((k) => ({ ...txt(String(k), [-3.8 + 0.9 * Math.sin(-0.9 + k * 0.9), 0.9 * Math.cos(-0.9 + k * 0.9), 0.3], { h: 0.22, ink: 'chalk' }), id: `dr-n${k}` })),
    ...standingBoard('dr-b', [0.6, -0.4, 0], [['A', fail.A], ['B', fail.B]], false, { w: 1.8, from: 2 }),
    ...afloat(strip('dr-n', [3.2, -0.4, 0.1], '(¬A → ¬B) → (B → A)', { h: 0.2, ink: 'rust', from: 2 })),
  ];
}, (l, end) => [
  lab('pos', 'the three values 0, 1, 2 (0 counts as true)', [-3.8, -1.0, 0.5], { tone: 'light', size: 'xs', alpha: end(21.6) }),
  lab('lamp', 'N\'s lamp stays dark', [0.6, -1.2, 0.5], { tone: 'ember', size: 'xs', alpha: end(13.6) }),
  lab('first', `first found: ¬ constantly 0, ${V.INDEP.first.neg.join(', ')}`, [1.4, 0.75, 0.4], { tone: 'dim', size: 'xs', alpha: end(22.4) }),
]);

// ================================================ explode ================================================================
const explode = set('ex', (l) => [
  floor('ex-floor'),
  post('ex-p0', [X0 - 0.25, CENTRES[0][1] - 0.9, -0.02], { thick: 0.06 }),
  { ...chainLinks(CENTRES.map((c, k) => [c[0], Math.max(FLOOR_Y + 0.16, c[1] - 0.9 - 0.35 * Math.max(0, l - 13.4) * ((k * 7) % 5) / 5), 0]), { a: 0.21, b: 0.11 }), id: 'ex-links', tint: l > 13.4 ? '#8a5a40' : undefined },
  ...words([0, 1.5, -0.4], ['add p:        consistent (p = T), not sound (p = F)', `add p and ¬p:  every B, in ${V.EXPLODE.length} lines`], { h: 0.2, ink: 'chalk', froms: [0, 1], inks: [l < 9 ? 'gold' : 'chalk', l >= 9 ? 'gold' : 'chalk'], align: 'left', w: 6.6 }),
  ...afloat(strip('ex-b', [0, 0.2, 0.1], `${V.EXPLODE.map((r) => r.by.split(' ')[0]).join(', ')}`, { h: 0.18, from: 1 })),
], (l, end) => [
  lab('all', 'every formula', [0, -1.6, 0.5], { tone: 'ember', size: 'sm', alpha: end(13.8) }),
]);

const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...ROWS4.flatMap(([p, q], i) => standingBoard(`cd-b${i}`, [BXS[i] + 1.0, 0.6, 0], [['p', p], ['q', q]], true, { w: 1.7 })),
  ...words([0, -0.9, 0.3], ['finite proofs, infinite sets', 'next: three keys called complete'], { h: 0.22, ink: 'chalk', inks: ['gold', 'chalk'] }),
]);

const SETS = { chain, decide, drop: dropScene, explode, coda };

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: compactness, decidability and independence in propositional logic; on Wikipedia, Compactness theorem and Independence (mathematical logic) (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Compactness_theorem',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The chain of 13 formulas is our model; its failing core, the tables and the 531441 table pairs are computed by js/core/gebf/hilbert.js and gf04-cinema.js.',
});

export const CAST = Object.freeze([
  part('compactness', 'chain', 'iron', 'chain',
    'an unsatisfiable set has a finite unsatisfiable subset: the links a deletion search keeps, every one needed', 'an iron chain of formula tags whose failing links glow',
    'gf04d1.chain', 'A break in a real chain is local, but the finite unsatisfiable subset may be scattered far apart along it.'),
  part('a finite derivation from an infinite set', 'pulley', 'iron', 'chain',
    'a derivation uses only the hypotheses it writes down, and checks from those alone', 'a pulley that lifts the chain by the few links passing over it',
    'gf04d1.pulley', 'A pulley lifts links in order and in time; a derivation may use links from anywhere in the list, all at once.'),
  part('a decision by table', 'wax tablet', 'wax', 'decide',
    'all rows true: Kalmár presses a checked derivation; a false row: no derivation exists', 'a wax strip pressed under a wall of lit boards, or a rust strip under a dark lamp',
    'gf04d1.decide', 'A tablet suggests the derivation is short enough to write out; Kalmár\'s run here takes thousands of lines.'),
  part('independence by a non-standard table', 'switch', 'brass', 'drop',
    'reading ¬ as constantly true keeps K, S and MP and refutes N; 181 three-valued pairs do the same', 'a brass switch with three positions, cycling while one lamp stays dark',
    'gf04d1.switch', 'A switch has positions in space; the values 0, 1, 2 are only labels, and which counts as true is our choice.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
