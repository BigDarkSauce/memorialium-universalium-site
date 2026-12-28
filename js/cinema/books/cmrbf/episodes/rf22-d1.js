/**
 * Deep dive rf22d1 of the CMRB foundations (book cmrbf), "Counting photons" (plan section 4, rf22 dive 1; coverage/s6.json
 * ch22.C.1-C.3), branching from rf22's scene `mosaic`. Rain gauges stand for photoreceptors: a funnel collects rain into a glass
 * tube where a wax float rises; a tinted pane over each funnel stands for the light's wavelength; a brass collar on the tube sets
 * the half-saturation σ (funnels); two kinds of funnel compared, and a metamer (compare); the float's saturating rise and the
 * collar sliding with the weather (collar); many small funnels draining into one tube against one funnel to one tube (pool).
 * Cone peaks and receptor counts are external, from open sources; the 50 nm width is our model; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, RG, gauge, ledge, rain, pane } from './rf22-kit.js';
import { funnel } from '../../../../core/cinema/props.js';
import { slate } from './rf07-sets.js';
import { keyed as kd } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T4, T5, T6 } from './rf22-play.js';
import { gateLabelsBy as gl } from './rf20-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold, boardLab, objLab } from './rf22-sets.js';
import * as V from './rf22-values.js';

export { PROOFS } from './rf22-rigor.js';
const E = V.E; const F = V.F; const fmt = V.fmt; const PH = V.PHOTO;
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
const AMBER = '#e8913a'; const YELLOW = '#e8d24a'; const GREEN = '#5fb35a'; const GOLDEN = '#e8b04a';
const S = (l) => 1 / E.univariance(l); // the L cone's catch of unit light at l (our Gaussian)

// ---- the screenplay -------------------------------------------------------------------------------------------------------------------
const GAUGES = fr([-3.85, -0.55, 0.0], 3.95); const BOARD = fr([-0.6, -0.40, -0.1], 3.0);
export const OBJ = Object.freeze({ funnels: { o: GAUGES, p: BOARD }, compare: { o: GAUGES, p: BOARD }, collar: { o: GAUGES, p: BOARD }, pool: { o: GAUGES, p: BOARD } });
export const PAT = Object.freeze({ funnels: 'oopoo', compare: 'opsoo', collar: 'ooposo', pool: 'oospo' });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const stepS = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? stepS(b.at) : { at: b.at, ...first }));
const level = (dur) => [{ at: 0, pos: [-0.2, 1.7, 9.25], look: [-0.08, -0.95, 0], span: 11.5 }, { at: dur, pos: [0.05, 1.8, 9.05], look: [-0.08, -0.95, 0], span: 11.5 }];
const sc = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : n === 5 ? T5 : T4; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = n === 6 ? 21 : n === 5 ? 17.6 : 14.8; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });

export const PLAY = Object.freeze(kd({
  id: 'rf22d1',
  title: 'Counting photons',
  scenes: [
    sc({ id: 'funnels', title: 'Three funnels, three panes', model: 'the L cone\'s peak 564 nm is measured; the 50 nm Gaussian width is ours', beats: [
      B('A cone catches photons, and every caught photon has the same effect.', 'univariance'),
      B('Wavelength changes only the chance of a catch: the cone gives one number.'),
      B(`Our L cone peaks at 564 nm: 600 nm needs ${PH.u600} times the light.`),
      B(`528 nm needs ${PH.u528} too: one cone cannot tell reddish from greenish.`),
      B('A rain gauge, too, cannot tell which cloud its rain came from.'),
    ] }),
    sc({ id: 'compare', title: 'Two kinds of funnel', model: 'cone peaks 564 and 534 nm are measured; equal 50 nm widths are ours', beats: [
      B('Add a second kind, M, peaking at 534 nm.'),
      B(`L over M: ${PH.lm[0]} at 530 nm, ${PH.lm[1]} at 600, at any brightness.`),
      B('Comparing two kinds recovers what each alone throws away.'),
      B(`Mix ${PH.met[0]} of 530 nm with ${PH.met[1]} of 600: catches ${PH.metL}, ${PH.metM}.`),
      B('Exactly those of 570 nm: a metamer, identical to these two cones.', 'metamer'),
    ] }),
    sc({ id: 'collar', title: 'A collar that slides', model: 'luminance range measured; R = I/(I + σ) with our σ values', beats: [
      B(`Natural light spans about ${PH.decades} decades, from a moonless night to sunlit snow.`),
      B(`The float rises as I/(I + σ): ${PH.nr[0]}, ${PH.nr[1]}, ${PH.nr[2]} at 1, 10, 100.`, 'Naka-Rushton response'),
      B(`From 0.1 to 0.9 takes a factor of ${PH.factor}: only ${PH.dec} decades.`),
      B(`Slide the collar to σ = 100: 100 gives ${PH.nr[3]}, 1000 gives ${PH.nr[4]}.`, 'adaptation'),
      B(`R depends only on I/σ: a step of 0.01 needs dI/I = ${PH.weber} percent.`, 'Weber\'s law'),
      B(`A shunting cell, dx/dt = −x + (1 − x)I, settles at ${PH.shunt} too.`),
    ] }),
    sc({ id: 'pool', title: 'Many funnels, one tube', model: 'receptor and fibre counts are measured; equal independent noise is ours', beats: [
      B(`About 120 million rods and 6 million cones: ${PH.rodsCones} to 1.`),
      B(`About 1.2 million fibres leave the eye: some ${PH.perFibre} receptors to each.`),
      B('Pool n receptors: the signal grows n times, independent noise √n times.'),
      B(`So 100 pooled rods see a dim light ${PH.pool} times better, ${PH.pool} times coarser.`),
      B('All rods share one pigment: at night nothing to compare, so no colour.'),
    ] }),
  ],
}, OBJ, PAT));

// ---- the sets ---------------------------------------------------------------------------------------------------------------------------------
const X = RG.XS; const LEDGE = (id) => ledge(id, X[0] - 0.45, X[2] + 0.45);
const SX = (l) => 0.04 + (l - 450) / 245; const SY = (v) => 0.35 + 1.4 * v;
const funnelsSet = set('fn', (l) => {
  const b = beatOf(l, T5); const lit = [b >= 2, true, b >= 3]; const matched = [b >= 2 && l > T5[2] + 1.6, true, b >= 3 && l > T5[3] + 1.6];
  const I = [matched[0] ? E.univariance(600) : 1, 1, matched[2] ? E.univariance(528) : 1]; const catchOf = [S(600) * I[0], 1, S(528) * I[2]];
  const tints = [AMBER, YELLOW, GREEN];
  return [
    floor('fn-floor'), LEDGE('fn-ledge'),
    ...X.flatMap((x, i) => [...gauge(`fn-g${i}`, x, lit[i] ? 0.5 * catchOf[i] : 0), ...pane(`fn-p${i}`, x, tints[i]), ...(lit[i] ? rain(`fn-r${i}`, x, 14 * I[i], l) : [])]),
    ...plotBoard('fn'), baseLine('fn-base'),
    curve('fn-S', range(61).map((k) => { const lam = 450 + (230 * k) / 60; return [SX(lam), SY(S(lam))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    gold('fn-pts', [600, 564, 528].filter((_, i) => lit[i]).map((lam) => bP(SX(lam), SY(S(lam)), 1, 0.05)), { r: 0.035 }),
    say('fn-r0', `catches ${catchOf.map((c, i) => (lit[i] ? fmt(c, 3) : '–')).join(', ')}`, 0),
    say('fn-r1', b >= 3 ? 'three floats level: one number each' : b === 2 ? 'amber light, stronger rain' : 'yellow light at the peak', 1),
    ...slate('fn-pf', l, T5, [[0, 'one photon, one isomerisation'], [1, 'catch = I × S(λ)'], [2, 'S = e^(−(λ − 564)²/(2·50²))'], [2, `1/S(600) = ${PH.u600}`], [3, `1/S(528) = ${PH.u528}`], [4, 'intensity and colour fused']], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('S', 'gold: our L cone\'s catch, 450 to 680 nm', l, 4.4, 17.0),
  objLab('pn', 'panes: 600, 564 and 528 nm', [-3.85, TOP + 0.05, 0.75], l, 1.0, 6.8),
  objLab('brk', 'rain has no wavelength: panes add one', [-3.85, TOP + 0.05, 0.75], l, 14.4, 17.0, 'gold'),
]);

const Mc = (l) => F.cones(l)[1]; const Lc = (l) => F.cones(l)[0];
const compareSet = set('cp', (l) => {
  const b = beatOf(l, T5); const met = b >= 3; const lam = b <= 1 ? (l < T5[1] + 1.7 && b === 1 ? 530 : b === 1 ? 600 : 530) : 530;
  const pieces = [floor('cp-floor'), ledge('cp-ledge', -5.7, -2.6)];
  const XS4 = [-5.15, -4.5, -3.5, -2.85];
  let cat;
  if (!met) { cat = [Lc(lam), Mc(lam)]; [0, 1].forEach((i) => pieces.push(...gauge(`cp-g${i}`, XS4[i] + 0.35, 0.6 * cat[i], { floatTint: i ? '#9ad08a' : '#f0a070', tint: i ? '#a9c9a0' : '#c9a9a0' }))); pieces.push(...pane('cp-p', (XS4[0] + XS4[1]) / 2 + 0.35, lam === 530 ? GREEN : AMBER)); pieces.push(...rain('cp-r0', XS4[0] + 0.35, 12, l), ...rain('cp-r1', XS4[1] + 0.35, 12, l + 0.37)); }
  else {
    const m = F.metamer(570, 530, 600); const mix = [m.catches[0], m.catches[1]]; const tgt = F.cones(570); cat = mix;
    [0, 1].forEach((i) => pieces.push(...gauge(`cp-g${i}`, XS4[i], 0.6 * mix[i], { floatTint: i ? '#9ad08a' : '#f0a070', tint: i ? '#a9c9a0' : '#c9a9a0' })));
    [2, 3].forEach((i) => pieces.push(...gauge(`cp-g${i}`, XS4[i], 0.6 * tgt[i - 2], { floatTint: i === 3 ? '#9ad08a' : '#f0a070', tint: i === 3 ? '#a9c9a0' : '#c9a9a0' })));
    pieces.push(...pane('cp-pm', (XS4[0] + XS4[1]) / 2, GOLDEN), ...pane('cp-pt', (XS4[2] + XS4[3]) / 2, YELLOW));
    pieces.push(...rain('cp-r0', XS4[0], 12, l), ...rain('cp-r1', XS4[1], 12, l + 0.3), ...rain('cp-r2', XS4[2], 12, l + 0.6), ...rain('cp-r3', XS4[3], 12, l + 0.9));
  }
  const tgt = F.cones(570);
  return [
    ...pieces, ...plotBoard('cp'), baseLine('cp-base'),
    ...(met ? [bars('cp-b', [cat[0], cat[1], tgt[0], tgt[1]].map((v) => 1.5 * v), { thick: 0.12, g: 60, material: 'thread', tint: '#e0b04a' })]
      : [curve('cp-L', range(61).map((k) => { const x = 450 + (230 * k) / 60; return [SX(x), SY(Lc(x))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }), curve('cp-M', range(61).map((k) => { const x = 450 + (230 * k) / 60; return [SX(x), SY(Mc(x))]; }), { material: 'chalk', thick: 0.008 })]),
    say('cp-r0', met ? `mixture L ${PH.metL}, M ${PH.metM}` : `${lam} nm:  L ${fmt(cat[0], 3)}, M ${fmt(cat[1], 3)}`, 0),
    say('cp-r1', met ? '570 nm alone: the same two floats' : `L/M = ${fmt(cat[0] / cat[1], 3)}`, 1),
    ...slate('cp-pf', l, T5, [[0, 'L peak 564,  M peak 534'], [1, `L/M:  ${PH.lm[0]}  and  ${PH.lm[1]}`], [2, 'the ratio cancels intensity'], [3, 'p·c(530) + q·c(600) = c(570)'], [3, `p = ${PH.met[0]},  q = ${PH.met[1]}`], [4, 'two numbers cannot hold a spectrum']], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('c', 'gold: L; chalk: M, 450 to 680 nm', l, 1.0, 10.2),
  boardLab('b', 'gold bars: L, M of the mixture; L, M of 570 nm', l, 11.0, 17.0),
  objLab('lm', 'left funnel L, right funnel M', [-3.85, TOP + 0.05, 0.75], l, 1.0, 6.8),
]);

/** The collar's σ and the rain's intensity at moment l. */
export function collarAt(l) {
  const b = beatOf(l, T6);
  if (b <= 2) { const u = l - (b === 1 ? T6[1] : b === 2 ? T6[2] : 0); const I = b === 1 ? (u < 1.1 ? 1 : u < 2.2 ? 10 : 100) : b === 2 ? 9 : 1; return { s: 1, I }; }
  if (b === 3) { const u = cl((l - T6[3] - 0.4) / 1.2, 0, 1); return { s: 10 ** (2 * u), I: l - T6[3] < 2.0 ? 100 : 1000 }; }
  return { s: 100, I: 100 };
}
const LX = (lg) => 0.04 + (lg + 1) / 5.4; // log₁₀ I from −1 to 4
const collarSet = set('cl', (l) => {
  const b = beatOf(l, T6); const s = collarAt(l); const R = E.nakaRushton(s.I, s.s);
  return [
    floor('cl-floor'), LEDGE('cl-ledge'), ...gauge('cl-g', X[1], R, { collar: (Math.log10(s.s) + 0.5) / 3 }), ...rain('cl-r', X[1], 6 + 8 * Math.log10(s.I + 1), l),
    ...plotBoard('cl'), baseLine('cl-base'),
    curve('cl-1', range(61).map((k) => { const lg = -1 + (5 * k) / 60; return [LX(lg), 0.3 + 1.5 * E.nakaRushton(10 ** lg, 1)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 3 ? [curve('cl-100', range(61).map((k) => { const lg = -1 + (5 * k) / 60; return [LX(lg), 0.3 + 1.5 * E.nakaRushton(10 ** lg, 100)]; }), { material: 'chalk', thick: 0.008 })] : []),
    gold('cl-now', [bP(LX(Math.log10(s.I)), 0.3 + 1.5 * R, 1, 0.06)], { r: 0.045 }),
    say('cl-r0', `I = ${fmt(s.I, 0)},  σ = ${fmt(s.s, 0)}:  R = ${fmt(R, 3)}`, 0),
    say('cl-r1', b >= 3 ? 'the collar up: the float back mid-tube' : 'the float rises, then stalls', 1),
    ...slate('cl-pf', l, T6, [[0, `10⁻⁶ to 10⁶ cd/m²:  ${PH.decades} decades`], [1, 'R = I/(I + σ)'], [2, `0.1 at σ/9,  0.9 at 9σ:  ×${PH.factor}`], [3, 'σ follows the background'], [4, 'R = (I/σ)/(I/σ + 1)'], [4, `0.50 → 0.51:  dI/I = ${PH.weber}%`], [5, `x = 10/(1 + 10) = ${PH.shunt}`]], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('r', 'gold: σ = 1; chalk: σ = 100; R against log I', l, 1.0, 21.0),
  objLab('c', 'collar height: σ on a log scale', [-3.85, TOP + 0.05, 0.75], l, 11.0, 13.9),
  objLab('slow', 'real dark adaptation takes minutes', [-3.85, TOP + 0.05, 0.75], l, 14.4, 17.4, 'gold'),
]);

const poolSet = set('pl', (l) => {
  const b = beatOf(l, T5); const n = 9; const rodX = (k) => -5.3 + 0.21 * (k % 9);
  const sig = 0.5 * Math.min(1, cl((l - 0.6) / 3, 0, 1)); // the dim light's catch in the pooled tube, ours
  const pieces = [floor('pl-floor'), ledge('pl-ledge', -5.7, -2.6)];
  pieces.push({ id: 'pl-trough', kind: 'slab', material: 'wood', channel: 1, tint: '#5a3c22', pos: [-4.46, RG.LEDGE + RG.TH + 0.04, RG.Z], size: [2.0, 0.06, 0.22], g: 40, float: 'a trough resting on the tube\'s rim' });
  range(n).forEach((k) => pieces.push(...funnel(`pl-f${k}`, { foot: [rodX(k), RG.LEDGE + RG.TH + 0.07, RG.Z], height: 0.22, radius: 0.1, spout: 0.025, spoutH: 0.04, wall: 0.012 }).pieces));
  pieces.push(...gauge('pl-rod', -4.46, sig, {}).filter((p) => !p.id.startsWith('pl-rod-fn')), ...gauge('pl-cone', -3.0, sig / 9, {}));
  pieces.push(...range(n).flatMap((k) => rain(`pl-r${k}`, rodX(k), 2, l + k * 0.11)), ...rain('pl-rc', -3.0, 2, l));
  const NX = (v) => 0.04 + v / 105;
  return [
    ...pieces, ...plotBoard('pl'), baseLine('pl-base'),
    curve('pl-snr', range(61).map((k) => { const v = 1 + (99 * k) / 60; return [NX(v), 0.3 + 0.13 * Math.sqrt(v)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    gold('pl-pts', [1, 9, 100].map((v) => bP(NX(v), 0.3 + 0.13 * Math.sqrt(v), 1, 0.05)), { r: 0.035 }),
    say('pl-r0', b >= 3 ? `100 pooled:  signal × ${PH.pool}` : `rods to cones ${PH.rodsCones} : 1`, 0),
    say('pl-r1', b >= 3 ? 'but which funnel caught it? lost' : 'nine funnels into one tube', 1),
    ...slate('pl-pf', l, T5, [[0, `120 M ÷ 6 M = ${PH.rodsCones};  92 ÷ 4.6 = ${PH.curcio}`], [1, `126 M ÷ 1.2 M = ${PH.perFibre}`], [2, 'signal n s,  noise q√n'], [3, `SNR × √100 = ${PH.pool}`], [3, `field ${PH.pool} spacings wide`], [4, 'one pigment: no comparison']], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('s', 'gold: signal to noise √n, n from 1 to 100', l, 7.8, 17.0),
  objLab('f', 'nine funnels, one tube; the cone has its own', [-3.85, TOP + 0.05, 0.75], l, 1.0, 6.8),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Photoreceptors in our own words: univariance, a Gaussian model of the L and M cones and a two-cone metamer, the saturating response I/(I + σ), its useful range and Weber property, the shunting equilibrium, and pooling, worked from our own synthesis; Webvision (Kolb, Fernandez and Nelson), Light and Dark Adaptation (open), for separate rod and cone branches, Weber fractions near 0.14 for rods and 0.02 to 0.03 for cones, and dark adaptation levelling off after some 40 minutes; OpenStax, Biology 2e, 36.5 Vision (open textbook), for rhodopsin\'s retinal straightening on absorbing a photon, colour as the ratio of activity among cone types (M near 530 nm, L near 560 nm) and rods seeing only shades of grey; Wikipedia (CC BY-SA 4.0), Principle of univariance, Cone cell, Rod cell, Orders of magnitude (luminance); how the shown thing is built: Wikipedia (CC BY-SA 4.0), Rain gauge (a wide funnel draining into a narrow graduated tube, about a tenth of the funnel\'s area, read by its level)',
  href: 'https://www.webvision.pitt.edu/book/part-viii-psychophysics-of-vision/light-and-dark-adaptation/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by eye.js, rf22-film.js and the cmrb core shunting.js from the gauges the scene draws. Measured: the cone peaks, the luminance range, the receptor and fibre counts. Ours: the 50 nm Gaussian width, the σ values, the noise model. The gauges are an analogy: rain has no wavelength, so the tinted panes add one, and a collar slides at once where real adaptation takes minutes.',
});
export const CAST = Object.freeze([
  part('univariance', 'rain gauge', 'water', 'funnels',
    'the float rises by the catch alone: 600 nm rain 1.296 times stronger lifts it exactly as far as unit rain at 564 nm', 'three glass funnels on glass tubes on a stone ledge, wax floats, tinted panes above',
    'rf22d1.funnels', 'A funnel cannot tell red rain from strong rain; only several kinds of funnel compared can.'),
  part('colour by comparison', 'funnel', 'glass', 'compare',
    'two funnels of different tints catch in the ratios 0.796 and 1.844; a mixture of 0.412 and 0.863 units lifts both floats exactly as 570 nm does', 'two pairs of gauges under amber, green and gold panes',
    'rf22d1.funnels', 'Real cone curves are asymmetric and overlap more than our equal Gaussians; the match holds for our model, not to the last digit for an eye.'),
  part('adaptation', 'collar', 'brass', 'collar',
    'the float stands at I/(I + σ): 0.500, 0.909, 0.990; the brass collar sliding σ from 1 to 100 brings it back to 0.500 at a hundred times the rain', 'a brass collar clamped on a gauge\'s tube',
    'rf22d1.funnels', 'The collar slides in a moment; real dark adaptation takes tens of minutes.'),
  part('pooling', 'trough', 'wood', 'pool',
    'nine small funnels drain into one tube through a wooden trough: the tube fills nine times faster, and no one can say which funnel caught a drop', 'nine small funnels over a wooden trough on one tube, and one funnel on its own tube',
    'rf22d1.funnels', 'Rain adds without noise; real receptors add noise too, which is why pooling gains √n and not n.'),
]);

export const SETS = Object.freeze(gl({ funnels: funnelsSet, compare: compareSet, collar: collarSet, pool: poolSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void lab; void win; void PB; void T4;
