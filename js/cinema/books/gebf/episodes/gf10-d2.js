/**
 * Deep dive gf10d2 of the GEB foundations (book gebf), "The mill that never says no" (plan section 4, gf10 dive 2; coverage/s3.json
 * scene `mill`): list every string in shortlex order (kˡ of each length), print each that checks; a valid sentence is printed
 * after finitely many steps, an invalid one never, and nothing says "never"; tables of 2ⁿ rows decide propositional logic
 * (8 for n = 3); Church and Turing 1936, the reduction from halting previewed (proved in gf16), monadic logic decidable, the
 * thesis not a theorem; the three-row table (validity, PA, truth of ℕ); figure and ground.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, clamp01, ease, plaque, mill, race, textWidth } from './gf10-kit.js';
import { A, G } from '../palettes/kit.js';
import { phoned, cuts, fr } from './gf10-play.js';
import * as V from './gf10-values.js';

export { PROOFS } from './gf10-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d) => [at(0, [0.0, 0.7, 10.6], [0.0, -0.1, 0], 11), at(d, [0.3, 0.8, 10.2], [0.1, -0.1, 0], 11)];
const SLATE = [3.4, -0.3, -0.2];
const T1 = V.MILL.tautologies[0];
const TT = (b) => (b ? 'T' : 'F');

const PH = Object.freeze({
  mill: fr([-1.7, -1.0, 0], 5.6), slate: fr([3.4, -0.3, 0], 4.6), table: fr([-2.6, -0.4, 0], 4.6), post: fr([-2.4, -0.9, 0], 5.2),
});

export const PLAY = Object.freeze(keyed({
  id: 'gf10d2',
  title: 'The mill that never says no',
  scenes: [
    {
      id: 'mill', dur: 22, title: 'A mill that lists',
      model: 'our mill: a tiny language of P, Q, ¬ and →',
      beats: [
        { at: 0.4, say: 'List every string in shortlex order: kˡ strings of each length ℓ.' },
        { at: 4.4, say: 'Check each one: is it a proof? If so, print its last line.' },
        { at: 8.4, say: `Our mill: ${V.MILL_K} symbols, ${V.MILL.total} strings up to length 6; ${T1.s} printed at ${T1.place}.` },
        { at: 12.4, say: 'Every valid sentence has a proof, so it is printed after finitely many steps.' },
        { at: 16.6, say: 'An invalid one is never printed, and no step announces "never".', concept: 'semi-decidability' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.slate], [9.1, PH.mill], [13.1, PH.slate], [17.3, PH.mill]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4), step(16.6)],
    },
    {
      id: 'rows', dur: 18, title: 'A table decides',
      beats: [
        { at: 0.4, say: 'Propositional logic is kinder: a table of 2ⁿ rows decides validity.' },
        { at: 4.4, say: `Three letters, ${V.ROWS3.rows.length} rows: ${V.ROWS3_FORMULA} holds in each.` },
        { at: 8.4, say: `${V.WAITING} fails in ${V.ROWS2_FALSE} of its ${V.ROWS2.rows.length} rows: the mill's waiting string, decided.` },
        { at: 12.4, say: 'First-order logic has no such table: its domains can be infinite.' },
      ],
      camera: phoned(wide(18), cuts([[0, PH.slate], [5.1, PH.table], [13.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
    {
      id: 'church', dur: 20, title: 'Nothing decides it',
      beats: [
        { at: 0.4, say: 'Church and Turing, 1936: no algorithm decides first-order validity.' },
        { at: 4.4, say: 'For each machine, a sentence is valid exactly when that machine halts.' },
        { at: 8.4, say: 'A validity decider would decide halting, which is impossible: proved in gf16.' },
        { at: 12.4, say: 'One-place predicates alone are decidable; one two-place relation brings undecidability.' },
        { at: 16.4, say: 'The Church–Turing thesis is a claim about all methods, not a theorem.' },
      ],
      camera: phoned(wide(20), cuts([[0, PH.post], [9.1, PH.slate], [13.1, PH.post], [17.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4), step(16.4)],
    },
    {
      id: 'table', dur: 22, title: 'Three sets, kept apart',
      beats: [
        { at: 0.4, say: 'Three sets of sentences, kept apart.' },
        { at: 4.4, say: 'Valid sentences: listable, not decidable.' },
        { at: 8.4, say: 'Theorems of PA: listable, not decidable.' },
        { at: 12.4, say: 'Truths of ℕ: not even listable. Every cross is proved later in the palace.' },
        { at: 16.6, say: 'Figure: the theorems can be drawn. Ground: the non-theorems cannot.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.table], [17.3, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4), step(16.6)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: listing proofs in shortlex order, semi-decidability of first-order validity, truth tables, the Church–Turing theorem on the Entscheidungsproblem, decidable and listable sets; read before the design: the Stanford Encyclopedia of Philosophy, "Computability and Complexity" and "The Church-Turing Thesis"; on Wikipedia, "Entscheidungsproblem"; on how a water-driven hammer is built, Wikipedia, "Trip hammer" (CC BY-SA 4.0)',
  href: 'https://plato.stanford.edu/entries/computability/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The mill\'s counts, places and verdicts are computed by js/core/gebf/gf10-cinema.js millRun with cardinal.shortlex, the tables by truthRows through fol.js; the mill\'s tiny language is ours, labelled on screen; the Church–Turing theorem, monadic decidability and the three-row table are stated with their sources, proved later in the palace where marked.',
});

// ================================================ mill ===================================================================
const MX = -4.3; const MR = 0.75;
const TAPE = [-2.45, -0.3]; const TZ = 1.0;
const MILLL = ['strings in shortlex order:', `  length ℓ: ${V.MILL_K}ˡ = ${V.LAYERS.slice(0, 4).join(', ')}, ...`, `up to length 6: ${V.MILL.total}`, `  formulas: ${V.MILL.formulas}`, `  printed: ${V.MILL.tautologies.map((t) => `${t.s} at ${t.place}`).join(',')}`.slice(0, 40), `${V.WAITING}: passed at ${V.WAITING_PLACE},`, '  not printed; no "never"'];
const MILLL2 = [MILLL[0], MILLL[1], MILLL[2], MILLL[3], `  printed: ${V.MILL.tautologies[0].s} at ${V.MILL.tautologies[0].place},`, `    ${V.MILL.tautologies[1].s} at ${V.MILL.tautologies[1].place}`, MILLL[5], MILLL[6]];
const millSet = set('ml', (l) => {
  const M = mill('mlm', MX, MR, l * 0.6, 0.5 + 0.5 * Math.sin(l * 2.4), { z: -0.1 });
  const printed = l >= 8.4 ? V.MILL.tautologies : [];
  return [
    floor('ml-floor'),
    ...M.pieces,
    { id: 'ml-pond', kind: 'water', material: 'water', channel: 2, pos: [MX, GROUND + 0.02, -0.1], radius: 0.95, ripples: 2, g: 240, k: 0.9 },
    race('ml-race', MX, MR, l, { g: 300 }),
    { id: 'ml-tape', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3026', pos: [(TAPE[0] + TAPE[1]) / 2, GROUND + 0.35, TZ], size: [TAPE[1] - TAPE[0], 0.36, 0.03], g: 90, float: 'a dark paper tape held up on its rollers' },
    ...[TAPE[0], TAPE[1]].map((x, k) => ({ id: `ml-roll${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x, GROUND, TZ - 0.03], b: [x, GROUND + 0.58, TZ - 0.03], thick: 0.05, g: 12 })),
    ...printed.map((t, k) => txt(`ml-p${k}`, `${t.place}: ${t.s}`, [-2.0 + 0.9 * k, GROUND + 0.35, TZ + 0.015 + 0.05 + 0.02], { h: 0.13, ink: 'gold' })),
    ...plaque('ml-wait', 0.15, [`${V.WAITING}: waiting`], { z: 1.2, h: 0.13, ink: 'rust', from: 4 }),
    ...proof('ml-pf', SLATE, MILLL2, { h: 0.15, froms: [0, 0, 2, 2, 2, 2, 4, 4], inks: inksFor(l, [0.4, 8.4, 16.6], [0, 0, 1, 1, 1, 1, 2, 2]) }),
  ];
}, (l, end) => [
  lab('wheel', 'one string checked per step', [-3.0, GROUND + 2.1, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.8, 10.4, 12.0, 12.4) }),
  lab('never', 'no stamp on this mill says "never"', [-1.8, GROUND + 1.0, 1.2], { tone: 'ember', size: 'xs', alpha: end(17.2) }),
]);

// ================================================ rows ===================================================================
const ROWL = ['P Q R  value', ...V.ROWS3.rows.map((r) => `${TT(r.val.P)} ${TT(r.val.Q)} ${TT(r.val.R)}    ${TT(r.value)}`)];
const ROWS_EXPL = [`2ⁿ rows; n = 3: ${V.ROWS3.rows.length}`, V.ROWS3_FORMULA, `  true in all: ${V.ROWS3.valid ? 'valid' : 'not valid'}`, `${V.WAITING}: ${V.ROWS2.rows.length} rows,`, `  ${V.ROWS2_FALSE} false: not valid`, 'first-order: no table', '  (domains can be infinite)'];
const rows = set('rw', (l) => [
  floor('rw-floor'),
  ...proof('rw-tb', [-2.6, -0.3, -0.2], ROWL, { h: 0.16, from: 1, inks: ROWL.map((_, k) => (k && l >= 4.4 && l < 8.4 ? 'gold' : 'chalk')) }),
  ...proof('rw-pf', SLATE, ROWS_EXPL, { h: 0.15, froms: [0, 1, 1, 2, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 1, 1, 2, 2, 3, 3]) }),
], (l, end) => [
  lab('ledger', 'every row checked: the table settles it', [-2.6, GROUND + 3.0, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ church =================================================================
const CHURCHL = ['Church, Turing 1936:', '  validity not decidable', 'machine ↦ sentence, valid', '  ⇔ the machine halts', 'decider for validity ⇒', '  decider for halting: none', 'one-place only: decidable', 'thesis: a claim, no theorem'];
/** A wooden signpost standing at x: a post and an arrow board pointing right, its words on a plaque beside. */
const signpost = (id, x, o = {}) => [
  { id: `${id}-post`, kind: 'bar', material: 'wood', channel: 1, a: [x, GROUND, 0.3], b: [x, GROUND + 1.6, 0.3], thick: 0.06, g: 20, ...o },
  { id: `${id}-arrow`, kind: 'extrude', material: 'wood', channel: 1, tint: '#7a5634', pos: [x, GROUND + 1.35, 0.33], outline: [[-0.1, -0.12], [0.6, -0.12], [0.8, 0], [0.6, 0.12], [-0.1, 0.12]], depth: 0.05, bevel: 0.01, g: 20, ...o },
];
const church = set('ch', (l) => {
  const M = mill('chm', -4.5, 0.6, l * 0.6, 0.5 + 0.5 * Math.sin(l * 2.4), { z: -0.2 });
  return [
    floor('ch-floor'),
    ...M.pieces,
    ...signpost('chsp', -0.9),
    ...plaque('ch-sp', -0.85, ['halting: proved', 'in station sixteen'], { z: 0.95, h: 0.13, ink: 'gold', from: 2 }),
    ...proof('ch-pf', SLATE, CHURCHL, { h: 0.15, froms: [0, 0, 1, 1, 2, 2, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 0, 1, 1, 2, 2, 3, 4]) }),
  ];
}, (l, end) => [
  lab('faster', 'a faster mill would not help', [-3.0, GROUND + 2.1, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
]);

// ================================================ table ==================================================================
const TABL = ['                listed  decided', 'valid sentences   ✓        ✗', 'theorems of PA    ✓        ✗', 'truths of ℕ       ✗        ✗'];
const table = set('tb', (l) => [
  floor('tb-floor'),
  ...proof('tb-tb', [-2.4, -0.1, -0.2], TABL, { h: 0.17, froms: [0, 1, 2, 3], inks: TABL.map((_, k) => (k && k === [0, 1, 2, 3, 3][Math.max(0, [0.4, 4.4, 8.4, 12.4, 16.6].filter((t) => l >= t).length - 1)] ? 'gold' : 'chalk')) }),
  ...signpost('tbsp', -0.3),
  ...plaque('tb-later', -2.4, ['the crosses: proved later', 'in the palace'], { z: 0.95, h: 0.13, ink: 'gold', from: 3 }),
  ...proof('tb-pf', SLATE, ['figure: the theorems,', '  drawn by listing', 'ground: the non-theorems,', '  drawn by nothing', 'decided = listed both ways'], { h: 0.15, from: 4 }),
]);

export const SETS = Object.freeze({ mill: millSet, rows, church, table });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const ANCHORS = G('Workshop and paper', A('hammer', 'strikes each listed sentence onto the paper'), A('scroll', 'the endless paper the mill prints on'), A('ledger', 'a table of rows that settles a question by checking each'), A('signpost', 'points to where a question is answered later'));

export const CAST = Object.freeze([
  part('the enumeration of validities', 'water wheel', 'water', 'mill',
    'the water turning the wheel is the listing going on step by step; each turn checks one more string', 'an undershot wooden water wheel over a mill pond, water running under it',
    'gf10d2.mill', 'A mill seems faster with more water; speed changes nothing, since the missing "never" is missing at any speed.'),
  part('printing a theorem', 'hammer', 'iron', 'mill',
    'the trip hammer falls each time a string checks, printing its last line onto the paper', 'an iron trip hammer on a wooden helve, lifted by a cam on the wheel\'s axle',
    'gf10d2.hammer', 'Our hammer prints tautologies of a tiny language checked by tables; a first-order mill prints the last lines of proofs instead.'),
  part('a decision by table', 'ledger', 'wood', 'rows',
    'each row of the table is one valuation; the formula is valid exactly when every row comes out true', 'a slate on a wooden easel with the eight rows of a truth table',
    'gf10d2.ledger', 'A ledger can be as long as we like; a first-order sentence has no finite table, because its domains can be infinite.'),
  part('a question answered later', 'signpost', 'wood', 'table',
    'the signpost points from the crosses of the table to the stations that prove them', 'a wooden signpost with an arrow board beside the three-row table',
    'gf10d2.signpost', 'A signpost shows a road that exists; here it points to proofs this film only states.'),
]);
