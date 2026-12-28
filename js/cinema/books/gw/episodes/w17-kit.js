/**
 * Film w17 (book gw): a net in still water. Built as a square lift net is: four stakes, a head rope between them, and hand-knotted
 * netting whose rows of loops are tied to the row before, so that the meshes are diamonds. Worn stones are lashed in at knots. Between the
 * stones run thicker cords of two twisted strands: these are the rivalries, and the netting only carries the stones.
 *
 * HEIGHTS ARE THE ACTIVITIES, exactly: stone i hangs at `levelOf(x_i)`. The netting is a smooth sheet through the stones and the head rope.
 */
import { set, lab, win, ease, clamp01, txt, range, TOP, lerp, hash, slab as kitSlab } from './w01-kit.js';

export { set, lab, win, ease, clamp01, txt, range, TOP, lerp, hash, kitSlab };
export const TINT = Object.freeze({ mesh: '#8fa08c', cord: '#e2b257', dim: '#8d7750', rope: '#b99a63', stake: '#6a4c30', bed: '#8b8468', stones: Object.freeze(['#9a5638', '#3d718c', '#66803c', '#805083']), lash: '#d9c79a', slate: '#34373b', stream: '#7fd4f2', weed: '#4f7d4a', red: '#d2452f' });
export const PLAN = Object.freeze({ X: 2, Z: 1.6, K: 12, R: 10, rim: -0.62, four: Object.freeze([[2, 7], [10, 7], [6, 1], [6, 5]]), radius: 0.19 });
const LOW = -1.38; const HIGH = 1.15;
/** The height of the middle of a stone of activity x, before any scaling. */
export const levelOf = (x) => LOW + HIGH * x;
const node = (k, r) => [(k / PLAN.K * 2 - 1) * PLAN.X, (r / PLAN.R * 2 - 1) * PLAN.Z];
export const spotOf = (i) => node(...PLAN.four[i]);
const mask = ([x, z]) => (1 - (x / PLAN.X) ** 4) * (1 - (z / PLAN.Z) ** 4);
const bell = (a, b) => Math.exp(-((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) / 1.1);
const slack = ([x, z]) => { const u = (x / PLAN.X) ** 2; const v = (z / PLAN.Z) ** 2; return PLAN.rim - 0.1 * ((1 - u) * v + (1 - v) * u) - 0.22 * mask([x, z]); };
function solve(A, b) { const n = b.length; const M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c += 1) { let p = c; for (let r = c + 1; r < n; r += 1) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r += 1) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k += 1) M[r][k] -= f * M[c][k]; } } return M.map((r, i) => r[n] / r[i]); }
/** The sheet through the stones: (x, z) -> height. */
export function sheetOf(x) { const s = x.map((_, i) => spotOf(i)); const w = solve(s.map((p) => s.map((q) => mask(p) * bell(p, q))), s.map((p, i) => levelOf(x[i]) - slack(p))); return (p) => slack(p) + mask(p) * s.reduce((v, q, i) => v + w[i] * bell(p, q), 0); }

const thread = (id, paths, thick, tint, o = {}) => ({ id, kind: 'tubes', smooth: 'a cord bends in curves', material: 'thread', channel: 2, tint, paths, thick, g: 90, ...o });
/** Two strands laid round each other, from a to b, hanging by `sag` in the middle. */
export function twisted(a, b, { sag = 0.09, r = 0.02, turns = 5, n = 22 } = {}) {
  const d = b.map((v, i) => v - a[i]); const flat = Math.hypot(d[0], d[2]) || 1; const side = [-d[2] / flat, 0, d[0] / flat];
  return [0, Math.PI].map((ph) => range(n + 1).map((j) => { const u = j / n; const w = 2 * Math.PI * turns * u + ph; const m = a.map((v, i) => v + d[i] * u); return [m[0] + r * Math.cos(w) * side[0], m[1] - 4 * sag * u * (1 - u) + r * Math.sin(w), m[2] + r * Math.cos(w) * side[2]]; }));
}
/** Where a net's own point (x, y, z) stands in the scene. */
const toWorld = ({ at = [0, 0], k = 1 } = {}) => ([x, y, z]) => [at[0] + k * x, TOP + k * (y - TOP), at[1] + k * z];
export const stoneAt = (x, i, o) => { const [px, pz] = spotOf(i); return toWorld(o)([px, levelOf(x[i]), pz]); };

/** The net with its stones. x: activities (3 or 4 stones). cords: [i, k, alpha?, lit?]. */
export function net(q, x, { at = [0, 0], k = 1, cords = [], numbers = true, g = 1 } = {}) {
  const W = toWorld({ at, k }); const y = sheetOf(x); const P = (kk, r) => { const p = node(kk, r); return W([p[0], y(p), p[1]]); };
  const rows = range(PLAN.R).map((r) => range(PLAN.K + 1).map((c) => P(c, r + ((c + r + 1) % 2))));
  const { X, Z } = PLAN; const edge = (a, b) => range(9).map((j) => { const p = [lerp(a[0], b[0], j / 8), lerp(a[1], b[1], j / 8)]; return W([p[0], y(p), p[1]]); });
  const corners = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]]; const knots = range(PLAN.R - 1).flatMap((r) => range(PLAN.K - 1).filter((c) => (c + r) % 2 === 1).map((c) => P(c + 1, r + 1)));
  const s = x.map((_, i) => stoneAt(x, i, { at, k })); const rad = PLAN.radius * k; const n = 7;
  const pebble = [...range(n + 1).map((j) => { const a = -Math.PI / 2 + (Math.PI * j) / n; return [Math.max(0, rad * 1.12 * Math.cos(a)), rad * 0.92 * Math.sin(a)]; })];
  const out = [
    ...corners.map(([cx, cz], i) => ({ id: `${q}-net-stake${i}`, kind: 'bar', material: 'wood', channel: 1, tint: TINT.stake, a: [W([cx, 0, cz])[0], TOP, W([cx, 0, cz])[2]], b: W([cx, PLAN.rim + 0.2, cz]), thick: 0.045 * k, g: 26 })),
    thread(`${q}-net-rope`, corners.map((c, i) => edge(c, corners[(i + 1) % 4])), 0.03 * k, TINT.rope, { g: 90 * g }),
    thread(`${q}-net-mesh`, rows, 0.0105 * k, TINT.mesh, { g: 420 * g }),
    { id: `${q}-net-knots`, kind: 'spheres', material: 'earth', channel: 2, tint: '#a3b39d', points: knots, radius: 0.024 * k, g: 60 * g },
  ];
  cords.forEach(([i, j, alpha = 1, lit = true]) => { if (alpha > 0.02) out.push(thread(`${q}-net-cord${i + 1}${j + 1}`, twisted(s[i], s[j], { sag: 0.09 * k, r: 0.021 * k }), 0.025 * k, lit ? TINT.cord : TINT.dim, { channel: 3, alpha, g: 60 })); });
  x.forEach((_, i) => {
    const p = s[i]; out.push({ id: `${q}-net-stone${i + 1}`, kind: 'lathe', material: 'stone', channel: 1, tint: TINT.stones[i], pos: p, profile: pebble, g: 80 },
      { id: `${q}-net-lash${i + 1}`, kind: 'ring', material: 'thread', channel: 2, tint: TINT.lash, pos: p, rot: [0, Math.PI / 2 - 0.25, 0], radius: rad * 1.03, thick: 0.017 * k, g: 16 });
    if (numbers) out.push(txt(`${q}-num${i + 1}`, String(i + 1), [p[0], p[1] + 0.42 * k, p[2] + 0.04], { h: 0.28 * Math.sqrt(k), ink: 'chalk' }));
  });
  return out;
}
/** One-way currents: from stone i to stone k, a run of drops with arrow heads, over (or under) the straight line. */
export function stream(q, x, i, k, strength, time, o = {}) {
  const a = stoneAt(x, i, o); const b = stoneAt(x, k, o); const d = b.map((v, c) => v - a[c]); const flat = Math.hypot(d[0], d[2]); const e = [d[0] / flat, d[2] / flat]; const side = [-e[1], e[0]]; const bow = 0.24; const m = 0.17;
  const at = (u0) => { const u = m + (1 - 2 * m) * u0; const h = 4 * u * (1 - u); return [a[0] + d[0] * u + side[0] * bow * h, a[1] + d[1] * u + 0.1 * h, a[2] + d[2] * u + side[1] * bow * h]; };
  const n = Math.max(2, Math.round(5 * strength)); const big = 0.022 + 0.014 * strength; const f = 'drops carried by a current in the water';
  const head = (u, w) => { const t = at(u); const p = at(u - 0.09); return [1, -1].map((s) => [p[0] + s * w * side[0], p[1], p[2] + s * w * side[1]]).flatMap((c, j) => (j ? [t, c] : [c])); };
  return [{ id: `${q}-stream${i + 1}${k + 1}-drops`, kind: 'spheres', material: 'water', channel: 3, tint: TINT.stream, points: range(n).map((j) => at((((j / n + time * 0.16) % 1) + 1) % 1)), radius: big, g: 40, float: f },
    { id: `${q}-stream${i + 1}${k + 1}-head`, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint: '#dff5ff', paths: [head(1, 0.05 + 0.04 * strength), ...(strength > 1 ? [head(0.55, 0.05 + 0.04 * strength)] : [])], thick: 0.008 + 0.004 * strength, g: 20, float: f }];
}

/** The bed of the pool: sand, rays of light, rising bubbles, water weed. */
export function pool(q, l, { d = 4.6, weed = true } = {}) {
  return [{ id: `${q}-bed`, kind: 'slab', material: 'earth', channel: 1, tint: TINT.bed, pos: [0, TOP - 0.03, 0], size: [17, 0.06, d], g: 170, k: 0.35 },
    { id: `${q}-rays`, kind: 'cloud', material: 'light', body: false, k: 0.7, g: 700, points: (j) => { const s = Math.floor(hash(j, 3) * 6); const u = hash(j, 5); return [-4 + 1.5 * s + 0.5 * hash(j, 7) + u * 0.8, 1.3 - 3 * u, -1.9 - 0.5 * hash(j, 9)]; } },
    ...[-3.2, 3.9].map((x, s) => ({ id: `${q}-bubbles${s}`, kind: 'spheres', material: 'glass', channel: 2, tint: '#cfeefa', points: range(6).map((j) => { const u = (((j / 6 + l * 0.07 + s * 0.4) % 1) + 1) % 1; return [x + 0.07 * Math.sin(9 * u + j), TOP + 0.1 + 2.2 * u, -1.6 + 0.05 * Math.cos(7 * u + j)]; }), radius: 0.035, g: 24, float: 'air bubbles rising in the water' })),
    ...(weed ? [-4.1, 4.25].flatMap((x, s) => [{ id: `${q}-weed${s}-stems`, kind: 'tubes', smooth: 'weed sways', material: 'leaf', channel: 1, tint: TINT.weed, paths: range(5).map((i) => range(7).map((j) => [x + 0.11 * i + 0.012 * j * j * Math.sin(l * 0.6 + i + s) + 0.05 * Math.sin(1.6 * j + i), TOP + j * (0.15 + 0.03 * (i % 3)), -1.1 + 0.12 * (i % 2)])), thick: 0.024, g: 60 }]) : [])];
}

/** The gauge: a wooden board with a glass tube of water before it. The cork stands at the number; the brass ring marks the lowest it has been. */
export const GAUGE = Object.freeze({ w: 1.15, low: TOP + 0.34, high: TOP + 1.56, r: 0.17 });
export const corkLevel = (v, [lo, hi]) => lerp(GAUGE.low, GAUGE.high, (v - lo) / (hi - lo));
export function gauge(q, v, least, span, { at = [3.05, 0], marks = [], say = '' } = {}) {
  const [x, z] = at; const G = GAUGE; const y = corkLevel(v, span); const r = G.r; const cyl = (w, h) => [[0, 0], [w, 0], [w, h], [0, h]]; const foot = TOP + 0.1; const top = G.high + 0.22; const tx = x + 0.3;
  return [{ id: `${q}-gauge-foot`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a432b', pos: [x, TOP + 0.05, z], size: [G.w + 0.05, 0.1, 0.5], g: 30 },
    { id: `${q}-gauge-board`, kind: 'slab', material: 'wood', channel: 1, tint: '#3e2f22', pos: [x, (foot + top + 0.42) / 2, z - 0.16], size: [G.w, top + 0.42 - foot, 0.07], g: 80 },
    { id: `${q}-gauge-water`, kind: 'lathe', material: 'wax', channel: 2, tint: '#2f86ad', pos: [tx, foot, z + 0.02], profile: cyl(r * 0.84, Math.max(0.02, y - foot)), g: 60 },
    { id: `${q}-gauge-tube`, kind: 'lathe', material: 'glass', channel: 2, pos: [tx, foot, z + 0.02], profile: [[r, 0], [r, top - foot], [r * 0.9, top - foot]], alpha: 0.55, g: 40 },
    { id: `${q}-gauge-cork`, kind: 'lathe', material: 'wood', channel: 3, tint: '#f2a94e', pos: [tx, y - 0.05, z + 0.02], profile: [[0, 0], [r * 0.8, 0], [r * 0.86, 0.03], [r * 0.86, 0.21], [r * 0.8, 0.24], [0, 0.24]], g: 40 },
    { id: `${q}-gauge-least`, kind: 'ring', material: 'brass', channel: 3, pos: [tx, corkLevel(least, span), z + 0.02], rot: [Math.PI / 2, 0, 0], radius: r + 0.025, thick: 0.017, g: 20 },
    ...marks.flatMap((m, i) => [{ id: `${q}-gauge-mark${i}`, kind: 'bar', material: 'brass', channel: 1, a: [x - 0.08, corkLevel(m, span), z - 0.1], b: [x + 0.12, corkLevel(m, span), z - 0.1], thick: 0.014, g: 8 }]),
    ...(say ? [txt(`${q}-gauge-say`, say, [x, top + 0.2, z + 0.02], { h: 0.24, ink: 'gold' })] : [])];
}
export const slate = (id, w, h, y, z = 0, x = 0, o = {}) => ({ id, kind: 'slab', material: 'stone', channel: 1, tint: TINT.slate, pos: [x, y, z], size: [w, h, 0.12], g: 130, ...o });
/** A slate standing on a wooden ledge. */
export const board = (q, h = 2.35, w = 5, x = 0) => [slate(`${q}-slate`, w, h, TOP + h / 2, -0.1, x), { id: `${q}-ledge`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b5135', pos: [x, TOP + 0.05, 0.06], size: [w + 0.1, 0.1, 0.3], g: 40 }];
export const ground = (q, d = 3) => ({ id: `${q}-bed`, kind: 'slab', material: 'earth', channel: 1, tint: TINT.bed, pos: [0, TOP - 0.03, 0], size: [13, 0.06, d], g: 170, k: 0.3 });
/** An overhand knot in an upright rope at (x, y): loose at u = 0, drawn tight at u = 1. */
export function knot(id, [x, y, z], u, r = 0.15) { const s = lerp(r, 0.055, u); const n = 26; const path = range(n + 1).map((j) => { const a = (j / n) * Math.PI * 2; return [x + s * (Math.sin(a) + 1.6 * Math.sin(2 * a)) / 2.2, y + s * (Math.cos(a) - 1.6 * Math.cos(2 * a)) / 2.2, z + 0.05 - 0.045 * Math.sin(3 * a)]; }); return thread(id, [path], lerp(0.022, 0.042, u), u > 0.5 ? TINT.cord : TINT.rope, { channel: 2, g: 30 }); }
