/**
 * Film gf19 (book gebf): its ten scenes as sets for the shared dive kit. Every count and verdict is computed (./gf19-values.js):
 * Q's derivations by gf19-cinema.qProve, the countermodel by represent.qAxiomsInModel and tnt-model.plus, the searches by
 * represent.deltaEval and sigma1Witness and gf19-cinema.drawerCount, the function by gf19-cinema.graphGrid, β by arith.beta.
 */
import { set, lab, win, floor, txt, GROUND, kerb, plaque, textBoard, clamp01, range, stairs, climber, climbAt, stepX, stepTop, STAIR, landings, LAND, cabinet, drawerX, CAB, corridor, doorX, DOOR, LANTERN_X, bench, signet, tabletX, BENCH, gears, gearR, GEAR, numeral } from './gf19-kit.js';
import { shotAt, slate } from './gf18-sets.js';
import { T6 } from './gf19-play.js';
import * as V from './gf19-values.js';

const markOf = (b) => (b ? 'in' : 'out');

// ================================================ stairs ===============================================================
export const AXIOM_LINES = Object.freeze([...V.Q_TEXT, 'Q8  x<y ↔ ∃z (Sz+x = y)']);
const stairsSet = set('st', (l) => [
  floor('st-floor'),
  ...stairs('sts'),
  climber('stc', climbAt(l, 0, 5, 1.0, 3.8)),
  ...slate('st', AXIOM_LINES, l, [1, 1, 2, 3, 3, 3, 3, 4], [1, 1, 2, 3, 3, 3, 3, 4]),
], (l) => [
  lab('peano', 'PA = Q + induction', [stepX(4), stepTop(5) + 0.55, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);

// ================================================ derive ===============================================================
export const DERIVE_LINES = Object.freeze([
  ...V.ADD.lines.map((t) => t.replace(/ {3}/, '  ')),
  'so SS0+SS0 = SSSS0 ∎',
  `2·2: Q7 ${V.MUL.uses.Q7}, Q6 ${V.MUL.uses.Q6}, Q5 ${V.MUL.uses.Q5}, Q4 ${V.MUL.uses.Q4}`,
  ...V.NE.lines.slice(-2).map((t) => t.replace(/ {3}/, '  ')),
]);
/** The counter climbs 2, 3, 4 while the two Q5 steps and the Q4 step are said. */
export const deriveStep = (l) => (l < 4.4 ? climbAt(l, 0, 2, 1.0, 3.0) : l < 8.4 ? climbAt(l, 2, 4, 5.0, 7.5) : 4);
const derive = set('dv', (l) => {
  const k = shotAt(l);
  return [
    floor('dv-floor'),
    ...stairs('dvs', { inks: range(STAIR.n).map((s) => (s === 2 || s === 4 ? 'gold' : 'chalk')) }),
    climber('dvc', k === 5 ? 2 : deriveStep(l)),
    ...(k === 0 || k === 1 || k === 5 ? plaque('dvp', -4.0, k === 5 ? ['without Q5:', `${V.NO_Q5.verdict} at SS0+SS0`] : ['SS0+SS0', k >= 2 ? '= SSSS0' : '= ?'], { z: -0.3, y: GROUND + 2.0, h: 0.17, inks: k === 5 ? ['rust', 'rust'] : ['chalk', k >= 2 ? 'gold' : 'chalk'], float: 'a plaque on its stand' }) : []),
    ...slate('dv', DERIVE_LINES, l, [1, 1, 2, 2, 3, 4, 4], [1, 1, 2, 2, 3, 4, 4]),
  ];
});

// ================================================ landings =============================================================
const landingsSet = set('ld', (l) => {
  const k = shotAt(l);
  return [
    floor('ld-floor'),
    ...stairs('lds'),
    climber('ldc', climbAt(l, 0, 5, 1.0, 3.8)),
    ...(k >= 1 ? landings('ldl', { from: 1 }) : []),
    ...(k >= 1 && k !== 4 ? kerb('ldk', -0.8, 1.35, 0.75, LAND.map((L) => [L.x, `${L.name}: S${L.name} = ${L.name}`]), { h: 0.15, from: 1 }) : []),
    ...(k === 2 ? plaque('ldt', 0.25, V.PLUS_ROWS, { z: -0.75, y: GROUND + 1.85, h: 0.14, inks: ['chalk', 'gold', 'chalk'], float: 'the addition table on its board' }) : []),
    ...(k === 3 ? plaque('ldm', 0.25, [`${V.MODEL.cases} instances`, `faults: ${V.MODEL.faults.length}`], { z: -0.75, y: GROUND + 1.85, h: 0.14, inks: ['chalk', 'gold'], float: 'a plaque on its stand' }) : []),
    ...(k === 4 ? slate('ld', ['sound: Q ⊢ A ⇒ A true', '  in every model of Q', `0+α = ${V.ZERO_ALPHA} ≠ α here`, 'so Q ⊬ ∀a (0+a = a)'], l, [4, 4, 4, 4], [4, 4, 4, 4]) : []),
  ];
}, (l) => [
  lab('brk', 'α and β: rows of a table, not places', [0.25, GROUND + 2.45, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 9.0, 9.6, 16.0, 16.4) }),
]);

// ================================================ drawers ==============================================================
/** Drawers open while the caption about 9 (drawers 0..3, token in 3) and about 7 (0..6, no token) plays, one every 0.4 s. */
export function drawersAt(l) {
  const k = shotAt(l);
  if (k === 3) return { open: range(CAB.n).map((y) => clamp01((l - 12.9 - 0.4 * y) / 0.35) * (y <= V.SEARCH9.found[0] ? 1 : 0)), found: V.SEARCH9.found[0], token: clamp01((l - (12.9 + 0.4 * V.SEARCH9.found[0] + 0.35)) / 0.3) };
  if (k === 4) return { open: range(CAB.n).map((y) => clamp01((l - 16.9 - 0.3 * y) / 0.3) * (y < 7 ? 1 : 0)), found: -1 };
  if (k === 1) return { open: range(CAB.n).map((y) => clamp01((l - 4.9 - 0.25 * y) / 0.3) * clamp01((7.6 - l) / 0.4)), found: -1 };
  return { open: [], found: -1 };
}
const PRIME_LINES = ['Prime(x) := 1 < x ∧', '  ∀y<x ∀z<x (y·z = x →', '      y = 1 ∨ z = 1)'];
const drawers = set('dr', (l) => {
  const k = shotAt(l); const d = drawersAt(l);
  return [
    floor('dr-floor'),
    ...cabinet('drc', d.open, d.found, { ...(d.token === undefined ? {} : { token: d.token }), ...(k === 4 ? { off: [7, 8] } : {}) }),
    ...kerb('drk', CAB.x0 - 0.3, drawerX(CAB.n - 1) + 0.3, CAB.d / 2 + 0.55, range(CAB.n).map((y) => [drawerX(y), `y=${y}`, k === 4 && y >= 7 ? 'stone' : y === d.found && d.token > 0.5 ? 'gold' : 'chalk']), { h: 0.14 }),
    ...(k >= 3 ? plaque('drp', drawerX(7), k === 3 ? ['x = 9', `pair ${V.SEARCH9.pairs}: 3·3`] : ['x = 7', `${V.SEARCH7.pairs} pairs: none`], { z: 0.0, y: GROUND + 1.75, h: 0.17, inks: ['chalk', k === 3 ? 'rust' : 'gold'], float: 'a plaque standing on the cabinet' }) : []),
    ...slate('dr', PRIME_LINES, l, [2, 2, 2], [2, 2, 2], 5),
  ];
}, (l) => [
  lab('brk', 'the answer is fixed before a drawer opens', [-2.55, GROUND + 1.85, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ corridor =============================================================
export function doorsAt(l) {
  const k = shotAt(l);
  if (k === 1 || (k >= 2 && k <= 4)) { const y = V.SQ49.y; const o = clamp01((l - 5.0) / 1.2); return { open: range(DOOR.n).map((i) => (i === y ? o : 0)), lit: l > 5.8 }; }
  return { open: [], lit: false };
}
const SIG_LINES = ['1. x<n̄ ↔ x=0 ∨ … ∨ x=n−1', '2. Δ0 true: proved;', '   Δ0 false: refuted', '3. δ(n̄) true ⇒ Q ⊢ ∃y δ(y) ∎'];
const corridorSet = set('co', (l) => {
  const k = shotAt(l); const d = doorsAt(l);
  return [
    floor('co-floor'),
    ...corridor('coc', d.open, d.lit),
    ...kerb('cok', DOOR.x0 - 0.35, doorX(DOOR.n - 1) + 0.35, 0.65, range(DOOR.n).map((y) => [doorX(y), `y=${y}`, k === 1 && y === V.SQ49.y ? 'gold' : 'chalk']), { h: 0.14 }),
    ...plaque('cop', doorX(4), [k === 5 ? 'y·y = 50?' : 'y·y = 49?', d.lit ? `lit at y=${V.SQ49.y}` : 'lamp dark'], { z: -0.1, y: GROUND + 2.3, h: 0.16, inks: [k === 5 ? 'rust' : 'chalk', d.lit ? 'gold' : 'rust'], float: 'a plaque fixed on the wall above the doors' }),
    ...slate('co', SIG_LINES, l, [2, 3, 3, 4], [2, 3, 3, 4]),
  ];
}, (l) => [
  lab('brk', 'no walk confirms ∀; a proof is no walk', [-2.1, GROUND + 3.0, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);

// ================================================ ring =================================================================
/** The ring's place over the tablets and how far it is pressed down, at local time l of `ring`. */
export function ringAt(l) {
  const u = (l - 1.6) / 0.62; if (u < 0) return { k: 0, down: 0, laid: 0 };
  const k = Math.min(BENCH.n - 1, Math.floor(u)); const f = u - Math.floor(u);
  return u >= BENCH.n ? { k: BENCH.n - 1, down: 0, laid: BENCH.n } : { k: k + clamp01((f - 0.7) / 0.3), down: Math.sin(Math.PI * clamp01(f / 0.6)), laid: k + (f > 0.3 ? 1 : 0) };
}
export const primeMarks = (laid, both = false) => range(BENCH.n).map((n) => (n < laid ? (both ? 'both' : markOf(V.PRIME_TABLETS[n])) : 'blank'));
const REP_LINES = ['represents: n∈R ⇒ T ⊢ φ(n̄)', '            n∉R ⇒ T ⊢ ¬φ(n̄)', 'weakly:  n∈R ⇔ T ⊢ φ(n̄)', 'defines: n∈R ⇔ φ(n̄) true of numbers'];
const ringSet = set('rg', (l) => {
  const k = shotAt(l); const r = ringAt(l); const both = k === 5;
  return [
    floor('rg-floor'),
    ...bench('rgb', primeMarks(BENCH.n, both), both || k >= 2 ? {} : { alphas: range(BENCH.n).map((n) => clamp01(((l - 1.6) / 0.62 - n - 0.3) / 0.2)) }),
    ...signet('rgs', both ? BENCH.n - 1 : r.k, both ? 0 : r.down),
    ...kerb('rgk', BENCH.x0 - 0.3, tabletX(BENCH.n - 1) + 0.3, BENCH.z + 0.7, range(BENCH.n).map((n) => [tabletX(n), String(n), n === 7 || n === 9 ? 'gold' : 'chalk']), { h: 0.15 }),
    ...slate('rg', REP_LINES, l, [4, 4, 4, 4], [4, 4, 4, 4]),
  ];
}, (l) => [
  lab('set', 'Prime(x): red in, blue out', [tabletX(4.5), GROUND + 1.95, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 3.8, 4.4, 16.0, 16.4) }),
  lab('brk', 'a ring stamps by force; T must prove each case', [tabletX(4), BENCH.rail + 0.35, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);

// ================================================ graph ================================================================
export const GXS = Object.freeze([-4.7, -3.37, -1.82, -0.04]);
const EXP_LINES = ['Exp(n, y) := ∃c ∃d (', '  β(c,d,0) = 1 ∧', '  ∀i<n β(c,d,i+1) = 2·β(c,d,i)', '  ∧ β(c,d,n) = y )', `n=3: y=8 ${V.EXP_RIGHT.all ? 'holds' : 'fails'}, y=9 ${V.EXP_WRONG.all ? 'holds' : 'fails'}`, 'μ: φ(x,y) ∧ ∀z<y ¬φ(x,z)'];
/** The clicks c the drive has turned at local time l of `graph`: 0, then up to 8831 while its caption plays. */
export const clicksAt = (l) => (l < 12.9 ? 0n : l >= 15.1 ? V.EXP.c : BigInt(Math.round(Number(V.EXP.c) * ((l - 12.9) / 2.2))));
const graph = set('gr', (l) => {
  const k = shotAt(l); const c = clicksAt(l); const done = c === V.EXP.c;
  return [
    floor('gr-floor'),
    ...gears('grg', V.EXP.moduli, GXS, c),
    ...kerb('grk', GXS[0] - 0.8, GXS.at(-1) + 0.9, 0.75, (k === 1 ? [[GXS[1] + 0.6, `${V.GRID_PROVED} pairs proved`, 'gold'], [GXS[2] + 0.9, `${V.GRID.cases - V.GRID_PROVED} refuted`]] : V.EXP.moduli.map((m, i) => [GXS[i], done ? `mod ${m}: ${Number(c % BigInt(m))}` : `${m} teeth`, done ? 'gold' : 'chalk'])), { h: 0.15 }),
    ...slate('gr', EXP_LINES, l, [2, 2, 2, 2, 3, 4], [2, 2, 2, 2, 3, 4]),
  ];
}, (l) => [
  lab('c', `c = ${clicksAt(l)} clicks · d = ${V.EXP.d}`, [GXS[2], GEAR.y + 1.05, 0.3], { tone: 'gold', size: 'xs', phone: false, alpha: win(l, 12.9, 13.3) }),
]);

// ================================================ talk =================================================================
const talk = set('tk', (l) => [
  floor('tk-floor'),
  ...bench('tkb', primeMarks(BENCH.n)),
  ...signet('tks', 4.5, 0),
  ...kerb('tkk', BENCH.x0 - 0.3, tabletX(BENCH.n - 1) + 0.3, BENCH.z + 0.7, [[tabletX(2.8), 'Prf, sub, diag'], [tabletX(6.6), 'Prov: one way', 'rust']], { h: 0.15 }),
], (l) => [
  lab('d1', 'to the loom: arithmetic reads its own proofs', [tabletX(2), BENCH.rail + 0.35, 0.3], { tone: 'gold', size: 'xs', phone: false, alpha: win(l, 3.8, 4.4) }),
  lab('d2', 'to the valve: what representing cannot give', [tabletX(6), BENCH.rail + 0.75, 0.3], { tone: 'gold', size: 'xs', phone: false, alpha: win(l, 5.0, 5.6) }),
]);

// ================================================ return ================================================================
const NEXT = ['next: the diagonal lemma', 'GEB episodes 12 and 13:', '  numbers that name sentences,', '  incompleteness'];
const ret = set('rt', (l) => [
  floor('rt-floor'),
  ...stairs('rts'),
  ...landings('rtl'),
  ...slate('rt', NEXT, l, [1, 1, 1, 1], [1, 1, 1, 1], 2),
], (l) => [
  lab('fg', 'Figure and Ground', [0.5, GROUND + 2.3, 0.3], { tone: 'light', size: 'xs', phone: false, alpha: win(l, 3.8, 4.3, 8.4, 8.8) }),
]);

export const SETS1 = { stairs: stairsSet, derive, landings: landingsSet, drawers, corridor: corridorSet, ring: ringSet, graph, talk, return: ret };
export { GEAR, gearR };
