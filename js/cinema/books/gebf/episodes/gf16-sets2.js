/**
 * Film gf16 (book gebf): the last seven scenes as sets for the shared dive kit (lock, rice, painters, ground, hold, fork, coda).
 * The reduction is halting.reduceToBlank run on the adder; Rice's g is gf16-cinema.riceProgram on the toys; the painter paints
 * what halting.enumerateK has found by each round (./gf16-values.js).
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, kerb, plaque, range, boardFrame, board, lock, boat, LOCK, inkPot, easel, sheetCells, sheetCell, LINE_N, painter, SHEET, bench, lineCell, INK_RED, GROUND_BLUE, desk, sealPress, sealed, papers, lighthouse, LIGHT, DESK } from './gf16-kit.js';
import { layout as holdLayout, START as HOLD_START } from './gf16-hold.js';
import { ledgerPieces, shotAt } from './gf16-sets.js';
/** The inkwell the painters dip in (the ink body; the paint on the sheet is red wax). */
const well = (id) => inkPot(id, [-3.9, GROUND, 0.55], { height: 0.85 });
import * as V from './gf16-values.js';
import { LOCK_SHOTS, PAINT_SHOTS, PAINT_AT, GROUND_SHOTS, GROUND_AT, T6 } from './gf16-play.js';

// ================================================ lock ===================================================================
/** Boat x, chamber level, gates (upper, lower open), cargo, facing, at each shot of the lock scene. */
export const LOCK_STATES = Object.freeze([
  { x: -4.05, level: LOCK.hi, g1: 1, g2: 0, cargo: '(e, x)' },
  { x: -2.55, level: LOCK.hi, g1: 0, g2: 0, cargo: '(e, x)' },
  { x: -2.55, level: LOCK.lo, g1: 0, g2: 0, cargo: '(e, x)' },
  { x: -0.75, level: LOCK.lo, g1: 0, g2: 1, cargo: 'eₓ' },
  { x: -0.75, level: LOCK.lo, g1: 0, g2: 0, cargo: 'eₓ' },
  { x: -0.95, level: LOCK.lo, g1: 0, g2: 0, cargo: 'back to A?' },
].map((s) => Object.freeze(s)));
export const lockState = (l) => LOCK_STATES[shotAt(l, LOCK_SHOTS)];
const boatY = (s) => (s.x < LOCK.g1 ? LOCK.hi : s.x < LOCK.g2 ? s.level : LOCK.lo);
const LKL = ['A ≤ B: x ∈ A ⇔ f(x) ∈ B,', '  f total and computable', 'B decidable ⇒ A decidable', 'A undecidable ⇒ B too', 'eₓ: write x, walk back, run e', `adder on ${V.RED_X.join('')}: ${V.RED.direct.steps} steps`, `eₓ on blank: ${V.RED.blank.steps} = ${V.RED.direct.steps} + 2 · ${V.RED_X.length}`, `${V.RED_ALL} of 20 tapes: same end`];
const lockSet = set('lk', (l) => {
  const s = lockState(l); const y = boatY(s);
  return [
    floor('lk-floor'),
    ...lock('lkl', s.level, s.g1, s.g2),
    ...boat('lkb', s.x, y),
    txt('lkb-cargo', s.cargo, [Math.max(s.x, -0.75), y + 1.0, LOCK.z + 0.11], { h: 0.2, ink: 'gold' }),
    ...kerb('lkk', -4.75, 0.15, 0.85, [[-3.85, 'A: halting'], [-2.55, 'the lock: f'], [-0.75, 'B: blank tape']], { h: 0.15 }),
    ...proof('lk-pf', SLATE, LKL, { h: 0.15, froms: [0, 0, 1, 1, 3, 4, 4, 4], inks: inksFor(l, T6, [0, 0, 1, 1, 3, 4, 4, 4]) }),
  ];
}, (l) => [
  lab('shut', 'the gates stay shut: one way', [-1.55, GROUND + 1.95, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 20.8, 21.4) }),
]);

// ================================================ rice ===================================================================
const RB = boardFrame([-2.35, GROUND + 2.0, -0.4], 4.4, 2.5);
const pad = (s, n) => s + ' '.repeat(Math.max(0, n - [...s].length));
const RICE_HEAD = `${pad('e', 7)}${pad('on 2', 7)}${pad('g on 0-5', 9)}P`;
const riceRow = (r) => `${pad(r.name, 7)}${pad(r.halts ? 'halts' : 'loops', 7)}${pad(r.row.join(''), 9)}${r.P ? 'yes' : 'no'}`;
const RCL = ['P: semantic, nontrivial', 'say: never-halting ∉ P,', '  a ∈ P', 'g(y): run e on x, then a on y', 'e halts on x ⇒ g ≡ a ∈ P', 'e loops on x ⇒ g never halts', 'H ≤ P: P undecidable ∎', 'syntactic: decidable'];
const rice = set('rc', (l) => {
  const k = shotAt(l, T6);
  return [
    floor('rc-floor'),
    ...board('rcb', RB),
    txt('rcb-h', RICE_HEAD, [RB.x - 1.95, RB.y + 0.95, RB.z + 0.12], { h: 0.15, align: 'left', ink: 'chalk' }),
    ...V.RICE.map((r, i) => txt(`rcb-r${i}`, riceRow(r), [RB.x - 1.95, RB.y + 0.6 - i * 0.3, RB.z + 0.12], { h: 0.15, align: 'left', ink: k >= 4 && r.P ? 'gold' : 'chalk', from: 2 })),
    ...kerb('rck', -4.7, 0.0, 0.9, [[-3.6, 'text: decidable'], [-1.3, 'behaviour: not', k >= 5 ? 'gold' : 'chalk']], { h: 0.15 }),
    ...proof('rc-pf', SLATE, RCL, { h: 0.15, froms: [0, 1, 1, 2, 3, 3, 4, 5], inks: inksFor(l, T6, [0, 1, 1, 2, 3, 3, 4, 5]) }),
  ];
}, (l) => [
  lab('a', 'a: halt at once (has P)', [RB.x, RB.y + 1.55, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ painters ===============================================================
export const paintRound = (l) => PAINT_AT[shotAt(l, PAINT_SHOTS)];
export const lined = (l) => shotAt(l, PAINT_SHOTS) === PAINT_SHOTS.length - 1;
const PAL = ['r.e.: S = domain of a program', '  = range of a total one', '  = a recogniser\'s yes', `rounds: ${V.DOVE.slice(0, 3).join(' ')}`, `  ${V.DOVE.slice(3).join(' ')} …`, 'after r: r(r + 1)/2 steps', `found by ${V.LAST_ROUND}: ${V.K_TRUE.length} of ${V.SHEET_N}`, `bare: ${V.BARE}, never painted`];
const painters = set('pt', (l) => {
  const r = paintRound(l); const fig = V.foundBy(r); const last = V.FOUND.filter((f) => f.round <= r).at(-1);
  const isLined = lined(l);
  return [
    floor('pt-floor'),
    ...easel('pte', { grid: !isLined }),
    ...(isLined ? sheetCells('ptl', LINE_N, fig.filter((e) => e < LINE_N), [], { lined: true }) : sheetCells('pts', V.SHEET_N, fig, [])),
    ...painter('ptf', -0.4, !isLined && last ? sheetCell(last.e) : null),
    ...painter('ptg', -4.7, null),
    ...well('ptw'),
    ...kerb('ptk', -4.95, -0.2, 1.27, [[-3.6, `round ${r}`], [-1.5, `found ${fig.length}`, fig.length === V.K_TRUE.length ? 'gold' : 'chalk']], { h: 0.15 }),
    ...proof('pt-pf', SLATE, PAL, { h: 0.15, froms: [0, 0, 0, 1, 1, 2, 3, 4], inks: inksFor(l, T6, [0, 0, 0, 1, 1, 2, 3, 4]) }),
  ];
}, (l) => [
  lab('none', 'no ground painter', [-3.7, GROUND + 0.45, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 16.8, 17.4, 20.0, 20.3) }),
]);

// ================================================ ground =================================================================
export const groundRound = (l) => GROUND_AT[shotAt(l, GROUND_SHOTS)];
const GL = ['S and its complement listed:', '  run both, a step each', '  exactly one finds x', 'so S is decidable', 'complement of halting', '  listable ⇒ halting decidable', '  so not listable', 'figure listable, ground not'];
const ground = set('gd', (l) => {
  const r = groundRound(l); const fig = V.G.evensFigure(V.SHEET_N, r); const grd = V.G.evensGround(V.SHEET_N, r);
  return [
    floor('gd-floor'),
    ...easel('gde'),
    ...sheetCells('gds', V.SHEET_N, fig, grd),
    ...painter('gdf', -0.4, r ? sheetCell(fig.at(-1)) : null),
    ...painter('gdg', -4.7, r ? sheetCell(grd.at(-1)) : null, { tint: GROUND_BLUE }),
    ...well('gdw'),
    ...kerb('gdk', -4.95, -0.2, 1.25, [[-3.9, `odd ${grd.length}`], [-2.6, `round ${r}`], [-1.3, `even ${fig.length}`]], { h: 0.15 }),
    ...proof('gd-pf', SLATE, GL, { h: 0.15, froms: [4, 4, 4, 4, 5, 5, 5, 6], inks: inksFor(l, T6.slice(0, 5), [1, 2, 2, 1, 3, 3, 3, 4]) }),
  ];
}, (l) => [
  lab('both', 'every cell painted', [-2.55, GROUND + 3.75, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
]);

// ================================================ hold ===================================================================
const holdSet = set('ho', () => holdLayout(HOLD_START));

// ================================================ fork ===================================================================
const FORK_DESK = -1.25;
const fork = set('fk', (l) => [
  floor('fk-floor'),
  ...lighthouse('fkh', l),
  ...desk('fkd', { x: FORK_DESK }),
  ...sealPress('fkp', FORK_DESK - 0.6, 0.6),
  ...sealed('fks', FORK_DESK + 0.5, 6),
  ...kerb('fkk', -4.95, 0.35, 1.0, [[-4.1, 'the logbook'], [-1.25, 'the notary']], { h: 0.15 }),
  ...proof('fk-pf', SLATE, ['validity: listable,', '  not decidable', 'a sound, listed theory', '  of arithmetic misses', '  true sentences'], { h: 0.15, froms: [0, 0, 1, 1, 1], inks: inksFor(l, T6.slice(0, 2), [0, 0, 1, 1, 1]) }),
], (l) => [
  lab('notary', 'to the notary: the decision problem', [FORK_DESK, GROUND + 2.25, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6) }),
  lab('light', 'lighthouse: the unprovable', [LIGHT.x + 0.9, GROUND + 3.95, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6) }),
]);

// ================================================ coda ===================================================================
const NEXT = ['next: fixed points', 'GEB episodes 15, 3 and 13:', '  halting, figure,', '  incompleteness'];
const coda = set('co', (l) => [
  floor('co-floor'),
  ...ledgerPieces('co', l, { k: 3, Dfrom: 0, stripeFrom: 0 }),
  ...proof('co-pf', [2.8, -0.3, -0.2], NEXT, { h: 0.17, from: 0, inks: NEXT.map(() => (l >= 5.6 ? 'gold' : 'chalk')) }),
], (l) => [
  lab('fg', 'Figure and Ground', [-2.45, GROUND + 3.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2, 5.2, 5.6) }),
]);

export const SETS2 = { lock: lockSet, rice, painters, ground, hold: holdSet, fork, coda };
export { INK_RED, DESK, papers, SHEET };
