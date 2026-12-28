/** Film w17 (book gw): its scenes as pure functions of time, on ./w17-kit.js. Every height, bead, bar and cork is read from a run of the law. */
import { set, lab, win, ease, clamp01, txt, range, TOP, lerp, TINT, net, stoneAt, stream, pool, gauge, slate, board, ground, knot } from './w17-kit.js';
import { pose, VIEW, PH, T4, T5, T6 } from './w17-play.js';
import * as V from './w17-values.js';

/** A slab is drawn EDGE larger on every side than its size says; where a length counts, the size is made that much smaller. */
export const EDGE = 0.05;
const n = V.num;
const slab = (id, pos, size, { material = 'stone', channel = 2, ...o } = {}) => ({ id, kind: 'slab', material, channel, pos, size, g: 40, ...o });
const ramp = (l, a, b) => clamp01((l - a) / (b - a));
const note = (text, l, pos = [0, TOP + 0.38, 1.8], from = 0.5) => lab('brk', text, pos, { tone: 'note', size: 'xs', alpha: win(l, from, from + 0.5, 40, 41), keep: true, end: 'foot' });
const low = [0, TOP + 0.12, 0.5];
const clock = (l, from, rate, most = Infinity) => Math.min(most, Math.max(0, (l - from) * rate));
const ALL = V.CORDS.map(([i, k]) => [i, k]);

// ---- the net -----------------------------------------------------------------------------------------------------------------------------
/** When a scene's run begins, how long it is shown, and how far it goes. The clock starts slowly and quickens: the law's first moves are its fastest. */
export const TRIP = Object.freeze({ release: [T5[1] + 1, 6.4, 34], number: [T5[1] + 0.6, 4.2, 34], memory: [T4[1] + 0.2, 4.4, 34], coda: [0.8, 9, 34] });
export const RINGS = Object.freeze({ from: T5[1] + 1.2, rate: 3 });
export const timeAt = (id, l) => (id === 'ring' ? clock(l, RINGS.from, RINGS.rate, 60) : TRIP[id][2] * ramp(l, TRIP[id][0], TRIP[id][0] + TRIP[id][1]) ** 1.5);
/** The moment of a scene at which time t of its run is shown. */
export const momentOf = (id, t) => TRIP[id][0] + TRIP[id][1] * (t / TRIP[id][2]) ** (2 / 3);
export const stateAt = (id, l) => (id === 'ring' ? V.RING : V.RUN).at(timeAt(id, l));
const releaseSet = set('re', (l) => [...pool('re', l), ...net('re', stateAt('release', l), { cords: ALL })], (l) => [note(l < T5[4] ? 'height of a stone: its activity · our clock starts slowly, then quickens' : 'cords pull; rivals press down. A picture has its limits', l)]);
const codaSet = set('co', (l) => [...pool('co', l), ...net('co', stateAt('coda', l), { cords: ALL })]);

/** The cork of the net, and the lowest it has been. */
export const NUMBERS = Object.freeze({ span: [-0.75, 0.35], ring: [-0.52, -0.4] });
const numberSet = set('nu', (l) => { const v = V.RUN.number(timeAt('number', l)); return [...pool('nu', l, { weed: false }), ...net('nu', stateAt('number', l), { at: [-0.75, 0], cords: ALL }), ...gauge('nu', v, v, NUMBERS.span, { marks: [V.LEDGER.number, V.RUN.numbers.at(-1)], say: n(v) })]; },
  (l) => [note('the number has no weight or size in the net; only the gauge shows it', l)]);
/** The lowest number of the ring up to time t. */
export const leastBy = (t) => Math.min(...range(Math.floor(t * 5) + 1).map((i) => V.ringNumber(i / 5)), V.ringNumber(t));
const RINGWAY = [[0, 1], [1, 2], [2, 0]];
const ringSet = set('ri', (l) => { const t = timeAt('ring', l); const x = V.RING.at(t); const v = V.ringNumber(t); const o = { at: [-0.75, 0] };
  return [...pool('ri', l, { weed: false }), ...net('ri', x, o), ...RINGWAY.flatMap(([i, k]) => [...stream('ri', x, i, k, V.R.LAW.be, l, o), ...stream('ri', x, k, i, V.R.LAW.al, l, o)]), ...gauge('ri', v, leastBy(t), NUMBERS.ring, { say: n(v) })]; },
(l) => [note(l < T5[2] ? 'thick drops: strength 2 · thin drops: strength .5' : 'the gauge has a finer scale here: -.52 to -.40', l)]);
const memorySet = set('me', (l) => { const t = timeAt('memory', l); return [...pool('me', l, { d: 4.4, weed: false }), ...[V.RUN, V.RUN2].flatMap((r, i) => net(`me${i}`, r.at(t), { at: [i ? 1.78 : -1.78, 0.1], k: 0.74, cords: ALL }))]; }, (l) => [note('same six strengths left and right', l, [0, TOP + 0.38, 1.7])]);

// ---- beads for 48 nets -------------------------------------------------------------------------------------------------------------------
export const BEADS = Object.freeze({ x: -2.3, gap: 0.2, low: -1.36, high: 0.02 });
/** The clock of the beads runs faster and faster, so that quick and slow nets can both be seen. */
export const lotTime = (l, from) => V.LOT_T * ramp(l, from, from + 4.6) ** 2.4;
const beadBoard = (q, list, l, from, red) => {
  const t = lotTime(l, from); const at = (i) => [BEADS.x + BEADS.gap * i, lerp(BEADS.low, BEADS.high, list[i].share(t)), 0.1]; const hot = range(24).filter((i) => red && t > 0 && list[i].rise <= t); const cool = range(24).filter((i) => !hot.includes(i));
  const beads = (id, who, tint) => (who.length ? [{ id: `${q}-${id}`, kind: 'spheres', material: 'stone', channel: 3, tint, points: who.map(at), radius: 0.075, g: 200, float: 'beads threaded on wires before the slate' }] : []);
  const say = red ? [`rose: ${V.countBy(list, 'rise', t)} of 24`, ...(l > T5[3] ? [`at rest: ${V.countBy(list, 'rest', t)} of 24`] : [])] : l > from ? [`at rest: ${V.countBy(list, 'rest', t)} of 24`] : [];
  return [ground(q), ...board(q, 2.45, 5.1), { id: `${q}-wires`, kind: 'tubes', straight: true, material: 'brass', channel: 1, paths: range(24).map((i) => [[at(i)[0], BEADS.low - 0.12, 0.1], [at(i)[0], BEADS.high + 0.1, 0.1]]), thick: 0.009, g: 120, float: 'wires fixed to the slate' },
    ...beads('beads', cool, '#e8dfc8'), ...beads('red', hot, '#ef4a30'), ...say.map((s, i) => txt(`${q}-say${i}`, s, [say.length > 1 ? (i ? 1.22 : -1.22) : 0, 0.32, 0.12], { h: 0.2, ink: 'gold' }))];
};
const beadNote = (l) => [note('bead: a net\'s number between its own highest and lowest; the clock speeds up', l, low)];
const restsSet = set('rs', (l) => beadBoard('rs', V.lotRuns().even, l, T5[2] + 0.4, false), beadNote);
const roseSet = set('ro', (l) => beadBoard('ro', V.lotRuns().oneway, l, T5[1] + 0.2, true), beadNote);

// ---- the count ---------------------------------------------------------------------------------------------------------------------------
const countSet = set('cn', (l) => {
  const on = (i) => i === 0 || l > T6[3] + 0.25 * i; const x0 = 1.9; const y = [0.24, -0.08, -0.34, -0.6]; const out = [...pool('cn', l, { d: 3.8, weed: false }), ...net('cn', V.START, { at: [-2.15, 0], k: 0.78, cords: V.CORDS.map(([i, k], j) => [i, k, 1, on(j)]) }), ...board('cn', 2.5, 3.7, x0)];
  const line = (id, a, b, yy, o = {}) => [txt(`cn-${id}-a`, a, [x0 - 1.65, yy, 0.12], { h: 0.18, align: 'left', ...o }), txt(`cn-${id}-b`, b, [x0 + 1.0, yy, 0.12], { h: 0.18, align: 'left', ...o })];
  if (l < T6[1]) out.push(txt('cn-strength', n(V.CORDS[0][2], 1), [-2.15, -0.86, 0.62], { h: 0.24, ink: 'gold' }));
  else out.push(txt('cn-one', `${n(V.CORDS[0][2], 1)} x ${n(V.START[0], 1)} x ${n(V.START[1], 1)} = ${n(V.COUNTS[0])}`, [x0, y[0], 0.12], { h: 0.21, ink: 'gold' }));
  V.CORDS.forEach(([i, k], j) => { if (l > T6[j ? 3 : 1] + 0.25 * j + (j ? 0 : 0.6)) out.push(txt(`cn-c${j}`, `${i + 1}-${k + 1}  ${n(V.COUNTS[j])}`, [x0 + (j % 2 ? 0.9 : -0.9), y[1 + Math.floor(j / 2)], 0.12], { h: 0.18 })); });
  if (l > T6[3] + 1.9) out.push(...line('sum', 'six cords', n(V.LEDGER.cords), -0.88)); if (l > T6[4] + 0.4) out.push(...line('sq', '+ half squares', n(V.LEDGER.squares), -1.12)); if (l > T6[5] + 0.3) out.push(...line('own', '- activities', n(V.LEDGER.own), -1.36)); if (l > T6[5] + 1) out.push(...line('all', 'the number', n(V.LEDGER.number), -1.62, { ink: 'gold' }));
  return out;
}, (l) => [note(l < T6[4] ? 'here a signal is the activity itself' : 'the paper\'s form allows other signals and rates', l, [0, TOP + 0.38, 1.7])]);

// ---- what a stone feels, what the number counts --------------------------------------------------------------------------------------------
/** One unit of pressure is `u` long. */
export const BARS = Object.freeze({ x: -1.62, u: 1.55, y: Object.freeze([-0.42, -1.06]) });
/** A worn stone laid against a slate. */
const pebble = (id, i, pos, k = 1) => ({ id, kind: 'lathe', material: 'stone', channel: 1, tint: TINT.stones[i], pos, profile: range(8).map((j) => { const a = -Math.PI / 2 + (Math.PI * j) / 7; return [Math.max(0, 0.25 * k * Math.cos(a)), 0.21 * k * Math.sin(a)]; }), g: 60, float: 'a stone laid against the slate' });
const block = (id, from, len, y, tint, z = 0.12, h = 0.24) => slab(id, [BARS.x + (from + len / 2) * BARS.u, y, z], [Math.max(0.02, len * BARS.u - 2 * EDGE - 0.02), h, 0.16], { tint });
const stack = (q, y, l, at) => { let from = 0; return V.PULLS.flatMap((v, i) => { const a = from; from += v; const t = at + 0.35 * i; if (l < t) return []; const p = [block(`sq-${q}-b${i}`, a, v, y, TINT.stones[i])]; if (v * BARS.u > 0.3) p.push(txt(`sq-${q}-t${i}`, n(v), [BARS.x + (a + v / 2) * BARS.u, y, 0.38], { h: 0.17 })); return p; }); };
const squaresSet = set('sq', (l) => { const [a, b] = BARS.y; const total = V.PULLS.reduce((s, v) => s + v, 0); const out = [ground('sq'), ...board('sq', 2.5, 5.2)];
  if (l > T6[1] - 0.2) out.push(txt('sq-count', 'the number counts', [-2.4, a + 0.3, 0.12], { h: 0.17, align: 'left', ink: 'gold' }), ...stack('count', a, l, T6[1] + 0.3)); else { const up = 0.16 * ease(ramp(l % 2.6, 0.4, 1.4)); if (l > 2.3) out.push(txt('sq-ask', 'stone 1: a small step up', [0, 0.3, 0.12], { h: 0.2 })); out.push(pebble('sq-stone1', 0, [0, -0.85 + up, 0.14], 1.5), txt('sq-num', '1', [0, -0.85 + up, 0.68], { h: 0.34 }), { id: 'sq-arrow', kind: 'tubes', straight: true, material: 'brass', channel: 3, paths: [[[0.75, -1.1, 0.06], [0.75, -0.55, 0.06]], [[0.62, -0.72, 0.06], [0.75, -0.55, 0.06], [0.88, -0.72, 0.06]]], thick: 0.022, g: 40, float: 'an arrow on the slate' }); }
  if (l > T6[2]) out.push(txt('sq-feel', 'stone 1 feels', [-2.4, b + 0.3, 0.12], { h: 0.17, align: 'left', ink: 'gold' }), ...stack('feel', b, l, T6[2] + 0.4));
  if (l > T6[3]) { const s = ease(ramp(l, T6[3] + 0.1, T6[3] + 1.1)); if (s > 0.05) out.push(block('sq-rate-b', 0, s, b - 0.36, '#4a585e', 0.12, 0.2)); if (s === 1) out.push(txt('sq-rate-t', 'own rate 1', [BARS.x + 0.5 * BARS.u, b - 0.36, 0.38], { h: 0.17 }), block('sq-drive-b', 1, total - 1, b - 0.36, TINT.red, 0.12, 0.2), txt('sq-drive-t', `left ${n(-V.DRIVE)}`, [BARS.x + (1 + (total - 1) / 2) * BARS.u, b - 0.36, 0.38], { h: 0.17 })); }
  if (l > T6[4] + 0.3) out.push(txt('sq-fall', `${n(V.START[0])} x ${n(-V.DRIVE)} x ${n(-V.DRIVE)} = ${n(V.TAKES)}`, [0, 0.3, 0.12], { h: 0.2, ink: 'gold' }));
  return out; }, (l) => [note(l < T6[4] ? 'one block for each stone that presses on 1; brown: stone 1 itself' : 'pace here: the activity itself. Fall per unit of time, from stone 1 alone', l, low)]);

export const SPOIL = Object.freeze({ u: 1.0, xs: Object.freeze([-2.15, 0.35]), y: Object.freeze([-0.78, -1.2]) });
const spoilsSet = set('sp', (l) => { const out = [ground('sp'), ...board('sp', 2.5, 5.2)]; const y = 0.06; const xs = [-1.75, 1.75];
  xs.forEach((x, i) => out.push(pebble(`sp-pair-stone${i + 1}`, i, [x, y, 0.14]), txt(`sp-num${i}`, String(i + 1), [x * 0.95, y, 0.56], { h: 0.26 })));
  out.push({ id: 'sp-pair-cord', kind: 'tubes', smooth: 'a cord hangs in a curve', material: 'thread', channel: 2, tint: TINT.cord, paths: [0, 1].map((s) => range(31).map((j) => { const u = j / 30; const w = 12 * Math.PI * u + s * Math.PI; return [lerp(-1.75, 1.75, u), y - 0.4 * u * (1 - u) + 0.03 * Math.sin(w), 0.14 + 0.03 * Math.cos(w)]; })), thick: 0.036, g: 90, float: 'a cord between the stones' });
  out.push(txt('sp-end0', n(V.ENDS[0], 1), [-1.12, y + 0.22, 0.2], { h: 0.23, ink: 'gold' }), txt('sp-end1', n(V.ENDS[1], 1), [1.12, y + 0.22, 0.2], { h: 0.23, ink: 'gold' })); if (l > T6[1]) out.push(txt('sp-mean', `count ${n(V.MEAN)}`, [0, y + 0.24, 0.2], { h: 0.2 }));
  const { u } = SPOIL; const bar = (id, x, from, len, yy, tint) => slab(id, [x + (from + len / 2) * u, yy, 0.1], [Math.max(0.02, len * u - 2 * EDGE), 0.18, 0.14], { tint });
  SPOIL.xs.forEach((x, i) => { const felt = V.ENDS[i]; const [ya, yb] = SPOIL.y; if (l > T6[1] + 0.5) out.push(bar(`sp-mean${i}-b`, x, 0, V.MEAN, ya, '#7f8a8f'), txt(`sp-mean${i}-t`, 'counted', [x + 0.5 * u, ya, 0.33], { h: 0.165, ink: 'chalk' })); if (l > T6[2] + 0.3) out.push(bar(`sp-felt${i}-b`, x, 0, i ? felt : V.MEAN, yb, TINT.stones[i]), ...(i ? [] : [txt('sp-felt0-t', 'felt', [x + 0.5 * u, yb, 0.33], { h: 0.165 })]));
    if (l > T6[2] + 0.3 && !i) out.push(bar('sp-more-b', x, V.MEAN, felt - V.MEAN, yb, l > T6[4] - 0.1 ? TINT.red : TINT.stones[0])); if (i && l > T6[2] + 0.3 && l <= T6[4] - 0.1) out.push(txt('sp-felt1-t', 'felt', [x + 0.52 * u, yb, 0.12], { h: 0.165 })); if (i && l > T6[4] - 0.1) out.push(bar('sp-less-b', x, felt, V.MEAN - felt, yb, TINT.red)); });
  return out; }, (l) => [note(l < T6[4] ? 'lengths: the strength of the cord, at stone 1 and at stone 2' : 'red: felt and counted differ by this much', l, low)]);

// ---- six knots ---------------------------------------------------------------------------------------------------------------------------
export const ASKS = Object.freeze(['equal strengths, none below zero', 'pace and own rate have no jumps', 'pace over zero, signal not below', 'a signal with a slope, never falling', 'high activity holds itself back', 'no activity dies in finite time']);
/** Which beat ties each knot. */
export const TIED = Object.freeze([1, 1, 2, 3, 4, 4]);
const asksSet = set('as', (l) => { const x = -2.25; const y = (i) => 0.22 - i * 0.325; const out = [ground('as'), ...board('as', 2.5, 5.2), { id: 'as-rope-line', kind: 'tubes', smooth: 'a rope hangs straight', material: 'thread', channel: 2, tint: TINT.rope, paths: [0, 1].map((s) => range(41).map((j) => { const w = j * 1.4 + s * Math.PI; return [x + 0.02 * Math.cos(w), 0.44 - j * 0.0525, 0.1 + 0.02 * Math.sin(w)]; })), thick: 0.026, g: 80 }];
  ASKS.forEach((t, i) => { const at = T6[TIED[i]] + (TIED[i] === TIED[i - 1] ? 1.6 : 0.2); out.push(knot(`as-rope-knot${i}`, [x, y(i), 0.1], ease(ramp(l, at, at + 1)))); if (l > at + 0.2) out.push(txt(`as-t${i}`, t, [x + 0.28, y(i), 0.12], { h: 0.18, align: 'left', ink: l > T6[5] && [0, 2, 3].includes(i) ? 'gold' : 'chalk' })); }); return out; },
(l) => [note(l < T6[5] ? 'pace: how fast a cell answers. Own rate: what drives it alone' : 'gold: these make the number fall', l, low)]);

// ---- a rod of rest states ----------------------------------------------------------------------------------------------------------------
export const PLOT = Object.freeze({ x: -1.75, y: -1.5, u: 1.5 });
export const plotAt = ([a, b]) => [PLOT.x + PLOT.u * a, PLOT.y + PLOT.u * b, 0.12];
export const rodTime = (l) => clock(l, T5[2] + 0.2, 1.8, 12);
const setSet = set('st', (l) => { const t = rodTime(l); const out = [ground('st'), ...board('st', 2.5, 5.2), { id: 'st-axes', kind: 'tubes', straight: true, material: 'chalk', channel: 1, paths: [[plotAt([0, 1.25]), plotAt([0, 0]), plotAt([1.35, 0])]], thick: 0.014, g: 60, float: 'axes on the slate' }, txt('st-a1', 'stone 1', [PLOT.x + PLOT.u * 1.72, PLOT.y + 0.02, 0.12], { h: 0.17 }), txt('st-a2', 'stone 2', [PLOT.x + 0.5, PLOT.y + PLOT.u * 1.2, 0.12], { h: 0.17 })];
  if (l > T5[1]) out.push({ id: 'st-rod-bar', kind: 'bar', material: 'brass', channel: 2, a: plotAt([0, 1]), b: plotAt([1, 0]), thick: 0.026, g: 60, float: 'a rod laid on the slate' }, txt('st-sum', 'sum of both = 1', [1.35, 0.1, 0.12], { h: 0.19, ink: 'gold' }));
  if (l > T5[1] + 1) out.push({ id: 'st-starts', kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint: '#8fd0e6', paths: V.RODSTARTS.map((s) => [plotAt(s), plotAt(V.onRod(s, Math.max(0.05, t)))].map((p) => [p[0], p[1], 0.03])), thick: 0.008, g: 80, float: 'chalk lines on the slate' }, { id: 'st-beads', kind: 'spheres', material: 'stone', channel: 3, tint: '#f1e6c8', points: V.RODSTARTS.map((s) => { const p = plotAt(V.onRod(s, t)); return [p[0], p[1], 0.19]; }), radius: 0.062, g: 90, float: 'beads on the slate' });
  if (l > T5[3]) out.push(txt('st-set', 'a set', [1.35, -0.4, 0.12], { h: 0.24 })); if (l > T5[4]) out.push(txt('st-point', 'a point, if they', [1.35, -0.78, 0.12], { h: 0.18 }), txt('st-point2', 'lie apart', [1.35, -1.02, 0.12], { h: 0.18 })); return out; },
(l) => [note(l < T5[4] ? 'a bead: the two activities of one net' : 'Theorem 3 also asks: no own rate stays level over a stretch', l, low)]);

// ---- the hold ----------------------------------------------------------------------------------------------------------------------------
export const DIALS = Object.freeze([{ id: 'be', label: 'strength one way round', min: 0.5, max: 2, step: 0.3 }, { id: 'al', label: 'strength the other way', min: 0.5, max: 2, step: 0.3 }, { id: 'guess', label: 'how many stay up for good (0: no rest)', min: 0, max: 3, step: 1 }].map(Object.freeze));
export const HOLD_START = Object.freeze({ be: 2, al: 0.5, guess: 1 });
const tidy = (st) => ({ al: Math.round(st.al * 10) / 10, be: Math.round(st.be * 10) / 10 }); export const equal = (st) => { const s = tidy(st); return s.al === s.be; };
export const right = (st) => V.stay(tidy(st)) === Math.round(st.guess);
export const readout = (st) => { const s = tidy(st); return `strengths ${n(s.be, 1)} and ${n(s.al, 1)} · ${equal(st) ? 'equal: cords' : 'unequal: streams'}`; };
export function judge(st) {
  const g = Math.round(st.guess); const k = V.stay(tidy(st)); const eq = equal(st);
  if (right(st)) return { won: true, say: k === 0 ? 'Right: no rest. One stone after another comes up, for ever.' : eq ? `Right: ${k === 1 ? 'one stays up' : 'all three stay up'}. The strengths are equal, so it had to rest.` : `Right: ${k === 1 ? 'one stays up' : 'all three stay up'}. Unequal, and it rests all the same.` };
  if (g === 0 && eq) return { won: false, say: 'Not so. The strengths are equal: can the number rise?' };
  if (g === 2) return { won: false, say: 'Not two. What the third feels from both decides. Compare each strength with 1.' };
  return { won: false, say: 'Not so. Compare each strength with 1, and their sum with 2.' };
}
/** A right guess lets the net go; a wrong one leaves it hanging at the start. */
export const holdTime = (st, time) => (right(st) && time !== undefined ? Math.min(120, Math.max(0, time) * 3) : 0);
export function holdLayout(st, time) {
  const s = tidy(st); const x = V.holdRun(s.al, s.be).at(holdTime(st, time)); const eq = equal(st); const o = { at: [-0.35, 0] }; const W = time ?? 0;
  return [...pool('ch', W, { weed: false }), ...net('ch', x, { ...o, cords: eq ? RINGWAY : [] }), ...(eq ? [] : RINGWAY.flatMap(([i, k]) => [...stream('ch', x, i, k, s.be, W, o), ...stream('ch', x, k, i, s.al, W, o)]))];
}
const chooseSet = set('ch', (l) => holdLayout(HOLD_START, l), (l) => [note('height of a stone: its activity', l, [-0.35, TOP + 0.2, 1.8])]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Will it rest?', goal: 'Set the two strengths round the ring. Say how many stones will stay up for good. A right guess lets the net go.',
  judge, readout, layout: (state, prev, mixed, time) => holdLayout(state, time), labels: () => [],
  camera: { ...pose(VIEW.choose), phone: { look: PH.choose.look, span: PH.choose.span } },
});

// ---- what each word rests on --------------------------------------------------------------------------------------------------------------
export const LINES = Object.freeze([['proved', 'the net nears a set', 'equal strengths, all six knots'], ['run', 'twice 24 nets', 'a run tests, it does not prove'], ['picture', 'net, weight, swing', 'the law has none of these']].map(Object.freeze));
const testedSet = set('te', (l) => {
  const out = [ground('te'), ...board('te', 2.45, 5)]; LINES.forEach(([k, a, b], i) => { if (l < T4[i + 1] + 0.3) return; const y = 0.22 - i * 0.7; out.push(slab(`te-${k}-tag`, [-1.75, y, 0.02], [1.2, 0.36, 0.12], { tint: ['#8a6a2c', '#33646b', '#7a4a3a'][i], g: 90 }), txt(`te-${k}-t`, k, [-1.75, y, 0.24], { h: 0.21 }), txt(`te-${k}-a`, a, [-1.0, y + 0.1, 0.12], { h: 0.2, align: 'left', ink: 'gold' }), txt(`te-${k}-b`, b, [-1.0, y - 0.19, 0.12], { h: 0.165, align: 'left' })); }); return out;
}, (l) => [note('equal strengths are enough, not needed', l, low)]);

export { slate, stoneAt, lerp };
export const SETS = Object.freeze({ release: releaseSet, rests: restsSet, number: numberSet, count: countSet, squares: squaresSet, spoils: spoilsSet, rose: roseSet, ring: ringSet, asks: asksSet, set: setSet, memory: memorySet, choose: chooseSet, tested: testedSet, coda: codaSet });
