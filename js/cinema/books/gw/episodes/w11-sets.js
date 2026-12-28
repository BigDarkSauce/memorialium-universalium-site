/** Film w11 (book gw): its scenes as pure functions of time, on ./w11-kit.js. Every volume, height, place and number is read from ./w11-values.js. */
import { set, lab, win, ease, clamp01, txt, range, TOP, lerp, TINT, RIMS, LEDGE, slab, ground, bubble, shape, pipe, stand, chip, sign, board, column, line, straight } from './w11-kit.js';
import { pose, VIEW, PH, SLOW, T4, T5, T6 } from './w11-play.js';
import * as V from './w11-values.js';

const { U } = V; const n = V.num;
const ramp = (l, a, b) => clamp01((l - a) / (b - a));
const note = (text, l, pos = [0, TOP, 1.75], from = 0.5) => lab('brk', text, pos, { tone: 'note', size: 'xs', alpha: win(l, from, from + 0.5, 60, 61), keep: true, end: 'foot' });
const XS = Object.freeze([-1.25, 1.25]);

// ---- soap on the pipe --------------------------------------------------------------------------------------------------------------------
export const TAP = Object.freeze([0.9, 1.9]); export const FLOW = Object.freeze([1.7, 4.6]);
export const flowTime = (l) => V.FLOW_T * ramp(l, ...FLOW);
const push = (v) => U.capPressure(v, V.RIM) / V.PRESS[1]; // 1 is the large bubble at the start
const soap = (q, open, t, words) => { const vol = V.soapAt(t); return [...ground(q), ...pipe(q, { open }), ...vol.flatMap((v, i) => [...bubble(`${q}-b${i}`, [XS[i], RIMS, 0], v), ...chip(`${q}-c${i}`, words(v, i), [i ? 1.7 : -1.7, 1.15], { w: 1.15, h: 0.2, tint: i ? '#2f6f67' : '#7d5a1c' })])]; };
const airWords = (v) => `air ${n(v / V.AIR, 2)}`; const airFine = (v) => `air ${n(v / V.AIR, 3)}`; const pushWords = (v) => `push ${n(push(v))}`;
const pipeSet = set('pi', (l) => soap('pi', 0, 0, l < T5[3] - 0.1 ? airWords : pushWords), (l) => [note(l < T5[2] ? 'the size of a bubble is its volume' : l < T5[3] ? 'both here are more than half a ball' : 'push: the large bubble presses 1', l)]);
const openSet = set('op', (l) => soap('op', ease(ramp(l, ...TAP)), flowTime(l), l < SLOW.open[2] ? airFine : pushWords), (l) => [note(l < SLOW.open[2] ? 'all the air is kept: it is only passed on' : 'below half a ball, pressure grows with size', l)]);
export const CODA = Object.freeze([1.4, 4.0]);
const codaSet = set('co', (l) => soap('co', 1, V.FLOW_T * ramp(l, ...CODA), airFine));

// ---- two walls ---------------------------------------------------------------------------------------------------------------------------
export const PUSH_UNIT = 1.05; export const GAIN_UNIT = 3.4;
export const WALL_X = Object.freeze({ left: Object.freeze([-1.75, -0.8]), right: Object.freeze([0.8, 1.75]) });
const TWO = [TINT.one, TINT.two]; const TWO_DARK = ['#7d5a1c', '#2f6f67'];
const wallSet = set('wa', (l) => {
  const out = [...ground('wa'), ...board('wa-left', [-1.28, 2.05, 1.86]), txt('wa-left-name', 'pressure', [-1.28, TOP + 1.78, 0.02], { h: 0.22, ink: 'gold' })]; const last = l > T5[4] - 0.1;
  V.PRESS.forEach((p, i) => { const h = (p / V.PRESS[1]) * PUSH_UNIT * ease(ramp(l, 0, 0.1)); const x = WALL_X.left[i]; out.push(column(`wa-press${i}`, x, h || PUSH_UNIT, TWO[i]), txt(`wa-press${i}-n`, n(p / V.PRESS[1]), [x, LEDGE + h + 0.16, 0.05], { h: 0.21 }), ...chip(`wa-l${i}`, last ? (i ? 'gains' : 'loses') : i ? 'large' : 'small', [x, 1.05], { w: 0.78, h: 0.21, tint: TWO_DARK[i] })); });
  if (l > T5[2] - 0.1) {
    out.push(...[...board('wa-right', [1.28, 2.05, 1.86])].map((p) => ({ ...p, from: 2 })));
    V.START.forEach((s, i) => { const x = WALL_X.right[i]; out.push(...chip(`wa-r${i}`, last ? (i ? 'gains' : 'loses') : `cell ${n(s)}`, [x, 1.05], { w: 0.78, h: last ? 0.21 : 0.165, tint: TWO_DARK[i] }).map((p) => ({ ...p, from: 2 }))); });
  }
  if (l > T5[3] - 0.1) { out.push({ ...txt('wa-right-name', 'per unit', [1.28, TOP + 1.78, 0.02], { h: 0.22, ink: 'gold' }), from: 3 }); V.LEDGER.gain.forEach((g, i) => { const x = WALL_X.right[i]; const h = g * GAIN_UNIT; out.push({ ...column(`wa-gain${i}`, x, h, TWO[i]), from: 3 }, { ...txt(`wa-gain${i}-n`, n(g), [x, LEDGE + h + 0.16, 0.05], { h: 0.21 }), from: 3 }); }); }
  return out;
}, (l) => [note(l < T5[2] ? 'the large bubble at the start presses 1' : l < T5[4] ? 'per unit: signal divided by size' : 'so pressure stands for minus the signal per unit', l, [0, TOP, 1.9])]);

// ---- the ledger --------------------------------------------------------------------------------------------------------------------------
export const TRADE_UNIT = 3.6; export const TRADE_X = Object.freeze([-1.1, 1.1]);
export const UNIT = U.ballVolume(1); // the volume that stands for a size of 1
const cellBubble = (id, x, size, o = {}) => bubble(id, [x, RIMS, 0], size * UNIT, o);
const beads = (id, path, l, tint, m = 5) => ({ id, kind: 'spheres', material: 'gold', channel: 3, tint, radius: 0.045, g: 30, float: 'a signal on its way', points: range(m).map((i) => path(((l * 0.35 + i / m) % 1 + 1) % 1)) });
const tradeSet = set('tr', (l) => {
  const out = [...ground('tr')];
  if (l < T6[2] + 1) {
    const tops = V.START.map((s) => RIMS + shape(s * UNIT).h); const early = [];
    V.START.forEach((s, i) => early.push(...stand(`tr-s${i}`, XS[i]), ...cellBubble(`tr-b${i}`, XS[i], s), ...chip(`tr-c${i}`, `size ${n(s)}`, [XS[i], 1.05], { w: 1.15, h: 0.21, tint: TWO_DARK[i] })));
    if (l < T6[1]) V.START.forEach((s, i) => { const r = 0.15 + 0.08 * i; early.push(beads(`tr-own${i}`, (u) => [XS[i] + r * Math.sin(2 * Math.PI * u), tops[i] + 0.08 + r - r * Math.cos(2 * Math.PI * u), 0], l, TWO[i])); });
    else V.START.forEach((s, i) => { const j = 1 - i; early.push({ ...beads(`tr-drain${i}`, (u) => [lerp(XS[i], XS[j], u), lerp(tops[i], tops[j], u) + 0.1 + 4 * (0.25 + 0.28 * i) * u * (1 - u), 0], l, TWO[i], 7), from: 1 }); });
    out.push(...early.map((p) => ({ ...p, to: 2 })));
  }
  if (l > T6[2] - 0.1) {
    const y = LEDGE + V.LEDGER.loss * TRADE_UNIT; const late = [...board('tr-wall', [0, 4.5, 1.98])];
    late.push({ id: 'tr-loss-rod', kind: 'bar', material: 'brass', channel: 3, a: [-2.05, y, 0.05], b: [2.05, y, 0.05], thick: 0.032, g: 60, float: 'a rod held by the slate' }, txt('tr-loss-n', `lost ${n(V.LEDGER.loss)}`, [0, y + 0.2, 0.02], { h: 0.21, ink: 'gold' }));
    out.push(...late.map((p) => ({ ...p, from: 2 })));
    if (l > T6[3] - 0.1) V.LEDGER.gain.forEach((g, i) => { const h = g * TRADE_UNIT; const x = TRADE_X[i]; out.push({ ...column(`tr-gain${i}`, x, h, ['#9a6a17', '#24786b'][i], { w: 0.6 }), from: 3 }, { ...txt(`tr-gain${i}-n`, n(g), [x, LEDGE + h / 2, 0.29], { h: 0.24 }), from: 3 }); if (l > T6[4] - 0.1) out.push({ ...txt(`tr-short${i}`, `short ${n(V.LEDGER.loss - g)}`, i ? [x - 0.95, LEDGE + h - 0.16, 0.02] : [x, LEDGE + h + 0.24, 0.02], { h: 0.18 }), from: 4 }); });
  }
  return out;
}, (l) => [note(l < T6[2] ? 'gold and green beads: signals' : l < T6[3] ? `leak ${n(V.A, 1)} and both signals, its own too: it takes up room` : l < T6[5] ? 'the rod moves as the sizes change; this is the start' : 'average: each cell counted by its size', l, [0, TOP + 0.1, 1.55])]);

// ---- three skins -------------------------------------------------------------------------------------------------------------------------
export const THREE = Object.freeze({ at: Object.freeze([-3.1, 0, 3.1]), half: 0.62, rim: 0.16, unit: U.ballVolume(0.68) });
const RUN_FOR = 2.2; const AHEAD = 0.6;
export const skinTime = (i, l) => V.LONG * ramp(l, SLOW.skins[i + 1] - AHEAD, SLOW.skins[i + 1] - AHEAD + RUN_FOR);
const WORDS = Object.freeze({ rising: 'rises', level: 'level', falling: 'falls' });
const skinsSet = set('sk', (l) => [...ground('sk', 4.4), ...V.SKINS.flatMap((k, i) => {
  const cx = THREE.at[i]; const xs = [cx - THREE.half, cx + THREE.half]; const x = V.RUNS[k].at(skinTime(i, l));
  return [...pipe(`sk-${k}`, { xs, a: THREE.rim, tap: false }), ...x.flatMap((v, j) => [...bubble(`sk-${k}-b${j}`, [xs[j], RIMS, 0], v * THREE.unit, { a: THREE.rim, skin: k }), ...chip(`sk-${k}-c${j}`, n(v), [xs[j], 0.85], { w: 0.72, h: 0.27, tint: TWO_DARK[j] })]), ...sign(`sk-${k}-w`, WORDS[k], [cx, 0.52, -0.6])];
})], (l) => [note(l < SLOW.skins[2] ? 'the signs: signal per unit, as a cell grows' : l < SLOW.skins[3] ? 'the violet skin is made up: it presses alike at every size' : 'red: rubber, on its first stretch only', l, [0, TOP, 2.0])]);

// ---- a cell alone ------------------------------------------------------------------------------------------------------------------------
export const HILL = Object.freeze({ x: -2.0, w: 4.0, y: TOP + 0.46, k: 5.8 });
export const hillX = (x) => HILL.x + HILL.w * x; export const hillY = (v) => HILL.y + HILL.k * v;
export const ballSize = (l) => (l < T6[5] - 0.6 ? V.ONTO[0].at(60 * ramp(l, T6[4] - 0.3, T6[4] + 1.2))[0] : V.ONTO[1].at(60 * ramp(l, T6[5], T6[5] + 1.1))[0]);
const wholeSet = set('wh', (l) => {
  const out = [...ground('wh'), ...board('wh-wall', [0, 4.7, 2.2]), straight('wh-axis', [hillX(0), hillY(0), -0.02], [hillX(1), hillY(0), -0.02], '#cfd3d6'), txt('wh-zero', '0', [hillX(0), HILL.y - 0.17, 0.02], { h: 0.18 }), txt('wh-one', 'size 1', [hillX(1) - 0.12, HILL.y - 0.17, 0.02], { h: 0.18 })];
  if (l > T6[1] - 0.1) { const m = Math.max(2, Math.round(48 * ease(ramp(l, T6[1], T6[1] + 1.3)))); out.push({ ...line('wh-hill', [range(m + 1).map((i) => [hillX(i / 48), hillY(V.hill(i / 48)), -0.01])], TINT.two), from: 1 }, { ...txt('wh-gain', 'gain', [hillX(0.5), hillY(0.25) + 0.15, 0.02], { h: 0.2 }), from: 1 }); }
  if (l > T6[2] - 0.1) out.push({ id: 'wh-loss-rod', kind: 'bar', material: 'brass', channel: 3, a: [hillX(0), hillY(V.A), 0.02], b: [hillX(1), hillY(V.A), 0.02], thick: 0.026, g: 60, float: 'a rod held by the slate', from: 2 }, { ...txt('wh-loss', `loss ${n(V.A, 1)}`, [hillX(0.93), hillY(V.A) + 0.17, 0.02], { h: 0.19, ink: 'gold' }), from: 2 });
  if (l > T6[3] - 0.1) [V.LOW, V.HIGH].forEach((r, i) => out.push({ ...straight(`wh-drop${i}`, [hillX(r), hillY(V.A), 0], [hillX(r), hillY(0), 0], '#f3e2b4'), from: 3 }, { ...txt(`wh-rest${i}`, n(r, 4), [hillX(r), HILL.y - 0.17, 0.02], { h: 0.2, ink: 'gold' }), from: 3 }));
  if (l > T6[4] - 0.5) { const s = ballSize(l); out.push({ id: 'wh-cell-ball', kind: 'spheres', material: 'stone', channel: 3, tint: '#e8602c', radius: 0.1, g: 40, points: [[hillX(s), hillY(V.hill(s)), 0.12]], float: 'pinned on the slate', from: 4 }); }
  return out;
}, (l) => [note(l < T6[1] ? 'here the total has no keeper' : l < T6[3] ? 'gain: size times room left, with its own filling up' : 'where the ball lies is the size of the cell', l, [0, TOP + 0.1, 1.3])]);

// ---- threshold ---------------------------------------------------------------------------------------------------------------------------
export const SEED_RUN = Object.freeze([Object.freeze([3.4, 6.0]), Object.freeze([8.0, 10.6])]);
export const seedTime = (i, l) => 80 * ramp(l, ...SEED_RUN[i]);
const cells = (q, x, l) => x.flatMap((v, i) => [...cellBubble(`${q}-b${i}`, XS[i], v), ...chip(`${q}-c${i}`, `size ${n(v)}`, [i ? 1.7 : -1.7, 1.15], { w: 1.15, h: 0.21, tint: TWO_DARK[i] })]);
const seedSet = set('se', (l) => [...ground('se'), ...XS.flatMap((x, i) => stand(`se-s${i}`, x)), ...cells('se', V.ALONE.map((r, i) => r.at(seedTime(i, l))[0]), l), ...chip('se-mark', n(V.LOW, 4), [0, 1.15], { w: 0.95, h: 0.23, ink: 'gold' })],
  (l) => [note('two fields, not one: no pipe between them', l)]);
export const CROWD_RUN = Object.freeze([3.6, 6.2]);
const crowdSet = set('cr', (l) => { const x = V.CROWD.at(60 * ramp(l, ...CROWD_RUN)); const S = SLOW.crowd;
  return [...ground('cr'), ...pipe('cr-p', { tap: false }), ...cells('cr', x, l), ...(l > S[2] - 0.1 ? chip('cr-gain', `gain ${n(V.CROWD_LEDGER.gain[0])}`, [-0.54, 1.15], { w: 0.92, h: 0.165, tint: '#2f6f67' }).map((p) => ({ ...p, from: 2 })) : []), ...(l > S[3] - 0.1 ? chip('cr-loss', `loss ${n(V.CROWD_LEDGER.loss, 3)}`, [0.54, 1.15], { w: 0.92, h: 0.165, tint: '#7a2f24' }).map((p) => ({ ...p, from: 3 })) : [])]; },
(l) => [note(l < SLOW.crowd[3] ? 'the threshold .2764 is for a cell alone' : 'loss: leak .2, and .0225 for each signal', l, [0, TOP, 1.75])]);

// ---- rubber ------------------------------------------------------------------------------------------------------------------------------
export const CURVE = Object.freeze({ x: -2.42, k: 0.93, from: 0.9, y: TOP + 0.44, up: 2.1, to: 4.4 });
export const curveX = (x) => CURVE.x + (x - CURVE.from) * CURVE.k; export const curveY = (p) => CURVE.y + CURVE.up * p;
export const stretchAt = (l) => { const { peak, trough } = V.TURNS; const S = SLOW.rubber; if (l < S[2] - 0.8) return lerp(1.02, peak, ease(ramp(l, S[1] - 0.6, S[1] + 1.6))); if (l < S[3] - 0.8) return lerp(peak, trough, ease(ramp(l, S[2] - 0.6, S[2] + 1.6))); return lerp(trough, 4.25, ease(ramp(l, S[3] - 0.6, S[3] + 1.6))); };
export const SLACK = 0.17;
const SPAN = range(70).map((i) => lerp(1, CURVE.to, (i / 69) ** 1.6));
const rubberSet = set('ru', (l) => {
  const x = stretchAt(l); const { peak, trough } = V.TURNS; const base = -1.32; const out = [...ground('ru'), ...board('ru-wall', [-0.76, 3.7, 2.12]), straight('ru-axis', [curveX(0.95), curveY(0), -0.02], [curveX(4.45), curveY(0), -0.02], '#cfd3d6'), line('ru-curve', [SPAN.map((s) => [curveX(s), curveY(U.balloon(s)), -0.01])], '#e9867e'), txt('ru-name', 'pressure', [curveX(2.3), curveY(0.42), 0.02], { h: 0.2 }), txt('ru-one', '1', [curveX(1), CURVE.y - 0.17, 0.02], { h: 0.19 })];
  [[peak, 1], [trough, 2]].forEach(([s, k]) => { if (l > SLOW.rubber[k] - 0.1) out.push({ ...straight(`ru-turn${k}`, [curveX(s), curveY(0), 0], [curveX(s), curveY(U.balloon(s)), 0], '#f3e2b4'), from: k }, { ...txt(`ru-turn${k}-n`, n(s), [curveX(s), CURVE.y - 0.17, 0.02], { h: 0.2, ink: 'gold' }), from: k }); });
  out.push({ id: 'ru-now-ball', kind: 'spheres', material: 'stone', channel: 3, tint: '#ffd36b', radius: 0.085, g: 30, points: [[curveX(x), curveY(U.balloon(x)), 0.1]], float: 'pinned on the slate' }, ...stand('ru-st', 1.95, { y: base, a: 0.09 }), ...bubble('ru-balloon', [1.95, base, 0], U.ballVolume(SLACK * x), { a: 0.09, skin: 'falling' }));
  return out;
}, (l) => [note(l < SLOW.rubber[2] ? 'below: width over slack width' : l < SLOW.rubber[4] ? 'a formula for rubber, not our measurement' : 'real rubber remembers how it was stretched', l, [0, TOP + 0.1, 1.3])]);

// ---- the hold ----------------------------------------------------------------------------------------------------------------------------
export const HOLD_START = Object.freeze({ skin: 2, left: 0.2, right: 0.4, guess: 3, tap: 0 });
export const DIALS = Object.freeze([
  { id: 'skin', label: 'Signal per unit (0 falls, 1 level, 2 rises)', min: 0, max: 2, step: 1 }, { id: 'left', label: 'Left cell', min: 0.1, max: 0.5, step: 0.1 }, { id: 'right', label: 'Right cell', min: 0.1, max: 0.5, step: 0.1 },
  { id: 'guess', label: 'Guess: 0 none, 1 one, 2 unequal, 3 equal', min: 0, max: 3, step: 1 }, { id: 'tap', label: 'Tap (0 shut, 1 open)', min: 0, max: 1, step: 1 }].map(Object.freeze));
const GUESS = Object.freeze(['none', 'one', 'two unequal', 'two equal']);
const tidy = (st) => ({ skin: Math.round(st.skin), left: Math.round(st.left * 10) / 10, right: Math.round(st.right * 10) / 10, guess: Math.round(st.guess), tap: Math.round(st.tap) });
export const right = (st) => V.endOf(V.holdRun(tidy(st)).end) === tidy(st).guess;
export const readout = (st) => { const s = tidy(st); return `signal per unit ${['falls', 'is level', 'rises'][s.skin]} · your guess: ${GUESS[s.guess]}`; };
export function judge(st) {
  const s = tidy(st); if (!s.tap) return { won: false, say: 'The tap is shut. Make your guess, then open it.' };
  if (!right(s)) return { won: false, say: `You say ${GUESS[s.guess]}. Not so. Shut the tap. Whose signal per unit is larger, and does either earn its keep?` };
  const say = s.guess === 0 ? 'Right: neither earned enough per unit, and both faded.' : s.guess === 1 ? 'Right: the larger earned more per unit, and it alone is left.' : s.guess === 2 ? 'Right: both earn alike per unit, so their shares stay as they were.' : s.left === s.right ? 'Right: equal cells earn alike, and they stay equal.' : 'Right: the smaller earned more per unit, until both were equal.';
  return { won: true, say };
}
/** The moment of the run that is drawn: nothing moves while the tap is shut; a wrong guess sees only the first moments; a right one the whole run. */
export function holdTime(st, time) { const s = tidy(st); if (!s.tap) return 0; if (!right(s)) return 1.5; if (time === undefined) return V.HOLD_T; const u = clamp01(((time % 10) - 0.6) / 5); return V.HOLD_T * u ** 3; }
export function holdLayout(st, time, q = 'ch') {
  const s = tidy(st); const x = V.holdRun(s).at(holdTime(s, time)); const skin = V.HOLD_SKINS[s.skin];
  return [...ground(q), ...pipe(q, { open: s.tap }), ...x.flatMap((v, i) => [...cellBubble(`${q}-b${i}`, XS[i], v, { skin }), ...chip(`${q}-c${i}`, `size ${n(v)}`, [i ? 1.55 : -1.55, 1.0], { w: 1.1, h: 0.21, tint: TWO_DARK[i] })]), ...chip(`${q}-ask`, GUESS[s.guess], [0, 1.0], { w: 1.5, h: 0.2, ink: 'gold' })];
}
const DEMO = Object.freeze({ skin: 0, left: 0.1, right: 0.5, guess: 3, tap: 1 });
const chooseSet = set('ch', (l) => (l < T4[3] - 0.3 ? holdLayout(HOLD_START) : holdLayout(DEMO, 0.6 + 5 * ramp(l, T4[3], T4[3] + 1.6))), (l) => [note('the skins are a picture; the sizes are the law\'s', l, [0, TOP + 0.05, 1.6])]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'What will be left?', goal: 'Choose the signal and two sizes. Make your guess. Then open the tap.',
  judge, readout, layout: (state, prev, mixed, time) => holdLayout(state, time), labels: () => [],
  camera: { ...pose(VIEW.choose), phone: { look: PH.choose.look, span: PH.choose.span } },
});

// ---- what each word rests on ---------------------------------------------------------------------------------------------------------------
export const LINES = Object.freeze([['proved', 'one, kept, equal: the 3 ends', 'one: a single largest, field alive'], ['run', 'the way there, in time', `with leak ${n(V.A, 1)}, room 1: ours`], ['picture', 'pressure = - per unit', 'air is kept; a field\'s total is not']]);
const testedSet = set('te', (l) => {
  const out = [...ground('te'), ...board('te-wall', [0, 4.8, 2.25])];
  LINES.forEach(([k, a, b], i) => { if (l < T4[i + 1] - 0.1) return; const y = TOP + 1.95 - i * 0.68; out.push(...[slab(`te-${k}-tag`, [-1.68, y, 0.02], [1.1, 0.3, 0.1], { tint: ['#8a6a2c', '#4c7f86', '#7a4a3a'][i], channel: 2, g: 90 }), txt(`te-${k}-t`, k, [-1.68, y, 0.18], { h: 0.21 }), txt(`te-${k}-a`, a, [-1.0, y + 0.1, 0.02], { h: 0.185, align: 'left', ink: 'gold' }), txt(`te-${k}-b`, b, [-1.0, y - 0.17, 0.02], { h: 0.15, align: 'left' })].map((p) => ({ ...p, from: i + 1 }))); });
  return out;
}, (l) => [note(l < T4[3] ? 'exactly equal cells stay equal, whatever the signal' : 'and it holds for bubbles above half a ball', l, [0, TOP + 0.1, 1.3])]);

export const SETS = Object.freeze({ pipe: pipeSet, open: openSet, wall: wallSet, trade: tradeSet, skins: skinsSet, whole: wholeSet, seed: seedSet, crowd: crowdSet, rubber: rubberSet, choose: chooseSet, tested: testedSet, coda: codaSet });
