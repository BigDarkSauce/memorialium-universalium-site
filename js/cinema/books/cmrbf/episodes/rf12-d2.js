/**
 * Deep dive rf12d2 of the CMRB foundations (book cmrbf), "Patterns from spreading" (plan section 4, rf12 dive 2; coverage/s3.json
 * ch12.E.1 to E.3), branching from rf12's scene `wax`. Campfires whose smoke runs far: the reaction alone and the linearised
 * modes (campfires); the threshold derived (threshold); the band, the fastest wavelength and the peaks on longer meadows in our
 * seeded run (spacing); local activation with lateral inhibition, spacing against proportion, and what a pattern cannot prove
 * (development). Every value is computed by the cmrb core morph.js and the station's rf12-film.js; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, TOP, range, plotBoard, curve, PB, meadow, fires, MD } from './rf12-kit.js';
import { slate, T5 } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { clampT, beatOf, above } from './rf12-sets.js';
import * as V from './rf12-values2.js';
import { holdAt } from './rf12-values.js';

export { PROOFS } from './rf12-rigor.js';
const F = V.fmt;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const MEAD = fr([-3.7, -1.25, 0.3], 4.3); const PLOT = fr([-0.6, -0.5, -0.1], 3.3); const THREE = fr([-3.7, -1.3, 0.3], 4.4);
export const OBJ = Object.freeze({ campfires: { o: MEAD, p: PLOT }, threshold: { o: MEAD, p: PLOT }, spacing: { o: THREE, p: fr([-0.5, -0.5, -0.1], 3.0) }, development: { o: fr([-2.45, -1.0, 0.3], 6.7) } });
export const PAT = Object.freeze({ campfires: 'ospps', threshold: 'pspso', spacing: 'ppsoo', development: 'ooooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at3(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const low = (dur) => [at3(0, [-0.6, 2.6, 9.8], [-0.3, -0.8, 0]), at3(dur, [-0.3, 2.7, 9.5], [-0.2, -0.8, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? (o.floor ? low(o.dur) : level(o.dur)) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const T = V.TUR;
const MODEL = 'our example: Gierer-Meinhardt, Ax = 1, Ay = 2, Dx = 1';

export const PLAY = Object.freeze(keyed({
  id: 'rf12d2',
  title: 'Patterns from spreading',
  scenes: [
    sc({ id: 'campfires', dur: 21, title: 'Fires that smother their neighbours', model: MODEL, beats: [
      B(0.4, 'Fire feeds itself, smoke smothers it: Gierer-Meinhardt with Ax = 1, Ay = 2.'),
      B(4.4, `Flat state x = y = ${T.x}; there J = [[${T.J[0].join(', ')}], [${T.J[1].join(', ')}]].`),
      B(8.4, `Trace ${T.tr}, determinant ${T.det}: without spreading, even burning is stable.`),
      B(12.6, 'A ripple cos(kw) adds −k²D to each diagonal: J − q·diag(Dx, Dy).'),
      B(16.8, 'Trace −1 − (Dx + Dy)q stays negative: only det(q) < 0 can grow.'),
    ] }),
    sc({ id: 'threshold', dur: 21, title: 'How far the smoke must reach', model: MODEL, beats: [
      B(0.4, 'det(q) = DxDy q² − (AxDy − AyDx)q + AxAy, an upward parabola.'),
      B(4.4, 'Below zero iff b = AxDy − AyDx > 0 and b² > 4DxDyAxAy.'),
      B(8.4, 'Divide by AyDx: with ρ = AxDy/(AyDx), we need (√ρ − 1)² > 2.'),
      B(12.6, `So Dy > Dx·Ay(3 + 2√2)/Ax = ${T.crit}: smoke almost twelve times faster.`),
      B(16.8, 'Equal spreading never patterns: every mode only grows more stable.'),
    ] }),
    sc({ id: 'spacing', dur: 21, floor: true, title: 'Fires on longer meadows', model: 'our seeded run: Dy = 20, 2% scatter, T = 600', beats: [
      B(0.4, `Dy = 20: modes with wavelengths ${T.short} to ${T.long} cells grow.`),
      B(4.4, `det(q) is lowest at wavelength ${T.atMin}, but growth is fastest at ${T.fast}.`),
      B(8.4, `Fastest rate ${T.rate}: growth depends on the trace too, not det alone.`),
      B(12.6, `Our seeded run: ${V.PEAKS.join(', ')} peaks on 30, 60, 120 cells.`),
      B(16.8, `Length/${T.fast}: ${V.RATIO.join(', ')}. Another seed: ${V.OTHER.join(', ')}.`),
    ] }),
    sc({ id: 'development', dur: 21, floor: true, title: 'Spacing, not proportion', model: 'our seeded run: Dy = 20', beats: [
      B(0.4, 'Short-range activation, long-range inhibition: on-centre, off-surround, made of chemicals.'),
      B(4.4, 'The next station wires the same shape as fixed connections.'),
      B(8.4, 'Turing sets spacing, not proportion: a longer field gets more fires.'),
      B(12.6, 'A French flag keeps its thirds as it grows: gradients and thresholds.'),
      B(16.8, 'Similar spots also arise from moving cells: a pattern alone proves nothing.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const DB = 0.8; // the zero line of det(q), above the plot's base
const detPts = (Dy) => range(61).map((k) => { const q = (1.2 * k) / 60; return [q / 1.2, Math.max(-0.75, 0.35 * V.gmDet(q, { ...V.GM, Dy }))]; }).filter((p) => p[1] <= 1.2);
const detBoard = (id, dys, o = {}) => [
  ...plotBoard(id),
  curve(`${id}-zero`, [[0, 0], [1, 0]], { straight: true, thick: 0.006, base: PB.base + DB }),
  ...dys.map((Dy, i) => curve(`${id}-det${i}`, detPts(Dy), { material: i === dys.length - 1 ? 'brass' : 'chalk', thick: i === dys.length - 1 ? 0.012 : 0.006, base: PB.base + DB })),
  ...(o.band ? [curve(`${id}-band`, [[Number(V.TUR.qLo) / 1.2, 0], [Number(V.TUR.qHi) / 1.2, 0]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.02, base: PB.base + DB })] : []),
];
/** Fires on the main meadow from the 60-cell run at Dy (flat runs burn evenly). */
const meadowAt = (id, Dy) => { const h = holdAt(Dy); return fires(id, Array.from(h.x), Array.from(h.y), h.peaks, { lo: 2, flat: !h.pattern }); };

const campfiresSet = set('cf', (l) => {
  const b = beatOf(l, T5);
  return [
    floor('cf-floor'), ...meadow('cf-m'), ...meadowAt('cf-f', 6),
    ...detBoard('cf', b >= 3 ? [1, 6] : []),
    above('cf-r0', b >= 3 ? 'Dy = 1 and 6: det(q) > 0' : 'even burning at x = y = 2', 0, { y: TOP + 2.2 }),
    above('cf-r1', `trace ${T.tr}, determinant ${T.det}`, 1, { y: TOP + 2.2 }),
    ...slate('cf-pf', l, T5, [[0, 'x′ = x²/y − Axx + Dx xww'], [0, 'y′ = x² − Ayy + Dy yww'], [1, 'y = x²/Ay = x/Ax  ⇒  x = Ay/Ax'], [1, `J = [[${T.J[0].join(', ')}], [${T.J[1].join(', ')}]]`], [2, `τ = ${T.tr},  Δ = ${T.det}`], [3, '(cos kw)″ = −k² cos kw,  q = k²'], [4, 'τ(q) = −1 − (Dx + Dy)q < 0']], { h: 0.15 }),
  ];
}, (l) => [
  lab('burn', 'each fire feeds itself; its smoke smothers what is near', [-3.7, TOP + 0.05, 1.05], { tone: 'gold', size: 'xs', alpha: win(l, 1.2, 1.8, 3.8, 4.2) }),
]);

const sweepDy = (l, b) => (b <= 1 ? 6 : b === 2 ? 10 : b === 3 ? Math.round(10 + 10 * clampT((l - 13.0) / 3.0, 0, 1)) : 20);
const thresholdSet = set('th', (l) => {
  const b = beatOf(l, T5); const Dy = b === 4 ? 1 : sweepDy(l, b); const h = holdAt(Math.max(6, Dy));
  return [
    floor('th-floor'), ...meadow('th-m'), ...meadowAt('th-f', Math.max(6, Dy)),
    ...detBoard('th', b === 4 ? [1] : [6, Dy], { band: false }),
    above('th-r0', `Dy = ${Dy}`, 0, { y: TOP + 2.2 }),
    above('th-r1', Dy === 1 ? 'Dx = Dy = 1: det(q) only rises' : h.pattern ? `${h.count} fires stand` : 'burning evenly', 1, { y: TOP + 2.2 }),
    ...slate('th-pf', l, T5, [[0, 'det(q) = DxDy q² − bq + AxAy'], [1, 'b > 0,  b² > 4DxDyAxAy'], [2, 'ρ − 1 > 2√ρ'], [2, '(√ρ − 1)² > 2,  √ρ > 1 + √2'], [3, `ρ > 3 + 2√2 = ${T.rho}`], [3, `Dy > 2 · ${T.rho} = ${T.crit4}`], [4, `Dy = 1, 11: no band`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('dip', 'brass dips below the line: a band of ripples grows', [PB.x0 + 1.0, TOP + 2.45, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 16.2, 16.6) }),
]);

const LEN = [0.25, 0.5, 1]; const DZ = [1.0, 0, -1.0];
const spacingSet = set('sp', (l) => {
  const b = beatOf(l, T5);
  return [
    floor('sp-floor'),
    ...(b >= 3 ? V.SPACED.flatMap((s, i) => [...meadow(`sp-m${i}`, LEN[i], DZ[i]), ...fires(`sp-f${i}`, Array.from(s.x), Array.from(s.y), s.peaks, { lo: 2, len: LEN[i], dz: DZ[i], g: 300 + 250 * i, smoke: false, sharp: 2, hx: 0.16 })]) : [...meadow('sp-m'), ...meadowAt('sp-f', 20)]),
    ...detBoard('sp', [20], { band: true }),
    above('sp-r0', b >= 3 ? 'meadows of 30, 60, 120 cells' : `band ${T.short} … ${T.long}`, 0, { y: TOP + 2.25 }),
    above('sp-r1', b >= 3 ? `peaks ${V.PEAKS.join(', ')}` : `fastest ${T.fast}`, 1, { y: TOP + 2.25 }),
    ...slate('sp-pf', l, T5, [[0, '20q² − 18q + 2 = 0'], [0, `q = ${T.qLo}, ${T.qHi}`], [0, `2π/√q: ${T.short} … ${T.long}`], [1, `det lowest: q = 0.45, λ = ${T.atMin}`], [1, `fastest: q = ${T.fastQ}, λ = ${T.fast}`], [2, `rate ${T.rate}`], [3, `30, 60, 120 cells: ${V.PEAKS.join(', ')}`], [4, `another seed: ${V.OTHER.join(', ')}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('seed', 'our run with a seeded scatter; another seed may shift a peak', [-3.7, TOP + 0.05, 1.7], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.2, 20.6) }),
  lab('gold', 'gold: the band of growing wavelengths', [PB.x0 + 1.0, TOP + 2.45, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 3.8, 4.2) }),
]);

/** A painted wooden flag on a pole: three stripes, each a third of its length. */
const flag = (id, x, z, len) => {
  const y = TOP + 1.25; const tints = ['#2f4f9a', '#e8e4da', '#b8402e'];
  return [
    { id: `${id}-pole`, kind: 'bar', material: 'wood', channel: 1, a: [x, TOP, z], b: [x, y + 0.3, z], thick: 0.04, g: 14 },
    { id: `${id}-foot`, kind: 'lathe', material: 'stone', channel: 1, tint: '#6f675e', pos: [x, TOP, z], profile: [[0, 0], [0.14, 0], [0.12, 0.08], [0, 0.09]], g: 16 },
    ...tints.map((t, i) => ({ id: `${id}-stripe${i}`, kind: 'slab', material: 'wood', channel: 1, tint: t, pos: [x + 0.03 + (len / 3) * (i + 0.5), y + 0.1, z], size: [len / 3, 0.36, 0.02], g: 20, float: 'a painted stripe nailed to the pole' })),
  ];
};
const developmentSet = set('dv', (l) => {
  const b = beatOf(l, T5); const s1 = V.SPACED[1]; const s2 = V.SPACED[2];
  return [
    floor('dv-floor'),
    ...meadow('dv-m1', 0.5, 0.6), ...fires('dv-f1', Array.from(s1.x), Array.from(s1.y), s1.peaks, { lo: 2, len: 0.5, dz: 0.6, g: 420, smoke: false }),
    ...(b >= 2 ? [...meadow('dv-m2', 1, -0.5), ...fires('dv-f2', Array.from(s2.x), Array.from(s2.y), s2.peaks, { lo: 2, dz: -0.5, g: 700, smoke: false })] : []),
    ...(b >= 3 ? [...flag('dv-g1', -1.7, 0.5, 0.7), ...flag('dv-g2', -0.8, -0.4, 1.4)] : []),
    txt('dv-a', `${V.PEAKS[1]} fires`, [-3.45, TOP + 0.3, 0.9], { h: 0.18, ink: 'gold', align: 'left' }),
    ...(b >= 2 ? [txt('dv-b', `${V.PEAKS[2]} fires: same spacing`, [-5.4, TOP + 1.25, -0.75], { h: 0.18, ink: 'gold', align: 'left' })] : []),
    ...(b >= 3 ? [txt('dv-c', 'flags: thirds kept', [-1.7, TOP + 1.95, 0.0], { h: 0.18, ink: 'gold', align: 'left' })] : []),
    ...slate('dv-pf', l, T5, [[0, 'near: activation;  far: inhibition'], [1, 'next station: wired surround'], [2, 'longer field: more peaks'], [3, 'flag: thirds at any size'], [4, 'cut tissue: spacing kept?'], [4, 'block the inhibitor: no pattern?']], { h: 0.15 }),
  ];
}, (l) => [
  lab('proof', 'cell movement and adhesion can make the same spots', [-3.0, TOP + 0.05, 1.3], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.2, 20.6) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: reaction-diffusion linearised mode by mode, the Gierer-Meinhardt flat state and Jacobian, why the trace cannot cross and the determinant must, the Turing threshold, the unstable band and the fastest mode, spacing against proportion, worked from our own synthesis; H. Sayama, Introduction to the Modeling and Analysis of Complex Systems, section 14.4 Linear stability analysis of reaction-diffusion systems (open textbook on LibreTexts); K. Painter and colleagues, Towards an integrated experimental-theoretical approach for assessing the mechanistic basis of hair and feather morphogenesis (Interface Focus 2012, open on PubMed Central); on Wikipedia (CC BY-SA 4.0), Turing pattern',
  href: 'https://math.libretexts.org/Bookshelves/Scientific_Computing_Simulations_and_Modeling/Book:_Introduction_to_the_Modeling_and_Analysis_of_Complex_Systems_(Sayama)/14:_Continuous_Field_Models_II__Analysis/14.04:_Linear_Stability_Analysis_of_Reaction-Diffusion_Systems',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the main book\'s morphogen code (flat state, Jacobian, determinant, threshold, band, seeded runs) and the station\'s own linearised runs; Ax = 1, Ay = 2, Dx = 1, Dy = 20, the 2% seeded scatter and T = 600 are examples, labelled on screen. Fires do not diffuse: each fire stands as tall as the computed activator at its cell.',
});
export const CAST = Object.freeze([
  part('Turing spacing', 'campfire', 'fire', 'spacing',
    'fires on meadows of 30, 60 and 120 cells standing as tall as a computed Gierer-Meinhardt run at Dy = 20, stones round the 3, 5, 12 computed peaks', 'earth meadows, fire and smoke as grains, rings of stones',
    'rf12d2.campfires', 'A chalk note: the counts 3, 5, 12 are our run with a seeded scatter; another seed gives 4, 6, 12.'),
  part('a fast inhibitor', 'smoke', 'smoke', 'campfires',
    'smoke over each cell as high as the computed inhibitor, spreading Dy times as far as the fire; below 11.66 the meadow burns evenly', 'smoke grains over the meadow, the board\'s det(q) curves',
    'rf12d2.campfires', 'Real smoke drifts with the wind and rises, and smothers by taking the air; the model\'s inhibitor only spreads and decays.'),
  part('the threshold', 'meadow', 'earth', 'threshold',
    'the same meadow as Dy is turned from 6 to 20: even burning until the brass det(q) curve dips below its chalk zero line, then spaced fires', 'the meadow and the board',
    'rf12d2.campfires', 'A real meadow is not uniform: a damp patch or a gust would seed the fires where it lies, while the model starts from an even field and a tiny seeded scatter.'),
  part('spacing, not proportion', 'stepping stones', 'stone', 'development',
    'rings of stones round the peaks keep the same distance on a meadow twice as long, while two painted flags keep their thirds', 'the meadows, rings of stones, two flags of three painted stripes',
    'rf12d2.campfires', 'Similar spots arise from moving and sticking cells as well: stones that keep their spacing do not prove a chemical reaction made them.'),
]);

export const SETS = Object.freeze(gl({ campfires: campfiresSet, threshold: thresholdSet, spacing: spacingSet, development: developmentSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
