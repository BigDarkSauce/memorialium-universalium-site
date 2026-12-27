/**
 * Film rf07 of the CMRB foundations (book cmrbf), "Matrices, linear maps and eigenvalues": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf07) and coverage/s2.json; the
 * narration is in our own words from phase3/ch07.md. Every number in a caption is computed (./rf07-values.js).
 *
 *   frame      linearity: sums and multiples kept; the shear keeps threads straight; sliding moves the nail; a pinch (ch07.A.1)
 *   columns    the columns theorem proved in three lines; the quarter turn's columns; the shear sends (3, 4) to (7, 4) (ch07.A.1)
 *   rows       M v by columns and by rows; a layer of cells is W x; a threshold is not linear                     (ch07.A.2)
 *   shapes     scaling, shear and turn on the unit square; lengths kept iff the columns are orthonormal; the SVD (ch07.A.3)
 *   twoframes  composition: column j of A B is A (B eⱼ); R S against S R                                          (ch07.B.1)
 *   order      associativity; turns commute; two shears do not; normalise-then-add is not even linear           (ch07.B.2)
 *   gold       the determinant as the area of the leaf: 9 − 2 − 2 − 2 = 3; the balance; flips; flat maps         (ch07.C.1)
 *   solve      two equations as two threads crossing at (1, 3); parallel threads at det 0; apertures            (ch07.C.2)
 *   inverse    the inverse formula; Q⁻¹ carries the sheet back; det 0; a nearly flat system; shunting inverted  (ch07.C.3)
 *   needles    M v = λ v; det(M − λI) = 0; the characteristic polynomial; Q's eigenvalues 3 and 1               (ch07.D.1)
 *   turning    the quarter turn ±i; a shrinking turn 0.7794 ± 0.45i; the shear's single direction             (ch07.D.2)
 *   modes      the needles become jars (bridge to both dives)
 *   pour       the hold: Silence the even pour
 *   coda       Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import * as V from './rf07-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** What a phone frames at each caption: o (the object), p (a second object) or s (the slate), one letter per beat. */
const BD = fr([-2.7, 0.0, 0], 5.9);
export const OBJ = Object.freeze({
  frame: { o: BD }, columns: { o: BD }, rows: { o: BD }, shapes: { o: fr([-3.0, 0.0, 0], 5.1) },
  twoframes: { o: fr([-3.0, 0.0, 0], 5.5) }, order: { o: fr([-3.0, 0.0, 0], 5.5) }, gold: { o: fr([-3.15, 0.0, 0], 5.0) },
  solve: { o: fr([-3.2, -0.15, 0], 4.0) }, inverse: { o: fr([-3.2, -0.15, 0], 4.2) }, needles: { o: fr([-3.0, -0.15, 0], 4.0) },
  turning: { o: fr([-3.0, -0.15, 0], 4.0) }, modes: { o: fr([-2.6, -0.15, 0], 5.6) }, pour: { o: fr([-2.8, -0.1, 0.15], 5.8) },
  coda: { o: fr([-3.0, -0.15, 0], 4.6) },
});
export const PAT = Object.freeze({
  frame: 'sooo', columns: 'ossoo', rows: 'ooss', shapes: 'oooso', twoframes: 'ssoo', order: 'sooos', gold: 'osooo',
  solve: 'osoo', inverse: 'sooos', needles: 'ossoo', turning: 'osoos', modes: 'ooo', pour: 'oooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const gateLabels = (sets, play) => gl(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });

export const PLAY = Object.freeze(keyed({
  id: 'rf07',
  title: 'Matrices, linear maps and eigenvalues',
  scenes: [
    sc({ id: 'frame', dur: 17, title: 'A woven sheet on a brass frame', beats: [
      B(0.4, 'A map is linear when it keeps sums and multiples.', 'linear map'),
      B(4.4, 'The frame shears the cloth: threads stay straight, the nail stays put.'),
      B(8.4, `Sliding moves the nail: T(0, 0) = ${V.TRANS.t0}, so not linear.`),
      B(12.6, 'A pinch bends a thread: no linear map can.'),
    ] }),
    sc({ id: 'columns', dur: 21, title: 'Two pins fix the whole sheet', model: 'our example: the arrow (3, 4)', beats: [
      B(0.4, 'Columns: write any vector as x e₁ + y e₂.', 'matrix columns'),
      B(4.4, 'Keep sums: L(x e₁ + y e₂) = L(x e₁) + L(y e₂).'),
      B(8.4, 'Keep multiples: = x L(e₁) + y L(e₂). Two pins fix everything.'),
      B(12.6, `A quarter turn: e₁ goes to ${V.COLS_S.r1}, e₂ to ${V.COLS_S.r2}.`),
      B(16.8, `The shear sends (3, 4) to 3(1, 0) + 4(1, 1) = ${V.COLS_S.sh34}.`),
    ] }),
    sc({ id: 'rows', dur: 17, title: 'Columns, rows and a layer of cells', model: 'our example: a layer of three cells', beats: [
      B(0.4, 'M v is a sum of columns, and row by row a dot product.'),
      B(4.4, `Row one · (3, 4) = ${V.ROWS.r1}; row two · (3, 4) = ${V.ROWS.r2}.`),
      B(8.4, 'A layer of cells: each sums its weights times inputs, W x.'),
      B(12.6, `A threshold is not linear: 0.8 gives ${V.THR.a}, double it gives ${V.THR.b}.`),
    ] }),
    sc({ id: 'shapes', dur: 21, title: 'Stretch, shear and turn', beats: [
      B(0.4, `Scaling [[2, 0], [0, 0.5]]: the square becomes 2 by 0.5, area ${V.SHAPES.scaleArea}.`, 'rotation, scaling, shear'),
      B(4.4, `The shear tilts it to a parallelogram: area ${V.SHAPES.shearArea}, the corner now ${V.SHAPES.shearAngle}°.`),
      B(8.4, 'The quarter turn keeps the square whole: every length kept.'),
      B(12.6, 'Lengths are kept exactly when the columns are unit and perpendicular.'),
      B(16.8, 'Every matrix is turn, axis stretch, turn: the SVD, an external fact.'),
    ] }),
    sc({ id: 'twoframes', dur: 17, title: 'Two frames in sequence', beats: [
      B(0.4, 'Two maps in a row: first B, then A, is the product A B.', 'composition'),
      B(4.4, 'Column j of A B is A applied to column j of B.'),
      B(8.4, `Shear, then turn: R S = ${V.COMP.rs}.`),
      B(12.6, `Turn, then shear: S R = ${V.COMP.sr}. Order matters.`),
    ] }),
    sc({ id: 'order', dur: 21, title: 'When order matters', model: 'our example: turns of 0.3 and 1.1 radians', beats: [
      B(0.4, '(A B) C = A (B C): both do C, then B, then A.'),
      B(4.4, 'Turns commute: 0.3 then 1.1 radians equals 1.1 then 0.3.'),
      B(8.4, 'That is special to turns; two shears along different axes do not.', 'non-commutativity'),
      B(12.6, `A B = ${V.ORDER.ab}; B A = ${V.ORDER.ba}.`),
      B(16.8, 'Normalise then add 1 differs from add then normalise: neither is linear.'),
    ] }),
    sc({ id: 'gold', dur: 21, title: 'Gold leaf carried by the map', beats: [
      B(0.4, 'Determinant: ad − bc, the area the unit square is carried to.', 'determinant'),
      B(4.4, `For Q: box ${V.BOX.rect}, minus corner pieces ${V.BOX.ac}, ${V.BOX.bd} and ${V.BOX.bc2}, leaves ${V.BOX.left}.`),
      B(8.4, `Every small square grows alike, so every area triples: the balance shows ${V.DET.q}.`),
      B(12.6, `The shear keeps area, det ${V.DET.s}; the swap flips the leaf, det ${V.DET.swap}.`),
      B(16.8, `[[1, 2], [2, 4]]: det ${V.DET.flat}, a thread. Maps in turn multiply dets.`),
    ] }),
    sc({ id: 'solve', dur: 17, title: 'Two threads, one crossing', model: 'our example: 2x₁ + x₂ = 5, x₁ + 3x₂ = 10', beats: [
      B(0.4, 'Two equations, two threads: 2x₁ + x₂ = 5, x₁ + 3x₂ = 10.', '2-by-2 system'),
      B(4.4, `Take away twice the second: ${V.SOLVE.lhs}x₂ = ${V.SOLVE.rhs}, so x = ${V.SOLVE.x}.`),
      B(8.4, `[[1, 2], [2, 4]] has det ${V.DET.flat}: its threads run parallel, never crossing.`),
      B(12.6, `Parallel aperture normals give det ${V.DET.flat} too: the aperture problem again.`),
    ] }),
    sc({ id: 'inverse', dur: 21, title: 'Carrying the sheet back', beats: [
      B(0.4, 'The inverse undoes the map: M⁻¹ = (1/det) [[d, −b], [−c, a]].', 'inverse'),
      B(4.4, 'Q⁻¹ = (1/3) [[2, −1], [−1, 2]] carries the sheet straight back.'),
      B(8.4, 'det 0 has no inverse: two inputs land on one output.'),
      B(12.6, `Nearly flat, det ${V.NEAR_S.det}: (2, 2.0001) gives ${V.NEAR_S.a}; 2.0002 gives ${V.NEAR_S.b}.`),
      B(16.8, `Not linear, yet invertible: shunting total ${V.RECOVER.X} gives back I = ${V.RECOVER.I}.`),
    ] }),
    sc({ id: 'needles', dur: 21, title: 'Needles that do not turn', beats: [
      B(0.4, 'An eigenvector is only stretched: M v = λ v, never turned.', 'eigenvector'),
      B(4.4, 'So (M − λI) flattens v: det(M − λI) = 0.'),
      B(8.4, 'Characteristic polynomial: λ² − trace · λ + det = 0.', 'characteristic polynomial'),
      B(12.6, `For Q, λ² − ${V.EIG.tr}λ + ${V.EIG.det} = 0: eigenvalues ${V.EIG.l1} and ${V.EIG.l2}.`, 'eigenvalue'),
      B(16.8, `Ten needles swing; Q(1, 1) = ${V.EIG.q11} triples; (1, −1) stays put.`),
    ] }),
    sc({ id: 'turning', dur: 21, title: 'Turns, spirals and a lone needle', model: 'our example: a 30° turn shrinking by 0.9', beats: [
      B(0.4, `The quarter turn: λ² + 1 = 0, λ = ±i; every needle turns.`, 'complex eigenvalues'),
      B(4.4, `Its discriminant is ${V.EROT.disc}: no real direction comes back to itself.`),
      B(8.4, `Shrink by ${V.ESP.size}, turn 30°: λ = ${V.ESP.re} ± ${V.ESP.im}i, size ${V.ESP.size}.`),
      B(12.6, 'The shear: (λ − 1)², a double root, yet only the x axis stays.'),
      B(16.8, 'Distinct, complex, repeated: rf08 reads node, focus and degenerate node.'),
    ] }),
    sc({ id: 'modes', dur: 13, title: 'From needles to jars', beats: [
      B(0.4, 'Apply one map again and again: its needles decide what survives.'),
      B(4.6, 'First dive: powers through the eigenvectors, and diagonalisation.', 'diagonalisation'),
      B(8.8, 'Second dive: a symmetric matrix of jars that push and pull.', 'symmetric matrix'),
    ] }),
    sc({ id: 'pour', dur: 17, title: 'Silence the even pour', hold: { at: 14.6, id: 'pour' }, model: 'our model: a linear network of jars', beats: [
      B(0.4, 'Jars on one tray: each lifts itself by a, lowers each other by b.', 'uniform and pattern modes'),
      B(4.4, 'Your turn: choose n, a and b with three dials.'),
      B(8.4, 'Make the even pour leave every jar flat, at rest.'),
      B(12.6, 'And let the pattern pour come out with larger differences.'),
    ] }),
    sc({ id: 'coda', dur: 13, title: 'Figure and Ground', beats: [
      B(0.4, 'Figure: a matrix is four numbers. What do they say forever?'),
      B(4.4, 'Ground: which needles never turn, and how much each one stretches.'),
      B(8.6, 'Next: rf08, the phase plane. Prepares c03, c09, c13 and c22.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard linear algebra in our own words: linear maps and their columns, composition, the determinant as area, 2 × 2 systems and the inverse, eigenvalues by the characteristic polynomial, worked from our own synthesis; D. Margalit and J. Rabinoff, Interactive Linear Algebra (Georgia Tech, GNU FDL), sections Matrix multiplication, Determinants and volumes, Eigenvalues and eigenvectors; K. Kuttler, A First Course in Linear Algebra, section 5.2 The Matrix of a Linear Transformation, on LibreTexts (CC BY 4.0); on Wikipedia, Eigenvalues and eigenvectors and Gold leaf (CC BY-SA 4.0)',
  href: 'https://textbooks.math.gatech.edu/ila/determinants-volumes.html',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores linalg.js and rf07-film.js and the cmrb core shunting.js; the arrow (3, 4), Q = [[2, 1], [1, 2]], the systems, the 30° turn shrinking by 0.9 and the jars of the hold are our examples, labelled on screen. Every thread of the sheet, the leaf and every needle is drawn through the map itself.',
});

export const CAST = Object.freeze([
  part('a linear map and its columns', 'sheet', 'thread', 'frame',
    'the woven sheet on its board is carried by the map: every thread stays straight and parallel, the iron nail at the origin stays put, and the two brass pins stand at M e₁ and M e₂, the matrix\'s columns', 'an upright wooden board, a woven sheet of threads with a chalk grid, a brass frame, an iron nail and two brass pins',
    'rf07.frame', 'A hand pinches the cloth and a grid line bends: that is not a linear map, and a chalk cross marks it.'),
  part('composition and order', 'frame', 'brass', 'twoframes',
    'two sheets side by side go through the shear frame and the turning frame in opposite orders and end at different slants: R S = [[0, −1], [1, 1]], S R = [[1, −1], [1, 0]]', 'two woven sheets in brass frames on one board',
    'rf07.twoframes', 'Two pure turns are composed in both orders and agree: commuting happens, but only for special pairs, and the chalk notes "turns only".'),
  part('the determinant', 'gold', 'gold', 'gold',
    'a square of gold leaf laid on the sheet is carried by Q to a parallelogram of area 3, and the balance weighs it against three unit squares cut from the same book of leaf', 'gold leaf on the woven sheet, a brass balance with leaf squares in its pans',
    'rf07.gold', 'The leaf tears at a corner under a big stretch: real gold thins, the determinant does not; a chalk note says the area factor is exact everywhere.'),
  part('eigenvectors', 'compass needle', 'brass', 'needles',
    'twelve brass needles pinned round the nail swing as the frame stretches by Q; the two along (1, 1) and (1, −1) keep their direction, one tripled, one unchanged, and take a gold sheen', 'brass needles pinned on the woven sheet, faint chalk lines where they pointed before',
    'rf07.needles', 'Under the shear only one needle stays; the second special needle is drawn dotted and crossed: a repeated eigenvalue need not give two directions.'),
]);
