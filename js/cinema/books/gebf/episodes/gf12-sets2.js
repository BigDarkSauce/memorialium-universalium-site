/**
 * Film gf12 (book gebf): the last six scenes as sets for the shared dive kit (plates, grammar, lid, hold, fork, coda). The stack
 * depths are automata.pda, the grammar's stacks gf12-cinema.anbnRun, the call stack gf12-cinema.callTrace (./gf12-values.js).
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, clamp01, ease, lerp, SLATE, plaque, kerb, block, dispenser, platformY, plateMidY, DISP, ledge, tile, tileX, boardFrame, board, path, dial, stopAngle } from './gf12-kit.js';
import { layout as holdLayout } from './gf12-hold.js';
import * as V from './gf12-values.js';

const range = (n) => Array.from({ length: n }, (_, k) => k);
const L = (xs) => xs.join(', ');
const PLATE = '#d8d0c2';
const SX = -3.6;

/** The depth of a run at time l (letters read one per `dt` from t0), and the letter being read. */
function depthAt(l, run, t0, dt) {
  const k = Math.max(0, Math.min(run.trace.length, Math.floor((l - t0) / dt) + 1));
  return { k, depth: l < t0 ? 0 : run.trace[k - 1] ?? 0, at: l < t0 ? -1 : Math.min(k - 1, run.w.length - 1) };
}
/** The input word on tiles standing on a ledge from x0, letter `at` in gold. */
function inputRow(id, x0, z, w, at, o = {}) {
  return [
    ledge(`${id}`, x0 - 0.25, tileX(x0, w.length - 1) + 0.25, z, o),
    ...[...w].flatMap((c, i) => tile(`${id}${i}`, tileX(x0, i), GROUND + 0.3, z, c, { ink: i === at ? 'gold' : 'chalk', tint: i < at ? '#22201e' : '#34312e', ...o })),
  ];
}

// ================================================ plates ===================================================================
const RA = V.PDA_RUNS[0]; const RB = V.PDA_RUNS[1]; const TA = 4.8; const DTA = 0.55; const TB = 12.6; const DTB = 0.5;
const PLL = ['P = (Q, Σ, Γ, δ, q₀, F)', 'a: push a plate', 'b: lift the top plate', 'b then a: no move', `${RA.w}: ${L(RA.trace)}`, '  empty at the end: accept', `${RB.w}: ends at ${RB.trace.at(-1)}: reject`, `${V.PDA_RUNS[2].w}: lifts from empty`, `${V.PDA_ALL.ok} of ${V.PDA_ALL.total} strings agree`];
const plates = set('pl', (l) => {
  const second = l >= 12.4; const run = second ? RB : RA; const D = second ? depthAt(l, RB, TB, DTB) : depthAt(l, RA, TA, DTA);
  return [
    floor('pl-floor'),
    ...dispenser('pld', SX, 0, range(D.depth).map(() => PLATE)),
    ...inputRow('pli', -2.5, 0.2, run.w, D.at),
    ...kerb('plk', -2.75, -0.55, 0.75, [[-1.65, `depth ${D.depth}`, 'gold']], { h: 0.15 }),
    ...proof('pl-pf', SLATE, PLL, { h: 0.15, froms: [0, 1, 1, 1, 2, 2, 3, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 1, 1, 1, 2, 2, 3, 3, 4]) }),
  ];
}, (l) => [
  lab('top', 'only the top plate can be lifted', [-3.2, GROUND + 2.1, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ grammar ==================================================================
const GR = V.GRAM_RUN.moves; const GT = 8.8; const GDT = 0.6;
const tintOf = (c) => (c === 'S' ? '#b08a3a' : c === 'a' ? PLATE : '#5a554e');
const GRL = ['S → aSb  |  ε', 'stack: what is left to derive', 'top S: pop it, push a rule\'s side', 'top letter: match the input', `${V.GRAM_W}: ${GR.length - 1} moves`, 'read + stack = a step of', '  a leftmost derivation', 'CFG ⇔ pushdown automaton', '  (machine to grammar: stated)'];
const grammar = set('gr', (l) => {
  const k = Math.max(0, Math.min(GR.length - 1, Math.floor((l - GT) / GDT) + 1)); const m = l < GT ? GR[0] : GR[k];
  const bottomFirst = [...m.stack].reverse(); const n = bottomFirst.length; const read = m.read.length;
  return [
    floor('gr-floor'),
    ...dispenser('grd', SX, 0, bottomFirst.map(tintOf)),
    { id: 'gr-post', kind: 'slab', material: 'stone', channel: 1, tint: '#34312e', pos: [SX + 0.85, GROUND + 0.7, 0.1], size: [0.34, 1.4, 0.06], g: 30 },
    ...bottomFirst.map((c, i) => txt(`gr-s${i}`, c, [SX + 0.85, plateMidY(n, i) - 0.05, 0.1 + 0.03 + 0.07], { h: 0.16, ink: c === 'S' ? 'gold' : 'chalk' })),
    ...inputRow('gri', -2.3, 0.2, V.GRAM_W, l >= GT ? read : -1),
    ...kerb('grk', -2.55, -0.95, 0.75, [[-1.6, l < GT ? 'start: S' : m.move, 'gold']], { h: 0.14 }),
    ...plaque('gr-pk', -0.35, ['brass: S', 'light: a', 'dark: b'], { z: 0.75, h: 0.12 }),
    ...proof('gr-pf', SLATE, GRL, { h: 0.15, froms: [0, 1, 1, 1, 2, 2, 2, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 1, 1, 1, 2, 2, 2, 3, 4]) }),
  ];
}, (l) => [
  lab('left', 'the plates: the part not yet derived', [-3.0, GROUND + 2.1, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ lid ======================================================================
const CT = 4.8; const CDT = 0.5; const CALLN = ['sum(3)', 'sum(2)', 'sum(1)', 'sum(0)'];
const LIDL = ['sum(n) = n + sum(n − 1)', 'sum(0) = 0', 'each call: push a frame', 'each return: pop it', `depth ${L(V.CALLS.depths)}`, `room for ${V.CALL_LIMIT}: overflow`, 'one stack, glass lid:', '  aⁿbⁿ uses the plates,', '  nothing left for cⁿ', 'music: a key left open'];
const lid = set('ld', (l) => {
  const k = Math.max(0, Math.min(V.CALLS.depths.length, Math.floor((l - CT) / CDT) + 1)); const depth = l < CT ? 0 : V.CALLS.depths[k - 1];
  const over = l >= 8.4 && l < 12.4; const shown = over ? V.CALLS.deepest : l >= 12.4 ? 3 : depth;
  const tints = range(shown).map((i) => (over && i >= V.CALL_LIMIT ? '#8a3a22' : PLATE));
  const lineY = platformY(V.CALL_LIMIT) - 0.035;
  return [
    floor('ld-floor'),
    ...dispenser('ldd', SX, 0, tints, { lid: l >= 12.4 ? { from: 3 } : null }),
    { id: 'ld-post', kind: 'slab', material: 'stone', channel: 1, tint: '#34312e', pos: [SX + 1.0, GROUND + 0.7, 0.1], size: [0.62, 1.4, 0.06], g: 30 },
    ...(l < 12.4 ? range(shown).map((j) => txt(`ld-s${j}`, CALLN[shown - 1 - j] ?? '', [SX + 1.0, GROUND + 1.25 - 0.2 * j, 0.2], { h: 0.13, ink: tints[shown - 1 - j] === PLATE ? 'chalk' : 'rust' })) : ['top', '?', '?'].map((c, j) => txt(`ld-h${j}`, c, [SX + 1.0, GROUND + 1.25 - 0.2 * j, 0.2], { h: 0.13, ink: j ? 'chalk' : 'gold' }))),
    { id: 'ld-band', kind: 'ring', material: 'iron', channel: 1, tint: '#8a3a22', pos: [SX, lineY, 0], radius: DISP.R + 0.1, thick: 0.02, rot: [Math.PI / 2, 0, 0], g: 40, from: 2, to: 3, float: 'a collar clamped on the guide rods' },
    ...plaque('ld-po', -1.1, ['collar: room for 3', 'a 4th frame: overflow'], { z: 0.2, h: 0.12, ink: 'rust', from: 2, to: 3 }),
    ...plaque('ld-pl', -1.1, ['glass lid: the top only', 'aⁿbⁿcⁿ: out of reach'], { z: 0.2, h: 0.12, ink: 'rust', from: 3, to: 4 }),
    ...plaque('ld-pm', -1.1, ['music: a key left open', 'a finished call: none'], { z: 0.2, h: 0.12, ink: 'rust', from: 4 }),
    ...proof('ld-pf', SLATE, LIDL, { h: 0.15, froms: [0, 0, 0, 0, 1, 2, 3, 3, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 0, 0, 0, 1, 2, 3, 3, 3, 4]) }),
  ];
}, (l) => [
  lab('frame', 'each plate: a call waiting to return', [-3.0, GROUND + 2.1, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ hold =====================================================================
const holdSet = set('ho', () => holdLayout(V.HOLD_START));

// ================================================ fork =====================================================================
const RB0 = boardFrame([-3.7, -0.35, 0], 1.7, 1.9);
const ROOTS = [[[0, 0.7], [-0.4, 0.15], [-0.55, -0.6]], [[0, 0.7], [0.05, 0.1], [-0.05, -0.6]], [[0.05, 0.1], [0.35, -0.2], [0.55, -0.6]]];
const fork = set('fk', (l) => [
  floor('fk-floor'),
  ...board('fkb', RB0).map((p) => (p.id === 'fkb-face' ? { ...p, tint: '#2a2018' } : p)),
  { id: 'fkr-seed', kind: 'spheres', material: 'earth', channel: 1, tint: '#8a6a40', points: [RB0.at(0, 0.72, 0.05)], radius: 0.09, g: 20, float: 'a seed pressed into the soil' },
  ...ROOTS.map((r, i) => ({ id: `fkr-root${i}`, kind: 'tubes', material: 'root', channel: 2, paths: [r.map(([u, v]) => RB0.at(u, v, 0.02))], thick: 0.03, g: 60, float: 'roots growing in the soil box' })),
  ...range(4).map((k) => block(`fks${k}`, -2.05 + 0.45 * k, 0, 0.45, 0.25 + 0.28 * k, 0.8, { tint: '#6b655c' })),
  ...plaque('fk-pr', -3.7, ['to the roots:', 'grammars, trees'], { z: 0.9, h: 0.13, ink: 'gold' }),
  ...plaque('fk-ps', -1.4, ['to the stairs:', 'the ladder'], { z: 0.9, h: 0.13, ink: 'gold', from: 2 }),
  ...proof('fk-pf', SLATE, ['roots (dive): grammars,', '  trees, ambiguity', `  2 + 2 × 2: ${V.READINGS[0]} or ${V.READINGS[1]}`, 'stairs (dive): four rungs,', '  four kinds of memory', 'two stacks: a tape'], { h: 0.15, froms: [0, 0, 1, 2, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 1, 2, 2, 3]) }),
]);

// ================================================ coda =====================================================================
const NEXT = ['next: station thirteen,', '  bounded loops', 'GEB episodes 5 and 9:', '  recursion, levels'];
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...dial('cdd', -3.5, -0.3, 0, 3, stopAngle(0, 3), { w: 2.0, H: 2.1, R: 0.5 }).pieces,
  ...dispenser('cdp', -1.5, 0, [PLATE, PLATE, PLATE]),
  ...proof('cd-pf', [2.8, -0.3, -0.2], NEXT, { h: 0.17, from: 1, inks: NEXT.map(() => 'gold') }),
], (l) => [
  lab('fg', 'Figure and Ground', [-2.6, GROUND + 3.0, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2, 5.2, 5.6) }),
]);

export const SETS2 = { plates, grammar, lid, hold: holdSet, fork, coda };
export { dispenser, inputRow, depthAt };
