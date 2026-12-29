/** Film w18 (book gw): its scenes as pure functions of time, on ./w18-kit.js. Every wick, cup, flame, peg and curve is read from a run of the law. */
import { set, lab, win, ease, clamp01, txt, range, TOP, lerp, hash, TINT, lamp, small, cone, slate, board, ground, curve } from './w18-kit.js';
import { pose, VIEW, PH, T4, T5, T6 } from './w18-play.js';
import * as V from './w18-values.js';

const { L } = V; const n = V.num;
/** A slab is drawn EDGE larger on every side than its size says. */
export const EDGE = 0.05;
const slab = (id, pos, size, { material = 'stone', channel = 2, ...o } = {}) => ({ id, kind: 'slab', material, channel, pos, size, g: 40, ...o });
const ramp = (l, a, b) => clamp01((l - a) / (b - a));
const note = (text, l, pos = [0, TOP + 0.1, 0], from = 0.5) => lab('brk', text, pos, { tone: 'note', size: 'xs', alpha: win(l, from, from + 0.5, 40, 41), keep: true, end: 'foot' });
/** The clockwork's own turning: one turn of the crank in 2.5 seconds, `extra` turns more. */
const turning = (l, extra = 0) => 0.4 * l + extra;

// ---- the plain lamp ------------------------------------------------------------------------------------------------------------------------------------
/** A wick of S is drawn S / 2.4 of its way out; a flame of T is .5 T high. */
export const PLAIN = Object.freeze({ wick: 2.4, flame: 0.5 });
const plain = (q, l, S, z, o = {}) => lamp(q, { S: S / PLAIN.wick, oil: z, f: PLAIN.flame * S * z, turn: turning(l), seed: 0.13 * Math.floor(l * 7), ...o });
/** Where a note stands beside a lamp that fills the middle. */
const BESIDE = [1.75, TOP + 0.1, 0]; const SIDE = 0.74; const sideText = (q, id, text, y, o = {}) => txt(`${q}-${id}`, text, [SIDE, y, 0.1], { h: 0.2, align: 'left', ...o });
const readings = (q, S, z) => [sideText(q, 'wick', `wick ${n(S, 1)}`, 0.72), sideText(q, 'oil', `oil ${n(z)}`, TOP + 1.72, { ink: 'gold' }), sideText(q, 'flame', `flame ${n(S * z)}`, 1.08)];
const lampSet = set('la', (l) => { const [S] = V.WICKS; const { y } = V.RESTS[0]; return [ground('la'), ...plain('la', l, S, y), ...(l > T5[3] ? readings('la', S, y) : [])]; },
  (l) => [note(l < T5[2] ? 'the real lamp was of tinplate; here glass shows the oil' : 'really the excess ran over the wick', l, BESIDE)]);
export const SETTLE = Object.freeze({ from: T4[1] + 0.5, slow: 0.8 });
/** Seconds of the law since the wick was turned up. The first moment is held, so that the full cup under the high wick can be seen. */
export const settleTime = (l) => Math.max(0, (l - SETTLE.from) * SETTLE.slow);
const settleSet = set('se', (l) => { const S = lerp(V.WICKS[0], V.WICKS[1], ramp(l, 1.6, 2.1)); const z = V.oilAfter(settleTime(l)); return [ground('se'), ...plain('se', l, S, z), ...readings('se', S, z)]; },
  (l) => [note(l < T4[2] ? 'the wick is turned up at once; the law runs slowed' : 'comes in: .5 x (1 - .20) = .40 · burnt: 2 x .20 = .40', l, BESIDE)]);
const codaSet = set('co', (l) => { const S = V.WICKS[1]; const z = V.RESTS[1].y; return [ground('co'), ...plain('co', l, S, z, { rod: 1, lift: 0.5 + 0.5 * Math.sin(l * 1.2) })]; });

// ---- a scale of time on a slate ----------------------------------------------------------------------------------------------------------------------------
export const CLOCK = Object.freeze({ y0: TOP + 1.62, y100: TOP + 2.72, lo: 40 });
export const heightOf = (ms) => lerp(CLOCK.y0, CLOCK.y100, (ms - CLOCK.lo) / 60);
const scale = (q, x0, x1) => [{ id: `${q}-scale`, kind: 'tubes', straight: true, material: 'chalk', channel: 1, tint: '#6d747b', paths: [40, 60, 80, 100].map((m) => [[x0, heightOf(m), -0.02], [x1, heightOf(m), -0.02]]), thick: 0.006, g: 60, float: 'lines on the slate' }, ...[40, 60, 80, 100].map((m) => txt(`${q}-ms${m}`, String(m), [x0 - 0.06, heightOf(m), 0.02], { h: 0.17, align: 'right', ink: 'chalk' })), txt(`${q}-ms`, 'ms', [x0 - 0.06, heightOf(115), 0.02], { h: 0.17, align: 'right' })];
const pegs = (id, pts, tint, o = {}) => (pts.length ? [{ id, kind: 'spheres', material: 'gold', channel: 3, tint, points: pts, radius: 0.062, g: 60, float: 'pegs in the slate', ...o }] : []);
const thread = (id, pts, tint) => (pts.length > 1 ? [{ id, kind: 'tubes', straight: true, material: 'thread', channel: 2, tint, paths: [pts.map(([x, y]) => [x, y, 0.0])], thick: 0.012, g: 60, float: 'a thread from peg to peg' }] : []);

// ---- the turtle's cone -----------------------------------------------------------------------------------------------------------------------------------------
const turtleSet = set('tu', (l) => {
  const x = [0.35, 1.18, 2.12]; const shown = [T5[2] + 0.5, T5[2] + 1.5, T5[3] + 0.4]; const flash = l > T5[1] ? Math.max(0, 1 - (((l - T5[1]) % 2.6) / 0.5)) : 0; const pts = V.TURTLE.map(([, ms], i) => [x[i], heightOf(ms), 0.06]);
  const out = [ground('tu'), ...cone('tu', -1.75, 0.1, 1.05), ...board('tu', 3.15, 3.5, 1.05), ...scale('tu', 0.0, 2.55),
    { id: 'tu-light', kind: 'cloud', material: 'light', body: false, k: 0.8 + 1.4 * flash, g: 420, points: (j) => { const u = hash(j, 3); const v = hash(j, 5); return [-1.75 + (0.1 + 0.55 * u) * (2 * v - 1), TOP + 1.95 + 1.35 * u, 0.1 + 0.25 * (hash(j, 7) - 0.5)]; } },
    ...pegs('tu-pegs', pts.filter((_, i) => l > shown[i]), TINT.gold), ...(l > shown[2] + 0.4 ? thread('tu-thread', pts, TINT.gold) : [])];
  V.TURTLE.forEach(([, ms], i) => { if (l > shown[i]) out.push(txt(`tu-say${i}`, String(ms), [x[i], heightOf(ms) + 0.2, 0.06], { h: 0.23, ink: 'gold' }), txt(`tu-room${i}`, ['dim', 'bright', 'strongest'][i], [x[i], TOP + 1.3, 0.02], { h: 0.18 })); });
  if (l > T5[1]) out.push(txt('tu-ask', 'time to the top', [1.3, TOP + 0.8, 0.02], { h: 0.2 })); return out;
}, (l) => [note(l < T5[2] ? 'a glass electrode reads the voltage inside the cell' : 'read by eye from the paper\'s drawing of their data', l)]);

// ---- one strong flash ------------------------------------------------------------------------------------------------------------------------------------------------
export const BOX = Object.freeze({ x0: -0.5, x1: 2.6, y0: TOP + 0.8, y1: TOP + 2.6, ms: 200 });
export const boxAt = (ms, u) => [lerp(BOX.x0, BOX.x1, ms / BOX.ms), lerp(BOX.y0, BOX.y1, u), 0.02];
const secs = (ms) => (ms + L.HALF_FLASH) / 1000;
/** The moment of the flash (ms from its middle) shown at l: slow to the flame's top, a stop there, then on. */
export const flashMs = (l) => { const a = V.FLAMETOP; const w = V.WICKTOP; if (l < T6[1]) return 0; if (l < T6[2]) return lerp(0, 40, ramp(l, T6[1], T6[2])); if (l < T6[4]) return lerp(40, a, ease(ramp(l, T6[2], T6[3] + 0.4))); if (l < T6[5]) return lerp(a, w, ease(ramp(l, T6[4], T6[5] - 0.9))); return lerp(w, 200, ramp(l, T6[5], T6[5] + 2)); };
const axes = (q, extra = []) => [{ id: `${q}-axes`, kind: 'tubes', straight: true, material: 'chalk', channel: 1, tint: '#8a9198', paths: [[boxAt(0, 1.04), boxAt(0, 0), boxAt(200, 0)]], thick: 0.01, g: 50, float: 'axes on the slate' }, ...[0, 50, 100, 150, 200].map((m) => txt(`${q}-t${m}`, m === 200 ? 'ms' : String(m), [boxAt(m, 0)[0], BOX.y0 - 0.15, 0.02], { h: 0.17 })), ...extra];
const strongTop = V.STRONG.top.x;
export const strongAt = (key, ms) => { const v = L.at(V.STRONG, key, secs(ms)); return key === 'S' ? v / 30 : key === 'T' ? v / strongTop : v; };
const flashSet = set('fl', (l) => {
  const ms = flashMs(l); const S = strongAt('S', ms); const z = strongAt('z', ms); const T = strongAt('T', ms); const to = (m, u) => boxAt(m, u); const run = l > T6[1]; const all = l > T6[2] - 0.1;
  const out = [ground('fl'), ...lamp('fl', { x: -1.95, S, oil: z, f: 0.6 * T, turn: turning(l), seed: 0.13 * Math.floor(l * 7) }), ...board('fl', 2.98, 3.75, 1.02), ...axes('fl')];
  if (run && ms > 4) { out.push(curve('fl-curveS', (m) => strongAt('S', m), 0, ms, to, TINT.wick, 0.018)); if (all) out.push(curve('fl-curvez', (m) => strongAt('z', m), 0, ms, to, TINT.oil, 0.018), curve('fl-curveT', (m) => strongAt('T', m), 0, ms, to, '#ff6a35', 0.03)); }
  if (run) out.push({ id: 'fl-now', kind: 'bar', material: 'brass', channel: 2, a: boxAt(ms, 0).map((v, i) => (i === 2 ? 0.05 : v)), b: boxAt(ms, 1.03).map((v, i) => (i === 2 ? 0.05 : v)), thick: 0.01, g: 20, float: 'the hand of the clock on the slate' });
  if (l > T6[2] + 0.4) out.push(txt('fl-sz', 'oil', [boxAt(17, 0)[0], boxAt(0, 0.86)[1], 0.02], { h: 0.2, ink: 'gold' }));
  if (l > T6[3]) out.push(...pegs('fl-top', [[...boxAt(V.FLAMETOP, 1).slice(0, 2), 0.07]], '#ff6a35'), txt('fl-toptext', `flame ${V.whole(V.FLAMETOP)}`, [boxAt(V.FLAMETOP, 0)[0] - 0.12, boxAt(0, 1.13)[1], 0.02], { h: 0.2, ink: 'gold' }));
  if (l > T6[5] - 1) out.push(...pegs('fl-topS', [[...boxAt(V.WICKTOP, 1).slice(0, 2), 0.07]], TINT.wick), txt('fl-topStext', `wick ${V.whole(V.WICKTOP)}`, [boxAt(V.WICKTOP, 0)[0] + 0.42, boxAt(0, 1.13)[1], 0.02], { h: 0.2 }));
  return out;
}, (l) => [note(l < T6[3] ? 'wick, flame: each to its own top; slowed' : 'the even pump is too slow to matter here', l)]);

// ---- six rooms -----------------------------------------------------------------------------------------------------------------------------------------------------------
export const ROW = Object.freeze({ x0: -1.72, gap: 0.8, z: 0.42, k: 0.82 }); export const roomX = (i) => ROW.x0 + ROW.gap * i;
/** ms shown at l when a run starts at `from`. */
export const sweep = (l, from) => lerp(0, 112, ramp(l, from, from + 3));
const NAMES = [['dim', 0], ['very bright', 5]];
/** Six lamps before the scale of time. pump: which run; from: when the flash comes; ghost: another run's pegs in grey. */
function rooms(q, l, { pump, from, rod = false, ghost = null, listed = from + 3.2 }) {
  const ms = sweep(l, from); const on = l > from; const runs = V.RUNS[pump]; const peaks = V.PEAKS[pump]; const pt = (list) => list.map((m, i) => [roomX(i), heightOf(m), 0.06]);
  const out = [ground(q, 3.2), ...board(q, 3.2, 5.35, 0, -0.1), ...scale(q, -2.0, 2.58)];
  runs.forEach((r, i) => { const t = secs(ms); const up = on ? Math.max(0, (L.at(r, 'T', t) - r.T0) / r.top.x) : 0; const f = on ? L.shape(t, V.P.g) : 0; const lift = rod ? 0.2 * i / 5 + (pump === 'flash' ? 0.8 * f : 0) : 0;
    out.push(...small(`${q}-r${i}`, { x: roomX(i), z: ROW.z, k: ROW.k, S: 0.1 + 0.14 * i + 0.2 * f, oil: on ? L.at(r, 'z', t) : r.z0, f: 0.08 + 0.42 * up, rod, lift, seed: 0.17 * i + 0.13 * Math.floor(l * 7) })); });
  NAMES.forEach(([t, i]) => out.push(txt(`${q}-name${i}`, t, [i ? roomX(i) - 0.28 : roomX(i), TOP + 3.06, 0.02], { h: 0.18 })));
  if (ghost) out.push(...pegs(`${q}-ghost`, pt(V.PEAKS[ghost]).map(([x, y]) => [x + 0.02, y, 0.0]), TINT.even, { channel: 2, radius: 0.045 }), ...thread(`${q}-ghostline`, pt(V.PEAKS[ghost]), '#5f717d'));
  if (on && ms >= CLOCK.lo && l < listed) out.push({ id: `${q}-now`, kind: 'bar', material: 'brass', channel: 3, a: [-2.0, heightOf(Math.min(100, ms)), 0.03], b: [2.58, heightOf(Math.min(100, ms)), 0.03], thick: 0.014, g: 30, float: 'the hand of the clock on the slate' });
  const set1 = pt(peaks).filter((_, i) => on && ms >= peaks[i]); out.push(...pegs(`${q}-pegs`, set1, TINT.gold));
  peaks.forEach((m, i) => { if (on && ms >= m) out.push(txt(`${q}-say${i}`, V.whole(m), [roomX(i), heightOf(m) + 0.17, 0.08], { h: 0.2, ink: 'gold' })); });
  if (l >= listed) out.push(...thread(`${q}-line`, pt(peaks), TINT.gold)); return out;
}
export const STARTS = Object.freeze({ rooms: T5[2] + 0.3, again: T5[1] + 0.3, held: T4[1] + 0.3 });
const rowNote = 'flames: what the flash adds, to its own top';
const roomsSet = set('ro', (l) => rooms('ro', l, { pump: 'even', from: STARTS.rooms }), (l) => [note(l < T5[2] ? 'oil: to scale; wicks: equal steps of light' : rowNote, l)]);
const againSet = set('ag', (l) => rooms('ag', l, { pump: 'flash', from: STARTS.again, rod: true, ghost: 'even' }), (l) => [note(l < T5[3] ? rowNote : 'as printed it turns as well: 57 after 56', l)]);
const heldSet = set('he', (l) => rooms('he', l, { pump: 'room', from: STARTS.held, rod: true, ghost: 'flash' }), (l) => [note(l < T4[2] ? 'grey pegs: the pumps that followed the flash' : 'the rods are locked while the flash lasts', l)]);

// ---- the rod -------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Light and pump in the brightest room, each from rest (0) to its own top (1). */
const paceTop = (() => { const r = V.BRIGHT; const t = L.topBy((u) => L.at(r, 'A', u)); return { t, x: L.at(r, 'A', t) - r.A0 }; })();
export const PACETOP = L.shown(paceTop.t); export const paceAt = (ms) => (L.at(V.BRIGHT, 'A', secs(ms)) - V.BRIGHT.A0) / paceTop.x;
export const fitMs = (l) => (l < T5[2] ? 0 : l > T5[4] - 0.3 ? 200 : lerp(0, 200, ramp((l - T5[2]) % 3.4, 0.5, 3.1)));
const fitSet = set('fi', (l) => {
  const ms = fitMs(l); const f = L.shape(secs(ms), V.P.g); const p = paceAt(ms); const extra = 0.5 * (ramp(l, T5[2] + 0.5, T5[2] + 3.4) + ramp(l, T5[3] + 0.5, T5[3] + 3.4)); const rod = ramp(l, T5[1] + 0.2, T5[1] + 1.8);
  const out = [ground('fi'), ...lamp('fi', { x: -1.95, S: 0.45 + 0.5 * f, oil: 0.05, f: 0.3 + 0.15 * f, turn: turning(l, extra), rod, lift: rod === 1 ? f : 0, seed: 0.13 * Math.floor(l * 7) }), ...board('fi', 2.98, 3.75, 1.02), ...axes('fi')];
  if (l > T5[2] && ms > 4) out.push(curve('fi-curveS', (m) => L.shape(secs(m), V.P.g), 0, ms, boxAt, TINT.wick, 0.018)); if (l > T5[3] - 0.1 && ms > 4) out.push(curve('fi-curveA', paceAt, 0, ms, boxAt, TINT.rod, 0.03));
  if (l > T5[3] - 0.1) out.push(txt('fi-key1', 'wick', [BOX.x1 - 0.35, boxAt(0, 1.1)[1], 0.02], { h: 0.2 })); if (l > T5[3]) out.push(txt('fi-key2', 'pump', [BOX.x1 - 1.1, boxAt(0, 1.1)[1], 0.02], { h: 0.2, ink: 'gold' })); return out;
}, (l) => [note(l < T5[2] ? 'red: our rod, its pad on the last wheel' : 'brightest room; each curve to its own top', l)].map((q) => (l > T5[2] && l < T5[3] + 1.2 ? { ...q, phone: false } : q)));

// ---- the brightest flame, taken apart ----------------------------------------------------------------------------------------------------------------------------------------
export const partAt = (key, ms) => L.parts(V.BRIGHT, secs(ms))[key] / V.BRIGHT.top.x;
const whyMs = (l) => (l < T6[1] ? lerp(0, 200, ramp(l, 0.8, 3.2)) : l < T6[3] ? lerp(0, V.TOPS.give, ease(ramp(l, T6[1], T6[1] + 1.2))) : l < T6[4] ? lerp(V.TOPS.give, V.TOPS.come, ease(ramp(l, T6[3], T6[3] + 1.2))) : lerp(V.TOPS.come, V.TOPS.sum, ease(ramp(l, T6[4], T6[4] + 0.9))));
const whySet = set('wh', (l) => {
  const ms = whyMs(l); const f = L.shape(secs(ms), V.P.g); const sum = Math.max(0, partAt('sum', ms)); const extra = 0.004 * ms; const key = [['give', TINT.give, T6[1]], ['come', TINT.come, T6[3]], ['sum', '#ff6a35', T6[4]]];
  const out = [ground('wh'), ...lamp('wh', { x: -1.95, S: 0.45 + 0.5 * f, oil: 0.05 * (L.at(V.BRIGHT, 'z', secs(ms)) / V.BRIGHT.z0), f: 0.1 + 0.5 * sum, turn: turning(l, extra), rod: 1, lift: f, seed: 0.13 * Math.floor(l * 7) }), ...board('wh', 2.98, 3.75, 1.02), ...axes('wh')];
  key.forEach(([k, tint, from], i) => { const drawn = i === 2 && l < T6[1] ? 1 : ramp(l, from, from + 1); if (drawn > 0.03) out.push(curve(`wh-curve-${k}`, (m) => partAt(k, m), 0, (i ? 200 : 97) * drawn, boxAt, tint, i === 2 ? 0.03 : 0.02));
    if (l > from + 1) out.push(...pegs(`wh-top-${k}`, [[...boxAt(V.TOPS[k], partAt(k, V.TOPS[k])).slice(0, 2), 0.07]], tint), txt(`wh-say-${k}`, `${['cup', 'inflow', 'flame'][i]} ${V.whole(V.TOPS[k])}`, [[boxAt(104, 0)[0], boxAt(205, 0)[0], boxAt(V.TOPS.sum, 0)[0]][i], [boxAt(0, 0.12), boxAt(0, 0.98), boxAt(0, 1.12)][i][1], 0.02], { h: 0.19, ink: i === 1 ? 'gold' : 'chalk', ...(i === 0 ? { align: 'left' } : i === 1 ? { align: 'right' } : {}) })); });
  if (l > T6[1]) out.push({ id: 'wh-now', kind: 'bar', material: 'brass', channel: 2, a: [boxAt(ms, 0)[0], BOX.y0, 0.05], b: [boxAt(ms, 1)[0], boxAt(0, 1.03)[1], 0.05], thick: 0.01, g: 20, float: 'the hand of the clock on the slate' });
  return out;
}, (l) => [note(l < T6[3] ? 'curves: what the flash adds; oil drawn enlarged' : 'inflow: pace of the pump x room left in the cup', l)]);

// ---- two models ------------------------------------------------------------------------------------------------------------------------------------------------------------------
export const PANELS = Object.freeze([-2.12, 0.62]); export const panelX = (m, i) => PANELS[m] + 0.36 * i; const DUO = Object.freeze({ y40: TOP + 0.76, y100: TOP + 2.12 }); export const duoY = (ms) => lerp(DUO.y40, DUO.y100, (ms - 40) / 60);
function duo(q, l, { at, u, says }) {
  const out = [ground(q), ...board(q, 2.95, 5.35), { id: `${q}-scale`, kind: 'tubes', straight: true, material: 'chalk', channel: 1, tint: '#5f666d', paths: PANELS.flatMap((x) => [40, 60, 80, 100].map((m) => [[x - 0.12, duoY(m), -0.02], [x + 1.95, duoY(m), -0.02]])), thick: 0.006, g: 60, float: 'lines on the slate' }, ...[40, 60, 80, 100].map((m) => txt(`${q}-ms${m}`, String(m), [0.22, duoY(m), 0.02], { h: 0.17 }))];
  V.MODELS.forEach((m, k) => { if (l < at[k]) return; const now = m.printed.map((v, i) => lerp(v, m.ten[i], u)); const spot = (v, i, z) => [panelX(k, i), duoY(v), z];
    out.push(txt(`${q}-name${k}`, `model ${k + 1}`, [PANELS[k] + 0.9, TOP + 2.76, 0.02], { h: 0.21 }), ...thread(`${q}-drawnline${k}`, m.drawn.map((v, i) => spot(v, i, 0)), '#b9c3ca'));
    m.drawn.forEach((v, i) => out.push({ id: `${q}-ring${k}${i}`, kind: 'ring', material: 'wax', channel: 1, tint: '#eef2f4', pos: spot(v, i, 0.02), radius: 0.085, thick: 0.013, g: 10, float: 'a ring in the slate' }));
    if (l > says.pegs) { out.push(...pegs(`${q}-pegs${k}`, now.map((v, i) => spot(v, i, 0.07)), TINT.gold)); const red = now.map((v, i) => [v, m.drawn[i], i]).filter(([a, b]) => Math.abs(a - b) > 2.5); if (red.length) out.push({ id: `${q}-miss${k}`, kind: 'tubes', straight: true, material: 'chalk', channel: 2, tint: '#f0523a', paths: red.map(([a, b, i]) => [spot(a, i, 0.05), spot(b, i, 0.05)]), thick: 0.022, g: 30, float: 'lines on the slate' }); }
    if (l > says.miss[k]) out.push(txt(`${q}-miss-t${k}`, `off by ${u === 1 ? n(m.missTen, 1) : V.whole(m.miss)} ms`, [PANELS[k] + 0.9, TOP + 2.45, 0.02], { h: 0.2, ink: 'gold' })); }); return out;
}
const printedSet = set('pr', (l) => duo('pr', l, { at: [0.2, T5[1]], u: 0, says: { pegs: T5[2], miss: [T5[3], T5[4]] } }), (l) => [note(l < T5[2] ? 'left to right: the six rooms; upright: ms' : 'off by: root of the mean square of six misses', l)]);
export const tenU = (l) => ease(ramp(l, 1.8, 4.6));
const tenSet = set('te', (l) => { const u = tenU(l); return duo('te', l, { at: [0, 0], u, says: { pegs: 0, miss: u === 0 || u === 1 ? [0, 0] : [99, 99] } }); }, (l) => [note(l < T5[2] ? 'model 1: F and G times ten · model 2: D times ten' : 'the same as measuring light in units ten times smaller', l)]);

// ---- the hold -------------------------------------------------------------------------------------------------------------------------------------------------------------------
export const DIALS = Object.freeze([{ id: 'room', label: 'brightness of the right room (steps of ten)', min: 3.5, max: 7, step: 0.5 }, { id: 'rod', label: 'rod: does the pump follow? (0 no, 1 yes)', min: 0, max: 1, step: 1 }, { id: 'guess', label: 'Guess: right flame peaks (0 earlier, 1 later)', min: 0, max: 1, step: 1 }].map(Object.freeze));
export const HOLD_START = Object.freeze({ room: 6.5, rod: 1, guess: 0 });
const tidy = (st) => ({ room: Math.round(st.room * 2) / 2, rod: Math.round(st.rod) }); export const right = (st) => V.later(tidy(st)) === (Math.round(st.guess) === 1);
export const readout = (st) => { const s = tidy(st); return `rooms ${n(s.room - V.STEP, 1)} and ${n(s.room, 1)} · ${s.rod ? 'pumps follow the flash' : 'pumps run evenly'}`; };
export function judge(st) {
  const s = tidy(st); const [a, b] = [V.holdPeak(s.room - V.STEP, s.rod), V.holdPeak(s.room, s.rod)].map((v) => n(v, 1));
  if (right(st)) return { won: true, say: V.later(s) ? `Right: later, ${b} after ${a}. Here the inflow that follows the flash weighs most.` : s.rod ? `Right: earlier, ${b} after ${a}. Here the draining still weighs more.` : `Right: earlier, ${b} after ${a}. An even pump cannot bring the peak back here.` };
  return { won: false, say: s.rod ? 'Not so. Which weighs more in this room: the cup that empties, or the pump that follows?' : 'Not so. These pumps do not follow. What does a brighter room do to the cup?' };
}
/** A right guess sends the flash; a wrong one leaves both lamps at rest. */
export const holdMs = (st, time) => (right(st) && time !== undefined ? lerp(0, 112, clamp01((time - 0.3) / 3)) : 0);
export const HX = Object.freeze([-0.75, 0.95]);
export function holdLayout(st, time) {
  const s = tidy(st); const ms = holdMs(st, time); const on = ms > 0; const t = secs(ms); const f = on ? L.shape(t, V.P.g) : 0; const W = time ?? 0; const q = 'ch';
  const out = [ground(q, 3.2), ...board(q, 3.2, 3.9, 0, -0.1), ...scale(q, -1.3, 1.85)];
  [s.room - V.STEP, s.room].forEach((room, i) => { const r = V.holdRun(room, s.rod); const m = L.shown(r.top.t); const up = on ? Math.max(0, (L.at(r, 'T', t) - r.T0) / r.top.x) : 0;
    out.push(...small(`${q}-r${i}`, { x: HX[i], z: 0.42, k: 0.95, S: 0.08 + 0.17 * (room - 3) + 0.2 * f, oil: on ? L.at(r, 'z', t) : r.z0, f: 0.08 + 0.4 * up, rod: s.rod === 1, lift: s.rod ? 0.8 * f : 0, seed: 0.17 * i + 0.13 * Math.floor(W * 7) }), txt(`${q}-name${i}`, `room ${n(room, 1)}`, [HX[i], TOP + 3.06, 0.02], { h: 0.19 }));
    if (on && ms >= m) out.push(...pegs(`${q}-peg${i}`, [[HX[i], heightOf(m), 0.06]], TINT.gold), txt(`${q}-say${i}`, n(m, 1), [HX[i], heightOf(m) + 0.17, 0.08], { h: 0.2, ink: 'gold' })); });
  if (on && ms >= CLOCK.lo && ms < 112) out.push({ id: `${q}-now`, kind: 'bar', material: 'brass', channel: 3, a: [-1.3, heightOf(Math.min(100, ms)), 0.03], b: [1.85, heightOf(Math.min(100, ms)), 0.03], thick: 0.014, g: 30, float: 'the hand of the clock on the slate' });
  return out;
}
const chooseSet = set('ch', (l) => holdLayout(HOLD_START, l), (l) => [note('one step here: light about three times stronger', l)]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Earlier or later?', goal: 'Choose the brighter room, and rod or no rod. Then say whether its flame peaks earlier or later than the left one. A right guess sends the flash.',
  judge, readout, layout: (state, prev, mixed, time) => holdLayout(state, time), labels: () => [],
  camera: { ...pose(VIEW.choose), phone: { look: [0, 0, 0], span: 5.3 } },
});

// ---- what each word rests on ------------------------------------------------------------------------------------------------------------------------------------------------------
export const LINES = Object.freeze([['measured', 'turtle cones, 1974', 'earlier, then later again', 1], ['modelled', 'two models, 1981', '1: steady light; 2: size of flashes', 2], ['later', 'calcium in the cone', 'a store alone is not the whole story', 3], ['ours', 'rod, glass, split, factor ten', 'the factor is a finding, not a proof', 4]].map(Object.freeze));
const testedSet = set('ts', (l) => {
  const out = [ground('ts'), ...board('ts', 2.95, 5.3)]; LINES.forEach(([k, a, b, beat], i) => { if (l < T5[beat] + 0.3) return; const y = TOP + 2.72 - i * 0.58; out.push(slab(`ts-${k}-tag`, [-1.82, y, 0.02], [1.3, 0.34, 0.12], { tint: ['#33646b', '#5c5a8a', '#4d6a3a', '#8a4a30'][i], g: 90 }), txt(`ts-${k}-t`, k, [-1.82, y, 0.24], { h: 0.2 }), txt(`ts-${k}-a`, a, [-1.0, y + 0.1, 0.02], { h: 0.19, align: 'left', ink: 'gold' }), txt(`ts-${k}-b`, b, [-1.0, y - 0.17, 0.02], { h: 0.165, align: 'left' })); }); return out;
}, (l) => [note(l < T5[2] ? 'other animals\' cones may differ' : 'model 1: steady answers better; model 2: sizes', l)]);

export { slate };
export const SETS = Object.freeze({ lamp: lampSet, turtle: turtleSet, settle: settleSet, flash: flashSet, rooms: roomsSet, fit: fitSet, again: againSet, why: whySet, held: heldSet, printed: printedSet, ten: tenSet, choose: chooseSet, tested: testedSet, coda: codaSet });
