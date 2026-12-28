/**
 * Film rf22 (book cmrbf): its last seven scenes as sets for the shared dive kit (field, sombrero, best, contrast, spot, holes, coda)
 * and the hold "Find the best spot". The mound's height is the computed centre-surround weight, the light disk's edge stands at
 * the radius the scene names, the balance's pans carry the computed centre and surround catches and tilt by their difference, the
 * wax in the tubes stands at the shunting equilibrium, and the board plots the same functions.
 */
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, txt, rays, OB, obscura, obCandle, SB, mound, weigh, catches, dogW, MO, mosaic, veins, shadeAt } from './rf22-kit.js';
import { createDialHold } from '../../../dial-hold.js';
import { slate } from './rf07-sets.js';
import { T4, T5, T6 } from './rf22-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold, boardLab, objLab, drawn, candleImage } from './rf22-sets.js';
import * as V from './rf22-values.js';

const fmt = V.fmt; const E = V.E; const D = V.DOG;
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
const RX = (r) => 0.04 + r / 10.6; const RY = (R) => 0.35 + 1.9 * R; // the board: R(r) for r 0 … 10
const Rcurve = (id, r1, o = {}) => curve(id, range(81).map((i) => { const r = (r1 * i) / 80; return [RX(r), RY(E.dogDisk(r, 1, o.ss ?? 3, o.ks ?? 1))]; }), { material: o.material ?? 'thread', tint: o.tint ?? '#e0b04a', thick: o.thick ?? 0.012 });
const disk = (id, r, o = {}) => { const [c, s] = catches(r, o.ss ?? 3, o.ks ?? 1); return [...mound(`${id}-m`, r, o.ss ?? 3, o.lit ?? 1), ...weigh(`${id}-w`, c, s)]; };
/** The normalised two-dimensional Gaussian G(ρ; s). */
const G = (rho, s) => Math.exp(-(rho * rho) / (2 * s * s)) / (2 * Math.PI * s * s);
const moundLab = (id, s, l, a, b, tone = 'light') => objLab(id, s, [SB.X + 0.2, TOP + 1.25, 0.85], l, a, b, tone);

// ================================================ field: centre against surround ============================================================
const fieldSet = set('fd', (l) => {
  const b = beatOf(l, T5); const flood = b === 3; const r = b === 1 ? 1 : flood ? 8 : 0;
  const [c, s] = flood ? [1, 1] : catches(r);
  const WX = (rho) => 0.04 + rho / 8.6; const WY = (w) => 0.7 + 7 * w;
  return [
    floor('fd-floor'), ...mound('fd-m', r, 3, r > 0 ? 1 : 0), ...weigh('fd-w', c, s),
    ...plotBoard('fd'), baseLine('fd-base', { base: PB.base + 0.7 }),
    ...(b <= 3 ? [curve('fd-g1', range(61).map((i) => { const rho = (8 * i) / 60; return [WX(rho), WY(G(rho, 1))]; }), { material: 'chalk', thick: 0.006 }),
      curve('fd-g3', range(61).map((i) => { const rho = (8 * i) / 60; return [WX(rho), WY(-G(rho, 3))]; }), { material: 'chalk', thick: 0.006 }),
      curve('fd-w', range(61).map((i) => { const rho = (8 * i) / 60; return [WX(rho), WY(dogW(rho))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 })]
      : [curve('fd-gain', range(61).map((i) => { const k = (2.4 * i) / 60; return [0.04 + k / 2.5, 0.35 + 1.9 * V.Fo.dogResponse(k, 1, 3)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 })]),
    say('fd-r0', flood ? `uniform light:  R = ${fmt(E.dogDisk(Infinity, 1, 3), 3)}` : r ? `centre lit, r = 1:  R = ${fmt(E.dogDisk(1, 1, 3), 4)}` : 'height: the weight w(ρ)', 0),
    say('fd-r1', flood ? 'both pans full: level' : b === 4 ? 'zero at k = 0, a peak, then a fall' : 'centre raised, moat sunk', 1),
    ...slate('fd-pf', l, T5, [[0, 'R = Σ w(x, y) L(x, y)'], [1, 'centre +,  surround −'], [2, 'G(ρ; s) = e^(−ρ²/2s²)/(2πs²)'], [2, 'w = G(ρ; σc) − G(ρ; σs)'], [3, '∫ G = 1:  uniform L gives L(1 − 1) = 0'], [4, 'zero gain at frequency 0']], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('w', 'chalk: the two Gaussians; gold: their difference', l, 1.0, 13.6),
  boardLab('g', 'gold: the gain against spatial frequency k', l, 14.4, 17.0),
  moundLab('moat', 'blue moat: drawn 10 times deeper', l, 1.0, 6.8, 'gold'),
  objLab('pans', 'pans: centre catch, moat catch', [-3.5, SB.BY + 0.55, SB.BZ + 0.3], l, 4.4, 13.6),
]);

// ================================================ sombrero: the disk response ================================================================
/** The disk radius at moment l: growing, then 1, 6 and 10 in turn, then back to the best. */
export function sombreroR(l) {
  const b = beatOf(l, T6);
  if (b <= 3) return cl((l - 0.6) * 0.25, 0, 3.4);
  if (b === 4) { const u = l - T6[4]; return u < 1.1 ? 1 : u < 2.2 ? 6 : 10; }
  return Math.max(D.best * 1, 10 - (l - T6[5]) * 4);
}
const sombreroSet = set('so', (l) => {
  const b = beatOf(l, T6); const r = sombreroR(l); const R = E.dogDisk(r, 1, 3);
  return [
    floor('so-floor'), ...disk('so', r),
    ...plotBoard('so'), baseLine('so-base'), Rcurve('so-R', Math.min(10, b >= 4 ? 10 : r)),
    ...(b >= 4 ? [gold('so-pts', [1, 6, 10].map((x) => bP(RX(x), RY(E.dogDisk(x, 1, 3)), 1, 0.05)), { r: 0.035 })] : []),
    gold('so-now', [bP(RX(Math.min(r, 10)), RY(R), 1, 0.06)], { r: 0.045 }),
    say('so-r0', `r = ${fmt(r, 2)}:  R = ${fmt(R, 4)}`, 0),
    say('so-r1', `centre ${fmt(catches(r)[0], 3)} against moat ${fmt(catches(r)[1], 3)}`, 1),
    ...slate('so-pf', l, T6, [[0, 'a disk of radius r, unit light'], [1, '∫₀ʳ e^(−ρ²/2s²)/(2πs²) · 2πρ dρ'], [2, 'u = ρ²/2s²,  du = ρ dρ/s²'], [2, '= 1 − e^(−r²/2s²)'], [3, 'R = e^(−r²/2σs²) − e^(−r²/2σc²)'], [4, `1: ${D.at[0]};  6: ${D.at[1]};  10: ${D.at[2]}`], [5, '0 at both ends, > 0 between']], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('R', 'gold: the response R against r, 0 to 10', l, 1.0, 20.4),
  moundLab('ring', 'gold ring: the light disk\'s edge', l, 1.0, 6.8),
  moundLab('brk', 'sand weighs no less than nothing: the moat\'s sand goes to the other pan', l, 7.8, 13.6, 'gold'),
]);

// ================================================ best: the best radius ====================================================================
const dR = (r, ss = 3) => r * Math.exp(-(r * r) / 2) - (r / (ss * ss)) * Math.exp(-(r * r) / (2 * ss * ss));
const bestSet = set('bt', (l) => {
  const b = beatOf(l, T6); const weak = b >= 5; const ks = weak ? 0.8 : 1; const r = E.dogBestRadius(1, 3, ks);
  return [
    floor('bt-floor'), ...disk('bt', r, { ks }),
    ...plotBoard('bt'), baseLine('bt-base'), Rcurve('bt-R', 10),
    ...(b <= 2 ? [curve('bt-dR', range(81).map((i) => { const x = (10 * i) / 80; return [RX(x), RY(0.5 * dR(x))]; }), { material: 'chalk', thick: 0.007 })] : []),
    ...(b === 3 ? [gold('bt-scan', range(9).map((i) => { const x = D.best - 0.8 + 0.2 * i; return bP(RX(x), RY(E.dogDisk(x, 1, 3)), 1, 0.05); }), { r: 0.025 })] : []),
    ...(b === 4 ? [curve('bt-g17', range(61).map((i) => { const k = (3.33 * i) / 60; return [RX(3 * k), RY(V.Fo.dogResponse(k, 1, 3))]; }), { material: 'chalk', thick: 0.006 })] : []),
    ...(weak ? [Rcurve('bt-W', 10, { ks: 0.8, material: 'chalk', thick: 0.008 })] : []),
    curve('bt-at', [[RX(r), 0.35], [RX(r), RY(E.dogDisk(r, 1, 3, ks))]], { straight: true, material: 'brass', thick: 0.006 }),
    gold('bt-now', [bP(RX(r), RY(E.dogDisk(r, 1, 3, ks)), 1, 0.06)], { r: 0.045 }),
    say('bt-r0', `r = ${fmt(r, 4)}:  R = ${fmt(E.dogDisk(r, 1, 3, ks), 3)}`, 0),
    say('bt-r1', weak ? `surround weight 0.8:  even light ${D.weakFlat}` : 'the balance at its steepest tilt', 1),
    ...slate('bt-pf', l, T6, [[0, 'dR/dr = 0:'], [0, 'e^(−r²/2σc²)/σc² = e^(−r²/2σs²)/σs²'], [1, 'ln(σs²/σc²) = r²(σs² − σc²)/(2σc²σs²)'], [2, `r² = (18/8) ln 9 = ${D.r2}`], [3, `r = ${D.best}:  R = ${D.peak};  scan ${D.scan}`], [4, `R(3k) = gain(k):  3 × ${D.k17}`], [5, `0.8:  ${D.weak},  ${D.weakPeak},  ${D.weakFlat}`]], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('d', 'gold: R; chalk: half its slope dR/dr', l, 1.0, 10.2),
  boardLab('s', 'gold dots: a scan around the best radius', l, 11.0, 13.6),
  boardLab('k', 'chalk: rf17\'s gain at k drawn at r = 3k: the same curve', l, 14.4, 17.0),
  boardLab('w', 'chalk: the response with surround weight 0.8', l, 17.8, 20.4),
  moundLab('rim', 'the moat begins exactly at the best radius', l, 7.8, 13.6),
]);

// ================================================ contrast: ratios, not light =============================================================
const JX = [-5.1, -4.4, -3.7]; const JZ = -0.15;
const contrastSet = set('ct', (l) => {
  const b = beatOf(l, T5); const jars = b >= 1 && b <= 3; const k = b === 1 ? 0 : b === 2 ? (l < T5[2] + 1.7 ? 1 : 2) : 2;
  const scale = [1, 10, 100][k]; const x = V.Sh.equilibrium([1, 2, 1].map((v) => v * scale), { A: 1, B: 1 }).x;
  const pieces = [];
  if (jars) {
    JX.forEach((jx, i) => {
      const H = 2.4 * x[i];
      pieces.push({ id: `ct-j${i}-tube`, kind: 'lathe', material: 'glass', channel: 2, tint: '#cfe3ea', pos: [jx, TOP, JZ], profile: [[0, 0], [0.17, 0], [0.17, 1.35], [0.155, 1.35], [0.155, 0.03], [0, 0.03]], g: 70 },
        ...(H > 0.01 ? [{ id: `ct-j${i}-wax`, kind: 'lathe', material: 'wax', channel: 3, tint: '#e8b54a', pos: [jx, TOP + 0.031, JZ], profile: [[0, 0], [0.15, 0], [0.15, H], [0, H]], g: 40, float: 'wax standing in the tube' }] : []),
        { id: `ct-in${i}`, kind: 'cloud', material: 'light', body: false, g: 24 * [1, 2, 1][i], k: 0.4 + 0.3 * k, points: (j) => [jx + 0.18 * (Math.sin(j * 2.1) * 0.7), TOP + 1.65 + 0.35 * ((j * 0.37) % 1), JZ + 0.18 * Math.cos(j * 1.3) * 0.7] });
    });
  } else {
    const c = b === 0 ? 1 + 2 * cl((l - 1) / 2.5, 0, 1) : 1; const r = D.best * 1;
    const [cc, ss] = catches(r).map((v) => v * c);
    pieces.push(...mound('ct-m', b === 4 ? 1.2 : r, 3, 1), ...weigh('ct-w', b === 4 ? catches(1.2)[0] : cc, b === 4 ? catches(1.2)[1] : ss));
  }
  const onOff = [Math.max(0, E.dogDisk(1.2, 1, 3)), 0, 0, Math.max(0, E.dogDisk(1.2, 1, 3))];
  return [
    floor('ct-floor'), ...pieces,
    ...plotBoard('ct'), baseLine('ct-base'),
    ...(jars ? [bars('ct-x', x.map((v) => 2.4 * v), { thick: 0.16, g: 60, material: 'thread', tint: '#e0b04a' })]
      : b === 4 ? [bars('ct-oo', onOff.map((v) => 2.0 * v + 0.004), { thick: 0.12, g: 60, material: 'thread', tint: '#e0b04a' })] : [bars('ct-lin', [1, 2, 3].map((c) => 1.6 * c * Number(D.peak) / 3), { thick: 0.16, g: 60, material: 'thread', tint: '#e0b04a' })]),
    say('ct-r0', jars ? `inputs × ${scale}:  ${V.vec(x, 3)}` : b === 4 ? `light spot: on ${fmt(onOff[0], 3)}, off 0` : `light × ${fmt(b === 0 ? 1 + 2 * cl((l - 1) / 2.5, 0, 1) : 1, 2)}:  R × the same`, 0),
    say('ct-r1', jars ? `the middle tube: ${fmt(x[1], 3)} of the ceiling` : b === 4 ? 'a dark spot: off fires, on is silent' : 'both pans grow alike', 1),
    ...slate('ct-pf', l, T5, [[0, 'Σ w (c L) = c Σ w L'], [1, 'xᵢ = B Iᵢ/(A + Σ I)'], [1, `1, 2, 1:  ${V.CONTRAST.x[0]}`], [2, `× 10:  ${V.CONTRAST.x[1]}`], [2, `× 100:  ${V.CONTRAST.x[2]}`], [3, 'ratios kept, level lost'], [4, 'on = max(0, R),  off = max(0, −R)']], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('lin', 'gold bars: R at light ×1, ×2, ×3', l, 1.0, 3.6),
  boardLab('x', 'gold bars: the three tubes\' levels', l, 4.4, 13.6),
  boardLab('oo', 'gold bars: on, off for a light spot; on, off for a dark one', l, 14.4, 17.0),
  objLab('jar', 'each tube\'s wax: its cell\'s activity', [-3.85, TOP + 2.2, 0.5], l, 4.4, 13.6),
]);

// ================================================ spot: the hold ============================================================================
export const START = Object.freeze({ r: 1, ss: 3 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'r', label: 'radius of the light disk', min: 0.2, max: 8, step: 0.01 }),
  Object.freeze({ id: 'ss', label: 'surround width σs (σc = 1)', min: 1.5, max: 5, step: 0.1 }),
]);
const snap = (v, d) => Math.min(d.max, Math.max(d.min, Math.round(v / d.step) * d.step));
/** The dialled disk (pure): its response, the best radius for the dialled surround and how far the disk is from it. */
export const readings = (state) => { const r = snap(state.r ?? START.r, DIALS[0]); const ss = snap(state.ss ?? START.ss, DIALS[1]); const best = E.dogBestRadius(1, ss); return { r, ss, best, R: E.dogDisk(r, 1, ss), top: E.dogDisk(best, 1, ss), off: Math.abs(r - best) / best }; };
export function judge(state) {
  const m = readings(state);
  if (m.off <= 0.01) return { won: true, say: `Radius ${fmt(m.r, 2)} against the best ${fmt(m.best, 4)}: the response ${fmt(m.R, 3)} is the largest this field gives.` };
  return { won: false, say: `Radius ${fmt(m.r, 2)} gives ${fmt(m.R, 3)}; ${m.r < m.best ? 'widen the disk' : 'narrow the disk'}: the best is ${fmt(100 * m.off, 1)} percent away.` };
}
export const readout = (state) => { const m = readings(state); return `radius ${fmt(m.r, 2)}, surround ${fmt(m.ss, 1)}: response ${fmt(m.R, 3)} of at most ${fmt(m.top, 3)}.`; };
export function createHold(host, opts) { return createDialHold(host, { ...opts, hold: { ...opts.hold, judge, readout } }); }
/** The mound at the dialled surround, the disk at the dialled radius, the balance, and the board's curve with the dialled point. */
export function holdLayout(state) {
  const m = readings(state);
  return [
    floor('sp-floor'), ...disk('sp', m.r, { ss: m.ss }),
    ...plotBoard('sp'), baseLine('sp-base'), Rcurve('sp-R', 10, { ss: m.ss }),
    gold('sp-now', [bP(RX(m.r), RY(m.R), 1, 0.06)], { r: 0.045 }),
    txt('sp-l', `response ${fmt(m.R, 3)}`, [PB.x0 + PB.w / 2, PB.base - 0.18, 0.0], { h: 0.13, ink: 'gold', align: 'center' }),
  ];
}
const spotSet = set('sp', () => holdLayout(START));

// ================================================ holes: the faults beneath the picture ====================================================
const NR = (I, s) => E.nakaRushton(I, s);
const LX = (lg) => 0.04 + (lg + 2) / 6.4; // log₁₀ I from −2 to 4
const blind = (c, r) => (c - 6.5) ** 2 + ((r - 6) * 0.866) ** 2 < 2.2;
const holesSet = set('ho', (l) => {
  const b = beatOf(l, T5); const I = b === 2 ? (l < T5[2] + 1.7 ? 1 : 10) : 1;
  const val = b === 2 || b === 3 ? (c, r) => 0.15 + 0.85 * NR(I * (0.6 + 0.8 * shadeAt(c, r, 0.12)), 1) : (c, r) => shadeAt(c, r, 0.12);
  return [
    floor('ho-floor'), ...mosaic('ho-mo', val, b >= 4 ? { skip: blind } : {}), ...(b >= 4 ? [veins('ho-vn')] : []),
    ...plotBoard('ho'), baseLine('ho-base'),
    ...(b >= 2 ? [curve('ho-s1', range(61).map((i) => { const lg = -2 + (6 * i) / 60; return [LX(lg), 0.3 + 1.5 * NR(10 ** lg, 1)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
      ...(b >= 3 ? [curve('ho-s100', range(61).map((i) => { const lg = -2 + (6 * i) / 60; return [LX(lg), 0.3 + 1.5 * NR(10 ** lg, 100)]; }), { material: 'chalk', thick: 0.008 })] : []),
      gold('ho-pts', [[1, 1], [10, 1]].map(([x, s]) => bP(LX(Math.log10(x)), 0.3 + 1.5 * NR(x, s), 1, 0.05)), { r: 0.035 })] : []),
    say('ho-r0', b === 2 ? `light ${I}:  R = ${fmt(NR(I, 1), 3)}` : b === 3 ? `σ = 100:  light 100 gives ${fmt(NR(100, 100), 3)}` : b >= 4 ? 'a hole and veins across the tiles' : 'a cone: one number, its catch', 0),
    say('ho-r1', b === 3 ? 'the same curve, slid two decades' : b >= 4 ? 'the dives look at each' : 'the tiles: catches of the picture', 1),
    ...slate('ho-pf', l, T5, [[0, 'colour, range, holes'], [1, 'one catch: I × S(λ)'], [2, 'R = I/(I + σ)'], [2, `1: ${V.PHOTO.nr[0]};  10: ${V.PHOTO.nr[1]}`], [3, `0.1 → 0.9 over ×${V.PHOTO.factor}: ${V.PHOTO.dec} decades`], [4, 'optic disc;  veins in front']], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('s', 'gold: σ = 1; chalk: σ = 100; R against log I', l, 7.8, 13.6),
  objLab('bs', 'the blind patch and the veins', [-3.85, TOP + 2.3, 0.5], l, 14.4, 17.0, 'gold'),
]);

// ================================================ coda =======================================================================================
const codaSet = set('cd', (l) => {
  const d = drawn();
  return [floor('cd-floor'), ...obscura('cd-ob', d.xi, 0.09), ...obCandle('cd-cd', d.xo, V.DRAW.h), rays('cd-rays', d.paths, l), ...candleImage('cd-img', d.xi, V.DRAW.d, V.DRAW.f, V.DRAW.h).pieces, say('cd-r0', 'not a picture, but contrast, in jumps', 0)];
});

export const SETS2 = { field: fieldSet, sombrero: sombreroSet, best: bestSet, contrast: contrastSet, spot: spotSet, holes: holesSet, coda: codaSet };
void T4; void win; void OB; void SB; void lab;
