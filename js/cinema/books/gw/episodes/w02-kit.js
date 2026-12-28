/**
 * Film w02 (book gw): the things it draws, on w01's kit (read only). Built as the real thing is (sources in the film's credit):
 * - a carillon of four bells: they do not swing, they are bolted to a beam; inside each hangs an iron clapper that rests close to the
 *   lip; a wire draws it over; a crank on the post turns the pull of a wooden baton into a sideways pull on the wire;
 * - on the tail of each clapper, under its head, a sleeve of wax (ours): its length is the size of the trace; the bare iron below shows what has gone;
 * - a strip of four tiles under the bells: each tile's width is a part of the whole, so the strip is always full;
 * - rings round a bell for its sound: the wider, the louder;
 * - a mosaic of twenty tiles on a stand, with a sun and a column for its light.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, slab, bar, proof } from './w01-kit.js';
import { bell } from '../../../../core/cinema/props.js';
import { TILES } from './w02-values.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, slab, bar, proof };
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

/** The four colours: sail, sky, hull, sea; each bell's wax has the colour of its tiles. */
export const HUES = Object.freeze(['#ee9ccb', '#4fc0b0', '#e0705a', '#7f9bf0']);
const WOOD = '#7a5530'; const STONE = '#8b857b'; const IRON = '#7c848c';
export const TW = Object.freeze({ xs: [-3.35, -2.45, -1.55, -0.7], hs: [0.62, 0.56, 0.5, 0.45], lip: -0.2, beam: 0.64, posts: [-4.0, 0.1], pz: -0.24, clear: 0.12, wax: 0.05, rod: 0.88, neck: 0.1, long: 1.7, crank: [0.36, -0.47], arm: 0.2, pivot: [0.3, -1.2], hand: 1.1 });
export const STRIP = Object.freeze({ x0: -3.8, w: 3.8, y: -1.53, up: -1.23, z: 0.36 });
const thread = (id, paths, thick, o = {}) => ({ id, kind: 'tubes', material: o.material ?? 'iron', channel: o.channel ?? 1, ...(o.tint ? { tint: o.tint } : {}), paths, thick, g: o.g ?? 24, ...(o.smooth ? { smooth: o.smooth } : { straight: true }), ...(o.float ? { float: o.float } : {}), ...sh(o) });
const lathe = (id, pos, profile, material, o = {}) => ({ id, kind: 'lathe', material, channel: o.channel ?? 1, ...(o.tint ? { tint: o.tint } : {}), pos, profile, g: o.g ?? 40, ...sh(o) });

/** The clapper of bell i with the lever pulled by p (0 at rest, 1 at the blow): its pin, its head at the lip's height, its direction down. */
export function clapperAt(i, p) {
  const h = TW.hs[i]; const lipIn = 0.94 * 0.52 * h; const pin = [TW.xs[i], TW.lip + 0.82 * h, 0]; const head = [TW.xs[i] + lipIn - TW.wax - TW.clear * (1 - p), TW.lip, 0];
  const d = head.map((v, k) => v - pin[k]); const n = Math.hypot(...d); return { pin, head, dir: d.map((v) => v / n), lipIn };
}
const along = (q, dir, s) => q.map((v, k) => v + dir[k] * s);
/** The crank's turn that draws the wire over by the clappers' way. */
export const crankTurn = (p) => Math.asin((TW.clear * p) / TW.arm);

/** Beam, posts and bells: xs, hs may be given for another set of bells on the same beam. */
export function frame(id, o = {}) {
  const m = sh(o); const xs = o.xs ?? TW.xs; const hs = o.hs ?? TW.hs; const x0 = TW.posts[0]; const x1 = o.right ?? TW.posts[1];
  return [
    slab(`${id}-beam`, 'wood', [(x0 + x1) / 2, TW.beam, -0.1], [x1 - x0 + 0.3, 0.16, 0.42], { tint: WOOD, g: 110, ...m }),
    ...[x0, x1].flatMap((x, a) => [
      slab(`${id}-post${a}`, 'wood', [x, (TOP + TW.beam - 0.1) / 2, TW.pz], [0.1, TW.beam - 0.1 - TOP, 0.1], { tint: WOOD, g: 50, ...m }),
      bar(`${id}-brace${a}`, [x, TW.beam - 0.5, TW.pz], [x + (a ? -0.34 : 0.34), TW.beam - 0.12, TW.pz], 'wood', 0.035, { tint: WOOD, ...m }),
    ]),
    ...xs.flatMap((x, i) => { const h = hs[i]; const top = TW.lip + 1.1 * h;
      return [...bell(`${id}-bell${i}`, { top: [x, top, 0], height: h, frame: false, ...m }).pieces.filter((q) => !/clap|ball/.test(q.id)), bar(`${id}-bolt${i}`, [x, top + 0.014 * h, 0], [x, TW.beam - 0.1, 0], 'iron', 0.03, { tint: IRON, ...m })]; }),
  ];
}

/** Clappers, sleeves of wax, the wire, the crank and the baton; z: sizes (the whole wax is one), p: how far the baton is pulled. */
export function action(id, z, p = 0, o = {}) {
  const m = sh(o); const c = TW.xs.map((_, i) => clapperAt(i, p)); const a = crankTurn(p); const [px, py] = TW.crank; const wy = TW.lip - 0.07;
  const tip = [px + TW.arm * Math.sin(a), py + TW.arm * Math.cos(a), 0]; const out = [px + TW.arm * Math.cos(a), py - TW.arm * Math.sin(a), 0]; const [vx, vy] = TW.pivot; const reach = px + TW.arm - vx;
  const tilt = Math.atan2(TW.arm * Math.sin(a), reach); const at = (r) => [vx + r * Math.cos(tilt), vy - r * Math.sin(tilt), 0]; const hitch = c.map((q) => [q.head[0], wy, 0]);
  return [
    ...c.map((q, i) => bar(`${id}-rod${i}`, q.pin, along(q.head, q.dir, TW.rod), 'iron', 0.018, { tint: IRON, g: 22, ...m })),
    ...c.map((q, i) => lathe(`${id}-head${i}`, along(q.head, q.dir, 0.05), [[0, 0], [0.034, 0.012], [0.05, 0.05], [0.034, 0.088], [0, 0.1]], 'iron', { tint: '#a9b0b6', g: 14, ...m })),
    ...c.flatMap((q, i) => (z[i] * TW.long > 0.004 ? [bar(`${id}-wax${i}`, along(q.head, q.dir, TW.neck), along(q.head, q.dir, TW.neck + z[i] * TW.long), 'wax', TW.wax, { tint: HUES[i], channel: 2, g: 60, ...m })] : [])),
    thread(`${id}-wire`, [[hitch[0], hitch[1], hitch[2], hitch[3], tip]], 0.009, { material: 'brass', g: 40, float: 'a wire drawn taut between the clappers', ...m }),
    { id: `${id}-crank`, kind: 'extrude', material: 'iron', channel: 1, tint: '#5f666d', pos: [px, py, 0], rot: [0, 0, -a], depth: 0.04, bevel: 0.006, g: 20,
      outline: [[-0.035, -0.035], [TW.arm + 0.03, -0.03], [TW.arm + 0.03, 0.03], [0.04, 0.04], [0.03, TW.arm + 0.03], [-0.03, TW.arm + 0.03]], ...m },
    bar(`${id}-bracket`, [TW.posts[1], py, TW.pz], [px, py, -0.02], 'iron', 0.022, { tint: IRON, ...m }),
    thread(`${id}-drop`, [[out, at(reach)]], 0.009, { material: 'brass', g: 16, float: 'a wire taut from the crank to the baton', ...m }),
    lathe(`${id}-stand`, [vx, TOP, 0], [[0, 0], [0.13, 0], [0.13, 0.04], [0.05, 0.09], [0.04, vy - TOP - 0.06], [0.06, vy - TOP], [0, vy - TOP]], 'wood', { tint: WOOD, ...m }),
    bar(`${id}-baton`, at(-0.05), at(TW.hand - vx - 0.16), 'wood', 0.028, { tint: '#c79a62', g: 26, ...m }), bar(`${id}-grip`, at(TW.hand - vx - 0.2), at(TW.hand - vx), 'wood', 0.05, { tint: '#e0b67a', g: 20, ...m }),
  ];
}

/** Four tiles end to end; shares fill the strip whatever the sizes are. words: percent on each tile. */
export function strip(id, shares, y, o = {}) {
  const H = o.h ?? 0.22; let x = STRIP.x0; const out = [];
  shares.forEach((q, i) => {
    const w = STRIP.w * q; const mid = x + w / 2; x += w; if (w < 0.02) return;
    out.push({ id: `${id}-tile${i}`, kind: 'extrude', material: 'stone', channel: 2, tint: HUES[i], pos: [mid, y, STRIP.z], depth: 0.1, bevel: 0.008, g: 40, outline: [[-w / 2 + 0.012, -H / 2], [w / 2 - 0.012, -H / 2], [w / 2 - 0.012, H / 2], [-w / 2 + 0.012, H / 2]], ...sh(o) });
    if (o.words && w > 0.3) out.push(txt(`${id}-pct${i}`, `${Math.round(q * 100)}%`, [mid, y + 0.02, STRIP.z + 0.18], { h: 0.18, ink: 'chalk', ...sh(o) }));
  });
  return out;
}
export const plinth = (id, o = {}) => [
  slab(`${id}-plinth`, 'stone', [STRIP.x0 + STRIP.w / 2, (TOP + STRIP.y - 0.11) / 2 - 0.02, STRIP.z], [STRIP.w, STRIP.y - 0.11 - TOP - 0.06, 0.16], { tint: '#4a453f', g: 60, ...sh(o) })];
/** The shelf that carries a second strip over the first. */
export const shelf = (id, o = {}) => [
  slab(`${id}-shelf`, 'stone', [STRIP.x0 + STRIP.w / 2, (STRIP.up + STRIP.y) / 2, STRIP.z - 0.13], [STRIP.w, STRIP.up - STRIP.y + 0.1, 0.06], { tint: '#3a3632', g: 40, ...sh(o) }),
  ...[0, 1].map((e) => slab(`${id}-side${e}`, 'stone', [STRIP.x0 + e * STRIP.w, (TOP + STRIP.up + 0.05) / 2, STRIP.z - 0.13], [0.04, STRIP.up + 0.05 - TOP, 0.1], { tint: '#4a453f', g: 16, ...sh(o) }))];

/** The sound of each bell as rings about it: loud (the loudest taught bell is one), grow 0..1, faint: thin outlines. */
export const RING = 0.44;
export function sound(id, loud, grow, o = {}) {
  if (!(grow > 0.01)) return [];
  const xs = o.xs ?? TW.xs; const hs = o.hs ?? TW.hs;
  return loud.flatMap((q, i) => (o.one ? [1] : [1, 0.62]).map((k, j) => { const r = Math.max(0.004, RING * q * k * grow);
    return { id: `${id}-ring${i}${j}`, kind: 'ring', material: 'gold', channel: 3, tint: o.tint ?? HUES[i], pos: [xs[i], TW.lip + 0.45 * hs[i], 0.4 + (o.one ? 0 : 0.02)], radius: r, thick: o.one ? 0.006 : Math.max(0.005, 0.05 * r), g: 24, float: 'the sound of a bell drawn as rings', ...sh(o), alpha: (o.alpha ?? 1) }; }));
}

/** The mosaic on its stand, lit by I (0 to 4). */
export const MO = Object.freeze({ x: -1.9, y0: -0.8, step: 0.38 });
const shade = (hex, k) => `#${[1, 3, 5].map((i) => Math.round(Math.min(255, parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('')}`;
export function mosaic(id, I, o = {}) {
  const w = MO.step * 5; const h = MO.step * 4; const cy = MO.y0 + 1.5 * MO.step; const k = 0.3 + 0.7 * clamp01(I / 4) ** 0.7;
  return [
    slab(`${id}-panel`, 'wood', [MO.x, cy, -0.02], [w + 0.1, h + 0.1, 0.06], { tint: WOOD, g: 90, ...sh(o) }),
    ...[-1, 1].map((e, a) => slab(`${id}-leg${a}`, 'wood', [MO.x + e * (w / 2 + 0.02), (TOP + cy) / 2, -0.16], [0.08, cy - TOP, 0.08], { tint: WOOD, g: 30, ...sh(o) })),
    ...TILES.flatMap((row, r) => row.map((c, q) => ({ id: `${id}-piece${r}${q}`, kind: 'extrude', material: 'stone', channel: 2, tint: shade(HUES[c], k), pos: [MO.x + (q - 2) * MO.step, MO.y0 + (3 - r) * MO.step, 0.09], depth: 0.06, bevel: 0.01, g: 24,
      outline: [[-0.165, -0.165], [0.165, -0.165], [0.165, 0.165], [-0.165, 0.165]], ...sh(o) }))),
  ];
}
/** A column whose height is the light, on a stone foot at x. */
export const lightColumn = (id, x, I, o = {}) => [lathe(`${id}-foot`, [x, TOP, 0.1], [[0, 0], [0.18, 0], [0.18, 0.07], [0, 0.07]], 'stone', { tint: STONE, g: 20, ...sh(o) }), lathe(`${id}-column`, [x, TOP + 0.07, 0.1], [[0, 0], [0.11, 0], [0.11, 0.48 * I], [0, 0.48 * I]], 'gold', { g: 50, ...sh(o) })];

/** A cloud and rain on the second rope alone: grains. */
export function rainOn(id, t, amount, o = {}) {
  if (!(amount > 0.01)) return []; const x = TW.xs[1]; const y = 1.02;
  return [
    { id: `${id}-cloud`, kind: 'cloud', material: 'smoke', body: false, g: 300, k: 1.3, points: (j) => { const a = hash(j, 11) * 6.283; const r = Math.sqrt(hash(j, 12)); return [x + Math.cos(a) * r * 0.42, y + 0.2 * (hash(j, 13) - 0.4) * (1.3 - r), 0.42 + Math.sin(a) * r * 0.12]; }, ...sh(o) },
    { id: `${id}-rain`, kind: 'cloud', material: 'water', body: false, g: Math.round(260 * amount), k: 1.3, points: (j) => { const u = (hash(j, 3) + t * 0.9) % 1; return [x + (2 * hash(j, 5) - 1) * 0.34, lerp(y, -1.05, u), 0.44 + 0.1 * hash(j, 6)]; }, ...sh(o) },
  ];
}
