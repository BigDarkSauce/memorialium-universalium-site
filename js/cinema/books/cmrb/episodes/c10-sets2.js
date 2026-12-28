/**
 * Film c10 (book cmrb): the sets of its last four scenes (beads, reset-lid, two-towers, coda) for the shared dive kit. The
 * threads and resets come from the ARTSCAN event logic (attention.artscan), the gate's table from attention.resetGate, the
 * remapping from attention.remap and gainField, the bells' phase from c10-seeing.synchrony, the lesions from resonances.
 */
import { set, lab, win, slate, txt, cloud, trail, table, waxShape, cloth, beadString, resetBox, hammerHead, clamp01, FY } from './c10-kit.js';
import { bell as propBell } from '../../../../core/cinema/props.js';
import * as V from './c10-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_THREAD = 'a tied thread sags';

const { f3, f1, deg } = V;
const yes = (b) => (b ? 'yes' : 'no');

// =============================================== beads ======================================================================
const OBJS = [{ c: [-2.6, 0.3], name: 'bird', tint: '#c9b07a' }, { c: [0, 0.3], name: 'cloud', tint: '#f2efe6' }, { c: [2.6, 0.3], name: 'face', tint: '#e2b98f' }];
const SLOT = 2.8; const T0 = 5.0;
/** Which object the shroud is on at scene time l, and how many of its glimpses have been strung. */
const scanAt = (l) => { const k = Math.min(2, Math.max(0, Math.floor((l - T0) / SLOT))); const u = l - T0 - k * SLOT; return { k, strung: l < T0 ? 0 : u > 1.8 || l > T0 + 3 * SLOT ? 2 : u > 0.6 ? 1 : 0 }; };
const beads = set('bd', (l) => {
  const { k, strung } = scanAt(l); const done = l > T0 + 3 * SLOT;
  const shapes = OBJS.map((o) => ({ c: o.c, w: 1.0, d: 0.8, top: FY + 0.45 }));
  const out = [
    table('bd-table', [0, 0], 8.4, 2.8, { tint: '#2a2622' }),
    ...OBJS.flatMap((o, i) => waxShape(`bd-o${i}`, o.c, [1.0, 0.45, 0.8], { tint: o.tint, lit: 0.5 })),
    ...OBJS.map((o, i) => ({ ...txt(o.name, [o.c[0], FY + 0.2, o.c[1] + 0.55], { h: 0.2, ink: 'gold', font: 'serif' }), id: `bd-n${i}` })),
    // the beads rest on a wooden rack behind the objects, like an abacus
    { id: 'bd-rack-rail', kind: 'bar', material: 'wood', channel: 1, a: [-4.0, 0.795, -0.9], b: [4.0, 0.795, -0.9], thick: 0.03, g: 40 },
    ...[-4.0, 4.0].map((x, i) => ({ id: `bd-rack-post${'LR'[i]}`, kind: 'bar', material: 'wood', channel: 1, a: [x, FY, -0.9], b: [x, 0.81, -0.9], thick: 0.04, g: 20 })),
    ...cloth('bd-cloth', shapes, shapes.map((_, i) => (!done && i === k && l > T0 ? 1 : 0)), { Y: 0.5 }),
  ];
  V.WITH_SHROUD.categories.forEach((cat, i) => {
    const n = i < k || done ? cat.length : i === k ? strung : 0;
    out.push(...beadString(`bd-s${i}`, [OBJS[i].c[0] - 0.6, 0.9, -0.9], [OBJS[i].c[0] + 0.6, 0.9, -0.9], n, { from: 1, to: 3 }));
  });
  out.push(...beadString('bd-g', [-2.6, 0.9, -0.9], [2.6, 0.9, -0.9], V.NO_SHROUD.categories[0].length, { from: 3, to: 4, tint: '#e8a87c' }));
  out.push(...V.WITH_SHROUD.categories.flatMap((cat, i) => beadString(`bd-e${i}`, [OBJS[i].c[0] - 0.6, 0.9, -0.9], [OBJS[i].c[0] + 0.6, 0.9, -0.9], cat.length, { from: 4 })));
  out.push(...slate('bd-sl', [0, 1.95, -1.6], [`with a shroud: ${V.WITH_SHROUD.categories.length} threads, ${V.WITH_SHROUD.resets} resets`, `without: ${V.NO_SHROUD.categories.length} thread of ${V.NO_SHROUD.categories[0].length} views`], { h: 0.17, from: 2, froms: [2, 3], ink: 'gold' }));
  return out;
}, (l, end) => [
  lab('scan', 'each glimpse a glass bead', [0, 2.0, -0.6], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 12.8, 13.2) }),
  lab('ghost', 'no shroud: one thread for bird, cloud and face', [0, 0.55, -0.9], { tone: 'ember', size: 'xs', alpha: win(l, 18.6, 19.2, 22.0, 22.4) }),
  lab('inf', 'infants\' head cameras: views change constantly (Yoshida and Smith, 2008)', [0, FY - 0.35, 1.5], { tone: 'light', size: 'xs', alpha: win(l, 22.8, 23.4, 25.0, 25.4) }),
  lab('brk', 'the analogy breaks: the cloth is a surface-shroud resonance, not a choice; it gates binding before any concept exists', [0, FY - 0.35, 1.5], { tone: 'dim', size: 'xs', alpha: end(25.6) }),
]);

// =============================================== reset-lid ==================================================================
const BOX = [1.9, FY, 0]; const OBJ_A = { c: [-2.2, 0.1], w: 1.2, d: 0.9, top: FY + 0.45 }; const OBJ_B = { c: [-0.4, 0.1], w: 1.0, d: 0.8, top: FY + 0.45 };
const SLIDE = [18.4, 19.4];
/** The strike of the hammer at scene time l: held until the cloth leaves A, one blow, then raised again. */
const strikeAt = (l) => clamp01((l - SLIDE[1]) / 0.25) * (1 - clamp01((l - SLIDE[1] - 0.9) / 0.6));
const GATE_LINES = [
  `shroud on, view changes: view resets ${yes(V.GATE.heldView.viewReset)}, box resets ${yes(V.GATE.heldView.invariantReset)}`,
  `shroud on, view steady: view ${yes(V.GATE.heldSteady.viewReset)}, box ${yes(V.GATE.heldSteady.invariantReset)}`,
  `shroud collapses: view ${yes(V.GATE.collapse.viewReset)}, box ${yes(V.GATE.collapse.invariantReset)}`,
];
const REMAP_LINES = [
  `before: ${deg(8)} + ${deg(-3)} = ${deg(V.REMAP.before)}`,
  `predictive: ${deg(2)} + ${deg(3)} = ${deg(V.REMAP.during)} (gain field ${deg(V.GAIN_AFTER.head)})`,
  `late: ${deg(8)} + ${deg(3)} = ${deg(V.REMAP_LATE.during)}: off the shroud`,
];
export function resetPieces({ onA, strike, views, cleared, from }) {
  const head = hammerHead(BOX, strike);
  const out = [
    table('rl-table', [0, 0], 7.8, 2.4, { tint: '#262226' }),
    ...waxShape('rl-a', OBJ_A.c, [OBJ_A.w, 0.45, OBJ_A.d], { lit: 0.7 }), ...waxShape('rl-b', OBJ_B.c, [OBJ_B.w, 0.45, OBJ_B.d], { tint: '#d6c6a4', lit: 0.5 }),
    ...cloth('rl-cloth', [OBJ_A, OBJ_B], [onA, 1 - onA], { Y: 0.4 }),
    ...resetBox('rl-box', BOX, { strike }),
    { id: 'rl-tie', kind: 'tubes', smooth: SMOOTH_THREAD, material: 'thread', channel: 3, tint: '#f3d98a', paths: [[[-1.6 + 1.7 * (1 - onA), FY + 0.5, 0.1], [0.5, 0.9 + 0.4 * strike, 0.05], [head[0], head[1] + 0.11, head[2]]]], thick: 0.016, g: 60, alpha: 1 - strike },
    { id: 'rl-inv', kind: 'slab', material: 'stone', channel: 2, tint: '#1e1b20', pos: [BOX[0] - 0.55, BOX[1] + 0.86, BOX[2] + 0.1], size: [0.5, 0.36, 0.08], g: 40, alpha: 1 - cleared }, // a tablet standing on the lid
    { ...txt('O', [BOX[0] - 0.55, BOX[1] + 0.86, BOX[2] + 0.27], { h: 0.24, ink: 'gold', font: 'serif' }), id: 'rl-invt', alpha: 1 - cleared },
  ];
  if (views > 0) out.push({ id: 'rl-views', kind: 'spheres', material: 'glass', channel: 2, tint: '#d8ecf2', radius: 0.09, points: Array.from({ length: views }, (_, k) => [BOX[0] + 0.1 + 0.2 * k, BOX[1] + 0.77, BOX[2] + 0.1]), g: 30, alpha: 1 - cleared });
  return out.map((p) => (from !== undefined && p.from === undefined ? { ...p, from } : p));
}
const resetLid = set('rl', (l) => {
  const onA = 1 - clamp01((l - SLIDE[0]) / (SLIDE[1] - SLIDE[0])); const strike = strikeAt(l);
  const views = l < 1 ? 0 : l > SLIDE[1] + 0.2 ? (l > 21 ? 1 : 0) : Math.min(4, 1 + Math.floor((l - 1) / 3.5));
  const cleared = clamp01((l - SLIDE[1] - 0.15) / 0.3) * (1 - clamp01((l - 21) / 0.8));
  return [
    ...resetPieces({ onA, strike, views, cleared }),
    ...slate('rl-g', [0, 1.3, -1.6], [...GATE_LINES, ...REMAP_LINES], { h: 0.15, froms: [2, 2, 2, 4, 4, 4], from: 2, to: 5, ink: 'gold' }),
  ];
}, (l, end) => [
  lab('view', 'view beads come and go: view categories reset', [BOX[0] + 0.5, BOX[1] + 1.35, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 12.8, 13.2) }),
  lab('held', 'held by the cloth\'s thread', [0.6, 0.9, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 14.2, 14.8, 17.8, 18.2) }),
  lab('burst', 'one burst: the box is cleared', [BOX[0], BOX[1] + 2.2, 0.1], { tone: 'ember', size: 'sm', alpha: win(l, SLIDE[1], SLIDE[1] + 0.4, 21.6, 22.0) }),
  lab('chiu', 'Chiu and Yantis (2009): a transient medial parietal signal at each shift', [0, FY - 0.35, 1.4], { tone: 'light', size: 'xs', alpha: win(l, 26.8, 27.4) }),
  lab('brk', 'the analogy breaks: Category Reset is a population with many inhibitory inputs and outputs, not one hammer', [0, 2.75, -1.4], { tone: 'dim', size: 'xs', alpha: win(l, 18.8, 19.4, 22.2, 22.6) }),
]);

// =============================================== two-towers =================================================================
const TW = [-3.0, 3.0]; const TOP = 1.7; const OMEGA = 5;
const towers = set('tw', (l) => {
  const lockOn = l >= 9.4 && l < 13.6; const slip = l >= 13.6 && l < 18.0;
  const m = clamp01(((l - (slip ? 13.6 : 9.4)) / 4.2)) * 20;
  const phi = lockOn ? V.SYNC.at(m) : slip ? V.SLIP.at(m) : l < 9.4 ? 0 : V.SYNC.phiStar;
  const itOn = !(l >= 18.0 && l < 22.4); const ppcOn = !(l >= 22.4 && l < 26.6);
  const swingK = itOn ? 0.28 * Math.sin(OMEGA * l) : 0; const swingS = ppcOn ? 0.28 * Math.sin(OMEGA * l + phi) : 0;
  return [
    table('tw-yard', [0, 0], 9.6, 2.8, { tint: '#2b2723' }),
    ...TW.map((x, i) => ({ id: `tw-t${i}-tower`, kind: 'slab', material: 'stone', channel: 1, tint: '#57504a', pos: [x, FY + (TOP - FY) / 2, -0.4], size: [1.1, TOP - FY, 1.0], g: 200, k: 0.45 })),
    // each tower carries its bell in a wooden frame; the shared V2/V4 bell stands in its own frame on the yard
    ...propBell('tw-bk', { top: [TW[0], TOP + 1.0, -0.4], height: 0.55, swing: swingK, floorY: TOP }).pieces,
    ...propBell('tw-bs', { top: [TW[1], TOP + 1.0, -0.4], height: 0.55, swing: swingS, floorY: TOP }).pieces,
    ...propBell('tw-bc', { top: [0, 0.55, 0.2], height: 0.45, swing: 0.18 * Math.sin(OMEGA * l + phi / 2) * (itOn && ppcOn ? 1 : 0.2), floorY: FY }).pieces,
    { ...txt('know (IT)', [TW[0], 0.6, 0.24], { h: 0.2, ink: 'gold', font: 'serif' }), id: 'tw-n0', alpha: itOn ? 1 : 0.35 },
    { ...txt('see (PPC)', [TW[1], 0.6, 0.24], { h: 0.2, ink: 'gold', font: 'serif' }), id: 'tw-n1', alpha: ppcOn ? 1 : 0.35 },
    { ...txt('V2, V4', [0, 0.85, 0.2], { h: 0.18, ink: 'gold' }), id: 'tw-n2' },
    { ...cloud('light', [TW[0], TOP + 0.6, -0.4], [1.6, 1.2, 1.2], { g: 160, k: 1.0 }), id: 'tw-r0' },
    { ...cloud('light', [TW[1], TOP + 0.6, -0.4], [1.6, 1.2, 1.2], { g: 160, k: 1.0 }), id: 'tw-r1' },
    { id: 'tw-t1-bracket', kind: 'slab', material: 'brass', channel: 2, pos: [TW[1] - 0.4, 0.9, 0.13], size: [0.18, 0.18, 0.06], g: 12, from: 3 },
    { id: 'tw-t1-arm', kind: 'bar', material: 'brass', channel: 2, a: [TW[1] - 0.4, 0.9, 0.16], b: [TW[1] - 1.5, 0.2, 0.5], thick: 0.035, g: 20, from: 3 },
    { id: 'tw-t1-lamp', kind: 'spheres', material: 'gold', channel: 3, radius: 0.1, points: [[TW[1] - 1.55, 0.15, 0.52]], g: 20, from: 3 },
    ...slate('tw-sl', [0, 1.95, -1.75], [`in step: φ* = asin(4/6) = ${f3(V.SYNC.phiStar)}`, `weak coupling: ${V.SLIP.slips} turns slip`, `IT lesion: knows ${yes(V.RES.agnosia.knows)}, sees ${yes(V.RES.agnosia.sees)}, reaches ${yes(V.RES.agnosia.reaches)}`, `PPC lesion: knows ${yes(V.RES.neglect.knows)}, sees ${yes(V.RES.neglect.sees)}`], { h: 0.16, from: 2, froms: [2, 2, 3, 4], ink: 'gold' }),
  ];
}, (l, end) => [
  lab('step', 'ringing in step, often in the gamma band', [0, 1.0, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.8, 10.4, 13.2, 13.6) }),
  lab('df', 'agnosia: DF reaches accurately (Goodale and Milner, 1992)', [TW[1] - 1.0, -0.4, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 18.6, 19.2, 22.0, 22.4) }),
  lab('ng', 'neglect: identity still processed, unseen', [-1.2, 0.4, -0.4], { tone: 'light', size: 'xs', alpha: win(l, 23.0, 23.6, 26.2, 26.6) }),
  lab('brk', 'the analogy breaks: each resonance spans many areas; towers are places', [0, FY - 0.35, 1.5], { tone: 'dim', size: 'xs', alpha: end(27.0) }),
]);

// =============================================== coda =======================================================================
const LETTERS = [-0.5, 0, 0.5];
const coda = set('cd', (l) => [
  table('cd-table', [0, 0], 6.0, 2.4, { tint: '#262226' }),
  ...LETTERS.map((x, i) => ({ ...txt('TXT'[i], [x, FY + 0.3, 0.3], { h: 0.4, ink: 'gold', font: 'serif' }), id: `cd-l${i}` })),
  ...cloth('cd-cloth', [{ c: [0, 0.3], w: 1.6, d: 0.6, top: FY + 0.5 }], [win(l, 4.4, 6.0)], { Y: 0.7 })
    .map((b) => ({ ...b, covers: 'one thin thread cloth laid over the three letters on purpose; they read through its weave' })),
  ...slate('cd-sl', [0, 1.4, -1.6], ['five dives: why V4 · crowding · saccades', 'swaps · What and Where'], { h: 0.16, ink: 'gold' }),
  { ...txt('next: episode 11', [0, 0.55, -1.4], { h: 0.24, ink: 'gold', font: 'serif' }), id: 'cd-next' },
], (l) => [
  lab('one', 'one cloth over three letters: none stands out', [0, FY - 0.3, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 4.6, 5.2, 11.0, 11.4) }),
]);

export const SETS2 = Object.freeze({ beads, 'reset-lid': resetLid, 'two-towers': towers, coda });
export { OBJ_A, OBJ_B, BOX, f1 };
