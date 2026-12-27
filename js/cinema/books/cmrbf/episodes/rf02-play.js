/**
 * Film rf02 of the CMRB foundations (book cmrbf), "Rates of change: the derivative": the screenplay (pure data), its index,
 * credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf02) and coverage/s1.json; the narration is
 * in our own words from phase3/ch02.md. Every number in a caption is computed (./rf02-values.js).
 *
 *   chord    a rope between stakes on the dune y = x²: 7.0000, 6.1000, 6.0100, 6.0010; the quotient is 6 + h  (ch02.A.1)
 *   limit    0/0 refused; the ε-δ game; f′(3) = 6; the tangent as a brass straight-edge                       (ch02.A.1)
 *   expo     (eʰ − 1)/h → 1; eˣ is its own slope; other bases carry ln b (1.3863)                           (ch02.A.2)
 *   ridge    a sharp ridge: ropes settle at 1 and −1; no derivative; differentiable implies continuous      (ch02.A.3)
 *   power    a square sand bed grows: strips 2xh, corner h²; the power rule                                 (ch02.B.1)
 *   product  the bed with sides f and g: the product rule, the quotient rule, checked at x = 1             (ch02.B.1)
 *   chain    a brass gear train: ratios multiply (2.0 × 1.5 = 3.0); e^(−x²/2); the ratios change, gears do not (ch02.B.2)
 *   gate     dx* / dI = AB/(A + I)²; c04's gate at rest: store falls, output rises, dT* / dS > 0         (ch02.B.3)
 *   fermat   a marble on a dune: level at an interior crest, proved; ends exempt; x³ flat but no extreme   (ch02.D.1)
 *   bend     the second derivative; g″(K) = −62.5; the Gaussian bends at ±σ: inflection                   (ch02.D.1, D.2)
 *   dunes    two dunes: the midpoint bend decides one crest or two; the marble against the crest          (ch02.D.2)
 *   window   the dunes seen from the stakes: what was built, and the three dives                            (bridge)
 *   coda     Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, keyed as kd } from './rf01-play.js';
import * as V from './rf02-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** What a phone frames per scene: the object (o) or the slate (s), one letter per beat. */
export const OBJ = Object.freeze({
  chord: fr([-2.9, -0.7, 0], 5.6), limit: fr([-2.9, -0.7, 0], 5.0), expo: fr([-2.9, -0.7, 0], 5.6), ridge: fr([-2.95, -0.8, 0], 5.6),
  power: fr([-3.7, -1.6, 0.2], 5.2), product: fr([-3.7, -1.6, 0.2], 5.2), chain: fr([-3.7, -0.7, 0], 4.6), gate: fr([-4.0, -0.6, 0], 4.4),
  fermat: fr([-2.95, -0.9, 0], 5.6), bend: fr([-2.95, -0.9, 0], 5.6), dunes: fr([-2.95, -0.9, 0], 5.6), window: fr([0, -0.6, 0], 7.0), coda: fr([0, -0.6, 0], 7.0),
});
export const PAT = Object.freeze({
  chord: 'ooos', limit: 'ossoo', expo: 'ooso', ridge: 'ooosss', power: 'oooss', product: 'oosss', chain: 'sooso',
  gate: 'ssoos', fermat: 'oooos', bend: 'oosoo', dunes: 'oosoo', window: 'ooooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
/** One shot per beat, so a slate row comes up exactly when the caption that reads it starts. */
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const low = (dur) => [at(0, [-0.6, 3.1, 9.6], [-0.3, -0.9, 0]), at(dur, [-0.3, 3.2, 9.3], [-0.2, -0.9, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const J = (xs) => xs.join(', ');

export const PLAY = Object.freeze(keyed({
  id: 'rf02',
  title: 'Rates of change: the derivative',
  scenes: [
    sc({ id: 'chord', dur: 17, title: 'A rope between two stakes', beats: [
      B(0.4, 'A difference quotient: change in output over change in input.', 'difference quotient'),
      B(4.4, 'On the dune y = x², stakes stand at 3 and 3 + h.'),
      B(8.4, `h = 1, 0.1, 0.01, 0.001: the rope's slope ${J(V.Q_X2)}.`),
      B(12.6, 'Algebra: ((3 + h)² − 9)/h = 6 + h, exactly h above 6.'),
    ] }),
    sc({ id: 'limit', dur: 21, title: 'Where the chords settle', beats: [
      B(0.4, 'Put h = 0 and the quotient is 0/0: no line at all.'),
      B(4.4, 'A limit: name any tolerance ε; staying within δ = ε meets it.', 'limit'),
      B(8.4, `ε = 0.001: h = 0.0009 gives ${V.Q_IN}, within 0.001 of 6.`),
      B(12.6, 'The derivative f′(3) = 6 is the value the quotients settle to.', 'derivative'),
      B(16.8, 'The tangent: the line the chords settle into, slope 6.', 'tangent'),
    ] }),
    sc({ id: 'expo', dur: 17, title: 'The curve that is its own slope', beats: [
      B(0.4, `(eʰ − 1)/h at h = 1 … 0.001: ${J(V.Q_EXP)}.`),
      B(4.4, '(eˣ⁺ʰ − eˣ)/h = eˣ (eʰ − 1)/h, which tends to eˣ · 1.'),
      B(8.4, 'The exponential is its own derivative: slope equals height everywhere.', 'e and ln'),
      B(12.6, `Other bases carry ln b: (2ˣ)′ = 2ˣ ln 2, ${V.TWO_LN2} at 1.`),
    ] }),
    sc({ id: 'ridge', dur: 25, title: 'A ridge has no slope', beats: [
      B(0.4, `A sharp ridge 1 − |x|: from the left the ropes settle at ${V.RIDGE_SHOW.left}.`),
      B(4.4, `From the right at ${V.RIDGE_SHOW.right}: two one-sided limits that disagree.`),
      B(8.4, `No derivative at a corner: the weir [w − Γ]⁺ gives ${V.WEIR_SHOW.left} and ${V.WEIR_SHOW.right}.`),
      B(12.6, 'Theorem: a function differentiable at a point is continuous there.'),
      B(16.8, 'Proof: f(x+h) − f(x) = quotient · h, which tends to f′(x) · 0.'),
      B(20.8, 'The converse fails: the ridge is continuous, yet has no slope.'),
    ] }),
    sc({ id: 'power', dur: 21, title: 'A square bed grows', camera: low(21), beats: [
      B(0.4, 'Four rules build every slope: power, product, quotient and chain.', 'power, product, quotient and chain rules'),
      B(4.4, 'A square bed of side x grows by h: two strips 2xh, corner h².'),
      B(8.4, `(2xh + h²)/h = 2x + h: at x = 1, ${J(V.BED.map((b) => b.quot))}.`),
      B(12.6, 'Whole n: (x + h)ⁿ = xⁿ + n xⁿ⁻¹h + h² terms.'),
      B(16.8, 'Divide by h and let h shrink: (xⁿ)′ = n xⁿ⁻¹.'),
    ] }),
    sc({ id: 'product', dur: 21, title: 'A bed with two sides', camera: low(21), beats: [
      B(0.4, 'Product: a bed with sides f and g; nudge x and both grow.'),
      B(4.4, 'Add and subtract f(x+h)g(x): one side changes at a time.'),
      B(8.4, 'The strips give f g′ + g f′; the corner, of order h², vanishes.'),
      B(12.6, 'Where g ≠ 0: 1/g has slope −g′/g², so (f/g)′ = (f′g − fg′)/g².'),
      B(16.8, `At x = 1, rule and quotient agree: x²eˣ ${V.RULE_AT1[1].rule}, x/(1 + x) ${V.RULE_AT1[2].rule}.`),
    ] }),
    sc({ id: 'chain', dur: 21, title: 'Gears that multiply', model: 'our gears: radii 0.84, 0.42, 0.28', beats: [
      B(0.4, 'Chain rule, both stages differentiable: (f∘g)′(x) = f′(g(x)) · g′(x).'),
      B(4.4, `Gear B turns ${V.RATIO_SHOW[0]} per turn of A; C turns ${V.RATIO_SHOW[1]} per B.`),
      B(8.4, `So C turns ${V.RATIO_SHOW[0]} × ${V.RATIO_SHOW[1]} = ${V.TRAIN} per turn of A: rates multiply.`),
      B(12.6, `e^(−x²/2): inner slope −x, outer eᵘ; at x = 1, ${V.CHAIN_AT1}.`),
      B(16.8, `At x = 2: ${V.CHAIN_AT2}. Slopes change along a curve; gear ratios never do.`),
    ] }),
    sc({ id: 'gate', dur: 21, title: 'How a resting cell answers', model: 'our numbers: A = B = 1', beats: [
      B(0.4, 'x* = B I/(A + I); the quotient rule gives A B/(A + I)².'),
      B(4.4, `Slope at I = 1: ${V.SAT_D1}; a quotient with h = 0.001: ${V.SAT_Q1}.`),
      B(8.4, 'c04\'s gate at rest: store AB/(A + S), output S times store.'),
      B(12.6, `S = 0, 1, 3: store ${V.GATE_Y.join(' ')}, output ${V.GATE_T.join(' ')}.`),
      B(16.8, `dT*/dS = A²B/(A + S)² = ${J(V.GATE_DT)}: store falls, output still rises.`),
    ] }),
    sc({ id: 'fermat', dur: 21, title: 'Level at a crest', beats: [
      B(0.4, 'At an interior peak or hollow, a smooth curve is level: f′ = 0.', 'maximum and minimum'),
      B(4.4, 'Proof at a crest: ropes to the right slope down, quotient ≤ 0.'),
      B(8.4, 'Ropes to the left slope up, ≥ 0; one limit is both, so 0.'),
      B(12.6, 'An end is exempt: on this dune the highest sand is the right end.'),
      B(16.8, 'Level is not enough: x³ is flat at 0, yet keeps climbing.'),
    ] }),
    sc({ id: 'bend', dur: 21, title: 'How fast the slope turns', beats: [
      B(0.4, 'The second derivative f″ is the rate at which the slope changes.', 'second derivative'),
      B(4.4, 'Level with f″ < 0: a crest. Level with f″ > 0: a hollow.'),
      B(8.4, `At w = K = 0.2, g″ = ${V.G2K_RULE}: the per-unit signal's summit.`),
      B(12.6, 'Gaussian, σ = 1: G″ = ((x² − σ²)/σ⁴)G, negative inside ±σ.'),
      B(16.8, 'An inflection: at ±σ the bend changes sign, and the slope is steepest.', 'inflection'),
    ] }),
    sc({ id: 'dunes', dur: 21, title: 'One crest or two', model: 'our widths: σ = 0.5', beats: [
      B(0.4, 'Two equal dunes at ±a: the middle is level by symmetry.'),
      B(4.4, 'So the bend decides: F″(0) = 2e^(−a²/2σ²)(a² − σ²)/σ⁴.'),
      B(8.4, `σ = 0.5, a = 0.4, 0.5, 0.75: F″(0) = ${J(V.MID)}.`),
      B(12.6, 'Negative: one crest. Zero at a = σ. Positive: a hollow, two crests.'),
      B(16.8, 'The marble rolls to the hollow; the theorem watches the crest.'),
    ] }),
    sc({ id: 'window', dur: 21, title: 'The dunes seen from the stakes', beats: [
      B(0.4, 'Slopes from chords; rules from strips and gears; crests from level ground.'),
      B(4.4, 'A relative rate, (dx/dt)/x, is the slope of ln x: dive one.', 'relative rate'),
      B(8.4, 'Dive two: the gliding summit, proving c12\'s rule L < 2K.'),
      B(12.6, 'A Taylor polynomial bends a ruler to hug the curve: dive three.', 'Taylor polynomial'),
      B(16.8, 'Newton\'s method slides down tangents to a root, also in dive three.', 'Newton\'s method'),
    ] }),
    sc({ id: 'coda', dur: 13, title: 'Figure and Ground', beats: [
      B(0.4, 'Figure: a rope of zero length has no slope, so what is f′?'),
      B(4.4, 'Ground: the value every short rope settles to. No rope is that.'),
      B(8.6, 'Next: rf03, the integral. Prepares c03, c04, c12, c13 and c16.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: difference quotients and limits, the derivative rules, Fermat\'s rule and the second derivative; on Wikipedia, Derivative, Chain rule, Inflection point and Gear train (CC BY-SA 4.0); OpenStax Calculus Volume 1, chapter 3 and section 4.3 (CC BY-NC-SA 4.0)',
  href: 'https://openstax.org/books/calculus-volume-1/pages/3-introduction',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores derivative.js and rf02-film.js and the cmrb cores gate.js and gauss.js; the gear radii and A = B = 1 are our choices, labelled on screen. How the sources were used: the scenes were designed first from standard calculus; the Wikipedia article Chain rule was the one source read while building that changed the film, in its chain-rule scene of gears; Derivative, Inflection point, Gear train (how the gears are built), the OpenStax chapter and its section 4.3 (Fermat\'s theorem) were read after the scenes were designed and only confirmed them.',
});

export const CAST = Object.freeze([
  part('the chord and its limit', 'rope', 'thread', 'chord',
    'a rope pulled taut between two stakes is the chord; its slope is the difference quotient, 7.0000 down to 6.0010 as the stakes close', 'a thread rope between two surveyor\'s stakes on the flank of the dune y = x²',
    'rf02.rope', 'At h = 0 the rope vanishes, while the limit is the value the slopes settle to and never a rope of zero length.'),
  part('the two points of the chord', 'surveyor\'s stake', 'wood', 'limit',
    'the stakes are x and x + h; drawn together, the rope settles on the tangent the brass straight-edge shows', 'two wooden stakes driven into the sand, the second walking to the first',
    'rf02.rope', 'Stakes have thickness and cannot meet at one point, while x and x + h can be as close as any tolerance asks.'),
  part('a corner', 'ridge', 'sand', 'ridge',
    'a sharp ridge 1 − |x|: ropes from the left settle at slope 1, from the right at −1, and never agree', 'a ridge of sand with two ropes climbing to its crest from either side',
    'rf02.rope', 'Real sand slumps to a rounded crest at its angle of repose, so a perfectly sharp ridge is an idealisation.'),
  part('the rules', 'gear', 'brass', 'chain',
    'gear ratios are the stages\' derivatives; turning the first gear, the last turns by their product (2.0 × 1.5 = 3.0)', 'three brass gears on axles standing out of an oak board',
    'rf02.gears', 'A gear keeps one ratio for ever, while a real derivative changes from point to point along the curve.'),
  part('the protractor\'s reading', 'protractor', 'brass', 'chord',
    'the needle lies along the rope, so its angle reads the chord\'s slope', 'a brass half ring clipped to the first stake, its needle on the rope',
    'rf02.rope', 'A protractor reads an angle on the stage, while the slope is rise over run in the function\'s own units.'),
  part('extremes', 'marble', 'glass', 'fermat',
    'the marble rests where the sand is level: a crest (f″ < 0) or a hollow (f″ > 0)', 'a glass marble on a dune of profile x³ − 3x',
    'rf02.marble', 'A marble settles only in hollows, while Fermat\'s rule is as much about crests, where a marble will not stay.'),
  part('one crest or two', 'sand dune', 'sand', 'dunes',
    'two dunes slide apart; the bend of the middle, F″(0), turns from negative to positive at a = σ and the crest splits', 'two sand dunes sliding apart under a glass marble',
    'rf02.marble', 'The marble rolls to the hollow while the summit the theorem is about is a crest: watch the crest, not the marble.'),
]);
