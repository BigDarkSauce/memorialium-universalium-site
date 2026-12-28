/**
 * Station gf07 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${object}-${part}` and stand on the floor
 * through parts that touch (tools/scene-check.mjs).
 *   loom: a frame loom: two wooden uprights on feet, a warp beam above and a cloth beam below, pale warp threads down the
 *     columns, a coloured weft crossing in every cell (one tube per colour), and the new thread woven below a ruled gap;
 *     the brass shuttle rides in front of the crossing it is reading.
 *   jars on a wooden shelf (props.jar, empty glass), each with a wooden slip on the shelf's lip naming the jars it holds.
 *   the composing stick (a brass tray with a back wall and a sliding knee) holding a block of iron type, and a screw press
 *   (two oak cheeks, a head beam, an iron screw, a platen and a bed) over a sheet of paper (light stone) printed in iron ink.
 *   lantern rings: cheap ones (a brass foot and a glass globe per lantern, two sphere bodies, fire grains for flames, wires
 *   between them) and props.lantern for the few that stand close.
 *   the valve grid: glass channels (tubes), mercury beads, a brass valve wheel on the diagonal outlet.
 * Words stand beside the things on easels (gf06-kit proof) or plates, never on them.
 */
import { lantern as lanternProp, jar as jarProp } from '../../../../core/cinema/props.js';
import { set, lab, win, ease, clamp01, floor, strike, FLOOR_Y, textWidth, proof, inksFor, txt, plate, litAt, lerp, GROUND, tagLine, tag, RAIL_Y } from './gf06-kit.js';
import { shelf, post, plinth } from './gf04-kit.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_WIRE = 'a wire strung between lanterns sags';

export { set, lab, win, ease, clamp01, floor, strike, FLOOR_Y, textWidth, proof, inksFor, txt, plate, litAt, lerp, GROUND, tagLine, tag, RAIL_Y, shelf, post, plinth };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---- colours -------------------------------------------------------------------------------------------------------------
export const RED = '#d0573a'; export const BLUE = '#4f8fe0'; export const GREY = '#a8a8a8';
/** Red, blue, grey for the colour loom. */
export const tint3 = (v) => [RED, BLUE, GREY][v];
/** One colour per number 0..11 for the loom of functions (a number is woven as its own colour). */
const HUES = ['#e8e0d0', '#d0573a', '#e0a040', '#e8d050', '#86e08f', '#40b0a0', '#4f8fe0', '#8a6ae0', '#d070c0', '#b07040', '#f0a0a0', '#60d0f0'];
export const tintN = (v) => HUES[((v % 12) + 12) % 12];

// ---- the loom ------------------------------------------------------------------------------------------------------------
export const CELL = 0.5;
/** The loom's geometry for n rows by m columns centred at x (the new row woven 1.3 cells below the last). */
export function loomFrame(x, n, m, o = {}) {
  const c = o.cell ?? CELL; const w = m * c + 0.5; const top = GROUND + 1.0 + (n + 1.3) * c + 0.4; const z = o.z ?? 0;
  const cellAt = (r, j) => [x - ((m - 1) / 2) * c + j * c, top - 0.35 - (r + 0.5) * c - (r >= n ? 0.3 * c : 0), z];
  return { x, n, m, c, w, top, z, cellAt, bottom: cellAt(n, 0)[1] - 0.45 };
}
/** The frame: uprights on feet, warp beam, cloth beam, the warp threads; `newRow` true leaves room for the new thread. */
export function loom(id, F, o = {}) {
  const { x, w, top, z, m, cellAt, bottom } = F; const s = sh(o);
  return [
    ...[-1, 1].flatMap((k) => [
      { id: `${id}-up${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * w / 2, GROUND, z], b: [x + k * w / 2, top + 0.12, z], thick: 0.07, g: 40, ...s },
      { id: `${id}-ft${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, pos: [x + k * w / 2, GROUND + 0.05, z], size: [0.16, 0.1, 0.8], g: 30, ...s },
    ]),
    { id: `${id}-warpbeam`, kind: 'bar', material: 'wood', channel: 1, a: [x - w / 2, top, z], b: [x + w / 2, top, z], thick: 0.08, g: 40, ...s },
    { id: `${id}-clothbeam`, kind: 'bar', material: 'wood', channel: 1, a: [x - w / 2, bottom, z], b: [x + w / 2, bottom, z], thick: 0.08, g: 40, ...s },
    { id: `${id}-warp`, kind: 'tubes', material: 'thread', channel: 1, tint: '#e8dcc0', paths: Array.from({ length: m }, (_, j) => { const p = cellAt(0, j); return [[p[0], top, z - 0.04], [p[0], bottom, z - 0.04]]; }), thick: 0.012, g: 30 * m, ...s },
  ];
}
/** Weft crossings: cells [r, j, value] grouped by colour into one thread tube each (tint(value)). */
export function weft(id, F, cells, tint, o = {}) {
  const groups = new Map();
  for (const [r, j, v] of cells) { const t = tint(v); if (!groups.has(t)) groups.set(t, []); const p = F.cellAt(r, j); groups.get(t).push([[p[0] - F.c * 0.42, p[1], F.z + 0.01], [p[0] + F.c * 0.42, p[1], F.z + 0.01]]); }
  return [...groups].map(([t, paths], k) => ({ id: `${id}-w${t.slice(1)}`, kind: 'tubes', material: 'thread', channel: 2, tint: t, paths, thick: o.thick ?? 0.055, g: Math.max(40, 30 * paths.length), ...sh(o) }));
}
/** The brass shuttle, a pointed boat in front of cell p (it is thrown through the shed: it hangs there mid-flight). */
export function shuttle(id, p, o = {}) {
  const L = 0.5; const H = 0.12;
  return { id: `${id}-boat`, kind: 'extrude', material: 'brass', channel: 1, pos: [p[0] - L / 2, p[1] - H / 2 + 0.17, p[2] + 0.12], outline: [[0, H / 2], [0.12, 0], [L - 0.12, 0], [L, H / 2], [L - 0.12, H], [0.12, H]], depth: 0.08, bevel: 0.01, g: 50, float: 'a shuttle thrown through the shed, caught mid-flight', ...sh(o) };
}
/** Where the shuttle is at u in 0..1 along the diagonal of k cells (row i read at column i), and the cell it has reached. */
export function shuttleAt(F, k, u) {
  const v = clamp01(u) * (k - 1); const i = Math.floor(v); const f = v - i; const a = F.cellAt(i, i); const b = F.cellAt(Math.min(k - 1, i + 1), Math.min(k - 1, i + 1));
  return { pos: a.map((x, d) => x + (b[d] - x) * ease(f)), reached: Math.min(k - 1, Math.round(v + 0.3)) };
}
/** A red ring round one cell (the break: a colour the flip leaves where it is). */
export const ringMark = (id, p, o = {}) => ({ id: `${id}-ring`, kind: 'band', material: 'wax', tint: '#c8442c', channel: 2, path: Array.from({ length: 25 }, (_, k) => [p[0] + 0.3 * Math.cos((k / 24) * 2 * Math.PI), p[1] + 0.3 * Math.sin((k / 24) * 2 * Math.PI), p[2] + 0.2]), width: 0.04, closed: true, g: 50, float: 'a mark drawn round a crossing', ...sh(o) });

// ---- jars ----------------------------------------------------------------------------------------------------------------
/** A row of glass jars standing on a shelf whose top is at y; returns pieces and the jars' x. */
export function jarShelf(id, xs, y, o = {}) {
  const z = o.z ?? 0; const x0 = Math.min(...xs) - 0.55; const x1 = Math.max(...xs) + 0.55;
  return [
    ...shelf(`${id}-sh`, x0, x1, y, { z, d: 0.6, ...sh(o) }).map((p, k) => ({ ...p, id: `${id}-shelf${k}` })),
    ...xs.flatMap((x, i) => jarProp(`${id}-j${i}`, { foot: [x, y, z], height: o.h ?? 0.7, radius: o.r ?? 0.25, level: 0, ...sh(o) }).pieces.map((p) => ({ ...p, id: `${id}${i}-${p.id.split('-').pop()}` }))),
  ];
}
/** A wooden slip with chalk words leaning on the front lip of the shelf (top at y), centred at x. */
export function slip(id, x, y, z, words, o = {}) {
  const h = o.h ?? 0.17; const w = textWidth(words, h) + 0.24;
  return [
    { id: `${id}-slip`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3524', pos: [x, y + (o.dy ?? 0.15), z], size: [w, 0.3, 0.04], g: 20, ...sh(o) },
    txt(`${id}-w`, words, [x, y + (o.dy ?? 0.15), z + 0.02 + 0.13], { h, ink: o.ink ?? 'chalk', ...sh(o) }),
  ];
}

// ---- the composing stick and the press -----------------------------------------------------------------------------------
/** A brass composing stick lying on a stone bench (top at y), the type block set in it; its face (text) stands in front. */
export function stick(id, x, y, z, lines, o = {}) {
  const h = o.h ?? 0.17; const w = Math.max(...lines.map((s) => textWidth(s, h))) + 0.5; const H = lines.length * h * 1.55 + 0.2;
  const s = sh(o); const ink = o.ink ?? 'gold';
  return [
    { id: `${id}-tray`, kind: 'slab', material: 'brass', channel: 1, pos: [x, y + 0.03, z], size: [w + 0.3, 0.06, 0.5], g: 60, ...s },
    { id: `${id}-back`, kind: 'slab', material: 'brass', channel: 1, pos: [x, y + 0.06 + H / 2, z - 0.22], size: [w + 0.3, H, 0.05], g: 60, ...s },
    { id: `${id}-knee`, kind: 'slab', material: 'brass', channel: 1, pos: [x + w / 2 + 0.1, y + 0.06 + H * 0.4, z], size: [0.08, H * 0.8, 0.42], g: 20, ...s },
    { id: `${id}-type`, kind: 'slab', material: 'iron', channel: 1, tint: '#3a3f47', pos: [x - 0.05, y + 0.06 + H / 2, z - 0.05], size: [w - 0.1, H, 0.28], g: 80, k: 0.5, ...s },
    ...lines.map((t, i) => txt(`${id}-l${i}`, t, [x - 0.05, y + 0.06 + H / 2 + ((lines.length - 1) / 2 - i) * h * 1.55, z - 0.05 + 0.14 + 0.13], { h, ink: (o.inks ?? [])[i] ?? ink, ...s, ...(o.froms?.[i] !== undefined ? { from: o.froms[i] } : {}) })),
  ];
}
/** A stone bench (top at y) from x0 to x1. */
export const bench = (id, x0, x1, y, o = {}) => { const z = o.z ?? 0; return [
  { id: `${id}-top`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [(x0 + x1) / 2, y - 0.06, z], size: [x1 - x0, 0.12, o.d ?? 0.8], g: 80, k: 0.45, ...sh(o) },
  ...[x0 + 0.2, x1 - 0.2].map((x, i) => ({ id: `${id}-leg${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, (y - 0.12 + GROUND) / 2, z], size: [0.22, y - 0.12 - GROUND, (o.d ?? 0.8) - 0.1], g: 40, ...sh(o) })),
]; };
/** A screw press: two oak cheeks on the floor, a head beam, an iron screw down to the platen at `down` (0 up .. 1 on the bed). */
export function press(id, x, z, down, o = {}) {
  const w = o.w ?? 2.4; const bed = GROUND + 0.75; const head = GROUND + 2.4; const plat = lerp(bed + 0.75, bed + 0.12, clamp01(down)); const s = sh(o);
  return [
    ...[-1, 1].map((k) => ({ id: `${id}-cheek${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, pos: [x + k * (w / 2), (GROUND + head) / 2, z], size: [0.2, head - GROUND, 0.5], g: 60, ...s })),
    { id: `${id}-head`, kind: 'slab', material: 'wood', channel: 1, pos: [x, head - 0.12, z], size: [w + 0.2, 0.24, 0.5], g: 50, ...s },
    { id: `${id}-bed`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [x, bed - 0.08, z], size: [w - 0.2, 0.16, 0.7], g: 50, ...s },
    { id: `${id}-under`, kind: 'slab', material: 'wood', channel: 1, pos: [x, (GROUND + bed - 0.16) / 2, z], size: [w - 0.2, bed - 0.16 - GROUND, 0.4], g: 40, ...s },
    { id: `${id}-screw`, kind: 'bar', material: 'iron', channel: 1, a: [x, head - 0.24, z], b: [x, plat + 0.06, z], thick: 0.08, g: 30, ...s },
    { id: `${id}-bar`, kind: 'bar', material: 'iron', channel: 1, a: [x - 0.55 * Math.cos(down * 3), head - 0.45, z + 0.55 * Math.sin(down * 3)], b: [x + 0.55 * Math.cos(down * 3), head - 0.45, z - 0.55 * Math.sin(down * 3)], thick: 0.035, g: 20, ...s },
    { id: `${id}-platen`, kind: 'slab', material: 'iron', channel: 1, pos: [x, plat, z], size: [w - 0.6, 0.12, 0.5], g: 40, ...s },
  ];
}
export const PRESS_BED = GROUND + 0.75;
/** A printed sheet (dark rag paper, gold-leaf letters so they read) standing on a wooden easel's legs, lines in iron ink in front of it. */
export function sheet(id, pos, lines, o = {}) {
  const h = o.h ?? 0.17; const w = Math.max(...lines.map((s) => textWidth(s, h))) + 0.9; const H = lines.length * h * 1.55 + 0.3; const [x, y, z] = pos; const s = sh(o);
  return [
    { id: `${id}-paper`, kind: 'slab', material: 'stone', channel: 1, tint: '#3b352d', pos, size: [w, H, 0.03], g: 60, k: 0.45, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * w * 0.42, y + H / 2, z - 0.04], b: [x + k * w * 0.5, GROUND, z - 0.35], thick: 0.035, g: 16, ...s })),
    ...lines.map((t, i) => txt(`${id}-l${i}`, t, [x - w / 2 + 0.45, y + ((lines.length - 1) / 2 - i) * h * 1.55, z + 0.015 + 0.13], { h, align: 'left', ink: (o.inks ?? [])[i] ?? 'gold', ...s, ...(o.froms?.[i] !== undefined ? { from: o.froms[i] } : {}) })),
  ];
}
/** Three wooden picture frames, each inside the last, on an easel: the photograph-in-photograph regress, stopped. */
export function regress(id, pos, o = {}) {
  const [x, y, z] = pos; const s = sh(o);
  return [
    ...[1.2, 0.8, 0.5].flatMap((r, k) => [['t', 0, r / 2], ['b', 0, -r / 2], ['l', -r / 2, 0], ['r', r / 2, 0]].map(([n, dx, dy]) => ({ id: `${id}-f${k}${n}`, kind: 'slab', material: 'wood', channel: 1, pos: [x + dx, y + dy - (1.2 - r) * 0.12, z + 0.02 * k], size: n === 't' || n === 'b' ? [r + 0.06, 0.06, 0.04] : [0.06, r, 0.04], g: 14, ...s }))),
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * 0.45, y + 0.6, z - 0.06], b: [x + k * 0.6, GROUND, z + 0.25], thick: 0.03, g: 14, ...s })),
  ];
}

// ---- a stone wall with a table cut in it ----------------------------------------------------------------------------------
export function wall(id, pos, rows, o = {}) {
  const h = o.h ?? 0.17; const gap = o.gap ?? 1.7; const w = Math.max(...rows.map((s) => textWidth(s, h))) + 0.7; const top = pos[1]; const H = top - GROUND; const z = pos[2]; const s = sh(o);
  return [
    { id: `${id}-stone`, kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [pos[0], GROUND + H / 2, z], size: [w, H, 0.3], g: 160, k: 0.4, ...s },
    ...rows.map((t, i) => txt(`${id}-r${i}`, t, [pos[0] - w / 2 + 0.35, top - 0.35 - i * h * gap, z + 0.15 + 0.13], { h, align: 'left', ink: (o.inks ?? [])[i] ?? 'chalk', ...s, ...(o.froms?.[i] !== undefined ? { from: o.froms[i] } : {}) })),
  ];
}

// ---- lanterns ------------------------------------------------------------------------------------------------------------
const AMBER = '#ffb347'; const SOOT = '#3c3f46';
/** Where lantern k of a ring of n stands (a circle on the floor, radius R about centre). */
export const ringAt = (c, R, n, k) => { if (n === 1) return [c[0], GROUND, c[2]]; const a = (2 * Math.PI * k) / n + Math.PI / n + Math.PI / 2; return [c[0] + R * Math.sin(a), GROUND, c[2] + R * Math.cos(a) * 0.55]; };
const FOOT = 0.09; const GLOBE = 0.15;
/**
 * A cheap ring of lanterns: brass feet (one sphere body), glass globes lit amber or dark (two sphere bodies), flames of fire
 * grains over the lit ones, and wires to the next lantern: brass for "the next is lit", rust for "the next is dark".
 * `lit[k]` true, false, or a number 0..1 (a flicker: no consistent lighting exists).
 */
export function cheapRing(id, c, R, links, lit, o = {}) {
  const n = links.length; const pts = links.map((_, k) => ringAt(c, R, n, k)); const s = sh(o);
  const globe = (p) => [p[0], GROUND + 2 * FOOT + GLOBE, p[2]]; const val = (k) => (typeof lit[k] === 'number' ? lit[k] : lit[k] ? 1 : 0);
  const on = pts.filter((_, k) => val(k) > 0.5).map(globe); const off = pts.filter((_, k) => val(k) <= 0.5).map(globe);
  const wire = (k) => { const a = globe(pts[k]); const b = globe(pts[(k + 1) % n]); if (n === 1) return Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * 2 * Math.PI; return [a[0] + 0.32 * Math.sin(t), a[1] + 0.32 - 0.32 * Math.cos(t) + 0.12, a[2] + 0.02]; }); const m = [(a[0] + b[0]) / 2, a[1] + 0.32, (a[2] + b[2]) / 2]; return [[a[0], a[1] + GLOBE, a[2]], m, [b[0], b[1] + GLOBE, b[2]]]; };
  const litWires = links.map((l, k) => (l ? wire(k) : null)).filter(Boolean); const darkWires = links.map((l, k) => (l ? null : wire(k))).filter(Boolean);
  return [
    { id: `${id}-feet`, kind: 'spheres', material: 'brass', channel: 1, points: pts.map((p) => [p[0], GROUND + FOOT, p[2]]), radius: FOOT, g: Math.max(20, 10 * n), ...s },
    on.length ? { id: `${id}-on`, kind: 'spheres', material: 'glass', channel: 2, points: on, radius: GLOBE, tint: AMBER, g: Math.max(16, 10 * on.length), ...s } : null,
    off.length ? { id: `${id}-off`, kind: 'spheres', material: 'glass', channel: 2, points: off, radius: GLOBE, tint: SOOT, g: Math.max(16, 10 * off.length), ...s } : null,
    on.length ? { id: `${id}-fire`, kind: 'cloud', material: 'fire', body: false, g: o.fire ?? 60 * on.length, ...s, points: (j) => { const p = on[j % on.length]; const u = hash(j, 7); return [p[0] + (hash(j, 8) - 0.5) * 0.1 * (1 - u), p[1] - 0.05 + u * 0.18, p[2] + (hash(j, 9) - 0.5) * 0.1 * (1 - u)]; } } : null,
    litWires.length ? { id: `${id}-litw`, kind: 'tubes', material: 'brass', channel: 1, paths: litWires, thick: 0.012, g: 20 * litWires.length, float: 'wires strung between lanterns', ...s } : null,
    darkWires.length ? { id: `${id}-darkw`, kind: 'tubes', smooth: SMOOTH_WIRE, material: 'iron', tint: '#9a4030', channel: 1, paths: darkWires, thick: 0.012, g: 20 * darkWires.length, float: 'wires strung between lanterns', ...s } : null,
  ].filter(Boolean);
}
/** A full oil lantern (props.lantern) standing on the floor at foot, lit (a flame of fire grains) or dark. */
export function lamp(id, foot, on, o = {}) {
  const L = lanternProp(id, { foot: [foot[0], GROUND, foot[2]], height: o.height ?? 0.9, level: on ? 0.6 : 0, ...sh(o) }); const f = L.at.flame;
  return { at: L.at, pieces: [
    ...L.pieces,
    ...(on ? [{ id: `${id}-flame`, kind: 'cloud', material: 'fire', body: false, g: o.fire ?? 140, ...sh(o), points: (j) => { const u = hash(j, 3); return [f[0] + (hash(j, 4) - 0.5) * 0.08 * (1 - u), f[1] + u * 0.2, f[2] + (hash(j, 5) - 0.5) * 0.08 * (1 - u)]; } }] : []),
  ] };
}
