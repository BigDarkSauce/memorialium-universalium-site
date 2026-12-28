/**
 * Station rf23 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf22's kits (read only: floor,
 * text, slates, the upright board and its plots, the props' funnel and lantern). New here, each built as the real thing is
 * (sources in the films' credits):
 * - waterworks: two round stone pools (the eyes), stone-walled channels from each pool's two halves, an aqueduct where one crossing
 *   trough is carried over the other on two piers (a navigable aqueduct carries one waterway over another), two sluice gates whose
 *   iron plates slide up between stone posts under a wooden beam, two round reservoirs, thin brass return pipes and two canals out;
 * - a glass horn on a stone foot whose wall is the map itself: the radius of each ring is the eccentricity it stands for and its
 *   height the distance along cortex; a rubber sheet clamped upright in a wooden frame showing the same rings as straight ink
 *   lines; an inkwell; a round field slate on a post with ink rings for the log-polar map;
 * - a stone wall of upright tiles, each pinned with a brass compass needle at its preferred angle, glass tubes of wax below them;
 * - a hypercolumn panel: stripes for the two eyes, small brass needles round two pinwheel centres;
 * - a six-floor stone mill in section: floors of stone, a runner stone on a bed stone on the fourth floor under a hopper and a
 *   grain chute, a turning spindle bar, a flour jar, an iron hand pump on the ground floor with a pipe to the stones and a drain;
 * - a column of brass sieves in an iron frame under a hopper, sand spreading as it falls, a pan below, a wooden return chute.
 * Every position, level, angle and spread is a computed value from the scene's own map, tuning or cell.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, plotBoard, bars, curve, baseLine, PB, bP, hash } from './rf22-kit.js';
import { funnel, lantern } from '../../../../core/cinema/props.js';
import * as C from '../../../../core/cmrbf/cortex.js';
import { magnification } from '../../../../core/cmrb/attention.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, plotBoard, bars, curve, baseLine, PB, bP, hash, funnel, lantern };
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
export const slab = (id, material, pos, size, o = {}) => ({ id, kind: 'slab', material, channel: o.channel ?? 1, ...(o.tint ? { tint: o.tint } : {}), pos, size, g: o.g ?? 40, ...(o.float ? { float: o.float } : {}), ...(o.rot ? { rot: o.rot } : {}), ...sh(o) });
export const bar = (id, a, b, material, thick, o = {}) => ({ id, kind: 'bar', material, channel: o.channel ?? 1, ...(o.tint ? { tint: o.tint } : {}), a, b, thick, g: o.g ?? 10, ...(o.float ? { float: o.float } : {}), ...sh(o) });
/** Grains drifting along polylines with time t (n grains a path): water in a channel, light along a bar, sand down a chute. */
export function flow(id, paths, t = 0, o = {}) {
  const live = paths.filter((p) => p && p.length > 1); const n = o.n ?? 50;
  if (!live.length) return [];
  const lens = live.map((p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(...q.map((v, d) => v - p[i][d])), 0));
  return [{ id, kind: 'cloud', material: o.material ?? 'water', body: false, g: n * live.length, k: o.k ?? 0.8, ...(o.tone ? { tone: o.tone } : {}), points: (j) => {
    const k = Math.floor(j / n) % live.length; const p = live[k]; let u = (((j % n) + 0.5) / n + (o.speed ?? 0.3) * t) % 1; if (u < 0) u += 1; let s = u * lens[k];
    for (let i = 1; i < p.length; i += 1) { const L = Math.hypot(...p[i].map((v, d) => v - p[i - 1][d])); if (s <= L || i === p.length - 1) { const w = L ? Math.min(1, s / L) : 0; return p[i - 1].map((v, d) => v + (p[i][d] - v) * w + (d === 1 ? 0 : (o.spread ?? 0) * (hash(j, 7 + d) - 0.5))); } s -= L; }
    return p[0];
  }, ...sh(o) }];
}

// ---- the waterworks (seen from above: eyes at the left, hemispheres at the right, four channels) --------------------------------
/** Pools (eyes) at x PX, z ±PZ; channels at z ±(PZ ± OD) leave at OX; the inner two cross between CX0 and CX1 (crossing at XX), the
 * right eye's over the left eye's on a trough at AY; gates at GX; reservoirs (V1) at RX; channel walls ±CW off the centre line. */
export const WW = Object.freeze({ PX: -5.05, PZ: 1.0, PR: 0.42, OX: -4.6, OD: 0.16, CX0: -3.55, CX1: -1.85, XX: -2.7, GX: -1.35, RX: -0.4, RR: 0.42, EX: 0.55, CW: 0.09, WY: TOP + 0.07, SY: TOP + 0.062, AY: TOP + 0.3 });
/** The left visual field's colour and the right's (wax strips lying in the channels): the field a channel carries is decided by its eye
 * and hemiretina, the left field falling on each retina's right half (the half toward −z). */
export const FIELD_TINT = Object.freeze({ left: '#e0a23a', right: '#4f8fd8' });
/** The streams' colours, neither field's: leaf green for What, chalk for Where (green is about 5:1 against the dark stone floor). */
export const STREAM_TINT = Object.freeze({ what: '#5fae4a', where: '#e8e2d0' });
export const fieldOf = (eye, half) => ((half === 'nasal') === (eye === 'left') ? 'left' : 'right');
/** Which hemisphere a channel's water reaches: temporal stays on its eye's side, nasal crosses. */
export const channelSide = (eye, half) => (half === 'temporal' ? eye : eye === 'left' ? 'right' : 'left');
const zOf = (side) => (side === 'left' ? 1 : -1) * WW.PZ; // a head facing −x has its left toward +z
const P3 = (x, z, y = WW.SY) => [x, y, z];
/** A channel's centre line from its pool to its reservoir, at the strip's height (raised over the bridge for the right eye's nasal). */
export function channelPath(eye, half) {
  const s = eye === 'left' ? 1 : -1; const zc = s * WW.PZ;
  if (half === 'temporal') { const z = zc + s * WW.OD; return [P3(WW.OX, z), P3(WW.RX - WW.RR + 0.02, z)]; }
  const z0 = zc - s * WW.OD; const z1 = -z0; const at = (u, y) => P3(WW.CX0 + (WW.CX1 - WW.CX0) * u, z0 + (z1 - z0) * u, y);
  const mid = eye === 'right' ? [at(0.2), at(0.33, WW.AY), at(0.67, WW.AY), at(0.8)] : [at(0.5)];
  return [P3(WW.OX, z0), at(0), ...mid, at(1), P3(WW.RX - WW.RR + 0.02, z1)];
}
export const ROUTE_KEYS = Object.freeze([['left', 'temporal'], ['left', 'nasal'], ['right', 'nasal'], ['right', 'temporal']]);
/** Point at fraction u along a channel's path (by length). */
export function along(eye, half, u) {
  const p = channelPath(eye, half); const L = p.slice(1).map((q, i) => Math.hypot(...q.map((v, d) => v - p[i][d]))); let d = u * L.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.length; i += 1) { if (d <= L[i] || i === L.length - 1) { const w = L[i] ? Math.min(1, d / L[i]) : 0; return p[i].map((v, k) => v + (p[i + 1][k] - v) * w); } d -= L[i]; }
  return p.at(-1);
}
/** The channel's path from its start to fraction u (the water stops at a plug). */
function upTo(p, u) {
  if (u >= 1) return p; const L = p.slice(1).map((q, i) => Math.hypot(...q.map((v, d) => v - p[i][d]))); let d = u * L.reduce((a, b) => a + b, 0); const out = [p[0]];
  for (let i = 0; i < L.length; i += 1) { if (d <= L[i]) { out.push(p[i].map((v, k) => v + (p[i + 1][k] - v) * (L[i] ? d / L[i] : 0))); return out; } out.push(p[i + 1]); d -= L[i]; }
  return out;
}
/** Stone walls either side of a path, at the walls' height, lifted with the path where it rises. */
function walls(id, path, o = {}) {
  const out = [];
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1]; const b = path[i]; const dx = b[0] - a[0]; const dz = b[2] - a[2]; const L = Math.hypot(dx, dz) || 1; const nx = (-dz / L) * WW.CW; const nz = (dx / L) * WW.CW;
    const ya = a[1] - WW.SY + WW.WY; const yb = b[1] - WW.SY + WW.WY;
    for (const [k, sg] of [['a', 1], ['b', -1]]) out.push(bar(`${id}-w${i}${k}`, [a[0] + sg * nx, ya, a[2] + sg * nz], [b[0] + sg * nx, yb, b[2] + sg * nz], 'stone', 0.04, { tint: '#8a8276', g: 12, ...o }));
  }
  return out;
}
/** A round pool or reservoir: a turned stone rim (up the outside, down the inside) and its water. */
export function basin(id, x, z, r, o = {}) {
  const h = 0.16;
  return [
    { id: `${id}-rim`, kind: 'lathe', material: 'stone', channel: 1, tint: o.tint ?? '#9b9285', pos: [x, TOP, z], profile: [[0, 0], [r + 0.06, 0], [r + 0.06, h], [r, h], [r, 0.02], [0, 0.02]], g: 70, ...sh(o) },
    { id: `${id}-water`, kind: 'water', material: 'water', channel: 2, tint: '#3c6f93', pos: [x, TOP + 0.09, z], radius: r - 0.005, ripples: 0.3, g: 60, float: 'water standing in its basin', ...sh(o) },
  ];
}
/** A coloured half-disc lying on a basin's water: side +1 the half toward +z, −1 toward −z. */
const halfDisc = (id, x, z, r, side, tint, o = {}) => ({ id, kind: 'extrude', material: 'wax', channel: 3, tint, pos: [x, TOP + 0.1, z], rot: [-Math.PI / 2, 0, 0],
  outline: range(17).map((k) => { const a = (Math.PI * k) / 16; return [r * Math.cos(a), side * r * Math.sin(a)]; }).map(([u, v]) => [u, -v]), depth: 0.008, bevel: 0, g: 40, float: 'colour lying on the water', ...sh(o) });
/** A sluice gate across a channel at point q, turned to the channel's direction dir ([dx, dz]): two stone posts beside the walls, a
 * wooden beam, an iron plate raised by `open` (1: lifted clear of the water; 0: dropped in, the channel shut). */
export function sluice(id, q, dir, open, o = {}) {
  const H = 0.38; const up = 0.17 * Math.max(0, Math.min(1, open)); const L = Math.hypot(dir[0], dir[1]) || 1; const n = [-dir[1] / L, dir[0] / L]; const off = WW.CW + 0.065;
  const P = (k, y) => [q[0] + k * n[0], y, q[2] + k * n[1]]; const turn = Math.atan2(-n[1], n[0]);
  return [
    bar(`${id}-postA`, P(off, TOP + 0.05), P(off, TOP + H), 'stone', 0.045, { tint: '#7d766c', ...o }),
    bar(`${id}-postB`, P(-off, TOP + 0.05), P(-off, TOP + H), 'stone', 0.045, { tint: '#7d766c', ...o }),
    bar(`${id}-beam`, P(off + 0.03, TOP + H), P(-off - 0.03, TOP + H), 'wood', 0.04, { tint: '#5a3c22', float: 'the beam on its posts', ...o }),
    slab(`${id}-plate`, 'iron', [q[0], TOP + 0.13 + up, q[2]], [0.035, 0.06, 0.02], { tint: open < 0.5 ? '#2a2d31' : '#55595f', rot: [0, turn, 0], float: 'an iron plate held in the posts\' grooves', ...o }),
  ];
}
/** The LGN's gate on one side: two stone posts outside the side's two channels, one wooden beam across, an iron plate in each channel
 * raised by `open`. Both channels run straight along x here. */
export function gatePair(id, side, open, o = {}) {
  const zc = zOf(side); const H = 0.38; const off = WW.OD + WW.CW + 0.07; const up = 0.17 * Math.max(0, Math.min(1, open)); const x = WW.GX;
  return [
    bar(`${id}-postA`, [x, TOP + 0.05, zc + off], [x, TOP + H, zc + off], 'stone', 0.045, { tint: '#7d766c', ...o }),
    bar(`${id}-postB`, [x, TOP + 0.05, zc - off], [x, TOP + H, zc - off], 'stone', 0.045, { tint: '#7d766c', ...o }),
    bar(`${id}-beam`, [x, TOP + H, zc + off + 0.03], [x, TOP + H, zc - off - 0.03], 'wood', 0.04, { tint: '#5a3c22', float: 'the beam on its posts', ...o }),
    ...[1, -1].map((sg) => slab(`${id}-plate${sg > 0 ? 'A' : 'B'}`, 'iron', [x, TOP + 0.13 + up, zc + sg * WW.OD], [0.02, 0.06, 0.035], { tint: '#55595f', float: 'an iron plate hung from the beam', ...o })),
  ];
}
/** A plate dropped into a channel at fraction u to shut it: iron, standing on the channel's floor, across the channel. */
export function cutPlate(id, eye, half, u, o = {}) {
  const q = along(eye, half, u); const d = dirAt(eye, half, u); const turn = Math.atan2(d[1], d[0]);
  return slab(id, 'iron', [q[0], TOP + 0.16, q[2]], [0.02, 0.12, 0.035], { tint: '#22252a', rot: [0, -turn, 0], float: 'a plate dropped into the channel', ...o });
}
/** The fraction along a channel where it passes x (its x grows along it). */
export function uAtX(eye, half, x) { let lo = 0; let hi = 1; for (let i = 0; i < 40; i += 1) { const m = (lo + hi) / 2; if (along(eye, half, m)[0] < x) lo = m; else hi = m; } return (lo + hi) / 2; }
/** A channel's direction at fraction u (the segment that holds it). */
export function dirAt(eye, half, u) { const a = along(eye, half, Math.max(0, u - 0.01)); const b = along(eye, half, Math.min(1, u + 0.01)); return [b[0] - a[0], b[2] - a[2]]; }
/** The bridge: the right eye's raised trough on its bed and two stone piers, over the left eye's channel. */
export function aqueduct(id, o = {}) {
  const p = channelPath('right', 'nasal'); const a = p[3]; const b = p[4]; const out = [];
  for (const [k, u] of [['A', 0.15], ['B', 0.85]]) { const q = a.map((v, d) => v + (b[d] - v) * u); out.push(slab(`${id}-pier${k}`, 'stone', [q[0], TOP + (WW.AY - TOP - 0.06) / 2 + 0.02, q[2]], [0.1, WW.AY - TOP - 0.18, 0.1], { tint: '#8a8276', ...o })); }
  out.push(bar(`${id}-bed`, [a[0], WW.AY - 0.045, a[2]], [b[0], WW.AY - 0.045, b[2]], 'stone', 0.06, { tint: '#8a8276', float: 'the trough resting on its two piers', ...o }));
  return out;
}
/** A colour strip lying in a channel (flat wax on its floor) from its start to fraction `to` (1: all the way into the reservoir). */
const strip = (id, path, tint, o = {}) => ({ id, kind: 'band', material: 'wax', channel: 3, tint, path, width: 2 * WW.CW - 0.05, flat: true, g: 60, float: 'water coloured by its half of the field, lying in the channel', ...sh(o) });
/**
 * The waterworks: pools with their halves coloured by field, four channels with walls, the bridge, gates (o.open), reservoirs whose
 * halves take the colour of each channel that reaches them, return pipes (o.feedback) and canals out (o.streams).
 * o.reach(eye, half) → 0..1: how far a channel's water runs (1 all the way; less: stopped at a plug there).
 */
export function waterworks(id, t, o = {}) {
  const reach = o.reach ?? (() => 1); const out = [];
  for (const side of ['left', 'right']) {
    const z = zOf(side); out.push(...basin(`${id}-pool${side[0]}`, WW.PX, z, WW.PR, sh(o)));
    // the pool's two halves: +z side is the eye's own left half (the right visual field), −z its right half (the left field)
    out.push(halfDisc(`${id}-pool${side[0]}-hp`, WW.PX, z, WW.PR - 0.03, 1, FIELD_TINT.right, o), halfDisc(`${id}-pool${side[0]}-hm`, WW.PX, z, WW.PR - 0.03, -1, FIELD_TINT.left, o));
  }
  for (const [eye, half] of ROUTE_KEYS) {
    const p = channelPath(eye, half); const k = `${eye[0]}${half[0]}`; const r = Math.max(0, Math.min(1, reach(eye, half)));
    out.push(...walls(`${id}-ch${k}`, p, { ...sh(o), ...(eye === 'right' && half === 'nasal' ? { float: 'walls of the trough and its ramps, on the bed and piers' } : {}) }));
    if (r > 0.01) out.push(strip(`${id}-sw${k}`, upTo(p, r), FIELD_TINT[fieldOf(eye, half)], o));
  }
  out.push(...aqueduct(`${id}-aq`, sh(o)));
  for (const side of ['left', 'right']) {
    const z = zOf(side); const s = side[0];
    out.push(...basin(`${id}-res${s}`, WW.RX, z, WW.RR, sh(o)));
    // each half of the reservoir takes the colour of the channel entering on that side, if its water arrives
    for (const [eye, half] of ROUTE_KEYS.filter(([e, h]) => channelSide(e, h) === side)) {
      const zin = channelPath(eye, half).at(-1)[2]; const sg = zin > z ? 1 : -1;
      if (reach(eye, half) >= 1) out.push(halfDisc(`${id}-res${s}-${eye[0]}${half[0]}`, WW.RX, z, WW.RR - 0.03, sg, FIELD_TINT[fieldOf(eye, half)], o));
    }
    out.push(...gatePair(`${id}-gate${s}`, side, o.open ?? 1, sh(o)));
    if (o.feedback) {
      const pipe = [[WW.RX - WW.RR - 0.04, TOP + 0.24, z], [WW.GX + 0.12, TOP + 0.55, z], [WW.GX - 0.25, TOP + 0.55, z]];
      out.push({ id: `${id}-fb${s}`, kind: 'tubes', material: 'brass', channel: 1, straight: true, thick: 0.02, g: 30, paths: [pipe], float: 'a return pipe on brackets from the reservoir back over the gates', ...sh(o) });
      out.push(...flow(`${id}-fq${s}`, [pipe.map((q) => [q[0], q[1] + 0.022, q[2]])], t, { n: Math.round(40 * o.feedback), speed: 0.5 }));
    }
    if (o.streams) {
      for (const [k, dz] of [['what', 0.28], ['where', -0.28]]) {
        const zz = z + (side === 'left' ? dz : -dz); const path = [P3(WW.RX + WW.RR + 0.02, z + (zz - z) * 0.5), P3(WW.EX - 0.14, zz)];
        out.push(...walls(`${id}-${k}${s}`, path, sh(o)), ...basin(`${id}-${k}${s}End`, WW.EX, zz, 0.12, { ...sh(o), tint: k === 'what' ? '#a39a8b' : '#8f877b' }));
        out.push(strip(`${id}-${k}st${s}`, path, STREAM_TINT[k], o));
      }
    }
  }
  return out;
}
/** Where a channel passes the LGN's gate: the fraction along it at x = GX. */
export function gateU(eye, half) { let lo = 0; let hi = 1; for (let i = 0; i < 40; i += 1) { const m = (lo + hi) / 2; if (along(eye, half, m)[0] < WW.GX) lo = m; else hi = m; } return (lo + hi) / 2; }
/** The point where a cut drops its plate into a channel, as a fraction along it. */
export const CUT_AT = Object.freeze({ 'left nerve': -4.35, chiasm: -3.2, 'right tract': -1.62 }); // the x where each cut's plates drop
export const zOfSide = zOf;

// ---- the glass horn and the rubber sheet -------------------------------------------------------------------------------------
export const HS = Object.freeze({ X: -4.6, Z: 0.0, FOOT: TOP + 0.14, RH: 0.75, HH: 1.75, EMAX: 40, SX0: -3.7, SL: 1.45, SY0: TOP + 0.42, SH: 1.1, SZ: -0.12 });
export const uOf = (E) => C.corticalDistance(E);
export const hornR = (E) => (HS.RH * E) / HS.EMAX;
export const hornY = (E) => HS.FOOT + (HS.HH * uOf(E)) / uOf(HS.EMAX);
/** The ring colours: 1°, 5°, 10°, 40° (thread on the horn, the same on the sheet). */
export const RINGS = Object.freeze([{ E: 1, tint: '#e0b04a' }, { E: 5, tint: '#d8633a' }, { E: 10, tint: '#5fa8d8' }, { E: 40, tint: '#86b86f' }]);
const HORN_E = [0, 0.15, 0.4, 0.8, 1, 1.5, 2.5, 4, 5, 6, 8, 10, 13, 18, 24, 31, 40];
/** The drawn wall's outer radius at height y (the lathe runs straight between its samples). */
export function wallR(y) { for (let i = 1; i < HORN_E.length; i += 1) { const y0 = hornY(HORN_E[i - 1]); const y1 = hornY(HORN_E[i]); if (y <= y1) { const u = (y - y0) / Math.max(1e-9, y1 - y0); return hornR(HORN_E[i - 1]) + (hornR(HORN_E[i]) - hornR(HORN_E[i - 1])) * Math.max(0, Math.min(1, u)); } } return hornR(HS.EMAX); }
/** The horn: a turned glass wall (up the outside, down the inside) whose ring at eccentricity E has radius E and height u(E). */
export function horn(id, o = {}) {
  const outer = HORN_E.map((E) => [hornR(E), hornY(E) - HS.FOOT]); const inner = HORN_E.slice().reverse().map((E) => [Math.max(0, hornR(E) - 0.014), hornY(E) - HS.FOOT + 0.02]);
  return [
    { id: `${id}-foot`, kind: 'lathe', material: 'stone', channel: 1, tint: '#6d655b', pos: [HS.X, TOP, HS.Z], profile: [[0, 0], [0.32, 0], [0.32, 0.05], [0.12, 0.1], [0.04, HS.FOOT - TOP], [0, HS.FOOT - TOP]], g: 50, ...sh(o) },
    { id: `${id}-wall`, kind: 'lathe', material: 'glass', channel: 2, tint: '#dff1f6', pos: [HS.X, HS.FOOT, HS.Z], profile: [...outer, ...inner.slice(0, -1), [0, 0.02]], g: 160, ...sh(o) },
  ];
}
/** The rings on the horn's wall at the eccentricities shown. */
export function hornRings(id, Es = RINGS, o = {}) {
  return Es.map((r, k) => ({ id: `${id}-${o.key ?? 'ring'}${k}`, kind: 'tubes', material: 'thread', channel: 3, tint: r.tint, thick: Math.max(0.006, Math.min(0.014, 0.4 * hornR(r.E))), g: 40, paths: [range(41).map((i) => { const a = (2 * Math.PI * i) / 40; const rr = wallR(hornY(r.E)) + 0.016; return [HS.X + rr * Math.cos(a), hornY(r.E), HS.Z + rr * Math.sin(a)]; })], float: 'a ring painted on the horn\'s glass', ...sh(o) }));
}
/** The sheet's frame (wood, upright) with brass clamps, and the rubber sheet in it. */
export function sheetFrame(id, o = {}) {
  const { SX0, SL, SY0, SH, SZ } = HS; const cx = SX0 + SL / 2 - 0.05; const cy = SY0 + SH / 2;
  return [
    slab(`${id}-rubber`, 'wax', [cx, cy, SZ], [SL + 0.2, SH, 0.01], { tint: '#c9a27a', g: 90, float: 'the rubber clamped in its frame', ...o }),
    slab(`${id}-top`, 'wood', [cx, SY0 + SH + 0.1, SZ], [SL + 0.4, 0.06, 0.06], { tint: '#6b4a2a', float: 'the frame\'s top rail on its two posts', ...o }),
    slab(`${id}-bot`, 'wood', [cx, SY0 - 0.1, SZ], [SL + 0.4, 0.06, 0.06], { tint: '#6b4a2a', float: 'the frame\'s bottom rail on its two posts', ...o }),
    bar(`${id}-legL`, [cx - SL / 2 - 0.25, TOP, SZ], [cx - SL / 2 - 0.25, SY0 + SH + 0.18, SZ], 'wood', 0.05, { tint: '#5a3c22', ...o }),
    bar(`${id}-legR`, [cx + SL / 2 + 0.25, TOP, SZ], [cx + SL / 2 + 0.25, SY0 + SH + 0.18, SZ], 'wood', 0.05, { tint: '#5a3c22', ...o }),
    ...[-0.6, 0, 0.6].flatMap((u, k) => [slab(`${id}-clT${k}`, 'brass', [cx + u * SL / 1.4, SY0 + SH + 0.035, SZ + 0.05], [0.05, 0.05, 0.03], { float: 'a clamp on the rail', ...o }), slab(`${id}-clB${k}`, 'brass', [cx + u * SL / 1.4, SY0 - 0.035, SZ + 0.05], [0.05, 0.05, 0.03], { float: 'a clamp on the rail', ...o })]),
  ];
}
/** A vertical ink line on the sheet at x (sheet x in 0..1 of SL), tinted. */
export const sheetX = (u) => HS.SX0 + HS.SL * u;
export function sheetLine(id, u, tint, o = {}) {
  const z = HS.SZ + 0.08; const x = sheetX(u);
  return { id, kind: 'tubes', material: 'thread', channel: 3, tint, straight: true, thick: o.thick ?? 0.012, g: 30, paths: [[[x, HS.SY0 + 0.05, z], [x, HS.SY0 + HS.SH - 0.05, z]]], float: 'ink drawn on the rubber', ...sh(o) };
}
/** Horizontal ink lines (angles) across the sheet at fractions vs (0..1 of its height). */
export function sheetSpokes(id, vs, o = {}) {
  const z = HS.SZ + 0.08;
  return { id, kind: 'tubes', material: 'root', channel: 3, tint: '#2a2440', straight: true, thick: 0.007, g: 60, paths: vs.map((v) => [[HS.SX0, HS.SY0 + HS.SH * v, z], [HS.SX0 + HS.SL, HS.SY0 + HS.SH * v, z]]), float: 'ink drawn on the rubber', ...sh(o) };
}
/** An inkwell on the floor: a turned stone pot holding a surface of ink. */
export function inkwell(id, x, z, o = {}) {
  return [
    { id: `${id}-pot`, kind: 'lathe', material: 'stone', channel: 1, tint: '#4a443d', pos: [x, TOP, z], profile: [[0, 0], [0.12, 0], [0.13, 0.08], [0.1, 0.13], [0.09, 0.13], [0.11, 0.08], [0.1, 0.02], [0, 0.02]], g: 40, ...sh(o) },
    { id: `${id}-ink`, kind: 'water', material: 'ink', channel: 2, tint: '#1b2350', pos: [x, TOP + 0.1, z], radius: 0.1, ripples: 0.1, g: 40, float: 'ink standing in the pot', ...sh(o) },
  ];
}
/** The round field slate on a post: a stone disc facing the viewer (radius FR), ink rings at r (field units), crosshair. */
export const FD = Object.freeze({ X: -4.8, Y: TOP + 1.05, Z: -0.12, R: 0.7, U: 0.15 });
export const fieldPt = (x, y) => [FD.X + FD.U * x, FD.Y + FD.U * y, FD.Z + 0.08];
export function fieldSlate(id, rings, o = {}) {
  return [
    bar(`${id}-post`, [FD.X, TOP, FD.Z - 0.08], [FD.X, FD.Y - FD.R + 0.05, FD.Z - 0.08], 'wood', 0.05, { tint: '#4a3018', ...o }),
    { id: `${id}-disc`, kind: 'disc', material: 'stone', channel: 1, tint: '#d9d0bd', pos: [FD.X, FD.Y, FD.Z], radius: FD.R, thick: 0.05, g: 120, float: 'the slate on its post', ...sh(o) },
    { id: `${id}-rings`, kind: 'tubes', material: 'root', channel: 3, tint: '#2a2440', thick: 0.008, g: 90, paths: rings.map((r) => range(49).map((i) => { const a = (2 * Math.PI * i) / 48; return fieldPt(r * Math.cos(a), r * Math.sin(a)); })), float: 'ink rings on the slate', ...sh(o) },
    { id: `${id}-axes`, kind: 'tubes', material: 'root', channel: 3, tint: '#2a2440', straight: true, thick: 0.006, g: 40, paths: [[fieldPt(-4.4, 0), fieldPt(4.4, 0)], [fieldPt(0, -4.4), fieldPt(0, 4.4)]], float: 'ink axes on the slate', ...sh(o) },
    { id: `${id}-hole`, kind: 'ring', material: 'iron', channel: 1, tint: '#1d1f22', pos: fieldPt(0, 0), radius: 0.035, thick: 0.012, g: 12, float: 'an iron eyelet at the slate\'s centre', ...sh(o) },
  ];
}
/** An ink arrow (tubes) from a to b with a small head, on the slate or the sheet. */
export function inkArrow(id, a, b, o = {}) {
  const d = [b[0] - a[0], b[1] - a[1]]; const L = Math.hypot(...d) || 1; const u = [d[0] / L, d[1] / L]; const hl = Math.min(0.05, 0.4 * L);
  const h1 = [b[0] - hl * u[0] - 0.6 * hl * u[1], b[1] - hl * u[1] + 0.6 * hl * u[0], b[2]]; const h2 = [b[0] - hl * u[0] + 0.6 * hl * u[1], b[1] - hl * u[1] - 0.6 * hl * u[0], b[2]];
  return { id, kind: 'tubes', material: o.material ?? 'brass', channel: 3, ...(o.tint ? { tint: o.tint } : {}), straight: true, thick: o.thick ?? 0.01, g: 24, paths: [[a, b], [h1, b, h2]], float: 'an arrow drawn on the board of the map', ...sh(o) };
}

// ---- tiles with compass needles ----------------------------------------------------------------------------------------------
export const NT = Object.freeze({ X0: -4.85, DX: 0.4, N: 8, Y: TOP + 1.3, S: 0.36, WZ: -0.4, TZ: -0.32, TUBE: 0.72, TR: 0.055, TZF: 0.12, SX: -5.4 });
export const tileX = (i) => NT.X0 + i * NT.DX;
/** The wall the tiles hang on, from x0 to x1. */
export const tileWall = (id, x0, x1, o = {}) => [
  slab(`${id}-wall`, 'stone', [(x0 + x1) / 2, TOP + 0.85, NT.WZ], [x1 - x0, 1.6, 0.06], { tint: '#4f4a44', g: 90, ...o }),
];
/** One upright tile at x with a compass needle at angle a (radians from horizontal), painted at one end if `painted`. */
export function needleTile(id, x, a, o = {}) {
  const z = NT.TZ; const zf = z + 0.025 + 0.05; const r = NT.S * 0.4; const c = Math.cos(a); const s = Math.sin(a);
  const half = (sgn) => [[0, 0.018], [sgn * r, 0], [0, -0.018]];
  const out = [
    slab(`${id}-tile`, 'stone', [x, NT.Y, z], [NT.S - 0.1, NT.S - 0.1, 0.025], { tint: o.tint ?? '#b3aa9c', float: 'a tile set in the wall', ...o }),
    { id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 1, pos: [x, NT.Y, zf + 0.005], radius: r + 0.012, thick: 0.008, g: 20, float: 'the compass rim fixed to the tile', ...sh(o) },
    { id: `${id}-n1`, kind: 'extrude', material: 'brass', channel: 2, pos: [x, NT.Y, zf + 0.012], rot: [0, 0, a], outline: half(1), depth: 0.008, bevel: 0, g: 20, float: 'the needle on its pin', ...sh(o) },
    { id: `${id}-n2`, kind: 'extrude', material: o.painted ? 'rust' : 'brass', channel: 2, ...(o.painted ? { tint: '#b84a2e' } : {}), pos: [x, NT.Y, zf + 0.012], rot: [0, 0, a], outline: half(-1), depth: 0.008, bevel: 0, g: 20, float: 'the needle on its pin', ...sh(o) },
  ];
  void c; void s;
  return out;
}
/** A wax column on a brass foot in front of tile x, standing at fraction v (0..1 of NT.TUBE), a brass rod behind it marked in tenths. */
export function tube(id, x, v, o = {}) {
  const H = NT.TUBE; const h = clamp01(v) * (H - 0.06); const zr = NT.TZF - 0.09;
  return [
    { id: `${id}-foot`, kind: 'lathe', material: 'brass', channel: 1, pos: [x, TOP, NT.TZF], profile: [[0, 0], [NT.TR + 0.02, 0], [NT.TR + 0.02, 0.03], [0, 0.03]], g: 20, ...sh(o) },
    bar(`${id}-rod`, [x, TOP, zr], [x, TOP + H, zr], 'brass', 0.012, sh(o)),
    { id: `${id}-ticks`, kind: 'tubes', material: 'brass', channel: 1, straight: true, thick: 0.006, g: 30, paths: range(11).map((k) => [[x - 0.03, TOP + 0.03 + (k * (H - 0.06)) / 10, zr], [x + 0.03, TOP + 0.03 + (k * (H - 0.06)) / 10, zr]]), float: 'tenths marked on the rod', ...sh(o) },
    ...(h > 0.004 ? [{ id: `${id}-wax`, kind: 'lathe', material: 'wax', channel: 3, tint: o.tint ?? '#f0ac2c', pos: [x, TOP + 0.03, NT.TZF], profile: [[0, 0], [NT.TR, 0], [NT.TR, h], [NT.TR - 0.015, h + 0.012], [0, h + 0.012]], g: 30, ...sh(o) }] : []),
  ];
}
/** The stimulus tile: a dark slate with a bar of light at angle a (light grains on a gold strip). */
export function barTile(id, x, a, o = {}) {
  const z = NT.TZ; const L = 0.13; const c = Math.cos(a) * L; const s = Math.sin(a) * L;
  return [
    slab(`${id}-tile`, 'stone', [x, NT.Y, z], [NT.S, NT.S, 0.025], { tint: '#1f1d1b', float: 'a slate set in the wall', ...o }),
    bar(`${id}-bar`, [x - c, NT.Y - s, z + 0.09], [x + c, NT.Y + s, z + 0.09], 'gold', 0.035, { float: 'a gilt strip on the slate', ...o }),
    ...flow(`${id}-glow`, [[[x - c, NT.Y - s, z + 0.12], [x + c, NT.Y + s, z + 0.12]]], 0, { material: 'light', n: 60, k: 1.0, speed: 0 }),
  ];
}
/** The edge tile: half light stone, half dark iron; `flip` swaps the sides (the reversed polarity). */
export function edgeTile(id, x, flip, o = {}) {
  const z = NT.TZ; const w = NT.S / 2;
  return [
    slab(`${id}-l`, flip ? 'iron' : 'stone', [x - w / 2, NT.Y, z], [w - 0.05, NT.S - 0.05, 0.025], { tint: flip ? '#1d1f22' : '#efe6d0', float: 'half a tile set in the wall', ...o }),
    slab(`${id}-r`, flip ? 'stone' : 'iron', [x + w / 2, NT.Y, z], [w - 0.05, NT.S - 0.05, 0.025], { tint: flip ? '#efe6d0' : '#1d1f22', float: 'half a tile set in the wall', ...o }),
  ];
}

// ---- the hypercolumn panel ------------------------------------------------------------------------------------------------------
export const HC = Object.freeze({ X: -4.1, Y: TOP + 1.2, Z: -0.3, W: 1.6, N: 8, MM: 2 });
/** Preferred orientation (radians) at panel point (u, v) in mm: half the angle round the nearer of two pinwheel centres (opposite senses). */
export function prefAt(u, v) {
  const c1 = [0.5, 1.0]; const c2 = [1.5, 1.0]; const d1 = Math.hypot(u - c1[0], v - c1[1]); const d2 = Math.hypot(u - c2[0], v - c2[1]);
  return d1 <= d2 ? 0.5 * Math.atan2(v - c1[1], u - c1[0]) : -0.5 * Math.atan2(v - c2[1], u - c2[0]);
}
/** Ocular dominance at u mm across: stripes 0.5 mm wide, left eye first. */
export const eyeAt = (u) => (Math.floor(u / 0.5) % 2 === 0 ? 'left' : 'right');
export function hypercolumn(id, o = {}) {
  const { X, Y, Z, W, N, MM } = HC; const s = W / MM; const x0 = X - W / 2; const y0 = Y - W / 2; const out = [];
  out.push(slab(`${id}-back`, 'stone', [X, Y, Z - 0.05], [W + 0.1, W + 0.1, 0.04], { tint: '#3a3632', float: 'the panel on its two posts', ...o }));
  for (let k = 0; k < 4; k += 1) out.push(slab(`${id}-od${k}`, 'wax', [x0 + (k + 0.5) * 0.5 * s, Y, Z], [0.5 * s - 0.11, W - 0.1, 0.01], { tint: k % 2 ? '#7f93ad' : '#d9a35a', float: 'a stripe laid on the panel', ...o }));
  for (const [k, xx] of [['L', X - W / 2 - 0.05], ['R', X + W / 2 + 0.05]]) out.push(bar(`${id}-post${k}`, [xx, TOP, Z - 0.1], [xx, Y + W / 2 + 0.05, Z - 0.1], 'wood', 0.05, { tint: '#4a3018', ...o }));
  const paths = [];
  for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) {
    const u = ((i + 0.5) * MM) / N; const v = ((j + 0.5) * MM) / N; const a = prefAt(u, v); const r = 0.075; const cx = x0 + u * s; const cy = y0 + v * s;
    paths.push([[cx - r * Math.cos(a), cy - r * Math.sin(a), Z + 0.075], [cx + r * Math.cos(a), cy + r * Math.sin(a), Z + 0.075]]);
  }
  out.push({ id: `${id}-needles`, kind: 'tubes', material: 'brass', channel: 2, straight: true, thick: 0.016, g: 6 * paths.length, paths, float: 'needles pinned to the stripes', ...sh(o) });
  out.push({ id: `${id}-pins`, kind: 'spheres', material: 'gold', channel: 3, points: [[x0 + 0.5 * s, y0 + 1.0 * s, Z + 0.09], [x0 + 1.5 * s, y0 + 1.0 * s, Z + 0.09]], radius: 0.035, g: 30, float: 'gilt pins at the pinwheel centres', ...sh(o) });
  return out;
}

// ---- the mill -------------------------------------------------------------------------------------------------------------------
export const ML = Object.freeze({ X: -4.0, W: 2.1, FH: 0.3, F4: 0.58, Z: 0.0, D: 0.8 });
/** How tall storey k stands: the fourth, the input layer, is the tallest, as layer 4 is thick in V1. */
export const storeyH = (k) => (k === 4 ? ML.F4 : ML.FH);
/** The floor of storey k (layer k, 1 at the top, 6 on the ground): its top surface height. */
export const floorY = (k) => { let y = TOP; for (let j = 6; j > k; j -= 1) y += storeyH(j); return y; };
export const MILL_H = 5 * ML.FH + ML.F4;
/** The mill's walls and its six floors (stone), the storeys' numbers beside them. */
export function mill(id, o = {}) {
  const { X, W, Z, D } = ML; const H = MILL_H; const out = [];
  out.push(slab(`${id}-back`, 'stone', [X, TOP + H / 2, Z - D / 2], [W + 0.1, H, 0.06], { tint: '#8a8276', g: 120, ...o }));
  out.push(slab(`${id}-wallL`, 'stone', [X - W / 2, TOP + H / 2, Z], [0.06, H, D - 0.1], { tint: '#9b9285', g: 80, ...o }));
  out.push(slab(`${id}-wallR`, 'stone', [X + W / 2, TOP + H / 2, Z - D / 4], [0.06, H, D / 2 - 0.1], { tint: '#9b9285', g: 60, ...o }));
  for (let k = 1; k <= 5; k += 1) out.push(slab(`${id}-fl${k}`, 'stone', [X, floorY(k) - 0.05, Z], [W - 0.1, 0.03, D - 0.1], { tint: k === 4 ? '#d9d0bd' : '#a39a8b', float: 'a floor resting on the walls', ...o }));
  out.push(slab(`${id}-roof`, 'stone', [X, TOP + H + 0.03, Z], [W + 0.06, 0.04, D], { tint: '#4a443d', float: 'the roof on the walls', ...o }));
  return out;
}
/** The storeys' numbers as text beside the mill's right wall. */
export const millNumbers = (id, lit = 4, o = {}) => range(6).map((i) => txt(`${id}-n${i + 1}`, `layer ${i + 1}`, [ML.X + ML.W / 2 + 0.12, floorY(i + 1) + 0.13, ML.Z + 0.3], { h: 0.11, ink: i + 1 === lit ? 'gold' : 'chalk', align: 'left', ...o }));
/**
 * The fourth floor's works: bed stone, runner stone turning at `speed` (its spindle bar's angle a pure function of time), hopper,
 * grain chute from outside carrying grain `grain` (0..1), flour jars at levels `jars` [{ v, tint }].
 */
export function stones(id, t, speed, grain, jars = [], o = {}) {
  const y = floorY(4); const x = ML.X - 0.25; const z = ML.Z + 0.05; const ang = 3.0 * speed * t;
  const out = [
    { id: `${id}-bed`, kind: 'lathe', material: 'stone', channel: 1, tint: '#9b9285', pos: [x, y, z], profile: [[0, 0], [0.32, 0], [0.32, 0.08], [0, 0.08]], g: 40, ...sh(o) },
    { id: `${id}-runner`, kind: 'lathe', material: 'stone', channel: 1, tint: '#c9c0b0', pos: [x, y + 0.09, z], profile: [[0, 0], [0.31, 0], [0.31, 0.06], [0.05, 0.07], [0, 0.07]], g: 40, ...sh(o) },
    bar(`${id}-spindle`, [x, y + 0.16, z], [x, y + 0.3, z], 'iron', 0.025, sh(o)),
    bar(`${id}-arm`, [x - 0.22 * Math.cos(ang), y + 0.3, z - 0.22 * Math.sin(ang)], [x + 0.22 * Math.cos(ang), y + 0.3, z + 0.22 * Math.sin(ang)], 'iron', 0.022, { float: 'the arm keyed to the spindle', ...sh(o) }),
    { id: `${id}-hopper`, kind: 'lathe', material: 'wood', channel: 1, tint: '#7a5532', pos: [x, y + 0.36, z], profile: [[0.03, 0], [0.04, 0], [0.13, 0.06], [0.12, 0.065], [0.03, 0.01]], g: 30, float: 'the hopper hung over the stones', ...sh(o) },
  ];
  const chute = [[ML.X - ML.W / 2 - 0.4, y + 0.62, z], [ML.X - ML.W / 2 + 0.05, y + 0.5, z], [x - 0.04, y + 0.43, z]];
  out.push(bar(`${id}-chute`, [chute[0][0], chute[0][1] - 0.03, z], [ML.X - ML.W / 2 - 0.07, chute[0][1] - 0.03 + ((chute[1][1] - chute[0][1]) * (ML.X - ML.W / 2 - 0.07 - chute[0][0])) / (chute[1][0] - chute[0][0]), z], 'wood', 0.04, { tint: '#6b4a2a', float: 'the chute fixed through the wall', ...sh(o) }));
  if (grain > 0.01) out.push(...flow(`${id}-grain`, [chute], t, { material: 'sand', n: Math.round(20 + 70 * clamp01(grain)), speed: 0.6, spread: 0.03 }));
  jars.forEach((j, k) => {
    const jx = ML.X + 0.32 + 0.32 * k; const H = 0.44; const h = clamp01(j.v) * (H - 0.04);
    out.push({ id: `${id}-jar${k}`, kind: 'lathe', material: 'glass', channel: 2, tint: '#d8eef2', pos: [jx, y, z + 0.18], profile: [[0, 0], [0.13, 0], [0.13, H], [0.118, H], [0.118, 0.02], [0, 0.02]], g: 40, ...sh(o) });
    if (h > 0.004) out.push({ id: `${id}-flour${k}`, kind: 'lathe', material: 'wax', channel: 3, tint: j.tint ?? '#fff1cc', pos: [jx, y + 0.021, z + 0.18], profile: [[0, 0], [0.115, 0], [0.115, h], [0, h]], g: 30, float: 'flour standing in the jar', ...sh(o) });
  });
  return out;
}
/** The hand pump on the ground floor; `on` (0..1) works its handle and sends water up a pipe to the stones and out a drain. */
export function pump(id, t, on, o = {}) {
  const x = ML.X + 0.6; const z = ML.Z + ML.D / 2 + 0.22; const y0 = TOP; const top = y0 + 0.27; const swing = on > 0.01 ? 0.35 * Math.sin(5 * t) : 0;
  const out = [
    { id: `${id}-barrel`, kind: 'lathe', material: 'iron', channel: 1, pos: [x, y0, z], tint: '#6b7077', profile: [[0, 0], [0.1, 0], [0.1, 0.03], [0.07, 0.05], [0.07, 0.25], [0.08, 0.27], [0, 0.27]], g: 50, ...sh(o) },
    bar(`${id}-handle`, [x, top, z], [x - 0.3 * Math.cos(swing), top + 0.05 + 0.3 * Math.sin(swing), z], 'iron', 0.03, { float: 'the handle pinned to the pump', ...sh(o) }),
  ];
  const pipe = [[x, top, z], [x, floorY(4) + 0.42, z], [x, floorY(4) + 0.42, ML.Z + 0.05], [ML.X - 0.25 + 0.05, floorY(4) + 0.42, ML.Z + 0.05]];
  out.push({ id: `${id}-pipe`, kind: 'tubes', material: 'iron', channel: 1, tint: '#4a4d52', straight: true, thick: 0.03, g: 40, paths: [pipe], float: 'a pipe through the floors, held by the floors it passes', ...sh(o) });
  const drain = [[ML.X + 0.1, floorY(4) + 0.03, ML.Z + 0.15], [ML.X + ML.W / 2 + 0.25, floorY(4) - 0.25, ML.Z + 0.15]];
  out.push({ id: `${id}-drain`, kind: 'tubes', material: 'iron', channel: 1, tint: '#4a4d52', straight: true, thick: 0.025, g: 30, paths: [drain], float: 'a drain pipe through the wall', ...sh(o) });
  if (on > 0.01) out.push(...flow(`${id}-up`, [pipe.map((q) => [q[0], q[1], q[2] + 0.04])], t, { n: Math.round(50 * on), speed: 0.8 }), ...flow(`${id}-out`, [drain.map((q) => [q[0], q[1] + 0.03, q[2] + 0.03])], t, { n: Math.round(30 * on), speed: 0.7 }));
  return out;
}

// ---- the sieves -----------------------------------------------------------------------------------------------------------------
export const SV = Object.freeze({ X: -4.45, Z: 0.0, R: 0.3, TOPY: TOP + 2.05, DY: 0.42, N: 4, S0: 0.085, PANY: TOP + 0.06 });
export const sieveY = (k) => SV.TOPY - 0.3 - k * SV.DY;
/** The iron frame, the hopper and n sieves (brass rims with an iron mesh), and the pan below. */
export function sieveFrame(id, n = SV.N, o = {}) {
  const { X, Z, R, TOPY, PANY } = SV; const out = [];
  for (const [k, dx, dz] of [['a', -1, -1], ['b', 1, -1], ['c', -1, 1], ['d', 1, 1]]) out.push(bar(`${id}-post${k}`, [X + dx * (R + 0.08), TOP, Z + dz * (R + 0.06)], [X + dx * (R + 0.08), TOPY + 0.1, Z + dz * (R + 0.06)], 'iron', 0.035, { tint: '#3d4044', ...o }));
  out.push(...funnel(`${id}-hop`, { foot: [X, TOPY - 0.18, Z], height: 0.25, radius: 0.2, spout: 0.03, spoutH: 0.06, wall: 0.012, float: 'the hopper hung from the cross bar', ...sh(o) }).pieces);
  out.push(bar(`${id}-hopbar`, [X - R - 0.08, TOPY + 0.02, Z], [X + R + 0.08, TOPY + 0.02, Z], 'iron', 0.025, { tint: '#3d4044', float: 'the cross bar between the posts', ...o }));
  for (let k = 0; k < n; k += 1) {
    const y = sieveY(k);
    out.push({ id: `${id}-rim${k}`, kind: 'lathe', material: 'brass', channel: 1, pos: [X, y, Z], profile: [[R - 0.02, 0], [R, 0], [R, 0.06], [R - 0.02, 0.06]], g: 30, float: 'a sieve resting on lugs of the posts', ...sh(o) });
    out.push({ id: `${id}-mesh${k}`, kind: 'tubes', material: 'iron', channel: 1, tint: '#5f6266', straight: true, thick: 0.006, g: 40, paths: [-2, -1, 0, 1, 2].flatMap((m) => { const c = (m * R) / 2.6; const w = Math.sqrt(Math.max(0, R * R - c * c)) - 0.02; return [[[X + c, y + 0.01, Z - w], [X + c, y + 0.01, Z + w]], [[X - w, y + 0.01, Z + c], [X + w, y + 0.01, Z + c]]]; }), float: 'woven wire in the rim', ...sh(o) });
    for (const dx of [-1, 1]) out.push(bar(`${id}-lug${k}${dx < 0 ? 'L' : 'R'}`, [X + dx * (R + 0.08), y, Z + 0.06], [X + dx * R, y, Z], 'iron', 0.02, { tint: '#3d4044', float: 'a lug bolted to the frame', ...o }));
  }
  out.push({ id: `${id}-pan`, kind: 'lathe', material: 'brass', channel: 1, pos: [X, TOP, Z], profile: [[0, 0], [0.42, 0], [0.44, 0.06], [0.42, 0.06], [0.4, 0.02], [0, 0.02]], g: 50, ...sh(o) });
  return out;
}
/** Sand falling from the hopper through n sieves: below sieve k its spread is S0 √(k + 2) (each sieve and the hopper's own width S0
 * pooled in quadrature); `widths(k)` overrides; the heap in the pan has the last spread. */
export function sand(id, t, n, o = {}) {
  const { X, Z, TOPY, S0 } = SV; const w = o.widths ?? ((k) => S0 * Math.sqrt(k + 1)); const out = [];
  for (let k = 0; k <= n; k += 1) {
    const yTop = k === 0 ? TOPY - 0.2 : sieveY(k - 1) - 0.01; const yBot = k === n ? SV.PANY + 0.02 : sieveY(k) + 0.08; const s = w(k);
    out.push({ id: `${id}-fall${k}`, kind: 'cloud', material: 'sand', body: false, g: 140, k: 0.9, points: (j) => {
      const g1 = Math.sqrt(-2 * Math.log(1 - hash(j, 3 + k) * 0.999)) * Math.cos(6.283 * hash(j, 5 + k)); const g2 = Math.sqrt(-2 * Math.log(1 - hash(j, 9 + k) * 0.999)) * Math.sin(6.283 * hash(j, 5 + k));
      const u = (((j + 0.5) / 140) + 0.45 * t) % 1; return [X + s * g1, yTop - (yTop - yBot) * u, Z + 0.5 * s * g2]; }, ...sh(o) });
  }
  const s = w(n);
  out.push({ id: `${id}-heap`, kind: 'cloud', material: 'sand', body: false, g: 260, k: 0.9, points: (j) => {
    const g1 = Math.sqrt(-2 * Math.log(1 - hash(j, 13) * 0.999)) * Math.cos(6.283 * hash(j, 17)); const x = s * g1; const hgt = 0.18 * Math.exp(-(x * x) / (2 * s * s)) * hash(j, 19);
    return [X + x, SV.PANY + 0.01 + hgt, Z + 0.3 * (hash(j, 23) - 0.5)]; }, ...sh(o) });
  return out;
}
/** The wooden return chute from the pan back up to the hopper, sand riding up it (feedback 0..1). */
export function returnChute(id, t, f, o = {}) {
  const path = [[SV.X + 0.48, SV.PANY + 0.08, SV.Z + 0.2], [SV.X + 0.62, SV.TOPY - 0.6, SV.Z + 0.2], [SV.X + 0.2, SV.TOPY - 0.08, SV.Z + 0.1]];
  const out = [{ id: `${id}-board`, kind: 'tubes', material: 'wood', channel: 1, tint: '#7a5532', straight: true, thick: 0.04, g: 40, paths: [path], float: 'a chute bolted to the frame', ...sh(o) }];
  if (f > 0.01) out.push(...flow(`${id}-up`, [path.map((q) => [q[0], q[1] + 0.035, q[2]])], t, { material: 'sand', n: Math.round(70 * f), speed: 0.4 }));
  return out;
}
/** A gain-field lantern at x: the props' lantern on a stone step, its flame grains as tall as the gain g (0..1). */
export function gainLantern(id, x, g, t, o = {}) {
  const L = lantern(`${id}-lamp`, { foot: [x, TOP + 0.12, 0.25], height: 0.8, level: 0.6, ...sh(o) }); const f = L.at.flame;
  return [slab(`${id}-step`, 'stone', [x, TOP + 0.06, 0.25], [0.45, 0.02, 0.45], { tint: '#7d766c', ...o }), ...L.pieces,
    ...(g > 0.01 ? [{ id: `${id}-fire`, kind: 'cloud', material: 'fire', body: false, g: 80, k: 1.4, points: (j) => { const u = hash(j, 3); const h = 0.2 * g * u; const r = 0.035 * g * (1 - u) * Math.sqrt(hash(j, 5)); const a = 6.283 * hash(j, 7) + t; return [f[0] + r * Math.cos(a), f[1] + h, f[2] + r * Math.sin(a)]; }, ...sh(o) }] : [])];
}
/** The angle on the cmrb map magnification, for the slate. */
export const M = (E) => magnification(E);
void win; void lab; void set; void floor; void plotBoard; void bars; void curve; void baseLine; void PB; void bP; void lerp; void ease;
