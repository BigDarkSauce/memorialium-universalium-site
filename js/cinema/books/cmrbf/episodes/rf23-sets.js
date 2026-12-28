/**
 * Film rf23 (book cmrbf): its first six scenes as sets for the shared dive kit (canals, crossing, cuts, streams, sheet, integral).
 * Water runs only down the channels whose routes live, each reservoir is fed by the routes the crossing rule sends it, the horn's
 * rings stand at the computed cortical distances and the sheet's lines at the same, and the board plots the same values. Slates
 * carry the derivations, one line a caption.
 */
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, txt, WW, waterworks, cutPlate, uAtX, CUT_AT, channelSide, ROUTE_KEYS, HS, horn, hornRings, hornR, hornY, RINGS, sheetFrame, sheetLine, sheetSpokes, inkwell, uOf } from './rf23-kit.js';
import { slate } from './rf07-sets.js';
import { T4, T5, T6 } from './rf23-play.js';
import { beatOf } from './rf14-sets.js';
import { say as say19, gold } from './rf19-sets.js';
import * as V from './rf23-values.js';

/** The slate stands a little left of rf22's, its right edge inside the closer frame. */
const SL = [3.0, -0.35, -0.2];

const fmt = V.fmt; const A = V.A;
/** Words above the objects (rows 0 and 1), their left edge inside the closer frame. */
export const say = (id, str, k, o = {}) => say19(id, str, k, { x: -5.4, h: 0.13, ...o });
export { gold };
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
export const boardLab = (id, s, l, a, b, tone = 'light') => lab(id, s, [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone, size: 'xs', alpha: win(l, a, a + 0.6, b, b + 0.3) });
/** A label beside the objects, slid along x so that it stays whole inside a phone's frame of the objects (about 100 px a unit). */
export const objLab = (id, s, pos, l, a, b, tone = 'light') => { const hw = (s.length * 6.4 + 12) / 200; const x = Math.min(-1.95 - hw, Math.max(-5.6 + hw, pos[0])); return lab(id, s, [x, pos[1], pos[2]], { tone, size: 'xs', alpha: win(l, a, a + 0.6, b, b + 0.3) }); };
/** Dots on the board: gold for the right hemisphere, pale blue glass for the left. */
export const dots = (id, pts, tint) => ({ id, float: 'held on the board\'s face', kind: 'spheres', material: tint ? 'glass' : 'gold', channel: 3, ...(tint ? { tint } : {}), points: pts, radius: 0.045, g: 12 * pts.length + 12 });
const BLUE = '#7fb0e0';
/** Readouts under the high camera of the waterworks: larger, inside its frame, tilted back to face the camera looking down. */
export const HIGH = Object.freeze({ x: -5.05, h: 0.26 });
export const sayH = (id, str, k, o = {}) => ({ ...say(id, str, k, { ...HIGH, ...o, y: TOP + 2.6 - 0.12 * k }), rot: [-0.75, 0, 0] });

/** A label beside a part of the waterworks, where it is (no sliding: the waterworks fill their own frame). */
export const wLab = (id, s, pos, l, a, b, tone = 'light') => lab(id, s, pos, { tone, size: 'xs', alpha: win(l, a, a + 0.6, b, b + 0.3) });
/** The waterworks' names, beside each part: the eyes, the chiasm, the LGN's gates, V1's reservoirs. */
export const worksLabs = (l, a, b) => [
  wLab('le', 'left eye', [WW.PX + 0.45, TOP + 0.05, WW.PZ + 0.62], l, a, b), wLab('re', 'right eye', [WW.PX + 0.45, TOP + 0.05, -WW.PZ - 0.62], l, a, b),
  wLab('ch', 'chiasm', [WW.XX, TOP + 0.05, 0.62], l, a, b, 'gold'), wLab('lgn', 'LGN gates', [WW.GX, TOP + 0.05, 0], l, a, b),
  wLab('v1l', 'V1, left', [WW.RX - 0.3, TOP + 0.05, WW.PZ + 0.62], l, a, b), wLab('v1r', 'V1, right', [WW.RX - 0.3, TOP + 0.05, -WW.PZ - 0.62], l, a, b),
];
/** The colours of the halves the reservoir on `side` receives, from the channels the waterworks draws reaching it. */
export const reservoirColours = (lay, side) => lay.filter((p) => p.id.includes(`-res${side[0]}-`) && p.kind === 'extrude').map((p) => p.tint);

// ================================================ canals: the route ==============================================================
const canalsSet = set('ca', (l) => {
  const b = beatOf(l, T5);
  return [
    floor('ca-floor'), ...waterworks('ca-w', l, { feedback: b >= 3 ? 1 : 0, open: b >= 2 ? 1 : 0.6 }),
    sayH('ca-r0', b === 3 ? 'into the LGN: eye ~10%' : ['the eyes: two pools', 'the nerves meet at the chiasm', 'gates: the LGN', '', 'reservoirs: V1, left and right'][b], 0),
    sayH('ca-r1', b === 3 ? 'brass pipes: back to the gates' : 'colour: which half of the field', 1),
    ...slate('ca-pf', l, T5, [[0, 'retina: ~1 million fibres an eye'], [1, 'optic nerve → chiasm'], [2, 'chiasm → tract → LGN'], [3, 'LGN input: ~10% from the eye'], [4, 'LGN → radiation → V1']], { h: 0.12, pos: SL }),
  ];
}, (l) => [...worksLabs(l, 1.0, 17.0)]);

// ================================================ crossing: the rule and its eight cases ========================================
/** Which channels carry water at moment l: the temporal ones from the start, the nasal ones from the third caption, when the rule crosses them. */
export function crossReach(l) { const b = beatOf(l, T6); return (eye, half) => (half === 'temporal' || b >= 2 ? 1 : 0); }
const crossingSet = set('cr', (l) => {
  const b = beatOf(l, T6);
  return [
    floor('cr-floor'), ...waterworks('cr-w', l, { reach: crossReach(l) }),
    sayH('cr-r0', b >= 5 ? 'right V1: gold; left V1: blue' : b >= 3 ? 'gold: left field, both eyes' : b === 2 ? 'inner halves cross the bridge' : 'each pool: gold half, blue half', 0),
    sayH('cr-r1', b >= 4 ? 'upper field: lower bank' : 'blue: the right field', 1),
    ...slate('cr-pf', l, T6, [[0, 'inverted: left field → right retinas'], [1, 'left eye: right half nasal'], [1, 'right eye: right half temporal'], [2, 'nasal crosses, temporal stays'], [3, 'left field → right hemisphere'], [4, 'upper field → lower bank'], [5, '4 quadrants × 2 eyes = 8 routes']], { h: 0.12, pos: SL }),
  ];
}, (l) => [...worksLabs(l, 1.0, 21.0)]);

// ================================================ cuts: three cuts read off the routes ============================================
/** The cut shown at moment l, or none. */
export function cutAt(l) { const b = beatOf(l, T5); return b === 0 ? 'left nerve' : b <= 2 ? 'chiasm' : b === 3 ? 'right tract' : null; }
/** The channels a cut stops, derived from the routes it destroys (rf23-film.js cut), and where along each its plate drops. */
export function cutPlan(w) {
  if (!w) return [];
  const lost = V.CUTS[w].lost; const keys = ROUTE_KEYS.filter(([e, h]) => lost.some((r) => r.eye === e && r.hemiretina === h));
  return keys.map(([e, h]) => ({ eye: e, half: h, u: uAtX(e, h, CUT_AT[w]) }));
}
const cutsSet = set('ct', (l) => {
  const w = cutAt(l); const plan = cutPlan(w);
  const reach = (e, h) => { const c = plan.find((q) => q.eye === e && q.half === h); return c ? c.u - 0.03 : 1; };
  return [
    floor('ct-floor'), ...waterworks('ct-w', l, { reach }),
    ...plan.map((c) => cutPlate(`ct-cut${c.eye[0]}${c.half[0]}-plate`, c.eye, c.half, c.u)),
    sayH('ct-r0', w ? `${w} cut: ${V.CUTS[w].n} routes lost` : 'left field: right hemisphere', 0),
    sayH('ct-r1', w ? `quadrants seen: left ${V.CUTS[w].sees.left.length}, right ${V.CUTS[w].sees.right.length}` : 'both eyes\' views side by side', 1),
    ...slate('ct-pf', l, T5, [[0, 'left nerve: every left-eye route'], [1, 'chiasm: every crossing route'], [2, 'each eye keeps its inner half'], [3, 'right tract: all ending on the right'], [4, 'one point, both eyes, one side']], { h: 0.12, pos: SL }),
  ];
}, (l) => [...worksLabs(l, 1.0, 17.0), wLab('pl', 'plates: the cut', [WW.XX - 1.0, TOP + 0.05, 0], l, 1.0, 13.6, 'gold')]);

// ================================================ streams: What and Where ========================================================
const streamsSet = set('st', (l) => {
  const b = beatOf(l, T5);
  return [
    floor('st-floor'), ...waterworks('st-w', l, { streams: 1, feedback: b >= 4 ? 1 : 0 }),
    sayH('st-r0', b >= 1 ? 'green: What;  chalk: Where' : 'green canals: What, to V4, IT', 0),
    sayH('st-r1', b === 3 ? 'agnosia against ataxia' : b >= 4 ? 'brass pipes: paths back' : 'two canals from each reservoir', 1),
    ...slate('st-pf', l, T5, [[0, 'ventral: shape, colour, faces'], [1, 'dorsal: motion, depth, place'], [2, 'invariant to place ↔ precise about it'], [3, 'lesion A spares B; lesion B spares A'], [4, 'each does what the other cannot']], { h: 0.12, pos: SL }),
  ];
}, (l) => [...worksLabs(l, 1.0, 17.0), wLab('wt', 'What', [WW.EX - 0.35, TOP + 0.05, WW.PZ + 0.7], l, 1.0, 17.0), wLab('wh', 'Where', [WW.EX - 0.35, TOP + 0.05, WW.PZ - 0.55], l, 4.4, 17.0)]);

// ================================================ sheet: magnification ============================================================
/** How far the sheet's rings have stretched from a uniform map (0) to the logarithmic one (1) at moment l. */
export const stretchAt = (l) => { const b = beatOf(l, T6); return b <= 1 ? cl((l - 1.2) / 2.0, 0, 1) * 0 + (b === 1 ? cl((l - T6[1] - 0.6) / 1.6, 0, 1) : 0) : 1; };
/** A ring's place on the sheet (0..1 of its length): uniform in degrees, or its cortical distance, by the stretch s. */
export const ringU = (E, s) => (1 - s) * (E / HS.EMAX) + s * (uOf(E) / uOf(HS.EMAX));
export const hornAndSheet = (id, s, o = {}) => [
  ...horn(`${id}-hn`), ...hornRings(`${id}-hn`), ...sheetFrame(`${id}-sf`), sheetSpokes(`${id}-sp`, [0.1, 0.3, 0.5, 0.7, 0.9]),
  ...RINGS.map((r, k) => sheetLine(`${id}-ln${k}`, ringU(r.E, s), r.tint)), ...(o.ink === false ? [] : inkwell(`${id}-iw`, HS.SX0 + HS.SL + 0.05, 0.55)),
];
const MX = (E) => 0.04 + E / 43; const MY = (m) => 0.2 + 0.22 * m;
const sheetSet = set('sh', (l) => {
  const b = beatOf(l, T6); const s = stretchAt(l);
  return [
    floor('sh-floor'), ...hornAndSheet('sh', s),
    ...plotBoard('sh'), baseLine('sh-base'),
    ...(b === 5 ? [curve('sh-cs', range(41).map((i) => [MX(i), 0.2 + 0.08 * A.criticalSpacing(i)]), { material: 'thread', tint: '#e0b04a', thick: 0.012 }), curve('sh-bouma', [[MX(0), 0.2], [MX(40), 0.2 + 0.08 * 20]], { straight: true, material: 'chalk', thick: 0.006 }), gold('sh-csp', [0, 5, 10].map((e) => bP(MX(e), 0.2 + 0.08 * A.criticalSpacing(e), 1, 0.05)), { r: 0.04 })]
      : b === 3 ? [bars('sh-rr', [Number(V.MAG.retina), 8].map((v) => 0.2 * v), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' })]
        : [curve('sh-M', range(81).map((i) => { const e = i / 2; return [MX(e), MY(A.magnification(e))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }), ...(b >= 2 ? [gold('sh-mp', V.ECC.map((e) => bP(MX(e), MY(A.magnification(e)), 1, 0.05)), { r: 0.04 })] : [])]),
    say('sh-r0', b === 5 ? `about ${V.MAG.crowd.join(', ')}° at 0, 5, 10°` : b === 3 ? `retina ${V.MAG.retina}, our map 8.000 mm/°` : b >= 2 ? `M at 0, 1, 5°: ${V.MAG.M.slice(0, 3).join(', ')}` : `rings 1, 5, 10, 40°: ${s > 0.5 ? 'stretched by M' : 'evenly spaced'}`, 0),
    say('sh-r1', b === 5 ? `÷ E: ${V.MAG.bouma.join(', ')} → ${V.MAG.boumaLimit}` : b >= 2 && b !== 3 ? `at 10, 40°: ${V.MAG.M.slice(3).join(', ')} mm/°` : b === 3 ? 'our map against the eye' : 'sheet: cortex; horn: the field', 1),
    ...slate('sh-pf', l, T6, [[0, 'neighbours stay neighbours'], [1, 'M(E) = mm of cortex per degree'], [2, 'M = 8/(1 + E/0.75)'], [3, `8/${V.MAG.retinaFine} = ${V.MAG.fovea} (our map)`], [3, `human fit ~${V.MAG.human}, monkey ~${V.MAG.macaque}`], [4, 'fovea: 3.3 to 5.9× cortex a fibre'], [5, 'gap ≈ 3/M (local) → E/2'], [5, `integral: ${V.MAG.crowdLog.join(', ')}° at 0, 10°`]], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('m', 'gold: M against E, 0 to 40°', l, 4.4, 10.2),
  boardLab('r', 'gold bars: retina 0.297, our map 8 mm a degree', l, 11.0, 13.6),
  boardLab('c', 'gold: critical spacing; chalk: half the eccentricity', l, 18.2, 21.0),
  objLab('hn', 'the horn: a ring\'s radius is its eccentricity', [HS.X, TOP + 0.05, 0.75], l, 1.0, 6.8),
  objLab('sh', 'the sheet: the same rings as straight ink lines', [HS.SX0 + HS.SL / 2, TOP + 0.05, 0.75], l, 7.8, 13.6),
]);

// ================================================ integral: distance along cortex ================================================
const UY = (u) => 0.2 + 0.075 * u;
const integralSet = set('ig', (l) => {
  const b = beatOf(l, T6); const E = b <= 2 ? cl((l - 0.6) * 3, 0.1, 40) : 40;
  return [
    floor('ig-floor'), ...hornAndSheet('ig', 1),
    ...hornRings('ig-hn', [{ E, tint: '#f3ecda' }], { key: 'now' }),
    ...plotBoard('ig'), baseLine('ig-base'),
    ...(b === 5 ? [bars('ig-dbl', [1, 2, 3].map((k) => 0.3 * Number(V.DIST.steps[k - 1])), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' }), curve('ig-lim', [[0, 0.3 * V.F.DOUBLING_LIMIT], [1, 0.3 * V.F.DOUBLING_LIMIT]], { straight: true, material: 'chalk', thick: 0.006 })]
      : [curve('ig-u', range(81).map((i) => { const e = Math.min(E, i / 2); return [MX(e), UY(uOf(e))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
        ...(b === 4 ? [bars('ig-trap', range(10).map((i) => 0.075 * A.magnification(i + 0.5)), { thick: 0.04, g: 40, material: 'chalk' })] : []),
        ...(b >= 3 ? [gold('ig-up', V.DIST_E.map((e) => bP(MX(e), UY(uOf(e)), 1, 0.05)), { r: 0.04 })] : [])]),
    say('ig-r0', b === 5 ? `doublings: ${V.DIST.steps.join(', ')} mm` : `ring at ${fmt(E, 1)}°: ${fmt(uOf(E), 2)} mm up the horn`, 0),
    say('ig-r1', b === 5 ? `toward 6 ln 2 = ${V.DIST.limit3} mm` : b === 4 ? `sum ${V.DIST.trapFine}, exact ${V.DIST.closedFine}` : 'horn height: distance along cortex', 1),
    ...slate('ig-pf', l, T6, [[0, 'u(E) = ∫₀ᴱ 8/(1 + e/0.75) de'], [1, 'v = 1 + e/0.75,  de = 0.75 dv'], [2, '= 6 ∫₁ dv/v = 6 ln(1 + E/0.75)'], [3, `u: ${V.DIST.u.join(', ')} mm`], [4, `10000 steps: ${V.DIST.trap} mm`], [5, 'u(2E) − u(E) → 6 ln 2']], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('u', 'gold: u, mm along cortex, against E, 0 to 40°', l, 1.0, 13.6),
  boardLab('t', 'chalk bars: ten of the trapezoid\'s strips under M', l, 14.4, 17.0),
  boardLab('d', 'gold bars: three doublings; chalk: 6 ln 2', l, 17.8, 21.0),
  objLab('w', 'the white ring climbs as E grows', [HS.X, TOP + 0.05, 0.75], l, 1.0, 10.2, 'gold'),
]);

export const SETS1 = { canals: canalsSet, crossing: crossingSet, cuts: cutsSet, streams: streamsSet, sheet: sheetSet, integral: integralSet };
void T4; void txt; void ROUTE_KEYS; void hornR; void hornY;
