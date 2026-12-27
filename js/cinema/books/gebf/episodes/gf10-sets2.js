/**
 * Film gf10 (book gebf): the last seven scenes as sets for the shared dive kit (true-where, compact, finite, ruler, hold, doors,
 * coda). The rope's nails are the smallest inconsistent part of our wall (henkin.consistent), the λₙ counts
 * henkin.disequalities, the bead henkin.compactWitness (./gf10-values.js).
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, clamp01, ease, SLATE, plaque, house, housePlate, net, fish, nailWall, rope, ropeAround, rulerFrame, ruler, bead, sign, stamp, COAST, mill, race, brick, boardFrame, board, path, textWidth } from './gf10-kit.js';
import { layout as holdLayout, START as HOLD_START } from './gf10-hold.js';
import * as V from './gf10-values.js';

const range = (n) => Array.from({ length: n }, (_, k) => k);

// ================================================ true-where =============================================================
const HX = [-4.3, -2.75, -1.2];
const NAMES = ['ℕ', 'model 2', 'model 3'];
const TRUEL = ['Γ ⊢ σ  ⇔  σ true in', '  every model of Γ', 'true in ℕ: one model only', 'complete logic,', '  incomplete theory (PA)', 'G: true in ℕ, false in', '  a strange model (later)'];
const trueWhere = set('tw', (l) => {
  const lit = l < 4.4 ? [true, true, true] : l < 12.0 ? [true, true, false] : [true, true, false];
  const Hs = HX.map((x, k) => house(`twh${k}`, x, 0, 1.25, lit[k]));
  return [
    floor('tw-floor'),
    ...Hs.flatMap((h) => h.pieces),
    ...HX.flatMap((x, k) => housePlate(`tw-n${k}`, x, 0.75, NAMES[k], { h: 0.16, ink: k === 0 ? 'gold' : 'chalk' })),
    ...proof('tw-pf', SLATE, TRUEL, { h: 0.15, froms: [0, 0, 1, 1, 1, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.4, 12.0], [0, 0, 1, 2, 2, 3, 3]) }),
  ];
}, (l, end) => [
  lab('lit', 'provable σ: lit in every model', [-2.75, GROUND + 1.85, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
  lab('n', 'true in ℕ only: dark in one', [-2.75, GROUND + 1.85, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 5.0, 5.6, 11.6, 12.0) }),
  lab('g', 'G: lit in ℕ, dark in model 3', [-2.75, GROUND + 1.85, 0.3], { tone: 'ember', size: 'xs', alpha: end(12.4) }),
]);

// ================================================ compact ================================================================
const WX = -2.7;
const COMPL = ['1 suppose Γ has no model', '2 completeness: Γ ⊢ ⊥', '3 a derivation is finite:', '  it uses some Γ₀ ⊆ Γ, finite', '4 Γ₀ ⊢ ⊥; soundness:', '  Γ₀ has no model   ∎', `our wall: ${V.WALL.length} sentences`, `rope: ${V.ROPE.join(', ')}`.slice(0, 40), `  ${V.ROPE.length} nails clash; no fewer`];
const ROPE_LINE = `rope: ${V.ROPE.slice(0, 2).join(', ')},`;
const COMPL2 = [...COMPL.slice(0, 7), ROPE_LINE, `  ${V.ROPE[2]}: ${V.ROPE.length} clash`];
const compact = set('cm', (l) => {
  const Wl = nailWall('cmw', WX, 3, 3, { dx: 1.22, dy: 0.62 });
  return [
    floor('cm-floor'),
    ...Wl.pieces,
    ...V.WALL.flatMap((s, k) => { const p = Wl.at(k); const h = 0.125; const w = textWidth(s, h) + 0.12; return [
      { id: `cm-tag${k}-board`, kind: 'slab', material: 'wood', channel: 1, tint: '#3a2a1c', pos: [p[0], p[1] - 0.2, p[2] - 0.1], size: [w, 0.19, 0.02], g: 10, float: 'a name tag pinned under a nail' },
      txt(`cm-tag${k}-w`, s, [p[0], p[1] - 0.2, p[2] - 0.09 + 0.01 + 0.05 + 0.02], { h, ink: V.ROPE_IDX.includes(k) && l >= 16.6 ? 'gold' : 'chalk' }),
    ]; }),
    ...ropeAround('cmr', V.ROPE_IDX.map((k) => Wl.at(k)), 0.62, { from: 4 }),
    ...proof('cm-pf', SLATE, COMPL2, { h: 0.15, froms: [1, 1, 2, 2, 3, 3, 4, 4, 4], inks: inksFor(l, [4.4, 8.4, 12.4, 16.6], [0, 0, 1, 1, 2, 2, 3, 3, 3]) }),
  ];
}, (l, end) => [
  lab('ultra', 'ultraproducts: a route with no proofs', [WX, GROUND + 3.05, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 12.8, 13.4, 16.2, 16.6) }),
  lab('few', 'three nails hold the rope', [WX, GROUND + 3.05, 0.3], { tone: 'gold', size: 'xs', alpha: end(17.4) }),
]);

// ================================================ finite =================================================================
const NX0 = -4.6; const NX1 = -0.8; const NTOP = GROUND + 2.05; const NBOT = GROUND + 0.45;
const FINL = ['λₙ: at least n things,', '  n(n−1)/2 inequalities', `λ₃: ${V.LAMBDA3}    λ₁₀: ${V.LAMBDA10}`, 'suppose Γ: true exactly in', '  the finite structures', 'finite part of Γ + all λₙ:', '  a big finite model', 'compactness: a model of all,', '  infinite, Γ true: clash ∎', 'uses (stated): infinite maps', '  coloured; infinitesimals'];
const SHOAL = (j) => { const h = (s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); }; return [NX0 + h(1) * (NX1 - NX0), NBOT + 0.15 + h(2) * (NTOP - NBOT - 0.3), 0.3 + h(3) * 0.4]; };
const school = (id, x, m, l, o = {}) => range(m).map((k) => fish(`${id}${k}`, [x + 0.62 * k + 0.05 * Math.sin(l * 1.4 + k), NBOT + 0.55 + 0.12 * (k % 2), 0.35], 1.7, { right: true, ...o }));
const finite = set('fn', (l) => {
  const N = net('fnn', NX0, NX1, NTOP, NBOT, 0, { cols: 10, rows: 5 });
  const m = l < 4.4 ? 1 : l < 8.4 ? 2 : 3;
  return [
    floor('fn-floor'),
    ...N.pieces,
    ...(l < 16.4 ? school(`fns${m}`, -3.6, m, l, { to: 4 }) : []),
    ...(l < 16.4 ? [txt('fn-m', `${m} fish`, [-2.9, NBOT + 0.05, 0.42], { h: 0.16, ink: 'gold', to: 4 })] : []),
    l >= 16.4 ? { id: 'fn-shoal', kind: 'cloud', material: 'mercury', body: false, g: 900, from: 4, points: (j) => { const p = SHOAL(j); return [p[0] + 0.25 * Math.sin(l * 0.7 + j), p[1], p[2]]; } } : null,
    ...proof('fn-pf', SLATE, FINL, { h: 0.14, froms: [0, 0, 1, 2, 2, 3, 3, 4, 4, 5, 5], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4, 20.4], [0, 0, 1, 2, 2, 3, 3, 4, 4, 5, 5]) }),
  ];
}, (l, end) => [
  lab('knot', 'each knot: one λₙ', [(NX0 + NX1) / 2, NTOP + 0.45, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 7.8, 8.4) }),
  lab('shoal', 'an endless shoal: every knot holds it', [(NX0 + NX1) / 2, NTOP + 0.45, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 17.0, 17.6, 20.0, 20.4) }),
]);

// ================================================ ruler ==================================================================
const RR = rulerFrame(-4.8, 3.9, 100, { step: 5, every: 2, far: 1.5 });
const RULERL = ['signs: c > 0, c > 1, c > 2, ...', `our handful: ${V.HANDFUL.map((n) => `c > ${n}`).join(', ')}`, `  c = 1 + ${Math.max(...V.HANDFUL)} = ${V.BEAD}: all hold`, `  c = ${V.BEAD - 1}: ${V.BEAD_SHORT ? 'all hold' : 'one fails'}`, 'every handful met, so by', '  compactness: all at once', 'c: past every numeral'];
const rulerSet = set('ru', (l) => {
  const u = ease((l - 4.8) / 1.6); const far = ease((l - 8.8) / 1.6);
  const x = l < 8.4 ? RR.xOf(50 + (V.BEAD - 50) * u) : RR.xOf(V.BEAD) + (RR.x0 + RR.len + RR.far * 0.75 - RR.xOf(V.BEAD)) * far;
  return [
    floor('ru-floor'),
    ...ruler('rur', RR, [0, 20, 40, 60, 80, 100]),
    ...V.HANDFUL.flatMap((n, k) => sign(`rus${k}`, RR, n, k, { h: 0.15, from: 1, ink: l >= 6.4 ? 'gold' : 'chalk' })),
    bead('rub', RR, 0, { x }),
    ...proof('ru-pf', SLATE, RULERL, { h: 0.15, froms: [0, 1, 1, 1, 2, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.4], [0, 1, 1, 1, 2, 2, 2]) }),
  ];
}, (l, end) => [
  lab('far', 'the rule stops; the numerals do not', [RR.x0 + RR.len / 2 + 0.4, GROUND + 2.2, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 9.4, 10.0, 15.4, 15.8) }),
]);

// ================================================ hold ===================================================================
const holdSet = set('ho', () => holdLayout(HOLD_START));

// ================================================ doors ==================================================================
const DOORL = ['dive: countable models', '  of everything', 'dive: the mill that', '  never says no', 'Skolem: "uncountable"', '  is relative to a model', 'valid: listed, not decided'];
const doors = set('dr', (l) => {
  const M = mill('drm', -2.9, 0.6, l * 0.5, 0.5 + 0.5 * Math.sin(l * 2.2));
  return [
    floor('dr-floor'),
    ...stamp('drst', [-4.6, -0.75, 0.3], 0.9, 0.7, COAST),
    ...M.pieces,
    race('dr-race', -2.9, 0.6, l, { g: 300 }),
    ...proof('dr-pf', [2.6, -0.3, -0.2], DOORL, { h: 0.16, froms: [0, 0, 2, 2, 1, 1, 2], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 2, 2, 1, 1, 2]) }),
  ];
}, (l, end) => [
  lab('stamp', 'a country on a stamp', [-3.6, GROUND + 1.95, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.0, 4.4) }),
]);

// ================================================ coda ===================================================================
const CB = boardFrame([-4.0, -0.35, 0], 1.6, 1.5);
const PLAN = [[-0.66, -0.52], [0.66, -0.52], [0.66, 0.22], [0, 0.68], [-0.66, 0.22], [-0.66, -0.52]];
const NEXT = ['next: station eleven,', '  Peano arithmetic', 'GEB episodes 8 and 4:', '  TNT, geometry'];
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...board('cdb', CB),
  path('cd-plan', CB, PLAN, { straight: true, thick: 0.025 }),
  ...brick('cdba', -2.3, 0.1, V.TM.domain[0], false),
  ...brick('cdbc', -1.3, 0.1, V.WITNESS.constant, true),
  ...proof('cd-pf', [2.7, -0.3, -0.2], NEXT, { h: 0.17, from: 1, inks: NEXT.map(() => 'gold') }),
], (l, end) => [
  lab('fg', 'Figure and Ground', [-2.7, GROUND + 2.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2, 5.2, 5.6) }),
]);

export const SETS2 = { 'true-where': trueWhere, compact, finite, ruler: rulerSet, hold: holdSet, doors, coda };
export { RR };
