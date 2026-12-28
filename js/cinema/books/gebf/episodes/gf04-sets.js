/**
 * Film gf04 (book gebf): the first six scenes as sets for the shared dive kit (system, identity, checker, bell, transform,
 * fantasy). Every line on a tablet is a line hilbert.js built and checked; every lamp is the checker's verdict; the tally
 * sticks are as long as the computed derivations (./gf04-values.js).
 */
import { set, lab, win, ease, txt, words, standingMill, floor, strike, plate, tablet, press, strip, pool, bell, tally, litAt, afloat, post, GREEN, FLOOR_Y } from './gf04-kit.js';
import * as V from './gf04-values.js';

// ================================================ system =================================================================
const PW = 6.0; const PX = 0.5;
const PLATES = [['K', V.SCHEMAS.K, 2.15], ['S', V.SCHEMAS.S, 1.25], ['N', V.SCHEMAS.N, 0.35]];
const system = set('sy', (l) => {
  const pressDown = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (l - 17.8) / 1.4))));
  return [
    floor('sy-floor'),
    ...standingMill([-4.7, 0.4, -0.6], l, { r: 0.85, id: 'sy-millp' }),
    ...PLATES.flatMap(([k, s, y]) => afloat(plate(`sy-${k}`, [PX, y, -0.4], k, s, { w: PW, lit: (k === 'K' && l > 8.4 && l < 16.6) || l > 20.6 }))),
    ...afloat([
      ...strip('sy-yes', [-0.6, -0.65, 0], V.K_YES.f, { from: 1 }),
      { id: 'sy-yesl', kind: 'spheres', material: 'glass', channel: 2, points: [[0.75, -0.65, 0.05]], radius: 0.09, g: 20, tint: GREEN, from: 1 },
      ...strip('sy-no', [-0.6, -1.3, 0], V.K_NO.f, { from: 2, ink: 'rust' }),
      strike('sy-nox', [-0.6, -1.3, 0.12], V.K_NO.f, 0.2, { from: 2 }),
    ]),
    ...press('sy-press-pr', [4.4, FLOOR_Y + 0.03, -0.2], pressDown, { from: 3, w: 1.8, hh: 2.0 }),
    ...afloat([...strip('sy-c', [3.6, -0.75, 0.3], 'C', { from: 3 }), ...strip('sy-cb', [5.2, -0.75, 0.3], 'C → B', { from: 3 }), ...strip('sy-b', [4.4, -1.5, 0.35], 'B', { from: 3, alpha: win(l, 19.0, 19.6) })]),
  ];
}, (l, end) => [
  lab('m', 'the mill of rules (gf01)', [-4.7, -0.85, 0.6], { tone: 'dim', size: 'xs', alpha: end(1.2) }),
  lab('ys', `A = ${V.K_YES.sub.A}, B = ${V.K_YES.sub.B}`, [1.6, -0.65, 0.3], { tone: 'gold', size: 'xs', alpha: end(10.0) * win(l, 10, 10.6, 16.4, 16.8) }),
  lab('no', 'last slot is not A: no match', [1.9, -1.3, 0.3], { tone: 'ember', size: 'xs', alpha: end(14.0) * win(l, 14, 14.6, 16.4, 16.8) }),
  lab('mp', 'modus ponens', [4.4, 0.55, 0.3], { tone: 'light', size: 'sm', alpha: end(17.0) }),
  ...PLATES.map(([k, , y]) => lab(`r${k}`, `${V.SCHEMA_TRUE[k]} of ${V.SCHEMA_ROWS[k]} rows true`, [PX + PW / 2 + 0.2, y + 0.42, 0], { tone: 'gold', size: 'xs', alpha: end(20.8) })),
]);

// ================================================ identity ===============================================================
const ID_T = [4.4, 8.4, 12.4, 16.4, 20.0];
const identity = set('id', (l) => {
  const cur = litAt(l, ID_T); const hand = 23.8;
  const sway = 0.08 * Math.sin(l * 2.3);
  return [
    floor('id-floor'),
    ...afloat([...plate('id-S', [-2.6, 2.8, -0.5], 'S', V.SCHEMAS.S, { h: 0.15, lit: cur === 0 }), ...plate('id-K', [3.3, 2.8, -0.5], 'K', V.SCHEMAS.K, { h: 0.15, lit: cur === 1 || cur === 3 })]),
    ...afloat(tablet('id-t', [0.2, 0.1, 0], V.ID, { h: 0.18, froms: (i) => i + 1, checked: (i) => l > ID_T[i] + 1.4, lit: (i) => i === cur })).map((p) => (p.id === 'id-t1' ? { ...p, overlaps: 'a phone frames the plate of S while line 1 is written; the tablet is framed whole from line 3 on' } : p)),
    post('id-hand-post', [-4.6 + sway, 1.25, 0.6], { material: 'brass', thick: 0.03, over: 0.02, from: 6 }),
    { id: 'id-hand-arm', kind: 'bar', material: 'brass', channel: 2, a: [-4.6 + sway, 1.25, 0.6], b: [-3.6 + sway, 0.75, 0.4], thick: 0.04, g: 40, from: 6 },
    { id: 'id-hand-tip', kind: 'spheres', material: 'brass', channel: 2, points: [[-3.6 + sway, 0.75, 0.4]], radius: 0.07, g: 20, from: 6 },
  ];
}, (l, end) => [
  lab('sub1', `S: A = ${V.ID_SUB.S.A}, B = ${V.ID_SUB.S.B}, C = ${V.ID_SUB.S.C}`, [-2.6, 2.15, 0.3], { tone: 'gold', size: 'xs', alpha: end(4.8) * win(l, 4.8, 5.4, 8.2, 8.6) }),
  lab('sub2', `K: A = ${V.ID_SUB.K2.A}, B = ${V.ID_SUB.K2.B}`, [3.3, 2.15, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
  lab('sub4', `K: A = ${V.ID_SUB.K4.A}, B = ${V.ID_SUB.K4.B}`, [3.3, 2.15, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 16.8, 17.4, 19.8, 20.2) }),
  lab('ok', `checked: ${V.ID_CHECK.ok ? 'every line' : 'faults'}`, [0.2, -1.35, 0.4], { tone: 'gold', size: 'sm', alpha: end(21.4) }),
  lab('hand', 'who chose B = p → p?', [-4.1, 1.55, 0.5], { tone: 'ember', size: 'xs', alpha: end(24.4) }),
]);

// ================================================ checker ================================================================
const TESTS = ['1  is it one of the hypotheses?', '2  an instance of K, S or N?', '3  pressed: C and C → it above?'];
const checker = set('ck', (l) => [
  floor('ck-floor'),
  ...words([0, 1.75, -0.4], TESTS, { h: 0.22, ink: 'chalk', inks: TESTS.map((_, i) => (l > 0.6 + i * 1.2 && l < 8.8 ? 'gold' : 'chalk')), align: 'left', w: 6.0 }),
  ...afloat([...tablet('ck-f', [0, -0.45, 0], V.FAKE.map((r, i) => ({ ...r, n: i + 1 })), { h: 0.24, from: 1, checked: (i) => i < 2, bad: (i) => i === 2 && l > 12.4 }), strike('ck-x', [-0.2, -0.45 - 0.24 * 1.62, 0.2], '3  p    MP 1,2', 0.24, { from: 1, alpha: win(l, 12.6, 13.2) })]),
], (l, end) => [
  lab('dec', 'each test finite: checking is decidable', [0, 0.6, 0.4], { tone: 'light', size: 'xs', alpha: end(4.8) * win(l, 4.8, 5.4, 8.4, 8.8) }),
  lab('why', 'no earlier line ends in "→ p"', [3.2, -1.2, 0.4], { tone: 'ember', size: 'sm', alpha: end(13.4) }),
  lab('aff', 'affirming the consequent (gf03)', [-3.0, -1.6, 0.4], { tone: 'dim', size: 'xs', alpha: end(14.2) }),
]);

// ================================================ bell ===================================================================
const POOL = [-2.6, -1.2, 0];
// the rim stops on the water, clear of the stone basin under it (its top at y = -1.21)
const BELL_LOW = -1.17;
const HOOK = 2.53; // the chain hangs from the underside of the beam (its centre at 2.6)
const bellY = (l) => 0.9 - (0.9 - BELL_LOW) * ease((l - 4.6) / 3.6);
const CASES = ['C an axiom or in Γ:   C,  C → (A → C),  A → C', 'C is A itself:        the five lines of A → A', 'C from D and D → C:   S,  then press,  press'];
const bellScene = set('be', (l) => [
  floor('be-floor'),
  ...pool('be-pool', POOL, 2.0),
  { id: 'be-post', kind: 'bar', material: 'wood', channel: 1, a: [-5.0, FLOOR_Y, -0.5], b: [-5.0, 2.7, -0.5], thick: 0.09, g: 60 },
  { id: 'be-beam', kind: 'bar', material: 'wood', channel: 1, a: [-5.1, 2.6, -0.5], b: [-2.4, 2.6, -0.2], thick: 0.08, g: 60 },
  ...bell('be-bell-b', -2.6, bellY(l), HOOK, { z: -0.2 }).map((p) => (p.material === 'glass' ? { ...p, behindGlass: 'the letter under the clear bell reads through its glass' } : p)),
  txt('A', [-2.6, bellY(l) + 0.42, 0.25], { h: 0.36, ink: 'wax' }),
  ...words([2.6, 1.3, -0.3], CASES, { h: 0.17, ink: 'chalk', align: 'left', inks: CASES.map((_, i) => (litAt(l, [8.8, 13.0, 17.2]) === i ? 'gold' : 'chalk')), w: 5.4 }),
  txt('Γ, A ⊢ B   ⟹   Γ ⊢ A → B', [2.6, -0.2, 0.2], { h: 0.24, ink: 'gold' }),
], (l, end) => [
  lab('down', 'lowering the bell: assume A', [-2.6, 1.0, 0.6], { tone: 'light', size: 'xs', alpha: end(5.0) * win(l, 5.0, 5.6, 8.6, 9.0) }),
  lab('ind', 'induction on the lines of the derivation (gf02)', [2.6, -0.75, 0.4], { tone: 'dim', size: 'xs', alpha: end(4.8) }),
]);

// ================================================ transform ==============================================================
const GROUPS = [[0, 5, 4.6], [5, 8, 8.8], [8, 11, 13.0]];
const groupOf = (i) => GROUPS.findIndex(([a, b]) => i >= a && i < b);
const riseY = (l) => BELL_LOW + (0.9 - BELL_LOW) * ease((l - 0.6) / 3.4);
const transform = set('tr', (l) => {
  const by = riseY(l); const bareY = by + 0.3 + 0.55 * Math.min(1, Math.max(0, (l - 21.0) / 0.8)) - 0.12 * Math.max(0, Math.sin(Math.max(0, l - 21.8) * 3.0)) * Math.exp(-Math.max(0, l - 21.8));
  return [
    floor('tr-floor'),
    ...pool('tr-pool', [-4.0, -1.2, 0], 1.4),
    { id: 'tr-post', kind: 'bar', material: 'wood', channel: 1, a: [-5.6, FLOOR_Y, -0.5], b: [-5.6, 2.7, -0.5], thick: 0.09, g: 60 },
    { id: 'tr-beam', kind: 'bar', material: 'wood', channel: 1, a: [-5.7, 2.6, -0.5], b: [-3.8, 2.6, -0.2], thick: 0.08, g: 60 },
    ...bell('tr-bell-b', -4.0, by, HOOK, { z: -0.2, r: 0.7 }).map((p) => (p.material === 'glass' ? { ...p, behindGlass: 'the letter under the clear bell reads through its glass' } : p)),
    txt('A = p', [-4.0, by + 0.32, 0.25], { h: 0.2, ink: 'wax', alpha: 1 - win(l, 20.6, 21.0) }),
    txt('p', [-4.0, bareY, 0.25], { h: 0.3, ink: 'rust', from: 4 }),
    ...afloat(tablet('tr-t', [1.6, 0.35, 0], V.DED_ROWS, { h: 0.17, gap: 1.55, froms: (i) => groupOf(i) + 1, checked: (i) => l > 17.2, lit: (i) => litAt(l, GROUPS.map((g) => g[2])) === groupOf(i) && l < 17.2 })),
  ];
}, (l, end) => [
  // the three groups' names stand above the tablet in the order of its groups (top to bottom), so a phone holds tablet and names
  lab('g1', 'p → p (A itself)', [1.6, 3.05, 0.3], { tone: 'gold', size: 'xs', alpha: end(5.0) }),
  lab('g2', 'K re-engraves p → q', [1.6, 2.65, 0.3], { tone: 'gold', size: 'xs', alpha: end(9.2) }),
  lab('g3', 'S and two presses', [1.6, 2.25, 0.3], { tone: 'gold', size: 'xs', alpha: end(13.4) }),
  lab('gl', 'held back by the glass', [-4.0, 1.42, 0.5], { tone: 'ember', size: 'xs', alpha: end(21.4) }),
]);

// ================================================ fantasy ================================================================
const PER = 0.03; const TX0 = -5.0;
const TALLY_Y = [1.5, 0.8, 0.1, -0.6];
const TALLY_T = [2.6, 9.8, 10.6, 11.4];
const fantasy = set('fa', (l) => [
  floor('fa-floor'),
  post('fa-post', [TX0 - 0.06, TALLY_Y[0] + 0.12, 0], { thick: 0.06 }),
  ...V.HS.lengths.flatMap((n, i) => tally(`fa-t${i}`, TX0, TALLY_Y[i], n * PER, n, { from: i ? 1 : 0 })),
  ...words([3.9, 0.55, -0.3], V.ND_STEPS, { h: 0.17, ink: 'chalk', align: 'left', inks: V.ND_STEPS.map(() => (l > 12.8 ? 'gold' : 'chalk')), from: 2, w: 3.0 }),
], (l, end) => [
  ...['r from p, p → q, q → r', 'discharge p', 'discharge q → r', 'discharge p → q'].map((s, i) => lab(`tl${i}`, s, [TX0 + 0.1, TALLY_Y[i] + 0.3, 0.3], { tone: i ? 'light' : 'dim', size: 'xs', alpha: end(TALLY_T[i]), align: 'left' })),
  lab('rec', 'each discharge: 3n + 2 lines', [-2.4, -1.35, 0.4], { tone: 'gold', size: 'sm', alpha: end(11.6) }),
  lab('nd', 'natural deduction', [3.9, 2.1, 0.3], { tone: 'light', size: 'sm', alpha: end(13.0) }),
  lab('end', `ends in ${V.HS.last}`, [-2.2, -1.85, 0.4], { tone: 'dim', size: 'xs', alpha: end(12.2) }),
]);

export const SETS1 = { system, identity, checker, bell: bellScene, transform, fantasy };
