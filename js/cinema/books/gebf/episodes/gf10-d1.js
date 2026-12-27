/**
 * Deep dive gf10d1 of the GEB foundations (book gebf), "Countable models of everything" (plan section 4, gf10 dive 1;
 * coverage/s3.json scene `stamp-map`): all the truths of arithmetic with c > n̄ for every n, each finite part met at
 * c = 1 + max n, so a model with a number past every numeral; downward Löwenheim–Skolem from the countable term model (closed
 * terms counted by depth), upward stated; Skolem's paradox resolved; categoricity: one countable dense order by back and
 * forth (six steps shown), 2^ℵ₀ countable models of PA stated, second-order PA categorical.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, clamp01, ease, plaque, BENCH_Y, rulerFrame, ruler, bead, sign, stamp, COAST, brick, fence, unitRule } from './gf10-kit.js';
import { A, G } from '../palettes/kit.js';
import { phoned, cuts, fr } from './gf10-play.js';
import * as V from './gf10-values.js';

export { PROOFS } from './gf10-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d) => [at(0, [0.0, 0.7, 10.6], [0.0, -0.1, 0], 11), at(d, [0.3, 0.8, 10.2], [0.1, -0.1, 0], 11)];
const SLATE = [3.4, -0.3, -0.2];
const D1 = ['0', 'S0', '(0+0)', '(0·0)'];
const BF = V.BF;
const Q = V.showQ;

const PH = Object.freeze({
  ruler: fr([-2.4, -0.9, 0], 5.6), far: fr([-2.1, -0.6, 0], 6.0), slate: fr([3.4, -0.3, 0], 4.6), stamp: fr([-2.4, -1.0, 0], 5.4), fence: fr([-2.4, -1.0, 0], 5.4), rules: fr([-2.7, -0.8, 0], 4.8),
});

export const PLAY = Object.freeze(keyed({
  id: 'gf10d1',
  title: 'Countable models of everything',
  scenes: [
    {
      id: 'beyond', dur: 22, title: 'All the truths, and one more number',
      beats: [
        { at: 0.4, say: 'All the truths of arithmetic, a new constant c, and every c > n̄.' },
        { at: 4.4, say: 'A finite part names finitely many signs; let m be the largest n.' },
        { at: 8.4, say: `ℕ with c = m + 1 meets it: for ${V.HANDFUL.join(', ')}, ${V.BEAD}.` },
        { at: 12.4, say: 'Compactness: one model meets all of it, every truth of arithmetic and every sign.' },
        { at: 16.6, say: 'Its c lies past every numeral, so it is not ℕ: a supernatural number.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.slate], [5.1, PH.ruler], [17.3, PH.far]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4), step(16.6)],
    },
    {
      id: 'stamp', dur: 20, title: 'A country on a stamp',
      model: 'our bricks: the closed terms of arithmetic',
      beats: [
        { at: 0.4, say: 'Downward Löwenheim–Skolem: a consistent theory in a countable language has a countable model.' },
        { at: 4.4, say: 'Henkin\'s house is built of closed terms, and terms are finite strings.' },
        { at: 8.4, say: `Closed terms by depth: ${V.TERMS_BY_DEPTH.join(', ')}: finitely many at each depth.` },
        { at: 12.4, say: 'Upward, stated: a theory with an infinite model has models of every larger size.' },
        { at: 16.4, say: 'So even the theory of the real numbers has a countable model.' },
      ],
      camera: phoned(wide(20), cuts([[0, PH.slate], [5.1, PH.stamp]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
    {
      id: 'skolem', dur: 20, title: 'Uncountable, from inside',
      beats: [
        { at: 0.4, say: 'Set theory proves uncountable sets exist: Cantor\'s diagonal is a proof in it.' },
        { at: 4.4, say: 'Yet if set theory is consistent, it has a countable model. A paradox?' },
        { at: 8.4, say: 'Inside, uncountable means: no matching with ℕ is a set of the model.' },
        { at: 12.4, say: 'The matching we draw from outside is not among the model\'s sets.' },
        { at: 16.2, say: 'So "uncountable" is relative to the functions a model holds.' },
      ],
      camera: phoned(wide(20), cuts([[0, PH.slate], [9.1, PH.fence]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
    {
      id: 'categorical', dur: 22, title: 'One countable order',
      model: 'our two orders: halves of halves, and all fractions',
      beats: [
        { at: 0.4, say: 'Categorical in a size: every two models of that size are copies.' },
        { at: 4.4, say: 'Dense orders without ends: one countable model, built by back and forth.' },
        { at: 8.4, say: `${BF.length} steps match ${BF.map((s) => Q(s.pair[0])).slice(0, 3).join(', ')}, ... to fractions, keeping every order.` },
        { at: 12.4, say: 'First-order PA has 2^ℵ₀ countable models: stated, not proved here.' },
        { at: 16.6, say: 'Second-order PA has one, but its logic has no complete proof system.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.slate], [5.1, PH.rules]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: a model of all the truths of arithmetic with a number past every numeral by compactness, downward and upward Löwenheim–Skolem, Skolem\'s paradox, countable categoricity by back and forth; read before the design: the Stanford Encyclopedia of Philosophy, "Skolem\'s Paradox" and "First-order Model Theory", and V. Gitman, "An introduction to nonstandard models of arithmetic" (open talk notes); on Wikipedia, "Non-standard model of arithmetic"; on how a rule is marked, Wikipedia, "Dividing engine" (CC BY-SA 4.0)',
  href: 'https://plato.stanford.edu/entries/paradox-skolem/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The bead\'s place is henkin.compactWitness, the term counts fol.countTerms, the 512 maps cardinal.cantorCheck, the six steps gf09-cinema.backAndForth; upward Löwenheim–Skolem, the 2^ℵ₀ countable models of PA and the categoricity of second-order PA are stated with their sources, not proved here.',
});

// ================================================ beyond =================================================================
const RR = rulerFrame(-4.8, 3.9, 100, { step: 5, every: 2, far: 1.5 });
const BEYONDL = ['all truths of arithmetic', '  + c > n̄ for every n', 'a finite part: m = largest n', `  ℕ, c = m + 1: ${V.HANDFUL.join(', ')} → ${V.BEAD}`, 'compactness: one model', '  of all of it', 'c past every numeral:', '  not ℕ; GEB\'s supernatural'];
const beyond = set('by', (l) => {
  const u = ease((l - 8.6) / 1.4); const far = ease((l - 16.8) / 1.6);
  const x = l < 16.6 ? RR.xOf(20 + (V.BEAD - 20) * u) : RR.xOf(V.BEAD) + (RR.x0 + RR.len + RR.far * 0.75 - RR.xOf(V.BEAD)) * far;
  return [
    floor('by-floor'),
    ...ruler('byr', RR, [0, 20, 40, 60, 80, 100]),
    ...V.HANDFUL.flatMap((n, k) => sign(`bys${k}`, RR, n, k, { h: 0.15, from: 1, ink: l >= 9.4 ? 'gold' : 'chalk' })),
    bead('byb', RR, 0, { x }),
    ...plaque('by-far', -0.3, ['far: copies of ℤ,', 'ordered like fractions', '(next station)'], { z: -0.75, y: BENCH_Y + 0.95, h: 0.155, from: 4, float: 'a note on a board hung behind the far end of the rule' }),
    ...proof('by-pf', SLATE, BEYONDL, { h: 0.15, froms: [0, 0, 1, 2, 3, 3, 4, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.6], [0, 0, 1, 2, 3, 3, 4, 4]) }),
  ];
}, (l, end) => [
  lab('stop', 'the rule stops; the numerals do not', [RR.x0 + RR.len / 2 + 0.4, GROUND + 2.2, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 13.0, 13.6, 16.2, 16.6) }),
]);

// ================================================ stamp ==================================================================
const BX = [-2.8, -1.92, -1.04, -0.16];
const STAMPL = ['consistent, countable', '  language ⇒ countable model', 'Henkin: elements = closed', '  terms (finite strings)', `by depth: ${V.TERMS_BY_DEPTH.join(', ')}`, 'upward (stated): an infinite', '  model ⇒ every larger size'];
const stampSet = set('sp', (l) => [
  floor('sp-floor'),
  ...stamp('spst', [-4.3, -0.85, 0.2], 1.2, 0.95, COAST),
  ...D1.flatMap((t, k) => brick(`spb${k}`, BX[k], 0.1, t, false, { from: 1 })),
  ...plaque('sp-d', -3.85, [`depth ≤ 1: ${V.TERMS_BY_DEPTH[1]} terms`], { z: 1.0, h: 0.13, ink: 'gold', from: 2 }),
  ...proof('sp-pf', SLATE, STAMPL, { h: 0.15, froms: [0, 0, 1, 1, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 1, 1, 2, 3, 3]) }),
], (l, end) => [
  lab('stamp', 'a country on a stamp', [-3.0, GROUND + 1.85, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 16.6, 17.2, 20.0, 20.0) }),
  lab('bricks', 'each brick: a finite string', [-1.9, GROUND + 1.25, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ skolem =================================================================
const SX = [-4.0, -3.3, -2.6, -1.9];
const SKOL = ['set theory: uncountable', '  sets exist (Cantor)', `  ${V.CANTOR3.maps} maps, 3 things → 8 subsets:`, `  ${V.CANTOR3.missed} miss one`, 'consistent ⇒ a countable', '  model M', 'in M: no matching set', '  between X and ℕ', 'the outside matching:', '  not a set of M'];
const skolem = set('sk', (l) => [
  floor('sk-floor'),
  ...fence('skf', -4.5, -1.4, -0.4, 0.5),
  { id: 'sk-x', kind: 'spheres', material: 'stone', channel: 2, tint: '#d8d0c2', points: SX.map((x) => [x, GROUND + 0.14, -0.1]), radius: 0.14, g: 60 },
  { id: 'sk-n', kind: 'spheres', material: 'brass', channel: 2, points: SX.map((x) => [x, GROUND + 0.12, 0.25]), radius: 0.12, g: 50, from: 1 },
  { id: 'sk-match', kind: 'tubes', material: 'brass', channel: 2, paths: SX.map((x) => Array.from({ length: 9 }, (_, j) => { const u = j / 8; return [x + 0.05 * Math.sin(Math.PI * u), GROUND + 0.26 + 0.8 * Math.sin(Math.PI * u), -0.1 + 0.35 * u]; })), thick: 0.016, g: 80, from: 3, float: 'threads drawn over the fence from outside' },
  ...plaque('sk-px', -0.65, ['inside the fence:', 'the model\'s sets', 'brass: our matching'], { z: 0.9, h: 0.135, inks: ['chalk', 'chalk', 'gold'], from: 2 }),
  ...proof('sk-pf', SLATE, SKOL, { h: 0.14, froms: [0, 0, 0, 0, 1, 1, 2, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 0, 0, 1, 1, 2, 2, 3, 3]) }),
], (l, end) => [
  lab('rel', 'the model is right about itself', [-2.95, GROUND + 1.45, 0.3], { tone: 'gold', size: 'xs', alpha: end(16.6) }),
]);

// ================================================ categorical ============================================================
const UA = unitRule('cta', -4.6, -0.9, GROUND + 1.45, 0);
const UB = unitRule('ctb', -4.6, -0.9, GROUND + 0.6, 0);
const CATL = ['κ-categorical: models of', '  size κ are all copies', 'dense, no ends: one', '  countable model (Cantor)', ...BF.map((s) => `  ${s.step} ${s.side}: ${Q(s.pair[0])} ↔ ${Q(s.pair[1])}`), 'PA: 2^ℵ₀ countable models', 'second-order PA: one'];
const categorical = set('ct', (l) => {
  const shown = l < 8.4 ? 0 : Math.min(BF.length, 1 + Math.floor((l - 8.4) / 0.6));
  const pairs = BF.slice(0, shown).map((s) => s.pair);
  return [
    floor('ct-floor'),
    ...UA.pieces, ...UB.pieces,
    pairs.length ? { id: 'ct-ba', kind: 'spheres', material: 'gold', channel: 2, points: pairs.map(([a]) => [UA.xOf(a), UA.y + 0.07, 0.03]), radius: 0.06, g: 20 * pairs.length, float: 'beads on a brass rule' } : null,
    pairs.length ? { id: 'ct-bb', kind: 'spheres', material: 'brass', channel: 2, points: pairs.map(([, b]) => [UB.xOf(b), UB.y + 0.07, 0.03]), radius: 0.06, g: 20 * pairs.length, float: 'beads on a brass rule' } : null,
    pairs.length ? { id: 'ct-th', kind: 'tubes', material: 'thread', channel: 2, tint: '#d8cfb8', paths: pairs.map(([a, b]) => [[UA.xOf(a), UA.y + 0.02, 0.05], [UB.xOf(b), UB.y + 0.1, 0.05]]), thick: 0.01, g: 30 * pairs.length, float: 'threads pairing beads on two rules' } : null,
    ...plaque('ct-pa', -2.75, ['top: halves of halves', 'bottom: all fractions'], { z: 0.9, h: 0.12, from: 1 }),
    ...proof('ct-pf', SLATE, CATL, { h: 0.13, froms: [0, 0, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.6], [0, 0, 1, 1, 2, 2, 2, 2, 2, 2, 3, 4]) }),
  ];
}, (l, end) => [
  lab('order', 'each thread keeps all the order', [-2.75, GROUND + 2.0, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 12.0, 12.6, 16.2, 16.6) }),
]);

export const SETS = Object.freeze({ beyond, stamp: stampSet, skolem, categorical });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const ANCHORS = G('Paper and fences', A('stamp', 'a small picture standing for a vast country'), A('fence', 'the edge of what one model contains'), A('pin', 'one matched pair held in place'));

export const CAST = Object.freeze([
  part('a nonstandard number', 'bead', 'gold', 'beyond',
    'the gold bead is c; each handful of signs c > n is met by sliding it to 1 + the largest n; all at once it sits past every mark', 'a gold bead on an iron rule marked 0 to 100, with sign plates on posts behind',
    'gf10d1.beyond', 'A rule\'s far stretch is a line; the nonstandard part is copies of ℤ ordered like the fractions, with no continuity at all.'),
  part('the numerals', 'ruler', 'iron', 'beyond',
    'the marks cut one by one are the numerals 0, S0, SS0, ...; mark n is the numeral with n S\'s', 'an iron rule on a stone bench, marks every 5, numbers on a strip in front',
    'gf10d1.ruler', 'The rule stops at 100 because it is drawn; the numerals have no last one.'),
  part('a countable model', 'brick', 'stone', 'stamp',
    'each stone brick is a closed term of arithmetic, a finite string: 0, S0, (0+0), (0·0) at depth one', 'four stone bricks named by plates, beside a postage stamp on a little easel',
    'gf10d1.stamp', 'Four bricks are shown; the term model has countably many, and some are glued together where the theory proves them equal.'),
  part('what one model contains', 'fence', 'wood', 'skolem',
    'the fence encloses the model\'s sets; the brass threads drawn over it from outside are a matching the model does not contain', 'a wooden fence round stones and brass counters, brass threads arching over it',
    'gf10d1.skolem', 'A fence is something we can climb; a model has no outside of its own, and what it lacks is invisible from inside.'),
]);
