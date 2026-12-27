/**
 * Pieces station c17's films (book cmrb) draw again and again, for the shared dive kit (js/cinema/dive-kit.js): a row of wax
 * candles whose heights are stored activities (fire flames, a brass bell on a thread pull), glass jars of water on a brass tray,
 * a round wax cake glazed with honey and cut by brass knives into shares, nesting wax bowls, a glass pane under dust with a
 * stencil, brass lanterns, stone stepping stones and a sloped trough of sand. Pure: every position is a closed form of its
 * arguments.
 */
import { floor, FLOOR_Y, strike } from './c04-parts.js';
import { slate, txt, curve as tube } from './c03-kit.js';
import { win, lab, set, clamp01, ease, cloud, trail, flame } from '../../../episodes/ep01-parts.js';
import { easel, FT, ownSet, rod, phonedAt } from './c12-kit.js';
import { bell as propBell } from '../../../../core/cinema/props.js';

export { slate, txt, tube, win, lab, set, clamp01, ease, cloud, trail, flame, floor, FLOOR_Y, strike };
// Added for the standing repair of c17 (2026-12-27); the pieces above keep their old shapes for c01 and c21.
/** ownSet (c12-kit): every two-part id becomes its own object, so scene-check sees each thing. */
export { easel, FT, rod, phonedAt, ownSet };

export const sh = (from, to, alpha) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) });
export const cam = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });
/**
 * Phone frames for a scene from a plan with one entry per caption: 'o' (the objects: frame O) or 's' (the slate: frame S), or a
 * frame of its own or the name of another frame of the entry; O and S are [look, span]. Each frame arrives 0.8 s after its caption starts (the first at 0), so the view
 * moves between captions, never during one; neighbours that show the same frame merge. Feed the result to phonedAt.
 */
export function phonePlan(beats, plan, O, S, ph2 = {}) {
  const out = [];
  plan.forEach((k, i) => { const fr = k === 'o' ? O : k === 's' ? S : Array.isArray(k) ? k : ph2[k]; const t = i === 0 ? 0 : Math.round((beats[i].at + 0.8) * 100) / 100; if (out.length && out.at(-1)[1] === fr[0] && out.at(-1)[2] === fr[1]) return; out.push([t, fr[0], fr[1]]); });
  return out;
}
/** A screenplay whose scenes carry phone frames from PHONE (by scene id). */
export const phonedPlay = (PHONE, play) => Object.freeze({ ...play, scenes: play.scenes.map((s) => phoned(s, PHONE[s.id])) });
/** A scene with phone frames on every camera key (phonedAt), from its PHONE entry { O, S, plan }. */
export const phoned = (scene, ph) => (ph ? { ...scene, camera: phonedAt(scene.camera, phonePlan(scene.beats, ph.plan, ph.O, ph.S, ph)) } : scene);
export const ids = (prefix, pieces) => pieces.map((p, i) => ({ ...p, id: `${prefix}${i}` }));
export const FLAT = Object.freeze([Math.PI / 2, 0, 0]);
const TAU = Math.PI * 2;

/** The y of a candle's wick for activity x on a scale where activity 1 stands `scale` tall above the floor. */
export const wickY = (x, scale = 3) => FLOOR_Y + 0.08 + Math.max(0.05, x) * scale;

/**
 * A wax candle at x, its height the activity `act` (times `scale`), lit with flame size `fl` (0 out), smoke rising when
 * `smoke` > 0 (snuffed), on a brass dish.
 */
export function candle(p, x, act, { scale = 3, fl = 1, smoke = 0, z = 0, tint, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const top = wickY(act, scale); const out = [
    { id: `${p}-d`, kind: 'disc', material: 'brass', channel: 1, pos: [x, FLOOR_Y + 0.05, z], rot: FLAT, radius: 0.26, thick: 0.05, g: 30, ...s },
    { id: `${p}-c`, kind: 'bar', material: 'wax', channel: 1, ...(tint ? { tint } : {}), a: [x, FLOOR_Y + 0.07, z], b: [x, top, z], thick: 0.13, g: 50, ...s },
  ];
  if (fl > 0.02) out.push({ id: `${p}-f`, ...flame([x, top + 0.16, z], { g: Math.round(60 + 200 * fl), h: 0.14 + 0.3 * fl, w: 0.05 + 0.07 * fl, from, to }) });
  if (smoke > 0.02) out.push({ id: `${p}-s`, ...cloud('smoke', [x, top + 0.45 + 0.4 * smoke, z], [0.12, 0.35 * smoke, 0.12], { g: 70, from, to }) });
  return out;
}

/** A brass bell (an upturned bowl) hanging at c on a thread pull reaching down to y1. */
export function bell(p, c, { y1, swing = 0, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const [x, y, z] = c; const dx = 0.25 * Math.sin(swing);
  return [
    { id: `${p}-b`, kind: 'bowl', material: 'brass', channel: 1, pos: [x + dx * 0.3, y, z], rot: [Math.PI, 0, swing * 0.3], radius: 0.38, depth: 0.42, g: 80, ...s },
    { id: `${p}-r`, kind: 'tubes', material: 'thread', channel: 2, paths: [[[x, y - 0.4, z], [x + dx, y1, z]]], thick: 0.02, g: 90, straight: true, ...s },
  ];
}

/** A brass bell (props bell) hanging by its crown at c in a wooden frame standing on the floor; swing in radians. */
export function bellFramed(p, c, { swing = 0, height = 0.7, from, to, alpha } = {}) {
  return propBell(p, { top: c, height, swing: swing * 0.3, floorY: FT, ...sh(from, to, alpha) }).pieces;
}

/** A glass jar standing on y0 (width w, height H) with water at level 0..1. */
export function jar(p, x, y0, level, { w = 0.62, H = 1.6, z = 0, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const yl = y0 + 0.06 + clamp01(level) * (H - 0.12);
  return [
    { id: `${p}-g`, kind: 'slab', material: 'glass', channel: 1, pos: [x, y0 + H / 2, z], size: [w, H, w], g: 70, k: 0.45, ...s },
    { id: `${p}-w`, kind: 'water', material: 'water', channel: 2, pos: [x, yl, z], radius: w / 2 - 0.04, ripples: 2, g: 90, k: 0.9, ...s },
    { id: `${p}-l`, kind: 'bar', material: 'brass', channel: 2, a: [x - w / 2, yl, z + w / 2 + 0.02], b: [x + w / 2, yl, z + w / 2 + 0.02], thick: 0.02, g: 20, ...s },
  ];
}

/** A hollow glass jar standing on y0 (width w, height H; a turned wall, up the outside and back down the inside) with water at
 *  level 0..1: the surface stands at y0 + 0.06 + level (H - 0.12) as in jar, marked by a brass line on the front of the glass. */
export function jarHollow(p, x, y0, level, { w = 0.62, H = 1.6, z = 0, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const yl = y0 + 0.06 + clamp01(level) * (H - 0.12); const r = w / 2;
  return [
    { id: `${p}-g`, kind: 'lathe', material: 'glass', channel: 1, pos: [x, y0, z], profile: [[0, 0], [r * 0.94, 0], [r, 0.03], [r, H], [r - 0.03, H], [r - 0.03, 0.06], [0, 0.06]], g: 70, k: 0.45, ...s },
    { id: `${p}-w`, kind: 'water', material: 'water', channel: 2, pos: [x, yl, z], radius: r - 0.04, ripples: 2, g: 90, k: 0.9, ...s },
    { id: `${p}-l`, kind: 'bar', material: 'brass', channel: 2, a: [x - r * 0.7, yl, z + r * 0.72], b: [x + r * 0.7, yl, z + r * 0.72], thick: 0.02, g: 20, ...s },
  ];
}

/** Angles (from the front, counter-clockwise seen from above) bounding each share of a round cake. */
export function cuts(shares) {
  const tot = shares.reduce((a, b) => a + b, 0) || 1; let a = -Math.PI / 2; const out = [a];
  for (const v of shares) { a += (TAU * v) / tot; out.push(a); }
  return out;
}

/**
 * A round wax cake at c (radius R) glazed with honey, cut by brass knives into the given shares; `knife` 0..1 fades the cuts in.
 * table: true stands it on a round wooden table whose top carries the cake and, resting on it, the plates.
 * Returns the pieces and, for labels, the mid-angle point of each share on the glaze.
 */
export function cake(p, c, shares, { R = 1.6, knife = 1, plates = true, table = false, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const [x, y, z] = c; const A = cuts(shares); const top = y - 0.4 - FT; const RT = R + 0.85; const out = [
    ...(table ? [{ id: `${p}-tb`, kind: 'lathe', material: 'wood', channel: 1, pos: [x, FT, z], profile: [[0, 0], [0.7, 0], [0.7, 0.05], [0.22, 0.12], [0.15, 0.22], [0.15, top - 0.1], [0.4, top - 0.07], [RT, top - 0.07], [RT, top], [0, top]], g: 160, ...s }] : []),
    { id: `${p}-sp`, kind: 'disc', material: 'wax', channel: 1, tint: '#d9b07a', pos: [x, y - 0.2, z], rot: FLAT, radius: R, thick: 0.4, g: 220, ...s },
    { id: `${p}-hn`, kind: 'water', material: 'honey', channel: 2, pos: [x, y + 0.01, z], radius: R - 0.04, ripples: 1, g: 200, k: 1, ...s },
  ];
  if (shares.length > 1) {
    out.push({ id: `${p}-kn`, kind: 'tubes', material: 'brass', channel: 3, paths: A.slice(0, -1).map((a) => [[x, y + 0.05, z], [x + R * Math.cos(a), y + 0.05, z - R * Math.sin(a)]]), thick: 0.025, g: 90, straight: true, ...sh(from, to, (alpha ?? 1) * clamp01(knife)) });
  }
  const mids = shares.map((_, i) => { const m = (A[i] + A[i + 1]) / 2; return [x + 0.62 * R * Math.cos(m), y + 0.06, z - 0.62 * R * Math.sin(m)]; });
  if (plates) shares.forEach((v, i) => { const m = (A[i] + A[i + 1]) / 2; out.push({ id: `${p}-pl${i}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.05 + 0.3 * v, points: [[x + (R + 0.45) * Math.cos(m), table ? y - 0.4 + 0.05 + 0.3 * v : y - 0.1, z - (R + 0.45) * Math.sin(m)]], g: 70, ...s }); });
  return { pieces: out, mids };
}

/** A wax bowl of radius r at c: a flat wax base and a raised wax rim; its fill (0..1) a water surface rising inside. */
export function bowl(p, c, r, fill, { tint = '#e6cf9a', from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const [x, y, z] = c; const ring = Array.from({ length: 33 }, (_, i) => [x + r * Math.cos((TAU * i) / 32), y + 0.22, z + r * Math.sin((TAU * i) / 32)]);
  return [
    { id: `${p}-b`, kind: 'disc', material: 'wax', channel: 1, tint, pos: [x, y, z], rot: FLAT, radius: r, thick: 0.08, g: 70, ...s },
    { id: `${p}-r`, kind: 'band', material: 'wax', channel: 1, tint, path: ring, width: 0.36, closed: true, g: 90, ...s },
    ...(fill > 0.02 ? [{ id: `${p}-w`, kind: 'water', material: 'water', channel: 2, pos: [x, y + 0.05 + 0.3 * clamp01(fill), z], radius: r * (0.4 + 0.55 * clamp01(fill)), ripples: 1, g: 60, k: 0.9, ...s }] : []),
  ];
}

/** A turned wax bowl of radius r standing on the floor under c (a wall up the outside and back down the inside); its fill
 *  (0..1) a water surface rising inside, at the same heights as bowl (c[1] + 0.05 + 0.3 fill). */
export function bowlOn(p, c, r, fill, { tint = '#e6cf9a', from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const [x, y, z] = c; const hh = y + 0.4 - FT;
  return [
    { id: `${p}-b`, kind: 'lathe', material: 'wax', channel: 1, tint, pos: [x, FT, z], profile: [[0, 0], [r * 0.85, 0], [r, 0.06], [r, hh], [r - 0.05, hh], [r - 0.05, 0.1], [0, 0.1]], g: 110, ...s },
    ...(fill > 0.02 ? [{ id: `${p}-w`, kind: 'water', material: 'water', channel: 2, pos: [x, y + 0.05 + 0.3 * clamp01(fill), z], radius: r * (0.4 + 0.55 * clamp01(fill)), ripples: 1, g: 60, k: 0.9, ...s }] : []),
  ];
}

/** A brass lantern on a post at x: a glass globe, a flame when lit (0..1). */
export function lantern(p, x, lit, { z = 0, h = 1.5, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const y = FLOOR_Y + h;
  const out = [
    { id: `${p}-p`, kind: 'bar', material: 'brass', channel: 1, a: [x, FLOOR_Y + 0.02, z], b: [x, y - 0.2, z], thick: 0.04, g: 30, ...s },
    { id: `${p}-g`, kind: 'spheres', material: 'glass', channel: 1, radius: 0.22, points: [[x, y, z]], g: 30, ...s },
  ];
  if (lit > 0.02) out.push({ id: `${p}-f`, ...flame([x, y - 0.02, z], { g: Math.round(60 + 140 * lit), h: 0.12 + 0.18 * lit, w: 0.05 + 0.05 * lit, from, to }) });
  return out;
}

/** A stone pillar (stepping stone seen from the side) at x, height hgt above the floor, a gold cap when chosen. */
export function stoneStep(p, x, hgt, { z = 0, tint = '#8f867b', cap = 0, from, to, alpha } = {}) {
  const s = sh(from, to, alpha);
  return [
    { id: `${p}-s`, kind: 'slab', material: 'stone', channel: 1, tint, pos: [x, FLOOR_Y + hgt / 2, z], size: [0.5, Math.max(0.06, hgt), 0.5], g: 50, k: 0.45, ...s },
    ...(cap > 0.02 ? [{ id: `${p}-c`, kind: 'disc', material: 'gold', channel: 3, pos: [x, FLOOR_Y + hgt + 0.03, z], rot: FLAT, radius: 0.2, thick: 0.04, g: 20, ...sh(from, to, (alpha ?? 1) * clamp01(cap)) }] : []),
  ];
}

/** A label slab of text the viewer must read, 0.13 in front of a stone face (c03-kit slate) under an id prefix. */
export const board = (prefix, pos, lines, o) => ids(prefix, slate(pos, lines, o));

/**
 * The board standing on a wooden easel (c09) whose ledge carries its lower edge; the slab and easel enter with the first line
 * (stand: false for none).
 */
export function boardUp(prefix, pos, lines, o = {}) {
  const first = Math.min(o.from ?? Infinity, ...(o.froms ?? []).filter((v) => v !== undefined));
  const f0 = Number.isFinite(first) ? first : undefined;
  const parts = ids(prefix, slate(pos, lines, { ...o, ...(f0 !== undefined ? { from: f0, froms: lines.map((_, i) => o.froms?.[i] ?? o.from ?? f0) } : {}) }));
  if (o.stand === false) return parts;
  const [w, h, d] = parts[0].size;
  return [...parts, ...easel(`${prefix}-ez`, { x: [pos[0] - w / 2, pos[0] + w / 2], y: [pos[1] - h / 2, pos[1] + h / 2], z: pos[2], d, floorY: FT, ...sh(f0, o.to) })];
}

/** The cake on its round wooden table (cake with table: true). */
export const cakeOn = (p, c, shares, o = {}) => cake(p, c, shares, { ...o, table: true });
