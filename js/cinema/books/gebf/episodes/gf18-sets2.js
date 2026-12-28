/**
 * Film gf18 (book gebf): the last five scenes as sets for the shared dive kit (sub, lock, ring, fork, return). Every code and
 * verdict is computed (./gf18-values.js): numerals, sub and diag's length by arith.js, the toy proofs by arith.prf, the MIU
 * proof-pair by godelnum-cinema.isProofPair, the keys tried by gf18-cinema.keyRing.
 */
import { set, lab, win, floor, proof, txt, GROUND, SLATE, kerb, plaque, textBoard, quipu, QP, pendX, lockWall, keyRing, LOCK, mapSheet, gears, INK_RED, INK_BLUE, clamp01 } from './gf18-kit.js';
import { shotAt, slate, cordKerb } from './gf18-sets.js';
import * as V from './gf18-values.js';

// ================================================ sub ==================================================================
const NUMERAL_LINES = Object.freeze(V.NUMERALS.map((c, n) => `${'S'.repeat(n)}0 → ${c}`));
const SBL = ['sub(x, n): the numeral of n', '  for every free a', 'diag(x) = sub(x, x):', '  x\'s own code put in'];
const sub = set('sb', (l) => {
  const k = shotAt(l); const s = k >= 2 ? V.SUB_TEXT : 'a=a'; const ex = V.A.exponents(V.A.code(s));
  const tb = textBoard('sbn', 0.75, GROUND + 1.95, -0.3, NUMERAL_LINES, { h: 0.16 });
  return [
    floor('sb-floor'),
    ...quipu('sbc', ex, { from: k >= 2 ? 2 : 0 }),
    ...cordKerb('sbk', [...s].map((c, i) => `${V.PR[i]}: ${c}`)),
    ...(k === 1 ? [...tb.pieces, ...NUMERAL_LINES.map((t, r) => txt(`sbn-l${r}`, t, tb.at(r), { h: 0.16, align: 'left', ink: 'chalk' }))] : []),
    ...(k === 2 || k === 4 ? plaque('sbp', 0.4, k === 4 ? ['diag(⌜a=a⌝):', `${V.grouped(V.DIAG_LEN)} symbols`] : [`sub(${V.AA}, 1)`, `= ${V.SUB}`], { z: 0.3, y: GROUND + 1.7, h: 0.16, inks: ['chalk', 'gold'], float: 'a plaque on its stand' }) : []),
    ...slate('sb', SBL, l, [0, 0, 3, 3], [0, 0, 3, 3], 5),
  ];
});

// ================================================ lock =================================================================
const LKL = ['Prf(x, y):', ' 1. lines = exponents of x', ' 2. each line: an axiom, or', '    a rule from lines j, k < i', ' 3. the last line is y', ' all bounded by x: primitive', '    recursive ∎'];
/** The key turns and the bolt draws back on a proof that checks; it stays on one that fails. */
export const LOCK_TURN = (l) => (l >= 16.6 && l < 20.4 ? clamp01((l - 16.8) / 1.2) : 0);
const lock = set('lk', (l) => {
  const k = shotAt(l); const bad = k === 5;
  return [
    floor('lk-floor'),
    ...lockWall('lkw', true, LOCK_TURN(l)),
    ...keyRing('lkr', 5),
    ...kerb('lkk', -4.9, 0.0, 0.55, k >= 4
      ? [[-3.9, bad ? 'line 1: 0=0, axiom' : 'line 1: 0=0, axiom'], [-1.5, bad ? 'line 2: SS0=SS0, no rule' : 'line 2: S0=S0, rule S', bad ? 'rust' : 'gold']]
      : [[-3.3, 'x: the key'], [-1.2, 'y: the lock']], { h: 0.15 }),
    ...slate('lk', LKL, l, [0, 1, 2, 2, 3, 3, 3], [0, 1, 2, 2, 3, 3, 3]),
  ];
}, (l) => [
  lab('open', `Prf holds: ${V.PRF.ok ? 'yes' : 'no'}`, [LOCK.x + 0.7, LOCK.y + 0.75, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 17.0, 17.6, 20.0, 20.4) }),
  lab('shut', `Prf holds: ${V.PRF_BAD.ok ? 'yes' : 'no'}`, [LOCK.x + 0.7, LOCK.y + 0.75, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);

// ================================================ ring =================================================================
const RGL = ['Prov(y) = ∃x Prf(x, y)', '  ∃x has no bound: Σ₁', '  listable, not decidable', 'a computable bound b(y)', '  would decide it: none'];
export const RING_SHOWN = (k) => (k === 0 ? 5 : 8);
const ring = set('rg', (l) => {
  const k = shotAt(l); const r = V.RING[Math.min(V.RING.length - 1, Math.max(0, Math.floor((l - 4.4) / 1.0)))];
  return [
    floor('rg-floor'),
    ...lockWall('rgw', false),
    ...keyRing('rgr', RING_SHOWN(k)),
    ...kerb('rgk', -4.9, 0.0, 0.55, k === 4
      ? [[-2.4, `${V.MIU_M}, ${V.MIU_N}: a proof-pair`, 'gold']]
      : [[-3.6, `y: MU = ${V.MU_NUM}`], [-1.4, k === 1 ? `tried ${r.tried}: none fits` : 'try every key', k === 1 ? 'rust' : 'chalk']], { h: 0.15 }),
    ...slate('rg', RGL, l, [2, 2, 2, 3, 3], [2, 2, 2, 3, 3], 5),
  ];
}, (l) => [
  lab('brk', 'no number on the ring says when to stop', [-2.3, LOCK.ring[1] + 0.85, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ fork =================================================================
const fork = set('fk', (l) => [
  floor('fk-floor'),
  ...mapSheet('fkm0', -4.3, GROUND + 1.45, -0.2, INK_RED, { w: 1.5, h: 1.1 }),
  ...mapSheet('fkm1', -2.65, GROUND + 1.45, -0.2, INK_BLUE, { w: 1.5, h: 1.1 }),
  ...gears('fkg', V.W.moduli, [-1.05, -0.1, 0.95], Math.floor(Math.max(0, l - 8.4) * 12) % 106),
  ...kerb('fkk', -5.1, 1.9, 0.55, [[-3.5, 'two inks, one valley'], [-0.1, `wheels ${V.W.moduli.join(', ')}`]], { h: 0.16 }),
], (l) => [
  lab('maps', 'to the maps: the code is a choice', [-3.5, GROUND + 2.25, 0.3], { tone: 'gold', size: 'xs', phone: false, alpha: win(l, 1.0, 1.6) }),
  lab('wheels', 'to the wheels: lists in remainders', [0.1, GROUND + 2.9, 0.3], { tone: 'gold', size: 'xs', phone: false, alpha: win(l, 5.0, 5.6) }),
]);

// ================================================ return ================================================================
const NEXT = ['next: representability', 'GEB episodes 12 and 13:', '  numbers that name sentences,', '  incompleteness'];
const ret = set('rt', (l) => [
  floor('rt-floor'),
  ...lockWall('rtw', false),
  ...keyRing('rtr', 8, { alpha: 1 - clamp01((l - 6) / 4) }),
  ...proof('rt-pf', SLATE, NEXT, { h: 0.17, from: 1, inks: NEXT.map(() => (l >= 5.6 ? 'gold' : 'chalk')) }),
], (l) => [
  lab('fg', 'Figure and Ground', [-2.3, GROUND + 3.6, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2, 5.2, 5.6) }),
]);

export const SETS2 = { sub, lock, ring, fork, return: ret };
export { pendX, QP };
