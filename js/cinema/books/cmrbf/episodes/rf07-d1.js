/**
 * Deep dive rf07d1 of the CMRB foundations (book cmrbf), "Powers and diagonalisation" (plan section 4, rf07 dive 1;
 * coverage/s2.json ch07.B.3, ch07.D.3), branching from rf07's scene `needles`. One frame run again and again (powers); the
 * start split into the two eigen-needles, each multiplied by its own eigenvalue (eigenbasis); a slanted eigenbasis that still
 * works and the shear that has none (slanted); three linear networks that explode, die or keep one pattern (fate). Every value
 * is computed (./rf07-values.js: linalg.js, rf07-film.js powers and powerByEigen); the narration is ours, from phase3/ch07.md.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, go, board, BZ, P, sheet, arrowOn, needles } from './rf07-kit.js';
import { FL } from './rf07-kit.js';
import { slate, T4, T5, above } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import * as V from './rf07-values.js';

export { PROOFS } from './rf07-rigor.js';

const { L, R } = V; const I = V.I2;
const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
export const OBJ = Object.freeze({ powers: { o: fr([-3.0, -0.15, 0], 4.4) }, eigenbasis: { o: fr([-3.0, -0.15, 0], 4.4) }, slanted: { o: fr([-3.0, -0.15, 0], 4.2) }, fate: { o: fr([-3.0, -0.1, 0], 5.2) } });
export const PAT = Object.freeze({ powers: 'ooooo', eigenbasis: 'oooss', slanted: 'ooooo', fate: 'ooos' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at3(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const thin = (id, pl, a, b, tint) => arrowOn(id, pl, a, b, { tint, thick: 0.01, channel: 1, h: 0.018 });

// ---- powers: one frame run again and again --------------------------------------------------------------------------------
const PW = { ox: -3.9, oy: -1.45, u: 1.25 };
/** Qᵏ (1, 0) drawn at 1/3ᵏ of its length, for a real-valued k (between whole steps the arrow moves straight on). */
const scaled = (k) => { const a = Math.floor(k); const b = Math.min(5, a + 1); const u = k - a; const pa = L.scale(1 / 3 ** a, V.QPOW[a]); const pb = L.scale(1 / 3 ** b, V.QPOW[b]); return L.add(L.scale(1 - u, pa), L.scale(u, pb)); };
const powersSet = set('pw', (l) => {
  const k = l < 4.4 ? 0 : Math.min(5, 5 * go(l, 4.7, 3.2));
  const done = Math.floor(k);
  return [
    floor('pw-floor'), ...board('pw-bd', -3.0, 2.6),
    ...sheet('pw-sh', PW, I, [-0.2, -0.2], [1.2, 1.2], { weave: 0.1 }),
    ...Array.from({ length: done }, (_, j) => thin(`pw-g${j}`, PW, [0, 0], scaled(j), '#e0b04a')),
    arrowOn('pw-ar', PW, [0, 0], scaled(k)),
    above('pw-k', `k = ${done}: Qᵏ (1, 0) = ${V.vec(V.QPOW[done])}`, -4.3),
    above('pw-a', `angle ${done ? V.POW.ang[done - 1] : '0.0'}°, drawn at 1/3ᵏ`, -4.3, 1, { ink: 'chalk' }),
    ...slate('pw-pf', l, T5, [[0, 'Qᵏ = Q applied k times'], [1, V.POW.list.slice(0, 3).join(', ')], [1, V.POW.list.slice(3).join(', ')], [2, `${V.POW.ang.join('°, ')}°`], [3, `|Q⁵ (1, 0)| = ${V.POW.len5}`], [3, `|Q⁸ (1, 0)| = ${V.POW.len8}, ×${V.POW.ratio}`], [4, 'Qᵏ (1, 0)/3ᵏ → (0.5, 0.5)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('gold', 'gold threads: earlier steps', [-3.0, -1.78, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 16.4, 16.8) }),
]);

// ---- eigenbasis: each part multiplied by its own eigenvalue --------------------------------------------------------------------
const PE = { ox: -3.75, oy: -0.95, u: 1.05 };
const eigenSet = set('eb', (l) => {
  const k = l < 8.4 ? 0 : 5 * go(l, 8.7, 2.6);
  const d = L.scale(V.CO[0], [1, 1]); const a = L.scale(V.CO[1] / 3 ** k, [1, -1]); const s = L.add(d, a);
  return [
    floor('eb-floor'), ...board('eb-bd', -3.0, 2.6),
    ...sheet('eb-sh', PE, I, [-0.3, -0.7], [1.3, 0.7], { weave: 0.1, pins: false }),
    thin('eb-d', PE, [0, 0], d, '#e0b04a'), thin('eb-a', PE, d, s, '#e0b04a'),
    arrowOn('eb-s', PE, [0, 0], s),
    above('eb-t', l < 8.4 ? `(1, 0) = ${V.BYEIG.c[1]}·(1, 1) + ${V.BYEIG.c[1]}·(1, −1)` : `k = 5: ${V.BYEIG.big}(1, 1) + ${V.BYEIG.small}(1, −1)`, -4.3),
    above('eb-u', l < 8.4 ? 'gold: the two eigen parts' : `= ${V.BYEIG.r}, drawn at 1/3ᵏ`, -4.3, 1, { ink: 'chalk' }),
    ...slate('eb-pf', l, T5, [[0, `(1, 0) = 0.5 (1, 1) + 0.5 (1, −1)`], [1, 'Q (1, 1) = 3 (1, 1)'], [1, 'Q (1, −1) = 1 (1, −1)'], [2, `Q⁵: 0.5 × 3⁵ = ${V.BYEIG.big}, 0.5 × 1⁵`], [2, `= ${V.BYEIG.r}  (direct: ${V.POW.list[4]})`], [3, 'M P = P D  ⇒  M = P D P⁻¹'], [4, 'Mᵏ = P D P⁻¹ P D P⁻¹ … P D P⁻¹'], [4, '   = P Dᵏ P⁻¹']], { h: 0.15 }),
  ];
});

// ---- slanted: a slanted eigenbasis, and the shear that has none ------------------------------------------------------------------
const PN = { ox: -3.0, oy: -0.75, u: 0.27 }; const PSH = { ox: -4.35, oy: -1.45, u: 0.32 };
const slantedSet = set('sl', (l) => {
  const shear = l >= 12.6;
  const k = shear ? (l < 16.8 ? 1 : 1 + 4 * go(l, 17.0, 2.2)) : 0;
  const Sk = [[1, k], [0, 1]];
  return [
    floor('sl-floor'), ...board('sl-bd', -3.0, 2.8),
    ...(shear ? [...sheet('sl-ss', PSH, Sk, [0, 0], [1, 1.5], { pins: false }), arrowOn('sl-e2', PSH, [0, 0], L.matVec(Sk, [0, 1]))]
      : [...sheet('sl-sh', PN, R.lerpM(I, V.NTRI, go(l, 0.9)), [-1, -1], [1, 1], { pins: false }), ...needles('sl-nd', PN, R.lerpM(I, V.NTRI, go(l, 0.9)), V.NEEDLES, 0.3, 0.9, { ghost: 0.6 }).pieces]),
    above('sl-t', shear ? `S${'⁰¹²³⁴⁵'[Math.round(k)]} e₂ = (${Math.round(k)}, 1)` : `N = [[1, 1], [0, 2]]: λ = ${V.NT.l1}, ${V.NT.l2}`, -4.3),
    above('sl-u', shear ? 'one eigen-direction only' : `gold needles ${V.NT.ang}° apart`, -4.3, 1, { ink: 'chalk' }),
    ...slate('sl-pf', l, T5, [[0, `N: triangular, λ = ${V.NT.l1} and ${V.NT.l2}`], [1, `N (1, 1) = ${V.NT.n11},  N (1, 0) = (1, 0)`], [1, `angle between: ${V.NT.ang}°`], [2, 'distinct λ ⇒ a basis ⇒ P D P⁻¹'], [3, 'S: λ = 1, 1, eigenvectors (x, 0)'], [3, 'no basis: not diagonalisable'], [4, `S⁵ = ${V.SHEAR5}`]], { h: 0.15 }),
  ];
});

// ---- fate: explode, die or keep one pattern -------------------------------------------------------------------------------------
const FX = [-4.75, -3.2, -1.65]; const FU = 0.95;
const fateSet = set('ft', (l) => {
  const shown = l < 4.4 ? 0 : l < 8.4 ? 1 : 3;
  return [
    floor('ft-floor'), ...board('ft-bd', -3.2, 4.6),
    ...V.FATES.flatMap((f, i) => {
      const pl = { ox: FX[i] - 0.45, oy: -1.45, u: FU };
      const pts = f.run.slice(0, 9).filter((p) => p[0] <= 1.45 && p[1] <= 1.45 && p[0] >= -0.05 && p[1] >= -0.05);
      return [
        ...sheet(`ft-s${i}`, pl, I, [0, 0], [1.4, 1.4], { weave: 0.1, pins: false }),
        ...(i < shown ? [{ id: `ft-b${i}`, float: FL, kind: 'spheres', material: 'gold', channel: 2, points: pts.map((p) => P(pl, p, 0.03)), radius: 0.045, g: 60 },
          txt(`ft-l${i}`, `λ = ${V.FATE_S[i].top}`, [FX[i] - 0.5, 0.95, BZ + 0.15], { h: 0.14, ink: 'gold', align: 'left' }), txt(`ft-m${i}`, `|x₂₀| = ${V.FATE_S[i].len}`, [FX[i] - 0.5, 0.75, BZ + 0.15], { h: 0.13, ink: 'chalk', align: 'left' })] : []),
      ];
    }),
    ...slate('ft-pf', l, T4, [[0, 'x(k + 1) = W x(k),  x(0) = (1, 0)'], [1, `λ = ${V.FATE_S[0].top}: |x₂₀| = ${V.FATE_S[0].len}`], [2, `λ = ${V.FATE_S[1].top}: |x₂₀| = ${V.FATE_S[1].len}`], [2, `λ = ${V.FATE_S[2].top}: |x₂₀| = ${V.FATE_S[2].len}, at ${V.FATE_S[2].ang}°`], [3, 'λ = 1 exactly: a knife edge'], [3, 'storing needs nonlinearity']], { h: 0.15 }),
  ];
}, (l) => [
  lab('beads', 'gold beads: the first steps of each run', [-3.2, -1.78, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf07d1',
  title: 'Powers and diagonalisation',
  scenes: [
    sc({ id: 'powers', dur: 21, title: 'One frame run five times', model: 'our example: Q = [[2, 1], [1, 2]] from (1, 0)', beats: [
      B(0.4, 'One frame run again and again: Q, Q², Q³ on the arrow (1, 0).'),
      B(4.4, `Q¹ to Q⁵: ${V.POW.list.join(', ')}.`),
      B(8.4, `The direction swings: ${V.POW.ang.map((a) => `${a}°`).join(', ')}, toward 45°.`),
      B(12.6, `The length nearly triples each step: ${V.POW.len5} after five, ${V.POW.len8} after eight.`),
      B(16.8, 'Drawn at a third of its length per step, it settles on the diagonal.'),
    ] }),
    sc({ id: 'eigenbasis', dur: 21, title: 'Each part by its own eigenvalue', beats: [
      B(0.4, 'Split the start: (1, 0) = 0.5 (1, 1) + 0.5 (1, −1).'),
      B(4.4, 'Each part is an eigenvector: Q multiplies it by its own eigenvalue.'),
      B(8.4, `Five steps: ${V.BYEIG.big} (1, 1) + ${V.BYEIG.small} (1, −1) = ${V.BYEIG.r}.`),
      B(12.6, 'Diagonalisation: M = P D P⁻¹, eigenvectors in P, eigenvalues in D.'),
      B(16.8, 'Then Mᵏ = P Dᵏ P⁻¹: every inner P⁻¹ P cancels.'),
    ] }),
    sc({ id: 'slanted', dur: 21, title: 'A slanted basis, and none at all', beats: [
      B(0.4, `N = [[1, 1], [0, 2]]: eigenvalues ${V.NT.l1} and ${V.NT.l2}, on its diagonal.`),
      B(4.4, `Its eigenvectors (1, 1) and (1, 0) are ${V.NT.ang}° apart, not perpendicular.`),
      B(8.4, 'Two distinct eigenvalues still give a basis: N is diagonalisable.'),
      B(12.6, 'The shear has one eigen-direction: no basis, it cannot be diagonalised.'),
      B(16.8, `Its powers grow by steps instead: S⁵ = ${V.SHEAR5}.`),
    ] }),
    sc({ id: 'fate', dur: 17, title: 'Explode, die, or keep one pattern', model: 'our model: three linear networks of two cells', beats: [
      B(0.4, 'A linear network applies the same weights at every step.'),
      B(4.4, `Largest eigenvalue ${V.FATE_S[0].top}: after 20 steps the length is ${V.FATE_S[0].len}. It explodes.`),
      B(8.4, `Largest ${V.FATE_S[1].top} dies to ${V.FATE_S[1].len}; exactly ${V.FATE_S[2].top} keeps one pattern, (1, 1).`),
      B(12.6, 'A knife edge: storing patterns safely needs nonlinearity, at rf13.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard linear algebra in our own words: powers of a matrix, the eigenbasis, diagonalisation M = P D P⁻¹, defective matrices and linear recurrence, worked from our own synthesis; D. Margalit and J. Rabinoff, Interactive Linear Algebra (Georgia Tech, GNU FDL), section Eigenvalues and eigenvectors; on Wikipedia, Eigenvalues and eigenvectors (CC BY-SA 4.0), whose eigendecomposition and defective shear confirmed the scenes',
  href: 'https://en.wikipedia.org/wiki/Eigenvalues_and_eigenvectors',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the foundations cores linalg.js and rf07-film.js (powers, powerByEigen); Q, N, the shear and the three networks (weights [[0.5, 0.25], [0.25, 0.5]] scaled by 2, 1 and 4/3) are our examples, labelled on screen. Arrows drawn at 1/3ᵏ of their length say so.',
});
export const CAST = Object.freeze([
  part('powers and diagonalisation', 'loom', 'thread', 'powers',
    'one woven frame run five times carries the red thread arrow (1, 0) to (2, 1), (5, 4), (14, 13), (41, 40), (122, 121); drawn at a third of its length per step, it swings to the diagonal and stops changing', 'a woven sheet on an upright board, a red thread arrow, gold threads where it lay before',
    'rf07d1.powers', 'The arrow is drawn at a third of the scale each step only so it stays on the board; the real arrow grows about threefold, and the length printed beside it is the true one.'),
  part('the eigenbasis', 'thread', 'gold', 'eigenbasis',
    'two gold threads along (1, 1) and (1, −1) add to the start (1, 0); each step multiplies the first by 3 and leaves the second, so the sum is 121.5 (1, 1) + 0.5 (1, −1) = (122, 121) after five', 'two gold threads and a red thread arrow on the woven sheet',
    'rf07d1.basis', 'Threads lie only in the plane, but P D P⁻¹ works the same way in any number of dimensions, where nothing can be laid out.'),
  part('a slanted eigenbasis', 'compass needle', 'brass', 'slanted',
    'under N = [[1, 1], [0, 2]] two needles keep their line, 45° apart: a slanted basis that still diagonalises N; under the shear only the x axis keeps its line', 'brass needles on the woven sheet, a sheared sheet with its red arrow',
    'rf07d1.basis', 'Needles have no sign and no length to read off; the eigenvalues 2 and 1 are written beside them, not seen.'),
  part('three fates', 'peg', 'gold', 'fate',
    'gold beads stand at the first steps of three linear networks: marching off the sheet (λ = 1.5), falling into the nail (λ = 0.75), and settling on the diagonal (λ = 1)', 'three small woven sheets with gold beads',
    'rf07d1.basis', 'Beads that leave the sheet are not drawn; their lengths after twenty steps are printed instead.'),
]);

export const SETS = Object.freeze(gl({ powers: powersSet, eigenbasis: eigenSet, slanted: slantedSet, fate: fateSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
