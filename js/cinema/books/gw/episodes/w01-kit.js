/**
 * Film w01 (book gw): the things it draws, on the shared kits (read only: floor, text, slates, bars from cmrbf's rf24-kit).
 * Built as the real thing is (sources in the film's credit):
 * - a rope bridge: a stone bank and two turned posts at each end; four floor cables and two hand ropes hung between them, each a
 *   parabola, because they carry a level floor; side lashings from hand rope to cable; the floor itself of grass cords laid across;
 * - a figure turned on a lathe at each bank, one arm on the hand rope's tail: it pulls down when its cell is active, lets go when idle;
 * - three brass pails on a beam over the bridge: mouth up and full, the weight is one; upside down and empty, nought;
 * - rain: grains falling from an open pail while its moment lasts.
 * The floor is a count: CORDS cords are a whole trace, and what is left is drawn to an eighth of a cord.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, slab, bar } from '../../cmrbf/episodes/rf24-kit.js';
import { proof } from '../../cmrbf/episodes/rf01-kit.js';
import { hourglass } from '../../../../core/cinema/props.js';
import { CORDS } from './w01-values.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, slab, bar, proof, hourglass };
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

export const TINT = Object.freeze({ rope: '#c9a667', cord: '#e3c67e', post: '#7a5530', stone: '#8b857b', idle: '#8d7b66', left: '#f0b03c', right: '#4fc0b0', shut: '#6d747c' });
/** The bridge's measures at size 1. */
export const BR = Object.freeze({ span: 4.2, bank: 0.7, bankH: 0.62, z: 0.34, rail: 0.56, sag: 0.26, tall: 1.72, low: 0.78, deck: -0.02 });
/** Total width of a bridge of size k, banks and figures included. */
export const widthOf = (k) => (BR.span + 2 * BR.bank) * k;

/** The order in which cords wear away, so that what is left stays spread over the whole floor; the last one to go is in the middle. */
export const ORDER = Object.freeze(range(CORDS).map((i) => (10 + 7 * i) % CORDS));
/** What lies on the floor for a kept share: whole cords, and one worn to a stump of eighths. */
export function cordsFor(kept) {
  const eighths = Math.round(clamp01(kept) * CORDS * 8); const whole = Math.floor(eighths / 8);
  return { whole: ORDER.slice(0, whole), part: eighths % 8 ? { slot: ORDER[whole], share: (eighths % 8) / 8 } : null, total: eighths / 8 };
}

const lathe = (id, pos, profile, material, o = {}) => ({ id, kind: 'lathe', material, channel: o.channel ?? 1, ...(o.tint ? { tint: o.tint } : {}), pos, profile, g: o.g ?? 60, ...(o.float ? { float: o.float } : {}), ...sh(o) });
const ropes = (id, paths, thick, o = {}) => ({ id, kind: 'tubes', material: 'thread', channel: o.channel ?? 1, tint: o.tint ?? TINT.rope, paths, thick, g: o.g ?? 90, ...(o.straight ? { straight: true } : { smooth: 'a hanging rope sags in a smooth curve' }), ...(o.float ? { float: o.float } : {}), ...sh(o) });

/** The heights and places of a bridge { at: [x, base, z], k }. */
export function frameOf({ at = [0, TOP, 0], k = 1 }) {
  const [cx, base, cz] = at; const half = (BR.span * k) / 2; const y0 = base + BR.bankH * k;
  const deckY = (x) => { const u = (x - cx + half) / (2 * half); return y0 + BR.deck * k - 4 * BR.sag * k * u * (1 - u); };
  return { cx, cz, base, half, y0, deckY, railY: (x) => deckY(x) + BR.rail * k, slotX: (j) => cx - half + (2 * half * (j + 0.7)) / (CORDS + 0.4), z: BR.z * k };
}

/** A figure turned in wood, foot at `foot`, its arm on the rope's tail at tailX: level 0 lets go, level 1 pulls right down. */
export function figure(id, foot, dir, tail, level, k, tint, o = {}) {
  const h = 0.62 * k; const r = 0.12 * k; const on = level > 0.02; const pull = 0.24 * k * level;
  const shoulder = [foot[0] + dir * r * 0.7, foot[1] + h * 0.66, foot[2]]; const grip = on ? [tail[0], tail[1] - 0.1 * k - pull, tail[2]] : [foot[0] + dir * r * 1.5, foot[1] + h * 0.3, foot[2] + 0.05 * k];
  const mid = grip.map((v, d) => (v + shoulder[d]) / 2 + (d === 1 ? -0.03 * k : d === 2 ? 0.02 * k : 0));
  const t = on ? tint : TINT.idle; const end = tail[1] - 0.2 * k - pull;
  return [
    lathe(`${id}-body`, foot, [[0, 0], [r * 1.05, 0], [r, 0.05 * k], [r * 0.62, h * 0.4], [r * 0.95, h * 0.62], [r * 0.7, h * 0.7], [r * 0.32, h * 0.73], [r * 0.62, h * 0.8], [r * 0.66, h * 0.9], [r * 0.4, h * 0.98], [0, h]], 'wood', { tint: t, g: 70, ...o }),
    { id: `${id}-arm`, kind: 'tubes', material: 'wood', channel: 1, tint: t, paths: [[shoulder, mid, grip]], thick: 0.034 * k, g: 14, smooth: 'a bent arm is a smooth curve', ...sh(o) },
    bar(`${id}-tail`, tail, [tail[0], end, tail[2]], 'root', 0.02 * k, { tint: TINT.rope, g: 10, ...o }),
    bar(`${id}-toggle`, [tail[0], end, tail[2] - 0.07 * k], [tail[0], end, tail[2] + 0.07 * k], 'wood', 0.026 * k, { tint: t, g: 10, ...o }),
  ];
}

/**
 * The bridge. o: { at, k, kept, s, x (how hard the left and right figures pull), tall (posts that carry the pails), t (the
 * film's time, for the signal on the rope), alpha/from/to }.
 */
export function bridge(id, o = {}) {
  const k = o.k ?? 1; const F = frameOf(o); const m = sh(o); const s = o.s ?? 0; const x = o.x ?? 0; const { cx, cz, half } = F;
  const line = (dz, y) => range(17).map((i) => { const px = cx - half + (2 * half * i) / 16; return [px, y(px), cz + dz]; });
  const H = (o.tall ? BR.tall : BR.low) * k; const lay = cordsFor(o.kept ?? 1); const zc = F.z * 0.86; const up = 0.045 * k;
  const bankX = [cx - half - (BR.bank * k) / 2 + 0.02 * k, cx + half + (BR.bank * k) / 2 - 0.02 * k]; const bw = BR.bank * k; const bh = BR.bankH * k;
  const railTop = F.railY(cx - half); const tailX = [cx - half - 0.2 * k, cx + half + 0.2 * k]; const footX = [cx - half - 0.44 * k, cx + half + 0.44 * k];
  const post = (px, pz, n) => lathe(`${id}-post${n}`, [px, F.y0, pz], [[0, 0], [0.06 * k, 0], [0.06 * k, 0.06 * k], [0.045 * k, 0.1 * k], [0.045 * k, H - 0.08 * k], [0.06 * k, H - 0.05 * k], [0.05 * k, H], [0, H]], 'wood', { tint: TINT.post, g: 34, ...m });
  const signal = s > 0.02 ? range(3).map((i) => { const u = ((o.t ?? 0) * 0.55 + i / 3) % 1; const px = cx - half + 2 * half * u; return [px, F.railY(px) + 0.05 * k, cz + F.z]; }) : null;
  return [
    ...bankX.map((bx, a) => ({ id: `${id}-bank${a}`, kind: 'extrude', material: 'stone', channel: 1, tint: TINT.stone, pos: [bx, F.base, cz], depth: 1.0 * k, bevel: 0.02 * k, g: 90,
      outline: a === 0 ? [[-bw / 2 - 0.12 * k, 0], [bw / 2 + 0.05 * k, 0], [bw / 2, bh * 0.5], [bw / 2, bh], [-bw / 2, bh], [-bw / 2 - 0.05 * k, bh * 0.5]] : [[-bw / 2 - 0.05 * k, 0], [bw / 2 + 0.12 * k, 0], [bw / 2 + 0.05 * k, bh * 0.5], [bw / 2, bh], [-bw / 2, bh], [-bw / 2, bh * 0.5]], ...m })),
    ...[cx - half - 0.04 * k, cx + half + 0.04 * k].flatMap((px, a) => [-F.z, F.z].map((pz, b) => post(px, cz + pz, `${a}${b}`))),
    ropes(`${id}-cables`, [-0.75, -0.25, 0.25, 0.75].map((q) => line(q * F.z, F.deckY)), 0.02 * k, { g: 120, ...m }),
    ropes(`${id}-rails`, [-F.z, F.z].map((q) => [[tailX[0], railTop, cz + q], ...line(q, F.railY), [tailX[1], railTop, cz + q]]), 0.026 * k, { g: 110, ...m }),
    ropes(`${id}-sides`, [-1, 1].flatMap((e) => range(9).map((i) => { const a = cx - half + (2 * half * (i + 0.5)) / 9; return [[a, F.deckY(a), cz + e * 0.75 * F.z], [a, F.railY(a), cz + e * F.z]]; })), 0.01 * k, { straight: true, g: 70, ...m }),
    ...(lay.whole.length ? [{ id: `${id}-cords`, kind: 'tubes', material: 'thread', channel: 2, tint: TINT.cord, straight: true, paths: lay.whole.map((j) => { const px = F.slotX(j); return [[px, F.deckY(px) + up, cz - zc], [px, F.deckY(px) + up, cz + zc]]; }), thick: 0.052 * k, g: 200, ...m }] : []),
    ...(lay.part ? [(() => { const px = F.slotX(lay.part.slot); return bar(`${id}-stump`, [px, F.deckY(px) + up, cz - zc], [px, F.deckY(px) + up, cz - zc + 2 * zc * lay.part.share], 'root', 0.04 * k, { tint: TINT.cord, g: 10, ...m }); })()] : []),
    ...figure(`${id}-lf`, [footX[0], F.y0, cz + F.z], 1, [tailX[0], railTop, cz + F.z], s, k, TINT.left, m).map((p) => ({ ...p, id: p.id.replace('-lf-', '-lf') })),
    ...figure(`${id}-rf`, [footX[1], F.y0, cz + F.z], -1, [tailX[1], railTop, cz + F.z], x, k, TINT.right, m).map((p) => ({ ...p, id: p.id.replace('-rf-', '-rf') })),
    ...(signal ? [{ id: `${id}-signal`, kind: 'spheres', material: 'gold', channel: 3, points: signal, radius: 0.045 * k, g: 16, float: 'the signal running along the hand rope', ...m }] : []),
  ];
}

/** The pails' places over a bridge: left alone, right alone, nobody, from left to right. */
export const PAILS = Object.freeze([Object.freeze({ id: 'left', w: 1 }), Object.freeze({ id: 'right', w: 0 }), Object.freeze({ id: 'none', w: 2 })]);
export const pailAt = (o, i) => { const F = frameOf(o); const k = o.k ?? 1; return [F.cx + (i - 1) * 1.36 * k, F.y0 + 1.16 * k, F.cz]; };
/** The beam and three pails; weights in the order of the paper (right alone, left alone, nobody); a pail is shut, half full or full. */
export function pails(id, weights, o = {}) {
  const k = o.k ?? 1; const F = frameOf(o); const m = sh(o); const yb = F.y0 + BR.tall * k + 0.04 * k; const r = 0.15 * k; const h = 0.24 * k;
  const beam = [
    ...[-1, 1].map((e, a) => bar(`${id}-cross${a}`, [F.cx + e * (F.half + 0.04 * k), yb - 0.02 * k, F.cz - F.z - 0.08 * k], [F.cx + e * (F.half + 0.04 * k), yb - 0.02 * k, F.cz + F.z + 0.08 * k], 'wood', 0.045 * k, { tint: TINT.post, ...m })),
    bar(`${id}-beam`, [F.cx - F.half - 0.16 * k, yb + 0.06 * k, F.cz], [F.cx + F.half + 0.16 * k, yb + 0.06 * k, F.cz], 'wood', 0.05 * k, { tint: TINT.post, g: 60, ...m }),
  ];
  return [...beam, ...PAILS.flatMap((p, i) => {
    const w = weights[p.w]; const [x, y, z] = pailAt(o, i); const open = w > 0;
    const wall = [[0, 0], [r * 0.72, 0], [r * 0.76, 0.02 * k], [r, h], [r * 0.92, h], [r * 0.68, 0.04 * k], [0, 0.04 * k]];
    const flip = wall.map(([a, b]) => [a, h - b]).reverse();
    return [
      lathe(`${id}-pail${i}`, [x, y, z], open ? wall : flip, open ? 'brass' : 'iron', { tint: open ? undefined : TINT.shut, g: 60, ...m }),
      ropes(`${id}-cord${i}`, [[[x - r * 0.9, y + h, z], [x, y + h + 0.16 * k, z], [x + r * 0.9, y + h, z]], [[x, y + h + 0.16 * k, z], [x, yb + 0.06 * k, z]]], 0.01 * k, { straight: true, g: 20, ...m }),
      ...(open ? [lathe(`${id}-fill${i}`, [x, y + 0.04 * k, z], [[0, 0], [r * 0.68, 0], [r * (0.68 + 0.2 * w), h * 0.74 * w], [0, h * 0.74 * w]], 'glass', { channel: 2, tint: '#4aa8d8', g: 20, ...m })] : []),
    ];
  })];
}

/** Rain from (x, y) spreading over the floor of a bridge while its moment lasts: grains, amount 0 to 1. */
export function rain(id, o, from, t, amount) {
  if (!(amount > 0.01)) return [];
  const F = frameOf(o); const n = Math.round((o.n ?? 420) * amount); const wide = F.half * 0.94;
  return [{ id, kind: 'cloud', material: 'water', body: false, g: n, k: 1.1, points: (j) => {
    const u = (hash(j, 3) + t * (0.7 + 0.25 * hash(j, 4))) % 1; const side = 2 * hash(j, 5) - 1; const px = lerp(from[0] + side * 0.1, F.cx + side * wide, Math.sqrt(u));
    const low = F.deckY(px) - 0.1; return [px, lerp(from[1], low, u * u * 0.6 + u * 0.4), F.cz + (2 * hash(j, 6) - 1) * F.z * 0.9 * u];
  }, ...sh(o) }];
}
/** Rain from a cloud of its own, for the small bridges that carry no pails. */
export function shower(id, o, t, amount) {
  if (!(amount > 0.01)) return [];
  const F = frameOf(o); const k = o.k ?? 1; const y = F.y0 + 1.25 * k;
  return [
    { id: `${id}-cloud`, kind: 'cloud', material: 'smoke', body: false, g: 260, k: 1.2, points: (j) => { const a = hash(j, 11) * 6.283; const r = Math.sqrt(hash(j, 12)); return [F.cx + Math.cos(a) * r * F.half * 0.8, y + 0.16 * k * (hash(j, 13) - 0.4) * (1.3 - r), F.cz + Math.sin(a) * r * 0.25 * k]; }, ...sh(o) },
    { id: `${id}-rain`, kind: 'cloud', material: 'water', body: false, g: Math.round(300 * amount), k: 1.1, points: (j) => { const u = (hash(j, 3) + t * 0.9) % 1; const px = F.cx + (2 * hash(j, 5) - 1) * F.half * 0.85; return [px, lerp(y, F.deckY(px) - 0.08, u), F.cz + (2 * hash(j, 6) - 1) * F.z]; }, ...sh(o) },
  ];
}

// ---- the four bridges: two on a stone terrace behind, two on the floor before it --------------------------------------------------------
export const TERRACE = Object.freeze({ z: -1.2, h: 1.62, depth: 0.9, x: -1.6, w: 6.5 });
export const SMALL = 0.55;
export const placeOf = (i) => ({ at: [TERRACE.x + (i % 2 ? 1 : -1) * 1.6, i < 2 ? TOP + TERRACE.h : TOP, i < 2 ? TERRACE.z : 0.35], k: SMALL });
export const terrace = (id, o = {}) => slab(`${id}-terrace`, 'stone', [TERRACE.x, TOP + TERRACE.h / 2, TERRACE.z], [TERRACE.w, TERRACE.h, TERRACE.depth], { tint: '#3a3632', g: 160, ...o });
