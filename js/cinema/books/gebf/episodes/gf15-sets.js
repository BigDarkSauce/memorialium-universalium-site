/**
 * Film gf15 (book gebf): the five tape scenes as sets for the shared dive kit (parts, tape, increment, copier, decide). Every
 * tape, head position, rule and count is turing.js's run (./gf15-values.js): the rig draws the configuration the run reached.
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, kerb, boardFrame, board, tape, head, gearTurn, RIG, cellX } from './gf15-kit.js';
import * as V from './gf15-values.js';
import { ADD_SHOTS, INC_SHOTS, COPY_SHOTS } from './gf15-play.js';

const shotAt = (l, times) => Math.max(0, times.filter((t) => l >= t).length - 1);
export const RB = boardFrame([-2.37, GROUND + 2.72, -0.55], 2.0, 1.2);
/** The rule board over the head: one row per rule, the row in use inked gold. */
export const ruleBoard = (pre, rules, lit, o = {}) => [
  ...board(`${pre}b`, RB, o),
  ...rules.map((r, i) => txt(`${pre}b-r${i}`, r, [RB.x - 0.78, RB.y + 0.42 - i * 0.21, RB.z + 0.12], { h: 0.15, align: 'left', ink: i === lit ? 'gold' : 'chalk', ...o })),
];
/** The whole rig at a configuration of a run: tape, head, rule board, and a kerb with the state and the step. */
export function rig(pre, table, c, step, o = {}) {
  const blank = table.blank ?? 0; const rules = o.rules ?? table.rules.map((r) => V.ruleText(r, blank)); const lit = o.lit ?? V.ruleOf(table, c);
  return [
    ...tape(`${pre}t`, (i) => V.G.cells(c, i, 1, blank)[0], c.head, { blank, turn: gearTurn(step) / 3 }),
    ...head(`${pre}h`, c.head, gearTurn(step)),
    ...ruleBoard(pre, rules, lit),
    ...kerb(`${pre}k`, -4.7, -0.1, 1.0, [[-3.6, `state ${c.state}`, c.state === table.halt ? 'gold' : 'chalk'], [-1.6, o.count ?? `step ${step}`, 'chalk']], { h: 0.15 }),
  ];
}

// ================================================ parts ==================================================================
const PL = ['Q: finitely many states', '  start A, halt H', 'Γ: finite alphabet, blank 0', 'δ: (state, read)', '  → (write, move, state)', 'configuration:', '  (state, head, written cells)', '  always finite'];
const parts = set('pa', (l) => [
  floor('pa-floor'),
  ...rig('pa', V.T.ADDER, V.ADD.configs[0], 0, { count: 'tape never used up' }),
  ...proof('pa-pf', SLATE, PL, { h: 0.15, froms: [0, 0, 1, 2, 2, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 1, 2, 2, 3, 3, 3]) }),
], (l) => [
  lab('head', 'the head reads one cell', [cellX(0) + 0.9, GROUND + 1.85, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 7.8, 8.2) }),
  lab('mist', 'mist: more blank cells', [cellX(RIG.hi) - 0.9, GROUND + 0.35, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 7.8, 8.2) }),
  lab('table', 'the table: one rule per row', [RB.x, RB.y + 0.82, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ tape ===================================================================
const TL = ['in A: 1ᵃ 0 1ᵇ, head in 1ᵃ', 'in B: 1ᵃ⁺¹⁺ᵇ, head in the rest', 'into C: head on the last 1', 'C erases it: a + b ones', `3 + 2: ${V.ADD.steps} steps, ${V.ADD_OUT}`, `a, b ≤ 4: ${V.ADD_ALL} of 25 right`];
export const tapeStep = (l) => shotAt(l, ADD_SHOTS);
const tapeSet = set('tp', (l) => {
  const k = tapeStep(l); const c = V.ADD.configs[k];
  return [
    floor('tp-floor'),
    ...rig('tp', V.T.ADDER, c, k, { count: `step ${k} of ${V.ADD.steps}` }),
    ...proof('tp-pf', SLATE, TL, { h: 0.15, froms: [0, 0, 0, 0, ADD_SHOTS.length - 1, ADD_SHOTS.length - 1], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4, 20.4], [5, 1, 1, 3, 4, 5]) }),
  ];
}, (l) => [
  lab('gold', 'gold: the cell under the head', [cellX(1) + 0.2, GROUND + 0.45, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 3.6, 4.0) }),
]);

// ================================================ increment ===============================================================
const IL = ['C on 1: write 0, move left', 'C on 0 or blank: write 1, halt', `1011 → ${V.INC_OUT[0]}: ${V.INC_A.steps} steps`, `1111 → ${V.INC_OUT[1]}: ${V.INC_B.steps} steps`, 'value + carry · 2^(head) fixed', `0 to 63: ${V.INC_ALL} of 64 right`];
export const incAt = (l) => {
  const k = shotAt(l, INC_SHOTS); const a = V.INC_A.configs.length;
  return k < a ? { run: V.INC_A, step: k } : { run: V.INC_B, step: k - a };
};
const RIG_INC = { x0: -2.4, lo: -4, hi: 6 };
const increment = set('in', (l) => {
  const { run, step } = incAt(l); const c = run.configs[step]; const t = V.T.INCREMENT;
  return [
    floor('in-floor'),
    ...tape('int', (i) => V.G.cells(c, i, 1, t.blank)[0], c.head, { blank: t.blank, rig: RIG_INC }),
    ...head('inh', c.head, gearTurn(step), { rig: RIG_INC }),
    ...ruleBoard('in', V.INC_RULES, V.ruleOf(t, c)),
    ...kerb('ink', -4.7, -0.1, 1.0, [[-3.6, `state ${c.state}`, c.state === 'H' ? 'gold' : 'chalk'], [-1.6, `step ${step} of ${run.steps}`]], { h: 0.15 }),
    ...proof('in-pf', SLATE, IL, { h: 0.15, froms: [0, 0, 3, INC_SHOTS.indexOf(9.4), INC_SHOTS.length - 1, INC_SHOTS.length - 1], inks: inksFor(l, [0.4, 4.4, 9.4, 13.4, 16.6], [0, 1, 2, 2, 3, 4]) }),
  ];
});

// ================================================ copier ==================================================================
const CPL = ['mark the 1 being copied: X', 'walk right past the gap', 'write a 1 at the end', 'walk back, restore the mark', ...V.COPY_STEPS.map((c) => `  n = ${c.n}: ${c.steps} steps`), 'about 2n²: quadratic'];
const RIG_CP = { x0: -4.05, lo: -1, hi: 9 };
const copier = set('cp', (l) => {
  const k = shotAt(l, COPY_SHOTS); const step = V.COPY_AT[k]; const c = V.COPY.configs[step];
  return [
    floor('cp-floor'),
    ...tape('cpt', (i) => V.G.cells(c, i, 1, 0)[0], c.head, { rig: RIG_CP }),
    ...head('cph', c.head, gearTurn(step), { rig: RIG_CP }),
    ...kerb('cpk', -4.7, -0.1, 1.0, [[-3.6, `state ${c.state}`, c.state === 'H' ? 'gold' : 'chalk'], [-1.6, `step ${step} of ${V.COPY.steps}`]], { h: 0.15 }),
    ...proof('cp-pf', SLATE, CPL, { h: 0.15, froms: [0, 1, 1, 1, 4, 4, 4, 4, 4, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 1, 1, 1, 3, 3, 3, 3, 3, 3]) }),
  ];
});

// ================================================ decide ==================================================================
const DB = boardFrame([-2.37, GROUND + 2.72, -0.55], 3.1, 1.2);
const OUT_ROWS = [`adder on 1101: halts, ${V.ADDER_110}`, `A0 → 0RA: running at ${V.LOOP_CUT}`, 'A1 → 1RA on blank: stuck'];
const DL = ['input on a blank tape', 'output read at the halt', 'no halt: no value', 'decide: halts, yes or no', 'recognise: halts on yes;', '  on no: no, or forever'];
const decide = set('de', (l) => [
  floor('de-floor'),
  ...tape('det', (i) => V.G.cells(V.ADD.configs.at(-1), i, 1, 0)[0], V.ADD.configs.at(-1).head),
  ...head('deh', V.ADD.configs.at(-1).head, gearTurn(V.ADD.steps)),
  ...board('deb', DB),
  ...OUT_ROWS.map((t, i) => txt(`deb-r${i}`, t, [DB.x - 1.4, DB.y + 0.3 - i * 0.3, DB.z + 0.12], { h: 0.15, align: 'left', from: i ? 1 : 0 })),
  ...kerb('dek', -4.7, -0.1, 1.0, [[-3.6, 'state H', 'gold'], [-1.6, `output ${V.ADD_OUT}`]], { h: 0.15 }),
  ...proof('de-pf', SLATE, DL, { h: 0.15, froms: [0, 0, 2, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 2, 3, 3, 3]) }),
]);

export const SETS1 = { parts, tape: tapeSet, increment, copier, decide };
