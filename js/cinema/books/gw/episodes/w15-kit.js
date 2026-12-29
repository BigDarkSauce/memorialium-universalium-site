/**
 * Film w15 (book gw): a half-round harbour basin cut into a stone quay, open to the sea. Built as the real things are (sources in the film's credit):
 * squared wall stones under a paler coping that juts out over them, with a joint between each two stones; short iron bollards with a wide head, so that a
 * loop cannot slip off; clinker rowing boats (three overlapping planks a side, a flat transom, thwarts, oars laid in), each with its painter, the rope at
 * the bow ring; a walker in an oilskin and a sou'wester, who hauls hand over hand.
 *
 * A PLACE ALONG THE QUAY IS A PLACE IN THE ROW OF 200 INPUTS: the row is an arc with two ends, not a ring. A bollard stands at the middle of its pattern,
 * a boat at the mean of the patterns in its weights, both to scale (angleOf). A bollard's cap has the colour of the boat with the largest signal.
 */
import { set, lab, win, ease, clamp01, range, TOP, lerp } from './w18-kit.js';
import * as V from './w15-values.js';

export { set, lab, win, ease, clamp01, range, TOP, lerp };
const { cos, sin, PI } = Math; const DEG = PI / 180;
export const BOATS = Object.freeze(['#f2b81f', '#e4512f', '#f4f1e8', '#4a97e6']); export const NAMES = Object.freeze(['yellow', 'red', 'white', 'blue']);
export const TINT = Object.freeze({ land: '#a89f8f', coping: '#d2c9b7', joint: '#4e4a43', iron: '#2b3034', wood: '#9a6b3c', dark: '#5b3f25', rope: '#dcc48e', coat: '#5ec9a8', hat: '#3f9f86', board: '#101418', skin: '#e0b48c', boot: '#22262a', ink: '#14171a', slate: '#30343a', chalk: '#f1efe6', gold: '#ffcf5a', ice: '#a9d8ff', grey: '#aab4bc' });
/** The basin: its middle, the radius of the wall, of the bollards, of a boat's middle, of the walker's path; the quay's height over the floor. */
export const BAY = Object.freeze({ z: 1.35, wall: 2.62, bollard: 2.77, boat: 2.16, walk: 3.03, h: 0.34, from: 175, to: 5 });
export const angleOf = (c) => (BAY.from + ((BAY.to - BAY.from) * c) / 200) * DEG;
/** A point over the basin's plan: r from its middle, at the place c (0 to 200 inputs), y over the floor. */
export const at = (c, r, y) => { const t = angleOf(c); return [r * cos(t), TOP + y, BAY.z - r * sin(t)]; };
const arc = (r, a = 0, b = 180, n = 40) => range(n + 1).map((i) => { const t = lerp(a, b, i / n) * DEG; return [r * cos(t), r * sin(t)]; });
const flat = [-PI / 2, 0, 0];

/** Sea, land with the round bite, coping stones and their joints. `-bed` and `-sea` run out of the frame on purpose. */
export function harbour(q) {
  const W = 7.5; const back = 3.95; const ring = [...arc(BAY.wall - 0.03, 2, 178), ...arc(BAY.wall + 0.3, 2, 178).reverse()];
  return [
    { id: `${q}-sea`, kind: 'water', material: 'water', channel: 2, tint: '#2f6f8f', pos: [0, TOP + 0.09, BAY.z], radius: 9, g: 500, k: 0.4 },
    { id: `${q}-bed`, kind: 'extrude', material: 'stone', channel: 1, tint: TINT.land, pos: [0, TOP + (BAY.h - 0.04) / 2, BAY.z], rot: flat, outline: [...arc(BAY.wall, 0, 180), [-W, 0], [-W, back], [W, back], [W, 0]], depth: BAY.h - 0.04, bevel: 0, g: 500, k: 0.4 },
    { id: `${q}-coping`, kind: 'extrude', material: 'stone', channel: 1, tint: TINT.coping, pos: [0, TOP + BAY.h - 0.02, BAY.z], rot: flat, outline: ring, depth: 0.05, bevel: 0, g: 240, k: 0.5 },
    { id: `${q}-coping-joints`, kind: 'tubes', straight: true, material: 'iron', channel: 1, tint: TINT.joint, thick: 0.006, g: 60, paths: range(25).map((i) => { const c = (i * 200) / 24; return [at(c, BAY.wall - 0.034, 0.12), at(c, BAY.wall - 0.034, BAY.h + 0.006), at(c, BAY.wall + 0.3, BAY.h + 0.006)]; }) },
  ];
}

const POST = [[0, 0], [0.066, 0], [0.066, 0.018], [0.04, 0.035], [0.036, 0.11], [0.05, 0.13], [0, 0.13]]; const CAP = [[0, 0], [0.076, 0], [0.082, 0.02], [0.07, 0.045], [0.035, 0.06], [0, 0.063]];
/** How high a cap jumps while it is changed, and for how long. */
export const HOP = Object.freeze({ up: 0.11, long: 0.4 });
/** A bollard at place c. j: whose cap; hop 0..1: how far the change of cap has gone (1: at rest). */
export function bollard(q, i, c, j, hop = 1) {
  const up = hop < 1 ? HOP.up * sin(PI * hop) : 0; const o = { kind: 'lathe', material: 'iron', channel: 1, g: 12 };
  return [{ ...o, id: `${q}-bollard${i + 1}-post`, tint: TINT.iron, pos: at(c, BAY.bollard, BAY.h), profile: POST }, { ...o, id: `${q}-bollard${i + 1}-cap`, tint: BOATS[j], pos: at(c, BAY.bollard, BAY.h + 0.127 + up), profile: CAP, ...(up ? { float: 'a painted cap being changed' } : {}) }];
}

/** Half the width of the hull at u (0 stern, 1 bow), as a share of the greatest. */
const beam = (u) => (u < 0.4 ? 0.62 + 0.38 * sin((PI / 2) * (u / 0.4)) : cos((PI / 2) * ((u - 0.4) / 0.6) ** 1.5));
export const HULL = Object.freeze({ long: 0.62, wide: 0.115 });
const plan = (k, l = 1) => { const side = range(13).map((i) => { const u = i / 12; return [HULL.long * l * (u - 0.5), HULL.wide * k * beam(u)]; }); return [...side, ...side.slice(0, -1).reverse().map(([x, y]) => [x, -y])]; };
/** A rowing boat: its bow to the wall at place c. Its number stands on a board at the stern, a little higher on the two middle boats, so that no board hides another. */
export function boat(q, j, c) {
  const t = angleOf(c); const id = `${q}-boat${j + 1}`; const W = (u, v, y) => { const r = BAY.boat + u; return [r * cos(t) - v * sin(t), TOP + y, BAY.z - r * sin(t) - v * cos(t)]; }; const o = { channel: 2, tint: BOATS[j], g: 26 };
  const ply = (name, y, depth, k, l, extra = {}) => ({ id: `${id}-${name}`, kind: 'extrude', material: 'wood', ...o, pos: W(0, 0, y), rot: [-PI / 2, 0, t], outline: plan(k, l), depth, bevel: 0, ...extra }); const hollow = (k, l) => ({ holes: [plan(k - 0.16, l - 0.045)] });
  const thwart = (n, u) => ({ id: `${id}-thwart${n}`, kind: 'bar', material: 'wood', channel: 2, tint: TINT.wood, a: W(u, -HULL.wide * 0.84, 0.155), b: W(u, HULL.wide * 0.84, 0.155), thick: 0.014, g: 8 }); const stern = -HULL.long / 2 + 0.012; const lean = LEAN; const n = [0, sin(lean), cos(lean)]; const tall = j === 1 || j === 2 ? 0.09 : 0; const mid = W(stern, 0, 0.545 + tall);
  return [
    ply('bottom', 0.05, 0.05, 0.74, 0.9, { tint: TINT.wood }), ply('plank1', 0.075, 0.05, 0.84, 0.94, hollow(0.84, 0.94)), ply('plank2', 0.12, 0.05, 0.92, 0.97, hollow(0.92, 0.97)), ply('plank3', 0.165, 0.05, 1, 1, hollow(1, 1)),
    thwart(1, -0.12), thwart(2, 0.08), { id: `${id}-oars`, kind: 'tubes', straight: true, material: 'wood', channel: 2, tint: TINT.dark, thick: 0.009, g: 14, paths: [-1, 1].map((s) => [W(-0.24, 0.035 * s, 0.178), W(0.17, 0.05 * s, 0.178)]) },
    { id: `${id}-staff`, kind: 'bar', material: 'wood', channel: 2, tint: TINT.dark, a: W(stern, 0, 0.1), b: W(stern, 0, 0.5 + tall), thick: 0.011, g: 8 },
    { id: `${id}-board`, kind: 'extrude', material: 'wood', ...o, tint: TINT.board, pos: mid, rot: [-lean, 0, 0], outline: [[-0.095, -0.125], [0.095, -0.125], [0.095, 0.125], [-0.095, 0.125]], depth: 0.02, bevel: 0, g: 16 },
    { id: `${id}-number`, kind: 'text', material: 'chalk', channel: 3, tint: BOATS[j], text: String(j + 1), pos: mid.map((v, d) => v + 0.018 * n[d]), rot: [-lean, 0, 0], height: 0.225, font: 'mono', align: 'center', g: 20 },
  ];
}
export const bowOf = (c) => at(c, BAY.boat + HULL.long / 2 - 0.01, 0.17);
/** A boat's painter: from the bow ring to `end` (a place on the quay). hand 0..1: how far it is in the walker's hands at place `who`; from
 * there it runs over the edge of the coping between two bollards, and is let go before it slides to its own bollard; high 0..1: held high, to clear the bollards while the walker walks. */
export function painter(q, j, c, end, { hand = 0, who = end, high = 0, loop = true } = {}) {
  const a = bowOf(c); const b = at(end, BAY.bollard - 0.045, BAY.h + 0.075); const free = clamp01(2 * hand); const back = clamp01(2 - 2 * hand); const held = at(who, BAY.walk - 0.13, BAY.h + 0.215 + 0.05 * high).map((v, d) => lerp(v, at(who, BAY.wall + 0.07, BAY.h + 0.09)[d], back)); const edge = at(who, BAY.wall - 0.045, BAY.h + 0.035 + 0.225 * high);
  const pts = range(9).map((i) => { const u = i / 8; const tied = a.map((v, d) => lerp(v, b[d], u)); const drawn = u <= 0.6 ? a.map((v, d) => lerp(v, edge[d], u / 0.6)) : edge.map((v, d) => lerp(v, held[d], (u - 0.6) / 0.4)); return tied.map((v, d) => lerp(v + (d === 1 ? 0.03 * sin(PI * u) : 0), drawn[d], free)); });
  return [{ id: `${q}-boat${j + 1}-rope`, kind: 'tubes', smooth: 'a rope hangs in a smooth curve', material: 'thread', channel: 2, tint: BOATS[j], paths: [pts], thick: 0.013, g: 24 },
    ...(hand < 0.02 && loop ? [{ id: `${q}-boat${j + 1}-loop`, kind: 'ring', material: 'thread', channel: 2, tint: BOATS[j], pos: at(end, BAY.bollard, BAY.h + 0.075), rot: [PI / 2, 0, 0], radius: 0.05, thick: 0.013, g: 10 }] : [])];
}

/** The walker at place c, turned to the water. step: how far the legs are apart (-1..1); hand 0..1: hands on a rope; pull: the hand-over-hand (turns). */
export function walker(q, c, { step = 0, hand = 0, pull = 0 } = {}) {
  const t = angleOf(c); const W = (inw, side, y) => at(c, BAY.walk - inw, BAY.h + y).map((v, d) => v + (d === 0 ? -side * sin(t) : d === 2 ? -side * cos(t) : 0)); const id = `${q}-walker`; const o = { channel: 3, g: 14 };
  const arm = (s) => { const reach = 0.13 + 0.035 * hand * sin(2 * PI * pull + (s > 0 ? PI : 0)); const up = W(0, 0.048 * s, 0.3); const to = hand > 0.02 ? W(lerp(0.03, reach, hand), lerp(0.075, 0.02, hand) * s, lerp(0.17, 0.215, hand)) : W(0.03 + 0.03 * step * s, 0.075 * s, 0.17); return [up, to]; };
  return [
    { ...o, id: `${id}-legs`, kind: 'tubes', straight: true, material: 'iron', tint: TINT.boot, thick: 0.02, paths: [-1, 1].map((s) => [W(0, 0.028 * s, 0.15), W(0, 0.028 * s + 0.045 * step * s, 0.012)]) },
    { ...o, id: `${id}-coat`, kind: 'lathe', material: 'wax', tint: TINT.coat, pos: W(0, 0, 0.1), profile: [[0, 0], [0.074, 0], [0.066, 0.06], [0.05, 0.12], [0.055, 0.18], [0.042, 0.215], [0.018, 0.23], [0, 0.23]], g: 24 },
    { ...o, id: `${id}-arms`, kind: 'tubes', straight: true, material: 'iron', tint: '#7fdcc0', thick: 0.018, paths: [-1, 1].map(arm) },
    { ...o, id: `${id}-head`, kind: 'spheres', material: 'earth', tint: TINT.skin, points: [W(0.006, 0, 0.36)], radius: 0.036 },
    { ...o, id: `${id}-hat`, kind: 'lathe', material: 'wax', tint: TINT.hat, pos: W(-0.008, 0, 0.37), profile: [[0, 0], [0.066, -0.006], [0.062, 0.006], [0.04, 0.014], [0.034, 0.04], [0, 0.05]] },
  ];
}

// ---- the slate ------------------------------------------------------------------------------------------------------------------------------------
export const LEAN = 26 * DEG; export const SLATE = Object.freeze({ w: 5.8, h: 1.66, z: BAY.z - 3.5, y: BAY.h + 0.02 });
/** A point on the slate: x across, y up its face from the foot, h out of it. */
export const on = (x, y, h = 0) => [x, TOP + SLATE.y + y * cos(LEAN) + (h + 0.03) * sin(LEAN), SLATE.z - y * sin(LEAN) + (h + 0.03) * cos(LEAN)];
export const TALL = 0.23; const EDGE = 2.78;
export const slate = (q) => [
  { id: `${q}-slate`, kind: 'extrude', material: 'stone', channel: 1, tint: TINT.slate, pos: on(0, SLATE.h / 2, -0.03), rot: [-LEAN, 0, 0], outline: [[-SLATE.w / 2, -SLATE.h / 2], [SLATE.w / 2, -SLATE.h / 2], [SLATE.w / 2, SLATE.h / 2], [-SLATE.w / 2, SLATE.h / 2]], depth: 0.05, bevel: 0, g: 260, k: 0.5 },
  ...[-1, 1].map((s) => ({ id: `${q}-slate-leg${s}`, kind: 'bar', material: 'wood', channel: 1, tint: TINT.dark, a: [2.2 * s, TOP + BAY.h - 0.02, SLATE.z - 0.42], b: on(2.2 * s, 1.1, -0.08), thick: 0.03, g: 10 })),
];
const INKS = { chalk: TINT.chalk, gold: TINT.gold, ice: TINT.ice, grey: TINT.grey };
export const say = (id, text, y, { x = -EDGE, ink = 'chalk', align = 'left', alpha } = {}) => ({ id, kind: 'text', material: 'chalk', channel: 3, tint: INKS[ink] ?? ink, text, pos: on(x, y, 0.02), rot: [-LEAN, 0, 0], height: TALL, font: 'mono', align, g: 60, ...(alpha !== undefined ? { alpha } : {}) });
/** Line n of the slate, from the top. */
export const line = (n) => SLATE.h - 0.17 - 0.262 * n;
const plate = (id, x0, x1, y0, y1, tint, o = {}) => ({ id, kind: 'extrude', material: 'chalk', channel: 3, tint, pos: on((x0 + x1) / 2, (y0 + y1) / 2, 0.006), rot: [-LEAN, 0, 0], outline: [[(x0 - x1) / 2, (y0 - y1) / 2], [(x1 - x0) / 2, (y0 - y1) / 2], [(x1 - x0) / 2, (y1 - y0) / 2], [(x0 - x1) / 2, (y1 - y0) / 2]], depth: 0.02, bevel: 0, g: 14, ...o });
export const ROW = Object.freeze({ x: -1.28, k: 0.154, h: 0.17 });
/** One row of 24 cells, coloured by boat; `was`: the row to compare with, each changed cell gets a dot; right: what stands at its end. */
export function row(id, n, name, classes, { was = null, right } = {}) {
  const y = line(n); const out = [say(`${id}-name`, name, y)]; let i = 0;
  while (i < classes.length) { let e = i; while (e < classes.length && classes[e] === classes[i]) e += 1; out.push(plate(`${id}-run${i}`, ROW.x + ROW.k * i + 0.004, ROW.x + ROW.k * e - 0.004, y - ROW.h / 2, y + ROW.h / 2, BOATS[classes[i]])); i = e; }
  out.push({ id: `${id}-ticks`, kind: 'tubes', straight: true, material: 'iron', channel: 3, tint: TINT.ink, thick: 0.005, g: 10, paths: range(classes.length - 1).map((k) => [on(ROW.x + ROW.k * (k + 1), y - ROW.h / 2, 0.02), on(ROW.x + ROW.k * (k + 1), y + ROW.h / 2, 0.02)]) });
  const other = was ? classes.flatMap((c, k) => (c !== was[k] ? [k] : [])) : []; if (other.length) out.push({ id: `${id}-dots`, kind: 'spheres', material: 'stone', channel: 3, tint: TINT.ink, radius: 0.036, points: other.map((k) => on(ROW.x + ROW.k * (k + 0.5), y, 0.018)), g: 20 });
  if (right !== undefined) out.push(say(`${id}-count`, String(right), y, { x: EDGE, align: 'right', ink: 'gold' }));
  return out;
}
/** Upright bars side by side, one body: heights in slate units. */
export const columns = (id, xs, hs, y, tint, thick) => { const paths = xs.flatMap((x, i) => (hs[i] > 0.005 ? [[on(x, y, 0.02), on(x, y + hs[i], 0.02)]] : [])); return paths.length ? [{ id, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint, thick, g: 60, float: 'bars drawn on the slate', paths }] : []; };
export const rule = (id, x0, x1, y, tint = TINT.grey) => ({ id, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint, thick: 0.008, g: 14, float: 'a line on the slate', paths: [[on(x0, y, 0.014), on(x1, y, 0.014)]] });
export const plot = (id, pts, tint, thick = 0.016) => ({ id, kind: 'tubes', smooth: 'a curve of a smooth law', material: 'chalk', channel: 3, tint, thick, g: 60, float: 'a line on the slate', paths: [pts.map(([x, y]) => on(x, y, 0.02))] });

// ---- a run as things that move --------------------------------------------------------------------------------------------------------------------
/**
 * The film's timetable of a run: which rounds (or single visits of one) are played, from when, for how long. `plan`: [{ round (0 the first), t0, dur, visits?: [from, to) }].
 * Each visit: the walker comes with the rope of the boat that won, the boat is hauled the part a of the way, the caps change.
 */
export function timetable(run, plan, { centres = V.CENTRES, start = V.START, ends } = {}) {
  const first = plan[0]; const zero = first.round ? run.rounds[first.round - 1] : run.first; const cut = first.visits?.[0] ?? 0; let w = cut ? run.rounds[first.round].visits[cut - 1].w : zero.w;
  const e = ends ? [...ends] : V.lastCalled(run, first.round, start); for (let i = 0; i < cut; i += 1) { const v = run.rounds[first.round].visits[i]; e[v.j] = v.k; }
  const G = centres === V.CENTRES ? V.G : V.FOLD_G; let caps = V.D.classes(G, w); const begin = Object.freeze({ caps, places: w.map((u) => V.middle(u, centres)), ends: e.map((k) => centres[k]) }); let whose = begin.places; const rope = [...begin.ends]; const visits = []; const changes = centres.map(() => []); let last = null;
  for (const p of plan) { const all = run.rounds[p.round].visits; const [a, b] = p.visits ?? [0, all.length]; const n = b - a; const lead = visits.length ? Math.min(0.5, p.dur * 0.16) : 0; const slot = (p.dur - lead) / n;
    for (let i = a; i < b; i += 1) { const v = all[i]; const t0 = p.t0 + (i > a ? lead + (i - a) * slot : 0); const t1 = p.t0 + lead + (i - a + 1) * slot; w = v.w; const places = whose.map((x, j) => (j === v.j ? V.middle(w[j], centres) : x)); const now = V.D.classes(G, w);
      now.forEach((c, k) => { if (c !== caps[k]) changes[k].push(Object.freeze({ t: t1 - 0.12 * (t1 - t0), from: caps[k], to: c })); }); visits.push(Object.freeze({ t0, t1, slot, c: centres[v.k], k: v.k, j: v.j, came: last ?? centres[v.k], was: whose, places, ropes: [...rope], round: p.round })); rope[v.j] = centres[v.k]; last = centres[v.k]; whose = places; caps = now; } }
  return Object.freeze({ centres, beside: besideOf(centres), begin, visits, changes, end: visits.at(-1)?.t1 ?? 0 });
}
const WALK = 0.42; const PULLED = 0.9;
/** The walker stands beside the bollard, half way to the one before it (in inputs), and hauls between the two. */
export const BESIDE = 100 / 24; const besideOf = (centres) => (centres === V.CENTRES ? BESIDE : V.PITCH / 2);
/** What stands where at film time l. */
export function moment(T, l) {
  let i = -1; while (i + 1 < T.visits.length && T.visits[i + 1].t0 <= l) i += 1; const v = T.visits[i];
  const caps = T.changes.map((list, k) => { let j = T.begin.caps[k]; let hop = 1; for (const c of list) { if (l < c.t) break; const u = clamp01((l - c.t) / HOP.long); j = u < 0.5 ? c.from : c.to; hop = u; } return { j, hop }; });
  if (!v) return { places: T.begin.places, ends: T.begin.ends, caps, who: (T.visits[0]?.c ?? T.centres[0]) - T.beside, step: 0, high: 0, hand: T.begin.places.map(() => 0), pull: 0, active: null };
  const u = clamp01((l - v.t0) / (v.t1 - v.t0)); const go = ease(clamp01(u / WALK)); const drag = ease(clamp01((u - WALK) / (PULLED - WALK))); const over = u >= 1; const settle = 1 - ease(clamp01((u - PULLED) / (1 - PULLED))); const next = T.visits[i + 1];
  const who = lerp(v.came, v.c, go) - T.beside; const high = 1 - ease(clamp01((u - WALK) / 0.1)); const hold = over ? 0 : Math.min(ease(clamp01(u / 0.2)), settle); const ends = v.ropes.map((c, j) => (j === v.j ? lerp(c, v.c, go) : c));
  return { places: v.was.map((p, j) => lerp(p, v.places[j], drag)), ends, caps, who, step: go < 1 && Math.abs(v.c - v.came) > 0.1 ? sin(l * 2 * PI * 2.2) : 0, hand: v.was.map((_, j) => (j === v.j ? hold : 0)), pull: 2 * drag, high, active: over && !(next && next.t0 - l < 0.05) ? null : v };
}
/** From one moment to another (a jump in the run, said by a caption): everything glides, caps change half way. */
export const between = (a, b, u) => (u <= 0 ? a : u >= 1 ? b : { places: a.places.map((p, j) => lerp(p, b.places[j], ease(u))), ends: a.ends.map((p, j) => lerp(p, b.ends[j], ease(u))), who: lerp(a.who, b.who, ease(u)), step: sin(u * 4 * PI), hand: a.hand.map(() => 0), pull: 0, high: 0, loop: false, active: null, caps: a.caps.map((c, k) => (c.j === b.caps[k].j ? b.caps[k] : { j: u < 0.5 ? c.j : b.caps[k].j, hop: u })) });
/** The whole harbour at a moment. centres: where the bollards stand. */
export function scene(q, m, centres = V.CENTRES) {
  const hand = Math.max(...m.hand); return [...harbour(q), ...slate(q), ...centres.flatMap((c, i) => bollard(q, i, c, m.caps[i].j, m.caps[i].hop)), ...m.places.flatMap((c, j) => [...boat(q, j, c), ...painter(q, j, c, m.ends[j], { hand: m.hand[j], who: m.who, high: m.high, loop: m.loop !== false })]), ...walker(q, m.who, { step: m.step, hand, pull: m.pull })];
}
