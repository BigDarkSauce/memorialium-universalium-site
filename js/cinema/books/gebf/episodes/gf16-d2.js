/**
 * Deep dive gf16d2 of the GEB foundations (book gebf), "From undecidable to unprovable" (plan section 4, gf16 dive 2;
 * coverage/s4.json scene `logbook`): a sound theory with listable theorems, read as a lighthouse keeper's logbook of ships that
 * never come, cannot log every true "e never halts on e": else the ground of halting would be listable. Our toy theory (it
 * proves "never halts" only from a repeated configuration, gf16-cinema.toyTheory) logs two of the four machines that never
 * halt; the missing sentence is Π₁; soundness against consistency (Gödel with Rosser); Chaitin's route, stated.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G as Grp, A } from '../palettes/kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, kerb, range, lighthouse, LIGHT, ledgeAndBook, logLine, LOG, ship } from './gf16-kit.js';
import { hourglass } from './gf13-kit.js';
import { phoned, cuts, fr, keyed, shots, W } from './gf16-play.js';
import * as V from './gf16-values.js';

export { PROOFS } from './gf16-rigor.js';

const tt = [0.4, 4.4, 8.4, 12.4, 16.4, 20.4];
const shotAt = (l, times) => Math.max(0, times.filter((t) => l >= t).length - 1);
const PH = Object.freeze({ slate: fr([2.95, -0.3, 0], 4.6), book: fr([-1.75, -0.35, 0], 4.2), light: fr([-2.6, -0.2, 0], 5.6) });
const W2 = (d) => W(d, [-0.3, -0.35, 0], 10.4, 1.45, 8.7);
const B = (ts, lines) => lines.map((s, i) => (typeof s === 'string' ? { at: ts[i], say: s } : { at: ts[i], ...s }));

export const ANCHORS = Grp('Harbour at night', A('hourglass', 'stands for waiting, which never settles whether a ship will come'), A('lantern', 'a masthead light that shows a ship is coming'));

const R = V.LOG_ROWS;
/** The log line for machine e: what the toy theory has proved about it (blank when silent), after `k` lines have been written. */
export const logText = (r) => `ship ${r.e}: ${r.theory === 'proves' ? 'never comes' : ''}`.trimEnd();
export const SHIPS_X = Object.freeze([0, 1, 2, 3, 4, 5].map((i) => -0.45 + 0.27 * i));

export const PLAY = Object.freeze(keyed({
  id: 'gf16d2',
  title: 'From undecidable to unprovable',
  scenes: [
    {
      id: 'logbook', dur: 22, title: 'The keeper\'s logbook', model: 'our theory: "never halts" from a repeat',
      beats: B(tt.slice(0, 5), [
        'A theory with listable axioms lists its theorems, like a keeper\'s log.',
        'For each e it may log "e never halts on e": the set A.',
        'A can be listed: run the theorem lister, keep each such line.',
        'Sound: it logs only truths, so A lies inside the ground of halting.',
        `Our toy theory logs ${V.LOG_PROVED} of the ${V.LOG_NEVER} ships that never come.`,
      ]),
      camera: phoned(W2(22), cuts([[0, PH.book], [9.1, PH.slate], [13.1, PH.book]])),
      shots: shots(tt.slice(0, 5)),
    },
    {
      id: 'missing', dur: 22, title: 'The line that stays blank',
      beats: B(tt.slice(0, 5), [
        'Theorem: some true "e never halts on e" is never logged.',
        'Suppose every one were logged: then A would be the whole ground.',
        'The ground of halting would be listable. It is not: contradiction.',
        'So some ship that never comes has no line in any honest log.',
        'Never arriving is not a long wait: no hourglass shows it.',
      ]),
      camera: phoned(W2(22), cuts([[0, PH.light], [5.1, PH.slate], [13.1, PH.book]])),
      shots: shots(tt.slice(0, 5)),
    },
    {
      id: 'pi1', dur: 20, title: 'One universal quantifier',
      beats: B(tt.slice(0, 4), [
        'Never halting is ∀y ¬T(e, e, y): one ∀ before a checkable core.',
        'Such Π₁ sentences are true exactly when a search never ends.',
        'This proof needs soundness; Gödel with Rosser needs only consistency.',
        'It shows a sentence is missing, not which one. Next: Chaitin, gf25.',
      ]),
      camera: phoned(W2(20), cuts([[0, PH.book], [9.1, PH.slate]])),
      shots: shots(tt.slice(0, 4)),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: incompleteness from the halting problem; read before the design: the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems" (r.e. but not recursive sets as the abstract core, 1-consistency, Rosser 1936, the Gödel sentence universal in form), and S. Aaronson, "Rosser\'s Theorem via Turing machines" (2011: the sound-and-complete argument from halting, and the consistent version); on how a lighthouse is built: Wikipedia, "Lighthouse" (tower, gallery, glazed lantern, lamp)',
  href: 'https://plato.stanford.edu/entries/goedel-incompleteness/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The six machines are real tables run by js/core/gebf/turing.js; which never halt is computed (no rule leads to H, or a configuration repeats); our toy theory, gf16-cinema.toyTheory, proves "never halts" only from a repeat. The theorem is about every sound theory with listable theorems; the toy only pictures it. Chaitin\'s version is stated, not proved.',
});

// ================================================ pieces =================================================================
const GX = LOG.x + 1.7; const GZ = LOG.z - 0.25;
/** An hourglass standing on the ledge, crossed out with two red strokes when `crossed`: waiting settles nothing. */
const waitGlass = (id, crossed) => {
  const g = hourglass(id, GX, GZ, 0, 0.5, { s: 0.7, y: LOG.top }).pieces; const y = LOG.top + 0.35; const z = GZ + 0.3;
  return [...g, ...(crossed ? [{ id: `${id}-cross`, kind: 'tubes', material: 'iron', channel: 2, tint: '#b8402a', straight: true, paths: [[[GX - 0.3, y - 0.32, z], [GX + 0.3, y + 0.32, z]], [[GX - 0.3, y + 0.32, z], [GX + 0.3, y - 0.32, z]]], thick: 0.025, g: 20, float: 'two strokes across the hourglass' }] : [])];
};
const harbour = (pre, l, o = {}) => [
  floor(`${pre}-floor`),
  ...lighthouse(`${pre}h`, l),
  ...ledgeAndBook(`${pre}b`),
  ...R.flatMap((r, i) => ship(`${pre}s${i}`, SHIPS_X[i], i % 2 ? -1.85 : -1.5, r.halts)),
  ...(o.clock === undefined ? [] : waitGlass(`${pre}c`, o.clock)),
];
const logLines = (pre, k, o = {}) => R.slice(0, k).map((r, i) => txt(`${pre}-l${i}`, logText(r), logLine(i), { h: 0.15, align: 'left', ink: r.theory === 'proves' ? 'gold' : 'chalk', ...(o.from !== undefined ? { from: o.from } : {}) }));

// ================================================ logbook ================================================================
const LL = ['T: listable axioms, so', '  its theorems are listable', 'A = { e : T proves', '  "e never halts on e" }', 'A listable: scan T\'s list', 'T sound ⇒ A ⊆ ground', `our T: logs ${V.LOG_PROVED} of ${V.LOG_NEVER}`];
const logbook = set('lb', (l) => {
  const k = shotAt(l, tt);
  return [
    ...harbour('lb', l),
    ...logLines('lbl', k >= 1 ? R.length : 0, { from: 1 }),
    ...kerb('lbk', -4.9, 0.1, 0.95, [[-2.95, 'arrive: halt'], [-1.0, `never: ${V.LOG_NEVER}`]], { h: 0.15 }),
    ...proof('lb-pf', SLATE, LL, { h: 0.15, froms: [0, 0, 1, 1, 2, 3, 4], inks: inksFor(l, tt.slice(0, 5), [0, 0, 1, 1, 2, 3, 4]) }),
  ];
}, (l) => [
  lab('lit', 'lit ships arrive: those machines halt', [-2.35, GROUND + 1.15, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
]);

// ================================================ missing ================================================================
const ML = ['suppose T logs every true', '  "e never halts on e"', 'then A = the ground', 'ground listable ⇒', '  halting decidable: no', 'so a true line is missing', 'not a long wait: never'];
const missing = set('ms', (l) => {
  const k = shotAt(l, tt);
  return [
    ...harbour('ms', l, { clock: k >= 4 }),
    ...logLines('msl', R.length, { from: 0 }),
    ...kerb('msk', -4.9, 0.1, 0.95, [[-2.95, `logged ${V.LOG_PROVED}`], [-1.0, `missing ${V.LOG_MISSING}`, k >= 3 ? 'gold' : 'chalk']], { h: 0.15 }),
    ...proof('ms-pf', SLATE, ML, { h: 0.15, froms: [0, 0, 1, 2, 2, 3, 4], inks: inksFor(l, tt.slice(0, 5), [0, 0, 1, 2, 2, 3, 4]) }),
  ];
}, (l) => [
  lab('blank', 'ships 2 and 5: true, never logged', [LOG.x, GROUND + 2.45, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 12.8, 13.4, 16.0, 16.4) }),
]);

// ================================================ pi1 ====================================================================
const PL = ['¬Halt(e, e) = ∀y ¬T(e, e, y)', 'T(e, e, y): primitive recursive', 'Π₁: true ⇔ a search never ends', 'needs: T sound', 'Gödel + Rosser 1936:', '  consistency is enough', 'which e? not said', 'next: Chaitin, complexity'];
const pi1 = set('pi', (l) => [
  ...harbour('pi', l, { clock: true }),
  ...logLines('pil', R.length, { from: 0 }),
  ...kerb('pik', -4.9, 0.1, 0.95, [[-2.35, '∀y: every time, no arrival']], { h: 0.15 }),
  ...proof('pi-pf', SLATE, PL, { h: 0.15, froms: [0, 0, 1, 2, 2, 2, 3, 3], inks: inksFor(l, tt.slice(0, 4), [0, 0, 1, 2, 2, 2, 3, 3]) }),
]);

export const SETS = Object.freeze({ logbook, missing, pi1 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('undecidable to unprovable', 'logbook', 'light', 'logbook',
    'each line of the logbook is a theorem of the form "e never halts on e"; the lighthouse\'s beam is the theory shining on what it can prove; ships that never come but have no line are the true sentences it misses', 'a stone lighthouse with a beam of light, a logbook open on a ledge in front, ships on the horizon',
    'gf16d2.logbook', 'Ships fail to come in time; non-halting is not a long wait, so the hourglass on the ledge is crossed out: no amount of waiting shows it.'),
  part('a sound theory', 'lighthouse', 'stone', 'logbook',
    'the tower stands for the theory: it lights only true sentences, as a sound theory proves only truths', 'the stone tower with its gallery and glazed lantern',
    'gf16d2.logbook', 'A lighthouse lights whatever lies in its beam; a sound theory proves only true sentences, and its reach is fixed by its axioms, not by distance.'),
  part('waiting', 'hourglass', 'glass', 'missing',
    'the hourglass stands for waiting to see whether a ship comes; it is crossed out because waiting settles nothing', 'an hourglass on the ledge, crossed out with two strokes',
    'gf16d2.logbook', 'An hourglass measures a wait that ends; a machine that never halts gives no moment at which the wait is over.'),
  part('an arriving ship', 'lantern', 'gold', 'logbook',
    'a ship with its masthead lantern lit is a machine that halts: it comes in, and halting can always be seen', 'small ships on the horizon, the halting ones with lit masthead lanterns',
    'gf16d2.logbook', 'A lantern is seen from afar at once; a halting run is seen only when it ends, and before that it looks like one that never will.'),
]);
