/**
 * Film gf09 of the GEB foundations (book gebf), "Axioms and models: consistency, independence, geometry": the screenplay (pure
 * data), its index, credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf09) and coverage/s3.json;
 * the narration is in our own words from phase3/ch09.md. Every number in a caption is computed (./gf09-values.js).
 *
 *   blank        Euclid's five postulates, the fifth far longer; blank counters: undefined terms           (ch09.A.1)  [blank]
 *   repaint      Hilbert's tables, chairs and mugs; a theory is Cn(A); axioms a checker can decide          (A.1)       [blank]
 *   equivalents  Playfair and 180° (a flat triangle measured); Saccheri's strange, consistent consequences (A.2)       [blank]
 *   gap          Euclid's first proof: circles that need not meet (height² = 3/4); Pasch; logic vs axioms   (A.3)       [blank]
 *   key          a model proves consistency, step by step; our key {0, 1, 2} with <; relative               (B.1)       [key]
 *   search       group tables: 2 of 16, 3 of 19683, one group each up to relabelling; nⁿ² grows             (B.2)       [key]
 *   four         four points, six lines: 6 pair checks, 12 parallel checks, Playfair holds                  (B.2)       [key]
 *   meaning      interpretation versus model; models of 2 and 3 elements; the pq-system as a model           (B.3)       [key]
 *   independent  two models settle independence: the number plane and Poincaré's disk                                             (C.1)       [globe-disk]
 *   globe-disk   the globe: great circles cross twice; 90°, 90°, 90° (270°, π/2); 191.140°, 0.1944; not a   (C.2)       [globe-disk]
 *                model of postulates 1 to 4: endlessly many lines join opposite poles
 *   disk         Poincaré's disk: a fan of lines missing a line; sums 179.003°, 152.204°, 80.610°            (C.2)       [globe-disk]
 *   rim          2 artanh r: 1.0986, 2.9444, 5.2933; extension; one line through two points; conformal       (C.3)       [globe-disk]
 *   hold         two dials: a disk triangle below 120°, a globe triangle above 240°                           (hold)      [hold]
 *   doors        the two dives: bridges of consistency; complete and incomplete theories
 *   coda         Figure and Ground; gf10; GEB's geometry, propositional calculus and TNT stations
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phoned, cuts, fr } from './gf06-play.js';
import * as V from './gf09-values.js';

export { phoned, cuts, fr };
const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d, look = [0.0, 0.0, 0], span = 11) => [at(0, [0.0, 0.7, 10.6], look, span), at(d, [0.3, 0.8, 10.2], [look[0] + 0.1, look[1], 0], span)];
const { deg, fmt } = V;
const SIZES = [V.G2.classes[0].domain.length, V.G3.classes[0].domain.length];

// phone framings (look, span): the part each caption names
export const PH = Object.freeze({
  board: fr([-2.5, -0.5, 0], 4.8), slate: fr([3.3, -0.3, 0], 4.3), wideSlate: fr([3.45, -0.3, 0], 4.7),
  chest: fr([-1.9, -0.7, 0], 6.0), plates: fr([-0.6, -1.1, 0], 4.4), diskPlate: fr([-1.6, -0.5, 0], 5.4), indep: fr([-2.4, -0.7, 0], 5.8),
  globe: fr([-2.6, -0.4, 0], 3.9), disk: fr([-2.6, -0.45, 0], 3.9), hold: fr([-2.2, -0.2, 0], 6.6),
  bridge: fr([-2.8, -0.9, 0], 4.6), door: fr([2.6, -0.3, 0], 4.2), coda: fr([-2.6, -0.6, 0], 4.6), next: fr([2.7, -0.3, 0], 4.0),
});

export const PLAY = Object.freeze(keyed({
  id: 'gf09',
  title: 'Axioms and models: consistency, independence, geometry',
  scenes: [
    {
      id: 'blank', dur: 20, title: 'A game with blank pieces',
      beats: [
        { at: 0.4, say: 'Euclid\'s geometry begins from five postulates: rules about points and lines.', concept: 'axiomatic theory' },
        { at: 4.4, say: 'Four are short: join, extend, draw a circle, right angles agree.' },
        { at: 8.4, say: 'The fifth runs far longer, about where two lines meet far away.', concept: 'parallel postulate' },
        { at: 12.4, say: 'The pieces are blank: no postulate says what a point or line is.', concept: 'undefined term' },
        { at: 16.4, say: 'Only the rules give them meaning.' },
      ],
      camera: phoned(wide(20), cuts([[0, PH.slate], [5.1, PH.board]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
    {
      id: 'repaint', dur: 18, title: 'Tables, chairs and beer mugs',
      model: 'our repainting of the game\'s pieces',
      beats: [
        { at: 0.4, say: 'Hilbert: say tables, chairs and beer mugs for points, lines, planes.' },
        { at: 4.4, say: 'Every proof still goes through: proofs use only what the axioms say.' },
        { at: 8.4, say: 'A theory is everything the axioms imply: Cn(A), closed under consequence.' },
        { at: 12.4, say: 'Its axioms must be checkable; all the truths of arithmetic are not.' },
      ],
      camera: phoned(wide(18), cuts([[0, PH.board], [5.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
    {
      id: 'equivalents', dur: 21, title: 'The fifth in other words',
      model: 'our flat triangle on the board',
      beats: [
        { at: 0.4, say: 'For two thousand years, geometers tried to prove the fifth from the four.' },
        { at: 4.4, say: 'They found equivalents: one parallel through a point; angle sums of 180°.' },
        { at: 8.4, say: `This flat triangle: ${deg(V.FLAT[0])}, ${deg(V.FLAT[1])}, ${deg(V.FLAT[2])}, sum ${deg(V.FLAT_SUM)}.` },
        { at: 12.4, say: 'Saccheri denied the fifth, hoping for nonsense, and got sums below 180°.' },
        { at: 16.6, say: 'Strange, not contradictory: unprovable means no derivation ends in it.' },
      ],
      camera: phoned(wide(21), cuts([[0, PH.slate], [5.1, PH.board], [17.3, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4), step(16.6)],
    },
    {
      id: 'gap', dur: 17, title: 'Two circles that need not meet',
      beats: [
        { at: 0.4, say: 'A formal proof is a string a machine checks, line by line.' },
        { at: 4.4, say: 'Euclid\'s first proof lets two circles meet; no postulate says they must.' },
        { at: 8.4, say: `With fractions only they miss: no fraction squared gives ${V.MEET_H2}.` },
        { at: 12.4, say: 'Pasch, 1882: axioms for what diagrams showed. Logic supplies the rest.' },
      ],
      camera: phoned(wide(17), cuts([[0, PH.slate], [5.1, PH.board], [13.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
    {
      id: 'key', dur: 23, title: 'A key for every lock',
      model: 'our key: 0, 1, 2 with less-than',
      beats: [
        { at: 0.4, say: 'A model makes every axiom true at once: one key for every lock.', concept: 'model' },
        { at: 4.4, say: 'Our key: 0, 1, 2 with less-than. It opens all three locks.' },
        { at: 8.4, say: 'Theorem: an axiom set with a model is consistent.' },
        { at: 11.8, say: 'A derived contradiction would be true in the model, by soundness.' },
        { at: 15.4, say: 'But σ ∧ ¬σ is true nowhere. So none is derived. ∎' },
        { at: 19.0, say: 'Relative: the proof trusts the numbers the key is made of.', concept: 'consistency (relative)' },
      ],
      camera: phoned(wide(23), cuts([[0, PH.chest], [5.1, PH.plates], [9.1, PH.slate], [19.7, PH.chest]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(11.8), step(19.0)],
    },
    {
      id: 'search', dur: 21, title: 'Trying every table',
      beats: [
        { at: 0.4, say: 'Group axioms: an associative product, an identity, an inverse for each.' },
        { at: 4.4, say: `Two elements allow ${V.SEARCH.n2} tables; exactly ${V.SEARCH.m2} open every lock.` },
        { at: 8.4, say: `Three elements: ${V.SEARCH.n3} tables, exactly ${V.SEARCH.m3} open every lock.` },
        { at: 12.4, say: 'Relabel the elements and they coincide: one group of each size.' },
        { at: 16.4, say: `nⁿ² tables: ${V.TABLES[2]} at four, about ${V.TABLES5} at five.` },
      ],
      camera: phoned(wide(21), cuts([[0, PH.slate], [5.1, PH.board], [9.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4), step(16.4)],
    },
    {
      id: 'four', dur: 17, title: 'Four points, six lines',
      beats: [
        { at: 0.4, say: `${V.FOUR.points.length} points, ${V.FOUR.lines.length} lines, each line exactly two points: a tiny geometry.` },
        { at: 4.4, say: `Two points lie on exactly one line: all ${V.FOUR.pairChecks.length} pairs checked.` },
        { at: 8.4, say: `Line {1, 2}, point 3: of ${V.FOUR_EXAMPLE.through.length} lines through 3, only ${V.name4(V.FOUR_EXAMPLE.misses[0])} misses.` },
        { at: 12.4, say: `All ${V.FOUR.parallelChecks.length} checks give exactly one parallel: Playfair holds here.` },
      ],
      camera: phoned(wide(17), cuts([[0, PH.board], [13.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
    {
      id: 'meaning', dur: 17, title: 'One theory, many keys',
      model: 'our two keys: groups of 2 and 3 elements',
      beats: [
        { at: 0.4, say: 'An interpretation reads the symbols in a structure; a model makes the axioms true.' },
        { at: 4.4, say: `The group axioms have models of ${SIZES[0]} and ${SIZES[1]} elements: not isomorphic.` },
        { at: 8.4, say: 'So a theory means what all its models share: its theorems.' },
        { at: 12.4, say: `The pq-system read as addition: of ${V.PQ.strings} strings, theorems are exactly the true sums.` },
      ],
      camera: phoned(wide(17), cuts([[0, PH.slate], [5.1, PH.chest], [13.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
    {
      id: 'independent', dur: 17, title: 'Two keys of opposite shape',
      model: 'our two keys: a flat plate and the glass disk',
      beats: [
        { at: 0.4, say: 'φ is independent of T when T proves neither φ nor ¬φ.', concept: 'independence' },
        { at: 4.4, say: 'Theorem: if T + φ and T + ¬φ have models, φ is independent.' },
        { at: 8.4, say: 'If T proved φ, φ would be true in the model of ¬φ: impossible.' },
        { at: 12.4, say: 'So two structures settle a question about every possible proof. ∎' },
      ],
      camera: phoned(wide(17), cuts([[0, PH.indep], [9.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
    {
      id: 'globe-disk', dur: 24, title: 'Lines on a globe',
      beats: [
        { at: 0.4, say: 'On the globe, lines are great circles. Any two cross, twice.', concept: 'elliptic and hyperbolic geometry' },
        { at: 4.4, say: 'So no parallels exist: "exactly one parallel" fails by having none.' },
        { at: 8.4, say: `Pole and two equator points 90° apart: ${V.OCT.map((a) => deg(a, 0)).join(', ')}, sum ${deg(V.OCT_SUM, 0)}.` },
        { at: 12.4, say: `The excess, π/2 ≈ ${fmt(V.OCT_AREA, 4)}, is the area: an eighth of the globe.` },
        { at: 16.4, say: `A smaller triangle sums to ${deg(V.SM_SUM)}: small regions are nearly flat.` },
        { at: 20.4, say: 'But opposite poles share endlessly many lines: the globe bends other postulates too.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.globe], [9.1, PH.wideSlate], [17.1, PH.globe]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4), step(16.4), step(20.4)],
    },
    {
      id: 'disk', dur: 21, title: 'Lines on a glass disk',
      beats: [
        { at: 0.4, say: 'Poincaré\'s disk: lines are arcs meeting the rim at right angles.', concept: 'Poincaré disk' },
        { at: 4.4, say: `Through P, ${V.FAN.misses} of these ${V.FAN.lines.length} lines miss the diameter: endlessly many do.` },
        { at: 8.4, say: `Triangles 0, r, r turned 60°: sums ${V.DISK.map((d) => deg(d.sum)).join(', ')}.` },
        { at: 12.4, say: 'Bigger triangle, smaller sum. Its area equals the defect, 180° minus the sum.' },
        { at: 16.4, say: `Equilateral to the eye; in the disk, sides ${V.SIDES_05.map((x) => fmt(x, 4)).join(', ')}.` },
      ],
      camera: phoned(wide(21), cuts([[0, PH.disk], [9.1, PH.wideSlate], [17.1, PH.disk]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(16.4)],
    },
    {
      id: 'rim', dur: 17, title: 'A rim that is never reached',
      beats: [
        { at: 0.4, say: 'From the centre to Euclidean radius r, the disk\'s distance is 2 artanh r.' },
        { at: 4.4, say: `r = ${V.DIST.map((x) => x.r).join(', ')} lie ${V.DIST.map((x) => fmt(x.d, 4)).join(', ')} away: the rim recedes.` },
        { at: 8.4, say: 'So a segment extends forever, though the disk is bounded.' },
        { at: 12.4, say: 'Two points: reflect one in the rim; one circle passes through all three.' },
      ],
      camera: phoned(wide(17), cuts([[0, PH.disk], [5.1, PH.diskPlate], [9.1, PH.wideSlate], [13.1, PH.disk]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(12.4)],
    },
    {
      id: 'hold', dur: 14, title: 'Measure both worlds',
      beats: [
        { at: 0.4, say: 'Your turn: two dials, one triangle in each model.' },
        { at: 4.4, say: `Shrink the disk's sum below ${V.HOLD_GOAL.diskBelow}°, and grow the globe's past ${V.HOLD_GOAL.globeAbove}°.` },
        { at: 8.6, say: 'The disk keeps the other four postulates; the globe must change some of them.' },
      ],
      hold: { at: 9.4, id: 'measure' },
      camera: phoned(wide(14, [-1.0, -0.1, 0], 10), cuts([[0, PH.hold]])),
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'doors', dur: 12, title: 'Bridges and gear trains',
      beats: [
        { at: 0.4, say: 'Each model is built from another: consistency travels along bridges.' },
        { at: 4.4, say: 'A theory is negation-complete if it proves φ or ¬φ, for every φ.', concept: 'negation-complete theory' },
        { at: 8.4, say: 'Two dives: the bridges, and gear trains that disagree.' },
      ],
      camera: phoned(wide(12), cuts([[0, PH.bridge], [5.1, PH.door]])),
      shots: [{ at: 0.4, ...first }, step(4.4)],
    },
    {
      id: 'coda', dur: 11, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so the fifth postulate is false? Ground: neither. It is free.' },
        { at: 5.6, say: 'Next: gf10, completeness. GEB: ep04 geometry, ep07 propositions, ep08 TNT.' },
      ],
      camera: phoned(wide(11), cuts([[0, PH.coda], [6.3, PH.next]])),
      shots: [{ at: 0.4, ...first }, step(5.6)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Euclid\'s postulates (Euclid\'s Elements is public domain), undefined terms and theories, models and consistency, group tables found by search, the four-point geometry, independence by two models, the number plane and the Poincaré disk as the two models, the sphere as a third geometry that changes more than the fifth; read before the design: the Stanford Encyclopedia of Philosophy, "Nineteenth Century Geometry", and J. W. Cannon, W. J. Floyd, R. Kenyon and W. R. Parry, "Hyperbolic Geometry" (MSRI, 1997, open notes); on Wikipedia, "Parallel postulate"; on how a globe is built, Wikipedia, "Globe" (CC BY-SA 4.0)',
  href: 'https://plato.stanford.edu/entries/geometry-19th/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every angle, sum, area, distance, count and verdict on screen is computed by js/core/gebf/models.js, gf09-cinema.js, fol.js and sets.js and js/core/geb/geometry.js; the repainted pieces, the flat triangle, the key 0, 1, 2 with less-than and the hold\'s start are our examples, labelled on screen.',
});

export const CAST = Object.freeze([
  part('undefined terms', 'counter', 'stone', 'blank',
    'each blank stone counter is a point the postulates speak of; nothing on it says what a point is', 'blank stone counters on an upright game board, joined by chalk rods and thread hoops',
    'gf09.blank', 'The rules do not care what the pieces are, but the people who wrote them did: Euclid chose his postulates to describe space.'),
  part('a model', 'key', 'iron', 'key',
    'the locks are the axioms; one iron key that opens all three is a structure making every axiom true', 'an iron key turning three padlocks on a wooden chest',
    'gf09.key', 'The key opens the locks only if its metal is sound: a model built from numbers or sets proves consistency only relative to them.'),
  part('a lock to open', 'lock', 'iron', 'search',
    'the padlock is the list of group axioms; a table is a key tried in it, and only 2 of 16 and 3 of 19683 open it', 'an iron padlock on a post beside a board of operation tables',
    'gf09.lock', 'A lock is tried by hand; the axioms are tried by evaluating sentences on a table, all of them, with no feel for a near fit.'),
  part('a geometry with no parallels', 'globe', 'brass', 'globe-disk',
    'great circles on the glass globe are its lines; any two cross, so "exactly one parallel" fails by having none, and angle sums exceed 180°', 'a glass globe on a brass axis tilted 23.5°, two chalk great circles and a brass triangle',
    'gf09.globe-disk', 'On the globe every two lines meet, twice, at opposite points, and endlessly many join two opposite points: it is not a model of postulates 1 to 4, only a third geometry.'),
  part('the disk model', 'lens', 'glass', 'disk',
    'chalk arcs meeting the rim at right angles are the disk\'s lines; many through one point miss a given line', 'a glass disk in a brass rim on a brass stand, etched with arcs and a brass triangle',
    'gf09.disk', 'The disk looks Euclidean: its "equilateral" triangle has unequal sides in the disk\'s own distance.'),
  part('measuring inside a model', 'ruler', 'brass', 'rim',
    'the brass ruler laid along a radius reads the glass; the disk\'s distance beside it grows without end toward the rim', 'a brass ruler along a radius of the glass disk, ticks at 0.5, 0.9 and 0.99',
    'gf09.ruler', 'The glass reads 0.99 where the disk\'s distance reads 5.29: the model\'s distance is not the glass\'s.'),
]);
