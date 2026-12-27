/**
 * Film gf10 (book gebf): the first six scenes as sets for the shared dive kit (mould, derive, crack, soundness, completeness,
 * paper-house). Every verdict is gf10-cinema.checkFO or geb/tnt-derive checkDerivation, every model henkin.termModel, every
 * count fol.evaluate on the structures it lists (./gf10-values.js).
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, clamp01, ease, SLATE, plaque, boardFrame, board, path, lamp, bench, BENCH_Y, mould, pawn, crack, markRing, brick, RED_WAX } from './gf10-kit.js';
import * as V from './gf10-values.js';

const B0 = -4.7; const B1 = -0.5; const MX = -3.8; const CASTS = [-2.9, -2.35, -1.8];
const benchSet = (id) => bench(`${id}bench`, B0, B1, BENCH_Y, { d: 0.8 });

// ================================================ mould ==================================================================
const MOULDL = ['∀-out: ∀x φ ⊢ φ[t/x]', '  t free for x', '∀-in: φ ⊢ ∀x φ', '  x free in no open', '  assumption', '∃-in: φ[t/x] ⊢ ∃x φ', '∃-out: from φ[y/x] to ψ,', '  y fresh, not free in ψ', 'equality: x = x;', '  x = y → (φ(x) → φ(y))'];
const mouldSet = set('md', (l) => [
  floor('md-floor'),
  ...benchSet('md'),
  ...mould('mdm', MX, BENCH_Y, 0, l >= 4.4 && l < 8.4 ? ease((l - 4.6) / 1.2) : 0),
  ...CASTS.map((x, k) => pawn(`mdc${k}`, [x, BENCH_Y, 0], { s: 1.3, from: 1 })),
  ...mould('mdn', -1.1, BENCH_Y, 0, 0, { from: 2, tint: '#e0bb7c' }),
  ...plaque('md-pm', MX, ['mould: ∀x φ'], { z: 0.75, h: 0.14, ink: 'gold' }),
  ...plaque('md-pc', CASTS[1], ['casts: φ[t/x]'], { z: 0.75, h: 0.14, from: 1 }),
  ...plaque('md-pn', -0.95, ['new mould'], { z: 1.05, h: 0.14, from: 2 }),
  ...proof('md-pf', SLATE, MOULDL, { h: 0.15, froms: [0, 0, 1, 1, 1, 2, 2, 2, 3, 3], inks: inksFor(l, [4.4, 8.4, 12.4, 16.4], [0, 0, 1, 1, 1, 2, 2, 2, 3, 3]) }),
], (l, end) => [
  lab('any', 'any number of casts from one mould', [-2.6, BENCH_Y + 1.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ derive =================================================================
const DRV = V.DERIVE;
const WHY = ['premise', `specification, t = ${DRV[1].term}`, 'separation: first half', 'generalization: x is', '  free in no premise'];
const DERIVEL = [`1 ${DRV[0].f}`, `    ${WHY[0]}`, `2 ${DRV[1].f}`, `    ${WHY[1]}`, `3 ${DRV[2].f}`, `    ${WHY[2]}`, `4 ${DRV[3].f}`, `    ${WHY[3]}`, `    ${WHY[4]}`, `checker: ${V.DERIVE_FAULTS.length ? `${V.DERIVE_FAULTS.length} faults` : 'no fault'}`];
const derive = set('dv', (l) => [
  floor('dv-floor'),
  ...benchSet('dv'),
  ...mould('dvm', MX, BENCH_Y, 0, 0),
  pawn('dvc0', [-2.7, BENCH_Y, 0], { s: 1.5, to: 2 }),
  pawn('dvc1', [-2.7, BENCH_Y, 0], { s: 1.5, from: 2, tint: '#e0bb7c' }),
  ...mould('dvn', -1.3, BENCH_Y, 0, 0, { from: 2, tint: '#e0bb7c' }),
  ...lamp('dvl', [-0.75, 0, 0.75], l >= 12.4, { height: 0.6, fire: 160 }).pieces,
  ...plaque('dv-pc', -2.7, [`cast: ${DRV[1].f}`], { z: 0.75, h: 0.13, to: 2 }),
  ...plaque('dv-ph', -2.7, [`kept: ${DRV[2].f}`], { z: 0.75, h: 0.13, from: 2 }),
  ...plaque('dv-pn', -1.3, [DRV[3].f], { z: 0.75, h: 0.13, ink: 'gold', from: 2 }),
  ...proof('dv-pf', SLATE, DERIVEL, { h: 0.15, froms: [0, 0, 1, 1, 1, 1, 2, 2, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 1, 1, 1, 1, 2, 2, 2, 3]) }),
]);

// ================================================ crack ==================================================================
const FS = V.FAULTY_SHOWN;
const CRACKL = ['inside a fantasy:', ...FS.map((x) => `${String(x.n).padStart(2)} ${x.f}${x.n === V.FAULTY.line ? '  ✗' : ''}`), `checker: line ${V.FAULTY.line} only`, 'deduction theorem: no ∀', '  on a variable free in A'];
const CI = { start: 0, flag: 2, rest: FS.length + 1 };
const crackSet = set('ck', (l) => {
  const fall = clamp01((l - 9.0) / 1.2);
  return [
    floor('ck-floor'),
    ...benchSet('ck'),
    ...mould('ckm', MX, BENCH_Y, 0, 0),
    pawn('ckc', [-2.6, BENCH_Y, 0], { s: 1.5, tint: RED_WAX }),
    markRing('ck-ring', [-2.6, BENCH_Y, 0]),
    ...mould('ckn', -1.4, BENCH_Y, 0, 0, { from: 1, tint: '#d08a6a' }),
    crack('ck-crack', -1.4, BENCH_Y, 0, { from: 2 }),
    pawn('ckf', [-0.2, l < 9.0 ? BENCH_Y : BENCH_Y - (BENCH_Y - GROUND) * ease(fall), 0.75], { s: 1.2, material: 'iron', tint: '#7a6a5a', channel: 2, from: 2 }),
    ...lamp('ckl', [-4.4, 0, 0.75], l >= 12.6, { height: 0.6, fire: 160 }).pieces,
    ...plaque('ck-pa', -2.3, ['marked: a = 0'], { z: 0.75, h: 0.13, ink: 'rust' }),
    ...plaque('ck-pf', -1.3, [V.FAULTY.last], { z: 0.95, h: 0.14, ink: 'rust', from: 2 }),
    ...plaque('ck-pl', -3.85, [`flagged: line ${V.FAULTY.line}`], { z: 1.15, h: 0.13, ink: 'gold', from: 3 }),
    ...proof('ck-pf', SLATE, CRACKL, { h: 0.14, froms: [0, 0, 1, 2, 2, 2, 2, 2, 2, 3, 4, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6, 17.0], [0, 0, 1, 2, 2, 2, 2, 2, 2, 3, 4, 4]) }),
  ];
}, (l, end) => [
  lab('mark', 'the mark lives in the proof, not in the wax', [-2.6, BENCH_Y + 1.35, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 13.2, 13.8, 16.6, 17.0) }),
]);

// ================================================ soundness ==============================================================
const RULES = ['axioms', 'premises', 'MP', '∀-out', '∀-in'];
const LX = (k) => -4.6 + 0.92 * k;
const SOUNDL = ['claim for each line: true in', '  every model of the open', '  assumptions, every value', 'axioms, premises, MP: direct', '∀-out: t free for x', '∀-in: x in no assumption,', '  so any value of x works', `our check, sizes 1 to ${V.SOUND_N}:`, `  ${V.SOUND.structures} models, ${V.SOUND.checks} line checks`, `  all true: ${V.SOUND.ok ? 'yes' : 'no'}`, 'a model: consistency;', '  never provability'];
const soundness = set('sd', (l) => [
  floor('sd-floor'),
  ...RULES.flatMap((r, k) => lamp(`sdl${k}`, [LX(k), 0, 0.2], l >= 4.6 + 0.9 * k, { height: 0.7, fire: 140 }).pieces),
  ...RULES.flatMap((r, k) => plaque(`sd-p${k}`, LX(k), [r], { z: 0.8, h: 0.14, ink: l >= 4.6 + 0.9 * k ? 'gold' : 'chalk' })),
  ...proof('sd-pf', SLATE, SOUNDL, { h: 0.14, froms: [0, 0, 0, 1, 1, 2, 2, 3, 3, 3, 4, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 0, 0, 1, 1, 2, 2, 3, 3, 3, 4, 4]) }),
], (l, end) => [
  lab('each', 'one lamp per rule: each keeps truth', [-2.75, GROUND + 1.75, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ completeness ===========================================================
const BP = boardFrame([-2.7, -0.35, 0], 3.6, 2.2);
const PLAN = [[-1.2, -0.7], [1.2, -0.7], [1.2, 0.3], [0, 0.9], [-1.2, 0.3], [-1.2, -0.7]];
const DOOR = [[-0.25, -0.7], [-0.25, -0.1], [0.25, -0.1], [0.25, -0.7]];
const COMPL = ['soundness:    Γ ⊢ φ ⇒ Γ ⊨ φ', 'completeness: Γ ⊨ φ ⇒ Γ ⊢ φ', '  (Gödel 1929)', 'same as: consistent ⇒', '  has a model', 'Γ ⊬ φ ⇒ Γ, ¬φ consistent', '  ⇒ a model: Γ true, φ false', '  ⇒ Γ ⊭ φ', 'Henkin 1949: the model', '  from the words themselves'];
const completeness = set('cp', (l) => [
  floor('cp-floor'),
  ...board('cpb', BP),
  path('cp-plan', BP, PLAN, { straight: true, thick: 0.03 }),
  path('cp-door', BP, DOOR, { straight: true, thick: 0.025, from: 1 }),
  ...plaque('cp-pb', BP.x, ['blueprint: a consistent set'], { z: 0.75, h: 0.14, ink: 'gold', from: 1 }),
  ...proof('cp-pf', SLATE, COMPL, { h: 0.14, froms: [0, 0, 0, 1, 1, 2, 2, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 0, 1, 1, 2, 2, 2, 3, 3]) }),
], (l, end) => [
  lab('plan', 'a plan of a house that is not built yet', [BP.x, BP.y + BP.H / 2 + 0.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 12.8, 13.4, 16.0, 16.4) }),
]);

// ================================================ paper-house ============================================================
const HB = boardFrame([-3.85, -0.2, 0], 1.6, 1.5);
const SMALL_PLAN = PLAN.map(([u, v]) => [u * 0.55, v * 0.75]);
const AX = -2.2; const CXB = -1.15;
const HOUSEL = [`Γ: ${V.GAMMA.join(', ')}`, `bricks {${V.NAIVE.domain.join(', ')}}: ∃x P(x) ${V.NAIVE_EXISTS ? 'true' : 'false'}`, `witness ${V.WITNESS.constant}: ${V.HENKIN_AXIOM}`, 'decide each atom:', `  ${V.DECIDED.join(', ')}`, `term model: {${V.TM.domain.join(', ')}}`, `  P = {${V.LIT.join(', ')}}`, `truth lemma: ${V.DELTA_SIZE} of ${V.DELTA_SIZE} hold`];
const paperHouse = set('ph', (l) => [
  floor('ph-floor'),
  ...board('phb', HB),
  path('ph-plan', HB, SMALL_PLAN, { straight: true, thick: 0.025 }),
  ...brick('phba', AX, 0.1, V.TM.domain[0], false),
  ...brick('phbc', CXB, 0.1, V.WITNESS.constant, l >= 16.4, { from: 2 }),
  ...plaque('ph-pn', -0.25, [`∃x P(x): ${V.NAIVE_EXISTS ? 'true' : 'false'}`], { z: 0.5, h: 0.13, ink: 'rust', from: 1, to: 2 }),
  ...plaque('ph-pl', -0.25, [`P lit on ${V.LIT.join(', ')}`], { z: 0.5, h: 0.13, ink: 'gold', from: 4 }),
  ...plaque('ph-cnt', -3.85, ['names: a, c, c′, ...', 'countably many;', 'proved equal: one brick'], { z: 0.95, h: 0.12, from: 5 }),
  ...proof('ph-pf', SLATE, HOUSEL, { h: 0.15, froms: [0, 1, 2, 3, 3, 4, 4, 5], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4, 20.4], [0, 1, 2, 3, 3, 4, 4, 5]) }),
], (l, end) => [
  lab('naive', 'names alone: no brick for ∃x P(x)', [-1.7, GROUND + 1.25, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
  lab('wit', 'a new brick, named by the blueprint itself', [-1.7, GROUND + 1.25, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

export const SETS1 = { mould: mouldSet, derive, crack: crackSet, soundness, completeness, 'paper-house': paperHouse };
export { CI };
