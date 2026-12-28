/**
 * Deep dive rf07d2 of the CMRB foundations (book cmrbf), "Network matrices and their modes" (plan section 4, rf07 dive 2;
 * coverage/s2.json ch07.E.1-E.3), branching from rf07's scene `modes`. Symmetric matrices proved to have real eigenvalues and
 * perpendicular eigenvectors (symmetric); jars on a tray where each lifts itself by a and lowers the others by b, poured
 * evenly and in patterns (levers); the silencing condition a = (n − 1) b against shunting's B/C = n − 1 (silence); bright
 * inputs and negative levels, why CMRB shunts (bounds). Every value is computed (./rf07-values.js: linalg.js matVec, eig2,
 * rf07-film.js surround, shunting.js hyperpolarizing and silencesUniform); the narration is ours, from phase3/ch07.md.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, go, TOP, restTray, JR } from './rf07-kit.js';
import { slate, T4, T5, above } from './rf07-sets.js';
import { needleBoard } from './rf07-sets2.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { struck } from './rf02-kit.js';
import { hyperpolarizing } from '../../../../core/cmrb/shunting.js';
import * as V from './rf07-values.js';

export { PROOFS } from './rf07-rigor.js';

const { L, R } = V; const I = V.I2; const F = V.fmt;
const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
export const OBJ = Object.freeze({ symmetric: { o: fr([-3.0, -0.15, 0], 4.0) }, levers: { o: fr([-3.3, -0.1, 0.15], 4.2) }, silence: { o: fr([-3.2, -0.1, 0.15], 4.6) }, bounds: { o: fr([-3.0, -0.1, 0.15], 5.0) } });
export const PAT = Object.freeze({ symmetric: 'ossoo', levers: 'oooso', silence: 'osooo', bounds: 'oooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at3(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const TT = TOP + JR.H + 0.3; // words above a tray
const word = (id, s, x, row = 0, o = {}) => txt(id, s, [x, TT + 0.22 * row, 0.35], { h: o.h ?? 0.14, ink: o.ink ?? 'gold', align: 'left' });

// ---- symmetric: real eigenvalues, perpendicular eigenvectors ---------------------------------------------------------------------
const symmetricSet = set('sy', (l) => {
  const M = l < 12.6 ? I : R.lerpM(I, V.SYM, go(l, 12.9));
  return [
    floor('sy-floor'), ...needleBoard('sy', M, l >= 12.6 ? 0.7 : 0),
    above('sy-t', l < 12.6 ? 'needles before the map' : 'M = [[1, 2], [2, 1]]', -4.35),
    ...(l >= 16.8 ? [above('sy-u', `(1, 1) ×${V.SYMS.l1},  (1, −1) ×${V.SYMS.l2}: at right angles`, -4.35, 1, { ink: 'chalk', h: 0.13 })] : []),
    ...slate('sy-pf', l, T5, [[0, 'symmetric: Mᵢⱼ = Mⱼᵢ'], [1, 'M = [[a, b], [b, d]]'], [1, 'disc = (a + d)² − 4(ad − b²)'], [1, '     = (a − d)² + 4b² ≥ 0'], [2, '⇒ real eigenvalues'], [3, 'u·(M v) = (M u)·v'], [3, 'μ u·v = λ u·v,  λ ≠ μ ⇒ u·v = 0'], [4, `${V.SYMS.l1}, ${V.SYMS.l2}; dot ${V.SYMS.dot}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('flip', 'λ = −1: the needle points back the other way', [-3.0, -1.78, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2) }),
]);

// ---- levers: the even pour and a pattern --------------------------------------------------------------------------------------
const X0 = -4.3; const DX = 0.7;
const leverLevels = (l) => (l < 4.4 ? [0, 0, 0] : l < 8.4 ? L.matVec(V.W3M, [1, 1, 1]) : l < 12.6 ? L.matVec(V.W3M, [1, -1, 0]) : l < 16.8 ? V.LIN : L.matVec(V.W3M, V.LIN));
const leversSet = set('lv', (l) => {
  const say = l < 4.4 ? 'a = 1, b = 0.5, three jars' : l < 8.4 ? `pour (1, 1, 1) → ${V.MODES.uni}` : l < 12.6 ? `pour (1, −1, 0) → ${V.MODES.zs}` : l < 16.8 ? 'the pour (1, 2, 1)' : `out ${V.MODES.p121}`;
  return [
    floor('lv-floor'), ...restTray('lv-tr', X0, DX, leverLevels(l)),
    word('lv-say', say, X0 - 0.4, 1),
    word('lv-ring', 'brass ring: rest, zero', X0 - 0.4, 0, { ink: 'chalk', h: 0.13 }),
    ...slate('lv-pf', l, T5, [[0, 'W = [[a, −b, −b], [−b, a, −b],'], [0, '     [−b, −b, a]],  a = 1, b = 0.5'], [1, `row sum a − 2b = ${V.MODES.l0}`], [2, '(W p)ᵢ = a pᵢ − b Σₖ≠ᵢ pₖ'], [2, `   = (a + b) pᵢ = ${V.MODES.l1} pᵢ`], [3, `(1, 2, 1) = ${V.MODES.mean} (1, 1, 1)`], [3, `  + ${V.MODES.rest}`], [4, `W (1, 2, 1) = ${V.MODES.p121}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('neg', 'below the ring: a negative level', [-2.3, -1.3, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
]);

// ---- silence: a = (n − 1) b, and shunting's B/C = n − 1 ----------------------------------------------------------------------------
const silenceSet = set('sl', (l) => {
  const shunt = l >= 12.6;
  const b = l < 8.4 && l >= 6.6 ? 0.2 : 0.25;
  const lv = shunt ? hyperpolarizing([5, 5, 5], V.HYP).x : L.matVec(R.surround(5, 1, l < 4.4 ? 0.25 : b), Array(5).fill(1));
  const say = shunt ? `shunting, B = 1, C = 0.5: ${V.SHUNT.even}` : l < 4.4 ? 'five jars, a = 1, b = 0.25' : `b = ${F(b, 2)}: each jar ${F(lv[0], 1)}`;
  return [
    floor('sl-floor'), ...restTray(shunt ? 'sl-sh' : 'sl-tr', -4.6, shunt ? 0.7 : 0.48, lv),
    word('sl-say', say, -5.0, 1),
    word('sl-c', shunt ? 'even input (5, 5, 5)' : 'even pour (1, 1, 1, 1, 1)', -5.0, 0, { ink: 'chalk', h: 0.13 }),
    ...slate('sl-pf', l, T5, [[0, 'uniform: a − (n − 1) b'], [0, 'zero-sum: a + b'], [1, `n = 5, b = 0.25: ${V.N5.s}`], [1, `b = 0.2: ${V.N5.n}`], [2, 'silent ⇔ a = (n − 1) b'], [3, 'xᵢ (A + I) = (B + C) Iᵢ − C I'], [3, 'Iᵢ = I/n: silent ⇔ B/C = n − 1'], [4, `n = 3, B/C = 2: ${V.SHUNT.even}`]], { h: 0.15 }),
  ];
});

// ---- bounds: bright inputs and negative levels ------------------------------------------------------------------------------------
const BR = [1000, 2000, 1000];
const boundsSet = set('bd', (l) => {
  const lin = L.matVec(V.W3M, BR); const sh = hyperpolarizing(BR, V.HYP).x;
  return [
    floor('bd-floor'), ...restTray('bd-ln', -5.0, 0.6, lin), ...(l >= 8.4 ? restTray('bd-sh', -2.4, 0.6, sh) : []),
    word('bd-l', 'linear jars', -5.4, 1), word('bd-lv', V.SHUNT.lin, -5.4, 0, { ink: 'chalk', h: 0.13 }),
    ...(l >= 4.4 && l < 8.4 ? struck('bd-x', [-4.4, TOP + JR.H + 0.15, 0.3], 0.08) : []),
    ...(l >= 8.4 ? [word('bd-s', 'shunting jars', -2.8, 1), word('bd-sv', V.SHUNT.bright, -2.8, 0, { ink: 'chalk', h: 0.13 })] : []),
    ...slate('bd-pf', l, T4, [[0, `W (1000, 2000, 1000)`], [0, `  = ${V.SHUNT.lin}`], [1, 'W (k I) = k W I: no ceiling'], [2, `shunting: ${V.SHUNT.bright}`], [2, '−C ≤ xᵢ ≤ B, however bright'], [3, 'rates are never negative'], [3, 'shunting: gain falls near the bounds']], { h: 0.15 }),
  ];
}, (l) => [
  lab('off', 'off the glass: the scale cannot hold it', [-4.3, 0.42, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf07d2',
  title: 'Network matrices and their modes',
  scenes: [
    sc({ id: 'symmetric', dur: 21, title: 'Pull as hard as you are pulled', beats: [
      B(0.4, 'Symmetric: the weight from i to j equals the weight from j to i.'),
      B(4.4, 'For [[a, b], [b, d]], disc (a − d)² + 4b² is never negative.'),
      B(8.4, 'So its eigenvalues are real: no turning hidden inside.'),
      B(12.6, 'For different eigenvalues, u·(Mv) = (Mu)·v forces u·v = 0.'),
      B(16.8, `[[1, 2], [2, 1]]: eigenvalues ${V.SYMS.l1} and ${V.SYMS.l2}, needles at right angles, dot ${V.SYMS.dot}.`),
    ] }),
    sc({ id: 'levers', dur: 21, title: 'Jars that push and pull', model: 'our model: a linear network, a = 1, b = 0.5', beats: [
      B(0.4, 'Three jars: each lifts itself by a = 1, lowers the others by 0.5.'),
      B(4.4, `Pour evenly: each row sums to a − 2b = ${V.MODES.l0}. All flat.`),
      B(8.4, `Pour (1, −1, 0), summing to zero: out comes ${V.MODES.zs}, times ${V.MODES.l1}.`),
      B(12.6, `(1, 2, 1) = ${V.MODES.mean} (1, 1, 1) + ${V.MODES.rest}.`),
      B(16.8, `The even part vanishes, the rest grows ×${V.MODES.l1}: out comes ${V.MODES.p121}.`),
    ] }),
    sc({ id: 'silence', dur: 21, title: 'Silence the even pour', model: 'our model: five jars, a = 1', beats: [
      B(0.4, 'Even pour: a − (n − 1) b. Any zero-sum pattern: a + b.'),
      B(4.4, `Five jars, a = 1: b = 0.25 silences; b = 0.2 leaves ${V.N5.n.slice(1, 4)}.`),
      B(8.4, 'Silent exactly when a = (n − 1) b: self equals the summed surround.'),
      B(12.6, 'Shunting silences when B/C = n − 1: B plays a, C plays b.'),
      B(16.8, `With B/C = 2 and n = 3, (5, 5, 5) gives zeros.`),
    ] }),
    sc({ id: 'bounds', dur: 17, title: 'Why CMRB shunts', model: 'our model: A = B = 1, C = 0.5', beats: [
      B(0.4, `Brighter: (1000, 2000, 1000). The linear jars give ${V.SHUNT.lin}.`),
      B(4.4, 'A million times brighter, a million times larger: nothing bounds the pattern.'),
      B(8.4, `Shunting gives ${V.SHUNT.bright}, held between −C and B.`),
      B(12.6, 'And firing rates cannot go below zero: that is why CMRB shunts.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard linear algebra and network arithmetic in our own words: symmetric matrices, the uniform and zero-sum modes of an on-centre off-surround matrix, the silencing condition and its shunting counterpart, worked from our own synthesis; on Wikipedia, Eigenvalues and eigenvectors and Lateral inhibition (CC BY-SA 4.0); K. Kuttler, A First Course in Linear Algebra, on LibreTexts (CC BY 4.0)',
  href: 'https://en.wikipedia.org/wiki/Lateral_inhibition',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the foundations cores linalg.js and rf07-film.js (surround) and the cmrb core shunting.js (hyperpolarizing, silencesUniform); a, b, n, the pours and A = B = 1, C = 0.5 are our examples, labelled on screen. A level below the brass ring is a negative activity; there is no ceiling on these jars because the matrix is linear.',
});
export const CAST = Object.freeze([
  part('network modes', 'lever', 'mercury', 'levers',
    'open mercury columns on one tray stand about their brass rest rings at W\'s outputs: the even pour leaves all three at rest, (1, −1, 0) comes out as (1.5, −1.5, 0), and (1, 2, 1) as (−0.5, 1, −0.5)', 'three open mercury columns on a brass tray, brass rest rings, a brass rail across the rod tops',
    'rf07d2.levers', 'The side jars dip below the tray: a chalk mark notes that cells cannot go negative, which is why CMRB uses shunting rather than this linear matrix.'),
  part('a symmetric matrix', 'compass needle', 'brass', 'symmetric',
    'under [[1, 2], [2, 1]] the two needles that keep their line stand at right angles, one tripled, one turned back on itself (λ = −1)', 'brass needles pinned on a woven sheet',
    'rf07d2.levers', 'A needle has no arrowhead, so the flip of λ = −1 is told in words beside it, not seen.'),
  part('the shared surround', 'tray', 'brass', 'silence',
    'five jars on one tray: with b = 0.25 the even pour leaves every level at its ring; with b = 0.2 every level rises to 0.2', 'five open mercury columns on a brass tray with a brass rail',
    'rf07d2.levers', 'One rail across all jars stands for every pair\'s push and pull at once; a real tray would need a lever for each of the n(n − 1) pairs.'),
  part('no ceiling', 'chalk', 'chalk', 'bounds',
    'the slate chalks the linear output (−500, 1000, −500) for (1000, 2000, 1000) beside jars that run off their glass, and the shunting output (−0.125, 0.250, −0.125) that stays between −C and B', 'a slate on an easel beside two trays of open mercury columns',
    'rf07d2.levers', 'Chalk records the numbers; it cannot show a level a million times higher, so the linear columns are clamped and the number printed.'),
]);

export const SETS = Object.freeze(gl({ symmetric: symmetricSet, levers: leversSet, silence: silenceSet, bounds: boundsSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
