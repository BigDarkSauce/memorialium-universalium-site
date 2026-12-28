/**
 * Station rf22 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf21's kits (read only: floor,
 * text, slates, the upright board and its plots, the props' balance, funnel and jar). New here, each built as the real thing is
 * (sources in the films' credits):
 * - a camera obscura: a dark room seen in section, its front wall built round a square opening that holds a glass lens in a brass
 *   ring, a wax screen on a wooden sled that slides on two floor rails, and outside a tall candle on a stone pedestal; light runs
 *   as grains along computed rays (through the centre undeviated, parallel then through the focus);
 * - a wall mosaic: round stone tiles pressed in a hexagonal lattice into an upright stone panel on a plinth, each tile the shade it
 *   averages from a striped cloth woven of dark and light cords, hung beside it from a wooden bar on two poles;
 * - a sombrero mound: a turned mound with a skin of wax and a cover of sand grains, its height the centre-surround weight (the moat
 *   drawn ten times deeper, said on screen), a gold thread ring lying on it at the light disk's edge, and a brass balance beside
 *   it whose left pan carries the centre's catch and right pan the moat's;
 * - rain gauges: glass funnels on glass tubes on a stone ledge, a wax float in each tube, a brass collar, tinted panes above;
 * - a leaded window: coloured glass panes held by grey cames in a wooden frame, sunlight falling through it onto the floor.
 * Every position, size, shade, height and tilt is a computed value from the scene's own optics, sampling or field.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, plotBoard, bars, curve, baseLine, PB, bP, hash } from './rf21-kit.js';
import { balance, funnel } from '../../../../core/cinema/props.js';
import * as E from '../../../../core/cmrbf/eye.js';
import * as F from '../../../../core/cmrbf/rf22-film.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, plotBoard, bars, curve, baseLine, PB, bP, hash };
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const slab = (id, material, pos, size, o = {}) => ({ id, kind: 'slab', material, channel: o.channel ?? 1, ...(o.tint ? { tint: o.tint } : {}), pos, size, g: o.g ?? 40, ...(o.float ? { float: o.float } : {}), ...sh(o) });
const bar = (id, a, b, material, thick, o = {}) => ({ id, kind: 'bar', material, channel: o.channel ?? 1, ...(o.tint ? { tint: o.tint } : {}), a, b, thick, g: o.g ?? 10, ...(o.float ? { float: o.float } : {}), ...sh(o) });
/** Light as grains along polylines (n grains a path), drifting along it with the film's time t. */
export function rays(id, paths, t = 0, o = {}) {
  const n = o.n ?? 70; const lens = paths.map((p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(...q.map((v, d) => v - p[i][d])), 0));
  return { id, kind: 'cloud', material: 'light', body: false, g: n * paths.length, k: o.k ?? 0.75, ...(o.tone ? { tone: o.tone } : {}), points: (j) => {
    const k = Math.floor(j / n) % paths.length; const p = paths[k]; let u = (((j % n) + 0.5) / n + 0.35 * t * (o.speed ?? 1)) % 1; let s = u * lens[k];
    for (let i = 1; i < p.length; i += 1) { const L = Math.hypot(...p[i].map((v, d) => v - p[i - 1][d])); if (s <= L || i === p.length - 1) { u = L ? s / L : 0; return p[i - 1].map((v, d) => v + (p[i][d] - v) * Math.min(1, u)); } s -= L; }
    return p[0];
  }, ...sh(o) };
}

// ---- the camera obscura ------------------------------------------------------------------------------------------------------------
export const OB = Object.freeze({ XL: -4.75, AX: TOP + 1.2, Z: -0.1, ZB: -0.8, ZF: 0.3, H: 2.35, X1: -2.45, HOLE: 0.28, MM: 0.11, TURN: 0.7, APER: 0.48 });
/** The screen's face toward the lens: its unit normal (the screen turned TURN about the vertical, so the face shows to the camera). */
/** How far the screen's face stands from its centre: half its 0.03 thickness plus the 0.05 rounding every slab carries. */
export const SCREEN_FACE = 0.015 + 0.05;
export const screenNormal = () => [-Math.cos(OB.TURN), 0, Math.sin(OB.TURN)];
/** The room: back wall and the lens wall built round its opening in light wood, the near half of the lens wall cut away, floor
 * rails; the lens of thickness thick; a pale screen on a sled at xs, turned TURN so its face shows (its vertical centre line stays on
 * the axis, where the image of an upright object forms). */
export function obscura(id, xs, thick = 0.09, o = {}) {
  const { XL, AX, Z, ZB, ZF, H, X1, HOLE, TURN } = OB; const wy = (a, b) => [(a + b) / 2, b - a]; const zc = (ZB + ZF) / 2;
  const [y1, h1] = wy(TOP, AX - HOLE); const [y2, h2] = wy(AX + HOLE, TOP + H); const WOOD = '#c49a64';
  return [
    slab(`${id}-back`, 'wood', [(XL + X1) / 2, TOP + H / 2, ZB - 0.05], [X1 - XL + 0.12, H, 0.1], { tint: '#a9824f', g: 120 }),
    slab(`${id}-wallLo`, 'wood', [XL, y1, zc], [0.14, h1, ZF - ZB], { tint: WOOD, g: 60 }),
    slab(`${id}-wallHi`, 'wood', [XL, y2, zc], [0.14, h2, ZF - ZB], { tint: WOOD, g: 60 }),
    slab(`${id}-wallB`, 'wood', [XL, AX, (ZB + Z - HOLE) / 2], [0.14, 2 * HOLE, Z - HOLE - ZB], { tint: WOOD, g: 20 }),
    slab(`${id}-wallF`, 'wood', [XL, AX, (ZF + Z + HOLE) / 2], [0.14, 2 * HOLE, ZF - Z - HOLE], { tint: WOOD, g: 20 }),
    { id: `${id}-lens`, kind: 'lens', material: 'glass', channel: 2, tint: '#e6f6fb', pos: [XL, AX, Z], rot: [0, Math.PI / 2, 0], radius: 0.24, thick, g: 60, ...sh(o) },
    { id: `${id}-rim`, kind: 'ring', material: 'brass', channel: 1, pos: [XL, AX, Z], rot: [0, Math.PI / 2, 0], radius: 0.25, thick: 0.025, g: 40, ...sh(o) },
    ...[-0.3, 0.3].map((dz, k) => bar(`${id}-rail${k}`, [XL + 0.15, TOP + 0.02, Z + dz], [X1 - 0.05, TOP + 0.02, Z + dz], 'wood', 0.035, { tint: '#5a3c22', g: 30 })),
    slab(`${id}-sled`, 'wood', [xs, TOP + 0.06, Z], [0.3, 0.03, 0.75], { tint: '#6b4a2a', g: 16, float: 'a sled riding the two rails' }),
    { ...slab(`${id}-screen`, 'chalk', [xs, TOP + 0.1 + 0.95, Z], [0.03, 1.8, 0.9], { tint: '#f1ead8', g: 90 }), rot: [0, TURN, 0] },
  ];
}
/** The blur circle on a screen at xs for an image that forms at xi behind the lens at OB.XL: aperture × |xs − xi| / (xi − XL). */
export const blurOf = (xs, xi) => (OB.APER * Math.abs(xs - xi)) / Math.max(1e-9, xi - OB.XL);
/** The flame's share of a candle's height (from the wick's foot to its tip). */
export const FLAME = 0.12;
/** Amber beeswax and the image's colours: dark enough to stand 3:1 against the chalk screen (WCAG relative luminance). */
export const WAX = '#a06e22'; export const FLAME_TINT = '#c0600c'; export const FIGURE_WOOD = '#8a5a30'; export const POST_WOOD = '#5a3c22'; export const SCREEN_TINT = '#f1ead8';
/** The candle's stem, turned from foot to shoulder: [[radius, height]]. */
export const candleProfile = (h) => [[0, 0], [0.09, 0], [0.09, h - FLAME - 0.03], [0.055, h - FLAME], [0, h - FLAME]];
/** The flame's outline [[x, y]] above the candle's foot: a teardrop from the wick (width 0.1) to its tip at h. */
export const flameOutline = (h) => { const y = h - FLAME; return [[0, y], [0.035, y + 0.012], [0.05, y + 0.04], [0.038, y + 0.075], [0.015, y + 0.105], [0, h], [-0.015, y + 0.105], [-0.038, y + 0.075], [-0.05, y + 0.04], [-0.035, y + 0.012]]; };
/** The wooden figure, base, waist, shoulders and head in one turned profile, h tall. */
export const figureProfile = (h) => [[0, 0], [0.11, 0], [0.11, 0.03], [0.07, 0.15], [0.1, 0.22], [0.115, 0.3], [0.05, 0.33], [0.085, 0.35], [0.085, 0.4], [0.05, 0.42], [0, 0.42]].map(([r, y]) => [r, (y * h) / 0.42]);
/** A post of thickness t and height h: its outline as a bar seen from the side. */
export const postOutline = (t, h) => [[-t / 2, 0], [t / 2, 0], [t / 2, h], [-t / 2, h]];
/** A turned profile's silhouette: up one side and down the other, the axis points once each. */
export function silhouette(profile) {
  const right = profile.filter(([r]) => r > 0); const y0 = profile[0][1]; const y1 = profile.at(-1)[1];
  return [[0, y0], ...right, [0, y1], ...right.slice().reverse().map(([r, y]) => [-r, y])];
}
/** The object's outline turned half a turn about the axis point and scaled by m: (x, y) → (−m x, −m y). */
export const inverted = (outline, m) => outline.map(([x, y]) => [-m * x, -m * y]);
/** A tall candle on a stone pedestal outside the room at x: its foot at the axis height, its flame tip h above (fire grains filling
 * the flame's outline). */
export function obCandle(id, x, h, o = {}) {
  const { AX, Z } = OB; const ped = AX - TOP - 0.02; const fl = flameOutline(h);
  const inFlame = (u, v) => { const y = h - FLAME + FLAME * v; let w = 0; for (let i = 0; i < 5; i += 1) { const [x0, y0] = fl[i]; const [x1, y1] = fl[i + 1]; if (y >= y0 && y <= y1) w = x0 + ((x1 - x0) * (y - y0)) / Math.max(1e-9, y1 - y0); } return [w * u, y]; };
  return [
    slab(`${id}-ped`, 'stone', [x, TOP + (ped + 0.1) / 2, Z], [0.24, ped, 0.24], { tint: '#6d655b', g: 30, ...o }),
    { id: `${id}-wax`, kind: 'lathe', material: 'wax', channel: 2, tint: WAX, pos: [x, AX, Z], profile: candleProfile(h), g: 30, ...sh(o) },
    { id: `${id}-fl`, kind: 'cloud', material: 'fire', body: false, g: 60, k: 1.4, points: (j) => { const [dx, y] = inFlame(2 * hash(j, 83) - 1, hash(j, 81)); return [x + dx, AX + y, Z + 0.02 * (hash(j, 85) - 0.5)]; }, ...sh(o) },
  ];
}
/** A wooden figure (a person) on a stone pedestal outside the room at x: its base at the axis height, h tall, head at the top. */
export function obFigure(id, x, h, o = {}) {
  const { AX, Z } = OB; const ped = AX - TOP - 0.02;
  return [
    slab(`${id}-ped`, 'stone', [x, TOP + (ped + 0.1) / 2, Z], [0.26, ped, 0.26], { tint: '#6d655b', g: 30, ...o }),
    { id: `${id}-body`, kind: 'lathe', material: 'wood', channel: 2, tint: FIGURE_WOOD, pos: [x, AX, Z], profile: figureProfile(h), g: 40, ...sh(o) },
  ];
}
/**
 * The image on the screen's face: the object's own outlines turned half a turn about the axis and scaled by m (parts: [{ key,
 * outline, material, tint }], outlines in the object's frame, its foot at the axis), flat on the face; a screen off the image
 * distance spreads each outline by the blur circle and fades it. Returns the pieces and the blur.
 */
export function silhouetteOn(id, xs, xi, m, parts, o = {}) {
  const { AX, Z, TURN } = OB; const n = screenNormal(); const b = blurOf(xs, xi); const off = SCREEN_FACE + 0.006;
  const pos = [xs + n[0] * off, AX, Z + n[2] * off]; const span = Math.max(1e-6, ...parts.flatMap((p) => p.outline.map(([x]) => 2 * Math.abs(x) * m)));
  const alpha = Math.max(0.35, Math.min(1, span / (span + 2.5 * b)));
  const pieces = parts.map((p) => { const q = inverted(p.outline, m); const yc = q.reduce((s0, [, y]) => s0 + y, 0) / q.length;
    const out = b > 1e-9 ? q.map(([x, y]) => [x + Math.sign(x) * b / 2, y + Math.sign(y - yc) * b / 2]) : q;
    return { id: `${id}-${p.key}`, kind: 'extrude', material: p.material, channel: 3, tint: p.tint, pos, rot: [0, TURN - Math.PI / 2, 0], outline: out, depth: 0.006, bevel: 0, g: 40, alpha: (o.alpha ?? 1) * alpha, float: 'light falling on the screen\'s face' }; });
  return { pieces, blur: b, pos };
}
/** The candle's parts for its image: the stem's silhouette in amber wax and the flame in dark gold. */
export const candleParts = (h) => [{ key: 'stem', outline: silhouette(candleProfile(h)), material: 'wax', tint: WAX }, { key: 'flame', outline: flameOutline(h), material: 'gold', tint: FLAME_TINT }];
export const figureParts = (h) => [{ key: 'figure', outline: silhouette(figureProfile(h)), material: 'wood', tint: FIGURE_WOOD }];
export const postParts = (t, h) => [{ key: 'post', outline: postOutline(t, h), material: 'wood', tint: POST_WOOD }];
/** The three textbook rays from (xo, yTip) through a thin lens of focal length f at OB.XL to the image at (xi, yi). */
export function lensRays(xo, yTip, f, xi, yi) {
  const { XL, AX, Z } = OB; const P = (x, y) => [x, y, Z];
  return [
    [P(xo, yTip), P(XL, AX), P(xi, yi)],
    [P(xo, yTip), P(XL, yTip), P(xi, yi)],
    [P(xo, yTip), P(XL, AX + ((yTip - AX) * f) / (f - (XL - xo))), P(xi, yi)],
  ];
}
/** A screen position at image distance di mm (eye scale: 17 mm across the room). */
export const screenAt = (di) => OB.XL + OB.MM * di;
/** A brass ruler on the floor in front of the room with ticks at the given image distances (mm). */
export function ruler(id, dis, o = {}) {
  const { ZF } = OB; const z = ZF + 0.12;
  return [
    bar(`${id}-rod`, [screenAt(16.5), TOP + 0.03, z], [screenAt(18.6), TOP + 0.03, z], 'brass', 0.025, { g: 20 }),
    { id: `${id}-ticks`, kind: 'tubes', material: 'brass', channel: 1, straight: true, thick: 0.012, g: 10 * dis.length, paths: dis.map((d) => [[screenAt(d), TOP + 0.03, z], [screenAt(d), TOP + 0.03, z - 0.14]]), float: 'ticks engraved on the ruler', ...sh(o) },
  ];
}
/** A chalk outline of a little viewer standing in the room (the inner viewer), crossed out by `cross` (0..1). */
export function viewer(id, x, cross, o = {}) {
  const y = TOP; const z = o.z ?? -0.55; const p = (dx, dy) => [x + dx, y + dy, z];
  const paths = [[p(-0.08, 0), p(0, 0.35), p(0.08, 0)], [p(0, 0.35), p(0, 0.68)], [p(-0.12, 0.55), p(0, 0.62), p(0.12, 0.55)], [p(-0.06, 0.68), p(-0.06, 0.8), p(0.06, 0.8), p(0.06, 0.68), p(-0.06, 0.68)]];
  const out = [{ id: `${id}-fig`, kind: 'tubes', material: 'chalk', channel: 2, straight: true, thick: 0.012, g: 60, paths, ...sh(o) }];
  if (cross > 0.02) out.push({ id: `${id}-x`, kind: 'tubes', material: 'chalk', channel: 2, tint: '#e0b04a', straight: true, thick: 0.02, g: 40, paths: [[p(-0.22, 0.05), p(-0.22 + 0.44 * cross, 0.05 + 0.85 * cross)], [p(0.22, 0.05), p(0.22 - 0.44 * cross, 0.05 + 0.85 * cross)]], float: 'a chalk cross drawn over the figure', ...sh(o) });
  return out;
}

// ---- the wall mosaic and the striped cloth -----------------------------------------------------------------------------------------
export const MO = Object.freeze({ X0: -3.87, COLS: 10, ROWS: 13, S: 0.15, Y0: TOP + 0.42, Z: -0.1, CX0: -5.6, R: 0.062, W: 0.6 });
export const tileX = (c, r) => MO.X0 + c * MO.S + (r % 2 ? MO.S / 2 : 0);
export const tileY = (r) => MO.Y0 + r * MO.S * 0.866;
const SHADES = ['#24221f', '#4a443d', '#756d62', '#a39a8b', '#cfc6b4', '#f3ecda'];
/** Tile shade 0..1 at (col, row) for stripes of f cycles per tile spacing, averaged over a tile of width MO.W spacings; m scales the contrast. */
export const shadeAt = (c, r, f, m = 1) => 0.5 + m * (F.tileShade(c + (r % 2 ? 0.5 : 0), f, MO.W) - 0.5);
/** The panel with its tiles shaded by val(col, row) (0..1, six steps); `skip(col, row)` leaves a tile out (the blind spot). */
export function mosaic(id, val, o = {}) {
  const { COLS, ROWS, S, Y0, Z, R } = MO; const groups = SHADES.map(() => []);
  for (let r = 0; r < ROWS; r += 1) for (let c = 0; c < COLS; c += 1) {
    if (r % 2 && c === COLS - 1) continue; if (o.skip && o.skip(c, r)) continue;
    groups[Math.max(0, Math.min(5, Math.round(5 * clamp01(val(c, r)))))].push([tileX(c, r), tileY(r), Z + 0.07]);
  }
  const w = (COLS - 0.5) * S + 0.2; const cx = MO.X0 + ((COLS - 0.5) * S) / 2 - S / 4; const h = (ROWS - 1) * S * 0.866 + 0.24; const cy = Y0 + ((ROWS - 1) * S * 0.866) / 2;
  return [
    slab(`${id}-plinth`, 'stone', [cx, TOP + (Y0 - 0.12 - TOP) / 2 + 0.05, Z], [w + 0.12, Y0 - 0.12 - TOP - 0.1, 0.3], { tint: '#3a3632', g: 30 }),
    slab(`${id}-panel`, 'stone', [cx, cy, Z], [w, h - 0.1, 0.08], { tint: '#8f877b', g: 90 }),
    ...groups.flatMap((pts, k) => (pts.length ? [{ id: `${id}-t${k}`, kind: 'spheres', material: 'stone', channel: 2, tint: SHADES[k], points: pts, radius: R, g: 3 * pts.length + 6, float: 'tiles pressed into the panel\'s face', ...sh(o) }] : [])),
  ];
}
export const mosaicBox = () => ({ x0: MO.X0 - 0.1, x1: MO.X0 + (MO.COLS - 0.5) * MO.S + 0.05, y1: tileY(MO.ROWS - 1) + 0.12 });
/** The striped cloth beside the mosaic: cords at the same spacing as the tile columns, stripes of f cycles per tile spacing. */
export function cloth(id, f, o = {}) {
  const n = 2 * (MO.COLS - 1) + 1; const x0 = MO.CX0; const w = (MO.COLS - 1) * MO.S; const y0 = MO.Y0 - 0.12; const y1 = tileY(MO.ROWS - 1) + 0.12; const z = MO.Z;
  const per = 6; const cords = n * per; const cw = w / cords;
  const col = (v) => { const c = Math.round(40 + 200 * v).toString(16).padStart(2, '0'); return `#${c}${c}${Math.round(36 + 180 * v).toString(16).padStart(2, '0')}`; };
  return [
    ...[x0 - 0.1, x0 + w + 0.1].map((x, k) => bar(`${id}-pole${k}`, [x, TOP, z], [x, y1 + 0.12, z], 'wood', 0.045, { tint: '#4a3018', g: 14 })),
    bar(`${id}-bar`, [x0 - 0.1, y1 + 0.08, z], [x0 + w + 0.1, y1 + 0.08, z], 'wood', 0.035, { tint: '#4a3018', g: 20 }),
    ...range(cords).map((i) => { const u = (i + 0.5) / cords * (MO.COLS - 1); const v = 0.5 + 0.5 * Math.cos(2 * Math.PI * f * u); return { id: `${id}-c${i}`, kind: 'band', material: 'thread', channel: 2, tint: col(v > 0.5 ? 1 : 0), path: [[x0 + cw * (i + 0.5), y0, z + 0.02], [x0 + cw * (i + 0.5), y1, z + 0.02]], width: cw * 1.04, g: 3, float: 'a cord of the cloth hung from its bar', ...sh(o) }; }),
  ];
}
/** The frosted glass pane slid in front of the cloth (the eye's optics blurring before the tiles sample). */
export const frost = (id, o = {}) => slab(id, 'glass', [MO.CX0 + ((MO.COLS - 1) * MO.S) / 2, (MO.Y0 + tileY(MO.ROWS - 1)) / 2, MO.Z + 0.22], [(MO.COLS - 1) * MO.S + 0.3, tileY(MO.ROWS - 1) - MO.Y0 + 0.3, 0.03], { tint: '#cfdde2', channel: 3, g: 40, float: 'a frosted pane held in the grooves of the cloth\'s poles', ...o });
/** A Snellen E: five units tall, strokes one unit, iron on a white stone tablet on a post; u world units a unit. */
export function letterE(id, x, y, u, o = {}) {
  const z = MO.Z;
  return [
    bar(`${id}-post`, [x, TOP, z - 0.06], [x, y - 0.35 * 5 * u, z - 0.06], 'wood', 0.04, { tint: '#4a3018' }),
    slab(`${id}-tab`, 'stone', [x, y, z], [7 * u + 0.1, 7 * u, 0.06], { tint: '#ece5d4', g: 40 }),
    slab(`${id}-v`, 'iron', [x - 2 * u, y, z + 0.05], [u, 5 * u, 0.03], { tint: '#1d1f22', g: 8 }),
    ...[2, 0, -2].map((k) => slab(`${id}-h${k + 2}`, 'iron', [x + 0.5 * u, y + k * u, z + 0.05], [4 * u, u, 0.03], { tint: '#1d1f22', g: 8 })),
  ];
}
/** Dark veins (iron cords) branching across the mosaic's face, and a missing patch (see mosaic's skip). */
export function veins(id, o = {}) {
  const b = mosaicBox(); const z = MO.Z + 0.13; const P = (u, v) => [b.x0 + u * (b.x1 - b.x0), MO.Y0 + v * (b.y1 - MO.Y0), z];
  return { id, kind: 'tubes', material: 'root', channel: 3, tint: '#5a1a14', smooth: 'veins branch smoothly', thick: 0.018, g: 120, float: 'veins laid across the panel\'s face', paths: [[P(1.02, 0.42), P(0.8, 0.45), P(0.55, 0.55), P(0.3, 0.6), P(0.05, 0.75)], [P(0.8, 0.45), P(0.62, 0.25), P(0.4, 0.15), P(0.1, 0.1)], [P(0.55, 0.55), P(0.5, 0.85), P(0.35, 1.0)]], ...sh(o) };
}

// ---- the sombrero mound and its balance -----------------------------------------------------------------------------------------------
export const SB = Object.freeze({ X: -4.45, Z: -0.15, R: 1.1, U: 8, H0: 0.36, A: 0.5, MOAT: 10, PL: 0.08, BX: -3.0, BZ: 0.6, BY: TOP + 1.5, ARM: 0.7 });
/** The DOG weight w(ρ) = G(ρ; sc) − ks G(ρ; ss) (normalised 2D Gaussians) at model radius ρ. */
export const dogW = (rho, sc = 1, ss = 3, ks = 1) => Math.exp(-(rho * rho) / (2 * sc * sc)) / (2 * Math.PI * sc * sc) - ks * Math.exp(-(rho * rho) / (2 * ss * ss)) / (2 * Math.PI * ss * ss);
/** The mound's height above its plinth at model radius ρ: the weight, scaled to A at the centre, the moat MOAT times deeper. */
export const moundY = (rho, ss = 3) => { const w = dogW(rho, 1, ss) / dogW(0, 1, ss); return SB.H0 + SB.A * (w >= 0 ? w : SB.MOAT * w); };
export const worldR = (rho) => (rho * SB.R) / SB.U;
/** The mound, its plinth, its sand grains; a gold thread ring at the light's edge r (model units) with the lit sand glowing. */
export function mound(id, r, ss = 3, lit = 1, o = {}) {
  const { X, Z, R, U, PL } = SB; const y0 = TOP + PL;
  // the weight changes sign where dR/dr = 2πr·w(r) = 0, at the best radius: the centre inside, the moat outside
  const r0 = E.dogBestRadius(1, ss); const prof = (a, z, n) => range(n + 1).map((k) => { const rho = a + ((z - a) * k) / n; return [worldR(rho), moundY(rho, ss)]; });
  const surf = (rho, a, lift = 0) => [X + worldR(rho) * Math.cos(a), y0 + moundY(rho, ss) + lift, Z + worldR(rho) * Math.sin(a)];
  const out = [
    { id: `${id}-plinth`, kind: 'lathe', material: 'stone', channel: 1, tint: '#4a443d', pos: [X, TOP, Z], profile: [[0, 0], [R + 0.1, 0], [R + 0.1, PL], [0, PL]], g: 60, ...sh(o) },
    { id: `${id}-skin`, kind: 'lathe', material: 'wax', channel: 1, tint: '#e2b24e', pos: [X, y0, Z], profile: [[0, 0], [worldR(r0), 0], ...prof(r0, 0, 16)], g: 120, ...sh(o) },
    { id: `${id}-moat`, kind: 'lathe', material: 'wax', channel: 1, tint: '#5f7896', pos: [X, y0, Z], profile: [[worldR(r0), 0], [R, 0], [R, SB.H0], ...prof(U, r0, 24)], g: 140, ...sh(o) },
    { id: `${id}-sand`, kind: 'cloud', material: 'sand', body: false, g: 220, k: 0.8, points: (j) => surf(r0 * Math.sqrt(hash(j, 5)), 6.283 * hash(j, 3), 0.012), ...sh(o) },
  ];
  if (r > 0.02 && lit > 0.02) {
    const rr = Math.min(r, U);
    out.push({ id: `${id}-glow`, kind: 'cloud', material: 'light', body: false, g: 260, k: 0.9 * lit, points: (j) => surf(rr * Math.sqrt(hash(j, 15)), 6.283 * hash(j, 13), 0.03), ...sh(o) });
    out.push({ id: `${id}-ring`, kind: 'tubes', material: 'thread', channel: 3, tint: '#e0b04a', thick: 0.014, g: 90, float: 'a gold thread laid on the sand at the light\'s edge', paths: [range(49).map((k) => surf(rr, (6.283 * k) / 48, 0.02))], ...sh(o) });
  }
  return out;
}
/** Height of a pan's weight for a catch of 1 (the pans' chains leave room for no more). */
export const WT_H = 0.2;
/** A brass weight's turned outline of height H: a stepped cone that clears the pan's chains, or a flat disc when low. */
export const weightProfile = (H) => (H > 0.06 ? [[0, 0], [0.1, 0], [0.1, 0.03], [0.03, H], [0, H]] : [[0, 0], [0.1, 0], [0.1, Math.max(0.004, H)], [0, Math.max(0.004, H)]]);
/** The balance: centre catch c (left pan, brass) against moat catch s (right pan, gold); tilt by the difference. */
export function weigh(id, c, s, o = {}) {
  const tilt = Math.max(-0.4, Math.min(0.4, 0.5 * (c - s)));
  const B = balance(`${id}-bal`, { pivot: [SB.BX, SB.BY, SB.BZ], arm: SB.ARM, tilt, floorY: TOP, ...sh(o) });
  const wt = (k, at, v, mat) => (v > 0.01 ? [{ id: `${id}-wt${k}`, kind: 'lathe', material: mat, channel: 2, pos: [at[0], at[1] + 0.02, at[2]], profile: weightProfile(WT_H * v), g: 30, ...sh(o) }] : []);
  return [...B.pieces, ...wt('C', B.at.left, c, 'brass'), ...wt('S', B.at.right, s, 'gold')];
}
/** Centre and surround catches of a centred disk of radius r on the balanced field (sc 1, ss): 1 − e^(−r²/2sc²) and 1 − e^(−r²/2ss²). */
export const catches = (r, ss = 3, ks = 1) => [E.dogDisk(r, 1, 1e9, 0), ks * E.dogDisk(r, ss, 1e9, 0)];

// ---- rain gauges ----------------------------------------------------------------------------------------------------------------------
export const RG = Object.freeze({ XS: [-4.95, -4.0, -3.05], Z: 0.0, LEDGE: TOP + 0.28, TH: 1.0, TR: 0.085, FH: 0.42, FR: 0.3 });
/** One gauge at x: tube, funnel, float at level v (0..1 of the tube), water beneath it, a collar at height c (0..1, or none). */
export function gauge(id, x, v, o = {}) {
  const { Z, LEDGE, TH, TR, FH, FR } = RG; const lv = clamp01(v); const yf = LEDGE + 0.04 + (TH - 0.12) * lv;
  const F2 = funnel(`${id}-fn`, { foot: [x, LEDGE + TH, Z], height: FH, radius: FR, spout: TR, spoutH: 0.08, wall: 0.02, ...sh(o) });
  const out = [
    { id: `${id}-tube`, kind: 'lathe', material: 'glass', channel: 2, tint: '#9fb6be', pos: [x, LEDGE, Z], profile: [[0, 0], [TR, 0], [TR, TH], [TR - 0.012, TH], [TR - 0.012, 0.025], [0, 0.025]], g: 70, ...sh(o) },
    ...F2.pieces,
    { id: `${id}-float`, kind: 'lathe', material: 'wax', channel: 2, tint: o.floatTint ?? '#f0c25a', pos: [x, yf, Z], profile: [[0, 0], [TR - 0.02, 0], [TR - 0.02, 0.05], [0, 0.05]], g: 16, float: 'a float riding on the water in the tube', ...sh(o) },
  ];
  if (yf - LEDGE - 0.03 > 0.01) out.push({ id: `${id}-water`, kind: 'lathe', material: 'glass', channel: 3, tint: '#7ccaff', pos: [x, LEDGE + 0.026, Z], profile: [[0, 0], [TR - 0.016, 0], [TR - 0.016, yf - LEDGE - 0.03], [0, yf - LEDGE - 0.03]], g: 30, float: 'water standing in the tube', ...sh(o) });
  if (o.collar !== undefined) out.push({ id: `${id}-collar`, kind: 'ring', material: o.collarMat ?? 'brass', channel: 1, pos: [x, LEDGE + 0.05 + (TH - 0.15) * clamp01(o.collar), Z], rot: [Math.PI / 2, 0, 0], radius: TR + 0.02, thick: 0.025, g: 24, float: 'a collar clamped round the tube', ...sh(o) });
  return out;
}
export const ledge = (id, x0, x1) => slab(id, 'stone', [(x0 + x1) / 2, TOP + (RG.LEDGE - TOP) / 2 + 0.05, RG.Z], [x1 - x0, RG.LEDGE - TOP - 0.1, 0.5], { tint: '#6d655b', g: 50 });
/** Rain drops (water) falling into the funnel at x: n of them, positions a pure function of t. */
export function rain(id, x, n, t, o = {}) {
  const k = Math.max(0, Math.min(40, Math.round(n))); if (!k) return [];
  const top = RG.LEDGE + RG.TH + RG.FH + 0.52; const fall = 0.5;
  return [{ id, kind: 'spheres', material: 'water', channel: 3, tint: '#bfe6ff', points: range(k).map((i) => { const ph = hash(i, 31 + x); const r = RG.FR * 0.75 * Math.sqrt(hash(i, 37)); const a = 6.283 * hash(i, 41); return [x + r * Math.cos(a), top - fall * (((t * 0.9 + ph) % 1)), RG.Z + r * Math.sin(a)]; }), radius: 0.022, g: 4 * k, float: 'rain drops in flight', ...sh(o) }];
}
/** A tinted pane on a wooden frame above the gauge at x. */
export function pane(id, x, tint, o = {}) {
  const y = RG.LEDGE + RG.TH + RG.FH + 0.6;
  return [slab(`${id}-glass`, 'glass', [x, y, RG.Z], [0.62, 0.02, 0.62], { tint, channel: 3, g: 30, float: 'a pane resting on its frame\'s rails', ...o }),
    ...[-1, 1].map((s) => bar(`${id}-post${s < 0 ? 'L' : 'R'}`, [x + s * 0.34, RG.LEDGE, RG.Z - 0.3], [x + s * 0.34, y + 0.02, RG.Z - 0.3], 'wood', 0.03, { tint: '#4a3018' }))];
}

// ---- the leaded window --------------------------------------------------------------------------------------------------------------
export const WN = Object.freeze({ X: -4.4, Y0: TOP + 0.55, Z: -0.55, COLS: 3, ROWS: 4, PW: 0.62, PH: 0.42, FZ0: 0.15, FZ1: 1.25 });
/** Pane colours and the light each lets through: the grains' tone is the material whose colour the pane's glass is tinted. */
const TONES = ['rust', 'ink', 'gold', 'leaf', 'water', 'ember'];
const TINTS = ['#b8592e', '#7f8ff0', '#ffd36b', '#86b86f', '#62bcdc', '#ff9a4a'];
export const toneAt = (c, r) => TONES[(c + 2 * r) % TONES.length];
export const paneAt = (c, r) => [WN.X + (c - (WN.COLS - 1) / 2) * WN.PW, WN.Y0 + 0.05 + (r + 0.5) * WN.PH];
/** The window: frame, panes (`gone` = [c, r] of the missing pane, or null), cames. */
export function leaded(id, gone, o = {}) {
  const { X, Y0, Z, COLS, ROWS, PW, PH } = WN; const W = COLS * PW; const H = ROWS * PH; const out = [];
  out.push(slab(`${id}-sill`, 'stone', [X, TOP + (Y0 - TOP) / 2 + 0.05, Z], [W + 0.4, Y0 - TOP - 0.1, 0.3], { tint: '#6d655b', g: 30 }));
  for (const [n, p, s] of [['L', [X - W / 2 - 0.06, Y0 + 0.05 + H / 2, Z], [0.1, H + 0.2, 0.14]], ['R', [X + W / 2 + 0.06, Y0 + 0.05 + H / 2, Z], [0.1, H + 0.2, 0.14]], ['T', [X, Y0 + 0.05 + H + 0.06, Z], [W + 0.22, 0.1, 0.14]]]) out.push(slab(`${id}-frame${n}`, 'wood', p, s, { tint: '#4a3018', g: 20 }));
  for (let r = 0; r < ROWS; r += 1) for (let c = 0; c < COLS; c += 1) { if (gone && gone[0] === c && gone[1] === r) continue; const [x, y] = paneAt(c, r); out.push(slab(`${id}-p${c}${r}`, 'glass', [x, y, Z], [PW - 0.02, PH - 0.02, 0.02], { tint: TINTS[(c + 2 * r) % TINTS.length], channel: 2, g: 24, ...o })); }
  const g = (u, v) => [X - W / 2 + u * PW, Y0 + 0.05 + v * PH, Z + 0.025];
  out.push({ id: `${id}-cames`, kind: 'tubes', material: 'iron', channel: 1, tint: '#5f6266', straight: true, thick: 0.022, g: 120, paths: [...range(COLS - 1).map((c) => [g(c + 1, 0), g(c + 1, ROWS)]), ...range(ROWS - 1).map((r) => [g(0, r + 1), g(COLS, r + 1)])], float: 'cames soldered into the frame', ...sh(o) });
  return out;
}
/** The floor's drawn face: its top plus the 0.05 rounding every slab carries. */
export const FLOOR_FACE = TOP + 0.05;
/** The sunlit picture on the floor: one thin tinted patch for each pane, in the pane's own colour, with a few light grains on it (a
 * sun to the upper back); the missing pane's place is left dark, and in filling-in four strips of its neighbours' colours grow in
 * from its edges, each fill/2 of the patch deep; `shadow` [{ path, alpha }] lays dark vein shadows flat on the picture; `shift`
 * moves the whole picture (the sun moved). */
export function floorPicture(id, gone, o = {}) {
  const { COLS, ROWS, FZ0, FZ1 } = WN; const dz = (FZ1 - FZ0) / ROWS; const sx = o.shift ?? 0; const fill = clamp01(o.fill ?? 0); const W = WN.PW - 0.04; const D = dz - 0.04;
  const centre = (c, r) => [WN.X + sx + (c - (COLS - 1) / 2) * WN.PW, FZ1 - (r + 0.5) * dz];
  const patch = (key, x, z, w, d, c, r) => ({ id: `${id}-${key}`, kind: 'extrude', material: 'wax', channel: 2, tint: TINTS[(c + 2 * r) % TINTS.length], pos: [x, FLOOR_FACE + 0.004, z], rot: [-Math.PI / 2, 0, 0], outline: [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], depth: 0.006, bevel: 0, g: 24, float: 'light lying on the floor', ...sh(o) });
  const out = [];
  for (let r = 0; r < ROWS; r += 1) for (let c = 0; c < COLS; c += 1) {
    const [x, z] = centre(c, r); const missing = gone && gone[0] === c && gone[1] === r;
    if (!missing) {
      out.push(patch(`c${c}${r}`, x, z, W, D, c, r));
      out.push({ id: `${id}-g${c}${r}`, kind: 'cloud', material: 'light', tone: toneAt(c, r), body: false, g: 16, k: 1.0, points: (j) => [x + W * (hash(j, 3) - 0.5), FLOOR_FACE + 0.015, z + D * (hash(j, 5) - 0.5)], ...sh(o) });
      continue;
    }
    if (fill <= 0.01) continue;
    const a = 0.5 * fill;
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dc, dr], k) => {
      const nc = Math.min(COLS - 1, Math.max(0, c + dc)); const nr = Math.min(ROWS - 1, Math.max(0, r + dr)); const [tc, tr] = nc === c && nr === r ? [(c + 1) % COLS, r] : [nc, nr];
      const w = dc ? W * a : W; const d = dr ? D * a : D; const px = x + dc * (W / 2 - w / 2); const pz = z - dr * (D / 2 - d / 2);
      out.push(patch(`f${k}`, px, pz, w, d, tc, tr));
    });
  }
  for (const [k, sd] of (o.shadow ?? []).entries()) if (sd.alpha > 0.02) out.push({ id: `${id}-sh${k}`, kind: 'band', material: 'root', channel: 3, tint: '#24160f', path: sd.path.map(([x, z]) => [x + sx, FLOOR_FACE + 0.01, z]), width: 0.06, flat: true, g: 40, alpha: sd.alpha, float: 'a shadow lying on the floor\'s light' });
  return out;
}
/** The sun's rays: a few streams of light grains from high at the back through the window to the floor. */
export function sunRays(id, t, sx = 0, o = {}) {
  const top = [WN.X - 1.0 + sx, TOP + 3.4, WN.Z - 1.4];
  const paths = [[0, 1], [2, 2], [1, 3]].map(([c, r]) => { const [x, y] = paneAt(c, r); return [top, [x, y, WN.Z], [x + sx, TOP + 0.02, WN.FZ1 - (r + 0.5) * ((WN.FZ1 - WN.FZ0) / WN.ROWS)]]; });
  return rays(id, paths, t, { n: 40, k: 0.5, ...o });
}
void win; void ease; void lerp; void txt; void lab; void set; void floor; void plotBoard; void bars; void curve; void baseLine; void PB; void bP; void F;
