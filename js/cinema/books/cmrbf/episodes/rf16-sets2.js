/**
 * Film rf16 (book cmrbf): its last six scenes as sets for the shared dive kit (papers, shadow, mach, silence, ratios, coda),
 * and the hold "Silence the uniform light". The board's bars are the computed contrasts; the mercury columns stand at the
 * computed shares and responses of cmrb's networks; the hold's jars are cmrb's hyperpolarising network for the dialled B
 * and C, a candle before each jar for its input.
 */
import { set, lab, win, floor, TOP, range, clamp01, plotBoard, bars, curve, baseLine, PB, bP, table, sheet, shadow, PT, mercuryColumn,
  hgTray, hungColumn, colX, flame, candle, RM } from './rf16-kit.js';
import { slate } from './rf07-sets.js';
import { T4, T5, T6 } from './rf16-play.js';
import { beatOf, go } from './rf14-sets.js';
import { say, rooms } from './rf16-sets.js';
import * as V from './rf16-values.js';

const F = V.fmt;
const sun = (id, x0, x1, z0, z1, o = {}) => ({ id, kind: 'cloud', material: 'light', body: false, g: o.n ?? 500, k: 0.7, points: (j) => { const u = (j * 0.61803) % 1; return [x0 + (x1 - x0) * u, PT.y + 0.03 + 1.2 * ((j * 0.7548) % 1) ** 2, z0 + (z1 - z0) * ((j * 0.5698) % 1)]; }, ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

// ================================================ papers: two contrasts ==============================================================
const papersSet = set('pa', (l) => {
  const b = beatOf(l, T5); const bright = b >= 3;
  const stripes = range(6).map((k) => sheet(`pa-g${k}`, -3.0 + 0.16 * k, PT.z, 0.15, 0.7, k % 2 ? 0.75 : 0.5));
  return [
    floor('pa-floor'), ...table('pa-tb'),
    sheet('pa-bg', -4.4, PT.z, 1.1, 0.8, 0.5), sheet('pa-spot', -4.4, PT.z, 0.36, 0.36, 0.75, { lift: 0.012 }),
    ...(b >= 1 ? stripes : []),
    ...(bright ? [sun('pa-sun', -5.1, -2.0, PT.z - 0.4, PT.z + 0.4)] : []),
    ...plotBoard('pa'), baseLine('pa-base'),
    ...(b >= 2 ? [bars('pa-c', [1.8 * Number(V.CONTRAST.weber), 1.8 * Number(V.CONTRAST.mich)], { thick: 0.12, g: 90 })] : []),
    say('pa-r0', bright ? 'light ×10: 1200 on 800' : 'spot 120 on 80;  stripes 120 and 80', 0),
    say('pa-r1', b >= 2 ? `Weber ${V.CONTRAST.weber};  Michelson ${V.CONTRAST.mich}` : 'luminance: light sent to the eye', 1),
    ...slate('pa-pf', l, T5, [[0, 'Cw = (L − Lb) / Lb'], [1, 'Cm = (Lmax − Lmin)/(Lmax + Lmin)'], [2, `(120 − 80)/80 = ${V.CONTRAST.weber}`], [2, `40/200 = ${V.CONTRAST.mich}`], [3, '(sL − sLb)/(sLb): s cancels']], { h: 0.15 }),
  ];
}, (l) => [
  lab('spot', 'a spot on its background: Weber contrast', [-4.4, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('stripes', 'a grating of stripes: Michelson contrast', [-3.0, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
  lab('bars', 'brass: Weber 0.5000;  Michelson 0.2000', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
]);

// ================================================ shadow: reflectance ratios =========================================================
const DISP = [-4.45, -2.85];
const hgOn = (id, x, v) => mercuryColumn(id, [x, PT.y, PT.z - 0.32], v, { h: 1.1, r: 0.09 });
const shadowSet = set('sd', (l) => {
  const b = beatOf(l, T5); const lit = b === 3 ? (l < 12.4 ? 'all' : 'disk') : 'none';
  const sh2 = b === 3 ? (lit === 'all' ? V.SHARE.greyV : V.SHARE.aloneV) : V.SHARE.greyV;
  return [
    floor('sd-floor'), ...table('sd-tb'),
    sheet('sd-ringA', DISP[0], PT.z + 0.05, 0.75, 0.6, 0.4), sheet('sd-diskA', DISP[0], PT.z + 0.05, 0.28, 0.28, 0.5, { lift: 0.012 }),
    ...(b <= 3 ? [sheet('sd-ringB', DISP[1], PT.z + 0.05, 0.75, 0.6, 0.2), sheet('sd-diskB', DISP[1], PT.z + 0.05, 0.28, 0.28, 0.5, { lift: 0.012 })] : [sheet('sd-plain', DISP[1], PT.z + 0.05, 0.9, 0.6, 0.55)]),
    ...(b >= 2 ? [...hgOn('sd-hgA', DISP[0] + 0.5, sh2), ...(b <= 3 ? hgOn('sd-hgB', DISP[1] + 0.5, V.SHARE.darkV) : [])] : []),
    ...(lit === 'all' ? [sun('sd-sun', -5.0, -2.2, PT.z - 0.3, PT.z + 0.4)] : []),
    ...(lit === 'disk' ? [sun('sd-spot', DISP[0] - 0.14, DISP[0] + 0.14, PT.z - 0.09, PT.z + 0.19, { n: 160 })] : []),
    ...(b >= 4 ? shadow('sd-sh', DISP[1] - 0.05, DISP[1] + 0.5) : []),
    say('sd-r0', b >= 4 ? 'a shadow\'s sharp edge on one grey paper' : lit === 'disk' ? `the disk alone lit: ${V.SHARE.alone}` : lit === 'all' ? `everything ×10: ${V.SHARE.lit}` : `shares ${V.SHARE.grey} and ${V.SHARE.dark}`, 0),
    say('sd-r1', b >= 4 ? 'its ratio is read as darker paint' : 'columns: the disk\'s share of light', 1),
    ...slate('sd-pf', l, T5, [[0, 'L = E × R'], [1, 'L₁/L₂ = E R₁ / E R₂ = R₁/R₂'], [2, 'θ = Rd / (Rd + Ra)   (one light)'], [2, `0.5/0.9 = ${V.SHARE.grey},  0.5/0.7 = ${V.SHARE.dark}`], [3, `5/(5 + 0.4) = ${V.SHARE.alone}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('disks', 'two equal grey disks on lighter and darker rings', [-3.65, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('edge', 'shadow, not paint: the ratio cannot tell', [DISP[1], TOP + 0.05, 1.05], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

// ================================================ mach: centre over surround =========================================================
const NC = 12;
const cellsRamp = range(NC).map((k) => Math.round(22 + (56 * k) / (NC - 1)));
const cellsStep = range(NC).map((k) => 39 + 2 * k);
const inRamp = V.S.rampInput(100, 30, 40, 1, 3); const inStep = V.S.stepInput(100, 50, 1, 3);
const machSet = set('mc', (l) => {
  const b = beatOf(l, T6); const step = b >= 3; const cells = step ? cellsStep : cellsRamp; const input = step ? inStep : inRamp;
  const resp = b >= 5 ? V.STEP10 : step ? V.STEP : V.RAMP; const gain = step ? 4 : 12;
  const xs = range(NC).map((k) => -5.05 + (2.7 * k) / (NC - 1));
  return [
    floor('mc-floor'), ...table('mc-tb'),
    ...xs.map((x, k) => sheet(`mc-p${k}`, x, PT.z + 0.15, 0.24, 0.45, 0.2 + 0.3 * (input[cells[k]] - 1))),
    ...xs.flatMap((x, k) => mercuryColumn(`mc-c${k}`, [x, PT.y, PT.z - 0.25], 0.35 + gain * resp[cells[k]], { h: 1.05, r: 0.075, ringAt: 0.35 })),
    ...(b >= 5 ? [sun('mc-sun', -5.2, -2.0, PT.z - 0.1, PT.z + 0.4)] : []),
    ...plotBoard('mc'), curve('mc-zero', [[0, 0.9], [1, 0.9]], { straight: true, thick: 0.005 }),
    curve('mc-in', range(100).map((i) => [i / 99, 0.15 + 0.25 * (input[i] - 1)]), { thick: 0.007 }),
    curve('mc-resp', range(100).map((i) => [i / 99, 0.9 + (step ? 8 : 25) * resp[i]]), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    say('mc-r0', step ? `a sharp step: ${b >= 5 ? `${V.MACH.trough10} and ${V.MACH.crest10}` : `${V.MACH.trough} and ${V.MACH.crest}`}` : `ramp knees: ${V.MACH.rampLo}, ${V.MACH.rampHi}`, 0),
    say('mc-r1', step ? `columns ×${gain} about the brass rings` : `columns ×${gain} about the brass rings`, 1),
    ...slate('mc-pf', l, T6, [[1, 'x = Σ I F / (A + Σ I G)'], [1, 'F = B C − D E,   G = C + E'], [2, `B ΣC = ${V.MACH.sumC}`], [2, `D ΣE = ${V.MACH.sumE}`], [2, 'uniform I: numerator 0'], [3, `step 1 → 3: ${V.MACH.trough}, ${V.MACH.crest}`], [5, `step 10 → 30: ${V.MACH.trough10}, ${V.MACH.crest10}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('rings', 'brass rings mark zero; mercury above or below is the response', [-3.7, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('none', 'observers see no bands at a step', [-3.7, TOP + 0.05, 1.05], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
  lab('plot', 'chalk: the paper; gold: the response of each cell', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) }),
]);

// ================================================ silence: the hold ==================================================================
export const START = Object.freeze({ B: 3, C: 1, edge: 0 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'B', label: 'the centre\'s strength B', min: 1, max: 8, step: 0.5 }),
  Object.freeze({ id: 'C', label: 'the surround\'s strength C', min: 0.5, max: 2, step: 0.25 }),
  Object.freeze({ id: 'edge', label: 'jars lit by three candles (0: uniform light)', min: 0, max: 4, step: 1 }),
]);
const readS = (s) => ({ B: Math.min(8, Math.max(1, Math.round((s.B ?? START.B) * 2) / 2)), C: Math.min(2, Math.max(0.5, Math.round((s.C ?? START.C) * 4) / 4)), edge: Math.min(4, Math.max(0, Math.round(s.edge ?? START.edge))) });
export const readings = (state) => { const r = readS(state); return { ...r, uniform: V.holdX(r.B, r.C, 0), x: V.holdX(r.B, r.C, r.edge), silent: V.S.silencesUniform(V.HOLD_N, { B: r.B, C: r.C }) }; };
/** Won when uniform light leaves every jar at zero: B/C = n − 1 = 4. */
export function judge(state) {
  const m = readings(state);
  if (m.silent) return { won: true, say: `B/C = ${F(m.B / m.C, 2)}: uniform light reads zero in every jar. Light more jars to see the pattern.` };
  return { won: false, say: `B/C = ${F(m.B / m.C, 2)}: uniform light reads ${F(m.uniform[0], 4)} in every jar. ${m.B / m.C > 4 ? 'Weaken the centre or strengthen the surround.' : 'Strengthen the centre or weaken the surround.'}` };
}
export const readout = (state) => { const m = readings(state); return `B ${F(m.B, 1)}, C ${F(m.C, 2)}: ${m.edge ? `${m.edge} jars brighter` : 'uniform light'}, jars read ${m.x.map((v) => F(v, 4)).join(', ')}.`; };
const XS = range(V.HOLD_N).map((i) => colX(i, V.HOLD_N, -3.9, 0.55)); const LIFT = 0.7; const SCALE = 0.6; const HANG = 1.2; // world units per unit of activity below zero
/** The parts the dials move: five jars on a lifted tray (values below zero hang under it), a candle per input unit, the board's bars. */
export function holdLayout(state, prev, mix = 1) {
  const m = readings(state); const pm = prev ? readings(prev) : m; const u = clamp01(mix);
  const x = m.x.map((v, i) => pm.x[i] + (v - pm.x[i]) * u);
  const inputs = V.holdInputs(m.edge);
  const tips = XS.flatMap((cx, i) => range(inputs[i]).map((k) => [cx - 0.12 + 0.12 * k, TOP + 0.4, 0.95]));
  return [
    floor('sl-floor'),
    ...hgTray('sl-tray', XS, x.map((v) => Math.max(0, v) / SCALE), { lift: LIFT }),
    ...XS.flatMap((cx, i) => (x[i] < -0.003 ? hungColumn(`sl-u${i}`, cx, x[i], HANG, LIFT) : [])),
    ...XS.flatMap((cx, i) => range(inputs[i]).map((k) => candle(`sl-k${i}${k}`, cx - 0.12 + 0.12 * k, 0.95, 1, { foot: TOP }).slice(0, 2)).flat()),
    flame('sl-fl', tips, 0.8, { per: 8 }),
    ...plotBoard('sl'), curve('sl-zero', [[0, 0.9], [1, 0.9]], { straight: true, thick: 0.006 }),
    bars('sl-bars', x.map((v) => 1.3 * v), { base: PB.base + 0.9, thick: 0.1, g: 100 }),
  ];
}
const silenceSet = set('sl', () => holdLayout(START, null, 1), (l) => [
  lab('under', 'columns under the tray: activity below zero', [-3.9, TOP + 0.05, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 13.4, 13.6) }),
]);

// ================================================ ratios: the bridge ================================================================
const ratiosSet = set('rt', (l) => {
  const b = beatOf(l, T5); const k = Number(V.K);
  return [
    floor('rt-floor'), ...rooms('rt', [1, 1, 1]),
    ...hgTray('rt-tray', RM.xs.map((x) => x), [k, k, k].map((v) => 0.25 + 10 * v), { lift: 0 }).map((p) => ({ ...p, pos: p.pos ? [p.pos[0], p.pos[1], p.pos[2] + 0.75] : p.pos, ...(p.a ? { a: [p.a[0], p.a[1], p.a[2] + 0.75], b: [p.b[0], p.b[1], p.b[2] + 0.75] } : {}) })),
    say('rt-r0', b >= 3 ? 'one tray: the ratios survive' : 'each room: the same share, 0.02', 0),
    say('rt-r1', b >= 2 ? 'logarithm or power: which scale?' : 'the columns stand equal', 1),
  ];
}, (l) => [
  lab('dives', 'Go deeper: measuring sensation; Weber\'s law from a shunting network', [-3.75, TOP + 0.05, 1.25], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

// ================================================ coda =====================================================================================
const codaSet = set('cd', (l) => [floor('cd-floor'), ...rooms('cd', [1, 1, 1]), say('cd-r0', 'we notice ratios', 0)]);

export const SETS2 = { papers: papersSet, shadow: shadowSet, mach: machSet, silence: silenceSet, ratios: ratiosSet, coda: codaSet };
void T4; void go; void bP; void baseLine;
