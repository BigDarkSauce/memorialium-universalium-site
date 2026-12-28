/** Film w01 (book gw): the scenes `silence` to `clocks` and the hold `choose`, from the values of ./w01-values.js. */
import * as L from '../../../../core/gw/laws.js';
import { fmt } from '../../../../core/cmrb/round.js';
import { set, lab, win, clamp01, floor, txt, TOP, bar, slab, hourglass, figure, shower, terrace, placeOf, TERRACE, TINT } from './w01-kit.js';
import { T5, T6, VIEW, pose } from './w01-play.js';
import { beatOf, pull, tick, small, word, wordsAt, NAME4 } from './w01-sets.js';
import * as V from './w01-values.js';

/** Units of time gone at local time l, when the forty run from a to b. */
export const unitsAt = (l, a, b) => V.T * clamp01((tick(l) - a) / (b - a));
/** The middle of the terrace's face, between the words of the two rear bridges. */
const MID = Object.freeze([TERRACE.x, TOP + TERRACE.h - 0.2, TERRACE.z + 0.56]);
const clock = (u) => `${Math.round(u)} units`;

/** The four bridges after u units held at (s, x), each by its own paper's law. */
export const fourKept = (s, x, u) => V.FOUR.map((f) => V.keptIn(f.law, s, x, u));
function fourScene(id, l, { s, lit, wet, from, to }) {
  const u = unitsAt(l, from, to); const kept = fourKept(s, 0, u); const on = s ? win(l, 0.6, 1.0, to, to + 0.4) : 0; const run = l > from && l < to;
  return [
    floor(`${id}-floor`), terrace(id),
    ...V.FOUR.flatMap((f, i) => [...small(id, i, { kept: kept[i], s: s * on, x: 0, t: l }), ...(run ? shower(`${id}w${i}`, placeOf(i), l, wet[i]) : [])]),
    ...V.FOUR.map((f, i) => word(id, i, `${NAME4[i]} ${fmt(kept[i], 3)}`, lit.includes(i))),
    txt(`${id}-time`, clock(u), MID, { h: 0.23, ink: 'gold' }),
  ];
}
const silenceSet = set('si', (l) => fourScene('si', l, { s: 0, from: 1.2, to: 4.4, wet: [1, 1, 0, 0], lit: [[], [1], [2], [0], [0, 1]][beatOf(l, T5)] }));
const leftSet = set('le', (l) => fourScene('le', l, { s: L.BASE.level, from: 1.2, to: 4.4, wet: [0.5, 1, 0.5, 0], lit: [[], [2], [1], [1, 2], [1, 2]][beatOf(l, T5)] }));

// ---- a gauge: beams on two trestles; the length of a beam is a value ----------------------------------------------------------------
const GX = Object.freeze({ x0: TERRACE.x - 2.4, w: 4.8, z: 0.55 });
/** Beams laid end to end along the gauge: parts [{ v, tint }] as shares of its whole length. */
export function gauge(id, y, parts, o = {}) {
  let x = GX.x0; const out = [];
  parts.forEach((p, i) => { const w = GX.w * p.v; if (w > 0.02) out.push(slab(`${id}-beam${i}`, 'wood', [x + w / 2, y, GX.z], [w, 0.17, 0.16], { tint: p.tint, g: 60, ...o })); x += w; });
  return out;
}
const trestles = (id, y) => [0.02, 0.98].map((u, i) => slab(`${id}-leg${i}`, 'stone', [GX.x0 + GX.w * u, (TOP + y) / 2, GX.z - 0.2], [0.12, y - TOP, 0.2], { tint: '#6a645c', g: 24 }));
const rail = (id, y, i) => bar(`${id}-rail${i}`, [GX.x0 - 0.05, y - 0.12, GX.z - 0.06], [GX.x0 + GX.w + 0.05, y - 0.12, GX.z - 0.06], 'iron', 0.025, { tint: '#8f8a80', g: 30 });

// ================================================ half: one number, two laws ==========================================================
/** The two laws' traces at local time l: a run at half strength, then, from the fourth caption, a new one at full strength. */
export function halfAt(l) {
  const full = l >= T5[3]; const u = full ? unitsAt(l, T5[3] + 0.4, T5[3] + 1.6) : unitsAt(l, 1.0, 4.4); const s = full ? 1 : 0.5;
  return { full, s, u, z: [V.heldFrom([0, 0, 1], s, u), V.heldFrom([0, 1, 0], s, u)] };
}
const HY = [TOP + 1.05, TOP + 0.42];
const halfSet = set('ha', (l) => {
  const h = halfAt(l); const run = h.u > 0 && h.u < V.T; const wet = h.full ? [0, 1] : [0.5, 0.5];
  return [
    floor('ha-floor'), terrace('ha'),
    ...[0, 1].flatMap((i) => [...small('ha', i, { kept: h.z[i] / V.START, s: h.s, x: 0, t: l }), ...(run ? shower(`haw${i}`, placeOf(i), l, wet[i]) : [])]),
    ...['1964', 'gated'].map((n, i) => txt(`ha-name${i}`, n, wordsAt(i), { h: 0.23, ink: 'chalk' })),
    txt('ha-time', `${h.full ? 'full' : 'half'}, ${clock(h.u)}`, MID, { h: 0.23, ink: 'gold' }),
    ...trestles('hg', HY[0]), ...HY.map((y, i) => rail('hg', y, i)), ...HY.flatMap((y, i) => gauge(`hg-${i}`, y, [{ v: h.z[i], tint: i ? TINT.right : TINT.left }]).map((p) => ({ ...p, id: `hg-${i}${p.id.split('-').at(-1)}` }))),
    ...HY.map((y, i) => txt(`ha-num${i}`, `${['1964', 'gated'][i]} ${fmt(h.z[i], 3)}`, [GX.x0 + GX.w - 0.05, y + 0.14, GX.z + 0.12], { h: 0.22, align: 'right', ink: 'gold' })),
  ];
});

// ================================================ share: what silence leaves alone ======================================================
export const pairNow = (l) => V.pairAt(unitsAt(l, T5[2] - 0.6, T5[2] + 1.6));
const shareSet = set('sh', (l) => {
  const [z, y] = pairNow(l); const u = unitsAt(l, T5[2] - 0.6, T5[2] + 1.6); const q = L.share([z, y]); const run = u > 0 && u < V.T; const s = pull(l, 0.8, 3.6);
  return [
    floor('sh-floor'), terrace('sh'),
    ...[z, y].flatMap((v, i) => [...small('sh', i, { kept: v, s, x: 0, t: l }), ...(run ? shower(`shw${i}`, placeOf(i), l, 1) : [])]),
    ...[z, y].map((v, i) => txt(`sh-name${i}`, `${['taught', 'weak'][i]} ${fmt(v, 3)}`, wordsAt(i), { h: 0.23, ink: i ? 'chalk' : 'gold' })),
    txt('sh-time', clock(u), MID, { h: 0.23, ink: 'gold' }),
    ...trestles('sg', HY[1]), rail('sg', HY[1], 0), ...gauge('sg', HY[1], [{ v: q, tint: TINT.left }, { v: 1 - q, tint: TINT.right }]),
    txt('sh-share', `share ${fmt(q, 2)}`, [TERRACE.x, HY[1] + 0.36, GX.z], { h: 0.24, ink: 'gold' }),
  ];
});

// ================================================ choose: the hold ======================================================================
export const START = Object.freeze({ left: 1, right: 1, none: 1 });
export const DIALS = Object.freeze([['left', 'rain on the left hand alone'], ['right', 'rain on the right hand alone'], ['none', 'rain when nobody pulls']]
  .map(([id, label]) => Object.freeze({ id, label, min: 0, max: 1, step: 0.5 })));
const KNOWN = Object.freeze({ first: 'the first law of 1964', free: 'free fading, as in 1967', gated: 'gated fading, as in 1970', never: 'a trace that never fades, as in 1969' });
export const lawName = (st) => { const w = V.workOf(st); return w ? KNOWN[w.id] : null; };
export function judge(st) {
  const w = V.workOf(st); const kept = V.holdKept(st);
  if (w?.id === 'gated') return { won: true, say: `This is ${KNOWN.gated}: silence keeps ${fmt(kept[2], 3)}, a question alone keeps ${fmt(kept[0], 3)}.` };
  const hint = st.none > 0 ? 'The third bridge still wears in silence.' : st.left < 1 ? 'The left hand alone must wear its bridge fully.' : 'The right hand alone still wears its bridge.';
  return { won: false, say: `${w ? `This is ${KNOWN[w.id]}.` : 'No work of this wave uses these weights.'} ${hint}` };
}
export const readout = (st) => V.holdKept(st).map((k, i) => `${V.MOMENTS[i].name} ${fmt(k, 3)}`).join('; ');
export function holdLayout(st, l = 0) {
  const kept = V.holdKept(st); const rainOf = [st.left, st.right, st.none]; const w = V.workOf(st); const at = placeOf(3).at;
  return [
    floor('ch-floor'), terrace('ch'),
    ...V.MOMENTS.flatMap((m, i) => [...small('ch', i, { kept: kept[i], s: m.s, x: m.x, t: l }), ...shower(`chw${i}`, placeOf(i), l, rainOf[i])]),
    ...V.MOMENTS.map((m, i) => txt(`ch-word${i}`, `${m.name} ${fmt(kept[i], 3)}`, wordsAt(i), { h: 0.22, ink: kept[i] < 1 ? 'gold' : 'chalk' })),
    txt('ch-law', 'whose law?', [at[0], TOP + 0.95, at[2]], { h: 0.23 }), txt('ch-year', w ? w.year : 'none here', [at[0], TOP + 0.5, at[2]], { h: 0.36, ink: 'gold' }),
  ];
}
const chooseSet = set('ch', (l) => holdLayout(START, l));
export const HOLD = Object.freeze({
  id: 'choose', grains: true, // the rain is grains: without this the start's rain would go on falling whatever the dials say
  start: START, dials: DIALS, title: 'Choose the weather',
  goal: 'Set the three weights so that only the left hand alone wears its bridge.',
  judge, readout, layout: (state, prev, mix, time) => holdLayout(state, time ?? 0),
  // On a wide screen the panel stands at the right: the bridges move left, clear of it.
  camera: Object.freeze({ ...pose([VIEW.four.o.look[0] + 1.75, VIEW.four.o.look[1], VIEW.four.o.look[2]], VIEW.four.ow + 2, VIEW.four.elev), phone: VIEW.four.o }),
});

// ================================================ clocks ================================================================================
const CK = Object.freeze({ xs: [-3.0, -1.1], h: 1.7, post: 0.0 });
/** How far the gate is open, and the seconds it has been open: opened with the second caption, shut with the third. */
export const gateAt = (l) => Math.max(win(l, T6[1] + 0.2, T6[1] + 0.8, T6[2] + 0.1, T6[2] + 0.6), win(l, T6[3] + 0.2, T6[3] + 0.8, T6[4] - 0.4, T6[4]));
export const openFor = (l) => { let s = 0; const d = 0.05; for (let t = 0; t < tick(l) - 1e-9; t += d) if (gateAt(t) > 0.5) s += d; return s; };
export const doneAt = (l) => [0.06 + 0.042 * tick(l), 0.06 + 0.042 * openFor(l)];
const clocksSet = set('ck', (l) => {
  const g = gateAt(l); const [a, b] = doneAt(l); const neck = TOP + CK.h / 2; const x = CK.xs[1]; const px = CK.post;
  const one = hourglass('cka', { foot: [CK.xs[0], TOP, 0], height: CK.h, done: a }).pieces;
  const two = hourglass('ckb', { foot: [x, TOP, 0], height: CK.h, done: b }).pieces.filter((p) => g > 0.5 || !/stream/.test(p.id));
  const end = [x + 0.28 + 0.2 * g, neck, 0.0]; const tail = [px + 0.1, neck + 0.14, 0];
  return [
    floor('ck-floor'), ...one, ...two,
    slab('ckb-gate', 'brass', [x + 0.09 + 0.2 * g, neck, 0], [0.38, 0.03, 0.16], { g: 24 }),
    { id: 'ckb-line', kind: 'tubes', material: 'thread', channel: 1, tint: TINT.rope, straight: true, paths: [[end, [px, neck + 0.14, 0], tail]], thick: 0.014, g: 24 },
    { id: 'ckb-post', kind: 'lathe', material: 'wood', channel: 1, tint: TINT.post, pos: [px, TOP, 0], profile: [[0, 0], [0.12, 0], [0.12, 0.05], [0.05, 0.1], [0.045, neck - TOP + 0.08], [0.07, neck - TOP + 0.12], [0, neck - TOP + 0.13]], g: 40 },
    ...figure('ckb', [px + 0.42, TOP, 0], -1, tail, g, 1.25, TINT.left),
    txt('ck-one', 'free', [CK.xs[0], TOP + CK.h + 0.25, 0], { h: 0.24, ink: beatOf(l, T6) === 0 ? 'gold' : 'chalk' }), txt('ck-two', g > 0.5 ? 'gated: open' : 'gated: shut', [x + 0.1, TOP + CK.h + 0.25, 0], { h: 0.24, ink: beatOf(l, T6) > 0 ? 'gold' : 'chalk' }),
  ];
}, (l) => [lab('brk', 'sand runs evenly; a trace fades by shares', [-1.6, TOP + 0.05, 0.9], { tone: 'note', size: 'xs', keep: true, alpha: win(l, 7.6, 8.2, 20, 20.6) })]);

export const SETS2 = { silence: silenceSet, left: leftSet, half: halfSet, share: shareSet, choose: chooseSet, clocks: clocksSet };
