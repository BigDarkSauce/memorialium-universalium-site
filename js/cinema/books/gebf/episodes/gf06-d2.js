/**
 * Deep dive gf06d2 of the GEB foundations (book gebf), "The set nobody names, the ladder, and two injections make a bijection"
 * (plan section 4, gf06 dive 2; coverage/s2.json): glass jars holding slips that name jars, and the jar D nobody names
 * (Cantor's theorem proved line by line, checked on all 66 067 maps up to four jars); a stone staircase of power sets; and
 * two shelves passing points along a chain (Schröder-Bernstein on [0, 1] and [0, 1)). Every set is gf06-cinema.dSet, every
 * count cardinal.cantorCheck, every h cardinal.sbBijection.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, proof, inksFor, txt, plate, glassJar, GROUND, textWidth } from './gf06-kit.js';
import * as V from './gf06-values.js';
import { phoned, cuts, fr } from './gf06-play.js';

export { PROOFS } from './gf06-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const range = (n) => Array.from({ length: n }, (_, i) => i);

export const PLAY = Object.freeze(keyed({
  id: 'gf06d2',
  title: 'The set nobody names, the ladder, and two injections make a bijection',
  scenes: [
    {
      id: 'd-set', dur: 37, title: 'The jar nobody names',
      model: 'our example map: a ↦ {a, b}, b ↦ {c}, c ↦ {a, c}',
      beats: [
        { at: 0.4, say: 'Cantor\'s theorem: no set maps onto all of its subsets.', concept: 'Cantor\'s theorem' },
        { at: 4.4, say: 'Jars a, b, c each hold a slip naming some jars.' },
        { at: 8.4, say: `D collects every jar its own slip leaves out: here D = ${V.showSet(V.DSET.D)}.` },
        { at: 12.6, say: 'Suppose D were some jar\'s slip: f(a) = D.' },
        { at: 16.8, say: 'If a is in D, its slip omits it: a is not in D.' },
        { at: 21.0, say: 'If a is not in D, its slip names it: a is in D.' },
        { at: 25.2, say: `Both fail. Checked on all ${V.CANTOR_TOTAL} maps up to four jars.` },
        { at: 29.4, say: 'a ↦ {a} fits inside, so |A| < |P(A)|: strictly bigger.' },
        { at: 33.4, say: 'Russell\'s paradox is this move with R assumed a set: gf07.' },
      ],
      camera: phoned([at(0, [0.0, 0.8, 9.6], [0.0, -0.3, 0], 10.5), at(37, [0.3, 0.9, 9.2], [0.1, -0.3, 0], 10.5)], cuts([[0, fr([-2.5, 0.2, 0], 5.0)], [13.3, fr([3.0, 0.25, 0], 3.6)], [30.1, fr([-2.5, 0.2, 0], 5.0)]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(25.2)],
    },
    {
      id: 'ladder', dur: 25, title: 'A staircase with no top',
      beats: [
        { at: 0.4, say: 'Climb: ℕ < P(ℕ) < P(P(ℕ)) < …, each step strictly larger.', concept: 'ladder of infinities' },
        { at: 4.4, say: `From two elements: ${V.TOWER.join(', ')}, …` },
        { at: 8.4, say: 'No largest infinity, and no set of all sets.' },
        { at: 12.6, say: 'A set V of all sets would hold P(V): |P(V)| ≤ |V|.' },
        { at: 16.8, say: 'The reals stand on the second step: |ℝ| = |P(ℕ)|.' },
        { at: 21.0, say: 'A step between ℕ and ℝ? The axioms leave it open.' },
      ],
      camera: phoned([at(0, [0.0, 1.0, 9.6], [0.0, -0.2, 0], 10.5), at(25, [0.4, 1.2, 9.2], [0.2, 0.0, 0], 10.5)], cuts([[0, fr([-1.0, -0.6, 0], 6.9)], [13.3, fr([3.6, -0.4, 0], 4.0)], [17.5, fr([-1.0, -0.6, 0], 6.9)]])),
      shots: [{ at: 0.4, ...first }, step(4.4)],
    },
    {
      id: 'back-forth', dur: 29, title: 'Two shelves, one chain',
      beats: [
        { at: 0.4, say: 'Schröder-Bernstein: injections both ways give a bijection.', concept: 'Schröder-Bernstein' },
        { at: 4.4, say: 'Halve [0, 1] into [0, 1); include [0, 1) back into [0, 1].' },
        { at: 8.4, say: 'Follow 1 back and forth: 1, 1/2, 1/4, 1/8, …' },
        { at: 12.6, say: 'On that chain move each point one step; leave the rest alone.' },
        { at: 16.8, say: `h(1) = ${V.SB[0].h}, h(1/2) = ${V.SB[1].h}, h(0.3) = ${V.SB[3].h === '3/10' ? '0.3' : V.SB[3].h}.` },
        { at: 21.0, say: 'In general, sort points by where their backward chain stops.' },
        { at: 25.2, say: 'Comparing any two sizes at all needs the axiom of choice.' },
      ],
      camera: phoned([at(0, [0.0, 0.7, 9.6], [0.0, -0.1, 0], 10.5), at(29, [0.3, 0.8, 9.2], [0.1, -0.1, 0], 10.5)], cuts([[0, fr([-1.45, -0.2, 0], 6.95)], [17.5, fr([3.85, -0.6, 0], 4.0)], [21.7, fr([-1.45, -0.2, 0], 6.95)]])),
      shots: [{ at: 0.4, ...first }, step(8.4), step(12.6)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Cantor\'s theorem, the ladder of power sets and the Schröder-Bernstein theorem by chains; on Wikipedia, Cantor\'s theorem and Schröder–Bernstein theorem (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Cantor%27s_theorem',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every set and count on screen is computed by js/core/gebf/cardinal.js and gf06-cinema.js; the slips in the three jars are our example map, labelled on screen.',
});

// ================================================ d-set ==================================================================
const TABLE_TOP = GROUND + 0.9;
const table = (id, x, w) => [
  { id: `${id}-top`, kind: 'slab', material: 'wood', channel: 1, pos: [x, TABLE_TOP - 0.04, 0], size: [w, 0.08, 1.0], g: 80 },
  ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], k) => ({ id: `${id}-leg${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x + a * (w / 2 - 0.1), TABLE_TOP - 0.08, b * 0.38], b: [x + a * (w / 2 - 0.1), GROUND, b * 0.38], thick: 0.04, g: 12 })),
];
const JX = [-4.2, -3.2, -2.2]; const DX = -0.9;
const slip = (id, x, words, o = {}) => {
  const h = 0.17; const w = textWidth(words, h) + 0.2;
  return [
    { id: `${id}-slip`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3524', pos: [x, TABLE_TOP + 0.13, 0.36], size: [w, 0.26, 0.04], g: 20, ...(o.from !== undefined ? { from: o.from } : {}) },
    txt(`${id}-w`, words, [x, TABLE_TOP + 0.13, 0.36 + 0.02 + 0.13], { h, ink: o.ink ?? 'chalk', from: o.from }),
  ];
};
const memb = (y, x) => ((V.SLIPS[y] >> x) & 1);
const TBL = ['x ∈ f(y)   a b c', ...range(3).map((y) => `f(${'abc'[y]})       ${range(3).map((x) => memb(y, x)).join(' ')}`), `D          ${range(3).map((x) => 1 - memb(x, x)).join(' ')}`];
const CANT = ['D = {x : x ∉ f(x)}', 'say D = f(a)', 'a ∈ D ⟹ a ∉ f(a) = D  ✗', 'a ∉ D ⟹ a ∈ f(a) = D  ✗', 'so f misses D', 'a ↦ {a}: |A| < |P(A)|  ∎'];
const TALLY = [`|A|   ${range(5).join('    ')}`, `maps  ${V.CANTOR.map((c) => c.maps).join(' ')}`, `missed: all ${V.CANTOR_MISSED}`];
const dset = set('ds', (l) => {
  const jars = JX.map((x, i) => glassJar(`jar${'abc'[i]}`, { foot: [x, TABLE_TOP, -0.05], height: 0.7, radius: 0.24, level: 0 }));
  const d = glassJar('jarD', { foot: [DX, TABLE_TOP, -0.05], height: 0.85, radius: 0.3, level: 0, from: 2 });
  return [
    floor('ds-floor'),
    ...table('tbl', -2.55, 4.6),
    ...jars.flatMap((j) => j.pieces), ...d.pieces,
    ...range(3).map((i) => txt(`ds-l${i}`, 'abc'[i], [JX[i], TABLE_TOP + 0.95, -0.05], { h: 0.24, ink: 'gold' })),
    txt('ds-lD', 'D', [DX, TABLE_TOP + 1.1, -0.05], { h: 0.26, ink: 'gold', from: 2 }),
    ...range(3).flatMap((i) => slip(`sl${i}`, JX[i], V.showSet(V.SLIPS[i]), { from: 1, ink: l > 8.6 && memb(i, i) === 0 ? 'gold' : 'chalk' })),
    ...slip('slD', DX, V.showSet(V.DSET.D), { from: 2, ink: 'gold' }),
    ...proof('ds-tb', [-2.55, 1.85, -1.4], TBL, { h: 0.15, from: 2, inks: ['chalk', 'chalk', 'chalk', 'chalk', 'gold'] }),
    ...proof('ds-pf', [3.0, 0.25, -0.6], CANT, { h: 0.15, from: 2, froms: [2, 2, 2, 2, 2, 2], inks: inksFor(l, [8.4, 12.6, 16.8, 21.0, 25.2, 29.4], [0, 1, 2, 3, 4, 5]) }),
    ...plate('tally', 3.0, TALLY, { z: 0.9, h: 0.13, from: 3 }),
  ];
}, (l, end) => [
  lab('diag', 'D flips the diagonal: it differs from slip y at jar y', [-2.55, 2.75, -1.2], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.8, 24.8, 25.2) }),
  lab('only4', 'checked up to four; proved by the argument', [2.6, 2.4, 0.3], { tone: 'ember', size: 'xs', alpha: end(25.8) }),
]);

// ================================================ ladder =================================================================
const STEPS = ['ℕ', 'P(ℕ)', 'P(P(ℕ))', 'P(P(P(ℕ)))'];
const ladder = set('la', (l) => [
  floor('la-floor'),
  ...STEPS.map((s, k) => {
    const h = 0.42 * (k + 1); const x = -3.6 + k * 1.45;
    return { id: `stair-s${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#6c655d', pos: [x, GROUND + h / 2, 0], size: [1.45, h, 1.4], g: 90 };
  }),
  ...STEPS.map((s, k) => txt(`la-n${k}`, s, [-3.6 + k * 1.45, GROUND + 0.42 * (k + 1) - 0.21, 0.7 + 0.13], { h: 0.2, ink: 'gold' })),
  ...STEPS.map((s, k) => txt(`la-t${k}`, V.TOWER[k], [-3.6 + k * 1.45, GROUND + 0.42 * (k + 1) + 0.3, 0], { h: 0.24, ink: 'chalk', from: 1 })),
  txt('la-top', '…', [-3.6 + 4 * 1.45, GROUND + 2.2, 0], { h: 0.4, ink: 'chalk' }),
  ...proof('la-pf', [3.6, -0.2, -0.6], ['each step: |A| < |P(A)|', 'V ⊇ P(V) gives |P(V)| ≤ |V|  ✗', '|ℝ| = |P(ℕ)|: 0.d₀d₁d₂…', 'CH: is there a step between?'], { h: 0.15, inks: inksFor(l, [0.4, 8.4, 16.8, 21.0], [0, 1, 2, 3]) }),
], (l, end) => [
  lab('fin', 'a two-element set climbs 2, 4, 16, 65536', [-2.0, 2.4, 0.3], { tone: 'light', size: 'xs', alpha: end(4.8) }),
  lab('re', 'the reals: the second step', [-2.55, 0.0, 1.0], { tone: 'gold', size: 'xs', alpha: end(17.2) }),
]);

// ================================================ back-forth =============================================================
const SH = { x0: -3.8, x1: 1.6 }; const YA = 0.55; const YB = -0.75;
const sx = (v) => SH.x0 + v * (SH.x1 - SH.x0);
const shelf = (id, y, label, open, pad = 0.15) => [
  { id: `${id}-plank`, kind: 'slab', material: 'wood', channel: 1, pos: [(SH.x0 + SH.x1) / 2, y - 0.06, 0], size: [SH.x1 - SH.x0 + 2 * pad, 0.08, 0.5], g: 60 },
  ...[SH.x0 - pad + 0.1, SH.x1 + pad - 0.1].map((x, k) => ({ id: `${id}-leg${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x, y - 0.1, -0.15], b: [x, GROUND, -0.15], thick: 0.04, g: 14 })),
  txt(`${id}-name`, label, [SH.x0 - 0.75, y + 0.05, 0.3], { h: 0.2, ink: 'gold' }),
  txt(`${id}-0`, '0', [sx(0), y - 0.32, 0.35], { h: 0.16, ink: 'chalk' }),
  txt(`${id}-1`, open ? '1)' : '1]', [sx(1), y - 0.32, 0.35], { h: 0.16, ink: open ? 'rust' : 'chalk' }),
];
const CHAIN = V.C.sbChain(5).map(([p, q]) => p / q);
const PTS = [...CHAIN.slice(0, 4), 0.3];
const NAMES = ['1', '1/2', '1/4', '1/8', '0.3'];
const BF = ['f(x) = x/2:  [0,1] → [0,1)', 'g(y) = y:    [0,1) → [0,1]', 'chain: 1 → 1/2 → 1/4 → …', 'h = f on the chain, else g⁻¹', `h(1) = ${V.SB[0].h}  h(1/2) = ${V.SB[1].h}`, `h(0.3) = 0.3  h(0) = ${V.SB[4].h}`];
const backForth = set('bf', (l) => {
  const hop = l >= 12.6;
  return [
    floor('bf-floor'),
    ...shelf('shA', YA, '[0, 1]', false, 0.42), ...shelf('shB', YB, '[0, 1)', true),
    { id: 'bf-ptsA', kind: 'spheres', material: 'glass', channel: 2, points: PTS.map((v) => [sx(v), YA + 0.07, 0]), radius: 0.07, g: 40, tint: '#ffd36b' },
    { id: 'bf-ptsB', kind: 'spheres', material: 'glass', channel: 2, points: PTS.map((v, i) => [sx(i < 4 ? (hop ? v / 2 : v) : v), YB + 0.07, 0]), radius: 0.07, g: 40, tint: '#9fd8ff' },
    ...NAMES.map((n, i) => txt(`bf-n${i}`, n, [sx(PTS[i]), YA + (i === 4 ? 0.62 : 0.32), 0], { h: 0.15, ink: i < 4 ? 'gold' : 'chalk' })),
    { id: 'bf-thr', kind: 'tubes', material: 'thread', channel: 2, from: 1, g: 80, thick: 0.012, paths: PTS.slice(0, 4).map((v) => [[sx(v), YA + 0.07, 0.32], [sx(v * 0.75), (YA + YB) / 2, 0.42], [sx(v / 2), YB + 0.07, 0.32]]) },
    { id: 'bf-spot', kind: 'spheres', material: 'light', body: false, from: 1, points: PTS.slice(0, 4).map((v, i) => [sx(l >= 12.6 ? v / 2 : v), (l >= 12.6 ? YB : YA) + 0.25, 0]), radius: 0.12, g: 220 },
    ...proof('bf-pf', [3.85, -0.25, -0.6], BF, { h: 0.15, froms: [0, 0, 1, 2, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6, 16.8], [-1, 1, 2, 3, 4, 4]).map((k, i) => (i < 2 && l >= 4.4 && l < 8.4 ? 'gold' : i === 5 && l >= 16.8 ? 'gold' : k)) }),
  ];
}, (l, end) => [
  lab('spot', 'the spotlight follows the chain from 1', [sx(0.6), 1.65, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.6, 20.6, 21.0) }),
  lab('kinds', 'chains stop in A, stop in B, or never stop', [sx(0.5), 1.65, 0.3], { tone: 'gold', size: 'xs', alpha: end(21.4) }),
]);

export const SETS = Object.freeze({ 'd-set': dset, ladder, 'back-forth': backForth });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('the set nobody names', 'jar', 'glass', 'd-set',
    'jar x is element x; D is the jar of every jar its own slip leaves out; no slip names D', 'glass jars holding slips, and the jar D beside them',
    'gf06d2.d-set', 'Close to Russell\'s jars, but here slips only name jars, nothing contains itself, so the end is a theorem, not a paradox.'),
  part('a value of the map', 'name tag', 'wood', 'd-set',
    'the slip in jar y lists f(y); D disagrees with slip y exactly about jar y', 'wooden slips standing before each jar',
    'gf06d2.slips', 'A slip is written once and can be read, while f is any map at all, also one no slip could ever write down.'),
  part('the ladder of sizes', 'staircase', 'stone', 'ladder',
    'each step holds every subset of the step below and is strictly larger: n < 2ⁿ, |A| < |P(A)|', 'a stone staircase whose steps grow taller',
    'gf06d2.ladder', 'A real staircase ends at a top floor, while this one has no top step and no step for all sets.'),
  part('a point followed along its chain', 'spotlight', 'light', 'back-forth',
    'the spotlight follows 1, 1/2, 1/4, …; on that chain h halves, elsewhere it leaves points alone', 'a spotlight hopping along the points of one chain between two shelves',
    'gf06d2.back-forth', 'A spotlight visits one point after another, while h moves every point of every chain at once.'),
]);
