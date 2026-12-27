/**
 * Film gf11 (book gebf): the last six scenes as sets for the shared dive kit (derive-3, comb, omega, hold, fork, coda). The
 * cascade is tnt-derive cascade(3), checked; the comb's teeth are the instances 0 + n = n; the hold is gf11-cinema.holdVerdict.
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, clamp01, ease, lerp, SLATE, plaque, bench, BENCH_Y, domino, numeral, kerb, floorRope, tablet, smallTablet, comb, toothAt, track, turntable, sack } from './gf11-kit.js';
import { millPieces, tabAt } from './gf11-sets.js';
import { layout as holdLayout } from './gf11-hold.js';
import * as V from './gf11-values.js';

const range = (n) => Array.from({ length: n }, (_, k) => k);

// ================================================ derive-3 ===============================================================
const CAL = V.CASCADE.map((x, k) => `${String(k + 1).padStart(2)} ${x.f}`);
const CA_LIGHT = V.CASCADE.map((x, k) => (k < 4 ? 0 : k < 7 ? 1 : 2));
const IX = (n) => -0.95 + 0.6 * n;
const derive3 = set('d3', (l) => [
  floor('d3-floor'),
  ...millPieces('d3', l, [0.4, 4.4, 8.4, 12.4]),
  ...bench('d3bench', -1.3, 1.1, BENCH_Y, { z: 0.1, d: 0.7 }),
  ...range(4).flatMap((n) => [
    ...smallTablet(`d3s${n}`, IX(n), BENCH_Y, 0.1, false, { from: n, s: 0.72 }),
    ...plaque(`d3-p${n}`, IX(n), [`n=${n}`], { z: 0.8, h: 0.13, from: n, ink: n === 3 ? 'gold' : 'chalk' }),
  ]),
  ...tablet('d3t', tabAt(CAL, 0.13), CAL, { h: 0.13, inks: inksFor(l, [0.4, 4.4, 8.4], CA_LIGHT) }),
], (l) => [
  lab('none', 'no tablet here says ∀a', [-0.9, GROUND + 1.55, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 13.0, 13.6) }),
]);

// ================================================ comb ===================================================================
const C0 = -4.35; const C1 = -0.4; const NT = 24;
const COMBL = ['ω-incomplete: for some φ,', '  T ⊢ φ(n) for every n,', '  T ⊬ ∀x φ(x)', 'no induction: each', '  0 + n = n, no ∀a', 'induction forges the spine', 'full PA, if consistent:', '  each instance of G,', '  not G itself (episode twenty)'];
const combSet = set('cb', (l) => {
  const shown = Math.max(1, Math.min(NT, Math.floor((l - 0.4) * 3) + 1));
  const forge = l >= 8.4 && l < 12.4 ? ease((l - 8.8) / 1.4) : 0; const gold = l >= 12.4;
  const C = comb('cbc', C0, C1, NT, shown, forge, { tint: gold ? '#b08a3a' : undefined });
  const t0 = toothAt(C0, C1, 0, NT).x; const t1 = toothAt(C0, C1, 1, NT).x;
  return [
    floor('cb-floor'),
    ...C.pieces.map((p) => (gold && p.id === 'cbc-teeth' ? { ...p, material: 'brass', tint: undefined } : p)),
    ...kerb('cbk', C0 - 0.35, C0 + 1.7, 0.6, [[t0, gold ? 'G at 0' : '0+0=0'], [t1 + 0.32, gold ? 'G at 1, …' : '0+S0=S0, …']], { h: 0.11 }),
    ...plaque('cb-pg', 0.35, ['G: each case,', 'no law'], { z: 0.4, h: 0.13, ink: 'rust', from: 3 }),
    ...proof('cb-pf', SLATE, COMBL, { h: 0.15, froms: [0, 0, 0, 1, 1, 2, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 0, 1, 1, 2, 3, 3, 3]) }),
  ];
}, (l) => [
  lab('teeth', 'each tooth: a finished proof of one case', [-2.7, GROUND + 1.55, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
  lab('spine', 'induction forges the spine', [-2.7, GROUND + 1.55, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.4, 10.0, 12.0, 12.4) }),
]);

// ================================================ omega ==================================================================
const BEAD = [-1.5, GROUND + 2.55, 0];
const OMEGAL = ['ω-inconsistent: T ⊢ φ(n)', '  for every n, and', '  T ⊢ ∃x ¬φ(x)', 'consistent, still:', '  no single clash', 'PA + ¬G (if PA consistent)', 'ω-rule: φ(0), φ(1), …', '  ⊢ ∀x φ(x)', 'proofs: infinite trees', 'no machine checks them'];
const omega = set('om', (l) => {
  const C = comb('omc', C0, C1, NT, NT, 0, {});
  const fan = l >= 12.4 ? ease((l - 12.8) / 1.6) : 0;
  const tips = C.teeth.slice(0, 18).map((t) => [t.x, C.y + t.h, 0]);
  return [
    floor('om-floor'),
    ...C.pieces,
    ...plaque('om-pl', 0.35, ['T also says:', '∃x ¬φ(x)'], { z: 0.4, h: 0.13, ink: 'rust', from: 0, to: 3 }),
    ...(fan > 0 ? [
      { id: 'om-fan', kind: 'tubes', material: 'thread', channel: 2, tint: '#e0c07a', paths: tips.map((p) => { const mid = [lerp(p[0], BEAD[0], 0.5), lerp(p[1], BEAD[1], 0.6) + 0.15]; return range(9).map((j) => { const u = (j / 8) * fan; const a = (1 - u) * (1 - u); const b = 2 * u * (1 - u); const c = u * u; return [a * p[0] + b * mid[0] + c * BEAD[0], a * p[1] + b * mid[1] + c * BEAD[1], 0]; }); }), thick: 0.01, g: 200, from: 3, float: 'the threads of one infinite proof' },
      { id: 'om-bead', kind: 'spheres', material: 'gold', channel: 2, points: [BEAD], radius: 0.1, g: 50, from: 3, alpha: fan, float: 'the conclusion ∀x φ(x), held by all its threads' },
    ] : []),
    ...plaque('om-pw', 0.35, ['∀x φ(x),', 'from all teeth'], { z: 0.4, h: 0.13, ink: 'gold', from: 3 }),
    ...proof('om-pf', SLATE, OMEGAL, { h: 0.15, froms: [0, 0, 0, 1, 1, 2, 3, 3, 4, 5], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4, 20.4], [0, 0, 0, 1, 1, 2, 3, 3, 4, 5]) }),
  ];
}, (l) => [
  lab('finite', 'no finite proof holds every tooth', [-1.3, GROUND + 3.1, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 20.8, 21.4) }),
]);

// ================================================ hold ===================================================================
const holdSet = set('ho', () => holdLayout(V.HOLD_START));

// ================================================ fork ===================================================================
const FORKL = ['the yard (dive):', '  numbers past every numeral', 'Robinson\'s Q: 7 axioms,', '  no induction', 'Goodstein: true in ℕ,', '  unprovable in PA', 'its proof: ordinals', '  below ε0, all of them'];
const fork = set('fk', (l) => {
  const T = turntable('fkt', -1.55, -1.2, 0.45, 0.6 + 0.25 * Math.sin(l * 0.5));
  return [
    floor('fk-floor'),
    ...track('fkm', [-4.9, 0.0], [-3.3, 0.0]),
    ...track('fka', [-3.3, 0.0], [-2.05, -1.05]),
    ...track('fkb', [-3.3, 0.0], [-1.05, 0.65]),
    ...T.pieces,
    ...sack('fks0', -0.6, 0.75, 0.26, 0.58),
    ...sack('fks1', -0.1, 0.8, 0.19, 0.44),
    ...plaque('fk-pm', -4.3, ['ℕ: main line'], { z: -0.6, h: 0.14 }),
    ...plaque('fk-py', -1.55, ['to the yard:', 'past ℕ'], { z: -1.9, h: 0.16, ink: 'gold', from: 1 }),
    ...plaque('fk-pb', 0.95, ['to the sacks:', 'beyond PA'], { z: 0.75, h: 0.14, ink: 'gold', from: 3 }),
    ...proof('fk-pf', SLATE, FORKL, { h: 0.15, froms: [1, 1, 2, 2, 3, 3, 4, 4], inks: inksFor(l, [4.4, 8.4, 12.4, 16.4], [0, 0, 1, 1, 2, 2, 3, 3]) }),
  ];
});

// ================================================ coda ===================================================================
const NEXT = ['next: station twelve,', '  automata and grammars', 'GEB episodes 8, 12, 13:', '  TNT, Gödel numbering,', '  incompleteness'];
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...range(5).map((k) => domino(`cdd${k}`, -4.6 + 0.55 * k, 0)),
  floorRope('cd', -4.9, -2.05, -0.42, 0.4),
  ...comb('cdc', -1.7, -0.3, 10, 10, 0, {}).pieces,
  ...proof('cd-pf', [2.8, -0.3, -0.2], NEXT, { h: 0.17, from: 1, inks: NEXT.map(() => 'gold') }),
], (l) => [
  lab('fg', 'Figure and Ground', [-2.6, GROUND + 2.0, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2, 5.2, 5.6) }),
]);

export const SETS2 = { 'derive-3': derive3, comb: combSet, omega, hold: holdSet, fork, coda };
