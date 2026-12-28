/**
 * Film gf04 (book gebf): the last seven scenes as sets for the shared dive kit (funnel, unprovable, muddy, fold, jar, beyond,
 * coda). The bowls stay clear because trueUnder finds every line true; the lamps are truth tables computed by geb/logic.js;
 * the boards fold by Kalmár's construction as hilbert.js counts it; the jar fills by Lindenbaum's construction.
 */
import { set, lab, win, ease, txt, words, standingMill, floor, strike, strip, funnel, bowl, standingBoard, jar, chainLinks, key, door, tablet, litAt, afloat, post, plinth, CLEAR, MUD, FLOOR_Y } from './gf04-kit.js';
import { trail } from '../../../episodes/ep01-parts.js';
import * as V from './gf04-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_PIPE = 'a bent pipe curves round';

const mix = (a, b, u) => { const h = (s, i) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16); const c = [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * Math.min(1, Math.max(0, u)))); return `#${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`; };
const quantize = (u) => Math.round(Math.min(1, Math.max(0, u)) * 8) / 8; // tints change in eight steps (a tint is a material state)

/** The funnel rig: funnel mouth at [cx, 1.9], pipes to three bowls; water tint per bowl. */
function rig(id, cx, tints, o = {}) {
  const neck = [cx, 0.45, 0]; const bx = [cx - 2.0, cx, cx + 2.0]; const by = FLOOR_Y + 0.03 + 0.32; // each bowl's foot on the floor (rim at its depth above it)
  const pipes = bx.map((x) => [neck, [neck[0], 0.1, 0], [x, -0.3, 0], [x, by + 0.15, 0]]);
  return [
    ...funnel(`${id}-f`, [cx, 1.9, 0], 0.8),
    { id: `${id}-p`, kind: 'tubes', smooth: SMOOTH_PIPE, material: 'brass', channel: 1, paths: pipes, thick: 0.05, g: 160 },
    ...bx.flatMap((x, i) => bowl(`${id}-b${i}`, [x, by, 0], { tint: tints[i] })),
    ...pipes.map((p, i) => ({ ...trail('water', p, { g: 120, k: 1.0 }), id: `${id}-w${i}`, ...(o.mudFrom !== undefined ? { to: o.mudFrom } : {}) })),
    ...(o.mudFrom !== undefined ? pipes.map((p, i) => ({ ...trail('earth', p, { g: 120, k: 0.8 }), id: `${id}-m${i}`, from: o.mudFrom })) : []),
  ];
}

// ================================================ funnel =================================================================
const funnelScene = set('fu', (l) => [
  floor('fu-floor'),
  ...rig('fu', 0, [CLEAR, CLEAR, CLEAR]),
  ...afloat(strip('fu-in', [0, 2.55, 0.3], 'K · S · N · Γ', { h: 0.2 })),
], (l, end) => [
  lab('b0', 'axiom: a tautology', [-2.4, -2.05, 0.6], { tone: 'gold', size: 'xs', alpha: end(8.8) }),
  lab('b1', 'hypothesis: true by choice of v', [0, -2.35, 0.6], { tone: 'gold', size: 'xs', alpha: end(9.6) }),
  lab('b2', 'pressed: B true when C, C → B are', [2.6, -1.65, 0.6], { tone: 'gold', size: 'xs', alpha: end(13.0) }),
  lab('inv', 'the invariant method of gf01: "true under v"', [3.4, 1.6, 0.3], { tone: 'dim', size: 'xs', alpha: end(4.8) }),
  lab('brk', 'one glass of water cannot show every valuation at once', [0, 3.1, 0.3], { tone: 'ember', size: 'xs', alpha: end(16.8) }),
]);

// ================================================ unprovable =============================================================
const BX = [-3.45, -1.15, 1.15, 3.45];
const unprovable = set('un', (l) => [
  floor('un-floor'),
  ...words([0, 1.9, -0.4], [V.UNPROV], { h: 0.32, ink: 'gold' }),
  ...V.UNPROV_ROWS.flatMap((r, i) => standingBoard(`un-b${i}`, [BX[i], 0.2, 0], [['p', r.p], ['q', r.q]], r.v, { w: 1.9 })),
  ...afloat([strike('un-x', [BX[3], -0.6, 0.25], 'no derivation', 0.22, { alpha: win(l, 4.6, 5.2) }), { ...txt('no derivation', [BX[3], -0.6, 0.2], { h: 0.22, ink: 'rust', alpha: win(l, 4.4, 5.0) }), grains: false }]),
  ...words([0, -1.5, 0.3], ['A and ¬A: on every row one lamp is dark'], { h: 0.2, ink: 'chalk', from: 0, alphas: [win(l, 8.6, 9.4)] }),
], (l, end) => [
  lab('ff', 'the false row', [BX[3], 1.05, 0.4], { tone: 'ember', size: 'sm', alpha: end(1.2) }),
]);

// ================================================ muddy ==================================================================
const muddy = set('mu', (l) => {
  const u = quantize((l - 8.6) / 3.2); const tints = [0, 1, 2].map((i) => mix(CLEAR, MUD, quantize(u * 1.4 - i * 0.2)));
  const pipe = [[-0.3, 3.0, 0], [-1.4, 2.6, 0], [-2.6, 2.5, 0], [-2.6, 2.0, 0]];
  return [
    floor('mu-floor'),
    ...rig('mu', -2.6, tints, { mudFrom: 1 }),
    post('mu-mpp', [-0.3, 3.0, -0.1], { material: 'iron', thick: 0.06 }),
    { id: 'mu-mp', kind: 'tubes', smooth: SMOOTH_PIPE, material: 'iron', channel: 1, paths: [pipe], thick: 0.06, g: 80, tint: '#5a4a38' },
    { ...trail('earth', pipe, { g: 140, k: 0.8 }), id: 'mu-mud' },
    ...afloat([
      ...strip('mu-r', [2.1, 2.55, 0.3], 'A → B,  B   ⊢   A', { h: 0.2, ink: 'rust' }),
      ...strip('mu-e', [2.1, 1.85, 0.3], 'q → p,  p   ⊢   q    at p = T, q = F', { h: 0.17, ink: 'chalk', alpha: win(l, 4.4, 5.0), grains: false }),
      ...tablet('mu-t', [2.9, -0.3, 0], V.EXPLODE, { h: 0.2, from: 1, checked: () => V.EXPLODE_CHECK.ok && l > 16.0, lit: (i) => l > 16.4 && l < 20.4 && i === Math.min(6, Math.floor((l - 16.4) / 0.55)) }),
    ]),
  ];
}, (l, end) => [
  lab('mud', 'the unsound rule', [-0.5, 2.4, 0.4], { tone: 'ember', size: 'xs', alpha: end(1.0) }),
  lab('every', 'murk reaches every bowl', [-2.6, -2.05, 0.6], { tone: 'ember', size: 'xs', alpha: end(10.6) }),
  lab('efq', 'ex falso quodlibet', [2.9, 1.25, 0.4], { tone: 'gold', size: 'sm', alpha: end(12.8) }),
]);

// ================================================ fold ===================================================================
const FOLD_X = [[-4.2, -1.4, 1.4, 4.2], [-2.8, 2.8], [0]];
const foldScene = set('fo', (l) => {
  const slide = ease((l - 15.4) / 1.4); const slide2 = ease((l - 19.4) / 1.4);
  const four = V.KAL_BOARDS.map((b, i) => { const pair = i < 2 ? -2.8 : 2.8; return { ...b, x: FOLD_X[0][i] + (pair - FOLD_X[0][i]) * slide * 0.9 }; });
  return [
    floor('fo-floor'),
    ...four.flatMap((b, i) => [
      ...standingBoard(`fo-a${i}`, [b.x, 1.2, 0], [['p', b.p], ['q', b.q]], b.lit, { w: 1.9, to: 1 }),
      ...afloat(strip(`fo-s${i}`, [b.x, -0.05, 0.1], `${b.lits} ⊢ A`, { h: 0.19, to: 1 })),
    ]),
    ...[true, false].flatMap((p, i) => {
      const x = FOLD_X[1][i] * (1 - slide2 * 0.9);
      return [
        ...standingBoard(`fo-b${i}`, [x, 1.2, 0], [['p', p]], true, { w: 1.5, from: 1, to: 2 }),
        ...afloat(strip(`fo-t${i}`, [x, -0.05, 0.1], `${p ? 'p' : '¬p'} ⊢ A`, { h: 0.2, from: 1, to: 2 })),
      ];
    }),
    ...afloat(strip('fo-u', [0, 0.6, 0.1], `⊢ ${V.KAL_F}`, { h: 0.3, from: 2 })),
    ...words([0, -1.0, -0.2], [`${V.KAL.rows} row derivations, ${V.KAL.folds} folds, ${V.KAL.lines} lines, checked`], { h: 0.2, ink: 'gold', from: 2 }),
    ...words([0, 2.55, -0.6], [`A = ${V.KAL_F}`], { h: 0.22, ink: 'chalk', to: 1 }),
  ];
}, (l, end) => [
  lab('lem', 'lemma: (p → A) → ((¬p → A) → A)', [0, 2.4, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2, 20.6, 21.0) }),
  lab('cases', 'atoms, ¬, → (three cases)', [0, -1.0, 0.4], { tone: 'dim', size: 'xs', alpha: end(9.0) * win(l, 9.0, 9.6, 12.6, 13.0) }),
]);

// ================================================ jar ====================================================================
const JAR = [-2.4, FLOOR_Y + 0.05, 0];
const DROP0 = 4.6; const DROP = 0.75;
const jarScene = set('ja', (l) => [
  floor('ja-floor'),
  ...jar('ja-j', JAR, 0.95, 2.1).map((p) => (p.material === 'glass' ? { ...p, behindGlass: 'the formulas the jar holds read through its clear wall' } : p)),
  ...V.LINDEN.set.map((f, i) => {
    const t0 = DROP0 + i * DROP; const u = ease((l - t0) / 0.7); const y = 2.7 + (JAR[1] + 0.3 + i * 0.27 - 2.7) * u;
    return { ...txt(f, [JAR[0], y, 0.1], { h: 0.2, ink: V.LINDEN_TAKEN[i] ? 'gold' : 'rust', alpha: win(l, t0 - 0.3, t0) }), id: `ja-f${i}`, grains: false };
  }),
  ...words([2.4, 1.2, -0.3], [`list: ${V.C.LINDEN_LIST.join(', ')}`, `valuation: ${Object.entries(V.LINDEN.valuation).map(([a, v]) => `${a} ${v ? 'T' : 'F'}`).join(', ')}`], { h: 0.18, ink: 'chalk', align: 'left', w: 5.2 }),
  ...words([2.4, -0.6, -0.3], [`${V.DEPTH3.tautologies} of ${V.DEPTH3.formulas} formulas are tautologies`, 'n atoms: 2ⁿ rows, 2ⁿ − 1 folds'], { h: 0.18, ink: 'gold', align: 'left', w: 5.2, alphas: [win(l, 12.4, 13.0), win(l, 16.4, 17.0)] }),
], (l, end) => [
  lab('rule', 'gold: taken · rust: its negation taken', [-2.4, 0.75, 0.6], { tone: 'light', size: 'xs', alpha: end(5.2) }),
  lab('lift', 'Henkin lifts this to quantifiers (gf10)', [2.4, 2.25, 0.3], { tone: 'dim', size: 'xs', alpha: end(1.2) }),
  lab('ext', 'whether short proofs always exist is open (NP vs coNP)', [2.4, -1.5, 0.4], { tone: 'dim', size: 'xs', alpha: end(17.0) }),
]);

// ================================================ beyond =================================================================
const CH = [...Array.from({ length: 6 }, (_, i) => [-4.02, -0.55 + i * 0.32, 0]), [-3.6, 1.62, 0], ...Array.from({ length: 6 }, (_, i) => [-3.18, 1.05 - i * 0.32, 0])];
const beyond = set('by', (l) => [
  floor('by-floor'),
  ...door('by-d', [0, FLOOR_Y, -0.4], ['beyond the mill'], win(l, 1.2, 3.6), { w: 1.6, H: 2.6 }),
  { ...chainLinks(CH), id: 'by-ch' },
  { id: 'by-pul', kind: 'gear', material: 'iron', channel: 1, pos: [-3.6, 1.15, -0.1], radius: 0.42, teeth: 18, angle: 0.4 * l, thick: 0.14, g: 120 },
  { id: 'by-axl', kind: 'bar', material: 'iron', channel: 1, a: [-3.6, 1.15, -0.25], b: [-3.6, 1.15, 0.0], thick: 0.06, g: 12 },
  post('by-pulp', [-3.6, 1.15, -0.3], { thick: 0.07 }),
  post('by-ringp', [3.6, 1.38, -0.08], { thick: 0.05 }),
  { id: 'by-ring', kind: 'band', material: 'gold', channel: 1, path: Array.from({ length: 25 }, (_, k) => [3.6 + 0.35 * Math.cos((k / 24) * 2 * Math.PI), 1.0 + 0.35 * Math.sin((k / 24) * 2 * Math.PI), 0]), width: 0.05, closed: true, g: 60 },
  ...[0, 1, 2].flatMap((k) => key(`by-k${k}`, [3.6 + 0.3 * Math.cos(-1.2 - k * 0.5), 1.0 + 0.35 * Math.sin(-1.2 - k * 0.5), 0.05], { L: 0.8 })),
  ...key('by-k3', [4.6, -0.6, 0.05], { L: 0.8, tint: '#9a8a70' }),
  plinth('by-k3p', 5.0, -0.77, { w: 1.2, d: 0.5, z: 0.05 }),
], (l, end) => [
  lab('c', 'dive 1: finite links of an infinite chain', [-3.6, -1.6, 0.6], { tone: 'light', size: 'xs', alpha: end(1.0) }),
  lab('k', 'dive 2: three keys called complete', [4.0, -1.4, 0.6], { tone: 'light', size: 'xs', alpha: end(8.2) }),
]);

// ================================================ coda ===================================================================
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...standingMill([-3.8, 0.2, -0.6], l, { r: 0.8, id: 'cd-millp' }),
  ...words([1.4, 1.2, -0.4], ['theorems = tautologies', 'checking: easy · finding: hard'], { h: 0.26, ink: 'gold' }),
  ...words([1.4, -0.4, -0.3], ['GEB episodes 7, 8 and 4', 'next here: episode 5, sets'], { h: 0.2, ink: 'chalk', alphas: [win(l, 8.0, 8.8), win(l, 8.4, 9.2)] }),
]);

export const SETS2 = { funnel: funnelScene, unprovable, muddy, fold: foldScene, jar: jarScene, beyond, coda };
