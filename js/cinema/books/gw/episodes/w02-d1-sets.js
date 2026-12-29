/**
 * Dive w02d1: a trodden path in front of a stone wall, staked out in tenths from 0 to 1, with an oak post beside it, and two turned wooden walking
 * figures on two lanes. The tall one is a cell's share of activity X, the small one its share of memory y, the post the share theta in the picture; a
 * place on the path is a share, to scale. A cord stands for each pull of the law and for no other: X to y (both walkers feel it), post to X (only X
 * moves). The figures step only while they move, as far as they move; behind each lies the line it has walked, a turn lies beside the way out.
 */
import { set, room, say, field, axes, curve, from, note, clamp01, range, TOP, lerp, ease, T5, T6 } from './w01-dkit.js';
import * as V from './w02-d1-values.js';

const { sin, abs, PI, min } = Math;
export const G = Object.freeze({ half: 2.5, X: { z: -0.05, h: 1.4, tint: '#e9b64a' }, y: { z: 0.5, h: 0.98, tint: '#8cc4f2' }, post: { z: -0.58, h: 2.08 }, marks: 0.76 });
export const place = (s) => lerp(-G.half, G.half, s);
const DARK = '#1b1611'; const PALE = '#ffffff'; const OAK = '#8a6238';
const text = (id, t, pos, height, tint = DARK) => ({ id, kind: 'text', material: 'chalk', channel: 3, tint, text: t, pos, height, font: 'mono', align: 'center', g: 20 });
const slab = (id, material, tint, pos, size, g = 24, channel = 1) => ({ id, kind: 'slab', material, channel, tint, pos, size, g });
const COAT = [[0, 0.24], [0.2, 0.24], [0.205, 0.27], [0.17, 0.45], [0.145, 0.6], [0.135, 0.68], [0.09, 0.73], [0, 0.74]]; const HEAD = [[0, 0.735], [0.04, 0.74], [0.05, 0.765], [0.078, 0.79], [0.085, 0.83], [0.075, 0.875], [0, 0.88]]; const HAT = [[0, 0.87], [0.15, 0.87], [0.155, 0.885], [0.09, 0.9], [0.08, 0.98], [0.05, 1], [0, 1]];

/** A walking figure at share s; step: its phase; amp 0..1: how far the legs open (0 while it stands). */
function walker(q, name, s, amp, dir) {
  const { z, h, tint } = G[name]; const x = place(s); const id = `${q}-walk${name}`; const wide = 0.55 + 0.45 * h; const turn = (p) => p.map(([r, y]) => [r * wide, y * h]); const a = 0.17 * h * amp * sin((x * PI) / (0.34 * h)); const hip = TOP + 0.3 * h;
  const foot = (k) => [x + k * a, TOP + 0.075, z + k * 0.06 * wide]; const lathe = (part, p, t) => ({ id: `${id}-${part}`, kind: 'lathe', material: 'wood', channel: 2, tint: t, pos: [x, TOP + 0.03, z], profile: turn(p), g: 60 });
  return [lathe('coat', COAT, tint), lathe('head', HEAD, '#d9a878'), lathe('hat', HAT, '#5b3f25'),
    ...[1, -1].map((k) => ({ id: `${id}-leg${k > 0 ? 1 : 2}`, kind: 'bar', material: 'wood', channel: 2, tint: '#4a3524', a: [x, hip, z + k * 0.05 * wide], b: foot(k), thick: 0.036 * wide, g: 10 })), { id: `${id}-boots`, kind: 'spheres', material: 'earth', channel: 2, tint: '#2a1d14', points: [foot(1), foot(-1)], radius: 0.05 * wide, g: 10 },
    { id: `${id}-staff`, kind: 'bar', material: 'wood', channel: 2, tint: OAK, a: [x + dir * 0.26 * wide, TOP + 0.03, z + 0.06], b: [x + dir * 0.2 * wide, TOP + 0.74 * h, z + 0.06], thick: 0.014, g: 10 }, { id: `${id}-arm`, kind: 'bar', material: 'wood', channel: 2, tint, a: [x + dir * 0.1 * wide, TOP + 0.66 * h, z + 0.05], b: [x + dir * 0.212 * wide, TOP + 0.56 * h, z + 0.06], thick: 0.03 * wide, g: 10 },
    // a name card stuck on the hat, so that nobody walks in front of it
    slab(`${id}-card`, 'wood', DARK, [x, TOP + 0.15 + h, z], [0.2, 0.22, 0.02], 10, 2), text(`${id}-name`, name, [x, TOP + 0.15 + h, z + 0.1], 0.24, tint)];
}
function ground(q) {
  const x = place(V.POST); const { z, h } = G.post;
  return [slab(`${q}-path-bed`, 'earth', '#9a7a52', [0, TOP + 0.01, 0.22], [5.7, 0.04, 1.2], 160), ...range(11).map((i) => ({ id: `${q}-path-stake${i}`, kind: 'bar', material: 'wood', channel: 1, tint: '#c9a878', a: [place(i / 10), TOP, G.marks - 0.08], b: [place(i / 10), TOP + (i % 5 ? 0.12 : 0.2), G.marks - 0.08], thick: 0.022, g: 6 })),
    ...[['0', 0], ['1/2', 0.5], ['1', 1]].flatMap(([t, s], i) => [slab(`${q}-path-stone${i}`, 'stone', '#4a4640', [place(s), TOP + 0.15, G.marks + 0.05], [0.5, 0.3, 0.08]), text(`${q}-path-num${i}`, t, [place(s), TOP + 0.15, G.marks + 0.17], 0.23, PALE)]),
    slab(`${q}-post-oak`, 'wood', OAK, [x, TOP + h / 2, z], [0.13, h, 0.13], 60), { id: `${q}-post-cap`, kind: 'lathe', material: 'wood', channel: 1, tint: OAK, pos: [x, TOP + h + 0.02, z], profile: [[0, 0], [0.13, 0], [0.13, 0.03], [0, 0.12]], g: 14 }, slab(`${q}-post-board`, 'wood', '#3a2413', [x, TOP + h - 0.17, z + 0.13], [0.62, 0.27, 0.04]), text(`${q}-post-num`, V.N.post, [x, TOP + h - 0.17, z + 0.24], 0.23, PALE), { id: `${q}-post-ring`, kind: 'ring', material: 'iron', channel: 2, pos: [x, TOP + 0.84, z + 0.12], rot: [PI / 2, 0, 0], radius: 0.045, thick: 0.012, g: 6 }];
}
const cordOf = (id, a, b, sag, tint) => ({ id, kind: 'tubes', smooth: 'a cord hangs in a curve', material: 'thread', channel: 3, tint, thick: 0.021, g: 30, paths: [range(17).map((i) => { const u = i / 16; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)]; })] });
/** The cords that pull now: both: X to y; lit: post to X. In the dark the post's cord lies from its ring to the ground. */
function cords(q, s, { both, lit, hung = true }) {
  const X = [place(s.X), TOP + 0.84, G.X.z + 0.19]; const y = [place(s.y), TOP + 0.56, G.y.z - 0.13]; const ring = [place(V.POST), TOP + 0.8, G.post.z + 0.13]; const r = '#ff8f78';
  return [...(both ? [cordOf(`${q}-cord-two`, X, y, 0.03, '#bff0c8')] : []), ...(lit ? [cordOf(`${q}-cord-post`, ring, [X[0], TOP + 0.84, G.X.z - 0.17], 0.02, r)] : hung ? [{ id: `${q}-cord-slack`, kind: 'tubes', smooth: 'a cord falls slack', material: 'thread', channel: 3, tint: r, thick: 0.021, g: 20, paths: [[ring, [ring[0] - 0.05, TOP + 0.45, ring[2] + 0.02], [ring[0] - 0.12, TOP + 0.06, ring[2] + 0.02], [ring[0] - 0.3, TOP + 0.03, ring[2] - 0.02], [ring[0] - 0.44, TOP + 0.03, ring[2] + 0.03]]] }] : [])];
}
/** The line a walker has left: the way out, and beside it the way after the turn. */
function trail(q, name, r, t, tint) {
  const c = name === 'X' ? 'X' : 'y'; const t0 = r.at(0)[c]; const now = r.at(t)[c]; const z = G[name].z + (name === 'X' ? 0.25 : 0.1); let far = t0; for (let i = 0; i <= 60; i += 1) { const v = r.at((t * i) / 60)[c]; if (abs(v - t0) > abs(far - t0) && (now - t0) * (v - t0) <= 0) far = v; }
  const line = (id, a, b, dz) => (abs(a - b) < 0.004 ? [] : [{ id: `${q}-trail-${name}${id}`, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint, thick: 0.02, g: 14, paths: [[[place(a), TOP + 0.05, z + dz], [place(b), TOP + 0.05, z + dz]]] }]);
  return abs(far - t0) > 0.004 && abs(now - far) > 0.004 ? [...line('out', t0, far, 0), ...line('back', far, now, -0.08)] : line('out', t0, now, 0);
}
/** Stretches of film: { at, r: a run, rate: units a second, end: where its time stops, wait: seconds of standing first, both, lit }. Between two the figures walk over. */
const OVER = 0.5; const LATE = 0.35; const late = (list) => list.map((p, i) => (i ? { ...p, at: p.at + LATE } : p));
export function stage(told, l) {
  const list = late(told); // a stretch starts when the caption before it has gone
  const pick = (v) => { const i = Math.max(0, list.findLastIndex((p) => v >= p.at)); const p = list[i]; const n = list[i + 1]; const t = clamp01((v - p.at - (p.wait ?? 0)) / ((p.end ?? 1e9) / p.rate)) * (p.end ?? 1e9); const s = p.r().at(t); const k = n ? ease(clamp01((v - n.at + OVER) / OVER)) : 0; const to = k > 0 ? n.r().at(0) : s; return { p, t, k, X: lerp(s.X, to.X, k), y: lerp(s.y, to.y, k) }; };
  const now = pick(l); const was = pick(l - 0.08); const next = pick(l + 0.08); const v = (c) => (next[c] - was[c]) / 0.16; return { ...now, amp: { X: min(1, abs(v('X')) / 0.05), y: min(1, abs(v('y')) / 0.05) }, dir: { X: v('X') < -1e-4 ? -1 : 1, y: v('y') < -1e-4 ? -1 : 1 } };
}
function scene(q, m, o = {}) {
  const calm = m.k === 0; const { X = m.X, y = m.y } = o; const hasY = o.hasY ?? true;
  return [...room(q, { wall: '#767d70', joint: '#50564b', bed: '#3b4a30' }), ...ground(q), ...walker(q, 'X', X, o.amp ?? m.amp.X, m.dir.X), ...(hasY ? walker(q, 'y', y, o.ampy ?? m.amp.y, m.dir.y) : []), ...cords(q, { X, y }, { both: calm && hasY && (o.both ?? m.p.both), lit: calm && (o.lit ?? m.p.lit) }), ...(calm && !o.bare ? [...trail(q, 'X', m.p.r(), m.t, G.X.tint), ...trail(q, 'y', m.p.r(), m.t, G.y.tint)] : [])];
}

// ---- who is who --------------------------------------------------------------------------------------------------------------------------------------
export const WHO = [{ at: 0, r: V.RUN.who, rate: 0.55, wait: T5[4] + 0.2, end: 2, both: true, lit: true }];
const whoSet = set('ww', (l) => { const m = stage(WHO, l); const q = 'ww'; const a = ease(clamp01((l - 0.8) / 2)); const b = ease(clamp01((l - T5[1]) / 1.2)); const inX = l < 2.9; const inY = l < T5[1] + 1.3; const o = { X: inX ? m.X * a : m.X, y: inY ? m.y * b : m.y, hasY: l > T5[1], both: l > T5[3], lit: l > T5[3] + 0.3, amp: inX ? (a > 0 && a < 1 ? 1 : 0) : m.amp.X, ampy: inY ? (b > 0 && b < 1 ? 1 : 0) : m.amp.y, bare: l < T5[4] };
  return [...scene(q, m, o), ...from(l, 0, say(`${q}-w-1`, 'X    its share of all activity', 0, { ink: 'gold' })), ...from(l, T5[1], say(`${q}-w-2`, 'y    its share of the sender\'s memory', 1, { ink: 'ice' })), ...from(l, T5[2], say(`${q}-w-3`, `${V.N.post} its share of the picture`, 2, { ink: 'rose' })), ...from(l, T5[3], say(`${q}-w-4`, 'a cord: a pull toward each other', 3)), ...from(l, T5[4], say(`${q}-w-5`, 'the farther apart, the faster', 4))]; },
  (l) => [note(l < T5[2] ? 'ours: a place on the path is a share; one sender, one of its receivers' : l < T5[3] ? 'the premise: the picture\'s proportions never change, however the light flickers' : 'the post is oak and stays; the law has no pull on it', l)]);

// ---- why these pulls ---------------------------------------------------------------------------------------------------------------------------------
export const WHY = [{ at: 0, r: V.RUN.fade, rate: 0.9, end: 4 }, { at: T6[1], r: V.RUN.faster, rate: 3, end: 1.6 }, { at: T6[2], r: V.RUN.signal, rate: 5, end: 3, both: true }, { at: T6[3], r: V.RUN.light, rate: 3, end: 1.8, lit: true }, { at: T6[4], r: V.RUN.learn, rate: 1.6, end: 0.9, both: true }];
const whySet = set('wy', (l) => { const m = stage(WHY, l); const q = 'wy'; const f = field(1); const sum = (u) => Math.exp(-u * 4);
  return [...scene(q, m), ...(l < T6[1] - 0.3 ? from(l, 0, [axes(`${q}-w-axes`, f), ...curve(`${q}-w-sum`, f, sum, m.t / 4, { ink: 'grey' }), ...curve(`${q}-w-share`, f, () => 0.5, m.t / 4, { ink: 'gold' }), say(`${q}-w-c1`, 'grey: all activity   gold: the share', 0)]) : []),
    ...(l > T6[1] && l < T6[2] - 0.2 ? [say(`${q}-w-f1`, 'all others fade at 1.0', 0), say(`${q}-w-f2`, 'this one fades at 1.7', 1, { ink: 'rose' })].flatMap((p) => from(l, T6[1], p)) : []),
    ...from(l, T6[2], say(`${q}-w-1`, l < T6[3] ? 'X\' = A (y - X)' : `X' = A (y - X) + B (${V.N.post} - X)`, 0, { ink: 'gold' })), ...from(l, T6[4], say(`${q}-w-2`, 'y\' = C (X - y)', 1, { ink: 'ice' })), ...from(l, T6[5], [say(`${q}-w-3`, 'A = b s/x   B = light/x   C = b s x/z', 2), say(`${q}-w-4`, 'none below nought; the same for all cells', 3)])]; },
  (l) => [note(l < T6[1] ? 'no signal and no light here: only the fading works' : l < T6[2] ? 'our run; a cell with a decay of its own is outside the theorem' : l < T6[5] ? 'our runs: one pull at a time, the others held still' : 'x: all receivers\' activity; z: all the sender\'s memory; s: its signal', l)]);

// ---- the light is off --------------------------------------------------------------------------------------------------------------------------------
export const DARK_AT = [{ at: 0, r: V.RUN.dark, rate: 0.9, wait: T5[1], end: 60, both: true }, { at: T5[3], r: V.RUN.never, rate: 1, end: 60 }, { at: T5[4], r: V.RUN.speck, rate: 600, end: 600, both: true }];
const darkSet = set('wd', (l) => { const m = stage(DARK_AT, l); const q = 'wd'; const f = field(1); const third = l > T5[4]; const span = l < T5[3] - 0.2 ? 8 : 600; const r = third ? V.RUN.speck() : V.RUN.dark(); const u = clamp01(m.t / span);
  return [...scene(q, m), ...(l < T5[3] - 0.2 ? [...from(l, 0, [axes(`${q}-w-axes`, f), say(`${q}-w-1`, 'where they stand, against time', 0)]), ...from(l, T5[1], [...curve(`${q}-w-x`, f, (v) => r.at(v * span).X, u, { ink: 'gold' }), ...curve(`${q}-w-y`, f, (v) => r.at(v * span).y, u, { ink: 'ice' })])] : []), ...(l > T5[3] ? from(l, T5[3], [say(`${q}-w-2`, 'no signal:  A = C = 0', 0), say(`${q}-w-3`, `the gap stays ${V.N.gap}`, 1)]) : []), ...(third ? from(l, T5[4], [say(`${q}-w-4`, 'a start of one thousandth:', 2, { ink: 'gold' }), say(`${q}-w-5`, `after 600 units the gap is ${V.N.speck}`, 3, { ink: 'gold' })]) : [])]; },
  (l) => [note(l < T5[2] ? 'our run; proved in 1968: one only up, one only down, to one common limit' : l < T5[3] ? '(y - X)\' = -(A + C)(y - X): the gap may shrink, never change its sign' : 'proved: the gap closes if and only if the total of A + C is endless', l)]);

// ---- at most one turn --------------------------------------------------------------------------------------------------------------------------------
/** The moment the tall walker passes the small one in the second case: read from the run. */
export const PASS = (() => { const r = V.RUN.outside(); const m = r.X.findIndex((v, i) => v > r.y[i]); return m * r.h; })();
export const TURN = [{ at: 0, r: V.RUN.between, rate: 1.3, wait: T6[1], end: 5 }, { at: T6[2], r: V.RUN.outside, rate: PASS / 1.3, wait: T6[3] - T6[2], end: PASS }, { at: T6[4], r: () => PASSED, rate: 2.5, end: 6 }].map((p) => ({ ...p, both: true, lit: true }));
const PASSED = { X: null, at: (t) => V.RUN.outside().at(PASS + t) };
const turnSet = set('wt', (l) => { const q = 'wt'; const late = l >= T6[4] + LATE; const m0 = stage(TURN, l); const m = late ? { ...m0, t: PASS + m0.t, p: { ...m0.p, r: V.RUN.outside } } : m0; const two = l > T6[2] - 0.1;
  return [...scene(q, m), ...from(l, 0, say(`${q}-w-1`, two ? 'X outside: y goes back, then on' : 'X between y and the post', 0, { ink: 'gold' })), ...(two ? [] : from(l, T6[1], say(`${q}-w-2`, 'y turns: never', 1, { ink: 'ice' }))), ...from(l, T6[4], say(`${q}-w-3`, 'y turns: once', 1, { ink: 'ice' })), ...from(l, T6[5], [say(`${q}-w-4`, 'X at y:        only the post pulls X', 2), say(`${q}-w-5`, 'X at the post: only y pulls X', 3)])]; },
  (l) => [note(l < T6[2] ? 'our run; the mirror image, with the post on the other side, goes the same way' : l < T6[5] ? 'our run; the pale line on the path is the way each has walked' : 'proved in 1968 for fixed proportions; signal and light may flicker at will', l)]);

// ---- the end of the walk -----------------------------------------------------------------------------------------------------------------------------
export const LIMIT = [{ at: 0, r: V.RUN.outside, rate: 14, wait: 0.6, end: 60, both: true, lit: true }, { at: T5[1], r: () => V.practised(V.SHORT), rate: 48, end: V.SHORT + 40, both: true, lit: true }, { at: T5[2], r: () => V.practised(V.LONG), rate: 72, end: V.LONG + 40, both: true, lit: true }];
const limitSet = set('wl', (l) => { const m = stage(LIMIT, l); const q = 'wl'; const U = l > T5[2] ? V.LONG : V.SHORT; const lit = l < T5[1] + LATE || m.t < U;
  return [...scene(q, m, { lit }), ...from(l, 0, say(`${q}-w-1`, `without end:     both at ${V.N.post}`, 0)), ...from(l, T5[1], say(`${q}-w-2`, `${V.SHORT} units of light: both at ${V.N.short}`, 1, { ink: 'gold' })), ...from(l, T5[2], say(`${q}-w-3`, `${V.LONG} units:        both at ${V.N.long}`, 2, { ink: 'gold' })), ...from(l, T5[3], say(`${q}-w-4`, `total of B: said a t, found ${V.GROWTH} a t`, 3, { ink: 'rose' })), ...from(l, T5[4], say(`${q}-w-5`, 'endless is enough: the start is forgotten', 4))]; },
  (l) => [note(l < T5[1] ? 'our run; proved in 1968 up to its last step' : l < T5[3] ? 'our runs: light and cue stop, then only the walkers\' cord pulls' : l < T5[4] ? 'p. 668, the lower bound; up to a constant; a: the rate at which cells fade' : 'the repair is ours, from the same printed estimate, used between two times', l)]);

export const SETS = Object.freeze({ who: whoSet, why: whySet, dark: darkSet, turn: turnSet, limit: limitSet });
