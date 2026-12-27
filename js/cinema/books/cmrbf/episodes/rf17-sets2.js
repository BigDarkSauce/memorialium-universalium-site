/**
 * Film rf17 (book cmrbf): its last six scenes as sets for the shared dive kit (stencil, average, dog, tune, chord, coda) and
 * the hold "Tune the receptive field". The mercury columns stand at the convolution of the drawn row with the drawn stencil;
 * the stencil's windows are the drawn kernel's weights; the board's curves are the computed responses; the bells ring by the
 * computed coefficients of the square wave.
 */
import { set, lab, win, floor, TOP, range, clamp01, plotBoard, curve, bars, baseLine, PB, bP, bench, inkMarks, inkStripes, stencil, benchColumn, RB,
  beam, bellAt, bellX, mallet, fence, banner, picketX, PF } from './rf17-kit.js';
import { slate } from './rf07-sets.js';
import { T4, T5, T6 } from './rf17-play.js';
import { beatOf, go } from './rf14-sets.js';
import { say, trace, zero } from './rf17-sets.js';
import * as V from './rf17-values.js';

const F = V.F; const R = V.R; const fmt = V.fmt;
const conv = F.convolve;

// ================================================ stencil: convolution ================================================================
const D = 0.38; const X0 = -5.15;
const inX = (i) => X0 + (i + 1) * D; const outX = (n) => X0 + n * D;
const KW = [[-D, V.KER[2] / 2], [0, V.KER[1] / 2], [D, V.KER[0] / 2]]; // windows over inputs n − 2, n − 1, n: weights k₂, k₁, k₀ (height = weight/2)
const stencilSet = set('sn', (l) => {
  const b = beatOf(l, T6); const pos = b <= 1 ? 6 * go(l, 0.8, 9.0) : b === 4 ? 1 + 3 * go(l, T6[4] + 0.2, 2.6) : 6;
  const shown = b <= 1 ? Math.floor(pos + 0.5) : 6;
  return [
    floor('sn-floor'), ...bench('sn-b'), ...inkMarks('sn-ink', V.ROW.map((_, i) => inX(i)), V.ROW),
    ...stencil('sn-st', outX(pos), KW, 0.24),
    ...V.STENCIL.outV.flatMap((y, n) => (n <= shown ? benchColumn(`sn-c${n}`, outX(n), 0.5 + 0.22 * y) : [])),
    say('sn-r0', `position ${Math.round(pos)}: ${V.STENCIL.out[Math.min(6, Math.round(pos))]}`, 0),
    say('sn-r1', b >= 2 ? `outputs ${V.STENCIL.out.join(', ')}` : 'clear glass: +2;  smoked: −1', 1),
    ...slate('sn-pf', l, T6, [[0, 'yₙ = Σⱼ kⱼ xₙ₋ⱼ'], [1, 'k = (−1, 2, −1)'], [2, `y = ${V.STENCIL.out.join(', ')}`], [3, `length 5 + 3 − 1 = ${V.STENCIL.len}`], [4, 'flat run: −1 + 2 − 1 = 0'], [5, 'Y = X K, bin by bin'], [5, `bin 1: ${V.STENCIL.y1} = ${V.STENCIL.s1k1}`], [5, `bin 2: ${V.STENCIL.y2} = ${V.STENCIL.s2k2}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('cols', 'mercury above or below the brass ring: the sum', [-3.9, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('edge', 'the columns rise and dip only at the edges', [-3.9, TOP + 0.05, 1.05], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

// ================================================ average: three equal windows ===========================================================
const NA = 13; const DA = 0.22; const XA = -5.2; const ax = (i) => XA + DA * i;
const rowOf = (f) => range(NA).map((i) => 0.5 + 0.5 * Math.cos(2 * Math.PI * f * i));
const avgF = (l) => { const b = beatOf(l, T5); if (b === 3) return V.MA_F[Math.min(3, Math.floor((l - T5[3]) / 0.85))]; return b >= 4 ? 0.5 : 0.2; };
const gainPts = range(101).map((i) => { const f = 0.5 * i / 100; return [i / 100, 1.6 * F.movingAverageGain(3, f)]; });
const averageSet = set('av', (l) => {
  const b = beatOf(l, T5); const f = avgF(l); const row = rowOf(f); const y = conv(row, [1 / 3, 1 / 3, 1 / 3]);
  const fi = V.MA_F.indexOf(f);
  return [
    floor('av-floor'), ...bench('av-b'), ...inkMarks('av-ink', range(NA).map(ax), row, 0.19),
    ...stencil('av-st', ax(6), [[-DA, 0.5], [0, 0.5], [DA, 0.5]], 0.17),
    ...range(NA).flatMap((i) => benchColumn(`av-c${i}`, ax(i), 0.15 + 0.7 * y[i], { r: 0.065 })),
    ...plotBoard('av'), baseLine('av-base'), curve('av-gain', gainPts, { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 3 ? [{ id: 'av-at', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: V.MA_F.slice(0, b >= 4 ? 4 : fi + 1).map((q, k) => bP(q / 0.5, 1.6 * V.AVG.gainV[k], 1, 0.05)), radius: 0.04, g: 48 }] : []),
    say('av-r0', `f = ${f === 1 / 3 ? '1/3' : fmt(f, 1)} a sample: gain ${V.AVG.gain[fi]}`, 0),
    say('av-r1', 'columns swing about the mean ring', 1),
    ...slate('av-pf', l, T5, [[0, 'H(f): output size / input size'], [1, 'y = (xₙ₋₁ + xₙ + xₙ₊₁)/3'], [2, 'H = (e⁻ⁱᶿ + 1 + eⁱᶿ)/3,  θ = 2πf'], [2, '|H| = |sin 3πf / (3 sin πf)|'], [3, `${V.AVG.gain.join(', ')}`], [4, 'a low-pass with a far lobe']], { h: 0.15 }),
  ];
}, (l) => [
  lab('swing', 'mercury swings about the brass ring at the mean', [-3.9, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
  lab('curve', 'gold: the gain at f from 0 to 0.5', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
]);

// ================================================ dog: the centre-surround stencil ==========================================================
const SU = 0.08; // world units per unit of the kernel
const DOGCX = -3.9;
const ker = R.dogKernel(1, 3, 1, 15); const kmax = ker[15];
const dogWins = (k) => k.map((w, i) => [(i - (k.length - 1) / 2) * SU, w / kmax]);
const gratingOf = (k) => (x) => 0.5 + 0.5 * Math.cos((k * (x - DOGCX)) / SU);
const XS4 = [-5.1, -4.5, -3.3, -2.7];
const dogRespPts = range(121).map((i) => { const k = (3 * i) / 120; return [i / 120, 0.15 + 2.0 * F.dogResponse(k, 1, 3)]; });
const dogK = (l) => { const b = beatOf(l, T6); if (b === 2) return l < T6[2] + 1.7 ? 0 : 0.1; if (b === 3) return V.DOG.peakV; if (b === 4) return 2; return b === 5 ? null : V.DOG.peakV; };
const edgeRow = (x) => (x < DOGCX ? 0.15 : 0.85); const speckRow = (x) => (Math.abs(x - DOGCX) < 0.03 ? 0.95 : 0.15);
const dogSet = set('dg', (l) => {
  const b = beatOf(l, T6); const k = dogK(l);
  const seen = b >= 4 ? 4 : b === 3 ? 3 : b === 2 ? (l < T6[2] + 1.7 ? 1 : 2) : 0;
  const row = b === 5 ? (l < T6[5] + 1.7 ? edgeRow : speckRow) : gratingOf(k);
  return [
    floor('dg-floor'), ...bench('dg-b'), ...inkStripes('dg-gr', -5.35, -2.45, 110, row),
    ...stencil('dg-st', DOGCX, dogWins(ker), 0.065),
    ...(b <= 4 ? XS4.slice(0, seen).flatMap((x, i) => benchColumn(`dg-c${i}`, x, 0.1 + 1.2 * V.DOG.gainsV[i], { zero: 0.1 })) : [
      ...benchColumn('dg-ce', XS4[0], 0.1 + 3 * V.DOG.edgeV, { zero: 0.1 }), ...benchColumn('dg-cs', XS4[3], 0.1 + 3 * V.DOG.speckV, { zero: 0.1 })]),
    ...plotBoard('dg'), baseLine('dg-base'), curve('dg-zero', [[0, 0.15], [1, 0.15]], { straight: true, thick: 0.005 }),
    curve('dg-resp', dogRespPts, { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 3 ? [{ id: 'dg-pk', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [bP(V.DOG.peakV / 3, 0.15 + 2.0 * V.DOG.gainsV[2], 1, 0.05)], radius: 0.045, g: 14 }] : []),
    say('dg-r0', b === 5 ? `edge ${V.DOG.edge};  speck ${V.DOG.speck}` : k === null ? '' : `stripes k = ${fmt(k, k === V.DOG.peakV ? 4 : 1)}: gain ${fmt(F.dogResponse(k, 1, 3), 4)}`, 0),
    say('dg-r1', b === 5 ? 'columns ×3: much the same' : 'columns: k = 0, 0.1, 0.7412, 2', 1),
    ...slate('dg-pf', l, T6, [[0, 'centre width 1, surround 3'], [1, 'R(k) = exp(−k²/2) − exp(−9k²/2)'], [2, `R(0) = 1 − 1 = ${V.DOG.at0}`], [3, 'R′ = 0:  k² = 2 ln 9 / 8'], [3, `k = ${V.DOG.peak},  R = ${V.DOG.gainPeak}`], [4, `R(2) = ${V.DOG.at2}`], [5, 'edge or speck: one number']], { h: 0.15 }),
  ];
}, (l) => [
  lab('stencil', 'clear windows: the centre; smoked: the surround', [-3.9, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('speck', 'a speck answers as strongly as an edge', [-3.9, TOP + 0.05, 1.05], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 20.6, 20.9) }),
]);

// ================================================ tune: the hold ==================================================================================
export const START = Object.freeze({ sc: 1, ss: 3, w: 0.8 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'sc', label: 'the centre\'s width', min: 0.5, max: 3, step: 0.05 }),
  Object.freeze({ id: 'ss', label: 'the surround\'s width', min: 1, max: 9, step: 0.1 }),
  Object.freeze({ id: 'w', label: 'the surround\'s weight', min: 0.5, max: 1.5, step: 0.05 }),
]);
const snap = (v, lo, hi, st) => Math.min(hi, Math.max(lo, Math.round(v / st) * st));
const readS = (s) => ({ sc: snap(s.sc ?? START.sc, 0.5, 3, 0.05), ss: snap(s.ss ?? START.ss, 1, 9, 0.1), w: snap(s.w ?? START.w, 0.5, 1.5, 0.05) });
const HK = range(9).map((i) => 0.25 * i); // the gratings under the columns: k = 0, 0.25 … 2
export const readings = (state) => {
  const r = readS(state); const resp = (k) => R.dogWeighted(k, r.sc, r.ss, r.w); const pk = R.peakSearch(resp, 0, 4);
  return { ...r, at0: resp(0), peak: pk.at, gain: pk.value, cols: HK.map(resp), balanced: Math.abs(r.w - 1) < 1e-9 };
};
/** Won when the field is balanced (weight 1: silent to uniform light) and answers best at k = 0.5 (within 0.01). */
export function judge(state) {
  const m = readings(state);
  if (m.ss <= m.sc) return { won: false, say: 'The surround must be wider than the centre.' };
  if (m.balanced && Math.abs(m.peak - 0.5) <= 0.01) return { won: true, say: `Balanced, best at k = ${fmt(m.peak, 4)}: uniform light gives 0 and stripes at 0.5 win.` };
  if (!m.balanced) return { won: false, say: `Uniform light gives ${fmt(m.at0, 4)}: set the surround's weight to 1.` };
  return { won: false, say: `Balanced, but best at k = ${fmt(m.peak, 4)}: ${m.peak > 0.5 ? 'widen' : 'narrow'} the field.` };
}
export const readout = (state) => { const m = readings(state); return `centre ${fmt(m.sc, 2)}, surround ${fmt(m.ss, 1)}, weight ${fmt(m.w, 2)}: uniform ${fmt(m.at0, 4)}, best k ${fmt(m.peak, 4)}, gain ${fmt(m.gain, 4)}.`; };
const HX = range(9).map((i) => -5.2 + 0.33 * i);
const HSU = 0.05; const HM = 24;
/** The parts the dials move: the stencil drawn from the dialled kernel, nine gratings' columns, the response on the board. */
export function holdLayout(state, prev, mix = 1) {
  const m = readings(state); const pm = prev ? readings(prev) : m; const u = clamp01(mix);
  const cols = m.cols.map((v, i) => pm.cols[i] + (v - pm.cols[i]) * u);
  const k = R.dogKernel(m.sc, m.ss, m.w, HM); const km = Math.max(...k.map(Math.abs));
  const pts = range(121).map((i) => { const q = (2 * i) / 120; return [i / 120, 0.9 + 1.0 * R.dogWeighted(q, m.sc, m.ss, m.w)]; });
  return [
    floor('tn-floor'), ...bench('tn-b'), ...inkStripes('tn-gr', -5.35, -2.45, 60, (x) => 0.5 + 0.5 * Math.cos((0.5 * (x + 3.9)) / HSU)),
    ...stencil('tn-st', -3.9, k.map((w, i) => [(i - HM) * HSU, w / km]), 0.04),
    ...HX.flatMap((x, i) => benchColumn(`tn-c${i}`, x, 0.5 + 0.55 * cols[i], { r: 0.06 })),
    ...plotBoard('tn'), baseLine('tn-base'), zero('tn-zero'),
    curve('tn-half', [[0.25, 0.05], [0.25, 1.75]], { straight: true, material: 'brass', thick: 0.006 }),
    curve('tn-resp', pts, { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
  ];
}
const tuneSet = set('tn', () => holdLayout(START, null, 1), (l) => [
  lab('cols', 'columns: stripes of k = 0, 0.25 … 2', [-3.9, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
]);

// ================================================ chord: the spectrum on bells =====================================================================
const chordWave = (x) => F.partialSquare(2 * Math.PI * 1.5 * x, 7) / 1.3;
const bellsRow = (id, l, on) => [
  ...beam(`${id}-bm`, 8), ...mallet(`${id}-ml`, on ? clamp01(1 - go(l, 4.0, 0.3)) : 1),
  ...range(8).flatMap((i) => bellAt(`${id}-b${i}`, bellX(i), on ? V.CHORD.bells[i] / V.CHORD.bells[0] : 0, on ? 0.04 * (V.CHORD.bells[i] / V.CHORD.bells[0]) * Math.sin(7 * l + i) : 0)),
];
const chordSet = set('cr', (l) => {
  const b = beatOf(l, T6);
  return [
    floor('cr-floor'), ...bellsRow('cr', l, b >= 1),
    ...plotBoard('cr'), baseLine('cr-base'),
    ...(b <= 2 ? [zero('cr-zero'), trace('cr-wave', chordWave)] : b === 3 ? [bars('cr-spec', V.CHORD.bells.map((v) => 1.25 * v), { thick: 0.09, g: 100 })]
      : [bars('cr-pow', [1, 0, 3, 0, 5, 0, 7, 0].map((k) => (k ? 1.8 * V.CHORD.sharesV[(k - 1) / 2] : 0)), { thick: 0.09, g: 100, material: 'thread', tint: '#e0b04a' })]),
    say('cr-r0', b >= 4 ? `power shares, four bells: ${V.CHORD.sum4}` : b >= 2 ? 'odd bells ring; even bells rest' : 'one chord: harmonics 1, 3, 5, 7', 0),
    say('cr-r1', b >= 4 ? `the rest in higher bells, to ${V.CHORD.power}` : b >= 3 ? 'bars: the spectrum, 4/(πk)' : 'bells tuned to f, 2f … 8f', 1),
    ...slate('cr-pf', l, T6, [[2, 'Xₖ = Σₙ xₙ e⁻ⁱᶿ,  θ = 2πkn/N'], [3, 'bₖ = 4/(πk), k odd'], [4, 'mean of f² = Σ bₖ²/2'], [4, `${V.CHORD.shares.join(' + ')} …`], [4, `four bells: ${V.CHORD.sum4};  all: ${V.CHORD.power}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('bells', 'cast bells hung dead from a beam', [-3.85, TOP + 0.05, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) }),
  lab('dives', 'Go deeper: the bells in detail; sampling and aliasing', [-3.85, TOP + 0.05, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 20.6, 20.9) }),
]);

// ================================================ glimpse: sampling, aliasing, the window trade ======================================================
const GSP = picketX(1) - picketX(0);
const GCX = (PF.x0 + PF.x1) / 2;
const gStripes = (ratio, l) => (x) => 0.5 + 0.5 * Math.sin((2 * Math.PI * ratio * (x - 0.12 * l)) / GSP);
const gGabor = (x) => 0.5 + 0.48 * Math.exp(-((x - GCX) ** 2) / (2 * 0.42 * 0.42)) * Math.cos((2 * Math.PI * (x - GCX)) / 0.32);
const glimpseSet = set('gl', (l) => {
  const b = beatOf(l, T5); const ratio = b <= 1 ? 0.2 : 0.9; const gaps = range(PF.n - 1).map((i) => (picketX(i) + picketX(i + 1)) / 2); const v = gStripes(ratio, l);
  const gauss = (s) => range(121).map((i) => { const t = -4 + (8 * i) / 120; return [i / 120, 0.2 + 1.4 * Math.exp(-(t * t) / (2 * s * s))]; });
  return [
    floor('gl-floor'), ...banner('gl-bn', b >= 4 ? gGabor : v, 80), ...(b <= 2 ? fence('gl-fc') : []),
    ...plotBoard('gl'), baseLine('gl-base'),
    ...(b <= 2 ? [{ id: 'gl-s', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: gaps.map((x, i) => bP(i / (gaps.length - 1), 0.3 + 1.2 * v(x), 1, 0.05)), radius: 0.04, g: 12 * gaps.length }]
      : [curve('gl-narrow', gauss(0.5), { material: 'brass', thick: 0.008 }), curve('gl-broad', gauss(2), { material: 'thread', tint: '#e0b04a', thick: 0.01 })]),
    say('gl-r0', b <= 1 ? 'stripes 0.2 a gap: caught' : b === 2 ? `stripes 0.9 a gap: seen as ${fmt(F.alias(900, 1000) / 1000, 1)}` : 'brass: short; gold: its spectrum', 0),
    say('gl-r1', b <= 2 ? 'beads: what the gaps show' : b === 3 ? 'short in time, broad in frequency' : 'a Gabor patch woven in the banner', 1),
  ];
}, (l) => [
  lab('fence', 'an iron fence before a striped banner', [-3.9, TOP + 0.05, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
]);

// ================================================ coda ================================================================================================
const codaSet = set('cd', (l) => [floor('cd-floor'), ...bellsRow('cd', l + 4.5, true), say('cd-r0', 'a shape is a sum of tones', 0)]);

export const SETS2 = { stencil: stencilSet, average: averageSet, dog: dogSet, tune: tuneSet, glimpse: glimpseSet, chord: chordSet, coda: codaSet };
void T4; void bars; void RB;
