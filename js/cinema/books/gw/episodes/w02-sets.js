/** Film w02 (book gw): its scenes and its hold, drawn with ./w02-kit.js from the values of ./w02-values.js. */
import { sharesOf } from '../../../../core/gw/shares.js';
import { fmt } from '../../../../core/cmrb/round.js';
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, slab, bar, proof, TW, STRIP, frame, action, strip, plinth, shelf, sound, mosaic, lightColumn, rainOn } from './w02-kit.js';
import { T4, T5, T6, SLATE_X, VIEW, pose } from './w02-play.js';
import * as V from './w02-values.js';

export const beatOf = (l, T) => T.reduce((b, t, i) => (l >= t ? i : b), 0);
const tick = (l) => Math.floor(l * 4) / 4;
/** One pull begun at time a: how far the baton is down (a quick stroke, a slower return), and how far its sound has grown. */
export const strokeAt = (l, a) => win(l, a, a + 0.3, a + 0.4, a + 1.0);
export const growAt = (l, a, stay = Infinity) => ease(clamp01((l - a - 0.28) / 0.7)) * (1 - clamp01((l - stay) / 0.5));
const say = (id, text, ink = 'gold') => txt(`${id}-say`, text, [-1.95, 0.92, 0.2], { h: 0.2, ink });
const FULL = Object.freeze([...V.TAUGHT]);
const HEAR = STRIP.x0 - 0.36;
const names = (l, up, low, a = 0.4) => [
  lab('up', up, [HEAR, STRIP.up, STRIP.z], { tone: 'light', size: 'sm', alpha: win(l, a, a + 0.5, 40, 41), fixed: true }),
  lab('low', low, [HEAR, STRIP.y, STRIP.z], { tone: 'light', size: 'sm', alpha: win(l, a, a + 0.5, 40, 41), fixed: true }),
];
/** The whole tower: sizes z, pull p, the strip of the wax's shares, and over it another strip if given. */
export function tower(id, z, p, o = {}) {
  return [floor(`${id}-floor`), ...frame(id), ...action(id, z, p), ...plinth(id), ...strip(`${id}-low`, sharesOf(o.low ?? z), STRIP.y, { words: true }), ...(o.up ? [...shelf(id), ...strip(`${id}-up`, o.up, STRIP.up, { h: 0.12 })] : [])];
}

// ================================================ tower ================================================================================
const PULLS = [T6[2] + 0.2, T6[3] + 0.2, T6[5] + 0.2];
const towerSet = set('to', (l) => {
  const p = Math.max(...PULLS.map((a) => strokeAt(l, a))); const last = PULLS.filter((a) => l >= a).at(-1);
  return [floor('to-floor'), ...frame('to'), ...action('to', FULL, p), ...(last ? sound('to', V.LOUD.full, growAt(l, last, last === PULLS[0] ? PULLS[1] - 0.6 : last === PULLS[1] ? T6[4] : Infinity)) : []),
    say('to', ['four bells', 'bolted fast', 'one pull', 'one to many', 'wax: the trace', 'more wax, louder'][beatOf(l, T6)])];
});

// ================================================ mosaic ===============================================================================
/** The light: dawn 1, noon 4, then clouds. */
export const lightAt = (l) => { const n = 1 + 3 * ease(clamp01((l - T5[1] - 0.1) / 1.4)); const c = win(l, T5[3], T5[3] + 0.4, T5[4] + 0.6, T5[4] + 1.2); const q = tick(l); return n * (1 - c) + c * (2.4 + 1.6 * Math.sin(4.3 * q)); };
const mosaicSet = set('mo', (l) => {
  const I = lightAt(l); const up = clamp01((I - 1) / 3); const rise = ease(clamp01((l - T5[1] - 0.1) / 1.4));
  return [floor('mo-floor'), ...mosaic('mo', I), ...plinth('mo'), ...strip('mo-low', V.THETA, STRIP.y, { words: true }), ...lightColumn('ml', 0.25, I),
    { id: 'ms-sun', kind: 'spheres', material: 'gold', channel: 3, tint: up > 0.5 ? '#ffe9a0' : '#ff9a5a', points: [[-4.05 + 0.45 * rise, -0.55 + 1.35 * rise, 0]], radius: 0.17, g: 60, float: 'the sun in the sky' },
    txt('ml-word', `light ${fmt(I, 1)}`, [0.12, TOP + 2.3, 0.1], { h: 0.23, ink: 'gold' })];
}, (l) => [lab('brk', 'the law knows no neighbours; tiles have them', [-1.9, 1.05, 0], { tone: 'note', size: 'xs', alpha: win(l, T5[4], T5[4] + 0.5, 17, 17.5) })]);

// ================================================ settle ===============================================================================
const LS = Object.freeze({ from: T6[1] + 0.4, each: 0.76 });
/** A stretch of silence in words. */
const units = (u) => `${Math.round(u)} ${Math.round(u) === 1 ? 'unit' : 'units'}`;
/** The lesson's own time, in units, at local time l. */
export const unitsOf = (l) => Math.min(V.LESSON.pulls, Math.max(0, (l - LS.from) / LS.each)) * V.LESSON.gap;
const settleSet = set('se', (l) => {
  const u = unitsOf(l); const n = u / V.LESSON.gap; const on = n > 0 && n < V.LESSON.pulls; const f = n % 1; const p = on ? win(f, 0, 0.3, 0.4, 0.95) : 0; const z = V.lessonAt(u);
  return [...tower('se', z, p, { up: V.THETA }), say('se', n <= 0 ? 'wrong wax' : on ? `pull ${Math.floor(n) + 1}` : '12 pulls: one chord'),
    ...(n >= V.LESSON.pulls ? sound('se', V.LOUD.full, growAt(l, T6[5] - 0.2)) : [])];
}, (l) => names(l, 'mosaic', 'wax'));

// ================================================ stop =================================================================================
const run = (l, a, b, T = V.T) => T * clamp01((l - a) / (b - a));
const stopSet = set('st', (l) => {
  const u = run(tick(l), 1.5, T5[2] - 0.25); const z = V.waxAfter(u);
  return [...tower('st', z, 0, { up: V.THETA }), say('st', `${units(u)}: ${fmt(V.left(z), 3)}`)];
}, (l) => names(l, 'mosaic', 'wax'));

// ================================================ factor ===============================================================================
export const LINES = Object.freeze([`share = z₂ / Σz = ${V.SHARE2.before}`, `silence: f = ${V.LEFT}`, 'f z₂ / Σ f z', `= z₂ / Σz = ${V.SHARE2.after}`]);
const factorSet = set('fa', (l) => {
  const b = beatOf(l, T4); const z = V.waxAfter(run(tick(l), T4[2] - 0.2, T4[2] + 0.8));
  return [...tower('fa', z, 0), say('fa', b === 0 ? 'the same strip' : b === 1 ? 'one by all' : 'f times each'), ...proof('fa-slate', [SLATE_X, -0.75, -0.35], LINES, { h: 0.18, from: 1, froms: [1, 2, 2, 3], inks: ['gold', 'chalk', 'chalk', 'gold'], w: 3.15 })];
});

// ================================================ pull =================================================================================
const PA = T5[0] + 1.9; const PB = T5[4] + 0.2;
const pullSet = set('pu', (l) => {
  const z = V.waxAfter(V.T); const again = l >= PB; const b = beatOf(l, T5);
  return [...tower('pu', z, Math.max(strokeAt(l, PA), strokeAt(l, PB)), { up: sharesOf(V.LOUD.faint) }), ...sound('pu', V.LOUD.faint, again ? growAt(l, PB) : growAt(l, PA, PB - 0.5)),
    ...sound('po', V.LOUD.full, l > T5[1] - 0.2 ? 1 : 0, { one: true, tint: '#8f8a80' }), say('pu', b === 0 ? 'one pull' : b < 3 ? `loudness ${V.WHISPER}` : b === 3 ? '40% against 10%' : 'the same chord')];
}, (l) => names(l, 'sound', 'wax'));

// ================================================ loud =================================================================================
const pairs = [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3], [0, 3]];
/** Cords from every sleeve to every other: what a rope must know to send a share. */
const cords = (id, o) => ({ id: `${id}-cords`, kind: 'tubes', material: 'thread', channel: 1, tint: '#f2e3b0', smooth: 'a slack cord hangs in a curve', thick: 0.011, g: 90, float: 'cords tied from sleeve to sleeve', ...o,
  paths: pairs.map(([a, b]) => range(9).map((k) => { const u = k / 8; const dip = 0.16 + 0.13 * (b - a); return [lerp(TW.xs[a] + 0.12, TW.xs[b] + 0.12, u), TW.lip - 0.14 - 4 * dip * u * (1 - u), 0.1]; })) });
const LA = T5[3] + 0.1;
const loudSet = set('lo', (l) => {
  const z = V.waxAfter(V.T); const b = beatOf(l, T5); const whisper = growAt(l, 0.9, LA - 0.4);
  return [...tower('lo', z, Math.max(strokeAt(l, 0.9), strokeAt(l, LA)), { up: V.THETA }), ...(l < LA ? sound('lo', V.LOUD.faint, whisper) : sound('lo', V.LOUD.shared, growAt(l, LA, T5[4] - 0.2))), ...(l > T5[4] + 0.3 ? sound('lw', V.LOUD.faint, growAt(l, T5[4] + 0.05)) : []),
    cords('lo', { from: 2, to: 4 }), say('lo', ['a whisper', 'one by all', 'each knows all', '1967: the share', 'the trace alone'][b])];
}, (l) => names(l, 'mosaic', 'wax'));

// ================================================ rest =================================================================================
const RX = Object.freeze([-3.3, -1.95, -0.6]); const RH = Object.freeze([0.5, 0.5, 0.5]); const CREAM = '#f1e6c8'; export const METER = 0.8; const FOOT = STRIP.y + 0.16;
/** The tune's time at local time l: it runs with the second caption and stands in the rest from there on. */
export const tuneTime = (l) => Math.min(4.8, Math.max(0, (l - T6[1] - 0.1) * 0.98));
export const meterAt = (i, l) => { const t = tuneTime(l); return t >= 4.8 ? V.TUNES[i].ratio : V.loudAt(V.TUNES[i], t); };
const restSet = set('re', (l) => {
  const t = tuneTime(l); const b = beatOf(l, T6); const on = t > 0; const quiet = t > V.REST.from; const x = (q) => STRIP.x0 + (STRIP.w * q) / V.REST.len; const ry = TW.beam + 0.21;
  const lit = b >= 3 ? (b === 5 ? [1, 2] : [0]) : [];
  return [
    floor('re-floor'), ...frame('re', { xs: RX, hs: RH }), ...plinth('re'),
    slab('re-rail', 'wood', [STRIP.x0 + STRIP.w / 2, ry - 0.03, 0], [STRIP.w, 0.02, 0.1], { tint: '#2c2119', g: 30 }),
    ...[[0, V.REST.from], [V.REST.to, V.REST.len]].map(([p, q], k) => slab(`re-play${k}`, 'gold', [(x(p) + x(q)) / 2, ry + 0.08, 0], [x(q) - x(p) - 0.1, 0.05, 0.05], { g: 40 })),
    bar('re-hand', [x(t), ry + 0.02, -0.1], [x(t), ry + 0.22, -0.1], 'iron', 0.022, { tint: '#f4efe4' }),
    txt('re-rest', 'rest', [x(3.9), ry + 0.1, 0.12], { h: 0.2, ink: quiet ? 'gold' : 'chalk' }),
    ...RX.flatMap((q, i) => { const v = on ? Math.max(0.01, meterAt(i, l)) : 0.01;
      return [{ id: `re-meter${i}`, kind: 'lathe', material: 'wax', channel: 2, tint: CREAM, pos: [q, FOOT, STRIP.z], profile: [[0, 0], [0.13, 0], [0.13, METER * v], [0, METER * v]], g: 60 },
        slab(`re-foot${i}`, 'stone', [q, STRIP.y + 0.02, STRIP.z], [1.22, 0.18, 0.1], { tint: '#34312e', g: 30 }),
        txt(`re-name${i}`, `${['share', 'free', 'gated'][i]}${b >= 3 ? ` ${V.NOISE[i]}` : ''}`, [q, STRIP.y + 0.02, STRIP.z + 0.24], { h: 0.18, ink: lit.includes(i) ? 'gold' : 'chalk' })]; }),
    ...(on ? sound('re', RX.map((_, i) => 0.8 * meterAt(i, l)), 1, { xs: RX, hs: RH, tint: CREAM }) : []),
  ];
});

// ================================================ fair =================================================================================
export const rained = (l) => run(tick(l), T5[2] + 0.5, T5[3] + 0.25);
const fairSet = set('un', (l) => {
  const u = rained(l); const z = V.waxAfter(u, 2); const wet = win(l, T5[2], T5[2] + 0.1, 40, 41);
  return [...tower('un', z, 0, { up: V.THETA }), ...rainOn('un', l, wet, { from: 2 }), txt('un-say', beatOf(l, T5) < 2 ? 'one rate for all?' : units(u), [beatOf(l, T5) < 2 ? -1.95 : -0.75, 0.92, 0.2], { h: 0.2, ink: 'gold' })];
}, (l) => names(l, 'mosaic', 'wax'));

// ================================================ choose: the hold =====================================================================
export const START = Object.freeze({ wait: 0, own: 2 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'wait', label: 'how long the tower stands still', min: 0, max: 80, step: 5, unit: 'units' }),
  Object.freeze({ id: 'own', label: 'fading of the second sleeve (1: like the others)', min: 0, max: 3, step: 0.5 })]);
export const GOAL = Object.freeze({ left: 0.15, gap: 0.005 });
export function judge(st) {
  const z = V.holdWax(st); const size = V.left(z); const q = V.pct(z); const true_ = V.holdGap(st) <= GOAL.gap;
  if (size <= GOAL.left && true_) return { won: true, say: `A whisper, ${fmt(size, 3)} of the wax, and the parts are still ${q.join(', ')} percent.` };
  if (!true_) return { won: false, say: `The chord is bent: the second bell has ${q[1]} percent, not 40. Its sleeve fades ${st.own > 1 ? 'faster' : 'slower'} than the others.` };
  return { won: false, say: st.wait === 0 ? 'The tower has only just stopped. Let time pass.' : 'The right chord, but not yet a whisper. Let more time pass.' };
}
export const readout = (st) => `wax left ${fmt(V.left(V.holdWax(st)), 3)}; parts ${V.pct(V.holdWax(st)).join(', ')} percent`;
const BEAT = 2.8;
export function holdLayout(st, time = 0) {
  const z = V.holdWax(st); const f = time % BEAT; const wet = st.own > 1 ? (st.own - 1) / 2 : 0;
  return [...tower('ch', z, strokeAt(f, 0.3), { up: V.THETA }), ...sound('ch', V.loudOf(z), 0.8 + 0.2 * growAt(f, 0.3)), ...sound('co', V.LOUD.full, 1, { one: true, tint: '#8f8a80' }), ...rainOn('ch', 0, wet),
    txt('ch-say', `left ${fmt(V.left(z), 3)}`, [-0.75, 0.92, 0.2], { h: 0.2, ink: 'gold' })];
}
const chooseSet = set('ch', (l) => holdLayout(START, l), (l) => names(l, 'mosaic', 'wax'));
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: START, dials: DIALS, title: 'Stop the tower', goal: 'Find a whisper, at most 0.15 of the wax, that is still the right chord.',
  judge, readout, layout: (state, prev, mix, time) => holdLayout(state, time ?? 0), labels: () => names(9, 'mosaic', 'wax'),
  camera: Object.freeze({ ...pose([VIEW.tower.o.look[0] + 1.6, VIEW.tower.o.look[1], 0], VIEW.tower.ow + 2.6, VIEW.tower.elev), phone: VIEW.tower.o }),
});

// ================================================ coda =================================================================================
const codaSet = set('cd', (l) => {
  const z = V.waxAfter(run(tick(l), 1.5, 6)); const a = l < T4[2] ? null : T4[2] + 0.2;
  return [...tower('cd', z, a ? strokeAt(l, a) : 0), ...(a ? sound('cd', V.loudOf(z), growAt(l, a)) : []), say('cd', 'size goes, share stays')];
});

export const SETS = Object.freeze({ tower: towerSet, mosaic: mosaicSet, settle: settleSet, stop: stopSet, factor: factorSet, pull: pullSet, loud: loudSet, rest: restSet, fair: fairSet, choose: chooseSet, coda: codaSet });
