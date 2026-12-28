/**
 * Film gf16 (book gebf): the first five scenes as sets for the shared dive kit (question, ledger, proof, refute, bounded). Every
 * row, verdict and step is computed (./gf16-values.js): the ledger's rows are halting.table of the six toys, D is the flipped
 * diagonal, the deciders are halting.DECIDERS run by gf16-cinema.tryDecider, the bounded machine is halting.CONTRARY.
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, kerb, plaque, range, ledgerBody, ledgerWords, ledCell, ledLabel, clashRings, inkStrokes, LED, tokens, tokenAt, TRAY, inkPot, tape, head, gearTurn, RIG, cellX } from './gf16-kit.js';
import { rig } from './gf15-sets.js';
import * as V from './gf16-values.js';
import { LEDGER_SHOTS, PROOF_SHOTS, REFUTE_SHOTS, REFUTE_DONE, BOUND_SHOTS, T6 } from './gf16-play.js';

export const shotAt = (l, times) => Math.max(0, times.filter((t) => l >= t).length - 1);
/** The inkwell beside the ledger (real ink: the stripe's ink stays grains on the page). */
const well = (id) => inkPot(id, [0.25, GROUND, 0.45]);

// ================================================ question ===============================================================
const QSHOTS = [0.4, 4.4, 6.4, 8.4, 10.4, 12.4];
const QSTEP = [0, 0, 2, 4, 6, 7];
const QL = ['H = { (e, x) : e halts on x }', 'decider: always halts,', '  yes on H, no off H', 'watching: no answer yet', '  is not the answer no', 'recogniser: run e on x,', '  halt when it halts'];
const question = set('qu', (l) => {
  const k = QSTEP[shotAt(l, QSHOTS)]; const c = V.RUNNER_RUN.configs[k];
  return [
    floor('qu-floor'),
    ...rig('qu', V.RUNNER, c, k, { count: `step ${k}: running` }),
    ...proof('qu-pf', SLATE, QL, { h: 0.15, froms: [0, 1, 1, 2, 2, 3, 3], inks: inksFor(l, T6.slice(0, 4), [0, 1, 1, 2, 2, 3, 3]) }),
  ];
}, (l) => [
  lab('walk', 'it never enters H', [cellX(4), GROUND + 0.4, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 12.0, 12.4) }),
]);

// ================================================ ledger =================================================================
export const ledgerPieces = (pre, l, o = {}) => {
  const k = o.k ?? shotAt(l, LEDGER_SHOTS);
  const shownCells = k >= 1; const diag = k >= 2; const showD = k >= 3;
  return [
    ...ledgerBody(`${pre}b`),
    ...ledgerWords(`${pre}w`, V.NAMES, V.ROWS, { shown: shownCells, gold: (r, c) => diag && r === c, ...(showD ? { D: V.DROW, Dfrom: o.Dfrom ?? 3 } : {}) }),
    ...(diag ? [inkStrokes(`${pre}-stripe`, range(V.ROWS.length).map((r) => [r, r]), { from: o.stripeFrom ?? 2 })] : []),
    ...well(`${pre}k`),
  ];
};
const LGL = ['h(e, x) = 1: e halts on x', 'h(e, x) = 0: it does not', 'diagonal: h(e, e)', 'D(e): flip h(e, e)', `differs: ${V.DIFFERS} of ${V.ROWS.length} here,`, '  and from every row e', 'if h is a program, so is D'];
const ledger = set('lg', (l) => [
  floor('lg-floor'),
  ...ledgerPieces('lg', l),
  ...proof('lg-pf', SLATE, LGL, { h: 0.15, froms: [0, 0, 2, 3, 3, 3, 3], inks: inksFor(l, T6, [0, 0, 2, 3, 4, 4, 5]) }),
], (l) => [
  lab('stripe', 'the ink stripe: the diagonal', [LED.x, GROUND + 0.15, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ proof ==================================================================
const PL = ['suppose h decides halting', 'D(e): if h(e, e) = 1, loop', '      if h(e, e) = 0, halt', 'run D on its number d:', 'D halts ⇒ h(d, d) = 1', '  ⇒ D loops: no', 'D loops ⇒ h(d, d) = 0', '  ⇒ D halts: no', 'so no h exists ∎'];
const proofSet = set('pr', (l) => {
  const k = shotAt(l, PROOF_SHOTS); const rings = k >= 3 ? Math.min(V.ROWS.length, (k - 2) * 2) : 0;
  return [
    floor('pr-floor'),
    ...ledgerPieces('pr', l, { k: 3, Dfrom: 0, stripeFrom: 0 }),
    ...(rings ? [clashRings('pr-rings', range(rings).flatMap((r) => [[r, r], [7, r]]), { from: 3 })] : []),
    ...proof('pr-pf', SLATE, PL, { h: 0.15, froms: [0, 1, 1, 2, 3, 3, 4, 4, 5], inks: inksFor(l, T6, [0, 1, 1, 2, 3, 3, 4, 4, 5]) }),
  ];
}, (l) => [
  lab('clash', 'D ≠ row e at column e', [LED.x, GROUND + 0.15, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 17.6, 18.2, 20.6, 21.0) }),
]);

// ================================================ refute =================================================================
export const refuteDone = (l) => REFUTE_DONE[shotAt(l, REFUTE_SHOTS)];
const RL = ['h: a rule of thumb', 'D: ask h(D, D), then', '  do the opposite', 'run D on D: what it does', `wrong: ${V.REFUTED} of ${V.TRIES.length} rules`, 'twenty is not every rule:', '  the proof covers every h'];
const refute = set('rf', (l) => {
  const done = refuteDone(l); const cur = done ? V.TRIES[done - 1] : null;
  return [
    floor('rf-floor'),
    ...tokens('rft', V.TRIES.length, done),
    ...(cur ? plaque('rfp', -2.6, [cur.name, `${V.saysText(cur.says)}`, `D on D: ${cur.does}`], { z: -0.45, y: GROUND + 1.55, h: 0.17, inks: ['gold', 'chalk', 'gold'], float: 'a plaque on its stand' }) : []),
    ...(cur ? [{ id: 'rfp-stand', kind: 'bar', material: 'wood', channel: 1, a: [-2.6, GROUND, -0.48], b: [-2.6, GROUND + 1.1, -0.48], thick: 0.05, g: 14 }] : []),
    ...kerb('rfk', -4.95, -0.25, 1.15, [[-2.6, `refuted ${done} of ${V.TRIES.length}`, done === V.TRIES.length ? 'gold' : 'chalk']], { h: 0.15 }),
    ...proof('rf-pf', SLATE, RL, { h: 0.15, froms: [0, 0, 0, 1, REFUTE_SHOTS.length - 1, REFUTE_SHOTS.length - 1, REFUTE_SHOTS.length - 1], inks: inksFor(l, T6.slice(0, 4), [0, 0, 0, 1, 3, 3, 3]) }),
  ];
}, (l) => [
  lab('red', 'red: a rule its own D defeated', [TRAY.x, GROUND + 0.62, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ bounded ================================================================
const BL = ['bounded loops: always halt', `2 cells: (A, 0) at step ${V.BOUND.firstAt}`, `  and again at step ${V.BOUND.repeatAt}`, 'a repeat cycles for ever', `≤ ${V.CONF.states} · ${V.CONF.cells} · 2¹⁰ = ${V.comma(V.CONF.bound)}`, 'one program: yes or no', '  is right; no one method'];
const RIG_B = { x0: -3.05, lo: -3, hi: 5 };
export const boundStep = (l) => [0, 0, 1, 2, 2, 2][shotAt(l, BOUND_SHOTS)];
const bounded = set('bd', (l) => {
  const k = boundStep(l); const c = V.BOUND_RUN.configs[k];
  return [
    floor('bd-floor'),
    ...tape('bdt', (i) => c.cells[i - c.low] ?? 0, c.head, { rig: RIG_B }),
    ...head('bdh', c.head, gearTurn(k), { rig: RIG_B }),
    ...[-0.5, 1.5].map((u, j) => ({ id: `bdw${j}-wall`, kind: 'bar', material: 'brass', channel: 1, a: [cellX(u, { ...RIG, ...RIG_B }), GROUND, RIG.z + 0.12], b: [cellX(u, { ...RIG, ...RIG_B }), RIG.y + RIG.h / 2 + 0.25, RIG.z + 0.12], thick: 0.05, g: 16 })),
    ...kerb('bdk', -4.7, -0.1, 1.0, [[-3.6, `state ${c.state}, cell ${c.head}`], [-1.6, `step ${k}`, k === V.BOUND.repeatAt ? 'gold' : 'chalk']], { h: 0.15 }),
    ...plaque('bdp', -2.35, ['A on 0 or 1: right, to B', 'B on 0 or 1: left, to A'], { z: -0.6, y: GROUND + 2.55, h: 0.15, float: 'a plaque on the back rail' }),
    { id: 'bdp-rod', kind: 'bar', material: 'iron', channel: 1, a: [-2.35, GROUND, -0.64], b: [-2.35, GROUND + 2.3, -0.64], thick: 0.04, g: 12 },
    ...proof('bd-pf', SLATE, BL, { h: 0.15, froms: [0, 1, 2, 2, 4, 5, 5], inks: inksFor(l, T6.slice(0, 4), [0, 1, 1, 2, 2, 3, 3]) }),
  ];
}, (l) => [
  lab('block', 'the block: two cells', [cellX(0.5, { ...RIG, ...RIG_B }), GROUND + 0.35, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
]);

export const SETS1 = { question, ledger, proof: proofSet, refute, bounded };
