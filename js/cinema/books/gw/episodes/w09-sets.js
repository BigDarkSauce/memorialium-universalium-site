/** Film w09 (book gw): its scenes and its hold, drawn with ./w09-kit.js from the values of ./w09-values.js. */
import { set, lab, win, ease, clamp01, floor, txt, TOP, lerp, proof, rig, rack, uprights, cords, cordAt, CD, twins, nerve, CL } from './w09-kit.js';
import { PLAY, T4, T5, VIEW, PH, pose } from './w09-play.js';
import * as V from './w09-values.js';
import { given, spells } from '../../../../core/gw/brake.js';

export const beatOf = (l, T) => T.reduce((b, t, i) => (l >= t ? i : b), 0);
const ramp = (l, a, b) => clamp01((l - a) / (b - a));
const sceneOf = (id) => PLAY.scenes.find((s) => s.id === id);
/** Where a scene's phone looks at time l, so that a note goes with it. */
const glide = (id, T, l) => { const at = sceneOf(id).at; const b = beatOf(l, T); const u = b ? ease(ramp(l, T[b] + 0.3, T[b] + 1.2)) : 1; const p = at[Math.max(0, b - 1)].look; const q = at[b].look; return p.map((v, d) => lerp(v, q[d], u)); };
const note = (text, l, p, from = 0.5) => lab('brk', text, p, { tone: 'note', size: 'xs', alpha: win(l, from, from + 0.5, 40, 41), keep: true, end: 'foot' });
const ground = (id, size = [13, 0.06, 6]) => floor(id, { size, tint: '#2b2926' });
const FRONT = [-0.2, -1.88, 1.3];

/** The film's clock for each waterworks: seconds when the gate opens, seconds a unit. */
export const CLOCK = Object.freeze({ light: { at: 0.9, k: 1.3 }, own: { at: 2.9, k: 1.55 }, never: { at: T4[1] - 0.4, k: 3.6 }, side: { at: 3.4, k: 1.7 }, pair: { at: 1.4, k: 1.3 }, weak: { at: T5[0] + 1.0, k: 1.7 }, change: { at: 0.6, k: 0.75 }, choose: { at: 1.0, k: 1.7 }, coda: { at: 0.8, k: 1.7 } });
export const unitsAt = (id, l) => (l - CLOCK[id].at) / CLOCK[id].k;
export const RUNS = Object.freeze({
  light: () => V.runOf({ p: FREE }), own: () => V.runOf({ own: true }), never: () => V.runOf({ own: true, y0: 2.4 }), side: () => V.runOf({}), weak: () => V.runOf({ I: V.WEAK }), change: () => V.runOf({ I: 'steps' }),
});
const FREE = Object.freeze({ ...V.P, b: 0 });

const lightSet = set('li', (l) => [ground('li'), ...rig('li', 0, RUNS.light(), unitsAt('light', l), { now: l, brake: false })], (l) => [note('the bell rings only while the wheel runs fast', l, FRONT, 7.4)]);
const ownSet = set('ow', (l) => [ground('ow'), ...rig('ow', 0, RUNS.own(), unitsAt('own', l), { now: l, slate: { T: 11 } })], (l) => [note('slate: the speed of the wheel; gold line: the bell', l, FRONT)]);
/** Before the clock starts the wheel is held still with a full tank and the stream on: the supposed quiet. */
export const neverAt = (l) => Math.max(1e-3, unitsAt('never', l));
const neverSet = set('ne', (l) => [ground('ne'), ...rig('ne', 0, RUNS.never(), neverAt(l), { now: l })], (l) => [note('shown slower than the scene before', l, FRONT)]);
const sideSet = set('si', (l) => [ground('si'), ...rig('si', 0, RUNS.side(), unitsAt('side', l), { now: l, slate: { T: 9 } })], (l) => [note('slate: the speed of the wheel; gold line: the bell', l, FRONT)]);
export const PAIR_X = Object.freeze([-2.38, 2.6]);
const pairSet = set('pa', (l) => [ground('pa', [14.5, 0.06, 6]), ...['own', 'side'].flatMap((q, i) => rig(`p${i}`, PAIR_X[i], RUNS[q](), unitsAt('pair', l), { now: l, slate: { T: 10.4 }, zoom: 1.7 })),
  txt('pa-l', 'wheel fills', [PAIR_X[0], TOP + 4.5, -0.8], { h: 0.52, ink: 'gold' }), txt('pa-r', 'stream fills', [PAIR_X[1], TOP + 4.5, -0.8], { h: 0.52, ink: 'gold' })], (l) => [note('all numbers alike but the feed of the tank', l, FRONT)]);

/** Sixty circuits: the 49 that swing first, then the 11 that settle over the line. RATE: units of the runs in a second of film. */
export const RATE = 2.4; let order = null;
export const sorted = () => { order ??= Object.freeze([...V.circuits().filter((c) => c.swings), ...V.circuits().filter((c) => !c.swings)]); return order; };
export const loudAt = (c, l) => c.X[Math.min(c.X.length - 1, Math.max(0, Math.floor(l * RATE * 10)))] > c.p.G;
const sixtySet = set('sx', (l) => { const all = sorted(); return [ground('sx'), ...uprights('sx', 0, 2.24, TOP + 3.75),
  ...rack('sx', 49, { n: 'a', half: 2.24, cols: 7, gap: 0.6, y: TOP + 3.35, size: 0.25, row: 0.42, lit: (i) => loudAt(all[i], l) }), ...rack('sx', 11, { n: 'b', half: 2.24, cols: 11, gap: 0.38, y: TOP + 0.25, size: 0.25, lit: (i) => loudAt(all[49 + i], l) })]; },
(l) => [note('each run is 200 units long; the last 60 are shown', l, [0, -1.88, 1.2])]);

/** The two cords; a cursor walks along the stream and shows what is to spare. */
export const cursorAt = (l) => (l < T5[3] ? null : lerp(V.LEAST, 2.6, 0.5 - 0.5 * Math.cos(((l - T5[3]) / 5.2) * Math.PI)));
const linesSet = set('ln', (l) => [ground('ln'), ...cords('ln', { need: ease(ramp(l, T5[1] - 0.1, T5[1] + 1.2)), give: ease(ramp(l, T5[2] - 0.1, T5[2] + 1.2)), I: cursorAt(l) }),
  txt('ln-x', 'stream', [0.95, CD.y0 - 0.25, 0.12], { h: 0.24 }), ...(l > T5[1] + 0.9 ? [txt('ln-n', 'needed', [1.12, cordAt(0, V.needed(1.35))[1] - 0.12, 0.12], { h: 0.24 })] : []), ...(l > T5[2] + 0.9 ? [txt('ln-g', 'given', [-0.72, cordAt(0, V.given(1.5))[1] + 0.02, 0.12], { h: 0.24, ink: 'gold' })] : [])],
(l) => [note(l < T5[3] ? 'the white cord begins where a stream can ring at all' : 'gold bar: the brake to spare', l, [0, -1.88, 1.2])]);

export const JAR = Object.freeze({ x: Object.freeze([1.35, 2.75, 4.15]), r: 0.46, h: 1.6 });
export const jarFill = (n) => 0.05 + (JAR.h - 0.1) * (n / 400);
const weakSet = set('wk', (l) => [ground('wk'), ...rig('wk', -2.35, RUNS.weak(), unitsAt('weak', l), { now: l, slate: { T: 7 } }), ...V.MUTE.flatMap(([q, n], i) => {
  const x = JAR.x[i]; const r = JAR.r; const up = ease(ramp(l, i < 2 ? T5[3] - 0.2 : T5[4] - 0.2, i < 2 ? T5[3] + 1.0 : T5[4] + 1)); const f = jarFill(n * up);
  return [{ id: `wk-jar${i}`, kind: 'lathe', material: 'glass', channel: 2, tint: '#7d95a0', pos: [x, TOP, 0], g: 60, profile: [[0, 0], [r, 0], [r, JAR.h], [r * 1.04, JAR.h + 0.02], [r * 0.95, JAR.h + 0.02], [r * 0.95, 0.04], [0, 0.04]] },
    ...(n * up > 1 ? [{ id: `wk-lead${i}`, kind: 'lathe', material: 'wax', channel: 2, tint: '#e0b860', pos: [x, TOP + 0.045, 0], g: 40, profile: [[0, 0], [r * 0.92, 0], [r * 0.92, f - 0.045], [0, f - 0.045]] }] : []),
    txt(`wk-q${i}`, `x ${V.num(q, q < 2 ? 1 : 0)}`, [x, TOP + JAR.h + 0.75, 0.05], { h: 0.27 }), ...(up > 0.9 ? [txt(`wk-n${i}`, String(n), [x, TOP + JAR.h + 0.32, 0.05], { h: 0.34, ink: 'gold' })] : [])];
})], (l) => { const b = beatOf(l, T5); const p = glide('weak', T5, l); return [note(b < 2 ? 'our stream: 1.1 times the least' : 'full jar: 400 wheels; filled: never rang', l, [p[0], -1.88, 1.3])]; });

/** Two wheels: first with strong brakes, then with feeble ones; 4 seconds of film for one unit. */
export const TWO_K = 4; export const TWO_AT = Object.freeze([T5[1] - 0.2, T5[3] - 0.1]);
export const twoAt = (l) => (l < TWO_AT[1] ? { b: V.STRONG(), s: (l - TWO_AT[0]) / TWO_K } : { b: V.FEEBLE(), s: (l - TWO_AT[1]) / TWO_K });
const shift = (pieces, dx) => pieces.map((p) => { const mv = (q) => [q[0] + dx, q[1], q[2]]; if (p.kind === 'bar') return { ...p, a: mv(p.a), b: mv(p.b) }; if (p.kind === 'spheres') return { ...p, points: p.points.map(mv) }; return { ...p, pos: mv(p.pos ?? [0, 0, 0]) }; });
const twoSet = set('tw', (l) => { const { b, s } = twoAt(l); const show = l >= T5[4] - 0.2;
  return [ground('tw'), ...shift(twins('tw', b, s, { now: l }), -2.5), ...uprights('tr', 2.65, 1.98, TOP + 3.6), ...rack('tr', 43, { n: 'a', half: 1.98, cols: 11, gap: 0.34, x: 2.65, y: TOP + 3.0, size: 0.23, row: 0.4, lit: () => false }), ...rack('tr', 26, { n: 'b', half: 1.98, cols: 11, gap: 0.34, x: 2.65, y: TOP + 1.05, size: 0.23, row: 0.4, lit: () => show })]; },
(l) => { const b = beatOf(l, T5); const p = glide('two', T5, l); return [note(b < 4 ? 'slowed down; both brakes come at the same moment' : 'one bell for each pair braked in time', l, [p[0], -1.88, 1.3])]; });

const changeSet = set('cg', (l) => [ground('cg'), ...rig('cg', 0, RUNS.change(), unitsAt('change', l), { now: l, slate: { T: 22 } })], (l) => [note('our run: the proof covers one steady stream from rest', l, FRONT)]);
export const LAMP_AT = T5[0] + 1.2;
/** The straight way alone comes first; from the third caption on the lamp is lit again with both ways in place. */
export const nerveAt = (l) => (l < T5[2] - 0.2 ? { s: l < T5[1] ? 0 : l - T5[1], hold: 0.94 } : { s: l - T5[2] + 0.2, hold: null });
const cellsSet = set('ce', (l) => { const { s } = nerveAt(l); const b = beatOf(l, T5); return [ground('ce'), ...nerve('ce', b < 2 && l < T5[2] - 0.2 ? Math.min(s, 1.6) : s), txt('ce-t0', 'light', [CL.lamp + 0.12, CL.y + 1.02, 0], { h: 0.25 }), txt('ce-t1', 'cell', [CL.now, CL.y + 1.12, 0], { h: 0.25, ink: 'gold' }), txt('ce-t2', 'side cell', [-1.02, TOP + 0.2, 0.3], { h: 0.24 })]; },
(l) => { const b = beatOf(l, T5); return [note(b < 3 ? 'our drawing; times stretched' : 'which circuit did it in the rats was not traced', l, [-0.3, -1.88, 1.2])]; });

export const LINES = Object.freeze(['proved in 1970:', '  own brake: no lasting quiet', '  side brake: quiet at last', 'run by us:', '  60, 400 and 1,500 draws', 'assumed:', '  from rest, one delay']);
const testedSet = set('te', (l) => [ground('te'), ...proof('te', [0, -0.35, 0], LINES, { h: 0.215, from: 0, froms: [1, 1, 1, 2, 2, 3, 3], inks: ['gold', 'chalk', 'chalk', 'gold', 'chalk', 'gold', 'chalk'], w: 4.3 })], (l) => [note('quiet means under the line, not nought', l, [0, -1.88, 1.2])]);

// ================================================ choose: the hold =====================================================================
export const HOLD_START = Object.freeze({ stream: 1, delay: 0.2, force: 0.5 });
const dial = (id, label, min, max, step) => Object.freeze({ id, label, min, max, step });
export const DIALS = Object.freeze([dial('stream', 'stream', 0.3, 3, 0.1), dial('delay', 'delay of the side water', 0, 2, 0.1), dial('force', 'force of the brake', 0, 3, 0.1)]);
const holdRun = (st) => V.runOf({ I: st.stream, T: 30, p: { ...V.P, s: st.delay, b: st.force } });
export const EXACT = 0.1; // a turn is one turn if it is within a tenth
export function endOf(st) {
  const r = holdRun(st); const heard = spells(r.X, r.G, r.h); const stops = given(r.p, st.stream) >= st.stream - 1e-9; const quiet = !heard.length || heard.at(-1).to !== null; const path = V.turns(r.A.at(-1));
  return { rings: heard.length > 0, quiet, stops, path, once: stops && Math.abs(path - 1) <= EXACT };
}
export function judge(st) {
  const e = endOf(st);
  if (e.once && e.rings) return { won: true, say: 'One ring, one turn, then stillness, with the stream still running. The cell said now.' };
  if (!e.stops) return { won: false, say: e.quiet ? 'The bell falls quiet, but the wheel creeps on. It needs more brake.' : 'The wheel never stops. The brake given is less than the stream.' };
  if (!e.rings) return { won: false, say: 'It never rings: the brake comes too soon for this stream.' };
  return { won: false, say: e.path > 1 ? 'It rings and stops, but goes round too far. Let the brake come sooner.' : 'It rings and stops, but short of one turn. Let the brake come later.' };
}
export const readout = (st) => { const e = endOf(st); return e.stops ? `${V.num(e.path)} turns, ${e.rings ? 'one ring' : 'no ring'}` : `no end: ${e.quiet ? 'it creeps on' : 'it rings on'}`; };
export const holdLayout = (st, t = 12, now = 0) => [ground('ch'), ...rig('ch', 0, holdRun(st), t, { now })];
/** In the hold the gate opens again and again: a round is 9 units and a rest. */
export const roundAt = (time) => ((((time / 1.4) % 10) + 10) % 10) - 0.6;
const chooseSet = set('ch', (l) => holdLayout(HOLD_START, unitsAt('choose', l), l), (l) => [note('one light board marks the turns', l, FRONT)]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Your waterworks', goal: 'Make the wheel go round exactly once (within a tenth), ring its bell, and stand still while the stream runs on.',
  judge, readout, layout: (state, prev, mixed, time) => (time === undefined ? holdLayout(state) : holdLayout(state, roundAt(time), time)), labels: () => [],
  camera: Object.freeze({ ...pose({ ...VIEW.rig, look: [1.3, -0.5, 0], width: 10.4 }), phone: Object.freeze({ ...PH.rig, look: [-0.2, -0.3, 0] }) }),
});
const codaSet = set('co', (l) => [ground('co'), ...rig('co', 0, RUNS.side(), unitsAt('coda', l), { now: l })]);

export const SETS = Object.freeze({ light: lightSet, own: ownSet, never: neverSet, sixty: sixtySet, side: sideSet, pair: pairSet, lines: linesSet, weak: weakSet, two: twoSet, change: changeSet, cells: cellsSet, tested: testedSet, choose: chooseSet, coda: codaSet });
