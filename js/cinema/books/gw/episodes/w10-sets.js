/** Film w10 (book gw): its scenes and its hold, drawn with ./w10-kit.js from the values of ./w10-values.js. */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, proof, TINT, land, tally, lamps, heard, net, well, crests, crestsOf, planLength, upTo, pegs, storeys, floorCrests, sheetOfCells, cellAt, CE, longCell, FN, rope } from './w10-kit.js';
import { PLAY, T4, T5, T6, VIEW, PH, pose } from './w10-play.js';
import { lengthOf, orderOf } from '../../../../core/gw/sheet.js';
import * as V from './w10-values.js';

export const beatOf = (l, T) => T.reduce((b, t, i) => (l >= t ? i : b), 0);
const ramp = (l, a, b) => clamp01((l - a) / (b - a));
const note = (text, l, p, id = 'brk') => lab(id, text, p, { tone: 'note', size: 'xs', alpha: win(l, 0.5, 1, 40, 41), keep: true, end: 'foot' });
const ground = (id, size = [13, 0.06, 8]) => floor(id, { size, tint: '#2b2926' });
const down = (line) => line.map(([x, y, z]) => [x, y + TOP, z]);
const FOOT = [0, TOP, 2.84];

// ---- one spring, flat -------------------------------------------------------------------------------------------------------------------
/** Ways a second in a scene, and when its wave leaves the spring. */
export const PACE = Object.freeze({ order: 1.12, cross: 1.18, lift: 1.33, floor: 1.75, hold: 1.3 });
export const START = Object.freeze({ order: T5[2] + 0.1, cross: T5[1] + 0.3, lift: T5[1] + 1.5, floor: [T5[1] + 1.2, T5[2] + 1.2, T5[3] + 0.9] });
const LINE = Object.freeze({ loop: V.LINES.loop.map(down), cross: V.LINES.cross.map(down) });
const scaled = (calls) => calls.map((c) => ({ port: c.port, at: c.at * V.K }));
export const wayAt = (id, l) => (l - START[id]) * PACE[id];
function flatPlan(id, plan, t, now) {
  const calls = scaled(V.RUNS[plan].calls); return [...land(id), ...net(id, LINE[plan].map((line, i) => ({ id: `c${i}`, line }))), ...well(`${id}-c0`, plan === 'loop' ? [0, -1 / 3] : [0, -2]), ...lamps(id, calls.map((c) => ({ ...c, at: c.at / PACE.order })), t / PACE.order), ...tally(id, [heard(calls, t)], { n: 8 }), ...crests(id, crestsOf(V.RUNS[plan].runs, LINE[plan], t), now)];
}
const orderSet = set('or', (l) => flatPlan('or', 'loop', wayAt('order', l), l), (l) => [note('every wave runs at one speed', l, FOOT)]);
const crossSet = set('cr', (l) => flatPlan('cr', 'cross', wayAt('cross', l), l), (l) => [note('at a fork the whole wave goes down each branch', l, FOOT)]);
const chanceSet = set('cn', (l) => [ground('cn'), ...pegs('cn', l >= T4[2] - 0.2 ? V.KEPT : 0)], (l) => [note('each length changed by up to 40 in 100', l, [0, TOP, 0.3])]);

// ---- two springs -------------------------------------------------------------------------------------------------------------------------
const OLD = Object.freeze({ J: down(V.FIRST.J), K: down(V.FIRST.K), M: down(V.FIRST.M) });
const NEW = Object.freeze(Object.fromEntries(Object.entries(V.second({ place: V.SPRING.B[0] })).map(([p, l]) => [p, down(l)])));
const dug = (line, u) => (u >= 1 ? line : u <= 0.02 ? [line[0], line[0]] : upTo(line, u * planLength(line)));
/** How far the sixth canal can be dug: to the bank of the old canal to K. */
export const SHUT = (() => { const l = NEW.M; let s = 0; for (let i = 1; i < l.length; i += 1) { if (l[i][0] > -0.14) break; s += lengthOf([l[i - 1], l[i]]); } return s; })();
const twoSet = set('tw', (l) => {
  const a = ease(ramp(l, T5[1] - 0.2, T5[1] + 1.1)); const b = ease(ramp(l, T5[2] - 0.1, T5[2] + 1.2)); const c = ease(ramp(l, T5[3] - 0.2, T5[3] + 0.9));
  const canals = [...(a > 0.02 ? ['J', 'K', 'M'].map((p) => ({ id: `a-${p}`, of: true, line: dug(OLD[p], a) })) : []), ...(b > 0.02 ? ['J', 'K'].map((p) => ({ id: `b-${p}`, of: true, line: dug(NEW[p], b), tint: TINT.teal })) : []), ...(c > 0.05 ? [{ id: 'b-M', of: true, line: upTo(NEW.M, c * SHUT), tint: TINT.teal }] : [])];
  const stop = NEW.M; const rest = upTo([...stop].reverse(), planLength(stop) - SHUT - 0.42); const stakes = range(7).map((i) => { const L = planLength(rest); const p = upTo(rest, (L * (i + 0.5)) / 7).at(-1); return p; });
  return [...land('tw'), ...well('tw-a', V.SPRING.A), ...(l >= T5[2] - 0.5 ? well('tw-b', V.SPRING.B, { tint: '#9ff0d6', r: 0.2 }) : []), ...net('tw', canals), ...lamps('tw', [], 0),
    ...(l >= T5[3] ? [...stakes.map((p, i) => ({ id: `tw-stake${i}`, kind: 'lathe', material: 'wood', channel: 3, tint: TINT.red, pos: [p[0], TOP, p[2]], g: 14, profile: [[0, 0], [0.04, 0], [0.04, 0.2], [0, 0.26]] })), { id: 'tw-cord', kind: 'tubes', material: 'thread', channel: 3, tint: TINT.red, straight: true, thick: 0.016, g: 30, paths: [stakes.map((p) => [p[0], TOP + 0.17, p[2]])] }] : [])];
}, (l) => [note('the second spring and its proof are our addition', l, FOOT)]);

// ---- the aqueduct ------------------------------------------------------------------------------------------------------------------------
const CALLS = scaled(V.RUNS.lift.calls);
export const upAt = (l) => ease(ramp(l, T5[1] - 0.2, T5[1] + 1.3));
/** The three ways, M's built out as far as u (0 to 1) along its piers; the first stretch is one canal for all. */
export function lifted(id, u, t, now) {
  const line = Object.fromEntries(['M', 'K', 'J'].map((p) => [p, down(V.raised(p))]));
  const from = (p, way) => { const l = line[p]; const L = planLength(l); return upTo([...l].reverse(), L - way * V.K).reverse(); };
  const top = u >= 1 ? line.M : upTo(line.M, Math.max(155 * V.K, u * planLength(line.M)));
  return [...land(id), ...net(id, [{ id: 'm', line: top, iron: true }, { id: 'k', line: from('K', 60) }, { id: 'j', line: from('J', 155) }]), ...ramps(`${id}-k`, from('K', 60)), ...ramps(`${id}-j`, from('J', 155)), ...well(`${id}-m`, [0, -2], { h: V.HIGH }), ...lamps(id, CALLS.map((c) => ({ ...c, at: c.at / PACE.lift })), t / PACE.lift), ...tally(id, [heard(CALLS, t)], { n: 3 }),
    ...crests(id, t < 0 ? [] : ['M', 'K', 'J'].filter((p, i) => t < planLength(line[p]) && (i === 0 || t > (p === 'K' ? 60 : 155) * V.K)).map((p) => ({ line: line[p], s: t })), now)];
}
/** Blocks of stone under a canal that comes down. */
function ramps(id, line) { return range(5).flatMap((k) => { const p = upTo(line, 0.16 + 0.24 * k).at(-1); const h = p[1] - TOP - 0.03; return h < 0.08 ? [] : [{ id: `${id}-block${k}`, kind: 'lathe', material: 'stone', channel: 1, tint: TINT.stone, pos: [p[0], TOP, p[2]], g: 24, profile: [[0, 0], [0.1, 0], [0.08, h], [0, h]] }]; }); }
const liftSet = set('li', (l) => lifted('li', upAt(l), wayAt('lift', l), l), (l) => [note('a signal needs no slope, real water does', l, FOOT)]);

// ---- the floor ---------------------------------------------------------------------------------------------------------------------------
export const floorAt = (l, r) => (l - START.floor[r]) * PACE.floor;
const rowsHeard = (l) => range(3).map((r) => heard(V.FLOOR_CALLS[r], floorAt(l, r)));
const floorLamps = (id, l) => lamps(id, range(3).flatMap((r) => V.FLOOR_CALLS[r].map((c) => ({ port: c.port, at: START.floor[r] + c.at / PACE.floor }))), l);
const floorSet = set('fl', (l) => { const grow = 1 + ease(ramp(l, 0.2, 1.2)) + ease(ramp(l, T5[1] + 0.1, T5[1] + 0.9)); return [...land('fl'), ...storeys('fl', grow), ...floorLamps('fl', l), ...tally('fl', rowsHeard(l), { n: 3, h: 0.3, z: -3.0 }), ...crests('fl', range(3).flatMap((r) => floorCrests(r, floorAt(l, r))), l)]; },
  (l) => [note('one row of the slate for each spring', l, FOOT)]);

// ---- cells -------------------------------------------------------------------------------------------------------------------------------
export const CELL_ROUND = 8.6;
export const cellNow = (l) => (l < T5[0] + 0.6 ? -1 : ((l - T5[0] - 0.6) % CELL_ROUND) * 0.62);
const cellsSet = set('ce', (l) => { const now = cellNow(l); return [ground('ce'), ...sheetOfCells('ce', now), ...CE.names.map((n, k) => txt(`ce-n${k}`, n, [CE.xs[k] + 0.26, TOP + 0.24, 0.3], { h: 0.32, ink: now > cellAt(k) && now < cellAt(k) + 0.6 ? 'gold' : 'chalk' }))]; },
  (l) => [note(l < T5[3] ? 'the author argued from drawings, not a theorem' : 'real layers have other reasons too', l, [0, TOP, 0.75])]);
export const grownAt = (l) => ease(ramp(l, T6[3] - 0.1, T6[3] + 1.4));
const fanSet = set('fa', (l) => [ground('fa'), ...longCell('fa', grownAt(l), ease(ramp(l, T6[1], T6[1] + 1.1))), ...(l >= T6[1] ? [txt('fa-far', 'far', [FN.x - 0.02, TOP + FN.y0 + 6 * FN.gap + 0.36, 0], { h: 0.26 }), txt('fa-arr', 'what arrives', [1.15, TOP + FN.y0 + 6 * FN.gap + 0.36, 0], { h: 0.26, ink: 'gold' })] : [])],
  (l) => [note(l < T6[5] ? 'each step down leaves 78 of 100, our number' : 'measured in cells of the hippocampus', l, [0, TOP, 0.3])]);
export const LINES = Object.freeze(['proved:', '  six canals: one must cross', 'run by us:', '  2,000 plans, 34 in 100', 'assumed:', '  one speed, whole waves', 'argued in 1964:', '  a sheet needs layers']);
const testedSet = set('te', (l) => [ground('te'), ...proof('te', [0, -0.35, 0], LINES, { h: 0.215, from: 0, froms: [1, 1, 2, 2, 3, 3, 3, 3], inks: ['gold', 'chalk', 'gold', 'chalk', 'gold', 'chalk', 'gold', 'chalk'], w: 4.3 })], (l) => [note('one order alone does fit on flat land', l, [0, TOP, 0.9])]);

// ================================================ choose: the hold =====================================================================
export const HOLD_START = Object.freeze({ place: 0.45, more: 0, bridge: 0 });
const dial = (id, label, min, max, step) => Object.freeze({ id, label, min, max, step });
export const DIALS = Object.freeze([dial('place', 'place of the spring', -0.75, 0.75, 0.3), dial('more', 'M\'s canal longer by', 0, 1.5, 0.25), dial('bridge', 'bridges', 0, 1, 1)]);
const round2 = (v) => Math.round(v * 100) / 100;
const callsAt = (st) => V.callsOf({ place: round2(st.place), more: round2(st.more), bridge: Math.round(st.bridge) });
export const readout = (st) => orderOf(callsAt(st).calls);
export function judge(st) {
  const { calls } = callsAt(st); const o = orderOf(calls);
  if (o === 'K J M') return { won: true, say: 'K, J, M, once each. The bridge took the crossing out, and length did the rest.' };
  if (calls.length > 3) { const twice = ['K', 'J', 'M'].filter((p) => calls.filter((c) => c.port === p).length > 1); return { won: false, say: `${twice.join(' and ')} ${twice.length > 1 ? 'are' : 'is'} called more than once: canals still cross on one level.` }; }
  return { won: false, say: `Once each, but in the order ${o.split(' ').join(', ')}. ${o === 'K M J' ? 'Let M come later.' : 'Try another place or length.'}` };
}
export function holdLayout(st, t = 99, now = 0) {
  const q = { place: round2(st.place), more: round2(st.more), bridge: Math.round(st.bridge) }; const mine = V.second(q); const { calls, runs } = V.callsOf(q); const all = [...['J', 'K', 'M'].map((p) => down(mine[p])), ...['J', 'K', 'M'].map((p) => OLD[p])];
  const canals = all.map((line, i) => ({ id: `${i < 3 ? 'b' : 'a'}-${'JKM'[i % 3]}`, of: true, line, ...(i < 3 ? { tint: TINT.teal, iron: q.bridge === 1 } : {}) }));
  return [...land('ch'), ...net('ch', canals), ...well('ch-a', V.SPRING.A), ...well('ch-b', [q.place, V.SPRING.z], { h: q.bridge ? V.BRIDGE : 0, r: 0.13, tint: '#9ff0d6' }), ...lamps('ch', calls, t), ...tally('ch', [heard(calls, t).slice(0, 8)], { n: 8 }),
    ...crests('ch', runs.filter((r) => t >= r.from && t < r.to).map((r) => ({ line: all[r.canal], s: r.s + t - r.from })), now)];
}
/** In the hold the wave runs again and again, with a rest after each. */
export const roundAt = (time) => (((time * PACE.hold) % 8.5) + 8.5) % 8.5 - 0.5;
const chooseSet = set('ch', (l) => holdLayout(HOLD_START, l < T4[0] + 0.4 ? -1 : roundAt(l), l), (l) => [note('the old canals lie as they were dug', l, FOOT)]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Your canals', goal: 'Let the wave of the second spring call K, then J, then M, each lamp once.',
  judge, readout, layout: (state, prev, mixed, time) => (time === undefined ? holdLayout(state) : holdLayout(state, roundAt(time), time)), labels: () => [],
  camera: Object.freeze({ ...pose({ ...VIEW.land, look: [1.9, -1.85, 0.75], width: 13.2 }), phone: Object.freeze({ look: [0, -1.75, -1.0], span: 6.5 }) }),
});
const codaSet = set('co', (l) => { const at = (r) => (l - 0.8 - r * 3.4) * PACE.floor; return [...land('co'), ...storeys('co', 3), ...lamps('co', range(3).flatMap((r) => V.FLOOR_CALLS[r].map((c) => ({ port: c.port, at: 0.8 + r * 3.4 + c.at / PACE.floor }))), l), ...crests('co', range(3).flatMap((r) => floorCrests(r, at(r))), l), ...(l >= T4[2] - 0.3 ? rope('co') : [])]; });

export const SETS = Object.freeze({ order: orderSet, cross: crossSet, chance: chanceSet, two: twoSet, lift: liftSet, floor: floorSet, cells: cellsSet, fan: fanSet, tested: testedSet, choose: chooseSet, coda: codaSet });
