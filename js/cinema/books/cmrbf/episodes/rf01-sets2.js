/**
 * Film rf01 (book cmrbf): its last eight scenes as sets for the shared dive kit (powers, weir, fates, gate, peak, bucket,
 * shelf, coda). The weir spills the computed [w − Γ]⁺, every jar stands at the computed activity of c03's loop at that
 * moment of its run (signal.recurrentAt), the gate stands open by the computed Hill value of the water's height, and the
 * dune's profile is the computed per-unit signal g.
 */
import { set, lab, win, ease, floor, txt, proof, inksFor, plate, cistern, gauge, sluice, pail, jarRow, jarShelf, graph, dune, tub, stone, heap, groundChain, litAt, range, clamp01, TOP, STONE_TOP } from './rf01-kit.js';
import { hill, rectify } from '../../../../core/cmrbf/functions.js';
import * as V from './rf01-values.js';

const SLATE = [3.5, -0.35, -0.2];
const F = V.fmt;
const S = V.SIGNALS;

// ================================================ powers =================================================================
const POW = ['f(w) = wᵖ: through (0,0), (1,1)', 'w < 1:  √w > w > w²', 'g(w) = f(w)/w = wᵖ⁻¹', 'w = 0.25, 1, 4:', `√w:     ${V.G_SLOW.join('  ')}`, `w²:     ${V.G_FAST.join('  ')}`];
const powers = set('pw', (l) => {
  const gr = graph('pw-gr', [-2.3, -0.45, -0.2], [3.2, 2.4], [0, 4], [0, 4], [{ fn: (w) => w ** 0.5 }, { fn: (w) => w }, { fn: (w) => w * w, upto: 2 }], { dots: [{ x: 1, y: 1 }, { x: 0.25, y: 0.5 }, { x: 4, y: 2 }] });
  const at = (x, y) => gr.map(x, y);
  return [
    floor('pw-floor'),
    ...gr.pieces,
    txt('pw-l1', '√w', [...at(3.3, 1.55).slice(0, 2), -0.05], { h: 0.16, ink: 'gold' }),
    txt('pw-l2', 'w', [...at(3.3, 3.6).slice(0, 2), -0.05], { h: 0.16 }),
    txt('pw-l3', 'w²', [...at(1.55, 3.7).slice(0, 2), -0.05], { h: 0.16, ink: 'gold' }),
    ...proof('pw-pf', SLATE, POW, { froms: [0, 0, 1, 2, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6], [0, 0, 1, 2, 2, 3]).map((k, i) => (i === 3 && l >= 12.6 ? 'gold' : k)) }),
  ];
}, (l, end) => [
  lab('g', 'g = slope from the origin', [-2.3, 1.15, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
]);

// ================================================ weir ===================================================================
const WX = -3.0; const SC = 2.2; const wAt = (l) => 0.3 + 0.6 * ease((l - 1.5) / 14);
const WEIR = ['[x]⁺ = max(x, 0)', 'f(w) = [w − Γ]⁺,   Γ = 0.5', `w:     ${V.WEIR.map((x) => x.w).join('  ')}`, `f(w):  ${V.WEIR.map((x) => x.out).join('  ')}`, 'below Γ: deaf.  above: gain 1', '[w − Γ]⁺,  ([w − Γ]⁺)²,  s([w − Γ]⁺)'];
const weir = set('we', (l) => {
  const w = wAt(l);
  return [
    floor('we-floor'),
    ...cistern('we-c', WX, 0, w, l, { crest: V.GAMMA, scale: SC, r: 0.85 }),
    ...gauge('we-g', WX - 1.35, 0.3, [{ v: V.GAMMA, say: 'Γ', ink: 'gold' }, { v: 0.9, say: '0.9' }, { v: 0.3, say: '0.3' }], SC),
    { id: 'we-mark', kind: 'bar', material: 'brass', channel: 1, a: [WX - 1.35, TOP + w * SC, 0.36], b: [WX - 1.22, TOP + w * SC, 0.36], thick: 0.02, g: 10 },
    ...tub('we-t', WX, 1.45, { r: 0.42, H: 0.5, level: clamp01(rectify(w, V.GAMMA) * 2) }),
    ...proof('we-pf', SLATE, WEIR, { alphas: [1, 1, win(l, 8.1, 8.5), win(l, 8.1, 8.5), win(l, 12.3, 12.7), win(l, 16.5, 16.9)], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6, 16.8], [1, 1, 2, 2, 3, 4]) }),
  ];
}, (l, end) => [
  lab('crest', 'the crest is Γ = 0.5', [WX + 0.9, -1.0, 0.7], { tone: 'gold', size: 'xs', alpha: win(l, 0.8, 1.4, 8.0, 8.4) }),
  lab('spill', 'the spill fills the tub', [WX + 0.8, -0.7, 1.3], { tone: 'light', size: 'xs', alpha: end(9.0) }),
]);

// ================================================ fates ==================================================================
/** The shelf of the loop: ledge k holds the five jars of signal k (top: linear; bottom: sigmoid). */
export const LEDGES = [TOP + 2.55, TOP + 1.7, TOP + 0.85, TOP];
const JX = -4.75; const JZ = -0.1; const JG = 0.5;
export const shelfPieces = (o = {}) => jarShelf('fa-shelf', JX - 0.36, JX + 4 * JG + 0.36, LEDGES.slice(0, 3), JZ, LEDGES[0] + 0.7, o);
/** The run time shown at scene moment l: 0 until 4.4, the whole run of 400 by 16. */
const tauAt = (l) => 400 * ease((l - 6.0) / 10.0);
const FATE = ['dxᵢ/dt = −A xᵢ + (B − xᵢ) f(xᵢ)', '        − xᵢ Σₖ≠ᵢ f(xₖ)', `x(0)   ${V.X0.map((v) => F(v, 2)).join(' ')}`, `w      ${V.FATE_SHOW(S[0]).join(' ')}`, `√w     ${V.FATE_SHOW(S[1])[0]} ×5`, `w²     ${V.FATE_SHOW(S[2]).join(' ')}`, `sig    ${V.FATE_SHOW(S[3]).join(' ')}`];
export const fateRows = (levelsOf, o = {}) => S.map((s, k) => jarRow(`fa-r${k}`, JX, LEDGES[k], JZ, levelsOf(s, k), { gap: JG, r: 0.17, H: 0.8, ...o })).flat();
const NAMES = ['w', '√w', 'w²', 'sig'];
export const rowNames = (names = NAMES, o = {}) => names.map((n, k) => txt(`fa-n${k}`, n, [JX - 0.42, LEDGES[k] + 0.32, JZ + 0.25], { h: 0.17, align: 'right', ink: o.inks?.[k] ?? 'gold' }));
const fates = set('fa', (l) => {
  const tau = tauAt(l);
  return [
    floor('fa-floor'),
    ...shelfPieces(),
    ...fateRows((s) => V.recurrentAt(V.runOf(s.f), tau)),
    ...rowNames(),
    ...proof('fa-pf', SLATE, FATE, { h: 0.15, froms: [0, 0, 0, 1, 2, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8, 17.0], [0, 0, 1, 2, 3, 3, 4]) }),
  ];
}, (l, end) => [
  lab('t', 't = 0 … 400', [JX + 0.85, 1.25, 0.5], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 16.0, 16.6) }),
]);

// ================================================ gate ===================================================================
const GX = -3.0; const wG = (l) => 0.6 * ease((l - 1.0) / 13.0);
const GATE = ['f(w) = wⁿ/(Kⁿ + wⁿ)', 'K = 0.2,   n = 2', 'w = 0.1, 0.2, 0.4:', `f = ${V.HILL.join('  ')}`, 'σ(x) = 1/(1 + e⁻ˣ)', `x = −2, 0, 2: ${V.LOGI.join(' ')}`, 'wⁿ/(Kⁿ+wⁿ) = σ(n(ln w − ln K))'];
const gate = set('ga', (l) => {
  const w = wG(l); const open = hill(w, V.K, V.N);
  const gr = graph('ga-gr', [-0.6, -0.5, -0.2], [1.9, 1.5], [0, 0.6], [0, 1.05], [{ fn: (x) => hill(x, V.K, 2), upto: Math.max(0.01, w) }, ...[1, 4, 8].map((n) => ({ fn: (x) => hill(x, V.K, n), upto: l >= 4.4 ? 0.6 : 0 }))], { dots: V.HILL_W.filter((x) => x <= w + 1e-9).map((x) => ({ x, y: hill(x, V.K, 2) })) });
  return [
    floor('ga-floor'),
    ...sluice('ga-s', GX, 0, w / 0.6 * 0.95, open),
    ...gr.pieces,
    ...proof('ga-pf', SLATE, GATE, { froms: [0, 1, 2, 2, 3, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6, 16.8], [1, 1, 2, 2, 3, 3, 4]) }),
  ];
}, (l, end) => [
  lab('slow', 'slow start: the gate creeps', [GX + 0.1, 0.6, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 4.2, 4.4) }),
  lab('stop', 'the brass stop is the ceiling 1', [GX + 0.2, 0.95, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.6, 16.8) }),
  lab('ns', 'n = 1, 2, 4, 8 on the slate', [-0.6, 0.55, 0.2], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.2, 8.4) }),
]);

// ================================================ peak ===================================================================
const PX0 = -5.3; const PW = 6.4; const PH = 0.7; const xOf = (w) => PX0 + w * PW; const gH = (w) => V.g(w) * PH;
const PEAK = ['g(w) = f(w)/w = w/(K² + w²)', 'g′ = ((K²+w²) − 2w²)/(K²+w²)²', '   = (K² − w²)/(K² + w²)²', 'g′ > 0 if w < K,  < 0 if w > K', `g(K) = 1/(2K) = ${V.G_PEAK}`, `g: ${V.G_ROW.join(' ')}`, `f′(K) = n/(4K) = ${V.SLOPE}`];
const peak = set('pk', (l) => {
  const wm = 0.62 - 0.42 * ease((l - 12.6) / 2.2);
  return [
    floor('pk-floor'),
    { id: 'pk-ruler', kind: 'slab', material: 'wood', channel: 1, pos: [xOf(0.3), TOP + 0.03, 0.75], size: [PW * 0.6 + 0.2, 0.06, 0.16], g: 40 },
    ...[0.1, 0.2, 0.4].map((w, i) => txt(`pk-w${i}`, w === V.K ? 'K' : String(w), [xOf(w), TOP + 0.22, 0.85], { h: 0.16, ink: w === V.K ? 'gold' : 'chalk' })),
    dune('pk-dune', (x) => gH((x - PX0) / PW), xOf(0.005), xOf(0.6), TOP, { g: 1500, d: 0.9 }),
    { id: 'pk-marble', kind: 'spheres', material: 'brass', channel: 2, points: [[xOf(wm), TOP + gH(wm) + 0.11, 0]], radius: 0.11, g: 80, float: 'resting on the ridge of sand' },
    ...proof('pk-pf', SLATE, PEAK, { froms: [0, 1, 1, 2, 3, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6, 16.8], [0, 1, 1, 2, 3, 3, 4]) }),
  ];
}, (l, end) => [
  lab('fast', 'faster than linear: g rises', [xOf(0.15), -0.75, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
  lab('slowr', 'slower: g falls', [xOf(0.45), -0.35, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
  lab('top', `summit g(K) = ${V.G_PEAK}`, [xOf(0.2), 0.25, 0.3], { tone: 'gold', size: 'xs', alpha: end(13.4) }),
]);

// ================================================ bucket =================================================================
const BUCK = ['x = B I/(A + I),   A = B = 1', 'g = x/I = B/(A + I): falls', 'I = 0.1, 1, 10:', `g = ${V.BUCKET_G.join('  ')}`, 'no slow start: not a sigmoid'];
const bucket = set('bu', (l) => {
  const I = 6 * ease((l - 0.8) / 7);
  const gr = graph('bu-gr', [-1.25, -0.5, -0.2], [2.2, 1.5], [0, 4], [0, 1.05], [{ fn: (x) => V.sat(x) }, { fn: (x) => 1 / (1 + x), upto: l >= 4.4 ? 4 : 0 }], { dots: l >= 4.4 ? [0.1, 1].map((x) => ({ x, y: 1 / (1 + x) })) : [] });
  return [
    floor('bu-floor'),
    ...pail('bu-p', -3.75, 0, V.sat(I), { s: 1.55 }),
    ...gr.pieces,
    ...proof('bu-pf', SLATE, BUCK, { froms: [0, 1, 1, 1, 2], inks: inksFor(l, [0.4, 4.4, 8.6], [0, 1, 1, 1, 2]) }),
  ];
}, (l, end) => [
  lab('lbl', 'saturating is not sigmoid', [-3.3, -0.9, 0.5], { tone: 'gold', size: 'xs', alpha: end(9.0) }),
  lab('gcurve', 'the lower curve is g = x/I', [-1.25, 0.55, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.2, 8.6) }),
]);

// ================================================ shelf and coda =========================================================
const SHY = TOP + 0.9; const SXS = [-2.75, -1.65, -0.55, 0.55, 1.65, 2.75];
const WORDS6 = ['function', 'exponential', 'logarithm', 'threshold', 'sigmoid', 'Gaussian'];
function shelfSet(id) {
  return set(id, () => [
    floor(`${id}-floor`),
    ...jarShelf(`${id}-sh`, -3.3, 3.3, [SHY], -0.1, SHY + 0.75),
    ...tub(`${id}-tub`, SXS[0], -0.1, { level: 0.6, r: 0.32, H: 0.42 }).map((p) => shiftY(p, SHY - TOP)),
    shiftY(stone(`${id}-st`, SXS[1], -0.1, { s: 1.0 }), SHY - TOP), heap(`${id}-hp`, SXS[1], SHY + 0.16, 0.5, { r: 0.26, z: -0.1, g: 400 }),
    shiftY(groundChain(`${id}-lg`, SXS[2] - 0.42, SXS[2] + 0.42, -0.05), SHY - TOP + 0.01),
    { id: `${id}-weir-block`, kind: 'extrude', material: 'stone', channel: 1, tint: '#a39a8c', pos: [SXS[3], SHY, -0.1], outline: [[-0.36, 0], [0.36, 0], [0.36, 0.2], [0.13, 0.4], [-0.13, 0.4], [-0.36, 0.2]], depth: 0.3, bevel: 0.01, g: 40 },
    { id: `${id}-gate-plate`, kind: 'slab', material: 'iron', channel: 1, pos: [SXS[4], SHY + 0.28, -0.1], size: [0.44, 0.56, 0.05], g: 40 },
    ...[-1, 1].map((k) => ({ id: `${id}-gate-post${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, pos: [SXS[4] + k * 0.28, SHY + 0.38, -0.1], size: [0.08, 0.76, 0.1], g: 20 })),
    dune(`${id}-dune`, (x) => 0.6 * Math.exp(-((x - SXS[5]) ** 2) / (2 * 0.15 * 0.15)), SXS[5] - 0.48, SXS[5] + 0.48, SHY, { g: 700, d: 0.35, z: -0.1 }),
    ...WORDS6.map((w, i) => txt(`${id}-w${i}`, w, [SXS[i], SHY - 0.32 - (i % 2) * 0.32, 0.2], { h: 0.19, ink: i === 5 ? 'gold' : 'chalk' })),
  ]);
}
function shiftY(p, dy) {
  const m = (v) => [v[0], v[1] + dy, v[2]];
  return { ...p, ...(p.pos ? { pos: m(p.pos) } : {}), ...(p.a ? { a: m(p.a), b: m(p.b) } : {}) };
}
const shelf = shelfSet('sf'); const coda = shelfSet('cd');

export const SETS2 = { powers, weir, fates, gate, peak, bucket, shelf, coda };
export { range, litAt, plate, heap };
