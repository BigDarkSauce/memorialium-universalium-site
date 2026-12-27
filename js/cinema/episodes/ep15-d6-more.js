/**
 * Four more scenes for episode 15's deep dive 6 (js/cinema/episodes/ep15-d6.js), closing the Chapter XVII questions it
 * left short (ch17.C.1, E.1, E.3, F.2; docs/rebuild/geb-study/phase4/audit.md gap 5): tea at five strengths and a problem
 * turned into a question about a number, Dase's glance against counting, the timing plot and what blurs it, and one
 * calculation mirrored at the top level over two different machines. Numbers from js/core/geb/ch17-cinema.js.
 */
import { solidity } from '../../core/cinema/bodies.js';
import { miuNumber, dase, glanceTime, timingCurves, longMultiply, lowCost } from '../../core/geb/ch17-cinema.js';
import { FRONT, fade, lerp, ease, textProp, P, L } from './ep15-kit.js';
import { iron, legs, floated } from './ep15-stand-k.js';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];

// ---- computed ----------------------------------------------------------------------------------------------------------
const MU = miuNumber('MU'); const MIU = miuNumber('MIU');
const DASE = dase();
const MUL = longMultiply(47, 23); const BEADS = lowCost(MUL.steps, 'beads'); const BITS = lowCost(MUL.steps, 'bits');

// ---- scene: tea at five strengths ---------------------------------------------------------------------------------------
const STRENGTHS = ['tautological', 'standard', 'public', 'isomorphism', 'AI'];
const CUP = (i) => [-3.4 + i * 1.7, -1.0, 0];
const tea = {
  id: 'tea', dur: 18, title: 'Tea at five strengths',
  beats: [
    { at: 0.4, say: 'The weakest brew, the tautological version: math problems are solved only by doing math.' },
    { at: 3.8, say: 'A problem: does a number have a property? Numbering recasts nearly any problem so.' },
    { at: 7.2, say: `Is MU a theorem? Ask whether ${MU.number} is an MIU-number: it is not.` },
    { at: 10.6, say: 'Doing math: add, multiply, test equal or less, combined in loops.' },
    { at: 14.0, say: 'The crux is \'seem\': loops seem our only tools. Could minds have others?' },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 1.4, 0, 9.8, [0, 0.0, 0]) }, { at: 18, ...FRONT(9.6, 1.8, 0.5, 9.8, [0, 0.0, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4);
    return [
      { id: 'table', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: [0, -1.5, 0], size: [8.6, 0.12, 2.0], grains: 400 },
      ...legs('tea-table-leg', [[-4.1, -0.85], [4.1, -0.85], [-4.1, 0.85], [4.1, 0.85]].map(([x, z]) => [x, -1.565, z]), { channel: 1, solid: s }),
      ...STRENGTHS.map((t, i) => ({ id: `cup${i}`, kind: 'bowl', material: 'brass', channel: 2, solid: s, pos: CUP(i), radius: 0.62, depth: 0.42, grains: 120 })),
      ...STRENGTHS.map((t, i) => ({ id: `tea${i}`, kind: 'water', material: 'honey', channel: 2, solid: s, pos: X(CUP(i), 0, -0.12, 0), radius: 0.5, ripples: 0.2, tint: ['#e8d8a0', '#c89a50', '#9a6430', '#6a3c1c', '#3a1e0c'][i], grains: 60 })),
      textProp('mu', `MU → ${MU.number}`, [-1.8, 1.3, 0], { height: 0.4, material: 'chalk', channel: 3, solid: s * fade(local, 7.2, 7.8, 13.4, 14.0) }),
      textProp('miu', `MIU → ${MIU.number}`, [1.8, 1.3, 0], { height: 0.4, material: 'gold', channel: 3, solid: s * fade(local, 7.6, 8.2, 13.4, 14.0) }),
      ...['+', '×', '=', '<'].map((o, i) => textProp(`op${i}`, o, [-1.5 + i * 1.0, 0.3, 0.2], { height: 0.42, material: 'brass', channel: 3, solid: s * fade(local, 10.6 + i * 0.3, 11.0 + i * 0.3) })),
      floated({ id: 'loop', kind: 'band', material: 'gold', channel: 2, solid: s * fade(local, 11.4, 12.0), path: Array.from({ length: 25 }, (_, k) => [Math.cos((k / 24) * 6.283) * 2.4, 0.3 + Math.sin((k / 24) * 6.283) * 0.55, -0.3]), width: 0.06, twist: 0, closed: true, grains: 0 }, 'a drawn loop round the four operations: a sign, not a thing on the table'),
    ];
  },
  labels(local) {
    return [
      ...STRENGTHS.map((t, i) => L(`s${i}`, t, X(CUP(i), 0, i % 2 ? -1.05 : -0.55, 0.7), { tone: 'sand', size: 'xs', alpha: fade(local, 1.0 + i * 0.3, 1.6 + i * 0.3, this.dur - 0.8, this.dur) })),
      L('q', `MIU-number? ${MU.number}: ${MU.theorem ? 'yes' : 'no'} · ${MIU.number}: ${MIU.theorem ? 'yes' : 'no'}`, [0, 2.1, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 7.8, 8.4, 10.4, 10.8) }),
      L('seem', 'the only tools? that is the thesis', [0, 1.3, 0], { tone: 'light', size: 'xs', alpha: fade(local, 14.2, 14.8, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene: Dase's glance ------------------------------------------------------------------------------------------------------
const nAt = (local) => Math.max(1, Math.min(32, Math.floor((local - 7.0) * 2.4)));
const PLOT = [0.4, -1.6]; const pX = (n) => PLOT[0] + n * 0.11; const pY = (t) => PLOT[1] + t * 0.42;
const pebble = (k) => { const a = k * 2.399; const r = 0.22 * Math.sqrt(k + 1); return [-2.4 + r * Math.cos(a), 0.2 + r * Math.sin(a) * 0.8, -0.12]; };
const glance = {
  id: 'glance', dur: 21, title: 'Dase at a glance', model: 'our timing model',
  beats: [
    { at: 0.4, say: `Dase multiplied two 100-digit numbers in his head: ${DASE.steps.toLocaleString('en-US')} digit products.` },
    { at: 3.8, say: `Reported at eight and three-quarter hours: about ${DASE.perStep.toFixed(2)} seconds a digit product.` },
    { at: 7.2, say: 'Speed on ordinary steps. His glance was stranger: about 30 sheep at once.' },
    { at: 10.6, say: 'Most of us take in about 6 at a glance; beyond that, we count.' },
    { at: 14.0, say: 'Test it: time against number stays flat while grouping, then climbs if counting.' },
    { at: 17.4, say: 'And Dase was no idiot: the label idiot savant misleads.' },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 0.7, 0, 9.8, [0, 0.0, 0]) }, { at: 21, ...FRONT(9.6, 1.0, 0.5, 9.8, [0, 0.0, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const n = nAt(local); const plot = fade(local, 10.6, 11.2);
    return [
      { id: 'meadow', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: [-2.4, -0.2, -0.3], size: [3.2, 2.8, 0.06], tint: '#3c5a30', grains: 300 },
      ...legs('glance-meadow-leg', [[-3.7, -1.605, -0.3], [-1.1, -1.605, -0.3]], { channel: 1, solid: s }),
      { id: 'pebbles', kind: 'spheres', material: 'stone', channel: 2, solid: s * fade(local, 7.0, 7.4), radius: 0.12, points: Array.from({ length: n }, (_, k) => pebble(k)), tint: '#e8e4dc', grains: 120 },
      textProp('digits', '100 × 100 digits', [1.8, 1.6, 0], { height: 0.34, material: 'chalk', channel: 3, solid: s * fade(local, 0.6, 1.2, 6.8, 7.2) }),
      ...[
        { id: 'axes', kind: 'tubes', material: 'brass', channel: 1, solid: s * plot, straight: true, paths: [[[PLOT[0], PLOT[1], 0], [pX(33), PLOT[1], 0]], [[PLOT[0], PLOT[1], 0], [PLOT[0], pY(9), 0]]], thick: 0.02, grains: 0 },
        { id: 'us', kind: 'spheres', material: 'glass', channel: 2, solid: s * plot, radius: 0.05, points: Array.from({ length: n }, (_, k) => [pX(k + 1), pY(Math.min(8.2, glanceTime(k + 1, 6))), 0.1]), tint: '#9fc4ff', grains: 0 },
        { id: 'dase', kind: 'spheres', material: 'gold', channel: 2, solid: s * plot, radius: 0.05, points: Array.from({ length: n }, (_, k) => [pX(k + 1), pY(glanceTime(k + 1, 30)), 0.1]), grains: 0 },
      ].map((p) => floated(p, 'a graph of time against the number of things, drawn in the air')),
    ];
  },
  labels(local) {
    const n = nAt(local); const plot = fade(local, 11.0, 11.6, this.dur - 0.8, this.dur);
    return [
      L('n', `${n} at once`, [-2.4, 1.5, 0], { tone: 'sand', size: 'xs', alpha: fade(local, 7.4, 8.0, this.dur - 0.8, this.dur) }),
      L('ps', `${DASE.seconds.toLocaleString('en-US')} s ÷ ${DASE.steps.toLocaleString('en-US')} = ${DASE.perStep.toFixed(2)} s`, [1.8, 1.0, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 4.0, 4.6, 6.8, 7.2) }),
      L('us', 'us: flat to 6, then counting', [pX(22), pY(6.4), 0], { tone: 'light', size: 'xs', alpha: plot }),
      L('da', 'Dase: flat to about 30', [pX(22), pY(1.1), 0], { tone: 'gold', size: 'xs', alpha: plot }),
      L('ax', 'time against number of things', [pX(16), PLOT[1] - 0.35, 0], { tone: 'dim', size: 'xs', alpha: plot }),
    ];
  },
};

// ---- scene: the timing plot and what blurs it ------------------------------------------------------------------------------
const qX = (n) => -3.6 + n * 0.55; const qY = (v) => -1.6 + v * 0.026;
const curve = (f) => Array.from({ length: 12 }, (_, k) => [qX(k + 1), qY(Math.min(150, f(k + 1))), 0]);
const confounds = {
  id: 'confounds', dur: 18, title: 'Reading the slowdown', model: 'our curves',
  beats: [
    { at: 0.4, say: 'Plot time against digits: schoolbook multiplication climbs as a parabola.' },
    { at: 3.8, say: 'Memorised two-digit blocks climb in steps; answer-digit methods climb in a line.' },
    { at: 7.2, say: 'Fatigue, memory limits and practice blur the plot.' },
    { at: 10.6, say: 'An oracle stays flat at any size; a finite shortcut must slow eventually.' },
    { at: 14.0, say: 'Push the numbers up until even the shortcut shows its cost.' },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 0.6, 0, 9.8, [0, 0.2, 0]) }, { at: 18, ...FRONT(9.6, 0.9, 0.5, 9.8, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const blur = fade(local, 7.2, 8.0, 10.2, 10.6);
    return [
      ...[
      { id: 'axes', kind: 'tubes', material: 'brass', channel: 1, solid: s, straight: true, paths: [[[qX(0), qY(0), 0], [qX(12.6), qY(0), 0]], [[qX(0), qY(0), 0], [qX(0), qY(160), 0]]], thick: 0.025, grains: 120 },
      { id: 'school', kind: 'tubes', material: 'brass', channel: 2, solid: s, paths: [curve((n) => timingCurves(n).school)], thick: 0.04, grains: 200 },
      { id: 'blocks', kind: 'tubes', material: 'iron', channel: 2, solid: s * fade(local, 3.8, 4.4), straight: true, paths: [Array.from({ length: 24 }, (_, j) => { const n = 1 + Math.floor(j / 2); return [qX(n + (j % 2)), qY(timingCurves(n).blocks), 0.05]; })], thick: 0.035, grains: 0 },
      { id: 'linear', kind: 'tubes', material: 'chalk', channel: 2, solid: s * fade(local, 4.4, 5.0), paths: [curve((n) => timingCurves(n).linear)], thick: 0.035, grains: 0 },
      { id: 'oracle', kind: 'tubes', material: 'root', channel: 2, solid: s * fade(local, 10.6, 11.2), straight: true, paths: [[[qX(0.3), qY(8), 0.1], [qX(12.6), qY(8), 0.1]]], thick: 0.03, grains: 0 },
      ].map((p) => floated(p, 'a graph of steps against digits, drawn in the air')),
      { id: 'haze', kind: 'cloud', material: 'sand', grains: 500, at: (j, g) => { const n = 1 + g(1) * 11; return [qX(n), qY(timingCurves(Math.ceil(n)).school) + (g(2) - 0.5) * (0.4 + n * 0.12) * blur, (g(3) - 0.5) * 0.3]; } },
    ];
  },
  labels(local) {
    const a = fade(local, 3.0, 3.6, this.dur - 0.8, this.dur);
    return [
      L('s', `schoolbook n²: 12 digits, ${timingCurves(12).school} steps`, [qX(9.5), qY(150) + 0.2, 0], { tone: 'gold', size: 'xs', alpha: a }),
      L('b', `two-digit blocks ⌈n/2⌉²: ${timingCurves(12).blocks}`, [qX(10), qY(timingCurves(12).blocks) + 0.25, 0], { tone: 'light', size: 'xs', alpha: fade(local, 4.2, 4.8, this.dur - 0.8, this.dur) }),
      L('l', `digit by digit: ${timingCurves(12).linear}`, [qX(10), qY(timingCurves(12).linear) + 0.25, 0], { tone: 'sand', size: 'xs', alpha: fade(local, 4.8, 5.4, this.dur - 0.8, this.dur) }),
      L('o', 'an oracle: flat', [qX(2.5), qY(8) + 0.25, 0], { tone: 'ember', size: 'xs', alpha: fade(local, 11.0, 11.6, this.dur - 0.8, this.dur) }),
      L('x', 'digits in each factor', [qX(6), qY(0) - 0.35, 0], { tone: 'dim', size: 'xs', alpha: a }),
    ];
  },
};

// ---- scene: one calculation, two machines ----------------------------------------------------------------------------------
const TOP = (i) => [-2.4 + i * 1.6, 1.6, 0];
const mirror = {
  id: 'mirror', dur: 21, title: 'Isomorphic at the top only', model: 'our two machines',
  beats: [
    { at: 0.4, say: 'The isomorphism version needs levels: neuron for bit, it would be nonsense.' },
    { at: 3.8, say: 'It assumes the top level, a calculation\'s steps, can be cut free and mapped.' },
    { at: 7.2, say: `47 times 23: the same ${MUL.steps.length} digit steps, with carries, on both sides.` },
    { at: 10.6, say: `Below they differ: ${BEADS} bead moves against ${BITS} bit operations.` },
    { at: 14.0, say: 'Software entities, a number, a carry, a partial product, ride on Ch XI\'s symbols.' },
    { at: 17.4, say: 'No isomorphism is claimed below the top.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.8, 0, 10.0, [0, 0.2, 0]) }, { at: 21, ...FRONT(9.8, 1.1, 0.5, 10.0, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const k = Math.max(0, Math.min(3, Math.floor((local - 7.2) / 0.8)));
    const beads = Array.from({ length: 40 }, (_, i) => [-3.4 + (i % 10) * 0.18, -1.6 + Math.floor(i / 10) * 0.35, 0.1]);
    return [
      ...MUL.steps.map((st, i) => floated({ id: `plate${i}`, kind: 'slab', material: 'gold', channel: 2, solid: s * fade(local, 7.2 + i * 0.4, 7.8 + i * 0.4), pos: TOP(i), size: [1.4, 0.7, 0.08], grains: 60 }, 'the top level: the steps of the calculation, shown in the air above both machines')),
      ...MUL.steps.map((st, i) => textProp(`t${i}`, `${st.d}×${st.e}: ${st.digit} c${st.carry}`, X(TOP(i), 0, 0, 0.2), { height: 0.22, material: 'iron', channel: 3, solid: s * fade(local, 7.4 + i * 0.4, 8.0 + i * 0.4) })),
      ...[0, 1, 2, 3].map((r) => ({ id: `wire${r}`, kind: 'bar', material: 'brass', channel: 1, solid: s, a: [-3.5, -1.6 + r * 0.35, 0], b: [-1.6, -1.6 + r * 0.35, 0], thick: 0.015, grains: 30 })),
      ...legs('mirror-abacus-post', [[-3.53, -0.52, 0], [-1.57, -0.52, 0]], { channel: 1, solid: s }),
      { id: 'beads', kind: 'spheres', material: 'stone', channel: 2, solid: s, radius: 0.08, points: beads.map((p, i) => X(p, ((i + Math.floor(local * 3)) % 7 === 0 ? 0.08 : 0), 0, 0)), tint: '#c8a070', grains: 120 },
      { id: 'chip', kind: 'grid', material: 'brass', channel: 2, solid: s, xs: [1.6, 2.0, 2.4, 2.8, 3.2, 3.6], ys: [-1.7, -1.3, -0.9, -0.5], z: 0, grains: 150 },
      ...legs('mirror-chip-leg', [[1.6, -1.705, 0], [3.6, -1.705, 0]], { channel: 2, solid: s }),
      iron('mirror-clock-pin', [2.8, -1.1, 0.2], [2.8, -1.1, 0.0], { channel: 2, solid: s }),
      { id: 'clock', kind: 'gear', material: 'iron', channel: 2, solid: s, pos: [2.6, -1.1, 0.2], radius: 0.3, teeth: 8, angle: local * 2, thick: 0.1, grains: 0 },
      floated({ id: 'threads', kind: 'tubes', straight: true, material: 'thread', channel: 2, solid: s * fade(local, 10.6, 11.2), paths: [[[-2.5, -0.3, 0], X(TOP(k), 0, -0.36, 0), [2.6, -0.3, 0]]], thick: 0.02, grains: 0 }, 'lines of correspondence from each machine up to the step both carry: a diagram'),
    ];
  },
  labels(local) {
    const a = fade(local, 3.0, 3.6, this.dur - 0.8, this.dur);
    return [
      L('bl', `beads: ${BEADS} moves`, [-2.5, -0.1, 0.3], { tone: 'sand', size: 'xs', alpha: fade(local, 10.8, 11.4, this.dur - 0.8, this.dur) }),
      L('br', `bits: ${BITS} operations`, [2.6, -0.1, 0.3], { tone: 'sand', size: 'xs', alpha: fade(local, 10.8, 11.4, this.dur - 0.8, this.dur) }),
      L('tp', `top level, both machines: ${MUL.product} in ${MUL.steps.length} steps`, [0, 2.4, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 8.6, 9.2, this.dur - 0.8, this.dur) }),
      L('lv', 'no match claimed down here', [0, -2.0, 0], { tone: 'dim', size: 'xs', alpha: a * fade(local, 17.4, 18.0) }),
    ];
  },
};

export const SCENES = Object.freeze([tea, glance, confounds, mirror]);
export const MODELS = Object.freeze(Object.fromEntries([glance, confounds, mirror].map((s) => [s.id, s.model])));

export const PROOFS = Object.freeze({
  'halting.d6.miu': P('a string\'s number has the MIU-number property exactly when the string is derivable: twenty strings, MU (30) not, MIU (310) yes', () => {
    const strs = ['MI', 'MU', 'MII', 'MIU', 'MUI', 'MIII', 'MUU', 'MIIU', 'MIUI', 'MUII', 'MIIII', 'MIIIU', 'MUUU', 'MIUU', 'MUIU', 'MIIIII', 'MIUIU', 'MUIII', 'MIIUI', 'MIIIIII'];
    let cases = 0; for (const s2 of strs) { cases += 1; const m = miuNumber(s2); const expect = [...s2].filter((c) => c === 'I').length % 3 !== 0; if (m.theorem !== expect || String(m.number) !== [...s2].map((c) => ({ M: 3, I: 1, U: 0 })[c]).join('')) return { ok: false, cases, fault: s2 }; }
    return MU.number === 30n && !MU.theorem && MIU.theorem ? { ok: true, cases } : { ok: false, cases, fault: 'MU' };
  }),
  'halting.d6.glance': P('the glance model is flat up to its span and rises 0.3 s an item after, for spans 6 and 30 and every count 1 to 40', () => {
    let cases = 0; for (const span of [6, 30]) for (let n = 1; n <= 40; n += 1) { cases += 1; const t = glanceTime(n, span); if (n <= span ? t !== 0.5 : Math.abs(t - (0.5 + 0.3 * (n - span))) > 1e-9) return { ok: false, cases, fault: `${span}/${n}` }; }
    return Math.abs(DASE.perStep - 3.15) < 1e-9 ? { ok: true, cases } : { ok: false, cases, fault: 'Dase' };
  }),
  'halting.d6.mirror': P('for twenty products, long multiplication\'s top-level steps give the right product, while bead moves and bit operations below differ', () => {
    let cases = 0;
    for (let k = 0; k < 20; k += 1) {
      cases += 1; const a = 12 + k * 7; const b = 23 + k * 3; const m = longMultiply(a, b);
      let sum = 0; const A = String(a).split('').reverse().map(Number); const B = String(b).split('').reverse().map(Number);
      B.forEach((d, j) => { let carry = 0; let part = 0; A.forEach((e, i) => { const p = d * e + carry; carry = Math.floor(p / 10); part += (p % 10) * 10 ** i; }); part += carry * 10 ** A.length; sum += part * 10 ** j; });
      if (m.product !== a * b || sum !== a * b || lowCost(m.steps, 'beads') === lowCost(m.steps, 'bits')) return { ok: false, cases, fault: `${a}×${b}` };
    }
    return { ok: true, cases };
  }),
});
