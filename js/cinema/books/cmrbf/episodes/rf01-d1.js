/**
 * Deep dive rf01d1 of the CMRB foundations (book cmrbf), "Bumps and hats" (plan section 4, rf01 dive 1; coverage/s1.json),
 * branching from rf01's scene `gate`. Sand poured from glass funnels on an iron rail makes Gaussian dunes over a wooden
 * ruler: the width at half height and the bend measured (dune), two funnels sliding apart until the ridge splits (pair), the
 * rule one peak iff D ≤ 2σ proved line by line and counted on a grid for twenty separations (rule), and a dune ringed by a
 * trench in a sandbox, area zero, blind to a level flood of light, with the edge response that previews Mach bands (hat).
 * Every value is computed (./rf01-values.js, ./rf01-rigor.js); the narration is ours, from phase3/ch01.md part E.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, ease, floor, txt, proof, inksFor, dune, funnelProp, jarShelf, range, TOP } from './rf01-kit.js';
import { twoBumps } from '../../../../core/cmrbf/rf01-film.js';
import { fr, keyed as kd, gateLabels } from './rf01-play.js';
import * as V from './rf01-values.js';

export { PROOFS } from './rf01-rigor.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const SLATE = [3.5, -0.35, -0.2]; const SL = fr([3.5, -0.35, 0], 4.6);
const OBJ = Object.freeze({ dune: fr([-2.8, -0.9, 0], 5.9), pair: fr([-2.8, -0.9, 0], 5.9), rule: fr([-2.9, -0.4, 0], 5.7), hat: fr([-2.8, -0.8, 0], 5.9) });
const PAT = Object.freeze({ dune: 'oooso', pair: 'oooos', rule: 'ssssso', hat: 'osooso' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const cam = (dur) => [at(0, [-0.4, 1.6, 9.8], [-0.2, -0.6, 0]), at(dur, [-0.1, 1.7, 9.5], [-0.1, -0.6, 0])];

// The dune's stage: x in units of the plot mapped to the floor, a wooden ruler under it, the funnels on an iron rail above.
const XC = -2.8; const RAIL_Y = TOP + 2.25;
function rail(id, o = {}) {
  return [
    ...[-5.45, -0.15].map((x, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x, TOP, -0.45], b: [x, RAIL_Y + 0.04, -0.45], thick: 0.045, g: 24, ...o })),
    { id: `${id}-bar`, kind: 'bar', material: 'iron', channel: 1, a: [-5.45, RAIL_Y, -0.45], b: [-0.15, RAIL_Y, -0.45], thick: 0.035, g: 40, ...o },
  ];
}
/** A glass funnel hanging from the rail by an iron rod, its spout over x; sand runs from it while `pour` > 0. */
function hung(id, x, pour, o = {}) {
  const f = funnelProp(`${id}f`, { foot: [x, TOP + 1.45, -0.05], height: 0.45, radius: 0.24, spout: 0.04, spoutH: 0.12, wall: 0.015, g: 40, channel: 2, ...o });
  return [
    ...f.pieces.map((p) => ({ ...p, id: `${id}-glass` })),
    ...[-1, 1].map((k) => ({ id: `${id}-rod${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, a: [x + k * 0.23, TOP + 1.9, -0.05], b: [x + k * 0.04, RAIL_Y - 0.045, -0.45], thick: 0.012, g: 12, ...o })),
    ...(pour > 0.02 ? [{ id: `${id}-stream`, kind: 'cloud', material: 'sand', body: false, g: 120, points: (j) => { const u = ((j * 0.618) % 1); return [x + Math.sin(j * 7.1) * 0.012, TOP + 1.45 - u * 1.1, -0.05 + Math.cos(j * 3.3) * 0.012]; }, ...o }] : []),
  ];
}
function ruler(id, ticks, o = {}) {
  return [
    { id: `${id}-wood`, kind: 'slab', material: 'wood', channel: 1, pos: [XC, TOP + 0.03, 0.75], size: [5.3, 0.06, 0.2], g: 40, ...o },
    { id: `${id}-ticks`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, thick: 0.01, paths: ticks.map((t) => [[t.x, TOP + 0.065, 0.7], [t.x, TOP + 0.065, 0.84]]), g: 20, ...o },
    ...ticks.map((t, i) => txt(`${id}-t${i}`, t.say, [t.x, TOP + 0.24, 0.9], { h: 0.15, ink: t.ink ?? 'chalk', ...o })),
  ];
}

// ================================================ dune ===================================================================
const S1 = 0.95; const H1 = 1.25; const X1 = (u) => XC + u * S1; // u in units of σ
const DUNE_L = ['G(x) = e^(−x²/2σ²)', 'G = 1/2:   x²/2σ² = ln 2', `FWHM = 2√(2 ln 2) σ = ${V.FWHM} σ`, `G″ = 0 at ±σ:   G = ${V.INFL}`, `area = √(2π) σ = ${V.AREA} σ`, 'area: external until episodes 3 and 14'];
const half = Number(V.FWHM) / 2;
const duneSet = set('du', (l) => {
  const grow = ease((l - 0.6) / 3);
  return [
    floor('du-floor'), ...rail('du-rail'), ...hung('du-f', XC, 1 - win(l, 3.4, 4.4)),
    dune('du-sand', (x) => H1 * grow * V.gauss((x - XC) / S1), X1(-2.9), X1(2.9), TOP + 0.06, { g: 1500, d: 0.9 }),
    ...ruler('du-r', [{ x: X1(0), say: '0' }, { x: X1(-half), say: '−1.18σ' }, { x: X1(half), say: '1.18σ', ink: 'gold' }, { x: X1(-1), say: '−σ' }, { x: X1(1), say: 'σ' }].map((t, i) => (i > 2 && l < 8.4 ? { ...t, ink: 'chalk' } : t)).filter((t, i) => i < 3 || l >= 8.4)),
    { id: 'du-mk', kind: 'spheres', material: 'gold', channel: 2, points: [[X1(-half), TOP + 0.06 + H1 * 0.5, 0.35], [X1(half), TOP + 0.06 + H1 * 0.5, 0.35]], radius: 0.06, g: 16, from: 1, float: 'beads marking half height on the sand' },
    { id: 'du-bend', kind: 'spheres', material: 'glass', channel: 2, tint: '#9fd8ff', points: [[X1(-1), TOP + 0.06 + H1 * Number(V.INFL), 0.35], [X1(1), TOP + 0.06 + H1 * Number(V.INFL), 0.35]], radius: 0.06, g: 16, from: 2, float: 'beads marking the bends on the sand' },
    ...proof('du-pf', SLATE, DUNE_L, { froms: [0, 1, 1, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6, 16.8], [0, 1, 1, 2, 3, 3]) }),
  ];
}, (l, end) => [
  lab('half', 'gold: half height', [X1(half) + 0.4, -0.95, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 8.2, 8.4) }),
  lab('bend', 'blue: where the bend switches', [X1(1) - 0.3, -1.1, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 12.4, 12.6) }),
  lab('cone', 'real sand stands in cones', [XC, 0.3, 0.3], { tone: 'ember', size: 'xs', alpha: end(17.2) }),
]);

// ================================================ pair ===================================================================
const S2 = 1.6; const H2 = 0.75; const X2 = (u) => XC + u * S2;
const Dat = (l) => 0.8 + 0.7 * ease((l - 8.6) / 2.6);
const PAIR_L = ['F(x) = G(x + a) + G(x − a),  D = 2a', `D = 0.8:  one peak, F(0) = ${V.NEAR_H}`, `F″(0) = ${V.minus(V.CURV_NEAR)} < 0: a summit`, `D = 1.5:  peaks ±${V.FAR_X}, F = ${V.FAR_H}`, `dip  F(0) = ${V.FAR_MID}`, `D = 2σ = 1:  F″(0) = ${V.CURV_EDGE}`];
const pair = set('pa', (l) => {
  const D = Dat(l); const grow = ease((l - 0.6) / 3);
  return [
    floor('pa-floor'), ...rail('pa-rail'),
    ...hung('pa-fl', X2(-D / 2), 1), ...hung('pa-fr', X2(D / 2), 1),
    dune('pa-sand', (x) => H2 * grow * twoBumps((x - XC) / S2, D, V.SIGMA), X2(-1.7), X2(1.7), TOP + 0.06, { g: 1600, d: 0.9 }),
    ...ruler('pa-r', [{ x: X2(0), say: '0' }, { x: X2(-0.4), say: '−0.4' }, { x: X2(0.4), say: '0.4' }, ...(l > 11.6 ? [{ x: X2(-Number(V.FAR_X)), say: `−${V.FAR_X}`, ink: 'gold' }, { x: X2(Number(V.FAR_X)), say: V.FAR_X, ink: 'gold' }] : [])]),
    ...proof('pa-pf', SLATE, PAIR_L, { froms: [0, 0, 1, 2, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6, 16.8], [0, 1, 1, 2, 3, 4]).map((k, i) => (i === 2 && l >= 4.4 && l < 8.4 ? 'gold' : k)) }),
  ];
}, (l, end) => [
  lab('sep', 'funnels slide: D 0.8 → 1.5', [XC, 0.7, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

// ================================================ rule ===================================================================
const ROWY = [TOP + 1.35, TOP + 0.03]; const RXk = (i) => -5.15 + (i % 10) * 0.5;
const RULE_L = ['one peak  ⇔  D ≤ 2σ', 'F″(0) = 2e^(−a²/2σ²)(a² − σ²)/σ⁴', 'sign = sign of a² − σ²', 'peaks: x = a tanh(a x/σ²)', 'slope at 0: a²/σ²  (≤ 1: one root)', 'grid, step 10⁻⁴, D = 0.1 … 2.0:', V.COUNTS.join('')];
const rule = set('ru', (l) => [
  floor('ru-floor'),
  ...jarShelf('ru-shelf', -5.45, -0.35, [ROWY[0]], -0.05, ROWY[0] + 0.9),
  { id: 'ru-bench', kind: 'slab', material: 'wood', channel: 1, pos: [-2.9, TOP + 0.03, 0.1], size: [5.0, 0.06, 0.5], g: 60 },
  ...V.SEPS.map((D, i) => dune(`ru-d${i}`, (x) => 0.55 * twoBumps((x - RXk(i)) / 0.115, D, V.SIGMA) * ease((l - 1 - i * 0.12) / 1.2), RXk(i) - 0.23, RXk(i) + 0.23, ROWY[Math.floor(i / 10)] + 0.03, { g: 160, d: 0.25, z: 0.05 })),
  ...V.SEPS.map((D, i) => txt(`ru-c${i}`, String(V.COUNTS[i]), [RXk(i), ROWY[Math.floor(i / 10)] + 0.82, 0.1], { h: 0.2, ink: V.COUNTS[i] === 1 ? 'gold' : 'chalk', from: 1 })),
  txt('ru-r0', 'D = 0.1 … 1.0', [-5.2, ROWY[0] + 1.12, 0.1], { h: 0.16, align: 'left', from: 1 }), txt('ru-r1', 'D = 1.1 … 2.0', [-5.2, ROWY[1] + 1.12, 0.1], { h: 0.16, align: 'left', from: 1 }),
  ...proof('ru-pf', SLATE, RULE_L, { h: 0.15, froms: [0, 0, 0, 0, 0, 1, 1], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6, 16.8, 20.8], [0, 1, 2, 3, 4, 5, 5]) }),
], (l, end) => [
  lab('line', 'one ridge up to D = 2σ = 1', [RXk(4), ROWY[0] + 1.3, 0.3], { tone: 'gold', size: 'xs', alpha: end(21.2) }),
  lab('c12', 'c12: glides iff L < 2K (rf02)', [-3.0, 0.5, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ================================================ hat ====================================================================
const S4 = 0.5; const H4 = 1.1; const X4 = (u) => XC + u * S4; const BED = TOP + 0.45;
const HAT_L = ['h(x) = e^(−x²/2) − ⅓ e^(−x²/18)', 'areas: √(2π) − ⅓·3√(2π) = 0', `sum on [−40, 40]:  ${V.DOG_AREA}`, `zero: 1.5√(ln 3) = ${V.DOG_ZERO}`, `centre ${V.DOG_CENTRE}, trough ${V.DOG_TROUGH.y}`, `level 5 flood:  ${V.FLOOD}`, `edge: ${V.fmt(V.stepResp(-1.57), 3)} then +${V.fmt(V.stepResp(1.57), 3)}`];
const hat = set('ht', (l) => {
  const grow = ease((l - 0.6) / 3); const flood = win(l, 12.8, 13.6, 16.2, 16.8);
  return [
    floor('ht-floor'),
    ...[[-5.45, 0], [-0.15, 0]].map(([x], k) => ({ id: `ht-box-end${k}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, TOP + 0.12, 0], size: [0.08, 0.24, 1.0], g: 20 })),
    { id: 'ht-box-front', kind: 'slab', material: 'wood', channel: 1, pos: [XC, TOP + 0.12, 0.52], size: [5.36, 0.24, 0.06], g: 40 },
    { id: 'ht-box-back', kind: 'slab', material: 'wood', channel: 1, pos: [XC, TOP + 0.12, -0.52], size: [5.36, 0.24, 0.06], g: 40 },
    dune('ht-sand', (x) => (BED - TOP - 0.2) + H4 * grow * V.dogAt((x - XC) / S4), X4(-5.2), X4(5.2), TOP + 0.2, { g: 2200, d: 0.95 }),
    ...(flood > 0.02 ? [{ id: 'ht-light', kind: 'cloud', material: 'light', body: false, g: 500, points: (j) => [X4(-5.3) + 10.6 * S4 * ((j * 0.618) % 1), BED + 1.0 + 0.15 * Math.sin(j), 0.2 * Math.cos(j * 1.7)] }] : []),
    ...ruler('ht-r', [{ x: X4(0), say: '0' }, { x: X4(-Number(V.DOG_ZERO)), say: `−${V.DOG_ZERO}`, ink: 'gold' }, { x: X4(Number(V.DOG_ZERO)), say: V.DOG_ZERO, ink: 'gold' }]),
    ...proof('ht-pf', SLATE, HAT_L, { h: 0.15, froms: [0, 0, 0, 1, 1, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6, 16.8], [0, 1, 1, 2, 2, 3, 4]) }),
  ];
}, (l, end) => [
  lab('flood', 'a level flood: response 0', [XC, 0.4, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.2, 16.8) }),
  lab('dug', 'the trench is dug, not negative', [XC, 0.4, 0.2], { tone: 'ember', size: 'xs', alpha: end(21.2) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf01d1',
  title: 'Bumps and hats',
  scenes: [
    {
      id: 'dune', dur: 21, title: 'One funnel, one dune',
      beats: [
        { at: 0.4, say: 'A Gaussian: G(x) = e^(−x²/2σ²), height 1, width set by σ.', concept: 'Gaussian' },
        { at: 4.4, say: `Half height where x²/2σ² = ln 2: full width ${V.FWHM} σ.` },
        { at: 8.4, say: `It bends at ±σ, height ${V.INFL}: the slope is steepest there.` },
        { at: 12.6, say: `Area √(2π)σ = ${V.AREA} σ: quoted now, derived at rf03 and rf14.` },
        { at: 16.8, say: 'Real sand piles in cones: this dune is the ideal one.' },
      ],
      camera: cam(21),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.6)],
    },
    {
      id: 'pair', dur: 21, title: 'Two funnels, one dune or two', model: 'our widths: σ = 0.5',
      beats: [
        { at: 0.4, say: 'Two funnels 0.8 apart, each spreading σ = 0.5: one dune rises.' },
        { at: 4.4, say: `One summit, height ${V.NEAR_H}; the middle bends down, curvature ${V.minus(V.CURV_NEAR)}.` },
        { at: 8.4, say: `Slide them 1.5 apart: the ridge splits into crests at ±${V.FAR_X}.` },
        { at: 12.6, say: `Each crest ${V.FAR_H} high, with a dip of ${V.FAR_MID} between.` },
        { at: 16.8, say: `At D = 2σ = 1 the middle is flat: curvature ${V.CURV_EDGE}.` },
      ],
      camera: cam(21),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.6), step(16.8)],
    },
    {
      id: 'rule', dur: 25, title: 'One peak exactly when D ≤ 2σ',
      beats: [
        { at: 0.4, say: 'Theorem: two equal bumps make one peak exactly when D ≤ 2σ.' },
        { at: 4.4, say: 'At the middle, F″(0) = 2e^(−a²/2σ²)(a² − σ²)/σ⁴.' },
        { at: 8.4, say: 'Its sign is that of a² − σ²: a summit when a < σ.' },
        { at: 12.6, say: 'Any peak solves x = a tanh(ax/σ²), whose slope at 0 is a²/σ².' },
        { at: 16.8, say: 'Slope at most 1: only x = 0. Above 1: one crossing each side.' },
        { at: 20.8, say: 'Counted on a grid, D = 0.1 … 2.0: one peak up to 1.0.' },
      ],
      camera: [at(0, [-0.4, 1.8, 9.6], [-0.4, -0.7, 0]), at(25, [-0.1, 1.9, 9.3], [-0.2, -0.7, 0])],
      shots: [{ at: 0.4, ...first }, step(20.8)],
    },
    {
      id: 'hat', dur: 25, title: 'A dune in a trench',
      beats: [
        { at: 0.4, say: 'A hat: a narrow dune minus a wide trench a third as deep.', concept: 'difference of Gaussians' },
        { at: 4.4, say: `Their areas √(2π) and ⅓·3√(2π) cancel: total ${V.DOG_AREA}.` },
        { at: 8.4, say: `Zero where e^(−x²/2) = ⅓e^(−x²/18): x = ${V.DOG_ZERO}.` },
        { at: 12.6, say: `A level flood gives no response, whatever its level: ${V.FLOOD} at 5.` },
        { at: 16.8, say: 'At an edge: a trough, then a crest. Mach bands, at rf17.' },
        { at: 20.8, say: 'Negative sand is a convention: a real trench must be dug.' },
      ],
      camera: cam(25),
      shots: [{ at: 0.4, ...first }, step(8.4), step(12.6), step(16.8)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the Gaussian, its width and bend, the two-bump rule and the difference of Gaussians; on Wikipedia, Gaussian function and Difference of Gaussians (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Difference_of_Gaussians',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by js/core/cmrbf/functions.js, rf01-film.js and the cmrb core gauss.js; the area of the Gaussian is quoted (external) until rf03 and rf14.',
});
export const CAST = Object.freeze([
  part('one peak or two', 'sand dune', 'sand', 'rule',
    'twenty little dunes poured at separations 0.1 to 2.0: one ridge up to D = 1 = 2σ, two beyond', 'a bench of twenty sand dunes, each with its counted peaks beside it',
    'rf01d1.dunes', 'Real sand settles in cones at its angle of repose, so a real dune is only roughly a Gaussian.'),
  part('twenty separations side by side', 'shelf', 'wood', 'rule',
    'a wooden bench holds the twenty dunes in order of separation, so the switch from one ridge to two is seen at D = 1', 'a wooden bench carrying twenty little dunes with their counts',
    'rf01d1.dunes', 'A bench shows twenty separations, while the rule holds for every separation between and beyond them.'),
  part('the spread of a source', 'funnel', 'glass', 'pair',
    'a funnel pours a Gaussian heap of width σ; two funnels slide apart until the ridge splits at ±0.732', 'two glass funnels hanging from an iron rail over one dune',
    'rf01d1.pair', 'A funnel spreads sand by chance and friction; the Gaussian is the shape of the ideal, many-grain heap.'),
  part('the inhibitory surround', 'trench', 'sand', 'hat',
    'a trench of a third the depth and three times the width dug round a dune: total area zero', 'a sandbox with a dune ringed by a trench, under a level flood of light',
    'rf01d1.hat', 'A trench must be dug out of a bed, so its negative values are a convention of the picture.'),
]);

export const SETS = Object.freeze(gateLabels({ dune: duneSet, pair, rule, hat }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { range };
