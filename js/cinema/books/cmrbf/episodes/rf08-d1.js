/**
 * Deep dive rf08d1 of the CMRB foundations (book cmrbf), "The fire and its ash" (plan section 4, rf08 dive 1;
 * coverage/s2.json ch08.E.1), branching from rf08's scene `lens`. The Gierer-Meinhardt reaction without diffusion: its
 * terms and its flat rest point (hearth), its Jacobian entry by entry (jacobian), the stable focus a disturbed hearth
 * spirals back into (spiral), and why a stable reaction is where Turing patterns begin (turing). Every value is computed
 * (./rf08-values.js: morph.js gmSteady, gmJacobian, gmCriticalDy; linalg.js; rf08-film.js gmField and RK4); the narration is
 * ours, from phase3/ch08.md.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, floor, txt, TOP, board, BZ, FL, hearth, range } from './rf08-kit.js';
import { slate, T4, T5 } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import * as V from './rf08-values.js';

export { PROOFS } from './rf08-rigor.js';

const { R } = V; const F = V.fmt;
const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const HF = fr([-4.5, -1.2, 0.4], 2.6); const BF = fr([-1.0, -0.5, 0], 3.2);
export const OBJ = Object.freeze({ hearth: { o: HF, p: BF }, jacobian: { o: HF, p: BF }, spiral: { o: HF, p: BF }, turing: { o: HF, p: BF } });
export const PAT = Object.freeze({ hearth: 'oooss', jacobian: 'ppppp', spiral: 'sppop', turing: 'oso' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats, extra = []) => [...beats.map((b) => b.at), ...extra].sort((a, b) => a - b).map((t, i) => (i ? step(t) : { at: t, ...first }));
const level = (dur) => [at3(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at3(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats, o.extra), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });

// ---- the hearth and its board -------------------------------------------------------------------------------------------
const HX = -4.5; const HZ = 0.4;
/** The flame's height and the ash heap's for a state (x, y) of the reaction. */
const flameOf = (p) => 0.2 + 0.9 * Math.max(0, p[0] - 1.7); const ashOf = (p) => 0.06 + 0.5 * Math.max(0, p[1] - 1.7);
const fire = (id, p) => hearth(id, HX, HZ, flameOf(p), ashOf(p));
/** The board's plane: activator x across, inhibitor y up, the box [1.8, 2.45]² round the rest point (2, 2) and the whole spiral. */
const LO = 1.8; const HIB = 2.45; const U = 3.3; const PB = { ox: -2.1 - U * LO, oy: -1.5 - U * LO, u: U };
const W = (p, h = 0.01) => [PB.ox + PB.u * p[0], PB.oy + PB.u * p[1], BZ + h];
function plane(id) {
  return [
    ...board(`${id}-bd`, -1.0, 2.6),
    { id: `${id}-ax`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[W([LO, LO]), W([HIB, LO])], [W([LO, LO]), W([LO, HIB])], [W([2, LO - 0.01]), W([2, LO + 0.02])], [W([LO - 0.01, 2]), W([LO + 0.02, 2])]], thick: 0.008, g: 60 },
    txt(`${id}-xl`, 'flame x', [W([HIB, LO])[0] - 0.62, W([HIB, LO])[1] - 0.2, BZ + 0.15], { h: 0.12, ink: 'chalk', align: 'left' }),
    txt(`${id}-yl`, 'ash y', [W([LO, HIB])[0] + 0.06, W([LO, HIB])[1] - 0.06, BZ + 0.15], { h: 0.12, ink: 'chalk', align: 'left' }),
    txt(`${id}-2`, '2', [W([2, LO])[0] - 0.04, W([2, LO])[1] - 0.2, BZ + 0.15], { h: 0.11, ink: 'chalk', align: 'left' }),
    { id: `${id}-rest`, float: FL, kind: 'ring', material: 'brass', channel: 1, pos: W([2, 2], 0.03), radius: 0.05, thick: 0.014, g: 12 },
  ];
}
const above = (id, s, k = 0) => txt(id, s, [-2.2, 0.98 + 0.24 * (1 - k), BZ + 0.15], { h: 0.15, ink: k ? 'chalk' : 'gold', align: 'left' });
const word = (id, s, x, k = 0) => txt(id, s, [x, TOP + 1.25 - 0.22 * k, HZ + 0.1], { h: 0.14, ink: k ? 'chalk' : 'gold', align: 'left' });

// ---- hearth: the terms and the rest point ------------------------------------------------------------------------------------
const REST = [2, 2];
const hearthSet = set('ht', (l) => {
  const p = l < 4.4 ? [2.15, 1.9] : l < 12.6 ? [2.1, 2.05] : REST;
  return [
    floor('ht-floor'), ...fire('ht-h', p), ...plane('ht'),
    ...(l >= 12.6 ? [{ id: 'ht-dot', float: FL, kind: 'spheres', material: 'gold', channel: 3, points: [W(REST, 0.04)], radius: 0.05, g: 30 }] : []),
    word('ht-w0', l < 4.4 ? 'fire feeds fire' : l < 8.4 ? 'x′ = x²/y − Aₓ x' : l < 12.6 ? 'y′ = x² − Aᵧ y' : `rest (${V.GMV.x}, ${V.GMV.y})`, -5.4),
    ...slate('ht-pf', l, T5, [[0, 'activator x, inhibitor y'], [1, 'x′ = x²/y − Aₓ x'], [2, 'y′ = x² − Aᵧ y'], [3, 'y′ = 0:  y = x²/Aᵧ'], [3, 'x′ = 0, x ≠ 0:  x/y = Aₓ'], [4, 'x* = Aᵧ/Aₓ,  y* = Aᵧ/Aₓ²'], [4, `Aₓ = 1, Aᵧ = 2: (${V.GMV.x}, ${V.GMV.y})`], [4, `field there: ${V.GM_CHECK.f22}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('ash', 'ash: the inhibitor', [HX + 0.36, TOP + 0.55, HZ + 0.45], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
]);

// ---- jacobian: entry by entry --------------------------------------------------------------------------------------------
const J = [[1, -1], [4, -2]]; const ENTRY = ['+1', '−1', '+4', '−2'];
const jacSet = set('jc', (l) => {
  const shown = l < 4.4 ? 1 : l < 8.4 ? 2 : 4; const pos = [[-1.85, -0.2], [-0.85, -0.2], [-1.85, -0.95], [-0.85, -0.95]];
  return [
    floor('jc-floor'), ...fire('jc-h', REST), ...board('jc-bd', -1.0, 2.6),
    { id: 'jc-brackets', float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[[-2.0, 0.22, BZ + 0.02], [-2.12, 0.22, BZ + 0.02], [-2.12, -1.12, BZ + 0.02], [-2.0, -1.12, BZ + 0.02]], [[-0.3, 0.22, BZ + 0.02], [-0.18, 0.22, BZ + 0.02], [-0.18, -1.12, BZ + 0.02], [-0.3, -1.12, BZ + 0.02]]], thick: 0.016, g: 60 },
    ...range(shown).map((k) => txt(`jc-e${k}`, ENTRY[k], [pos[k][0], pos[k][1], BZ + 0.15], { h: 0.36, ink: l >= 12.6 ? 'chalk' : 'gold', align: 'left' })),
    ...(l >= 12.6 ? [above('jc-t0', `trace ${V.GMV.tr},  det ${V.GMV.det}`, 0)] : []),
    ...(l >= 16.8 ? [above('jc-t1', `numerical: ${V.GM_CHECK.jnum}`, 1)] : []),
    ...slate('jc-pf', l, T5, [[0, '∂x′/∂x = 2x/y − Aₓ = Aₓ = 1'], [1, '∂x′/∂y = −x²/y² = −Aₓ² = −1'], [2, '∂y′/∂x = 2x = 2Aᵧ/Aₓ = 4'], [2, '∂y′/∂y = −Aᵧ = −2'], [3, `J = ${V.GMV.J}`], [3, `T = ${V.GMV.tr},  D = −2 + 4 = ${V.GMV.det}`], [4, `central differences: ${V.GM_CHECK.jnum}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('feeds', 'fire feeds itself: +1', [-1.65, -1.75, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
]);
void J;

// ---- spiral: a stable focus ----------------------------------------------------------------------------------------------------
const SPIRAL_EXTRA = [6.4, 10.6, 14.6, 18.8];
const spiralSet = set('sp', (l) => {
  const t = l < 8.4 ? 0 : Math.min(12, (l - 8.6) * 1.0); const p = R.pointAt(V.GM_RUN, t);
  return [
    floor('sp-floor'), ...fire('sp-h', p), ...plane('sp'),
    ...(l >= 8.4 ? [{ id: 'sp-tr', float: FL, kind: 'tubes', material: 'thread', channel: 3, tint: '#e0b04a', paths: [R.upTo(V.GM_RUN, Math.max(t, 0.02), 80).map((q) => W(q, 0.02))], thick: 0.01, g: 80 }] : []),
    { id: 'sp-dot', float: FL, kind: 'spheres', material: 'gold', channel: 3, points: [W(p, 0.04)], radius: 0.05, g: 30 },
    ...(l >= 8.4 ? V.GM_PASS.filter((q) => t >= q.t).map((q, k) => ({ id: `sp-pass${k}`, float: FL, kind: 'spheres', material: 'brass', channel: 2, points: [W(R.pointAt(V.GM_RUN, q.t), 0.035)], radius: 0.035, g: 16 })) : []),
    word('sp-w0', l < 8.4 ? `λ = ${V.GMV.re} ± ${V.GMV.im}i` : `t = ${F(t, 1)}: (${F(p[0], 3)}, ${F(p[1], 3)})`, -5.4),
    ...slate('sp-pf', l, [0.4, 4.4, 8.4, 12.6, 16.8], [[0, `T² = ${V.GMV.sq} < ${V.GMV.four} = 4D: a focus`], [0, `T = ${V.GMV.tr} < 0: stable`], [1, `λ = ${V.GMV.re} ± √(8 − 1)/2 i = ${V.GMV.re} ± ${V.GMV.im}i`], [1, `per unit time: ×e⁻⁰·⁵ = ×${V.GMV.shrink}`], [2, `t = 2.5: ${V.GM_PASS[0].p}`], [2, `t = 5:   ${V.GM_PASS[1].p}`], [3, `t = 7.5: ${V.GM_PASS[2].p}`], [4, `2π/${V.GMV.im} = ${V.GMV.period}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('glow', 'flare, smother: a steady glow', [HX, TOP + 0.95, HZ + 0.7], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 16.4, 16.8) }),
]);

// ---- turing: why a stable reaction matters ----------------------------------------------------------------------------------
const turingSet = set('tu', (l) => [
  floor('tu-floor'), ...fire('tu-h', REST), ...plane('tu'),
  { id: 'tu-dot', float: FL, kind: 'spheres', material: 'gold', channel: 3, points: [W(REST, 0.04)], radius: 0.05, g: 30 },
  above('tu-t0', l < 4.4 ? 'stable alone' : `spots when Dᵧ > ${V.GMV.dy}`, 0),
  ...(l >= 8.6 ? [above('tu-t1', 'spreading: a later station', 1)] : []),
  ...slate('tu-pf', l, [0.4, 4.4, 8.6], [[0, 'no spreading: a stable focus'], [1, 'Dᵧ > Dₓ Aᵧ (3 + 2√2)/Aₓ'], [1, `Dₓ = 1:  Dᵧ > ${V.GMV.dy}`], [2, 'proved with diffusion, later']], { h: 0.15 }),
], (l) => [
  lab('draught', 'a draught would spread the ash: not in this model', [HX, TOP + 1.45, HZ], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.6, 13) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf08d1',
  title: 'The fire and its ash',
  scenes: [
    sc({ id: 'hearth', dur: 21, title: 'A fire that makes its own ash', model: 'our example: Aₓ = 1, Aᵧ = 2', beats: [
      B(0.4, 'A fire feeds itself and makes ash; the ash smothers the fire.'),
      B(4.4, 'x′ = x²/y − Aₓ x: flame grows with itself, held down by ash.'),
      B(8.4, 'y′ = x² − Aᵧ y: flame makes ash; ash blows away.'),
      B(12.6, 'Setting both rates to 0: y = x²/Aᵧ and x/y = Aₓ.'),
      B(16.8, `Rest point: x* = Aᵧ/Aₓ = ${V.GMV.x}, y* = Aᵧ/Aₓ² = ${V.GMV.y}.`),
    ] }),
    sc({ id: 'jacobian', dur: 21, title: 'Four slopes at the rest point', beats: [
      B(0.4, '∂x′/∂x = 2x/y − Aₓ = Aₓ: at rest the flame feeds itself, +1.'),
      B(4.4, '∂x′/∂y = −x²/y² = −Aₓ²: ash smothers the flame, −1.'),
      B(8.4, '∂y′/∂x = 2x = 2Aᵧ/Aₓ: flame makes ash, +4; ∂y′/∂y = −Aᵧ, −2.'),
      B(12.6, `J = ${V.GMV.J}: trace ${V.GMV.tr}, det ${V.GMV.det}.`),
      B(16.8, 'Central differences at (2, 2) give the same four numbers.'),
    ] }),
    sc({ id: 'spiral', dur: 21, extra: SPIRAL_EXTRA, title: 'Flare, smother, glow', beats: [
      B(0.4, `trace² = ${V.GMV.sq} < ${V.GMV.four} = 4 det: complex eigenvalues, a stable focus.`),
      B(4.4, `λ = ${V.GMV.re} ± ${V.GMV.im}i: the gap shrinks ×${V.GMV.shrink} per unit of time.`),
      B(8.4, `Flared to 2.2: ${V.GM_PASS[0].p} at t = 2.5, ${V.GM_PASS[1].p} at 5.`),
      B(12.6, `${V.GM_PASS[2].p} at t = 7.5: flare, smother, and a steady glow.`),
      B(16.8, `One turn every 2π/${V.GMV.im} = ${V.GMV.period} time units.`),
    ] }),
    sc({ id: 'turing', dur: 13, title: 'Where patterns begin', beats: [
      B(0.4, 'A stable reaction, yet with spreading it can make spots: Turing\'s surprise.'),
      B(4.4, `If ash spreads fast enough (Dᵧ above ${V.GMV.dy}, Dₓ = 1), a pattern grows.`),
      B(8.6, 'That proof needs space: station 12, diffusion. A draught here would spread ash.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the Gierer-Meinhardt activator-inhibitor reaction without diffusion, its flat steady state, its Jacobian and its classification by trace and determinant, worked from our own synthesis; J. Lebl, Notes on Diffy Qs (LibreTexts, CC BY-SA 4.0), section 8.2 Stability and classification of isolated critical points (spiral sinks); on Wikipedia (CC BY-SA 4.0), Turing pattern',
  href: 'https://en.wikipedia.org/wiki/Turing_pattern',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the cmrb core morph.js (gmSteady, gmJacobian, gmCriticalDy) and the foundations cores linalg.js and rf08-film.js (the reaction field, RK4); Aₓ = 1, Aᵧ = 2 and the flare to (2.2, 2) are our examples, labelled on screen. The reaction terms are our reconstruction from the module\'s steady state and Jacobian. The flame and ash heights are drawn from the computed state.',
});
export const ANCHORS = G('Hearth wall', A('chalk board', 'the wall where the hearth\'s state is drawn as a moving point'), A('ember', 'a glowing coal that flares and dims'));
export const CAST = Object.freeze([
  part('the Gierer-Meinhardt reaction', 'hearth', 'fire', 'hearth',
    'the fire on the hearth is the activator x, feeding itself (x²/y) and dying back (Aₓ x); its rest is the computed flat state (2, 2)', 'a stone hearth with logs, a fire of grains, an ash heap',
    'rf08d1.hearth', 'A draught through the hearth would spread ash unevenly; a note says that spreading is diffusion, which this station does not include, and points to station twelve.'),
  part('the inhibitor', 'ash', 'ash', 'jacobian',
    'the ash heap is the inhibitor y: made by the flame (+4 at rest), smothering it (−1), blowing away (−2): the computed Jacobian [[1, −1], [4, −2]]', 'an ash heap beside the fire, the four entries in chalk',
    'rf08d1.hearth', 'Real ash is spent fuel and cannot turn back into fire; here y only damps x, and the numbers are rates, not amounts of ash.'),
  part('the stable focus', 'chalk board', 'chalk', 'spiral',
    'the hearth\'s state drawn on the wall as a gold point spirals into (2, 2) along the computed RK4 path from (2.2, 2), passing (1.939, 1.981), (2.020, 2.014), (1.994, 1.994)', 'a chalk plane on a board, a gold thread spiral, brass beads where it passes',
    'rf08d1.hearth', 'The fire\'s height follows the spiral only between shots, as the grains re-gather; the chalk point is the exact state.'),
  part('the start of patterns', 'hearth', 'fire', 'turing',
    'one steady fire at the computed rest point; if the ash spread faster than the flame by more than Dᵧ = 11.66, the even glow would break into spots', 'the hearth at its steady glow',
    'rf08d1.hearth', 'One hearth has no space to make spots in; the pattern needs a row of hearths and spreading ash, proved at station twelve.'),
]);

export const SETS = Object.freeze(gl({ hearth: hearthSet, jacobian: jacSet, spiral: spiralSet, turing: turingSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void T4;
