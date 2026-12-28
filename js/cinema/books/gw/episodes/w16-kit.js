/**
 * Film w16 (book gw): the reef stone and the living crusts on it.
 * A stone is a lobed boulder with a nearly level top, wet, in a shallow pool. The crusts are thin sheets on it, told apart by build as well as by
 * colour: 1 an orange sponge (pores and a few raised vents), 2 a rose coralline crust (hard knobs), 3 a pale sheet of moss animals (rows of small
 * chambers). Each has a raised, paler growing rim; at every border the rim is that of the crust that covers, and it lies on the other.
 *
 * AREAS ARE THE ACTIVITIES, exactly. On a unit disc a patch is the cap cut off by a circle that meets the edge at right angles (`capArea`), so a
 * patch can grow from a speck at the edge, through half the disc, to all of it. Shears then make the shapes lobed; a shear keeps every area.
 * WHERE. During a change of leader the old leader and the new share the disc along one front, which starts at the direction q_k; the third is a cap a
 * quarter turn on. The old leader dies out opposite q_k, which is where it will start again two turns later. So no front ever jumps or runs back.
 */
import { set, lab, win, ease, clamp01, txt, range, TOP, lerp, hash, slab, bar, proof } from './w01-kit.js';
import { covererOf, coveredBy } from '../../../../core/gw/rivals.js';

export { set, lab, win, ease, clamp01, txt, range, TOP, lerp, hash, slab, bar, proof };
export const TINT = Object.freeze({ crust: Object.freeze(['#e8792c', '#c2476f', '#cfd6e6']), rim: Object.freeze(['#ffbe7d', '#f7a3b8', '#ffffff']), ink: Object.freeze(['#ff9b52', '#ff8fae', '#e6ecfa']), rock: '#8a857a', wet: '#6c6f70', slate: '#34373b', sand: '#d8b47c', red: '#d2452f', bed: '#3d3a34' });
const { PI, cos, sin, tan, atan, hypot, sqrt, max, min } = Math;
export const TALL = 0.62; // the height of a stone's top over the ground, at size 1
export const SHEET = 0.05;

// ---- patches on the unit disc ------------------------------------------------------------------------------------------------------------
/** The part of the disc in the cap of half angle a (0 to pi) at its edge. */
export function capArea(a) { if (a > PI / 2) return 1 - capArea(PI - a); if (a <= 0) return 0; if (PI / 2 - a < 1e-7) return 0.5; const r = tan(a); const f = PI / 2 - a; return (a - sin(2 * a) / 2 + r * r * (f - sin(2 * f) / 2)) / PI; }
function solve(f, want) { let a = 0; let b = PI; for (let i = 0; i < 30; i += 1) { const m = (a + b) / 2; if (f(m) < want) a = m; else b = m; } return (a + b) / 2; }
export const capOf = (area) => solve(capArea, clamp01(area));
/** Is p in the cap (direction q, half angle a)? One line holds for small caps, the half disc and nearly full ones. */
const inCap = (p, q, a) => 2 * (p[0] * q[0] + p[1] * q[1]) - (1 + p[0] * p[0] + p[1] * p[1]) * cos(a);
/** n + 1 points of the cap's inner front, from its clockwise end to the other. */
function front(q, a, n) { const m = tan(PI / 4 - a / 2); return range(n + 1).map((i) => { const s = -sin(PI / 2 * (1 - 2 * i / n)); const d = 1 + m * m * s * s; const u = [m * (1 + s * s) / d, s * (1 - m * m) / d]; return [u[0] * q[0] - u[1] * q[1], u[0] * q[1] + u[1] * q[0]]; }); }
const rimArc = (from, to, n) => range(n + 1).map((i) => { const a = lerp(from, to, i / n); return [cos(a), sin(a)]; });
const cross = (a, b) => (a[0] * b[1] - a[1] * b[0]) / 2;
/** The signed area swept from the centre by the parts of a line where f > 0. */
function swept(line, f) {
  let s = 0; for (let i = 1; i < line.length; i += 1) { const a = line[i - 1]; const b = line[i]; const u = f(a); const v = f(b); if (u <= 0 && v <= 0) continue; const k = u / (u - v); const c = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; s += u > 0 && v > 0 ? cross(a, b) : u > 0 ? cross(a, c) : cross(c, b); }
  return s;
}
/** The part of the disc common to two caps. */
function common(q, a, r, b) {
  const g = Math.atan2(r[1], r[0]); const h = Math.atan2(q[1], q[0]); const n = 40;
  const mine = [...rimArc(g - b, g + b, n), ...front(r, b, n).reverse().slice(1)]; const other = front(q, a, n).reverse();
  if (capOverlap(h, a, g, b) <= 0) return 0;
  return max(0, (swept(mine, (p) => inCap(p, q, a)) + swept(other, (p) => inCap(p, r, b))) / PI);
}
const capOverlap = (h, a, g, b) => { let d = Math.abs(h - g) % (2 * PI); if (d > PI) d = 2 * PI - d; return a + b - d; };

/** The moment in each reign when the leader is largest; the pair at the front changes there, when both others are small. */
export function heights(run) { const ts = [0, ...run.turns.map((t) => t.t), run.T]; return run.leaders.map((who, i) => { if (i === 0) return 0; let at = ts[i]; let best = -1; for (let t = ts[i]; t < ts[i + 1]; t += 0.1) { const v = run.at(t)[who]; if (v > best) { best = v; at = t; } } return at; }); }
const HEIGHTS = new WeakMap();
/** Who meets whom at the front at time t: { old, next, third, k } */
export function meeting(run, t) {
  if (!HEIGHTS.has(run)) HEIGHTS.set(run, heights(run)); const H = HEIGHTS.get(run); let k = 0; while (k + 1 < H.length && t >= H[k + 1]) k += 1;
  const old = run.leaders[k]; const next = run.leaders[k + 1] ?? covererOf(old); return { old, next, third: 3 - old - next, k };
}
const LEAST = 0.0006; // below this part of the stone a patch is not drawn
/** The caps of a moment: sizes x (their sum at most 1) and who meets whom. turn: the direction of front 0. */
export function plan(x, { old, next, third, k }, turn = 0.35) {
  const S = x.reduce((a, b) => a + b, 0); const dir = (i) => [cos(turn + i * PI / 2), sin(turn + i * PI / 2)]; const q = dir(k); const r = dir(k + 1);
  const b = capOf(x[third] / S); const want = x[next] / S;
  const a = x[third] / S < LEAST ? capOf(want) : solve((v) => capArea(v) - common(q, v, r, b), want);
  return { S, old, next, third, q, r, a, b };
}

// ---- from the disc to the stone ----------------------------------------------------------------------------------------------------------
/** The stone's top holds a disc of area 1 as an ellipse with half axes A and B; shears of small waves lobe every edge and keep each area. */
export const STONE = Object.freeze({ A: 2.1, B: 1.32 });
export const UNIT = PI * STONE.A * STONE.B; // the area that stands for 1, at size 1
export function toStone(p, S = 1) {
  const g = sqrt(S); let x = p[0] * STONE.A * g; let y = p[1] * STONE.B * g;
  x += 0.075 * sin(3.1 * y + 0.6) + 0.035 * sin(8.3 * y + 2.1); y += 0.07 * sin(2.7 * x + 1.3) + 0.04 * sin(7.1 * x + 0.4); x += 0.028 * sin(11.3 * y + 1.1); y += 0.022 * sin(13.7 * x + 0.2); return [x, y];
}
const r3 = (v) => Math.round(v * 500) / 500;
const OVER = 1.006; // the crusts on top reach a hair further out, so the one below does not show under their outer edge
const flat = (line, S, k) => line.map((p) => { const [x, y] = toStone(p, S); return [r3(x * k), r3(-y * k)]; });

const seeds = (n, s) => range(n).map((i) => { const r = sqrt((i + 0.5) / n) * 0.97; const a = i * 2.399963 + s; return [r * cos(a), r * sin(a)]; });
const rows = (n, gap) => range(n).flatMap((j) => range(n).map((i) => [(i - n / 2 + (j % 2) / 2) * gap, (j - n / 2) * gap * 1.45])).filter(([x, y]) => hypot(x, y) < 0.965);
const GRAIN = Object.freeze({ pore: seeds(150, 0.3), vent: seeds(17, 1.9), knob: seeds(210, 2.7), lump: seeds(34, 0.9), cell: rows(26, 0.082), wide: rows(17, 0.13) });

/**
 * The living mat. x: three sizes; meet: who meets whom ({ old, next, third, k }); pos: the middle of the stone's top; size: scale.
 * -> pieces p-1.., p-rim1.., and their grain
 */
export function mat(p, x, meet, { pos = [0, TOP + TALL, 0], size: k = 1, turn, alpha, fine = k === 1 } = {}) {
  const c = plan(x, meet, turn); const { S, q, r, a, b, old, next, third } = c; const o = alpha === undefined ? {} : { alpha };
  const owner = (u) => (x[third] >= LEAST && inCap(u, r, b) > 0 ? third : x[next] >= LEAST && inCap(u, q, a) > 0 ? next : old);
  const y0 = pos[1]; const shown = (i) => x[i] >= LEAST;
  const inside = (u, f) => [u[0] * f, u[1] * f];
  const sheet = (i, line, lift) => ({ id: `${p}-c${i + 1}`, kind: 'extrude', material: ['wax', 'chalk', 'leaf'][i], channel: 2, tint: TINT.crust[i], pos: [pos[0], y0 + (SHEET + lift) / 2, pos[2]], rot: [-PI / 2, 0, 0], outline: flat(line, S, k), depth: SHEET + lift, bevel: 0.012, g: 160, ...o });
  const capLine = (d, h) => { const g = Math.atan2(d[1], d[0]); return [...rimArc(g - h, g + h, max(8, Math.round(h * 26))).map((u) => inside(u, OVER)), ...front(d, h, 26).reverse().slice(1, -1)]; };
  const out = [sheet(old, rimArc(0, 2 * PI, fine ? 84 : 60).slice(0, -1), 0)]; if (shown(next)) out.push(sheet(next, capLine(q, a), 0.022)); if (shown(third)) out.push(sheet(third, capLine(r, b), 0.044));
  // The rims. Each line is walked and cut wherever the crust that owns the rim there changes.
  const paths = [[], [], []]; const walk = (line, who) => { let run = []; let now = -1; const end = () => { if (now >= 0 && run.length > 1) paths[now].push(run); }; for (const u of line) { const w = who(u); if (w !== now) { const joint = run.at(-1); end(); run = joint && now >= 0 && w >= 0 ? [joint] : []; now = w; } if (w >= 0) { const [fx, fy] = flat([u], S, k)[0]; run.push([pos[0] + fx, y0 + SHEET + 0.035, pos[2] - fy]); } } end(); };
  const over = (i, j) => (covererOf(j) === i ? i : j);
  walk(rimArc(0, 2 * PI, fine ? 150 : 72), (u) => owner(inside(u, 0.999)));
  if (shown(next)) walk(front(q, a, fine ? 44 : 26), (u) => (x[third] >= LEAST && inCap(u, r, b) > 0 ? -1 : over(old, next)));
  if (shown(third)) walk(front(r, b, 44), (u) => over(third, inCap(u, q, a) > 0 && shown(next) ? next : old));
  range(3).forEach((i) => { if (paths[i].length) out.push({ id: `${p}-rim${i + 1}`, kind: 'tubes', smooth: 'a living rim grows in curves', material: 'chalk', channel: 3, tint: TINT.rim[i], paths: paths[i], thick: 0.036 * sqrt(k), g: 120, ...o }); });
  // Growth lines: where each front stood before, as rings on its own crust.
  const lines = [[], [], []]; const back = (d) => [-d[0], -d[1]]; const was = (i, d, h) => { if (!shown(i)) return; for (const f of fine ? [0.86, 0.7, 0.54, 0.38] : [0.72, 0.44]) { let part = []; for (const u of front(d, h * f, 30)) { if (hypot(u[0], u[1]) < 0.985 && owner(u) === i) part.push([pos[0] + flat([u], S, k)[0][0], y0 + SHEET + (i === old ? 0.004 : i === next ? 0.026 : 0.048), pos[2] - flat([u], S, k)[0][1]]); else { if (part.length > 2) lines[i].push(part); part = []; } } if (part.length > 2) lines[i].push(part); } };
  was(next, q, a); was(third, r, b); was(old, back(q), PI - a);
  range(3).forEach((i) => { if (lines[i].length) out.push({ id: `${p}-ring${i + 1}`, kind: 'tubes', smooth: 'growth lines follow the rim', material: 'chalk', channel: 2, tint: ['#b4531a', '#e58aa6', '#eef2fb'][i], paths: lines[i], thick: 0.016 * sqrt(k), g: 60, ...o }); });
  const g = sqrt(S); const on = (list, i) => list.map((u) => [u[0] / g, u[1] / g]).filter((u) => hypot(u[0], u[1]) < 0.955 && owner(u) === i && clearOf(u));
  const clearOf = (u) => (!shown(next) || Math.abs(inCap(u, q, a)) > 0.05) && (!shown(third) || Math.abs(inCap(u, r, b)) > 0.05);
  const beads = (id, list, i, radius, material, tint, lift) => { const pts = on(list, i).map((u) => { const [fx, fy] = flat([u], S, k)[0]; return [pos[0] + fx, y0 + SHEET + lift, pos[2] - fy]; }); if (pts.length && shown(i)) out.push({ id: `${p}-${id}`, kind: 'spheres', material, channel: 3, tint, points: pts, radius: radius * k, g: 40, ...o }); };
  const some = (list) => (fine ? list : list.filter((_, i) => i % 3 === 0)); beads('pore', some(GRAIN.pore), 0, 0.026, 'earth', '#8c3a10', 0.024); beads('vent', some(GRAIN.vent), 0, 0.075, 'stone', '#ffa45e', 0.03);
  beads('knob', some(GRAIN.knob), 1, 0.05, 'stone', '#e0688c', 0.03); beads('lump', some(GRAIN.lump), 1, 0.088, 'stone', '#d2557c', 0.022);
  beads('cell', fine ? GRAIN.cell : GRAIN.wide, 2, fine ? 0.042 : 0.06, 'stone', '#f4f7ff', 0.03);
  return out;
}
const SPOTS = seeds(260, 0);
/** The middle of each crust's visible part on the stone, or null when it is too small to carry a number. */
export function middles(x, meet, { pos = [0, TOP + TALL, 0], size: k = 1, turn } = {}, least = 0.02) {
  const c = plan(x, meet, turn); const sum = range(3).map(() => [0, 0, 0]); const g = sqrt(c.S);
  for (const u of SPOTS) { const w = inCap(u, c.r, c.b) > 0 ? c.third : inCap(u, c.q, c.a) > 0 ? c.next : c.old; const s = sum[w]; s[0] += u[0]; s[1] += u[1]; s[2] += 1; }
  return sum.map(([sx, sy, n], i) => { if (x[i] < least || !n) return null; return [pos[0] + (sx / n) * STONE.A * g * k, pos[1] + SHEET, pos[2] + (sy / n) * STONE.B * g * k]; });
}
const LEAN = 0.62; // tablets and numbers lean back, to face a viewer who looks down
/** A crust's number, leaning back; light on the two coloured crusts, dark on the pale one. */
export const number = (id, i, at, h) => ({ ...txt(id, String(i + 1), at, { h }), rot: [-LEAN, 0, 0], tint: ['#ffffff', '#ffffff', '#1c2230'][i] });
/** The numbers 1, 2, 3 standing on their crusts. */
export const marks = (p, x, meet, o = {}) => middles(x, meet, o, o.least).flatMap((m, i) => (m ? [number(`${p}-m${i + 1}`, i, [m[0], m[1] + 0.22 * (o.size ?? 1) ** 0.5, m[2] + 0.1], 0.4 * (o.size ?? 1) ** 0.5)] : []));

const lobed = (a, b, s, n = 40) => range(n).map((i) => { const t = (i / n) * 2 * PI; const w = 1 + 0.045 * sin(3 * t + s) + 0.03 * sin(5 * t + 2.3 * s) + 0.018 * sin(11 * t + s); return [r3(a * w * cos(t)), r3(b * w * sin(t))]; });
/** The reef stone: two worn courses, the top one just wider than the mat; pebbles and a shallow pool at its foot. */
export function rock(p, { at = [0, 0], size: k = 1, s = 1, pool = true } = {}) {
  const [x, z] = at; const course = (id, a, b, y0, y1, bevel, tint, v) => ({ id: `${p}-${id}`, kind: 'extrude', material: 'stone', channel: 1, tint, pos: [x, TOP + ((y0 + y1) / 2) * k, z], rot: [-PI / 2, 0, 0], outline: lobed(a * k, b * k, v), depth: (y1 - y0) * k, bevel: bevel * k, g: 150 });
  const out = [course('foot', 2.78, 1.94, 0, 0.4, 0.13, TINT.wet, s + 1.4), course('top', 2.52, 1.7, 0.3, TALL, 0.12, TINT.rock, s)];
  const pebbles = range(11).map((i) => { const a = i * 2.4 + s; const f = 1.13 + 0.12 * hash(i, 3); return [x + 2.8 * f * k * cos(a), TOP + 0.05 * k, z + 1.98 * f * k * sin(a)]; }); out.push({ id: `${p}-pebbles`, kind: 'spheres', material: 'stone', channel: 1, tint: '#77716a', points: pebbles, radius: 0.12 * k, g: 40 });
  if (pool) out.push({ id: `${p}-pool`, kind: 'water', material: 'water', channel: 2, pos: [x, TOP + 0.1, z], radius: 3.5 * k, ripple: [x, z, 3, 0.35], g: 90 }, ...[[-2.15, 0.62, 0.15], [1.95, 0.88, 0.2], [0.35, 1.5, 0.11]].map(([a, b, r], i) => ({ id: `${p}-puddle${i}`, kind: 'water', material: 'water', channel: 2, pos: [x + a * k, TOP + (TALL + 0.012) * k, z + b * k], radius: r * k, g: 10 })));
  return out;
}
export const ground = (p, d = 5.4, o = {}) => [{ id: `${p}-bed`, kind: 'slab', material: 'stone', channel: 1, tint: TINT.bed, pos: [0, TOP - 0.03, 0], size: [13, 0.06, d], g: 170, k: 0.3, ...o }];
/** A small tablet in a crust's colour with words on it, standing in front. */
export const chip = (id, i, words, [x, z], { h = 0.24, w = 0.86, tall = 0.42, foot = TOP, ink = 'chalk' } = {}) => { const [c, n] = [Math.cos(LEAN), Math.sin(LEAN)]; const y = foot + 0.02 + (tall / 2) * c; return [
  { id: `${id}-plate`, kind: 'slab', material: 'stone', channel: 1, tint: i === null ? TINT.slate : ['#a34a12', '#8c2b4c', '#5f6b87'][i], pos: [x, y, z], rot: [-LEAN, 0, 0], size: [w, tall, 0.08], g: 24 },
  { ...txt(`${id}-t`, words, [x, y + 0.16 * n, z + 0.16 * c], { h, ink }), rot: [-LEAN, 0, 0] }]; };
/** A little tile of a crust, lying on something: its colour, lobed, with a rim. */
export const tile = (id, i, [x, y, z], r = 0.14) => { const o = lobed(r, r, i + 2, 24); return [{ id: `${id}-tile`, kind: 'extrude', material: ['wax', 'chalk', 'leaf'][i], channel: 2, tint: TINT.crust[i], pos: [x, y + 0.03, z], rot: [-PI / 2, 0, 0], outline: o, depth: 0.06, bevel: 0.012, g: 24 }, { id: `${id}-edge`, kind: 'tubes', smooth: 'a living rim grows in curves', material: 'chalk', channel: 3, tint: TINT.rim[i], paths: [[...o, o[0]].map(([u, v]) => [x + u, y + 0.06, z - v])], thick: 0.018, g: 20 }]; };
