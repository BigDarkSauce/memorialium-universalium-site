/**
 * Film w06 (book gw): the things it draws, on the kit of w01 (read only). Built as the real thing is (sources in the film's credit):
 * - a suspended footbridge in many spans: pairs of round posts standing in the lake bed, a cross log on every pair as the saddle that
 *   carries the ropes, two deck ropes and two hand ropes hanging between them in parabolas, side ropes from hand rope to deck, planks
 *   laid across the deck ropes with gaps between, and a stone bank at each end where the ropes are anchored;
 * - floats: blown glass balls strung on a line, as fishing nets carry. Each float is one rival of the span it hangs from;
 * - a lake: one level of water over the whole bed.
 * How low a span hangs is its weakness: depth = SLACK + gain x (strongest - this one), so differences are enlarged by `gain`.
 * A float for the word d places later hangs at the height the trace of its own word still has when that word comes; the water stands at
 * the threshold on the same scale. So a float is afloat exactly when its overlap is nought.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, slab, bar, proof } from './w01-kit.js';
import { balance, jar } from '../../../../core/cinema/props.js';
import { heightFor, peakOf, overlaps, weakest, S70 } from '../../../../core/gw/list.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, slab, bar, proof, balance, jar };
export const TINT = Object.freeze({ plank: '#b88a55', weak: '#e2502e', post: '#7a5530', rope: '#d9b877', stone: '#8b857b', past: '#4fa3e0', future: '#f09a2c' });
/** Measures: w a span, deck the height of the deck at a post, bed where a trace of nought hangs, high the height of a whole trace. */
export const BR = Object.freeze({ w: 0.95, z: 0.27, deck: TOP + 2.8, bed: TOP + 0.14, high: 1.25, rail: 0.34, post: 0.44, slack: 0.07, most: 0.92, planks: 8, bank: 0.85 });
export const waterY = (G, o = S70) => BR.bed + (BR.high * G) / peakOf(o);

/** How far a difference is stretched: as far as fills the picture, but no farther than `cap`. */
export const CAP = 200 * BR.w;
export function gainFor(y, cap = CAP) { const r = Math.max(...y) - Math.min(...y); return Math.min(cap, r > 0 ? BR.most / r : cap); }
/** The enlargement a viewer is told: at 1 a strength of one would be as long as a span is wide. */
export const enlarged = (gain) => gain / BR.w;
export const depths = (y, gain) => { const top = Math.max(...y); return y.map((v) => BR.slack + gain * (top - v)); };
/** Where the posts of a bridge of n spans stand, its middle at cx. */
export const postX = (n, cx = 0) => range(n + 1).map((i) => cx + (i - n / 2) * BR.w);
export const midX = (n, i, cx = 0) => cx + (i - (n + 1) / 2) * BR.w; // of span i, counted from 1

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const HANGS = 'a hanging rope sags in a smooth curve';

/** The planks of one span: one toothed ribbon, plank by plank, along the parabola from post to post. */
function ribbon(depth) {
  const y = (u) => -4 * depth * u * (1 - u); const n = BR.planks; const top = []; const gap = 0.14;
  for (let k = 0; k < n; k += 1) { const a = (k + gap / 2) / n; const b = (k + 1 - gap / 2) / n; top.push([a, y(a) + 0.012], [a, y(a) + 0.052], [b, y(b) + 0.052], [b, y(b) + 0.012]); }
  const low = range(n + 1).map((k) => { const u = 1 - k / n; return [u, y(u) - 0.008]; });
  return [...top, ...low].map(([u, v]) => [(u - 0.5) * (BR.w - 0.07), v]);
}
/**
 * The bridge: y the strengths of its links. o: { cx, cap, gain, weak (mark the weakest, default true), letters, m: from/to/alpha }.
 */
export function bridge(id, y, o = {}) {
  const n = y.length; const cx = o.cx ?? 0; const X = postX(n, cx); const D = depths(y, o.gain ?? gainFor(y, o.cap)); const m = sh(o); const T = BR.deck; const at = o.weak === false ? [] : weakest(y).ties;
  const line = (z, lift) => X.slice(0, -1).flatMap((x0, i) => range(8).map((k) => { const u = k / 8; return [x0 + u * BR.w, T + lift - 4 * D[i] * u * (1 - u), z]; })).concat([[X[n], T + lift, z]]);
  const ends = (z, lift) => [[X[0] - BR.bank * 0.7, T + 0.06, z], ...line(z, lift), [X[n] + BR.bank * 0.7, T + 0.06, z]]; const bw = BR.bank; const bh = T - TOP - 0.02;
  return [
    ...[0, 1].map((e) => { const s = e ? 1 : -1; const x = (e ? X[n] : X[0]) + s * (0.1 + bw / 2); const O = [[-s * bw / 2, 0], [-s * bw / 2, bh], [s * bw / 2, bh], [s * bw * 0.55, bh * 0.6], [s * bw * 0.5, bh * 0.3], [s * bw * 0.65, 0]];
      return { id: `${id}-bank${e}`, kind: 'extrude', material: 'stone', channel: 1, tint: TINT.stone, pos: [x, TOP, 0], depth: 1.1, bevel: 0.02, g: 120, outline: s < 0 ? [...O].reverse() : O, ...m }; }),
    { id: `${id}-posts`, kind: 'tubes', material: 'wood', channel: 1, tint: TINT.post, straight: true, thick: 0.042, g: 260, paths: X.flatMap((x) => [-1, 1].map((s) => [[x, TOP, s * (BR.z + 0.05)], [x, T + BR.post, s * (BR.z + 0.05)]])), ...m },
    { id: `${id}-saddles`, kind: 'tubes', material: 'wood', channel: 1, tint: TINT.post, straight: true, thick: 0.036, g: 80, paths: X.flatMap((x) => [T - 0.045].map((h) => [[x, h, -BR.z - 0.14], [x, h, BR.z + 0.14]])), ...m },
    { id: `${id}-ropes`, kind: 'tubes', material: 'thread', channel: 1, tint: TINT.rope, thick: 0.017, g: 260, smooth: HANGS, paths: [-1, 1].flatMap((s) => [line(s * BR.z, 0), ends(s * (BR.z + 0.05), BR.rail)]), ...m },
    { id: `${id}-sides`, kind: 'tubes', material: 'thread', channel: 1, tint: TINT.rope, thick: 0.008, straight: true, g: 90, paths: X.slice(0, -1).flatMap((x0, i) => [0.25, 0.5, 0.75].map((u) => { const h = T - 4 * D[i] * u * (1 - u); return [[x0 + u * BR.w, h, BR.z], [x0 + u * BR.w, h + BR.rail, BR.z + 0.05]]; })), ...m },
    ...y.map((v, i) => ({ id: `${id}-deck${i + 1}`, kind: 'extrude', material: 'wood', channel: 2, tint: at.includes(i + 1) ? TINT.weak : TINT.plank, pos: [X[i] + BR.w / 2, T, 0], outline: ribbon(D[i]), depth: 2 * BR.z + 0.04, bevel: 0.003, g: 60, ...m })),
    ...(o.letters === false ? [] : X.map((x, i) => ({ ...txt(`${id}-word${i}`, 'ABCDEFGHIJ'[i], [x, T + BR.post + 0.17, BR.z + 0.06], { h: 0.21, ink: 'chalk' }), ...m }))),
  ];
}

const kept = new Map(); // the pull of each rival with no water, for the size of its float
const pulls = (o, L) => { const k = `${o.pulse}|${L}`; if (!kept.has(k)) kept.set(k, overlaps({ ...o, L, G: 0 })); return kept.get(k); };
/** A float's radius: its volume goes with the pull its rival would have with no lake. */
export const sizeOf = (o, L, d) => Math.max(0.026, 0.066 * Math.cbrt(pulls(o, L)[d] / pulls(o, L)[2 > L - 1 ? -1 : 2]));
/** Where the float of the word d places away hangs, before any water: later words lower and lower, earlier words all at the whole trace. */
export const hangY = (o, d) => BR.bed + (BR.high * heightFor(o, d)) / peakOf(o);
/** The floats of span i (from 1) of a list of L words with the lake at G: { past: [[x,y,z]..], future: [..] }, each with d and wet. */
export function floatsOf(L, i, G, o = {}) {
  const law = o.law ?? S70; const x = midX(L - 1, i, o.cx); const z = BR.z + 0.14; const w = waterY(G, law);
  const past = range(i - 1).map((q) => { const d = -(q + 1); const row = Math.floor(q / 3); const wide = Math.min(3, i - 1 - 3 * row); return { d, wet: heightFor(law, d) <= G, at: [x - 0.21 + (q % 3 - (wide - 1) / 2) * 0.115, hangY(law, d) + row * 0.115, z + (q % 2) * 0.02] }; });
  const future = range(L - 1 - i).map((q) => { const d = q + 2; const y0 = hangY(law, d); const wet = heightFor(law, d) <= G; const free = clamp01((w - y0) / 0.1); const side = (q % 2 ? 1 : -1); return { d, wet, at: [x + 0.2 + side * (0.028 + free * 0.022 * q), Math.max(y0, w), z + (q % 3) * 0.02 * (1 + 3 * free)] }; });
  return { past, future };
}
/** All floats of a bridge, grouped by colour and by size, and the lines they are strung on. */
export function floats(id, y, G, o = {}) {
  const L = y.length + 1; const law = o.law ?? S70; const D = depths(y, o.gain ?? gainFor(y, o.cap)); const m = sh(o); const why = 'strung on a line under the deck, or afloat'; const only = o.only ?? range(L - 1).map((i) => i + 1);
  const all = only.map((i) => ({ i, ...floatsOf(L, i, G, o) })); const groups = new Map();
  for (const s of all) for (const side of ['past', 'future']) for (const f of s[side]) { const r = Math.round(sizeOf(law, L, f.d) * 100) / 100; const k = `${side}${Math.round(r * 100)}`; if (!groups.has(k)) groups.set(k, { side, r, points: [] }); groups.get(k).points.push(f.at); }
  const under = (i, dx) => { const u = 0.5 + dx / BR.w; return BR.deck - 4 * D[i - 1] * u * (1 - u) - 0.01; };
  const lines = all.flatMap(({ i, past, future }) => { const x = midX(L - 1, i, o.cx); const z = BR.z + 0.14; const low = (f) => Math.min(...f.map((q) => q.at[1])); return [
    ...(past.length ? [[[x - 0.21, under(i, -0.21), z - 0.13], [x - 0.21, low(past), z]]] : []), ...(future.length ? [[[x + 0.2, under(i, 0.2), z - 0.13], [x + 0.2, low(future), z]]] : [])]; });
  return [
    ...[...groups].map(([k, g]) => ({ id: `${id}-${k}`, kind: 'spheres', material: 'glass', channel: g.side === 'past' ? 3 : 2, tint: TINT[g.side], radius: g.r, points: g.points, g: Math.max(20, 10 * g.points.length), float: why, ...m })),
    ...(lines.length ? [{ id: `${id}-lines`, kind: 'tubes', material: 'thread', channel: 1, tint: '#efe6d2', straight: true, thick: 0.007, g: 60, paths: lines, float: why, ...m }] : []),
  ];
}
/** The lake at threshold G over the whole bed. */
export const lake = (id, G, o = {}) => ({ id: `${id}-lake`, kind: 'water', material: 'water', channel: 3, tint: '#4aa0d8', pos: [o.cx ?? 0, waterY(G, o.law) - 0.0, 0.2], radius: o.r ?? 10, g: 900, k: 0.8, ...sh(o) });
export const ground = (id) => floor(`${id}-floor`, { size: [14, 0.06, 6], tint: '#4a4238' });

/** First span against last on a balance; q = first / last. The stronger one sinks. */
export const TILT = 3;
export const tiltFor = (q) => Math.max(-0.24, Math.min(0.24, TILT * (q - 1)));
export const SC = Object.freeze({ x: -0.87, y: TOP + 2.35, arm: 1.25 });
export function scale(id, q, o = {}) {
  const b = balance(`${id}-bal`, { pivot: [SC.x, SC.y, 0], arm: SC.arm, tilt: q === null ? 0 : tiltFor(q), floorY: TOP, drop: 0.85, pan: 0.4 });
  const coil = (side, p) => ({ id: `${id}-coil${side}`, kind: 'lathe', material: 'wood', channel: 2, tint: side === 'L' ? '#d9b877' : '#c78a4a', pos: [p[0], p[1] - 0.0, p[2]], g: 90,
    profile: [[0.07, 0], ...range(4).flatMap((k) => [[0.2, 0.012 + k * 0.07], [0.225, 0.035 + k * 0.07], [0.2, 0.06 + k * 0.07]]), [0.07, 0.29], [0.07, 0]], ...sh(o) });
  return [...b.pieces, ...(q === null ? [] : [coil('L', b.at.left), coil('R', b.at.right)])];
}
