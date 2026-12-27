/**
 * Station c01 (book cmrb), the overture: the pieces its films draw, for the shared dive kit (js/cinema/dive-kit.js). The
 * overture is built last, from the motifs the other stations made, so most pieces are imported read-only from their kits:
 * mercury columns and slates (c03), cisterns and wheels (c04), letter beads on stencil boards (c09), the rope bridge (c11),
 * dunes and embers (c12), the six-barred loom (c14), cakes, jars and stepping stones (c17), lanterns, bells, balances,
 * twin cisterns, wax seals and candles (c18), hourglasses, boards and charts (c20). Its own pieces: two maps of one valley,
 * a thread of shadow through beads, snow, a dotted figure that dissolves. Pure: every position is a closed form.
 */
import { slate as slate3, txt, column, jar as mjar, curve } from './c03-kit.js';
import { floor, FLOOR_Y, cistern, wheel, strike } from './c04-parts.js';
import { plate, beads, board as stencil } from './c09-kit.js';
import { bridge } from './c11-kit.js';
import { dune, ember } from './c12-kit.js';
import { loom } from './c14-kit.js';
import { cake, stoneStep, jar as wjar, FLAT } from './c17-kit.js';
import { lantern, bell, balance, twin, seal, candle, plaque, dial } from './c18-kit.js';
import { hourglass, waterWheel, board, word, chart, plot } from './c20-kit.js';
import { win, lab, set, clamp01, ease, cloud, trail, flame } from '../../../episodes/ep01-parts.js';
import { easel, shelf, plinth, FLOOR_TOP } from './c09-kit.js';
import { bell as bellProp, chain } from '../../../../core/cinema/props.js';
import { phonedAt } from './c04-parts.js';

export {
  slate3, txt, column, mjar, curve, floor, FLOOR_Y, cistern, wheel, strike, plate, beads, stencil, bridge, dune, ember, loom,
  cake, stoneStep, wjar, FLAT, lantern, bell, balance, twin, seal, candle, plaque, dial, hourglass, waterWheel, board, word,
  chart, plot, win, lab, set, clamp01, ease, cloud, trail, flame, easel, shelf, plinth, FLOOR_TOP, bellProp, chain, phonedAt,
};

/** A wooden stand (c09-kit easel) under an upright panel of size [w, h, d] centred at pos: a ledge under it, posts behind. */
export const standFor = (id, pos, size, o = {}) => easel(id, { x: [pos[0] - size[0] / 2, pos[0] + size[0] / 2], y: [pos[1] - size[1] / 2, pos[1] + size[1] / 2], z: pos[2], d: size[2], ...o });

export const sh = (from, to, alpha) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) });
export const cam = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });
export const ids = (prefix, pieces) => pieces.filter(Boolean).map((p, i) => ({ ...p, id: p.id ?? `${prefix}${i}` }));
export const TAU = Math.PI * 2;
const hash = (j, s) => { const x = Math.sin(j * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export { hash };

const SHOTS = [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }, { at: 25.8, dur: 1.0, stagger: 0.2 }, { at: 30.0, dur: 1.0, stagger: 0.2 }];
/** The first n of the station's standard shots (one every ~4.2 s). */
export const shots = (n) => SHOTS.slice(0, n);

/** A falling or lying field of snow grains in a box (grains only: snow stays snow). */
export const snow = (id, c, size, { g = 420, from, to, fall = 0 } = {}) => ({ id, kind: 'cloud', material: 'snow', body: false, g, k: 1.1, ...sh(from, to),
  points: (j) => [c[0] + (hash(j, 21) - 0.5) * size[0], c[1] + ((hash(j, 23) - fall * 0.05 + 10) % 1 - 0.5) * size[1], c[2] + (hash(j, 29) - 0.5) * size[2]] });

/**
 * A thread of shadow grains along a polyline (grains only: a boundary recognised, never seen), a faint tremor running
 * along it at phase `ph`.
 */
export const shadowThread = (id, pts, { g = 260, ph = 0, from, to, amp = 0.03 } = {}) => ({ id, kind: 'cloud', material: 'shadow', body: false, g, k: 1.2, ...sh(from, to),
  points: (j, count) => {
    const u = (j + 0.5) / count; const seg = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))); const v = u * (pts.length - 1) - seg;
    const a = pts[seg]; const b = pts[seg + 1]; const w = amp * Math.sin(18 * u - 6 * ph) * (0.5 + hash(j, 3));
    return [a[0] + (b[0] - a[0]) * v + w, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v + 0.03];
  } });

/** A map of a valley on a slab at c (w by h): ink contour lines (the survey) or watercolour washes (the impression). */
export function valleyMap(p, c, w, h, { style = 'ink', from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const [x, y, z] = c;
  const contour = (k) => Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [x - w / 2 + 0.2 + u * (w - 0.4), y - h / 2 + 0.58 + k * 0.3 + 0.2 * Math.sin(u * 5 + k) - 0.35 * Math.exp(-((u - 0.5) ** 2) / 0.03) * (k < 3 ? 1 : 0), z + 0.1]; });
  const out = [{ id: `${p}-sl`, kind: 'slab', material: style === 'ink' ? 'chalk' : 'stone', channel: 1, tint: style === 'ink' ? '#d9d2c2' : '#3a3b45', pos: c, size: [w, h, 0.1], g: 160, k: 0.45, ...s },
    ...standFor(`${p}-ez`, c, [w, h, 0.1], { from, to })];
  if (style === 'ink') {
    out.push({ id: `${p}-ct`, kind: 'tubes', material: 'iron', channel: 2, tint: '#26305e', paths: [0, 1, 2, 3, 4].map(contour), thick: 0.028, g: 150, ...s });
    // the ink well stands on the floor at the foot of the map's stand
    out.push({ id: `${p}-wl`, kind: 'bowl', material: 'iron', channel: 1, pos: [x + w / 2 - 0.35, FLOOR_Y + 0.05, z + 0.55], radius: 0.24, depth: 0.16, g: 30, ...s });
    out.push({ id: `${p}-ik`, kind: 'water', material: 'ink', channel: 2, pos: [x + w / 2 - 0.35, FLOOR_Y + 0.03, z + 0.55], radius: 0.2, ripples: 1, g: 60, ...s });
  }
  else {
    const wash = [['#e0a040', -0.3, 0.25, 0.42], ['#d9673a', -0.05, 0.3, 0.3], ['#62bcdc', 0.0, -0.25, 0.5], ['#86b86f', 0.3, 0.1, 0.36], ['#b0302a', 0.24, -0.2, 0.2]];
    wash.forEach(([tint, u, v, r], i) => out.push({ id: `${p}-w${i}`, kind: 'disc', material: 'wax', channel: 2, tint, pos: [x + u * w, y + v * h, z + 0.07 + 0.01 * i], radius: r, thick: 0.02, g: 40, ...s }));
  }
  return out;
}

/** A dotted human outline (a visitor, a sculptor) that dissolves as `fade` runs 0 to 1: grains only, never a body. */
export const dotted = (id, base, { g = 160, fade = 0, from, to, scale = 1 } = {}) => ({ id, kind: 'cloud', material: 'light', body: false, g: Math.max(8, Math.round(g * (1 - clamp01(fade)))), k: 0.6, ...sh(from, to),
  points: (j) => {
    const u = hash(j, 41); const a = TAU * hash(j, 43); const [x, y, z] = base;
    if (u < 0.25) return [x + 0.14 * scale * Math.cos(a), y + 1.45 * scale + 0.14 * scale * Math.sin(a), z]; // head
    if (u < 0.7) { const v = hash(j, 47); return [x + (0.18 - 0.05 * v) * scale * Math.cos(a) * 0.9, y + (0.55 + 0.7 * v) * scale, z]; } // body
    const v = hash(j, 53); const side = u < 0.85 ? -1 : 1; return [x + side * 0.1 * scale + side * 0.04 * v, y + 0.55 * scale * v, z]; // legs
  } });

/** A row of n lines of text on one stone board (c20-kit board), under an id prefix. */
export const tablet = (prefix, pos, lines, o = {}) => board(prefix, pos, lines, { h: 0.15, ...o });
