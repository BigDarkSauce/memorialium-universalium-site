/**
 * Station gf19 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf18's kit (and through it gf17's boards, kerbs, plaques, lamps
 * and the slate; gf18's gear wheels) and gf15's loom and abacus, read-only.
 *   the staircase: stone blocks rising one riser a step (a straight flight: each tread one riser above the last), a numeral on the
 *     kerb in front of each; two stray landings stand off to the side on stone columns, each an iron platform carrying an
 *     iron loop that leads back to itself (S α = α), reached by no step.
 *   the cabinet: one row of wooden drawers in a wooden carcass, a brass knob on each front; a drawer pulls out on its runner box.
 *   the corridor: a stone wall with a row of wooden doors in it, each hung on its left edge; an open door shows the dark
 *     doorway; a brass lamp cup on an iron rail stands at the far end and lights when a door opens.
 *   the sealing bench: wax tablets lying on a stone bench; above it a wooden rail on two posts, a brass carriage on the rail,
 *     an iron stem down to a gold signet ring (a shank and a flat bezel, the seal's face down). An impression is a wax disc on
 *     the tablet: red for "in", slate blue for "out".
 *   the pipe and the check valve (dive 2): a brass pipe cut open along its length (its back half and two rims), water running
 *     in it as grains, a brass seat ring across it and a brass flap hung from a hinge at the seat's top.
 * Words stand beside the things on kerbs, plaques, boards or the slate, never on them.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, boardFrame, board, range, SLATE, textBoard, RED, GOLD_LAMP, DIM_LAMP, lamps, gears, gearR, GEAR } from './gf18-kit.js';
import { loom, abacus } from './gf15-kit.js';
import { card } from './gf17-kit.js';
import { column } from '../../../../core/cinema/props.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, boardFrame, board, range, SLATE, textBoard, RED, GOLD_LAMP, DIM_LAMP, lamps, gears, gearR, GEAR, loom, abacus, card };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
export const IN = '#b8402a'; export const OUT = '#3f5a8a'; export const WATER = '#4aa3e0';
export const numeral = (n) => `${'S'.repeat(n)}0`;

// ---- the staircase ------------------------------------------------------------------------------------------------------
export const STAIR = Object.freeze({ x0: -4.55, dx: 0.66, rise: 0.3, d: 1.0, z: 0.0, n: 6 });
export const stepX = (k) => STAIR.x0 + k * STAIR.dx;
export const stepTop = (k) => GROUND + STAIR.rise * (k + 1);
/** The flight of n steps and the kerb of numerals in front. */
export function stairs(id, o = {}) {
  const s = sh(o); const { n, dx, d, z } = STAIR;
  return [
    ...range(n).map((k) => ({ id: `${id}-step${k}`, kind: 'slab', material: 'stone', channel: 1, tint: k % 2 ? '#5a554e' : '#66615a', pos: [stepX(k), (GROUND + stepTop(k)) / 2, z], size: [dx, stepTop(k) - GROUND, d], g: 60, ...s })),
    ...kerb(`${id}k`, STAIR.x0 - dx / 2, stepX(n - 1) + dx / 2, z + d / 2 + 0.3, range(n).map((k) => [stepX(k), numeral(k), o.inks?.[k]]), { h: 0.15, ...s }),
  ];
}
/** A gold counter standing on step k (the number being climbed). */
export const climber = (id, k, o = {}) => ({ id: `${id}-token`, kind: 'spheres', material: 'gold', channel: 2, tint: GOLD_LAMP, points: [[stepX(k), stepTop(k) + 0.13, STAIR.z + 0.1]], radius: 0.13, g: 90, ...sh(o) });
/** The counter's step while it climbs from a to b between local times t0 and t1. */
export const climbAt = (l, a, b, t0, t1) => Math.round(lerp(a, b, clamp01((l - t0) / (t1 - t0))));

export const LAND = Object.freeze([Object.freeze({ x: -0.25, top: GROUND + 1.0, z: -0.35, name: 'α' }), Object.freeze({ x: 0.75, top: GROUND + 0.8, z: -0.35, name: 'β' })]);
/** The two stray landings: a stone column, an iron platform on it, an iron loop standing on the platform. */
export function landings(id, o = {}) {
  const s = sh(o);
  return LAND.flatMap((L, i) => {
    const col = column(`${id}${i}c`, { foot: [L.x, GROUND, L.z], height: L.top - GROUND - 0.04, radius: 0.13, ...s }).pieces.map((p) => ({ ...p, ...s }));
    return [
      ...col,
      { id: `${id}${i}-deck`, kind: 'slab', material: 'iron', channel: 1, tint: '#6a6e76', pos: [L.x, L.top - 0.02, L.z], size: [0.72, 0.04, 0.72], g: 40, ...s },
      { id: `${id}${i}-loop`, kind: 'ring', material: 'iron', channel: 2, tint: '#a8acb4', pos: [L.x, L.top + 0.22, L.z], radius: 0.2, thick: 0.025, g: 30, ...s },
    ];
  });
}

// ---- the cabinet of drawers ----------------------------------------------------------------------------------------------
export const CAB = Object.freeze({ x0: -4.55, dx: 0.5, n: 9, y: GROUND + 0.85, h: 0.44, d: 0.8, z: 0.0 });
export const drawerX = (k) => CAB.x0 + k * CAB.dx;
/** The carcass and its drawers; open[k] in 0..1 pulls drawer k out; found is the drawer holding a gold token. */
export function cabinet(id, open, found = -1, o = {}) {
  const s = sh(o); const { n, dx, y, h, d, z } = CAB; const x1 = drawerX(n - 1); const top = y + h / 2 + 0.06; const face = z + d / 2;
  const out = [{ id: `${id}-carcass`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [(CAB.x0 + x1) / 2, (GROUND + top) / 2, z], size: [n * dx + 0.12, top - GROUND, d], g: 120, ...s }];
  range(n).forEach((k) => {
    const pull = 0.6 * clamp01(open[k] ?? 0); const x = drawerX(k); const fz = face + 0.025 + pull;
    const off = (o.off ?? []).includes(k);
    out.push({ id: `${id}${k}-front`, kind: 'slab', material: 'wood', channel: 1, tint: off ? '#2e2218' : k % 2 ? '#7a5634' : '#86603a', pos: [x, y, fz], size: [dx - 0.06, h - 0.06, 0.05], g: 24, float: 'the drawer front on its runner box', ...s });
    out.push({ id: `${id}${k}-knob`, kind: 'spheres', material: 'brass', channel: 1, points: [[x, y, fz + 0.06]], radius: 0.035, g: 8, float: 'the knob screwed to the drawer front', ...s });
    if (pull > 0.02) out.push({ id: `${id}${k}-box`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [x, y - 0.04, face + pull / 2], size: [dx - 0.1, h - 0.16, pull], g: 20, float: 'the drawer box sliding on its runners', ...s });
    if (k === found) out.push({ id: `${id}${k}-token`, kind: 'spheres', material: 'gold', channel: 2, tint: GOLD_LAMP, points: [[x, y + h / 2 + 0.05, face + pull - 0.2]], radius: 0.09, g: 80, float: 'a token lying in the open drawer', ...s, ...(o.token !== undefined ? { alpha: clamp01(o.token) } : {}) });
  });
  return out;
}

// ---- the corridor of doors ------------------------------------------------------------------------------------------------
export const DOOR = Object.freeze({ x0: -4.75, dx: 0.58, n: 8, w: 0.46, h: 1.45, z: -0.2, wall: 1.9 });
export const doorX = (k) => DOOR.x0 + k * DOOR.dx;
export const LANTERN_X = doorX(DOOR.n - 1) + 0.75;
/** The wall, its doors (open[k] in 0..1 swings door k toward the viewer) and the lamp at the end, lit or dark. */
export function corridor(id, open, lit, o = {}) {
  const s = sh(o); const { n, dx, w, h, z, wall } = DOOR; const x1 = doorX(n - 1); const face = z + 0.08;
  const out = [{ id: `${id}-wall`, kind: 'slab', material: 'stone', channel: 1, tint: '#4f4a44', pos: [(DOOR.x0 + x1) / 2, GROUND + wall / 2, z], size: [n * dx + 0.3, wall, 0.16], g: 160, ...s }];
  range(n).forEach((k) => {
    const a = 1.25 * clamp01(open[k] ?? 0); const xl = doorX(k) - w / 2; const y = GROUND + h / 2;
    if (a > 0.02) out.push({ id: `${id}${k}-dark`, kind: 'slab', material: 'stone', channel: 1, tint: '#141210', pos: [doorX(k), y, face + 0.006], size: [w, h, 0.01], g: 16, ...s });
    out.push({ id: `${id}${k}-door`, kind: 'slab', material: 'wood', channel: 1, tint: k % 2 ? '#7a5634' : '#6b4a2c', pos: [xl + (w / 2) * Math.cos(a), y, face + 0.035 + (w / 2) * Math.sin(a)], size: [w, h, 0.05], rot: [0, -a, 0], g: 40, float: 'a door hung on its hinges in the wall', ...s });
  });
  out.push(...lamps(`${id}lamp`, LANTERN_X, 0, GROUND + 1.05, z + 0.35, 1, () => lit, s));
  return out;
}

// ---- the sealing bench ----------------------------------------------------------------------------------------------------
export const BENCH = Object.freeze({ x0: -4.55, dx: 0.5, n: 10, top: GROUND + 0.6, z: 0.15, rail: GROUND + 2.35 });
export const tabletX = (k, B = BENCH) => B.x0 + k * B.dx;
const TAB = 0.05;
/** The bench and its tablets; marks[k] is 'in', 'out', 'both', 'blank' or undefined (no tablet laid yet). */
export function bench(id, marks, o = {}) {
  const s = sh(o); const B = o.B ?? BENCH; const x1 = tabletX(B.n - 1, B); const ty = B.top + TAB / 2; const tw = Math.min(0.4, B.dx - 0.08); const r = Math.min(0.11, tw * 0.28);
  const out = [{ id: `${id}-bench`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [(B.x0 + x1) / 2, (GROUND + B.top) / 2, B.z], size: [B.n * B.dx + 0.2, B.top - GROUND, 0.7], g: 90, ...s }];
  range(B.n).forEach((k) => {
    const m = marks[k]; if (m === undefined) return; const x = tabletX(k, B); const sa = o.alphas ? { alpha: clamp01(o.alphas[k] ?? 1) } : {};
    out.push({ id: `${id}${k}-tablet`, kind: 'slab', material: 'wax', channel: 1, tint: '#d8c28a', pos: [x, ty, B.z], size: [tw, TAB, 0.4], g: 24, ...s });
    const at = (dx) => [x + dx, ty + TAB / 2 + 0.05 + 0.006 + 0.015, B.z];
    if (m === 'in' || m === 'both') out.push({ id: `${id}${k}-in`, kind: 'disc', material: 'wax', channel: 2, tint: IN, pos: at(m === 'both' ? -r * 0.85 : 0), rot: [Math.PI / 2, 0, 0], radius: r, thick: 0.03, g: 30, ...s, ...sa });
    if (m === 'out' || m === 'both') out.push({ id: `${id}${k}-out`, kind: 'disc', material: 'wax', channel: 2, tint: OUT, pos: at(m === 'both' ? r * 0.85 : 0), rot: [Math.PI / 2, 0, 0], radius: r, thick: 0.03, g: 30, ...s, ...sa });
  });
  return out;
}
/** The rail on its posts and the ring on its carriage over tablet position x (fractional k), lowered by `down` (0..1). */
export function signet(id, k, down, o = {}) {
  const s = sh(o); const B = o.B ?? BENCH; const x = tabletX(k, B); const xa = B.x0 - 0.45; const xb = tabletX(B.n - 1, B) + 0.45; const z = B.z;
  const bezelY = B.top + TAB + 0.04 + 0.55 * (1 - clamp01(down)); const shankY = bezelY + 0.02 + 0.13;
  return [
    ...[xa, xb].map((px, i) => ({ id: `${id}-post${i}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [px, GROUND, z - 0.3], b: [px, B.rail + 0.06, z - 0.3], thick: 0.07, g: 20, ...s })),
    { id: `${id}-rail`, kind: 'bar', material: 'wood', channel: 1, tint: '#6b4a2c', a: [xa, B.rail, z - 0.3], b: [xb, B.rail, z - 0.3], thick: 0.07, g: 30, float: 'the rail across its posts', ...s },
    { id: `${id}-carriage`, kind: 'slab', material: 'brass', channel: 1, pos: [x, B.rail, z - 0.15], size: [0.22, 0.16, 0.22], g: 16, float: 'the carriage riding on the rail', ...s },
    { id: `${id}-stem`, kind: 'bar', material: 'iron', channel: 1, a: [x, B.rail - 0.08, z - 0.15], b: [x, shankY + 0.13, z], thick: 0.03, g: 16, float: 'the stem hanging from the carriage', ...s },
    { id: `${id}-shank`, kind: 'ring', material: 'gold', channel: 1, pos: [x, shankY, z], radius: 0.13, thick: 0.035, g: 30, float: 'the ring\'s shank held by the stem', ...s },
    { id: `${id}-bezel`, kind: 'disc', material: 'gold', channel: 1, pos: [x, bezelY, z], rot: [Math.PI / 2, 0, 0], radius: 0.12, thick: 0.04, g: 24, float: 'the bezel under the shank, its face down', ...s },
  ];
}

// ---- the cut-open pipe and the check valve (dive 2) ---------------------------------------------------------------------------
export const PIPE = Object.freeze({ x0: -4.9, x1: -0.2, y: GROUND + 1.1, z: 0.0, r: 0.24, valve: -2.55 });
const hash = (j, k) => { const s = Math.sin(j * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
/**
 * The pipe cut open: its back half (a brass slab behind the water), two rims, two stone posts; the seat ring across it at
 * the valve and the flap hung at the seat's top, swung by `open` (0 shut, 1 fully open, downstream). flow: +1 water runs
 * left to right through the open flap, -1 water presses from the right and stops at the shut flap, 0 still.
 */
export function pipe(id, open, flow, l, o = {}) {
  const s = sh(o); const { x0, x1, y, z, r, valve } = PIPE; const a = 1.2 * clamp01(open);
  const grains = flow === 0 ? 0 : 220;
  const water = grains ? [{ id: `${id}-water`, kind: 'cloud', material: 'water', body: false, g: grains, ...s, points: (j) => {
    const u = (hash(j, 3) + (flow > 0 ? 1 : -1) * l * 0.12 + 10) % 1;
    const xs = flow > 0 ? x0 + u * (x1 - x0) : valve + 0.05 + u * (x1 - valve - 0.05);
    return [xs, y - r * 0.55 + hash(j, 5) * r * 0.9, z - 0.05 + (hash(j, 7) - 0.5) * r * 0.8];
  } }] : [];
  return [
    { id: `${id}-back`, kind: 'slab', material: 'brass', channel: 1, tint: '#8a6a3a', pos: [(x0 + x1) / 2, y, z - r - 0.02], size: [x1 - x0, 2 * r, 0.04], g: 80, float: 'the back half of the pipe on its posts', ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-rim${k < 0 ? 'lo' : 'hi'}`, kind: 'bar', material: 'brass', channel: 1, a: [x0, y + k * r, z - r / 2], b: [x1, y + k * r, z - r / 2], thick: 0.05, g: 40, float: 'a cut edge of the pipe wall', ...s })),
    ...[x0 + 0.5, x1 - 0.5].map((px, i) => ({ id: `${id}-post${i}`, kind: 'bar', material: 'stone', channel: 1, tint: '#4f4a44', a: [px, GROUND, z - r / 2], b: [px, y - r - 0.03, z - r / 2], thick: 0.12, g: 20, ...s })),
    { id: `${id}-seat`, kind: 'ring', material: 'brass', channel: 1, pos: [valve, y, z - r / 2], rot: [0, Math.PI / 2, 0], radius: r + 0.02, thick: 0.04, g: 30, float: 'the seat ring fixed in the pipe', ...s },
    { id: `${id}-bonnet`, kind: 'slab', material: 'brass', channel: 1, tint: '#b08a40', pos: [valve, y + r + 0.1, z - r / 2], size: [0.36, 0.16, 2 * r + 0.12], g: 30, float: 'the valve\'s bonnet bolted over the seat', ...s },
    { id: `${id}-pin`, kind: 'bar', material: 'iron', channel: 1, a: [valve, y + r - 0.01, z - r * 1.5], b: [valve, y + r - 0.01, z + r * 0.7], thick: 0.035, g: 12, float: 'the hinge pin through the bonnet', ...s },
    { id: `${id}-flap`, kind: 'disc', material: 'brass', channel: 1, tint: '#c8a050', pos: [valve + r * Math.sin(a), y + r - r * Math.cos(a), z - r / 2], rot: [0, Math.PI / 2, a], radius: r - 0.02, thick: 0.03, g: 30, float: 'the flap hung from its hinge at the seat', ...s },
    ...water,
  ];
}
