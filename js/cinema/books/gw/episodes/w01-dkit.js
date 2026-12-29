/**
 * What the two dives of film w01 share: a wall of dressed stone or brick with a writing slate hung on it over the thing the scene is about, a
 * floor, and a scene helper. Desktop and phone see the whole wall at once, so the thing and its law stand in one picture.
 * On the slate: a text height of TALL; line n from the top; a plot field below the lines, x and y from 0 to 1.
 */
import { set as plainSet, lab, win, ease, clamp01, range, TOP, lerp } from './w18-kit.js';
import { timesOf, durOf, T4, T5, T6 } from './w01-play.js';
import { pose } from './w12-play.js';

export { lab, win, ease, clamp01, range, TOP, lerp, T4, T5, T6, timesOf, durOf };
export const INK = Object.freeze({ chalk: '#f4f1e8', gold: '#ffcf5a', ice: '#a9d8ff', rose: '#ff9d8a', grey: '#aab4bc' });
export const WALL = Object.freeze({ w: 6.1, h: 3.94, z: -0.86, d: 0.2 }); const FACE = WALL.z + WALL.d / 2 + 0.052;
export const SLATE = Object.freeze({ w: 5.8, h: 1.6, y: 2.25, z: FACE + 0.02 });
export const TALL = 0.23; const EDGE = 2.78; const CARD = 3.4;

/** The floor (it runs out of the frame on purpose), the wall with its courses, the slate in its frame on two iron pins. */
export function room(q, { wall = '#6f6a62', joint = '#4c4842', bed = '#35322e', course = 0.335 } = {}) {
  const rows = range(Math.floor(WALL.h / course)).map((i) => (i + 1) * course).filter((y) => y < WALL.h - 0.05); const x = WALL.w / 2;
  const heads = rows.flatMap((y, i) => range(9).map((k) => -x + ((k + (i % 2 ? 0.5 : 1)) * WALL.w) / 9).filter((u) => Math.abs(u) < x - 0.05).map((u) => [[u, TOP + y - course, FACE], [u, TOP + y, FACE]]));
  const slab = (id, y, z, w, h, d, material, tint, g) => ({ id: `${q}-${id}`, kind: 'slab', material, channel: 1, tint, pos: [0, TOP + y, z], size: [w, h, d], g, k: 0.45 });
  return [
    { id: `${q}-room-bed`, kind: 'slab', material: 'stone', channel: 1, tint: bed, pos: [0, TOP - 0.03, 0], size: [14, 0.06, 4.4], g: 200, k: 0.35 },
    slab('room-wall', WALL.h / 2, WALL.z, WALL.w, WALL.h, WALL.d, 'stone', wall, 420),
    { id: `${q}-room-joints`, kind: 'tubes', straight: true, material: 'iron', channel: 1, tint: joint, thick: 0.007, g: 60, k: 0.4, paths: [...rows.map((y) => [[-x, TOP + y, FACE], [x, TOP + y, FACE]]), ...heads] },
    slab('room-frame', SLATE.y + SLATE.h / 2, SLATE.z - 0.012, SLATE.w + 0.1, SLATE.h + 0.06, 0.03, 'wood', '#5b3f25', 60),
    slab('room-slate', SLATE.y + SLATE.h / 2, SLATE.z + 0.01, SLATE.w, SLATE.h, 0.03, 'stone', '#262b31', 260),
  ];
}
const on = (x, y, h = 0) => [x, TOP + SLATE.y + y, SLATE.z + 0.082 + h];
export const lineY = (n) => SLATE.h - 0.17 - 0.262 * n;
export const say = (id, text, n, { x = -EDGE, ink = 'chalk', align = 'left', y = lineY(n) } = {}) => ({ id, kind: 'text', material: 'chalk', channel: 3, tint: INK[ink] ?? ink, text, pos: on(x, y, 0.015), height: TALL, font: 'mono', align, g: 60 });
/** The plot field: under `lines` lines of text, between two margins. */
export const field = (lines = 2, x0 = -2.45, x1 = 2.65) => { const y0 = 0.1; const y1 = SLATE.h - 0.2 - 0.262 * lines; return { x0, x1, y0, y1, p: (u, v) => on(lerp(x0, x1, u), lerp(y0, y1, v)) }; };
export const axes = (id, f) => ({ id, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint: INK.grey, thick: 0.008, g: 40, paths: [[f.p(0, 1.02), f.p(0, 0), f.p(1, 0)]] });
/** A curve of the points (u, v(u)) from u = from to `to`, drawn as far as it has come. */
export function curve(id, f, v, to, { ink = 'chalk', from = 0, n = 90, thick = 0.016 } = {}) {
  if (to - from < 0.012) return []; const k = Math.max(3, Math.ceil(n * (to - from)));
  return [{ id, kind: 'tubes', smooth: 'a curve of a computed run', material: 'chalk', channel: 3, tint: INK[ink] ?? ink, thick, g: 50, paths: [range(k + 1).map((i) => { const u = lerp(from, to, i / k); return f.p(u, clamp01(v(u))); })] }];
}
export const mark = (id, f, u, v0, v1, ink = 'grey') => ({ id, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint: INK[ink], thick: 0.008, g: 12, paths: [[f.p(u, v0), f.p(u, v1)]] });

const rise = (l, t) => clamp01((l - t) / 0.4);
/** Slate pieces appear softly from time t on, and never while the chapter's title stands over the picture. */
export const from = (l, t, pieces) => { const s = Math.max(t, CARD); return l > s ? [pieces].flat(3).map((p) => ({ ...p, alpha: (p.alpha ?? 1) * rise(l, s) })) : []; };
export const set = (q, layout, labels) => plainSet(q, layout, labels);
/** Where a note hangs: a point low and far behind the things. A phone's camera stands more than twice as far off as a desktop's, so there the point falls lower
 * under the things (a note takes two lines on a phone), while on a desktop it stays between the things and the caption. */
const NOTE_AT = [0, TOP - 1.53, -3.5];
export const note = (text, l, start = 0.5, end = 40) => lab('brk', text, NOTE_AT, { tone: 'note', size: 'xs', alpha: win(l, start, start + 0.5, end, end + 0.4), keep: true, end: 'foot' });

const LOOK = [0, TOP + 1.36, -0.3];
export const PH = Object.freeze({ look: Object.freeze([0, TOP + 1.5, -0.3]), span: 6.75 });
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const next = { dur: 1.0, stagger: 0.2 };
function camOf(n) {
  const T = timesOf(n); const dur = durOf(n); const p = pose({ look: LOOK, width: 10.4, elev: 7 }); const slide = (s) => [p.pos[0] + s * 0.14, p.pos[1], p.pos[2]];
  return range(n).flatMap((i) => [{ at: i === 0 ? 0 : T[i] + 1.2, ...p, pos: slide(-1), phone: PH }, { at: i === n - 1 ? dur - 0.7 : T[i + 1] + 0.3, ...p, pos: slide(1), phone: PH }]);
}
export const sc = (o) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...(typeof b === 'string' ? { say: b } : b), at: T[i] }));
  return { ...o, look: PH, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? { at: b.at, ...next } : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n) };
};
export const badge = (text) => ({ text, up: 0.9 });
/** A check over cases: the first fault, or the count. */
export function every(cases, test) { for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c)}: ${r}` }; } return { ok: true, cases: cases.length }; }
