/**
 * Film c11 (book cmrb): the last four scenes as sets for the shared dive kit: the four keys of the dipole pulled one at a
 * time (persistence.js ablation on the COVERAGE set), the eight hourglasses (persistence.js eightProperties, STUDY set, our
 * milliseconds) with the passive-decay account marked wrong (c11-reset.js passiveDecay), the stopwatch apparatus that the
 * hold continues (./c11-hold.js), and the coda.
 */
import { set, lab, win, ease, txt, slateOn, floor, FLOOR_Y, FT, torch, bridgeOn, chalkBoard, shelf } from './c11-kit.js';
import { hourglass as propGlass } from '../../../../core/cinema/props.js';
import { millracesAt } from './c11-sets.js';
import { apparatus, START, contourOf } from './c11-hold.js';
import * as V from './c11-values.js';

const { f3, f2, f1 } = V;

// =============================================== four-keys =================================================================
const KEYS = ['gates', 'arousal', 'opponents', 'rectifier'];
const KX = (i) => -3.3 + 1.6 * i;
const KS = [0.4, 4.8, 9.0, 13.2, 17.4, 21.6];
const VALS = [V.ABL.intact, V.ABL.noGates, V.ABL.noArousal, V.ABL.noOpponent, V.ABL.intact, V.ABL.intact];
const BARX = 3.6; const SCALE = 6;
const BLOCK_TOP = FT + 1.2; const SEAT = 0.55; const RISE = 0.5; // a key stands SEAT deep in its slot; pulled, it rises RISE and still holds
const fourKeys = set('fk4', (l) => {
  const out = [
    floor('fk4-floor'),
    { id: 'fk4-block-stone', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [-0.9, FT + 0.6, 0], size: [6.6, 1.2, 1.0], g: 160, k: 0.45 },
    // the gauge: a dark board on its legs, the zero line and the rebound bars mounted on its face
    ...chalkBoard('fk4-gb', [BARX + 0.3, -0.25, -0.05], [1.9, 2.8]),
    { id: 'fk4-gb-base', kind: 'bar', material: 'brass', channel: 1, a: [BARX - 0.6, -0.4, 0.04], b: [BARX + 0.6, -0.4, 0.04], thick: 0.03, g: 20 },
  ];
  KEYS.forEach((k, i) => {
    const pulled = win(l, KS[i + 1], KS[i + 1] + 0.8, KS[i + 2], KS[i + 2] + 0.8);
    out.push({ id: `fk4-block-k${i}`, kind: 'slab', material: 'iron', channel: 2, pos: [KX(i), BLOCK_TOP - SEAT + 0.55 + RISE * pulled, 0], size: [0.36, 1.1, 0.36], g: 40, alpha: 1 - 0.7 * pulled });
    out.push({ id: `fk4-t${i}`, ...txt(k, [KX(i), -1.25, 0.62], { h: 0.2, ink: 'gold' }) });
  });
  VALS.forEach((v, k) => {
    if (v > 0) out.push({ id: `fk4-gb-bar${k}`, kind: 'slab', material: 'gold', channel: 3, pos: [BARX, -0.37 + (v * SCALE) / 2, 0.2], size: [0.5, v * SCALE, 0.3], g: 40, from: k, to: k + 1 });
    out.push({ id: `fk4-v${k}`, ...txt(`rebound ${f3(v)}`, [BARX + 0.3, 0.8, 0.3], { h: 0.2, ink: v > 0 ? 'gold' : 'chalk', from: k, to: k + 1 }) });
  });
  out.push({ id: 'fk4-gb-neg', kind: 'slab', material: 'iron', channel: 3, tint: '#8a2f2a', pos: [BARX + 0.85, -0.43 + (V.UNRECT * SCALE) / 2, 0.2], size: [0.3, -V.UNRECT * SCALE, 0.3], g: 30, from: 4, to: 5 });
  out.push({ id: 'fk4-nt', ...txt(`during input: ${f3(V.UNRECT)}`, [BARX + 0.4, -1.75, 0.5], { h: 0.22, ink: 'rust', from: 4, to: 5 }) });
  return out;
}, (l, end) => [
  lab('k', 'four keys of one dipole', [-0.9, 0.95, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 4.4, 4.8) }),
  lab('g', 'no habituation: the old boundary keeps its tail', [3.9, 1.35, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 5.6, 6.2, 8.6, 9.0) }),
  lab('a', 'f(I) = 0 at offset: OFF = AB·f(I)·[…] = 0', [3.9, 1.35, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 9.8, 10.4, 12.8, 13.2) }),
  lab('o', 'nothing disinhibits the vertical cell', [3.9, 1.35, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 14.0, 14.6, 17.0, 17.4) }),
  lab('r', 'a negative signal no cell can send, cancelling the rebound downstream', [-0.9, 1.25, 0], { tone: 'ember', size: 'xs', alpha: win(l, 18.2, 18.8, 21.2, 21.6) }),
  lab('all', 'all four back: the rebound returns', [-0.9, 1.25, 0], { tone: 'gold', size: 'xs', alpha: win(l, 22.4, 23.0) }),
]);

// =============================================== eight-hourglasses =========================================================
const HX = (i) => -3.3 + 2.2 * (i % 4);
const HY = (i) => (i < 4 ? 1.3 : -0.75);
const MAXV = 300; const HGH = 1.0;
const reveal = (i) => 1 + Math.floor(i / 2);
const SHOT_AT = [0.4, 9.4, 13.8, 18.2, 22.6, 27.0];
const LEDGE = [HY(0) - 0.57, HY(4) - 0.57]; // the shelf's two ledges (upper faces): each glass stands on one
const eight = set('eh', (l) => {
  const out = [
    floor('eh-floor', { size: [13.6, 0.06, 4] }),
    ...shelf('eh-shelf', { x: [-4.45, 4.45], ys: LEDGE, z: 0, d: 0.62, top: LEDGE[0] + 0.05 }),
  ];
  V.HOURGLASSES.forEach((h, i) => {
    const pos = [HX(i), HY(i), 0]; const r = reveal(i); const u = ease((l - SHOT_AT[r]) / 1.2);
    const done = (h.a + ((h.c ?? h.b) - h.a) * u) / MAXV; // the sand that has run: the computed persistence, a then b (or c)
    out.push(...propGlass(`eh-h${i}`, { foot: [pos[0], LEDGE[i < 4 ? 0 : 1], 0], height: HGH, done }).pieces);
    out.push({ id: `eh-n${i}`, ...txt(h.name, [pos[0], pos[1] - 0.8, 0.55], { h: 0.14, ink: 'chalk' }) });
    const vals = h.c !== undefined ? `${f1(h.a)} ↑ ${f1(h.b)} ↓ ${f1(h.c)} ms` : `${f1(h.a)} → ${f1(h.b)} ms`;
    out.push({ id: `eh-v${i}`, ...txt(vals, [pos[0], pos[1] - 1.02, 0.55], { h: 0.13, ink: 'gold', from: r }) });
  });
  out.push(...torch('eh-torch', [5.4, FLOOR_Y, 0.4], { from: 5 }));
  // a narrow slate, clear of the shelf's lettering, so a phone can frame it alone
  out.push(...slateOn('eh-sl', [5.55, 1.75, -0.8], [
    'fading trace [ours]:',
    'flash 10 → 200 ms:',
    `${f1(V.DECAY_DUR[0])} → ${f1(V.DECAY_DUR.at(-1))} ms`,
    'J 0.5 → 4:',
    `${f1(V.DECAY_LUM[0])} → ${f1(V.DECAY_LUM.at(-1))} ms`,
    'the wrong way',
  ], { h: 0.13, from: 5, inks: ['chalk', 'chalk', 'gold', 'chalk', 'gold', 'rust'] }));
  return out;
}, (l, end) => [
  lab('mk', 'MacKay: rings after radial lines, an opponent afterimage', [0, 2.45, 0], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.8, 9.4) }),
  ...V.HOURGLASSES.map((h, i) => lab(`d${i}`, h.dir, [HX(i) + 0.62, HY(i) + 0.35, 0.3], { tone: h.dir === 'shorter' ? 'ember' : 'gold', size: 'xs', alpha: win(l, 9.4 + 4.4 * (reveal(i) - 1) + 1.4, 9.4 + 4.4 * (reveal(i) - 1) + 2.2, Math.min(26.8, 9.4 + 4.4 * reveal(i) - 0.4), Math.min(27.2, 9.4 + 4.4 * reveal(i)) ) })), // each pair's verdict while its caption is read
  lab('cort', 'illusory contours exist only after cortical grouping', [1.1, -2.2, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 23.4, 24.0, 26.6, 27.2) }),
  lab('brk', 'a catalogue, not a mechanism: the mechanism is the reset circuit', [0, 2.45, 0], { tone: 'dim', size: 'xs', alpha: win(l, 28.2, 28.8) }),
]);

// =============================================== stopwatch =================================================================
const C50 = contourOf(START);
const phaseOf = (l) => {
  if (l < 4.8) return { rest: true };
  if (l < 9.2) return { flash: ((l - 4.8) / 4.4) * START.D };
  return { after: ((l - 9.2) / 4.4) * C50.T };
};
const watch = set('sw', (l) => apparatus('sw', START, phaseOf(l), { spin: l }), (l, end) => [
  lab('fl', 'flash on', [-4.6, 0.25, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 5.0, 5.6, 8.8, 9.2) }),
  lab('rb', `rebound ${f3(C50.rebound)}`, [3.7, -0.3, 0.8], { tone: 'gold', size: 'sm', alpha: win(l, 9.6, 10.2, 17.4, 18.0) }),
  lab('pt', `persistence = reset time = ${f2(C50.T)} ms (our model)`, [0, 3.35, -0.7], { tone: 'gold', size: 'sm', alpha: win(l, 13.8, 14.4, 21.8, 22.4) }),
  lab('fill', 'the gold fill: brightness and colour filled in within the boundary', [0, 3.35, -0.7], { tone: 'light', size: 'xs', alpha: win(l, 18.4, 19.0, 22.2, 22.6) }),
  lab('v2', 'decided at or after the grouping stage: visual cortex', [0, 3.35, -0.7], { tone: 'light', size: 'xs', alpha: win(l, 22.8, 23.4, 25.4, 25.8) }),
]);

// =============================================== coda ======================================================================
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...millracesAt('cd', 1.0),
  ...bridgeOn('cd-br', { x0: -2.6, x1: 2.6, y: 2.45, z: -1.0, blades: [-1.6, -0.55, 0.55, 1.6], raise: ease((l - 4.0) / 1.5) * (1 - ease((l - 8.0) / 1.5)), load: 1 }),
], (l, end) => [
  lab('fg', 'Figure and Ground', [0, 3.4, -0.7], { tone: 'gold', size: 'sm', alpha: end(0.8) }),
]);

export const SETS2 = Object.freeze({ 'four-keys': fourKeys, 'eight-hourglasses': eight, stopwatch: watch, coda });
