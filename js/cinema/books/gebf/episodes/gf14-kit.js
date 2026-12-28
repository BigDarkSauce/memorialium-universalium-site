/**
 * Station gf14 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf13's kit (and through it gf06-gf12's) read-only.
 *   the terraces: stone steps rising toward the back, one per row of Ackermann's function; on each a small post mill (a
 *     wooden post, the buck or mill body on it, four lattice sails on a hub), as a post mill's buck sits on one upright post
 *     and carries its sails on a windshaft; mounds of packed sand on the step, one per unit of the row's value.
 *   the ratchet: an iron ratchet wheel on an axle between two wooden posts, an iron pawl resting on its teeth (the wheel
 *     can turn only one way), and a tray of counters beside it.
 *   the cistern: a round glass cistern (the wall drawn up the outside and back down the inside) on a stone plinth, wooden
 *     marker posts standing on its floor, water up to a level: one level of the flood.
 *   the cave: a stone arch (gf09's) with dark rock behind it and fog inside; numbered stones on a stone bed leading to it;
 *     a brass oil lantern (js/core/cinema/props.js) whose flame is grains of fire.
 *   the hail pole: a wooden pole with notches, a cloud at its top, a hailstone of ice at a height; a tray of ice beads.
 *   the light box: an upright wooden box on legs whose front is a pane of frosted glass lit from behind (a light table is a
 *     diffusing translucent cover over a light), film strips of dark frames clipped in front of it.
 *   the tortoise: a domed shell, a head and four short legs.
 * Words stand beside the things on plaques, kerbs or the slate, never on them.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, block, boardFrame, board, path, tray, counters, fence, fog, SLATE, range, stoneRow, stoneX, bed, BED_TOP } from './gf13-kit.js';
import { arch } from './gf09-kit.js';
import { lantern } from '../../../../core/cinema/props.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, block, boardFrame, board, path, tray, counters, fence, fog, SLATE, range, stoneRow, stoneX, bed, BED_TOP, arch };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---- the terraces -----------------------------------------------------------------------------------------------------------
export const TER = Object.freeze({ x0: -4.8, x1: 0.55, d: 0.5, base: 0.25, rise: 0.42, z0: 0.7, gap: 0.52, rows: 5 });
export const terTop = (m) => GROUND + TER.base + TER.rise * m;
export const terZ = (m) => TER.z0 - TER.gap * m;
/** The front face of step m: where its words go (the part of the face the step in front leaves visible). */
export const terFaceY = (m) => (m === 0 ? GROUND + TER.base / 2 : terTop(m) - TER.rise / 2);
export const terFaceZ = (m) => terZ(m) + TER.d / 2 + 0.07;
export const terrace = (id, m, o = {}) => ({ id: `${id}-step${m}`, kind: 'slab', material: 'stone', channel: 1, tint: m % 2 ? '#4f4a44' : '#5a554e', pos: [(TER.x0 + TER.x1) / 2, (GROUND + terTop(m)) / 2, terZ(m)], size: [TER.x1 - TER.x0, terTop(m) - GROUND, TER.d], g: 70, ...sh(o) });
export const MILL = Object.freeze({ x: -4.5, post: 0.3, buck: [0.22, 0.24, 0.2], sail: 0.26 });
/** A post mill standing on step m, its sails turned by angle. */
export function postMill(id, m, angle, o = {}) {
  const s = sh(o); const y0 = terTop(m); const z = terZ(m) - 0.05; const x = MILL.x; const [bw, bh, bd] = MILL.buck;
  const by = y0 + MILL.post + bh / 2; const hub = [x, by + 0.02, z + bd / 2 + 0.03];
  const arms = range(4).flatMap((k) => {
    const a = angle + (k * Math.PI) / 2; const c = Math.cos(a); const sn = Math.sin(a); const p = (r, w) => [hub[0] + r * c - w * sn, hub[1] + r * sn + w * c, hub[2] + 0.01];
    return [[p(0.03, 0), p(MILL.sail, 0)], [p(0.1, -0.05), p(0.1, 0.05)], [p(0.18, -0.05), p(0.18, 0.05)], [p(0.26, -0.05), p(0.26, 0.05)], [p(0.1, 0.05), p(0.26, 0.05)]];
  });
  return [
    { id: `${id}-post`, kind: 'bar', material: 'wood', channel: 1, a: [x, y0, z], b: [x, y0 + MILL.post, z], thick: 0.04, g: 12, ...s },
    { id: `${id}-buck`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [x, by, z], size: [bw, bh, bd], g: 30, float: 'the mill body balanced on its post', ...s },
    { id: `${id}-hub`, kind: 'disc', material: 'iron', channel: 1, pos: hub, radius: 0.035, thick: 0.03, g: 6, float: 'the hub on the windshaft', ...s },
    { id: `${id}-sails`, kind: 'tubes', material: 'wood', channel: 1, tint: '#a08a66', straight: true, paths: arms, thick: 0.012, g: 70, float: 'lattice sails on the hub', ...s },
  ];
}
export const MOUND = Object.freeze({ r: 0.11, h: 0.26, dx: 0.25, x0: -4.0 });
export const moundX = (k) => MOUND.x0 + MOUND.dx * k;
/** A mound of packed sand standing on a surface at height y: a turned cone of sand-tinted earth under loose grains. */
export const moundBody = (id, x, y, z, o = {}) => { const k = o.s ?? 1; return { id: `${id}-cone`, kind: 'lathe', material: 'earth', channel: 2, tint: '#c8a464', pos: [x, y, z], profile: [[0, 0], [MOUND.r * k, 0], [MOUND.r * 0.55 * k, MOUND.h * 0.55 * k], [0.025 * k, MOUND.h * 0.95 * k], [0, MOUND.h * k]], g: 50, ...sh(o) }; };
export const moundSand = (id, x, y, z, o = {}) => ({ id: `${id}-sand`, kind: 'cloud', material: 'sand', body: false, g: o.g ?? 60, ...sh(o), points: (j) => {
  const k = o.s ?? 1; const u = Math.sqrt(hash(j, 1)); const a = hash(j, 2) * 2 * Math.PI; const r = MOUND.r * k * u;
  return [x + r * Math.cos(a), y + MOUND.h * k * (1 - u) * (0.7 + 0.3 * hash(j, 3)), z + r * Math.sin(a)];
} });
/** n mounds on step m. */
export const moundsOn = (id, m, n, o = {}) => range(n).flatMap((k) => [moundBody(`${id}${k}`, moundX(k), terTop(m), terZ(m) + 0.05, o), moundSand(`${id}${k}`, moundX(k), terTop(m), terZ(m) + 0.05, o)]);
/** A column of sand grains rising from step m out past the top of the frame (a heap too big to draw). */
export const sandColumn = (id, m, l, o = {}) => ({ id, kind: 'cloud', material: 'sand', body: false, g: o.g ?? 700, ...sh(o), points: (j) => {
  const u = hash(j, 4); const a = hash(j, 5) * 2 * Math.PI; const r = 0.28 * Math.sqrt(hash(j, 6)) * (1 - 0.35 * u);
  return [-3.2 + r * Math.cos(a), terTop(m) + u * 4.2 + 0.03 * Math.sin(l * 2 + j), terZ(m) + r * Math.sin(a) * 0.6];
} });
/** All five steps, each with its mill (sails turning with time l, higher rows faster). */
export const terraces = (id, l, o = {}) => range(TER.rows).flatMap((m) => [terrace(id, m, o), ...postMill(`${id}m${m}`, m, -l * (0.6 + 0.35 * m), o)]);

// ---- the ratchet ------------------------------------------------------------------------------------------------------------
export const RATCHET = Object.freeze({ x: -3.6, y: GROUND + 1.6, z: 0.0, r: 0.8, teeth: 12 });
export function ratchet(id, angle, o = {}) {
  const s = sh(o); const { x, y, z, r, teeth } = RATCHET; const zb = z - 0.2;
  const tip = [x + r + 0.05, y + r * 0.55, z + 0.08]; const pivot = [x + r + 0.32, y + r + 0.25, z + 0.08];
  return [
    ...[-1, 1].map((k) => ({ id: `${id}-post${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * 0.45, GROUND, zb], b: [x + k * 0.12, y + 0.05, zb], thick: 0.05, g: 16, ...s })),
    { id: `${id}-axle`, kind: 'bar', material: 'iron', channel: 1, a: [x, y, zb], b: [x, y, z + 0.1], thick: 0.05, g: 10, float: 'the axle resting where the posts meet', ...s },
    { id: `${id}-wheel`, kind: 'gear', material: 'iron', channel: 1, pos: [x, y, z], radius: r, teeth, angle, thick: 0.1, g: 110, float: 'the ratchet wheel on its axle', ...s },
    { id: `${id}-standard`, kind: 'bar', material: 'wood', channel: 1, a: [pivot[0], GROUND, zb], b: [pivot[0], pivot[1] + 0.05, zb], thick: 0.05, g: 14, ...s },
    { id: `${id}-pivot`, kind: 'bar', material: 'iron', channel: 1, a: [pivot[0], pivot[1], zb], b: [pivot[0], pivot[1], z + 0.1], thick: 0.035, g: 6, float: 'the pawl pin set in its standard', ...s },
    { id: `${id}-pawl`, kind: 'bar', material: 'iron', channel: 2, tint: '#2c2f34', a: [pivot[0], pivot[1], z + 0.1], b: tip, thick: 0.045, g: 90, float: 'the pawl resting on a tooth', ...s },
  ];
}

// ---- the cistern ---------------------------------------------------------------------------------------------------------------
export const CIST = Object.freeze({ x: -2.75, z: 0.05, R: 1.25, H: 2.2, plinth: 0.14, unit: 0.38 });
export const cistFloor = GROUND + CIST.plinth;
/** The water level for flood level k (a real number). */
export const levelY = (k) => cistFloor + 0.16 + CIST.unit * k;
/** The water's blue (the open cisterns of cmrbf's water clocks use it: glass walls hid the water under this stage's light). */
export const WATER = '#4aa3e0';
const HALF = range(17).map((q) => { const t = (q * Math.PI) / 16; return [CIST.R * 0.96 * Math.cos(t), CIST.R * 0.96 * Math.sin(t)]; });
/** Where the posts stand: in front of the cut face of the water. */
export const POST_Z = CIST.z + 0.3;
/**
 * The cistern drawn cut away: a stone plinth, a brass rim at its full height held by a brass rod behind, and one body of water,
 * the back half of a round column, from the floor up to level k (a half-disc outline turned upright and extruded upward), with its
 * lit surface on top. The front is open so the posts in front of the water can be read.
 */
export function cistern(id, k, o = {}) {
  const s = sh(o); const { x, z, R, H, plinth } = CIST; const y = levelY(k); const f = cistFloor; const h = y - f;
  return [
    { id: `${id}-plinth`, kind: 'lathe', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, GROUND, z], profile: [[R + 0.12, 0], [R + 0.12, plinth], [0, plinth]], g: 60, ...s },
    { id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 1, a: [x, f, z - R - 0.03], b: [x, f + H, z - R - 0.03], thick: 0.025, g: 12, ...s },
    { id: `${id}-rim`, kind: 'ring', material: 'brass', channel: 1, pos: [x, f + H, z], rot: [Math.PI / 2, 0, 0], radius: R, thick: 0.025, g: 24, float: 'the rim held by its rod', ...s },
    { id: `${id}-body`, kind: 'extrude', material: 'glass', channel: 2, tint: WATER, pos: [x, f + h / 2, z], rot: [-Math.PI / 2, 0, 0], outline: HALF, depth: h, bevel: 0.005, g: 120, float: 'the water standing in the cistern', ...s },
    { id: `${id}-water`, kind: 'water', material: 'water', channel: 2, pos: [x, y, z], radius: R - 0.05, ripples: 2, g: 160, k: 0.9, float: 'the water surface on its body', ...s },
  ];
}
/** A marker post's top: just under the water of the level that tops it. */
export const postTop = (level) => levelY(level) - 0.08;
/** A post from the cistern's floor to `top` in front of the water at k: blue-tinted gold below the level, gold above it. */
export function post(id, dx, top, k, o = {}) {
  const y = levelY(k); const under = Math.min(top, y); const s = sh(o); const t = o.thick ?? 0.1; const px = CIST.x + dx;
  return [
    { id, kind: 'bar', material: 'gold', channel: 1, tint: '#7fb2dc', a: [px, cistFloor, POST_Z], b: [px, under, POST_Z], thick: t, g: 20, ...s },
    ...(top > y ? [{ id: `${id}head`, kind: 'bar', material: 'gold', channel: 1, a: [px, y, POST_Z], b: [px, top, POST_Z], thick: t, g: 12, ...s }] : []),
  ];
}
export const marker = (id, dx, level, k, o = {}) => post(id, dx, postTop(level), k, o);

// ---- the cave -------------------------------------------------------------------------------------------------------------------
export const CAVE = Object.freeze({ x0: -4.75, dx: 0.3, n: 12, bedZ: 0.35, stoneZ: 0.52, lampZ: 0.16, archX0: -1.25, archX1: 0.85, archZ: -0.3 });
export const caveStoneX = (i) => stoneX(CAVE.x0, i, CAVE.dx);
export function cavePieces(id, o = {}) {
  const s = sh(o); const { archX0, archX1, archZ } = CAVE; const cx = (archX0 + archX1) / 2;
  return [
    ...arch(`${id}a`, archX0, archX1, { z: archZ, ...o }),
    { id: `${id}r-rock`, kind: 'slab', material: 'stone', channel: 1, tint: '#1e1d1c', pos: [cx, GROUND + 0.9, archZ - 0.85], size: [archX1 - archX0 + 0.6, 1.8, 0.5], g: 80, k: 0.3, ...s },
  ];
}
/** The oil lantern standing at x on the bed (props.lantern) with a flame of fire grains. */
export function lamp(id, x, o = {}) {
  const h = o.h ?? 0.85; const y = o.y ?? BED_TOP; const L = lantern(id, { foot: [x, y, o.z ?? CAVE.lampZ], height: h, ...sh(o) }); const f = L.at.flame;
  return [
    ...L.pieces.map((p) => ({ ...p, ...sh(o) })),
    { id: `${id}-flame`, kind: 'cloud', material: 'fire', body: false, g: o.g ?? 240, ...sh(o), points: (j) => { const u = hash(j, 11); const a = hash(j, 12) * 2 * Math.PI; const r = 0.035 * (1 - u) * Math.sqrt(hash(j, 13)); return [f[0] + r * Math.cos(a), f[1] + 0.02 + u * 0.13, f[2] + r * Math.sin(a)]; } },
  ];
}

// ---- the hail pole -------------------------------------------------------------------------------------------------------------
export const POLE = Object.freeze({ x: -3.9, z: 0.0, y0: GROUND + 0.2, unit: 0.05, top: 56 });
export const poleY = (v) => POLE.y0 + v * POLE.unit;
export function hailPole(id, o = {}) {
  const s = sh(o); const { x, z, top } = POLE; const ticks = range(top / 4 + 1).map((k) => { const y = poleY(4 * k); const w = k % 5 === 0 ? 0.14 : 0.08; return [[x + 0.04, y, z + 0.03], [x + 0.04 + w, y, z + 0.03]]; });
  return [
    { id: `${id}-foot`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, GROUND + 0.1, z], size: [0.5, 0.2, 0.5], g: 30, ...s },
    { id: `${id}-pole`, kind: 'bar', material: 'wood', channel: 1, a: [x, GROUND + 0.2, z], b: [x, poleY(top) + 0.1, z], thick: 0.07, g: 40, ...s },
    { id: `${id}-ticks`, kind: 'tubes', material: 'iron', channel: 1, tint: '#2a2d32', straight: true, paths: ticks, thick: 0.012, g: 4 * ticks.length, float: 'notches cut in the pole', ...s },
  ];
}
export const cloud = (id, x, y, l, o = {}) => ({ id, kind: 'cloud', material: 'smoke', body: false, g: o.g ?? 600, ...sh(o), points: (j) => {
  const a = hash(j, 14) * 2 * Math.PI; const r = Math.sqrt(hash(j, 15)); return [x + 1.1 * r * Math.cos(a) + 0.08 * Math.sin(l * 0.5 + j), y + 0.35 * r * Math.sin(a) + 0.2 * hash(j, 16), (o.z ?? -0.3) + 0.4 * (hash(j, 17) - 0.5)];
} });
export const hailstone = (id, x, y, z, o = {}) => ({ id: `${id}-stone`, kind: 'spheres', material: 'ice', channel: 2, points: [[x, y, z]], radius: o.r ?? 0.1, g: 40, float: 'a hailstone held up in the cloud\'s updraft', ...sh(o) });
/** n ice beads in a tray at [x, z], rows of `per`. */
export const beadPoints = (x, z, n, per = 8, dx = 0.2) => range(n).map((k) => [x + ((k % per) - (per - 1) / 2) * dx, GROUND + 0.05 + 0.08, z + (Math.floor(k / per) - 0.5) * 0.22]);
export const beads = (id, pts, o = {}) => (pts.length ? { id: `${id}-beads`, kind: 'spheres', material: 'ice', channel: 2, points: pts, radius: 0.075, g: Math.max(40, 20 * pts.length), ...sh(o) } : null);

// ---- the light box ---------------------------------------------------------------------------------------------------------------
export const LBOX = Object.freeze({ x: -2.6, y: GROUND + 1.3, z: -0.2, w: 3.6, H: 1.9, d: 0.3 });
export function lightBox(id, o = {}) {
  const s = sh(o); const { x, y, z, w, H, d } = { ...LBOX, ...(o.box ?? {}) };
  return [
    { id: `${id}-back`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3524', pos: [x, y, z - d / 2], size: [w + 0.1, H + 0.1, 0.05], g: 60, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-side${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [x + k * (w / 2 + 0.03), y, z], size: [0.06, H + 0.1, d], g: 20, ...s })),
    ...[-1, 1].map((k) => ({ id: `${id}-rail${k < 0 ? 'B' : 'T'}`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [x, y + k * (H / 2 + 0.03), z], size: [w + 0.12, 0.06, d], g: 20, ...s })),
    { id: `${id}-pane`, kind: 'slab', material: 'glass', channel: 2, tint: '#f2ead8', pos: [x, y, z + d / 2 - 0.02], size: [w, H, 0.03], g: 120, float: 'the frosted pane held in the frame', ...s },
    { id: `${id}-light`, kind: 'cloud', material: 'light', body: false, g: o.g ?? 500, ...s, points: (j) => [x + (hash(j, 18) - 0.5) * w * 0.95, y + (hash(j, 19) - 0.5) * H * 0.9, z - 0.02 + hash(j, 20) * 0.08] },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * w * 0.4, y - H / 2 - 0.03, z - 0.05], b: [x + k * w * 0.46, GROUND, z - 0.35], thick: 0.05, g: 16, ...s })),
  ];
}
/** The face of the light box, where strips are clipped: frame (r, c) of a 3 x 3 grid. */
export const FRAME = Object.freeze({ w: 1.05, h: 0.42, dx: 1.15, dy: 0.56 });
export const frameAt = (r, c, B = LBOX) => [B.x + (c - 1) * FRAME.dx, B.y + 0.52 - r * FRAME.dy, B.z + B.d / 2 + 0.02];
/** One frame of film clipped to the pane: a dark slab with its configuration written on it. */
export function filmFrame(id, r, c, text, o = {}) {
  const p = o.at ?? frameAt(r, c); const s = sh(o);
  return [
    { id: `${id}-film`, kind: 'slab', material: 'stone', channel: 2, tint: o.tint ?? '#1b1c1f', pos: [p[0], p[1], p[2] + 0.02], size: [FRAME.w, FRAME.h, 0.02], g: 40, float: 'a frame of film clipped to the pane', ...s },
    txt(`${id}-t`, text, [p[0], p[1], p[2] + 0.02 + 0.01 + 0.06], { h: o.h ?? 0.13, ink: o.ink ?? 'chalk', ...s }),
  ];
}
/** A magnifying glass standing on its foot at x (a ring of brass round a glass lens on a handle). */
export function magnifier(id, x, y, z, o = {}) {
  const s = sh(o);
  return [
    { id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 1, pos: [x, y, z], radius: 0.2, thick: 0.03, g: 40, float: 'the brass ring held on its arm', ...s },
    { id: `${id}-lens`, kind: 'lens', material: 'glass', channel: 2, pos: [x, y, z], radius: 0.19, thick: 0.04, g: 60, float: 'the lens held in its ring', ...s },
    { id: `${id}-arm`, kind: 'bar', material: 'brass', channel: 1, a: [x, y - 0.2, z], b: [x, GROUND, z], thick: 0.025, g: 16, ...s },
    { id: `${id}-foot`, kind: 'lathe', material: 'brass', channel: 1, pos: [x, GROUND, z], profile: [[0.16, 0], [0.16, 0.03], [0.04, 0.06], [0, 0.06]], g: 20, ...s },
  ];
}

// ---- the tortoise ------------------------------------------------------------------------------------------------------------------
export function tortoise(id, x, z, o = {}) {
  const s = sh(o); const y = o.y ?? GROUND; const k = o.s ?? 1;
  return [
    { id: `${id}-shell`, kind: 'lathe', material: 'earth', channel: 2, tint: '#9a7a40', pos: [x, y + 0.06 * k, z], profile: [[0.24 * k, 0], [0.25 * k, 0.04 * k], [0.21 * k, 0.12 * k], [0.12 * k, 0.18 * k], [0, 0.2 * k]], g: 70, float: 'the shell carried on its legs', ...s },
    { id: `${id}-head`, kind: 'spheres', material: 'earth', channel: 2, tint: '#8a7650', points: [[x + 0.3 * k, y + 0.1 * k, z]], radius: 0.065 * k, g: 20, float: 'the head held out of the shell', ...s },
    { id: `${id}-legs`, kind: 'bar', material: 'earth', channel: 2, tint: '#8a7650', a: [x - 0.15 * k, y, z + 0.14 * k], b: [x - 0.15 * k, y + 0.08 * k, z + 0.14 * k], thick: 0.05 * k, g: 8, ...s },
    { id: `${id}-legs2`, kind: 'bar', material: 'earth', channel: 2, tint: '#8a7650', a: [x + 0.15 * k, y, z + 0.14 * k], b: [x + 0.15 * k, y + 0.08 * k, z + 0.14 * k], thick: 0.05 * k, g: 8, ...s },
  ];
}

// ---- the plate dispenser, scaled ---------------------------------------------------------------------------------------------
// gf12's plate dispenser (an iron base, four guide rods, a platform on a coiled spring, stone plates on it), drawn k times larger.
export function bigDispenser(id, x, z, plates, o = {}) {
  const k = o.s ?? 1; const R = 0.42 * k; const t = 0.09 * k; const top = 1.25 * k; const base = 0.12 * k; const s = sh(o); const n = plates.length;
  const G = GROUND; const py = G + top - n * t; const rodR = R + 0.07 * k;
  const coil = range(121).map((q) => { const a = (q / 120) * 2 * Math.PI * 7; const y = lerp(G + base, py - 0.03 * k, q / 120); return [x + 0.3 * k * Math.cos(a), y, z + 0.3 * k * Math.sin(a)]; });
  return [
    { id: `${id}-base`, kind: 'lathe', material: 'iron', channel: 1, pos: [x, G, z], profile: [[R + 0.16 * k, 0], [R + 0.16 * k, base], [0, base]], g: 40, ...s },
    { id: `${id}-rods`, kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: [0, 1, 2, 3].map((q) => { const a = Math.PI / 4 + (q * Math.PI) / 2; return [[x + rodR * Math.cos(a), G + base, z + rodR * Math.sin(a)], [x + rodR * Math.cos(a), G + top + 0.18 * k, z + rodR * Math.sin(a)]]; }), thick: 0.025 * k, g: 40, ...s },
    { id: `${id}-spring`, kind: 'tubes', material: 'iron', channel: 1, tint: '#6a6f76', smooth: 'a coiled spring', paths: [coil], thick: 0.018 * k, g: 120, ...s },
    { id: `${id}-platform`, kind: 'lathe', material: 'iron', channel: 1, pos: [x, py - 0.03 * k, z], profile: [[R, 0], [R, 0.03 * k], [0, 0.03 * k]], g: 30, float: 'a platform carried by its spring', ...s },
    ...plates.map((tint, i) => ({ id: `${id}-plate${i}`, kind: 'lathe', material: 'stone', channel: 2, tint, pos: [x, py + i * t, z], profile: [[0, 0], [0.6 * R, 0], [R, 0.75 * t], [0.93 * R, 0.8 * t], [0.55 * R, 0.25 * t], [0, 0.25 * t]], g: 70, ...s })),
  ];
}
