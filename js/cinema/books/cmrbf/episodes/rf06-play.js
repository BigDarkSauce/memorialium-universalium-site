/**
 * Film rf06 of the CMRB foundations (book cmrbf), "Vectors, dot products and normalisation": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf06) and coverage/s2.json; the
 * narration is in our own words from phase3/ch06.md. Every number in a caption is computed (./rf06-values.js).
 *
 *   stones    a vector as a list and as an arrow; (3, 4) + (1, 2) = (4, 6) walked and added; v + u = u + v     (ch06.A.1)
 *   scale     2u = (6, 8), length 10; −u; (1, 2, 1) against (10, 20, 10); a background 0.5 → 0.857; √n        (ch06.A.2, A.3)
 *   chain     the walk (3, 4): lanes 7, chain 5, longest lane 4; (1, 2, 1): 4, 2.449, 2                       (ch06.B.1)
 *   axioms    unit diamond, circle, square; (1, 1): 2, 1.414, 1; N1-N3; the count of non-zero entries fails  (ch06.B.1, B.2)
 *   triangle  |u + v| ≤ |u| + |v| derived line by line from Cauchy-Schwarz; 0 of 40 sampled pairs fail         (ch06.B.2, B.3)
 *   shadow    u·v = 11; the law of cosines gives |u||v| cos θ; cos 0.9839, 10.30°; 90° and past it          (ch06.C.1)
 *   schwarz   |u − t v|² ≥ 0, the discriminant; 484 − 500 = −16; equality for (1, 2, 3) and (2, 4, 6)       (ch06.C.2)
 *   choice    ART's S·z picks the long z₂ (2 against 4); cosines 1.000 and 0.707 pick z₁; length as message  (ch06.C.3)
 *   pattern   the list becomes columns of mercury (bridge)
 *   tray      unit sum (0.25, 0.50, 0.25), unit length (0.408, 0.816, 0.408); ratios kept; 0/0             (ch06.D.1)
 *   shunt     the shunting equilibrium derived; (0.2, 0.4, 0.2), total 0.8; factor 0.9756; A as σ          (ch06.D.2, B.3)
 *   light     the hold: Keep the pattern, change the light
 *   ring      the dives: projection, apertures, the population vector, the fuzzy AND (bridge)
 *   coda      Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, SLATE, phoned, cuts } from './rf01-play.js';
import * as V from './rf06-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** A phone framing arrives this long after its caption starts: once the thing it frames has gathered and settled. */
export const ARRIVE = 1.2;
/** What a phone frames at each caption: o (the object), p (a second object) or s (the slate), one letter per beat. */
const PD = fr([-3.05, -1.8, 0.55], 5.2); const LOOPS = fr([0.45, -1.55, 0.95], 3.4); const SILL = fr([0.65, -1.3, 1.1], 3.4);
const BENCH = fr([-3.1, -0.55, 0.3], 4.6); const TRAY = fr([-3.85, -0.85, 0.2], 3.8); const RING = fr([-3.0, -1.6, -0.2], 4.9);
export const OBJ = Object.freeze({
  stones: { o: PD }, scale: { o: PD, p: SILL }, chain: { o: PD }, axioms: { o: PD, p: LOOPS }, triangle: { o: PD },
  shadow: { o: BENCH }, schwarz: { o: fr([-3.0, -0.55, 0], 5.5) }, choice: { o: fr([-3.05, -0.6, 0.3], 5.2) }, pattern: { o: TRAY },
  tray: { o: TRAY }, shunt: { o: fr([-3.7, -0.85, 0.2], 3.9) }, light: { o: fr([-3.7, -0.85, 0.2], 3.9) }, ring: { o: RING }, coda: { o: PD },
});
export const PAT = Object.freeze({
  stones: 'soooo', scale: 'ooppso', chain: 'oooo', axioms: 'posoo', triangle: 'ossso', shadow: 'sssoo', schwarz: 'ssoso',
  choice: 'oooos', pattern: 'os', tray: 'oooo', shunt: 'ossoo', light: 'oooo', ring: 'sssos', coda: 'ooo',
});
/** The framing times of a scene: [[t, frame], ...], one entry per change; a change arrives ARRIVE s into its caption. */
export function framesOf(s, obj = OBJ[s.id], pat = PAT[s.id]) {
  const out = [];
  s.beats.forEach((b, i) => { const v = pat[i] === 's' ? SLATE : obj[pat[i]]; if (!out.length) out.push([0, v]); else if (out.at(-1)[1] !== v) out.push([Math.round((b.at + ARRIVE) * 100) / 100, v]); });
  return out;
}
/** 1 while a phone frames an object, 0 while it frames the slate, eased over the 0.8 s before each change. */
export function objAt(fs) {
  return (l) => { const i = fs.findIndex(([t]) => t > l); const cur = (i < 0 ? fs.at(-1) : fs[i - 1])[1] === SLATE ? 0 : 1; if (i < 0) return cur; const nxt = fs[i][1] === SLATE ? 0 : 1; const u = Math.min(1, Math.max(0, (l - (fs[i][0] - 0.8)) / 0.8)); return cur + (nxt - cur) * u * u * (3 - 2 * u); };
}
/** Labels beside objects fade while a phone frames the slate. */
export function gateLabels(sets, play, obj = OBJ, pat = PAT) {
  return Object.fromEntries(Object.entries(sets).map(([id, st]) => {
    const sc = play.scenes.find((x) => x.id === id); if (!st.labels || !sc || !pat[id]) return [id, st];
    const oa = objAt(framesOf(sc, obj[id], pat[id]));
    return [id, { ...st, labels: (l, end) => st.labels(l, end).map((x) => (x ? { ...x, alpha: (x.alpha ?? 1) * oa(l) } : x)) }];
  }));
}
export const keyed = (play, obj = OBJ, pat = PAT) => ({ ...play, scenes: play.scenes.map((s) => {
  const keys = s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c));
  return { ...s, camera: pat[s.id] ? phoned(keys, cuts(framesOf(s, obj[s.id], pat[s.id]))) : keys, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) };
}) });

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const high = (dur) => [at(0, [-0.3, 4.6, 8.3], [-0.2, -1.4, -0.3]), at(dur, [-0.1, 4.7, 8.1], [-0.1, -1.4, -0.3])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const EX = 'our example: u = (3, 4), v = (1, 2)';

export const PLAY = Object.freeze(keyed({
  id: 'rf06',
  title: 'Vectors, dot products and normalisation',
  scenes: [
    sc({ id: 'stones', dur: 21, title: 'One move, two readings', model: EX, camera: high(21), beats: [
      B(0.4, 'A vector is an ordered list of numbers, its components.', 'vector'),
      B(4.4, 'u = (3, 4): three stones east, four north. Order matters.', 'component'),
      B(8.4, 'Walk u, then walk v from where u ends: head to tail.', 'addition head to tail'),
      B(12.6, `Walking ends on ${V.vec(V.SUM)}; adding the lists gives ${V.vec(V.SUM)} too.`),
      B(16.8, 'Walk v first, then u: the same stone. Addition commutes.'),
    ] }),
    sc({ id: 'scale', dur: 25, title: 'Longer, not turned', model: EX, camera: high(25), beats: [
      B(0.4, `2u = ${V.vec(V.TWO_U)}: length ${V.LEN_2U} against ${V.LEN_U}, the same direction.`, 'scaling'),
      B(4.4, `−u = ${V.vec(V.NEG_U)} walks back: u + (−u) = 0, home again.`),
      B(8.4, '(1, 2, 1) and (10, 20, 10): one pattern, two intensities.'),
      B(12.6, `A background of 5 gives ${V.BG_SHOW.v}: flank to centre ${V.BG_SHOW.before} → ${V.BG_SHOW.after}.`),
      B(16.8, `The all-ones vector has length √n: ${V.ONES4} at n = 4, ${V.ONES100} at 100.`),
      B(20.8, 'A hundred cells have no pond to walk: direction is computed.'),
    ] }),
    sc({ id: 'chain', dur: 17, title: 'Three ways to measure a walk', model: 'our example: the walk (3, 4)', camera: high(17), beats: [
      B(0.4, 'Three lengths of one walk, from the start stone to (3, 4).', 'L1, L2 and maximum norms'),
      B(4.4, `Along the lanes: 3 + 4 = ${V.N3.l1}, the L1 length.`),
      B(8.4, `The chain straight across: √(3² + 4²) = ${V.N3.l2}, the L2 length.`),
      B(12.6, `The longest lane: ${V.N3.mx}, the maximum. For (1, 2, 1): ${V.N121.l1}, ${V.N121.l2}, ${V.N121.mx}.`),
    ] }),
    sc({ id: 'axioms', dur: 21, title: 'What makes a length', camera: high(21), beats: [
      B(0.4, 'Unit loops of thread: L1 a diamond, L2 a circle, max a square.'),
      B(4.4, `The diagonal (1, 1) has lengths ${V.N11.l1}, ${V.N11.l2} and ${V.N11.mx}.`),
      B(8.4, 'A length: never negative, zero only for 0, and |kv| = |k||v|.'),
      B(12.6, 'Third, the triangle inequality: |u + v| ≤ |u| + |v|.', 'triangle inequality'),
      B(16.8, `Counting non-zero entries fails: 2 × (1, 0) still counts ${V.L0.two}.`),
    ] }),
    sc({ id: 'triangle', dur: 21, title: 'Two chains against one', model: EX, camera: high(21), beats: [
      B(0.4, `Chains: |u| = ${V.TRI.u} and |v| = ${V.TRI.v}; straight across, ${V.TRI.sum}.`),
      B(4.4, '|u + v|² = |u|² + 2 u·v + |v|², by expanding.'),
      B(8.4, 'Bound u·v by |u·v|, then by |u||v|: Cauchy–Schwarz, proved next.'),
      B(12.6, 'So |u + v|² ≤ (|u| + |v|)²; square roots keep the order.'),
      B(16.8, `Our 40 random pairs: ${V.TRI_FAILS} failures. A sample illustrates; algebra proves.`),
    ] }),
    sc({ id: 'shadow', dur: 21, title: 'A rod\'s shadow on a ruler', model: EX, beats: [
      B(0.4, `Dot product: multiply matching components and add. (3, 4)·(1, 2) = ${V.DOT}.`, 'dot product'),
      B(4.4, 'By algebra: |u − v|² = |u|² + |v|² − 2 u·v.'),
      B(8.4, 'The law of cosines has 2|u||v| cos θ there: u·v = |u||v| cos θ.'),
      B(12.6, `cos θ = ${V.DOT}/(5 × ${V.NV}) = ${V.COS}, so θ = ${V.ANGLE_S}°.`, 'angle'),
      B(16.8, `At 90° no shadow: (1, 1)·(1, −1) = ${V.ORTH}. Past it, a minus sign.`),
    ] }),
    sc({ id: 'schwarz', dur: 21, title: 'A parabola that never dips', model: EX, beats: [
      B(0.4, 'Cauchy–Schwarz: |u·v| ≤ |u||v| for every pair, in any dimension.', 'Cauchy-Schwarz'),
      B(4.4, '|u − t v|² is a squared length: never negative, for every t.'),
      B(8.4, `Expanded: ${V.PAR_SHOW.a}t² − ${V.PAR_SHOW.b}t + ${V.PAR_SHOW.c}, a parabola that never dips below zero.`),
      B(12.6, 'At most one root, so 4(u·v)² − 4|u|²|v|² ≤ 0.'),
      B(16.8, `Equality means multiples: (1, 2, 3)·(2, 4, 6) = ${V.EQ_SHOW.dot} = |u||v|.`),
    ] }),
    sc({ id: 'choice', dur: 21, title: 'The longer rod wins', model: 'our example: input S = (1, 1, 0, 0), two stored patterns', beats: [
      B(0.4, 'ART scores an input against each stored pattern by the dot product.'),
      B(4.4, 'z₁ is exactly the input; z₂ is long and uniform.'),
      B(8.4, `S·z₁ = ${V.ART.t1} but S·z₂ = ${V.ART.t2}: length wins, not agreement.`),
      B(12.6, `Divide by both lengths: cosines ${V.ART.c1} and ${V.ART.c2}. z₁ wins.`, 'cosine similarity'),
      B(16.8, 'Blind to scale, cos(I, 10I) = 1; sometimes length is the message.'),
    ] }),
    sc({ id: 'pattern', dur: 10, title: 'From arrows to columns', beats: [
      B(0.4, 'Now keep the pattern: the list (1, 2, 1) becomes three mercury columns.'),
      B(5.0, 'Comparing arrows ignored length; a network must also bound it.'),
    ] }),
    sc({ id: 'tray', dur: 17, title: 'Shares that survive any pour', model: 'our example: I = (1, 2, 1)', beats: [
      B(0.4, `Normalise: divide by the total for unit sum, ${V.SUM1_S}.`, 'normalisation'),
      B(4.4, `Or by the L2 length √6 for unit length: ${V.LEN1_S}.`),
      B(8.4, 'Ratios survive: (vᵢ/c)/(vⱼ/c) = vᵢ/vⱼ. Pour ten times more, same shares.', 'ratio invariance'),
      B(12.6, 'The zero vector has no direction: 0/0. Empty columns, nothing to share.'),
    ] }),
    sc({ id: 'shunt', dur: 21, title: 'A network that divides by itself', model: 'our example: A = B = 1, I = (1, 2, 1)', beats: [
      B(0.4, 'Shunting cell i: decay, excitation up to B, inhibition by all others.'),
      B(4.4, 'At rest the xᵢ Iᵢ terms cancel: xᵢ (A + I) = B Iᵢ.'),
      B(8.4, 'So xᵢ = θᵢ · B I/(A + I): the pattern, times one factor.'),
      B(12.6, `${V.vec(V.P121)} gives ${V.SHUNT.x}, total ${V.SHUNT.total}; ×10 gives factor ${V.SHUNT.f10}.`),
      B(16.8, 'A acts as a semi-saturation constant: zero in, zero out, never above B.'),
    ] }),
    sc({ id: 'light', dur: 17, title: 'Keep the pattern, change the light', hold: { at: 14.6, id: 'light' }, beats: [
      B(0.4, 'Your turn: three input dials and a brightness dial, from ×1 to ×1000.'),
      B(4.4, 'Set the inputs so the columns keep the pattern (2, 1, 3), however bright.'),
      B(8.4, 'Then find the first brightness whose total passes 0.95 B.'),
      B(12.6, 'The shares never move; only the total climbs toward B.'),
    ] }),
    sc({ id: 'ring', dur: 21, title: 'Ropes, slits and stencils', camera: high(21), beats: [
      B(0.4, 'Dive one: projection, the part of u along d, derived.', 'projection'),
      B(4.4, 'A slit sees only the normal component of a moving edge.', 'normal component'),
      B(8.4, 'Two slits fix the motion: the intersection of constraints.', 'intersection of constraints'),
      B(12.6, 'Ropes from tuned cells pull a ring: the population vector.', 'population vector'),
      B(16.8, 'Dive two: the fuzzy AND, light through two stencils, and ART\'s tests.', 'fuzzy AND'),
    ] }),
    sc({ id: 'coda', dur: 13, title: 'Figure and Ground', camera: high(13), beats: [
      B(0.4, 'Figure: if brightness changes every number, how is a face the same?'),
      B(4.4, 'Ground: keep its direction, the ratios; let its length carry the light.'),
      B(8.6, 'Next: rf07, matrices. Prepares c03, c08, c09, c12, c13 and c16.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard linear algebra in our own words: vectors as lists and arrows, norms and their axioms, the dot product from the law of cosines, Cauchy–Schwarz by the discriminant and the triangle inequality from it, cosine similarity, normalisation and the shunting equilibrium, worked from our own synthesis; OpenStax Calculus Volume 3, section 2.3 The Dot Product (CC BY-NC-SA 4.0); K. Kuttler, A First Course in Linear Algebra, section 4.7 The Dot Product, on LibreTexts (CC BY 4.0); M. Carandini and D. J. Heeger, Normalization as a canonical neural computation, Nature Reviews Neuroscience 2011 (open on PubMed Central); on Wikipedia, Adaptive resonance theory and Gunter\'s chain (CC BY-SA 4.0)',
  href: 'https://openstax.org/books/calculus-volume-3/pages/2-3-the-dot-product',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores linalg.js and rf06-film.js and the cmrb cores shunting.js, art.js, motion.js and motor.js; the vectors u = (3, 4), v = (1, 2), I = (1, 2, 1), the stored patterns, A = B = 1 and the sample of 40 pairs (seed 2026) are our examples, labelled on screen. Each stone the walker stands on is a step of the walk; each chain is as long as the length it shows.',
});

export const CAST = Object.freeze([
  part('the two readings of a vector', 'stepping stones', 'stone', 'stones',
    'a move of (3, 4) is three stones east and four north, chalked on the slate as a list; walking u then v ends on the stone (4, 6) that adding the lists gives, and walking v first ends there too', 'a pond with a lattice of stepping stones, a wooden walker, brass arrows laid on the stones, a slate',
    'rf06.stones', 'A hundred-cell pattern has no stones to walk: the pond fades and only the arithmetic on the slate is left.'),
  part('the three lengths', 'measuring chain', 'iron', 'chain',
    'a measuring chain pulled straight from the start stone to (3, 4) is 5 units long, tagged at every unit, against 7 along the lanes and 4 for the longest lane', 'an iron chain with brass tally tags between two stepping stones, a chalk lane path, a brass rod along one lane',
    'rf06.chain', 'Doubling (1, 0) leaves its count of non-zero entries at 1: a rust cross marks the scaling axiom that count fails.'),
  part('the dot product and cosine', 'rod', 'brass', 'shadow',
    'a brass rod as long as |u| hinged on a ruler along v casts, under light falling straight down, a shadow |u| cos θ = 4.919; shadow times |v| is u·v = 11', 'a stone bench with a brass ruler, a brass rod on a hinge, rays of light and the rod\'s shadow',
    'rf06.shadow', 'Tilted past 90° the shadow falls behind the hinge, and a minus sign must be written: a shadow has no negative length.'),
  part('normalisation and the shunting bound', 'mercury', 'mercury', 'shunt',
    'mercury in three open columns on one tray stands at the shunting equilibrium (0.2, 0.4, 0.2); the wider total column stands at 0.8 and rises toward its ring at B but never reaches it', 'open columns of mercury in stone cups on a brass tray, brass rings at the ceiling B, a wider column for the total',
    'rf06.tray', 'A flask holds a fixed amount from the start; the network makes its own bound from A and B, and an empty pour leaves the columns at zero.'),
  part('cosine against the dot product', 'shadow', 'shadow', 'choice',
    'the long uniform rod z₂ casts the longer shadow on the input\'s ruler (S·z₂ = 4 against 2), but divided by its length it agrees less (cosine 0.707 against 1.000)', 'two brass rods on one bench, each with its shadow on the input\'s ruler',
    'rf06.shadow', 'The picture lives in a plane while S and z have four components; the angle shown is the computed one, not seen.'),
]);
