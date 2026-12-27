/**
 * Film gf08 (book gebf): the last six scenes as sets for the shared dive kit (corridor, validity, duality, hold, doors,
 * coda). The keys are the least witnesses fol.evaluate finds, the counter-structure is fol.counterModel, the prenex form
 * fol.prenex, the verdicts fol.evaluate (./gf08-values.js).
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, plate, GROUND, lamp, padlock, key, house, housePlate, net, fish } from './gf08-kit.js';
import { layout as holdLayout, START as HOLD_START } from './gf08-hold.js';
import * as V from './gf08-values.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const TF = (b) => (b ? 'true' : 'false');
const SLATE = [3.3, -0.3, -0.2];

// ================================================ corridor ===============================================================
export const LOCK_X = range(V.LOCKS).map((k) => -4.6 + 0.78 * k);
const POST_Y = GROUND + 1.45;
const ORDER = ['∃y ∀x R(x, y) → ∀x ∃y R(x, y)', '1  suppose ∃y ∀x R(x, y)', '2  pick b with ∀x R(x, b)', '3  take any a', '4  R(a, b), by step 2', '5  so ∃y R(a, y): witness b', '6  a was any: ∀x ∃y R(x, y) ∎', 'converse: false in ℕ, x < y'];
const keyAt = (k) => [LOCK_X[k] + 0.13, POST_Y - 0.72, 0.13];
const corridor = set('co', (l) => {
  const shown = l < 17.0 ? 0 : Math.min(V.LOCKS, Math.floor((l - 17.0) / 0.55) + 1);
  const m = clamp01((l - 21.0) / 1.5) * V.JAMS_AT; const mi = Math.min(V.JAMS_AT, Math.floor(m)); const mf = m - mi;
  const masterX = l < 21.0 ? LOCK_X[0] - 0.75 : LOCK_X[mi] + (LOCK_X[Math.min(V.JAMS_AT, mi + 1)] - LOCK_X[mi]) * ease(mf);
  return [
    floor('co-floor'),
    ...LOCK_X.flatMap((x, k) => padlock(`col${k}`, x, 0, POST_Y, l >= 17.0 && k < shown ? 1 : 0)),
    ...LOCK_X.flatMap((x, k) => housePlate(`cop${k}`, x, 0.45, `lock ${k}`, { h: 0.13 })),
    ...range(shown).flatMap((k) => key(`cok${k}`, keyAt(k), { from: 3, down: true })),
    ...range(shown).map((k) => txt(`co-kn${k}`, `key ${V.KEYS[k]}`, [LOCK_X[k] + 0.42, POST_Y - 0.88, 0.3], { h: 0.12, ink: 'gold', from: 3 })),
    ...(l >= 21.0 ? key('com', [masterX - 0.17, POST_Y + 0.14, 0.2], { from: 4, float: 'a master key held up to each lock in turn' }) : []),
    l >= 21.0 ? txt('co-mn', `master key ${V.MASTER}`, [masterX, POST_Y + 0.36, 0.3], { h: 0.13, ink: 'gold', from: 4 }) : null,
    l >= 22.5 ? txt('co-jam', `jams at lock ${V.JAMS_AT}: ${V.JAMS_AT} < ${V.MASTER} is false`, [LOCK_X[2], POST_Y + 0.68, 0.3], { h: 0.13, ink: 'rust', from: 4 }) : null,
    ...proof('co-pf', [3.5, -0.3, -0.2], ORDER, { h: 0.15, froms: [0, 1, 1, 2, 2, 2, 2, 3], inks: inksFor(l, [4.4, 8.6, 12.8, 17.0], [1, 1, 2, 2, 3, 3, 3, 4]).map((k, i) => (i === 0 && l >= 4.4 && l < 8.6 ? 'gold' : k)) }),
  ];
}, (l, end) => [
  lab('any', 'the corridor is any relation: R is not "opens"', [LOCK_X[2], GROUND + 2.15, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 18.2, 18.8, 20.6, 21.0) }),
]);

// ================================================ validity ===============================================================
const VAL_X = [-3.6, -2.3];
const VALID = ['valid: true in every structure', '∀x P(x) → P(c): valid', 'P(c) → ∀x P(x): not valid', `  domain {0, 1}, P = ${V.showSet(V.GEN_COUNTER.predicates.P)},`, `  c names ${V.GEN_COUNTER.constants.c}`, 'structures never end:', '  validity needs proof'];
const validity = set('va', (l) => [
  floor('va-floor'),
  ...VAL_X.flatMap((x, k) => house(`vah${k}`, x, 0, 1.0, V.GEN_COUNTER.predicates.P.includes(k)).pieces),
  ...VAL_X.flatMap((x, k) => housePlate(`vap${k}`, x, 0.55, String(k))),
  ...housePlate('vac', VAL_X[V.GEN_COUNTER.constants.c] - 0.75, 0.3, 'c', { ink: 'gold', from: 1 }),
  ...plate('va-vd', -0.8, [`P(c): ${TF(V.GEN_PC)}`, `∀x P(x): ${TF(V.GEN_ALL)}`], { z: 0.6, h: 0.15, from: 2, inks: [V.GEN_PC ? 'gold' : 'rust', V.GEN_ALL ? 'gold' : 'rust'] }),
  ...proof('va-pf', SLATE, VALID, { h: 0.15, froms: [0, 1, 2, 2, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8, 17.0], [0, 1, 2, 2, 2, 4, 4]).map((k, i) => ((i === 3 || i === 4) && l >= 12.8 && l < 17.0 ? 'gold' : k)) }),
], (l, end) => [
  lab('lit', 'a lit window: P holds there', [VAL_X[0], GROUND + 1.6, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 16.6, 17.0) }),
]);

// ================================================ duality ================================================================
const DU_X = [-4.4, -3.35, -2.3];
const DUAL = ['¬∀x φ  ⟺  ∃x ¬φ', '1  not: every d, φ[x := d]', '2  some d: not φ[x := d]', '3  some d: ¬φ[x := d]   ∎', 'prenex:', `  ${V.PRENEX_FROM}`, `  ≡ ${V.PRENEX}`];
const duality = set('du', (l) => {
  const walk = clamp01((l - 0.8) / 3.0) * 2; const k = Math.min(2, Math.floor(walk)); const f = walk - k;
  const fx = DU_X[k] + (DU_X[Math.min(2, k + 1)] - DU_X[k]) * ease(f) - 0.35;
  return [
    floor('du-floor'),
    ...DU_X.flatMap((x, i) => house(`duh${i}`, x, 0, 0.95, V.DUAL_P.includes(i)).pieces),
    ...DU_X.flatMap((x, i) => housePlate(`dup${i}`, x, 0.55, String(i))),
    ...lamp('dul', [fx, 0, 0.55], true, { height: 0.5, fire: 220 }).pieces,
    ...plate('du-vd', -0.7, [`∀x P(x): ${TF(V.DUAL_ALL)}`, `∃x ¬P(x): ${TF(V.DUAL_SOME_NOT)}`, `dark: house ${V.DUAL_DARK.join(', ')}`], { z: 0.6, h: 0.14, from: 1, inks: ['rust', 'gold', 'chalk'] }),
    ...proof('du-pf', [3.6, -0.3, -0.2], DUAL, { h: 0.15, froms: [0, 0, 1, 1, 2, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8, 17.0], [0, 1, 1, 1, 2, 3, 4]).map((c, i) => (i === 2 && l >= 20.6 ? 'rust' : c)) }),
  ];
}, (l, end) => [
  lab('dark', 'one dark window: not every house is P', [DU_X[2], GROUND + 1.55, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 1.2, 1.8, 3.9, 4.3) }),
  lab('intu', 'intuitionists refuse step 2', [3.6, GROUND + 0.25, 0.6], { tone: 'light', size: 'xs', alpha: end(21.0) }),
]);

// ================================================ hold ===================================================================
const holdSet = set('hd', (l) => [
  ...holdLayout(HOLD_START),
]);

// ================================================ doors ==================================================================
const DOOR = ['dive: what first-order', '  logic can and cannot say', '"infinitely many primes": yes', '"finitely many things": no'];
const doors = set('dr', (l) => {
  const N = net('drn', -4.6, -2.0, GROUND + 1.8, GROUND + 0.5, 0, { cols: 8, rows: 4 });
  return [
    floor('dr-floor'),
    ...N.pieces,
    ...[[-3.9, -1.0], [-3.3, -0.8], [-2.7, -1.1]].map(([x, y], k) => fish(`drf${k}`, [x + 0.1 * Math.sin(l + k), GROUND + 1.25 + 0.05 * k + 0.02 * Math.cos(l * 1.3 + k), 0.12], 1, { right: k % 2 === 0 })),
    ...proof('dr-pf', [2.4, -0.3, -0.2], DOOR, { h: 0.17, froms: [0, 0, 1, 2], inks: inksFor(l, [0.4, 4.6, 8.4], [0, 0, 1, 2]) }),
  ];
}, (l, end) => [
  lab('mesh', 'a net of sentences', [-3.3, GROUND + 2.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.0, 4.4) }),
]);

// ================================================ coda ===================================================================
const NEXT = ['next: episode 9, axioms', '  and models', 'GEB episode 8: TNT'];
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...[-4.2, -3.15, -2.1].flatMap((x, k) => house(`cdh${k}`, x, 0, 0.95, k !== 1).pieces),
  ...proof('cd-pf', [2.6, -0.3, -0.2], NEXT, { h: 0.18, inks: l >= 8.6 ? ['gold', 'gold', 'gold'] : ['chalk', 'chalk', 'chalk'] }),
], (l, end) => [
  lab('fg', 'Figure and Ground', [-3.15, GROUND + 1.9, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2, 8.2, 8.6) }),
]);

export const SETS2 = { corridor, validity, duality, hold: holdSet, doors, coda };
export { LOCK_X as LOCKS_X, VAL_X, DU_X };
