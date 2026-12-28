/**
 * Film gf15 (book gebf): the last nine scenes as sets for the shared dive kit (card, musicbox, levels, rivers, springs, versions,
 * hold, fork, coda). The card is turing.encode of the adder; the box's run is turing.universal on it, cut at each step
 * (gf15-cinema.cumulative); the four sums are gf15-cinema.sums (./gf15-values.js).
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, kerb, plaque, boardFrame, board, tray, range, tape, head, gearTurn, musicBox, punchCard, BOX, boxTop, CARD, cardX, springs, sea, springSign, SPRINGS, SEA, loom, bank, stake, beaver } from './gf15-kit.js';
import { layout as holdLayout, START as HOLD_START } from './gf15-hold.js';
import { rig } from './gf15-sets.js';
import * as V from './gf15-values.js';
import { MB_SHOTS, SPRING_LIT } from './gf15-play.js';
/** The channels lit at time l of 'springs' (the schedule its captions name). */
export const springLit = (l) => new Set((SPRING_LIT.filter(([t]) => l >= t).at(-1) ?? [0, []])[1]);

const shotAt = (l, times) => Math.max(0, times.filter((t) => l >= t).length - 1);
const fieldText = (f) => f.join(', ');

// ================================================ card ===================================================================
const CL = ['states H 1, A 2, B 3, C 4', 'symbols 0 → 1, 1 → 2', 'moves L 1, R 2', ...V.ADD_RULES.map((r, i) => `${r}:  ${fieldText(V.CARD_FIELDS[i])}`)];
const cardSet = set('cd', (l) => [
  floor('cd-floor'),
  ...musicBox('cdm'),
  ...punchCard('cdc', V.CARD_ROWS, { from: 2 }),
  ...kerb('cdk', -4.4, -1.4, 1.0, [[-2.9, `${V.CARD_ROWS.length} rules · ${V.CARD.length} symbols`, 'gold']], { h: 0.15, from: 1 }),
  ...proof('cd-pf', SLATE, CL, { h: 0.15, froms: [0, 0, 0, 1, 1, 1, 1, 1], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 0, 1, 1, 1, 1, 1]) }),
], (l) => [
  lab('row', 'one row of holes: one rule', [cardX(), GROUND + CARD.h + 0.5, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ musicbox ===============================================================
export const MB_RIG = Object.freeze({ x0: -4.1, lo: -1, hi: 8, y: GROUND + 2.0, z: -0.7 });
export const mbStep = (l) => shotAt(l, MB_SHOTS);
const ML = ['tape: card | state | tape', 'one step:', '  read the state and the mark', '  find the matching row', '  write, move the mark', `adder: ${V.UNIV.steps} steps, same tape`, `box: ${V.UNIV.uSteps} steps`];
const mbSet = set('mb', (l) => {
  const k = mbStep(l); const c = V.UNIV.configs[k];
  return [
    floor('mb-floor'),
    ...musicBox('mbm'),
    ...punchCard('mbc', V.CARD_ROWS),
    ...tape('mbt', (i) => (i === -1 ? c.state : V.G.cells(c, i, 1, 0)[0]), c.head, { rig: MB_RIG }),
    ...head('mbh', c.head, gearTurn(k), { rig: MB_RIG }),
    ...kerb('mbk', -4.75, 0.9, 1.05, [[-3.75, `adder step ${k} of ${V.UNIV.steps}`, 'chalk'], [-0.9, `box steps ${V.U_STEPS[k]}`, 'gold']], { h: 0.15 }),
    ...proof('mb-pf', SLATE, ML, { h: 0.15, froms: [1, 2, 2, 2, 2, MB_SHOTS.length - 1, MB_SHOTS.length - 1], inks: inksFor(l, [0.4, 4.4, 9.4, 13.4, 17.4, 20.8], [1, 2, 2, 2, 2, 3, 4]) }),
  ];
}, (l) => [
  lab('state', 'the state, kept on the tape', [-3.4, GROUND + 2.6, -0.3], { tone: 'light', size: 'xs', alpha: win(l, 4.6, 5.2, 8.6, 9.0) }),
]);

// ================================================ levels =================================================================
export const LV2_X = -0.45;
const levels = set('lv', (l) => [
  floor('lv-floor'),
  ...musicBox('lvm'),
  ...punchCard('lvc', V.CARD_ROWS),
  ...punchCard('lvd', V.INC_CARD_ROWS, { x: LV2_X, z: 0.5 }),
  ...kerb('lvk', -4.8, 0.4, 1.15, [[-3.7, `≈ ${V.U_PER} box steps a step`, 'gold'], [-2.25, 'adder'], [LV2_X, 'counter']], { h: 0.15 }),
]);

// ================================================ rivers =================================================================
const NAMES = [['Turing', '1936'], ['Kleene, μ', '1936'], ['Church, λ', '1936'], ['registers', '1963'], ['Post, worker', '1936']];
const riverPieces = (pre, l, o = {}) => [
  ...springs(`${pre}s`, l, { lit: o.lit }),
  ...sea(`${pre}e`),
  ...(o.signs === false ? [] : NAMES.flatMap((w, i) => springSign(`${pre}n${i}`, i, w))),
];
const RL = ['effectively calculable:', '  finite exact rules, by rote,', '  paper and time, no insight', 'thesis: such f is', '  Turing-computable', 'not a theorem: one side', '  is informal', 'refuted by: an accepted', '  rote method no TM follows'];
const rivers = set('rv', (l) => [
  floor('rv-floor'),
  ...riverPieces('rv', l),
  ...proof('rv-pf', SLATE, RL, { h: 0.15, froms: [0, 0, 0, 0, 0, 2, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [1, 1, 1, 0, 0, 2, 2, 3, 3]) }),
], (l) => [
  lab('shore', 'dashed: a thesis', [SEA.x + SEA.r + 0.55, GROUND + 0.35, SEA.z + 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ springs ================================================================
const SL = ['TM = μ-recursive', '  normal form, both ways', 'TM = registers = Post 1936', 'TM = λ-definable (1937)', `a + b, a, b ≤ 4:`, `  4 models agree on ${V.AGREE}`, 'Turing\'s analysis:', '  finite states, bounded view'];
const springSet = set('sp', (l) => [
  floor('sp-floor'),
  ...riverPieces('sp', l, { lit: springLit(l) }),
  ...plaque('spk', -3.85, [`4 models: ${V.S32.tm}`, `${V.AGREE} of 25 agree`], { z: 2.0, h: 0.16, inks: ['gold', 'gold'], from: 2 }),
  ...proof('sp-pf', SLATE, SL, { h: 0.15, froms: [0, 0, 1, 1, 2, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 0, 1, 1, 2, 2, 3, 3]) }),
]);

// ================================================ versions ================================================================
const VB = boardFrame([-2.3, GROUND + 2.45, -1.3], 5.4, 1.45);
const COLS = [['mathematics', 'standard:', 'rote, by hand'], ['nature', 'microscopic', 'reductionist'], ['philosophy', 'public steps', 'isomorphism', 'soulist']];
const versions = set('vs', (l) => [
  floor('vs-floor'),
  ...riverPieces('vs', l, { signs: false }),
  ...board('vsb', VB),
  ...COLS.flatMap((col, c) => col.map((w, r) => txt(`vsb-c${c}r${r}`, w, [VB.x - 1.8 + c * 1.8, VB.y + 0.5 - r * 0.32, VB.z + 0.12], { h: 0.16, ink: r === 0 ? 'gold' : 'chalk', from: r === 0 ? 0 : c + 1 }))),
  ...proof('vs-pf', SLATE, ['our wording, not the book\'s', 'mathematics: rote work', 'nature: brains, physics', 'philosophy: what a mind is', 'the minds station needs', '  one strong enough for brains'], { h: 0.15, froms: [0, 1, 2, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 1, 2, 3, 3, 3]) }),
]);

// ================================================ hold ===================================================================
const holdSet = set('ho', () => holdLayout(HOLD_START));

// ================================================ fork ===================================================================
const fork = set('fk', (l) => [
  floor('fk-floor'),
  ...loom('fkl', -3.9, 0.0, 9, ['#c8a464', '#8a3a22', '#c8a464']),
  ...bank('fkb', -2.8, -0.2, l),
  ...range(V.BB2.ones).map((i) => stake(`fks${i}`, -2.1 + 0.45 * i)),
  ...beaver('fkv', -2.55),
  ...kerb('fkk', -4.6, -0.2, 1.1, [[-3.9, 'many machines'], [-1.6, 'the busy beaver']], { h: 0.15 }),
  ...proof('fk-pf', SLATE, ['more tapes, folded tapes,', '  counters: one class', 'busy beaver: well defined,', '  computed by no machine'], { h: 0.15, froms: [0, 0, 1, 1], inks: inksFor(l, [0.4, 4.4], [0, 0, 1, 1]) }),
], (l) => [
  lab('loom', 'to the looms: one class', [-3.9, GROUND + 2.15, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6) }),
  lab('dam', 'to the dam: the busy beaver', [-1.6, GROUND + 1.3, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6) }),
]);

// ================================================ coda ===================================================================
const NEXT = ['next: the halting problem', 'GEB episodes 9, 10 and 15:', '  levels, minds, halting'];
const coda = set('co', (l) => [
  floor('co-floor'),
  ...rig('co', V.T.ADDER, V.ADD.configs.at(-1), V.ADD.steps, { count: `output ${V.ADD_OUT}` }),
  ...proof('co-pf', [2.8, -0.3, -0.2], NEXT, { h: 0.17, from: 1, inks: NEXT.map(() => 'gold') }),
], (l) => [
  lab('fg', 'Figure and Ground', [-2.4, GROUND + 3.55, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2, 5.2, 5.6) }),
]);

export const SETS2 = { card: cardSet, musicbox: mbSet, levels, rivers, springs: springSet, versions, hold: holdSet, fork, coda };
