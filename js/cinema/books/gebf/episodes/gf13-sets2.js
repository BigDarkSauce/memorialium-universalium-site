/**
 * Film gf13 (book gebf): the last six scenes as sets for the shared dive kit (primes, hourglass, total, hold, fork, coda). The
 * prime search is gf13-cinema.firstPrimeAfter, the loops run on geb/loops.js (./gf13-values.js).
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, clamp01, ease, lerp, SLATE, plaque, kerb, boardFrame, board, path, hourglass, wheel, race, cordFrame, pendant, CORD, range } from './gf13-kit.js';
import { ledgerFrame, ledger, row } from './gf06-kit.js';
import { inkRings } from './gf13-kit.js';
import { fieldPieces } from './gf13-sets.js';
import { layout as holdLayout } from './gf13-hold.js';
import * as V from './gf13-values.js';

const L = (xs) => xs.join(', ');
const every = (t0, n, dt) => range(n).map((k) => t0 + k * dt);

// ================================================ primes =================================================================
const STEP7 = every(12.8, 3, 0.8); // the sieve at 5, then tests 6 and 7
const E3 = V.EUCLID[2];
const PRL = ['prime: n ≥ 2 and every d ≤ n', '  dividing n is 1 or n', 'p(0) = 2', 'p(k+1) = μz ≤ p(k)! + 1', '  (z > p(k) and z prime)', 'Euclid: a prime q | p(k)! + 1', '  2 … p(k) leave 1, so q > p(k)', `p(3): fence ${E3.bound}, tests ${L(V.NEXT7.tried.filter((z) => z > 5))}`, `p(0..9): ${L(V.PRIMES10.slice(0, 5))},`, `  ${L(V.PRIMES10.slice(5))}`, `p(9): up to ${V.NEXT29.bound}`];
const primes = set('pr', (l) => {
  const k = l < 12.4 ? 0 : Math.max(0, STEP7.filter((t) => l >= t).length - 1);
  const i = 5 + k; const lit = V.PRIMES_FIELD.filter((p) => p <= 5 || (k >= 2 && p === 7));
  return [
    floor('pr-floor'),
    ...fieldPieces('pr', l, { i, lit }),
    ...proof('pr-pf', SLATE, PRL, { h: 0.145, froms: [0, 0, 1, 1, 1, 2, 2, 3, 4, 4, 5], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4, 20.4], [0, 0, 1, 1, 1, 2, 2, 3, 4, 4, 5]) }),
  ];
}, (l) => [
  lab('test', 'the sieve tests 6, then 7', [-2.0, GROUND + 2.3, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.0, 16.4) }),
  lab('far', 'far post at 121; 12 to 120 not drawn', [-2.7, GROUND - 0.2, 1.2], { tone: 'gold', size: 'xs', alpha: win(l, 12.8, 13.4, 16.0, 16.4) }),
]);

// ================================================ hourglass ==============================================================
const HG = { x: -3.75, s: 1.45 }; const HI = { x: -2.25, s: 0.8 }; const PASS = 0.8; const FLIP = 0.4; const P0 = 4.6;
const PASSES = V.FACT_PASSES.length;
/** The outer glass at time l: which pass, how far its sand has run, and its turn. */
function glassAt(l) {
  if (l < P0) return { k: 0, fill: 0, angle: 0, done: 0 };
  const t = l - P0; const per = PASS + FLIP; const k = Math.min(PASSES - 1, Math.floor(t / per)); const u = t - k * per;
  if (k === PASSES - 1 && u >= PASS) return { k, fill: 1, angle: 0, done: PASSES };
  if (u < PASS) return { k, fill: u / PASS, angle: 0, done: k };
  return { k, fill: 1, angle: Math.PI * ease((u - PASS) / FLIP), done: k + 1 };
}
const HGL = ['LOOP r { body }: body runs r', '  times, r read on entry', 'fact: out := 1; LOOP n {', '  i := i + 1; out := out · i }', `out: ${L(V.FACT_PASSES)}`, 'h by recursion → a loop:', '  acc := f(x); LOOP y { … }', 'a loop → recursion: code the', '  registers, iterate the change', `x := x + 1, x times: 3 → ${V.DOUBLE[0]}`];
const hourglassSet = set('hg', (l) => {
  const g = glassAt(l); const live = l >= P0 && g.done < PASSES; const inner = live ? ((l - P0) * 3) % 1 : 0;
  const crackX = -0.95;
  return [
    floor('hg-floor'),
    ...hourglass('hgo', HG.x, 0, g.angle, g.fill, { s: HG.s, grains: 260 }).pieces,
    ...hourglass('hgi', HI.x, 0, 0, inner, { s: HI.s, grains: 120 }).pieces,
    ...kerb('hgv', -4.75, -1.45, 1.0, [[-4.15, `turns ${g.done}/5`], [-3.0, `out ${g.done ? V.FACT_PASSES[g.done - 1] : 1}`, 'gold'], [-1.95, 'inner loop']], { h: 0.14 }),
    ...plaque('hg-pd', -0.9, ['count read on entry: 3', `x ends at ${V.DOUBLE[0]}`], { z: 0.8, h: 0.13, from: 4, to: 5 }),
    ...hourglass('hgc', crackX, 0, 0, 0.4, { s: 0.75, grains: 90, from: 5 }).pieces,
    { id: 'hgc-crack', kind: 'tubes', material: 'iron', tint: '#8a3a22', channel: 2, straight: true, paths: [[[crackX - 0.1, GROUND + 0.62, 0.2], [crackX + 0.02, GROUND + 0.5, 0.2], [crackX - 0.06, GROUND + 0.4, 0.2], [crackX + 0.08, GROUND + 0.28, 0.2]]], thick: 0.014, g: 40, from: 5, float: 'a crack running down the glass' },
    ...plaque('hg-pc', -0.9, ['count rewritten:', 'a while loop'], { z: 0.8, h: 0.13, ink: 'rust', from: 5 }),
    ...proof('hg-pf', SLATE, HGL, { h: 0.15, froms: [0, 0, 1, 1, 1, 2, 2, 3, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]) }),
  ];
}, (l) => [
  lab('pass', 'one pass of sand: one run of the body', [-3.4, GROUND + 2.5, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ total ==================================================================
const TB = boardFrame([-2.75, -0.15, -0.3], 3.7, 2.6);
// the definition tree of mul = Rec(Z, Comp(add, P₃³, P₁³)) with add = Rec(P₁¹, S∘P₃³): [text, u, v, parent, ticked at shot]
const NODES = [['mul = Rec', 0.0, 0.9, -1, 2], ['Z', -1.2, 0.3, 0, 1], ['Comp', 0.7, 0.3, 0, 2], ['add = Rec', -0.35, -0.3, 2, 2], ['P₃³', 0.75, -0.3, 2, 1], ['P₁³', 1.4, -0.3, 2, 1], ['P₁¹', -1.15, -0.9, 3, 1], ['S∘P₃³', 0.2, -0.9, 3, 1]];
const TOL = ['Z, S, Pᵢⁿ: a value everywhere', 'Comp: each hᵢ(x), then g', 'Rec: h(x, 0) = f(x) exists;', '  h(x, y) exists ⇒ h(x, y+1)', 'a definition: a finite tree', '  so induction on definitions', `add, mul, pow: ${L(V.DEPTHS.map((d) => d.depth))} loops deep`, `  at (3, 3): ${L(V.DEPTHS.map((d) => d.at33))}`, `2ⁿ in ${V.POW2.depth}: 2⁵ = ${V.POW2.out}`];
const total = set('tt', (l) => {
  const shot = [0.4, 4.4, 8.4, 12.4, 16.4].filter((t) => l >= t).length - 1;
  const depthX = [-4.0, -2.75, -1.5]; const SIZES = [0.9, 0.62, 0.42];
  return [
    floor('tt-floor'),
    ...board('ttb', TB, { to: 3 }),
    ...NODES.filter((n) => n[3] >= 0).map((n, i) => path(`ttb-e${i}`, TB, [[NODES[n[3]][1], NODES[n[3]][2] - 0.12], [n[1], n[2] + 0.17]], { to: 3 })),
    ...NODES.map((n, i) => txt(`ttb-n${i}`, n[0], [TB.x + n[1], TB.y + n[2] - 0.05, TB.z + 0.12], { h: 0.15, ink: shot >= n[4] ? 'gold' : 'chalk', to: 3 })),
    ...depthX.flatMap((x, d) => { let y = GROUND; return range(d + 1).flatMap((j) => { const g = hourglass(`ttg${d}${j}`, x, 0.1, 0, ((Math.max(0, l - 12.4) * 0.35 * (j + 1)) % 1), { s: SIZES[j], y, grains: 90 - 20 * j, from: 3 }); y += g.H; return g.pieces; }); }),
    ...kerb('ttk', -4.6, -0.75, 0.75, V.DEPTHS.map((dd, d) => [depthX[d], `${dd.k} ${dd.depth}`, 'gold']), { h: 0.14, from: 3 }),
    ...kerb('ttq', -0.7, 0.66, 0.75, [[-0.02, `2ⁿ in ${V.POW2.depth}: 2⁵ = ${V.POW2.out}`, 'gold']], { h: 0.14, from: 4 }),
    ...proof('tt-pf', SLATE, TOL, { h: 0.15, froms: [0, 1, 1, 1, 2, 2, 3, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 1, 1, 1, 2, 2, 3, 3, 4]) }),
  ];
}, (l) => [
  lab('leaves', 'leaves first, then each node above them', [-2.75, GROUND + 3.15, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 12.0, 12.4) }),
]);

// ================================================ hold ===================================================================
const holdSet = set('ho', () => holdLayout(V.HOLD_START));

// ================================================ fork ===================================================================
const LF = ledgerFrame([-1.45, -0.6, -0.2], 4, 3);
const fork = set('fk', (l) => [
  floor('fk-floor'),
  ...cordFrame('fkc', -4.75, -3.15, -0.2),
  ...[[-4.4, 0], [-3.95, 1], [-3.5, 2]].flatMap(([x, i]) => pendant(`fkp${i}`, x, -0.2, 1.25, V.EXPS[i])),
  ...kerb('fkk', -4.75, -3.15, 0.55, [[-4.4, '2'], [-3.95, '3'], [-3.5, '5']], { h: 0.14 }),
  ...ledger('fkl', LF),
  ...[0, 1, 2].flatMap((r) => row(`fkr${r}`, LF, r, V.ROW_NAMES[r], V.LEDGER.cells[r].slice(0, 3), { h: 0.22, inks: [0, 1, 2].map((c) => (c === r ? 'gold' : 'chalk')) })),
  inkRings('fks', [0, 1, 2].map((k) => LF.cellAt(k, k)), LF.z + 0.04, { from: 2, rx: 0.17, below: 0.19 }),
  ...row('fkd', LF, 3, 'd', V.LEDGER.d.slice(0, 3), { h: 0.22, ink: 'gold', labelInk: 'gold', from: 3 }),
  ...proof('fk-pf', SLATE, [`π(x, y) = (x+y)(x+y+1)/2 + y`, `π(2, 1) = ${V.PI21},  π(3, 4) = ${V.PI34}`, `⟨3, 1, 2⟩ = 2⁴·3²·5³ = ${V.CODE}`, 'gₖ: the k-th listed function', 'd(k) = gₖ(k) + 1', 'd differs from every row', '  yet is computable, total'], { h: 0.15, froms: [0, 0, 1, 2, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 1, 2, 2, 3, 3]) }),
]);

// ================================================ coda ===================================================================
const NEXT = ['next: station fourteen,', '  unbounded search', 'GEB episodes 11 and 12:', '  BlooP, Gödel numbering'];
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...hourglass('cdh', -3.8, 0, 0, 0.6, { s: 1.2, grains: 160 }).pieces,
  ...wheel('cdw', -1.9, -0.3, 0.55, -0.4 * l),
  race('cd-race', -1.9, -0.3, 0.55, l, { g: 200 }),
  ...proof('cd-pf', [2.8, -0.3, -0.2], NEXT, { h: 0.17, from: 1, inks: NEXT.map(() => 'gold') }),
], (l) => [
  lab('fg', 'Figure and Ground', [-2.8, GROUND + 3.0, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2, 5.2, 5.6) }),
]);

const forkLabels = (l) => [
  lab('cord', 'to the cord: codes', [-3.95, GROUND + 2.45, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 4.6, 5.2) }),
  lab('ledger', 'to the ledger: the diagonal', [-1.45, GROUND + 3.2, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 8.6, 9.2) }),
];
const forkSet = { ...fork, labels: forkLabels };

export const SETS2 = { primes, hourglass: hourglassSet, total, hold: holdSet, fork: forkSet, coda };
