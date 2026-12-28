/** Film w08 (book gw): its scenes and its hold, drawn with ./w08-kit.js from the values of ./w08-values.js. */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, proof, race, gateHouse, lane, splash, laneEnd, flume, pier, warp, sheets, paths, levelOf, FL, RT, RC, SH, TINT, colX, rowZ, WP, warpX } from './w08-kit.js';
import { PLAY, T4, T5, T6, VIEW, PH, pose } from './w08-play.js';
import { share } from '../../../../core/gw/fibres.js';
import * as V from './w08-values.js';

export const beatOf = (l, T) => T.reduce((b, t, i) => (l >= t ? i : b), 0);
const ramp = (l, a, b) => clamp01((l - a) / (b - a));
const sceneOf = (id) => PLAY.scenes.find((s) => s.id === id);
const lookAt = (id, b) => sceneOf(id).at[b].look;
const glide = (id, T, l) => { const b = beatOf(l, T); const u = b ? ease(ramp(l, T[b] + 0.3, T[b] + 1.2)) : 1; const p = lookAt(id, Math.max(0, b - 1)); const q = lookAt(id, b); return p.map((v, d) => lerp(v, q[d], u)); };
const note = (text, l, p, from = 0.5) => lab('brk', text, p, { tone: 'note', size: 'xs', alpha: win(l, from, from + 0.5, 40, 41), keep: true, end: 'foot' });
const ground = (id, size = [13, 0.06, 8]) => floor(id, { size, tint: '#2b2926' });
/** Notes stand beside the work on a desktop, clear of the caption; on a phone that point lies just off the picture, so they slide down toward its foot. */
const FRONT = [-1.56, -1.85, 3.15];

/** Seconds of film for one unit of the race. */
export const PACE = 1.6;
export const GATE_AT = T5[1] + 0.2; export const SPLASH_AT = T5[2] + 0.1;
const gateSet = set('ga', (l) => [ground('ga'), ...race('ga', { arrive: V.RAGGED, since: l - GATE_AT, k: PACE, t: l })],
  (l) => [note('one speed in all five channels', l, FRONT)]);
export const tiltAt = (l) => ease(ramp(l, 0.9, 3.2));
const splashSet = set('sp', (l) => [ground('sp'), ...race('sp', { arrive: V.SPLASH, tilt: tiltAt(l), since: l - SPLASH_AT, k: PACE, t: l })],
  (l) => [note('set by hand: water gains only the root of slope', l, FRONT)]);

/** Rats, then cats: how many milliseconds the beads have run. */
const MS = 0.8; export const RAT_AT = T5[1] + 1.8; export const CAT_AT = T5[3] + 0.1;
export const beadsAt = (l) => (l >= CAT_AT - 0.1 ? { ms: Math.max(0, l - CAT_AT) / MS, times: V.CAT_MS, cat: true } : { ms: Math.max(0, l - RAT_AT) / MS, times: V.RAT_MS, cat: false });
const realSet = set('re', (l) => { const b = beatOf(l, T5); const p = beadsAt(l); const end = (i) => RT.x0 + V.RAT[i].mm * RT.mm;
  return [ground('re'), ...paths('re', p), txt('re-who', b === 0 ? 'one time for all lengths?' : p.cat ? 'one speed, as in cats' : 'rats, 1993', [0, TOP + 2.95, 0.3], { h: 0.26, ink: 'gold' }),
    ...(b >= 1 ? V.RAT.map((r, i) => txt(`re-mm${i}`, `${V.num(r.mm, 1)} mm`, [(RT.x0 + end(i)) / 2, RT.y[i] - 0.27, 0.45 * i + 0.1], { h: 0.22 })) : []),
    ...V.RAT.map((r, i) => (p.ms >= p.times[i] ? txt(`re-ms${i}`, `${V.num(p.times[i], 1)} ms`, [end(i) + (i ? -0.12 : 0), RT.y[i] + 0.58, 0.45 * i + 0.1], { h: 0.25, ink: 'gold' }) : null)).filter(Boolean)]; },
(l) => [note(l < CAT_AT ? 'times worked out from measured lengths and speeds' : 'the same two lengths, sent at the one speed of the cats', l, [0, -1.6, 1])]);

/** Two or three flumes side by side, each with its share written at the foot of its jar. */
export const flumeX = (n, i) => (n === 2 ? [-0.95, 0.95][i] : [-1.42, -0.1, 1.38][i]);
export function works(id, { widths, z, want, run = 1, rings = true, names = true }) {
  const n = widths.length; const flow = widths.map((p, i) => p * z[i]); const s = share(flow);
  return [ground(id), pier(id, n === 2 ? 3.4 : 4.3), ...widths.flatMap((p, i) => [...flume(`${id}f${i}`, flumeX(n, i), { p, z: z[i], share: s[i] * run, run, ...(rings ? { want: want[i] } : {}), name: names ? `${p}` : undefined }),
    ...(run >= 0.98 ? [txt(`${id}-share${i}`, V.num(s[i]), [flumeX(n, i), TOP + 0.16, FL.jarZ + FL.jarR + 0.14], { h: 0.24, ink: Math.abs(s[i] - want[i]) < 0.006 ? 'gold' : 'chalk' })] : [])])];
}
const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
/** How far the two gates stand open while the broad one learns more. */
export const wideAt = (l) => mix([0.5, 0.5], V.TWICE.z, ease(ramp(l, T5[3] - 0.1, T5[3] + 1.4)));
const AREA = 'level: a share, not litres';
const NOTE_F = [-2.45, -1.85, 0.65];
const wideSet = set('wi', (l) => works('wi', { widths: V.TWO.widths, z: wideAt(l), want: V.TWO.theta, rings: l >= T5[1] - 0.1 }), (l) => [note(AREA, l, NOTE_F)]);
export const divideAt = (l) => mix(V.TWICE.z, V.FAIR.z, ease(ramp(l, 0.9, T4[1] + 0.8)));
const divideSet = set('di', (l) => works('di', { widths: V.TWO.widths, z: divideAt(l), want: V.TWO.theta }), (l) => [note(l < T4[3] ? AREA : 'argued from physics, not measured', l, NOTE_F)]);
export const pictureAt = (l) => (l < T5[2] - 0.1 ? { z: V.WRONG.z, run: 0 } : l < T5[3] - 0.1 ? { z: V.WRONG.z, run: ease(ramp(l, T5[2] - 0.1, T5[2] + 1.2)) } : { z: mix(V.WRONG.z, V.RIGHT.z, ease(ramp(l, T5[3] - 0.1, T5[3] + 1.4))), run: 1 });
const pictureSet = set('pi', (l) => { const { z, run } = pictureAt(l); const shut = run === 0; const want = V.PICTURE;
  return [...works('pi', { widths: V.WIDTHS, z: shut ? [0, 0, 0].map(() => 1e-9) : z, want, run }), ...(shut ? want.map((w, i) => txt(`pi-want${i}`, V.num(w, 1), [flumeX(3, i), TOP + levelOf(w) + 0.19, FL.jarZ + FL.jarR + 0.14], { h: 0.24, ink: 'gold' })) : [])]; },
(l) => [note(AREA, l, [-1.46, -0.95, 3.1])]);

/** The loom: seconds of film for one unit of time. */
const TICK = 1.6; export const LOOM_AT = T5[2] + 0.3; export const WIRE_AT = T5[3] - 0.2; const SECOND = T5[3] + 0.3;
export const loomTime = (l) => (l < SECOND ? Math.max(0, l - LOOM_AT) / TICK : (l - SECOND) / TICK);
export const crossed = (l) => (l < SECOND ? [] : V.lags().flatMap((t, i) => (t !== null && loomTime(l) >= t ? [i] : [])));
const manySet = set('ma', (l) => { const b = beatOf(l, T5); const lit = crossed(l); const zw = WP.z0 + V.MANY.d * WP.unit; const tag = (i, u) => txt(`ma-t${i}`, V.said(V.lags()[i]), [warpX(i) + u, WP.y + 0.86, zw], { h: 0.25, ink: 'gold' });
  return [ground('ma'), ...warp('ma', { s: loomTime(l), beads: l >= T5[1] - 0.1, wire: l >= WIRE_AT ? 1 : 0, lit }), ...(lit.includes(9) ? [tag(9, 0)] : []), ...(lit.includes(1) ? [tag(1, 0)] : []),
    ...(b >= 1 ? [2, 9].map((i) => txt(`ma-n${i}`, String(i + 1), [warpX(i) + (i === 9 ? -0.38 : -0.3), WP.y + 0.1, WP.z0 + (i + 1) * WP.unit + (i === 9 ? 0 : 0.08)], { h: 0.24 })) : [])]; },
(l) => [note('a thread shorter than 2 never reaches the wire', l, [2.7, 0.85, 3.8])]);

const sheetSet = set('sh', (l) => { const b = beatOf(l, T6); const second = ease(ramp(l, T6[2] - 0.2, T6[2] + 1.2)); const meet = b >= 3; const u = b < 1 ? 0 : b < 3 ? 0.98 * clamp01((l - T6[1]) / 5) : lerp(0, (colX(2) + SH.half + 0.1) / (2 * SH.half + 0.2), ease(ramp(l, T6[3] - 0.1, T6[3] + 1.2)));
  const E = SH.half + 0.6;
  return [ground('sh'), ...sheets('sh', { second, row: b >= 1 ? 4 : null, col: meet ? 2 : null, u, cross: meet && l > T6[3] + 0.9 }),
    ...range(5).map((i) => txt(`sh-r${i}`, String(i + 1), [-E, SH.low + 0.3, rowZ(i) - 0.14], { h: 0.25, ink: b >= 1 && i === 4 ? 'gold' : 'chalk' })), ...(second > 0.9 ? range(5).map((i) => txt(`sh-c${i}`, String(i + 1), [colX(i), SH.up + 0.24, -E + 0.28], { h: 0.25, ink: meet && i === 2 ? 'gold' : 'chalk' })) : [])]; },
(l) => { const b = beatOf(l, T6); return [note(b < 4 ? 'lower strips: this finger; upper: the next' : 'a likeness: we did not test it on any brain', l, [3.4, -1.85, 0.05])]; });

export const LINES = Object.freeze(['proved:', '  length / (k x length) = 1/k', 'run by us:', '  divided gives 0.5 0.3 0.2', '  multiplied does not', 'assumed:', '  speed follows length']);
export const SLATE = Object.freeze([1.75, -0.45, 0.1]); export const jarX = (i) => -3.75 + 1.22 * i;
const testedSet = set('te', (l) => { const b = beatOf(l, T5); const c = V.crowdRun(); const s = b >= 3 ? mix(c.divided.receivers, c.multiplied.receivers, ease(ramp(l, T5[3], T5[3] + 1))) : c.divided.receivers; const r = FL.jarR;
  return [ground('te'), ...proof('te-slate', [...SLATE], LINES, { h: 0.19, from: 0, froms: [1, 1, 2, 2, 3, 4, 4], inks: ['gold', 'chalk', 'gold', 'chalk', 'chalk', 'gold', 'chalk'], w: 4.1 }),
    ...s.flatMap((v, i) => [{ id: `te${i}-jar`, kind: 'lathe', material: 'glass', channel: 2, tint: '#7d95a0', pos: [jarX(i), TOP, 0.3], g: 80, profile: [[0, 0], [r, 0], [r, FL.jarH], [r * 1.04, FL.jarH + 0.02], [r * 0.96, FL.jarH + 0.03], [r * 0.95, 0.04], [0, 0.04]] },
      { id: `te${i}-fill`, kind: 'lathe', material: 'wax', channel: 2, tint: TINT.water, pos: [jarX(i), TOP + 0.045, 0.3], g: 90, profile: [[0, 0], [r * 0.92, 0], [r * 0.92, levelOf(v) - 0.045], [0, levelOf(v) - 0.045]] },
      { id: `te${i}-ring`, kind: 'ring', material: 'brass', channel: 1, pos: [jarX(i), TOP + levelOf(V.PICTURE[i]), 0.3], rot: [Math.PI / 2, 0, 0], radius: r * 1.035, thick: 0.014, g: 40 },
      txt(`te-v${i}`, V.num(v, 3), [jarX(i), TOP + FL.jarH + 0.3, 0.35], { h: 0.27, ink: b >= 3 ? 'chalk' : 'gold' })])]; },
(l) => [note('a run tests one case, a proof covers all', l, [glide('tested', T5, l)[0], TOP - 0.02, 0.9])]);

export const CODA_AT = 1.0;
const codaSet = set('co', (l) => [ground('co'), ...race('co', { arrive: V.SPLASH, tilt: 1, since: l - CODA_AT, k: PACE, t: l, labels: false })]);

// ================================================ choose: the hold =====================================================================
/** Three channels: length, width; the first is fixed at speed 1 and opening 1, so it arrives after 2 and lets 1 through. */
export const YOURS = Object.freeze({ lengths: Object.freeze([2, 3, 5]), widths: Object.freeze([1, 2, 5]), x: Object.freeze([-1.5, -0.35, 1.2]), w: Object.freeze([0.17, 0.34, 0.85]) });
export const HOLD_START = Object.freeze({ v2: 1, v3: 1, g2: 1, g3: 1 });
const dial = (id, label, min, max, step) => Object.freeze({ id, label, min, max, step });
export const DIALS = Object.freeze([dial('v2', 'speed, middle channel', 0.5, 4, 0.5), dial('v3', 'speed, long channel', 0.5, 4, 0.5), dial('g2', 'gate, middle channel', 0.1, 1.5, 0.1), dial('g3', 'gate, long channel', 0.1, 1.5, 0.1)]);
export function endOf(st) {
  const speeds = [1, st.v2, st.v3]; const open = [1, st.g2, st.g3]; const arrive = YOURS.lengths.map((L, i) => L / speeds[i]); const shares = share(YOURS.widths.map((p, i) => p * open[i]));
  return { speeds, open, arrive, shares, time: Math.max(...arrive) - Math.min(...arrive) < 1e-9, size: Math.max(...shares) - Math.min(...shares) < 1e-9 };
}
export function judge(st) {
  const e = endOf(st);
  if (e.time && e.size) return { won: true, say: 'One splash, and three equal jars. Each speed goes with the length, each gate with one over the width.' };
  if (e.time) return { won: false, say: 'They arrive together. Now the jars: the broad channels still give too much or too little.' };
  if (e.size) return { won: false, say: 'The jars are equal. Now the speeds: they do not yet arrive together.' };
  const late = e.arrive.indexOf(Math.max(...e.arrive)); return { won: false, say: `The ${['short', 'middle', 'long'][late]} channel is the last to arrive. Speeds first, then the gates.` };
}
export const readout = (st) => { const e = endOf(st); return `arrive ${e.arrive.map((v) => V.said(v)).join(' ')}; shares ${e.shares.map((v) => V.num(v)).join(' ')}`; };
/** The three channels `since` units after the gate rose; without a time, long after. */
export function holdLayout(st, since = 99, t = 0) {
  const e = endOf(st); const r = 0.42;
  return [ground('ch'), ...gateHouse('chg', ease(clamp01(since / 0.3))), ...YOURS.lengths.flatMap((L, i) => {
    const x = YOURS.x[i]; const w = YOURS.w[i]; const id = `chl${i}`; const age = since - e.arrive[i]; const q = laneEnd(L, 0); const z = q.z + r + 0.05; const tall = q.y - TOP - 0.12; const lv = Math.max(0.05, tall * 0.94 * Math.min(1, e.shares[i] * 1.25) * clamp01(age / 0.8)); const o = 0.1 * e.open[i];
    const ex = (n, material, tint, pos, a, b, d) => ({ id: `${id}-${n}`, kind: 'extrude', material, channel: 1, tint, pos, outline: [[-a / 2, 0], [a / 2, 0], [a / 2, b], [-a / 2, b]], depth: d, bevel: 0.004, g: 24 });
    return [...lane(id, x, L, { front: since > 0 ? clamp01(since / e.arrive[i]) : 0, flow: since * e.speeds[i] * RC.unit, t, w }),
      ex('gate', 'iron', TINT.iron, [x, q.y + 0.035 + o, q.z + 0.03], w + 0.04, 0.24, 0.035),
      { id: `${id}-jar`, kind: 'lathe', material: 'glass', channel: 2, tint: '#7d95a0', pos: [x, TOP, z], g: 80, profile: [[0, 0], [r, 0], [r, tall], [r * 1.05, tall + 0.03], [r * 0.95, tall + 0.03], [r * 0.95, 0.04], [0, 0.04]] },
      ...(lv > 0.07 ? [{ id: `${id}-fill`, kind: 'lathe', material: 'wax', channel: 2, tint: TINT.water, pos: [x, TOP + 0.045, z], g: 90, profile: [[0, 0], [r * 0.92, 0], [r * 0.92, lv - 0.045], [0, lv - 0.045]] }] : []),
      { id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 1, pos: [x, TOP + tall * 0.94 * 1.25 / 3, z], rot: [Math.PI / 2, 0, 0], radius: r * 1.04, thick: 0.02, g: 40 },
      ...splash(id, x, L, age * 1.2, { r }),
      ...(age > 0 ? [txt(`ch-t${i}`, V.said(e.arrive[i]), [x, q.y + 0.72, z + 0.1], { h: 0.3, ink: e.time ? 'gold' : 'chalk' })] : [])];
  })];
}
/** In the hold the gate opens again and again: a round lasts until the last water is in, and a rest. */
export const roundAt = (st, time) => { const long = Math.max(...endOf(st).arrive) + 4; return (((time * 1.1) % long) + long) % long; };
const chooseSet = set('ch', (l) => holdLayout(HOLD_START, l - 1.6, l), (l) => [note('speeds are set by hand; a ring marks one third', l, FRONT)]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Your waterworks', goal: 'Lengths 2, 3, 5; widths 1, 2, 5. First make all three arrive together, then make the three jars equal.',
  judge, readout, layout: (state, prev, mixed, time) => (time === undefined ? holdLayout(state) : holdLayout(state, roundAt(state, time), time)), labels: () => [],
  camera: Object.freeze({ ...pose({ ...VIEW.race, look: [1.9, -1.0, 0], width: 14.4 }), phone: Object.freeze({ ...PH.race, look: [0.25, -0.4, 0] }) }),
});

export const SETS = Object.freeze({ gate: gateSet, splash: splashSet, real: realSet, wide: wideSet, divide: divideSet, picture: pictureSet, many: manySet, sheet: sheetSet, tested: testedSet, choose: chooseSet, coda: codaSet });
