/** Film w03 (book gw): its scenes and its hold, drawn with ./w03-kit.js from the values of ./w03-values.js. */
import { set, lab, win, ease, clamp01, floor, txt, lerp, proof, group, bed, cracks, wind, jug, scale, places, TOP } from './w03-kit.js';
import { T4, T5, T6, CX, SLATE, VIEW, pose } from './w03-play.js';
import * as V from './w03-values.js';

export const beatOf = (l, T) => T.reduce((b, t, i) => (l >= t ? i : b), 0);
const tick = (l) => Math.floor(l * 8) / 8;
const run = (l, a, b, T) => T * clamp01((tick(l) - a) / (b - a));
const ground = (id) => floor(`${id}-floor`, { size: [13, 0.06, 7.4] });
/** Words that lean back to face the eye. */
const say = (id, text, view, at, ink = 'gold', h = 0.24) => ({ ...txt(`${id}-say`, text, at, { h, ink }), g: Math.max(90, 11 * text.length), rot: [-view.elev, 0, 0] });
const BIG = Object.freeze({ at: [CX, 0.35], bed: [[CX, -0.13], [5.0, 4.4]] }); const HIGH = [CX, TOP + 0.62, -2.5];
const SMALL = Object.freeze({ at: [CX, 0.8], k: 0.8, bed: [[CX, 0.42], [4.1, 3.5]] }); export const SCALE_AT = Object.freeze([CX, -2.1]);
const big = (id, r, o = {}) => [ground(id), ...bed(`${id}-bed`, ...BIG.bed, o.bake), ...group(`${id}-g`, { at: BIG.at, X: r.X, Y: r.Y, ...o })];
const START = V.drift(0);

const bowlsSet = set('bo', (l) => [...big('bo', START, { t: l, flow: ease(clamp01((l - 1.2) / 1.2)) }),
  // the film's title stands here during the opening caption
  ...(l < T6[1] ? [] : [say('bo', ['', 'six channels', 'a closed group', 'red, yellow, green', 'a wide and a narrow', 'the lesson'][beatOf(l, T6)], VIEW.big, HIGH)])],
(l) => [lab('brk', 'real water would need a pump to climb', [CX, TOP + 0.3, 2.04], { tone: 'note', size: 'xs', alpha: win(l, T6[1], T6[1] + 0.5, 40, 41), keep: true })]);

export const roundTime = (l) => run(l, T5[1], T5[4] + 2.2, 5);
const roundSet = set('ro', (l) => { const u = roundTime(l);
  return [...big('ro', V.drift(u), { t: l }), wind('ro', ...BIG.bed, l, 0.75 * win(l, T5[2] - 0.2, T5[2] + 0.6, 40, 41)), say('ro', ['the lesson', 'water digs', 'wind fills', 'old digging fades', 'less unlike'][beatOf(l, T5)], VIEW.big, HIGH)]; });

export const blendTime = (l) => 5 + run(l, 0.4, T5[2] - 0.2, V.LONG - 5);
const blendSet = set('bl', (l) => [...big('bl', V.drift(blendTime(l)), { t: l }), say('bl', ['on and on', 'levels meet', 'each bowl 1/3', 'each channel 1/2', 'all six alike'][beatOf(l, T5)], VIEW.big, HIGH)]);

const PAIR_X = Object.freeze([CX - 1.6, CX + 1.6]); const K2 = 0.66;
const twin = (id, i, r, o) => [...bed(`${id}-bed${i}`, [PAIR_X[i], 0], [2.95, 3.1], o.bake), ...group(`${id}-g${i}`, { at: [PAIR_X[i], 0.32], k: K2, X: r.X, Y: r.Y, ...o })];
export const nothingTime = (l) => run(l, T5[2] + 0.1, T5[3] + 0.3, V.LONG);
const nothingSet = set('no', (l) => { const u = nothingTime(l);
  return [ground('no'), ...twin('no', 0, V.drift(u), { t: l }), ...twin('no', 1, V.drift2(u), { t: l + 0.4 }), say('no', ['two lessons', 'unlike', 'let it run', 'which was which?', 'nothing to read'][beatOf(l, T5)], VIEW.two, [CX, TOP + 0.6, -1.95])]; });

/** A small group in front and the balance behind it. X: amounts of water; m: the three rates. */
function bench(id, r, m, o = {}) { return [ground(id), ...bed(`${id}-bed`, ...SMALL.bed, o.bake), ...cracks(`${id}-bed`, ...SMALL.bed, clamp01(((o.bake ?? 0) - 0.55) / 0.4)), ...group(`${id}-g`, { at: SMALL.at, k: SMALL.k, X: r.X, Y: r.Y, ...o }), ...scale(`${id}-scale`, SCALE_AT, m)]; }
const SCALE_SAY = [CX, 0.12, SCALE_AT[1]];
const sigText = (s) => `σ = ${V.num(s)}`;
const ONE = Object.freeze({ a: 0, b: 0, u: 0 });
const sigmaSet = set('si', (l) => { const b = beatOf(l, T5); const g = (i, v) => v * ease(clamp01((l - T5[i] - 0.1) / 0.7)); const m = b === 0 ? ONE : { a: g(1, V.DRIFT.a), b: g(2, V.DRIFT.b), u: g(3, V.DRIFT.u) };
  return [...bench('si', V.drift(run(l, 1, 16, V.LONG)), m, { t: l }), say('si', ['three rates', 'leak, twice', 'gain, twice', 'wind, once', sigText(V.SIG.drift)][b], VIEW.scale, SCALE_SAY)]; });

export const frozenTime = (l) => run(l, T6[1] - 0.2, T6[3], 5);
export const bakeAt = (l) => ease(clamp01((tick(l) - T6[2]) / (T6[3] + 1.2 - T6[2])));
const frozenSet = set('fr', (l) => { const b = beatOf(l, T6); const u = frozenTime(l); const r = V.freeze(u); const w = V.waterAt(V.FREEZE, u); const s = ease(clamp01((l - 0.2) / 1.2)); const m = { a: lerp(V.DRIFT.a, V.FREEZE.a, s), b: 1, u: lerp(V.DRIFT.u, V.FREEZE.u, s) };
  return [...bench('fr', { X: r.X.map((v) => v * w), Y: r.Y }, m, { t: l, flow: clamp01(w * 1.4), bake: bakeAt(l) }), say('fr', ['a strong leak', 'levelling begins', 'running dry', 'baked', sigText(V.SIG.freeze), 'frozen, not right'][b], VIEW.scale, SCALE_SAY)]; });

export const LINES = Object.freeze(['change ≤ 2 log(1 + K/|σ|)', `K = ${V.BOUND.K}, σ = ${V.num(V.SIG.freeze)}`, `bound: ${V.BOUND.most}`, `our run: ${V.BOUND.moved}`]);
const boundSet = set('bd', (l) => { const r = V.freeze(8);
  return [...big('bd', { X: [0, 0, 0], Y: r.Y }, { flow: 0, bake: 1 }), ...cracks('bd-bed', ...BIG.bed, 1), ...proof('bd-slate', [...SLATE], LINES, { h: 0.19, from: 1, froms: [1, 1, 2, 3], inks: ['chalk', 'chalk', 'gold', 'gold'], w: 3.5 }), ...(l < T4[1] ? [say('bd', 'baked, but moved?', VIEW.big, HIGH)] : [])]; });

const PZ = Object.freeze([-1.05, 1.0]); const OUT2 = Object.freeze([[-1, 0], [1, 0]]);
export const selfTime = (l) => run(l, T5[1] + 0.2, T5[2] + 0.5, V.PAIR_T);
const selfSet = set('se', (l) => { const u = selfTime(l);
  return [ground('se'), ...bed('se-bed', [CX, 0], [5.3, 3.7]), ...PZ.flatMap((z, i) => { const r = V.pairRun[i](u); return group(`se-g${i}`, { pts: [[CX - 0.95, z], [CX + 0.95, z]], k: 0.92, X: r.X, Y: r.Y, t: l, loops: true, out: OUT2 }); }),
    say('se', ['fed by itself', 'let it run', 'one mixture', `${V.PAIR_END[0]} and ${V.PAIR_END[1]}`, 'a trace survives'][beatOf(l, T5)], VIEW.self, [CX, TOP + 0.62, -2.25])]; });

// ================================================ the visitor ==========================================================================
const VK = 0.86; const OUT3 = Object.freeze([[0, -1], [-Math.sqrt(3) / 2, 0.5], [Math.sqrt(3) / 2, 0.5]]); const SIDE = Object.freeze([[1, 0.02], [-0.8, -0.6], [0.8, -0.6]]); const VAT = Object.freeze([CX, 0.45]);
export const pourTime = (l) => run(l, T5[1] + 0.2, T5[3] + 1.2, V.POUR_T);
const visitorSet = set('vi', (l) => { const u = pourTime(l); const r = V.pour(u); const tip = 0.35 + 0.65 * ease(clamp01((l - T5[1]) / 0.7)); const P = places(VAT, VK);
  return [ground('vi'), ...bed('vi-bed', [CX, 0.05], [6.0, 5.0]), ...group('vi-g', { at: VAT, k: VK, X: r.X, Y: r.Y, t: l, loops: true, out: OUT3 }), ...P.flatMap((p, i) => jug(`vi-j${i}`, p, SIDE[i], V.PICTURE[i], r.X[i], VK, tip)),
    say('vi', ['a visitor', 'much, less, little', 'the levels', 'the channels', 'any bowl knows it'][beatOf(l, T5)], VIEW.visit, [CX, TOP + 0.95, -2.75])]; });

const limitsSet = set('li', (l) => { const r = V.freeze(8);
  return [ground('li'), ...twin('li', 0, V.drift(V.LONG), { t: l }), ...twin('li', 1, { X: [0, 0, 0], Y: r.Y }, { flow: 0, bake: 1 }), ...cracks('li-bed1', [PAIR_X[1], 0], [2.95, 3.1], 1), say('li', ['three bowls only', 'no inhibition', 'no thresholds', 'equal delays', 'even: no lesson'][beatOf(l, T5)], VIEW.two, [CX, TOP + 0.6, -1.95])]; });
const codaSet = set('cd', (l) => [...big('cd', V.drift(run(l, 0.6, T4[2], V.LONG)), { t: l }), say('cd', ['they all agree', 'blend or bake', 'who comes?', 'a visitor'][beatOf(l, T4)], VIEW.big, HIGH)]);

// ================================================ choose: the hold =====================================================================
export const HOLD_START = Object.freeze({ leak: 1, gain: 1, wind: 0.5 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'leak', label: 'leak of the bowls', min: 0.25, max: 3, step: 0.25 }),
  Object.freeze({ id: 'gain', label: 'gain of the channels', min: 0.25, max: 2, step: 0.25 }),
  Object.freeze({ id: 'wind', label: 'wind that fills them', min: 0.25, max: 2, step: 0.25 })]);
/** Won just below nought: the group keeps something, and half a unit more would make it forget. */
export const EDGE = 0.5;
export function judge(st) {
  const e = V.holdEnd(st); const s = V.num(e.sigma); const y = V.num(e.Y[0][1]);
  if (e.kind === 'even') return { won: false, say: `Sigma is ${s}: every channel ends at one half. Nothing of the lesson is left. Try more leak.` };
  if (e.kind === 'edge') return { won: false, say: 'Sigma is exactly 0. The theorem is silent here; in our runs it still forgets, but slower and slower. One step more.' };
  if (e.sigma >= -EDGE - 1e-9) return { won: true, say: `Sigma is ${s}: the edge. Red still sends ${y} to yellow, not one half. Kept, but bent.` };
  return { won: false, say: `Sigma is ${s}: frozen, far beyond the edge. Come back towards nought.` };
}
export const readout = (st) => { const e = V.holdEnd(st); return `sigma ${V.num(e.sigma)}; red sends ${V.num(e.Y[0][1])} to yellow, ${V.num(e.Y[0][2])} to green`; };
/** Water at the end: none if the leak is stronger, the old amount if leak and gain are equal, brimful if the gain is stronger. */
export function holdLayout(st, time = 0) {
  const e = V.holdEnd(st); const dry = st.leak > st.gain; const full = st.gain > st.leak; const baked = e.kind === 'frozen' ? 1 : 0;
  return [...bench('ch', { X: e.X.map((v) => (dry ? 0 : full ? 1 : v)), Y: e.Y }, { a: st.leak, b: st.gain, u: st.wind }, { t: time, flow: dry ? 0 : 1, bake: baked }), say('ch', sigText(e.sigma), VIEW.scale, SCALE_SAY)];
}
const chooseSet = set('ch', (l) => holdLayout(HOLD_START, l));
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Find the edge', goal: 'Make the group stop forgetting, with sigma no lower than −0.50.',
  judge, readout, layout: (state, prev, mix, time) => holdLayout(state, time ?? 0), labels: () => [],
  camera: Object.freeze({ ...pose([CX + 1.5, VIEW.scale.oLook[1], VIEW.scale.oLook[2]], VIEW.scale.ow + 2.4, VIEW.scale.elev), phone: VIEW.scale.o }),
});

export const SETS = Object.freeze({ bowls: bowlsSet, round: roundSet, blend: blendSet, nothing: nothingSet, sigma: sigmaSet, frozen: frozenSet, bound: boundSet, self: selfSet, choose: chooseSet, visitor: visitorSet, limits: limitsSet, coda: codaSet });
