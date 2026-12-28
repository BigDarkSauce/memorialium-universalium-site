/**
 * Film rf22 (book cmrbf): its first eight scenes as sets for the shared dive kit (refract, obscura, focus, accommodate, inverted,
 * angle, mosaic, letters). The candle's image lands where the thin-lens equation puts it, the screen slides to the computed image
 * distance on the eye's scale, each tile takes the computed average of the stripes in front of it, and the board plots the same
 * values. Slates carry the derivations, one line a caption.
 */
import { set, lab, win, floor, TOP, range, clamp01, plotBoard, curve, bars, baseLine, PB, bP, rays, OB, obscura, obCandle, obFigure, lensRays, silhouetteOn, candleParts, figureParts, postParts, POST_WOOD, blurOf, FLAME, screenAt, ruler, viewer, MO, mosaic, cloth, frost, shadeAt, tileX, tileY } from './rf22-kit.js';
import { slate } from './rf07-sets.js';
import { T4, T5, T6 } from './rf22-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold } from './rf19-sets.js';
import * as V from './rf22-values.js';

const fmt = V.fmt; const E = V.E;
export { say, gold };
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
export const boardLab = (id, s, l, a, b, tone = 'light') => lab(id, s, [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone, size: 'xs', alpha: win(l, a, a + 0.6, b, b + 0.3) });
export const objLab = (id, s, pos, l, a, b, tone = 'light') => lab(id, s, pos, { tone, size: 'xs', alpha: win(l, a, a + 0.6, b, b + 0.3) });
const { XL, AX, Z } = OB;
const DR = V.DRAW;
/** The derivation's room: candle 0.85 before the lens, f = 0.55, image at the computed dᵢ (our drawing). */
export const drawn = () => { const xo = XL - DR.d; const xi = XL + DR.di; const yi = AX - (DR.h * DR.di) / DR.d; return { xo, xi, yi, paths: lensRays(xo, AX + DR.h, DR.f, xi, yi) }; };
/** The candle's image on the screen at xs: a candle h tall at distance d (world) before a lens of focal length f (world). */
export const candleImage = (id, xs, d, f, h, o = {}) => { const xi = XL + E.thinLens(f, d); const m = (xi - XL) / d; return silhouetteOn(id, xs, xi, m, candleParts(h), o); };
/** The image of our candle, 6 cm tall and 1 cm wide, at d mm, on the eye's scale (screen at xs, image distance by f mm). */
export const eyeImage = (id, xs, d, f = V.FOCAL, o = {}) => {
  if (d === Infinity) return { pieces: [], blur: 0 }; // a far candle's image is a point: the rays show where it forms
  const di = E.thinLens(f, d); const m = (di / d) * ((60 * OB.MM) / DR.h); // our candle, 6 cm tall, is the drawn candle at 60 mm
  return silhouetteOn(id, xs, screenAt(di), m, candleParts(DR.h), o);
};
const parallel = (xs, fWorld, t) => rays('pr', [-0.16, 0, 0.16].map((dy) => [[XL - 0.9, AX + dy, Z], [XL, AX + dy, Z], [XL + fWorld, AX, Z], ...(xs > XL + fWorld + 0.01 ? [[xs, AX - (dy * (xs - XL - fWorld)) / fWorld, Z]] : [])]), t, { n: 60 });

// ================================================ refract: refraction and power ==============================================================
const N1 = 1; const N2 = 1.5; const A1 = (50 * Math.PI) / 180; const A2 = Math.asin((N1 * Math.sin(A1)) / N2);
const refractSet = set('rf', (l) => {
  const b = beatOf(l, T5); const fW = 1.0; const xs = XL + fW;
  const OX = 0.5; const OY = 0.95; const L1 = 0.75;
  const board = b <= 1
    ? [curve('rf-bd', [[0.05, OY], [0.95, OY]], { straight: true, material: 'chalk', thick: 0.008 }), curve('rf-nm', [[OX, OY - 0.7], [OX, OY + 0.7]], { straight: true, thick: 0.004 }),
      curve('rf-in', [[OX - L1 * Math.sin(A1) / 2, OY + L1 * Math.cos(A1) / 1.0], [OX, OY]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.012 }),
      curve('rf-out', [[OX, OY], [OX + L1 * Math.sin(A2) / 2, OY - L1 * Math.cos(A2)]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.012 })]
    : b === 2 ? [curve('rf-ax', [[0.02, 0.95], [0.98, 0.95]], { straight: true, thick: 0.004 }), curve('rf-ln', [[0.35, 0.55], [0.35, 1.35]], { straight: true, material: 'chalk', thick: 0.012 }),
      curve('rf-pl', [-0.25, 0, 0.25].map((dy) => [[0.03, 0.95 + dy], [0.35, 0.95 + dy], [0.8, 0.95]]), { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.009 })]
      : [bars('rf-p', [0.6, 0.3, 0.9].map((p) => 1.4 * p), { thick: 0.16, g: 60, material: 'thread', tint: '#e0b04a' })];
  return [
    floor('rf-floor'), ...obscura('rf-ob', xs, 0.09), parallel(xs, fW, l),
    ...plotBoard('rf'), baseLine('rf-base'), ...board,
    say('rf-r0', b <= 1 ? `in ${fmt(50, 0)}°, out ${fmt((A2 * 180) / Math.PI, 1)}° (n 1 to 1.5)` : b === 2 ? 'parallel rays meet at the focus' : 'P = 1/f: 40 D + 20 D = 60 D', 0),
    say('rf-r1', b <= 1 ? 'the ray turns toward the perpendicular' : 'the screen stands at the focus', 1),
    ...slate('rf-pf', l, T5, [[0, 'slower in glass: the ray bends'], [1, 'n₁ sin a₁ = n₂ sin a₂'], [1, `sin 50° = 1.5 sin a₂:  a₂ = ${fmt((A2 * 180) / Math.PI, 1)}°`], [2, 'parallel rays → one point F'], [3, 'P = 1/f  (dioptres, f in m)'], [4, `40 D + 20 D = ${V.LENS.adds} D`]], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('sn', 'chalk: glass below; gold: the ray, bent', l, 1.0, 6.8),
  boardLab('f', 'gold: parallel rays through a lens to F', l, 7.8, 10.2),
  boardLab('p', 'gold bars: 40 D, 20 D, together 60 D', l, 11.0, 17.0),
  objLab('lens', 'the lens in the wall', [-3.85, TOP + 0.05, OB.ZF + 0.55], l, 1.0, 6.8),
]);

// ================================================ obscura: the thin-lens equation ============================================================
const BXL = 0.36; const BS = 0.38; const BAX = 1.0;
const bx = (x) => BXL + (x - XL) * BS; const by = (y) => BAX + (y - AX) * BS;
const obscuraSet = set('ob', (l) => {
  const b = beatOf(l, T6); const d = drawn(); const P = (x, y) => [bx(x), by(y)];
  const tip = [d.xo, AX + DR.h]; const img = [d.xi, d.yi]; const lensC = [XL, AX]; const F = [XL + DR.f, AX];
  const triA = [[P(...tip), P(d.xo, AX), P(...lensC), P(...tip)], [P(...img), P(d.xi, AX), P(...lensC), P(...img)]];
  const triB = [[P(XL, AX + DR.h), P(XL, AX), P(...F), P(XL, AX + DR.h)], [P(...img), P(d.xi, AX), P(...F), P(...img)]];
  return [
    floor('ob-floor'), ...obscura('ob-ob', d.xi, 0.09), ...obCandle('ob-cd', d.xo, DR.h), rays('ob-rays', d.paths, l), ...candleImage('ob-img', d.xi, DR.d, DR.f, DR.h).pieces,
    ...plotBoard('ob'), curve('ob-ax', [[0.02, BAX], [0.98, BAX]], { straight: true, thick: 0.004 }), curve('ob-ln', [[BXL, BAX - 0.45], [BXL, BAX + 0.45]], { straight: true, material: 'chalk', thick: 0.012 }),
    curve('ob-obj', [P(d.xo, AX), P(...tip)], { straight: true, material: 'brass', thick: 0.012 }), curve('ob-im', [P(d.xi, AX), P(...img)], { straight: true, material: 'brass', thick: 0.012 }),
    curve('ob-tA', triA, { straight: true, material: b === 1 || b >= 3 ? 'thread' : 'chalk', tint: b === 1 || b >= 3 ? '#e0b04a' : undefined, thick: b === 1 ? 0.012 : 0.007 }),
    ...(b >= 2 ? [curve('ob-tB', triB, { straight: true, material: 'thread', tint: '#e0b04a', thick: b === 2 ? 0.012 : 0.007 })] : []),
    gold('ob-F', [bP(bx(F[0]), by(AX), 1, 0.05)], { r: 0.03 }),
    say('ob-r0', `dₒ ${fmt(DR.d, 2)},  f ${fmt(DR.f, 2)}:  dᵢ = ${DR.shown}`, 0),
    say('ob-r1', b >= 5 ? 'the image lands on the screen' : 'two rays fix the image of the tip', 1),
    ...slate('ob-pf', l, T6, [[0, 'object dₒ, image dᵢ, focus f'], [1, 'centre ray:  h′/h = dᵢ/dₒ'], [2, 'via F:  h′/h = (dᵢ − f)/f'], [3, 'dᵢ f = dₒ dᵢ − dₒ f'], [4, '÷ dₒ dᵢ f:  1/f = 1/dₒ + 1/dᵢ'], [5, `1/0.55 − 1/0.85 → dᵢ = ${DR.shown}`]], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('t', 'gold: the similar triangles; brass: object, image', l, 4.4, 20.4),
  objLab('scr', 'the chalk screen: the image', [-3.85, TOP + 0.05, OB.ZF + 0.55], l, 1.0, 6.8),
]);

// ================================================ focus: the reduced eye =====================================================================
/** The object distance (mm) the film shows at moment l, and whether the screen follows. */
export function focusAt(l) {
  const b = beatOf(l, T5);
  if (b === 0) return { d: l < T5[0] + 1.7 ? Infinity : 1000, follow: true };
  if (b === 1) return { d: 250, follow: true };
  if (b === 2) return { d: 250, follow: false };
  return { d: 10, follow: false, virt: true };
}
/** The virtual-image construction on the board: object 10 mm before a lens of f = 17 mm (0.012 board units a mm). */
function virtualRays(vx) {
  const tip = [vx(-10), 1.15]; const L0 = [0.55, 1.15]; const C = [0.55, 0.9]; const F = [vx(17), 0.9]; const vi = E.thinLens(17, 10); const I = [vx(vi), 0.9 + 0.25 * (-vi / 10)];
  const ext = (p, q) => { const s = (q[1] - p[1]) / (q[0] - p[0]); return [q[0] + 0.4, q[1] + s * 0.4]; };
  return [curve('fo-r', [[tip, L0, ext(L0, F)], [tip, C, ext(tip, C)]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.01 }),
    curve('fo-v', [[L0, I], [C, I]], { straight: true, material: 'chalk', thick: 0.006 })];
}
const DI_X = (inv) => 0.06 + inv / 4.6; const DI_Y = (di) => 0.2 + (di - 17) * 1.1;
const focusSet = set('fo', (l) => {
  const b = beatOf(l, T5); const s = focusAt(l); const di = s.virt ? 17 : E.thinLens(V.FOCAL, s.d); const xs = screenAt(s.follow ? di : s.virt ? 17 : 17);
  const meet = XL + V.FOCAL * OB.MM * (s.virt ? 1 : di / V.FOCAL);
  const conv = rays('fo-rays', [-0.16, 0, 0.16].map((dy) => [[XL - 0.9, AX + dy * (s.d === Infinity || s.virt ? 1 : 0.92), Z], [XL, AX + dy, Z], [meet, AX, Z], ...(xs > meet + 0.01 ? [[xs, AX - (dy * (xs - meet)) / (meet - XL), Z]] : [])]), l, { n: 60 });
  const VS = 0.012; const vx = (mm) => 0.55 + mm * VS;
  const board = b <= 2
    ? [curve('fo-di', range(46).map((i) => { const inv = i / 10; return [DI_X(inv), DI_Y(inv ? E.thinLens(17, 1000 / inv) : 17)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
      gold('fo-pts', [0, 1, 4].filter((inv, k) => k <= b + (l > T5[0] + 1.7 ? 1 : 0)).map((inv) => bP(DI_X(inv), DI_Y(inv ? E.thinLens(17, 1000 / inv) : 17), 1, 0.05)), { r: 0.04 })]
    : [curve('fo-ax', [[0.02, 0.9], [0.98, 0.9]], { straight: true, thick: 0.004 }), curve('fo-ln', [[0.55, 0.5], [0.55, 1.4]], { straight: true, material: 'chalk', thick: 0.012 }),
      curve('fo-o', [[vx(-10), 0.9], [vx(-10), 1.15]], { straight: true, material: 'brass', thick: 0.012 }),
      ...virtualRays(vx),
      gold('fo-vi', [bP(vx(E.thinLens(17, 10)), 0.9 + 0.25 * (-E.thinLens(17, 10) / 10), 1, 0.05)], { r: 0.04 })];
  return [
    floor('fo-floor'), ...obscura('fo-ob', xs, 0.09), conv, ...(s.virt ? [] : eyeImage('fo-img', xs, s.d).pieces), ...ruler('fo-ru', [17, 17.29, 18.24]),
    ...plotBoard('fo'), baseLine('fo-base'), ...board,
    say('fo-r0', s.virt ? `object at 10 mm:  dᵢ = ${V.LENS.virt} mm` : `object at ${s.d === Infinity ? 'infinity' : `${fmt(s.d / 1000, 2)} m`}:  dᵢ = ${fmt(di, 2)} mm`, 0),
    say('fo-r1', s.virt ? 'the rays leave diverging' : s.follow ? 'the screen slides to the image' : `held at 17 mm: blur ${fmt(blurOf(xs, screenAt(di)) / OB.MM, 2)} mm`, 1),
    ...slate('fo-pf', l, T5, [[0, 'dᵢ = 1/(1/f − 1/dₒ),  f = 17 mm'], [0, `∞: ${V.LENS.di[0]};  1 m: ${V.LENS.di[1]}`], [1, `25 cm: ${V.LENS.di[2]}  (+${V.LENS.shift} mm)`], [2, 'fixed length: change the power'], [3, `dₒ = 10:  1/17 − 1/10 < 0`], [3, `dᵢ = ${V.LENS.virt} mm`], [4, 'virtual: rays meet only backwards']], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('d', 'gold: dᵢ, 17 to 18.4 mm, against 1/dₒ, 0 to 4.5 D', l, 1.0, 10.2),
  boardLab('v', 'chalk: rays traced back meet in front', l, 11.0, 17.0),
  objLab('pu', `our pupil: the lens, ${fmt(OB.APER / OB.MM, 1)} mm wide`, [-3.85, TOP + 0.05, OB.ZF + 0.55], l, 7.8, 10.2),
  objLab('ru', 'ruler ticks: 17.00, 17.29, 18.24 mm', [-3.85, TOP + 0.05, OB.ZF + 0.55], l, 1.0, 6.8),
]);

// ================================================ accommodate: the cost of near vision =======================================================
/** The accommodate scene's image: a far candle (a dot) or our 6 cm candle at 25 cm through a lens of 58.82 + dP dioptres; myopia: far
 * candle on an 18 mm screen, focused at 17 mm, or at 18 mm with the spectacle lens. */
function accImage(l, xs, dP, myop, glass) {
  const b = beatOf(l, T5);
  if (myop) return { pieces: [], blur: blurOf(xs, screenAt(glass ? 18 : 17)) };
  if (b === 1 || b === 2) return eyeImage('ac-img', xs, 250, 1000 / (58.82 + dP));
  return eyeImage('ac-img', xs, Infinity);
}
const accSet = set('ac', (l) => {
  const b = beatOf(l, T5); const near = b === 1 || b === 2; const myop = b === 4;
  const u = near ? cl((l - T5[1] - 0.6) / 1.5, 0, 1) : 0; const dP = 4 * u; // dioptres added
  const thick = 0.09 * (1 + 10 * (dP / 58.82));
  const xs = screenAt(myop ? 18 : 17);
  const meet = XL + OB.MM * 17; const glass = myop && l > T5[4] + 1.7;
  const meet2 = glass ? xs : meet;
  const r = rays('ac-rays', [-0.16, 0, 0.16].map((dy) => [[XL - 0.9, AX + dy, Z], [XL, AX + dy, Z], [meet2, AX, Z], ...(xs > meet2 + 0.01 ? [[xs, AX - (dy * (xs - meet2)) / (meet2 - XL), Z]] : [])]), l, { n: 60 });
  const NP = V.EYE.nearCm.map(Number);
  return [
    floor('ac-floor'), ...obscura('ac-ob', xs, thick), r, ...accImage(l, xs, dP, myop, glass).pieces,
    ...(glass ? [{ id: 'ac-spec', kind: 'lens', material: 'glass', channel: 2, tint: '#d8eef6', pos: [XL - 0.35, AX, Z], rot: [0, Math.PI / 2, 0], radius: 0.2, thick: 0.03, g: 40, float: 'a spectacle lens held in front of the opening' }] : []),
    ...plotBoard('ac'), baseLine('ac-base'),
    ...(b >= 3 ? [bars('ac-np', NP.map((c) => 0.016 * c), { thick: 0.12, g: 60, material: 'thread', tint: '#e0b04a' })] : [bars('ac-pw', [58.82 / 40, (58.82 + dP) / 40], { thick: 0.16, g: 60, material: 'thread', tint: '#e0b04a' })]),
    say('ac-r0', b >= 3 ? (myop ? (glass ? `with ${V.EYE.glasses} D: sharp again` : `eye 18 mm: sharp only to ${V.EYE.far18} cm`) : `near points ${V.EYE.nearCm.join(', ')} cm`) : `power ${fmt(58.82 + dP, 2)} D  (+${fmt(dP, 2)})`, 0),
    say('ac-r1', near ? 'the lens rounds up: more power' : b >= 3 ? 'amplitudes 15, 10, 4, 1 D' : 'cornea two thirds, lens the rest', 1),
    ...slate('ac-pf', l, T5, [[0, 'cornea ≈ 43 D of ≈ 60 D'], [1, `1/0.017 = ${V.EYE.power} D`], [1, `1/0.25 + 1/0.017 = ${V.EYE.total25} D`], [2, 'focus at d:  add 1/d dioptres'], [3, 'near point = 100/A cm'], [4, `1/17 − 1/18 → ${V.EYE.far18} cm`], [4, `−1/0.306 = ${V.EYE.glasses} D`]], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('p', 'gold bars: power far, power now (D ÷ 40)', l, 1.0, 10.2),
  boardLab('n', 'gold bars: near points, 0 to 100 cm', l, 11.0, 17.0),
  objLab('th', 'lens thickening drawn 10 times larger', [-3.85, TOP + 0.05, OB.ZF + 0.55], l, 4.4, 10.2, 'gold'),
]);

// ================================================ inverted: the image upside down ============================================================
/** The person's image: a figure h tall (body to 0.33 of it, head above) 0.85 before the f = 0.55 lens, on the screen at dᵢ. */
export const personImage = () => { const d = drawn(); return silhouetteOn('iv-img', d.xi, d.xi, DR.di / DR.d, figureParts(DR.h)); };
const invSet = set('iv', (l) => {
  const b = beatOf(l, T4); const d = drawn();
  return [
    floor('iv-floor'), ...obscura('iv-ob', d.xi, 0.09), ...obFigure('iv-fg', d.xo, DR.h), rays('iv-rays', [d.paths[0]], l, { n: 80 }), ...personImage().pieces,
    ...viewer('iv-v', XL + 0.7, b >= 3 ? cl((l - T4[3] - 0.5) / 1.2, 0, 1) : 0, { alpha: win(l, T4[2] + 0.5, T4[2] + 1.2) }),
    say('iv-r0', `1.8 m at 10 m:  ${V.EYE.person} mm, head down`, 0),
    say('iv-r1', b >= 3 ? 'no one inside to look' : 'head up outside, head down inside', 1),
    ...slate('iv-pf', l, T4, [[0, 'h′ = −h · 17 mm / d'], [1, `1.8 × 17/10 = ${V.EYE.person} mm`], [2, 'up ↔ down, left ↔ right'], [3, 'which fibre fires, not where']], { h: 0.14 }),
  ];
}, (l) => [objLab('v', 'an inner viewer? there is none', [-3.85, TOP + 0.05, OB.ZF + 0.55], l, 11.0, 14.6, 'gold')]);

// ================================================ angle: the visual angle ===================================================================
const XS_A = XL + 1.3; const NEAR = { d: 0.45, h: 0.27 }; const FARP = { d: 0.9, h: 0.54 }; export const POST_T = 0.07;
/** One image for both posts: height h (XS − XL)/d, the same for the near small post and the far large one. */
export const postImage = () => silhouetteOn('an-img', XS_A, XS_A, (XS_A - XL) / NEAR.d, postParts(POST_T, NEAR.h));
export const ANGLE_POSTS = { NEAR, FARP, XS_A };
const angleSet = set('an', (l) => {
  const b = beatOf(l, T5);
  const post = (k, p) => [{ id: `an-post${k}`, kind: 'bar', material: 'wood', channel: 1, tint: POST_WOOD, a: [XL - p.d, AX, Z], b: [XL - p.d, AX + p.h, Z], thick: (POST_T * p.d) / NEAR.d, g: 12 },
    { id: `an-ped${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#6d655b', pos: [XL - p.d, TOP + (AX - TOP) / 2 + 0.05, Z], size: [0.1 + (POST_T * p.d) / NEAR.d, AX - TOP - 0.1, 0.1 + (POST_T * p.d) / NEAR.d], g: 20 }];
  const ray = (p) => [[XL - p.d, AX + p.h, Z], [XL, AX, Z], [XS_A, AX - (p.h * (XS_A - XL)) / p.d, Z]];
  const TA = 0.62; const bxA = (x) => 0.12 + x * 0.42;
  return [
    floor('an-floor'), ...obscura('an-ob', XS_A, 0.09), ...post('N', NEAR), ...post('F', FARP),
    rays('an-rays', [ray(NEAR), ...(b >= 4 ? [ray(FARP)] : [])], l, { n: 70 }), ...postImage().pieces,
    ...plotBoard('an'), baseLine('an-base'),
    ...(b <= 1 ? [curve('an-tri', [[[bxA(0), 0.9], [bxA(2), 0.9 + TA / 2], [bxA(2), 0.9 - TA / 2], [bxA(0), 0.9]], [[bxA(0), 0.9], [bxA(2), 0.9]]], { straight: true, material: 'chalk', thick: 0.008 }),
      curve('an-half', [[bxA(0), 0.9], [bxA(2), 0.9 + TA / 2]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.012 })]
      : [bars('an-deg', [Number(V.ANGLE.thumb), Number(V.ANGLE.moon)].map((x) => 0.7 * x), { thick: 0.14, g: 60, material: 'thread', tint: '#e0b04a' })]),
    say('an-r0', b >= 4 ? 'same angle h/d: same image' : b >= 2 ? `thumb ${V.ANGLE.thumbMm} mm, Moon ${V.ANGLE.moonMm} mm` : `thumb ${V.ANGLE.thumb}°, Moon ${V.ANGLE.moon}°`, 0),
    say('an-r1', b >= 4 ? `posts ${fmt(NEAR.h / NEAR.d, 1)} = ${fmt(FARP.h / FARP.d, 1)} of their distance` : 'the angle at the lens fixes the image', 1),
    ...slate('an-pf', l, T5, [[0, 'tan(θ/2) = (s/2)/d'], [0, 'θ = 2 atan(s/2d) ≈ s/d'], [1, `2 cm at 60 cm: ${V.ANGLE.thumb}°`], [2, `17 × π/180 = ${V.ANGLE.mmdeg} mm a degree`], [3, `${V.ANGLE.thumbMm} mm  and  ${V.ANGLE.moonMm} mm`], [4, 'any s/d alike: one image']], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('t', 'chalk: the angle θ at the eye; gold: half of it', l, 1.0, 6.8),
  boardLab('b', 'gold bars: thumb and Moon in degrees', l, 7.8, 17.0),
]);

// ================================================ mosaic: sampling and aliasing ==============================================================
const cyc = (cpd) => cpd / V.RATE; // cycles per tile spacing
/** The stripes (cycles per tile spacing) and the blur's contrast at moment l. */
export function mosaicAt(l) {
  const b = beatOf(l, T5);
  if (b === 0) return { f: cyc(30), m: 1, cpd: 30 };
  if (b === 1) return { f: 0.5, m: 1, cpd: E.nyquist(V.SPACING_MM) };
  if (b === 2) return l < T5[2] + 1.7 ? { f: cyc(80), m: 1, cpd: 80 } : { f: cyc(100), m: 1, cpd: 100 };
  if (b === 3) { const f = cyc(100); const u = cl((l - T5[3] - 0.5) / 1.0, 0, 1); return { f, m: 1 - u * (1 - Math.exp(-2 * (Math.PI * 0.5 * f) ** 2)), cpd: 100, frost: u }; }
  return { f: cyc(50), m: 1, cpd: 50 };
}
const mosaicSet = set('ms', (l) => {
  const b = beatOf(l, T5); const s = mosaicAt(l); const al = V.Fo.alias(s.cpd, V.RATE);
  const XS9 = (u) => 0.04 + u / 9.6; const YS = (v) => 0.45 + 0.9 * v;
  return [
    floor('ms-floor'), ...cloth('ms-cl', s.f), ...mosaic('ms-mo', (c, r) => shadeAt(c, r, s.f, s.m)), ...(s.frost ? [frost('ms-fr', { alpha: s.frost })] : []),
    ...plotBoard('ms'), baseLine('ms-base'),
    curve('ms-sig', range(121).map((i) => { const u = (9 * i) / 120; return [XS9(u), YS(0.5 + 0.5 * Math.cos(2 * Math.PI * s.f * u))]; }), { material: 'chalk', thick: 0.006 }),
    gold('ms-smp', range(10).map((c) => bP(XS9(c), YS(shadeAt(c, 0, s.f, s.m)), 1, 0.05)), { r: 0.035 }),
    say('ms-r0', `${fmt(s.cpd, 1)} a degree:  tiles show ${fmt(al, 1)}`, 0),
    say('ms-r1', s.frost ? 'frosted pane: the stripes wash out' : s.cpd > 60 ? 'false slow bands: the alias' : 'each tile averages what is before it', 1),
    ...slate('ms-pf', l, T5, [[0, `2.5 µm ÷ ${V.ANGLE.mmdeg} mm/° = ${V.MOSAIC.arcmin}′`], [0, `60/${V.MOSAIC.arcmin} = ${V.MOSAIC.rate} a degree`], [1, `half:  ${V.MOSAIC.nyq} cycles a degree`], [2, `|f − ${V.MOSAIC.rate}|:  ${V.MOSAIC.a80}, ${V.MOSAIC.a100}`], [3, 'optics cut contrast first'], [4, 'acuity 50 to 60: matched']], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('s', 'chalk: the stripes along a row; gold: the tiles', l, 1.0, 17.0),
  objLab('blur', 'our blur: a Gaussian half a tile wide', [-3.85, TOP + 0.05, 0.8], l, 11.4, 13.6, 'gold'),
]);

// ================================================ letters: what 20/20 means =================================================================
/** Coverage of a tile (col, row) by a Snellen E of five arcmin, strokes one arcmin, centred on the panel (5 × 5 samples). */
export function eCover(c, r) {
  const u = 1 / (V.ARCMIN); const W = 5 * u; const cx = 4.25; const cy = (MO.ROWS - 1) * 0.866 / 2;
  const x0 = c + (r % 2 ? 0.5 : 0) - cx + W / 2; const y0 = r * 0.866 - cy + W / 2; let n = 0;
  for (let i = 0; i < 5; i += 1) for (let j = 0; j < 5; j += 1) {
    const x = x0 + (i - 2) * (MO.W / 5); const y = y0 + (j - 2) * (MO.W / 5);
    if (x < 0 || x > W || y < 0 || y > W) continue;
    if (x <= u || (y <= u) || (y >= 2 * u && y <= 3 * u) || y >= 4 * u) n += 1;
  }
  return n / 25;
}
const lettersSet = set('lt', (l) => {
  const b = beatOf(l, T5); const f = cyc(30);
  const res = [1, ...V.LETTER.res.map(Number)];
  return [
    floor('lt-floor'), ...cloth('lt-cl', f), ...mosaic('lt-mo', b <= 1 || b >= 3 ? (c, r) => 1 - eCover(c, r) : (c, r) => shadeAt(c, r, f)),
    ...plotBoard('lt'), baseLine('lt-base'),
    ...(b >= 3 ? [bars('lt-res', res.map((x) => 1.5 * x), { thick: 0.14, g: 60, material: 'thread', tint: '#e0b04a' })]
      : [curve('lt-g', range(121).map((i) => { const u = (9 * i) / 120; return [0.04 + u / 9.6, 0.45 + 0.9 * (0.5 + 0.5 * Math.cos(2 * Math.PI * f * u))]; }), { material: 'chalk', thick: 0.006 }),
        gold('lt-smp', range(10).map((c) => bP(0.04 + c / 9.6, 0.45 + 0.9 * shadeAt(c, 0, f), 1, 0.05)), { r: 0.035 })]),
    say('lt-r0', b >= 3 ? `${V.LETTER.res.join(', ')} at 2, 5 and 10°` : `letter ${V.LETTER.h} mm, strokes ${V.LETTER.stroke} mm at 6 m`, 0),
    say('lt-r1', b === 2 ? '30 cycles a degree: tiles follow easily' : b >= 3 ? 'our form 1/(1 + E/0.75)' : 'a stroke spans two tiles', 1),
    ...slate('lt-pf', l, T5, [[0, `6000 · tan 5′ = ${V.LETTER.h} mm`], [1, `6000 · tan 1′ = ${V.LETTER.stroke} mm`], [1, 'stroke + gap = 2′:  30 a degree'], [2, `30 ÷ ${V.MOSAIC.nyq} = ${V.LETTER.half}`], [3, `1/(1 + E/0.75): ${V.LETTER.res.join(', ')}`], [4, 'ganglion cells set the limit']], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('g', 'chalk: 30 cycles a degree; gold: the tiles', l, 7.8, 10.2),
  boardLab('r', 'gold bars: resolution at 0, 2, 5, 10°', l, 11.0, 17.0),
  objLab('e', 'the letter as the tiles sample it', [-3.85, tileY(12) + 0.3, 0.4], l, 1.0, 6.8),
]);

export const SETS1 = { refract: refractSet, obscura: obscuraSet, focus: focusSet, accommodate: accSet, inverted: invSet, angle: angleSet, mosaic: mosaicSet, letters: lettersSet };
void T6; void clamp01; void T4;
