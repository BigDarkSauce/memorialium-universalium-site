/**
 * Station rf25 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf24's kits (read only:
 * floor, text, the slate on its easel, slabs, bars, the props' bell). New here, each built as the real thing is (sources in the
 * films' credits):
 * - a wave flume: a long stone trough cut open at the front, a hinged wooden flap at one end (a wave board rotating on a hinge,
 *   as a flume's wavemaker), a sloping stone beach at the other to swallow the waves, the water one body of tinted glass from
 *   the trough's floor to its moving surface, a brass rule along the front lip; a brass bracket measures crest to crest;
 * - a level ladder: an upright wooden board with brass rungs a factor of ten apart in pressure, a glass tube of water whose
 *   column stands at the level in decibels, a wax float on it;
 * - two glass shells round a bell, a brass window on each, gold beads for the sound's power crossing equal windows;
 * - a tapering channel strung as a harp: stone walls, wooden rails, strings of thread from short and taut at the base to long and
 *   slack at the apex, tied to brass pins, a brass piston at the base for the oval window;
 * - a ratchet: a brass wheel turned one way by a pawl, beside a slate tracing a wave and its rectified half;
 * - a wooden beam on two posts with cast bells hung at their pitch on a log scale, a brass comb on two iron stands below them
 *   whose teeth stand at the multiples of a candidate pitch; felt dampers that silence a bell; a wooden metronome;
 * - brass ear trumpets (turned horns) on wooden stands.
 * Every position, level, angle, count and spacing is a computed value from the scene's own wave, map, filter or sieve.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, slab, bar, bell } from './rf24-kit.js';
import { proof } from './rf01-kit.js';
import * as H from '../../../../core/cmrbf/hearing.js';
import * as F from '../../../../core/cmrbf/rf25-film.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, slab, bar, bell };
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
/** The water's blue (glass walls hide water under this stage's light, so the water is one tinted body, cut open). */
export const WATER = '#4aa3e0';
export const GOLD = '#e8b84a';

// ================================================ the slate: in only while its lines are spoken ===================================
/** Where the slate stands: right of the objects, inside the frame that shows both. */
export const SL = Object.freeze([2.75, -0.55, -0.35]);
/** A derivation slate whose board and rows live from the first row's beat to the last row's (shot indices), lit row gold. */
export function slate(id, l, times, rows, o = {}) {
  const beats = [...new Set(rows.map((r) => r[0]))].sort((x, y) => x - y); const groups = [];
  for (const k of beats) { if (groups.length && groups.at(-1).at(-1) === k - 1) groups.at(-1).push(k); else groups.push([k]); }
  if (groups.length > 1) return groups.flatMap((g, i) => slate1(`${id}${i}`, l, times, rows.filter((r) => g.includes(r[0])), o));
  return slate1(id, l, times, rows, o);
}
function slate1(id, l, times, rows, o = {}) {
  const beat = times.reduce((k, t, i) => (l >= t ? i : k), 0); const a = Math.min(...rows.map((r) => r[0])); const b = Math.max(...rows.map((r) => r[0])) + 1;
  const pieces = proof(id, o.pos ?? SL, rows.map((r) => r[1]), { h: o.h ?? 0.13, gap: 1.55, froms: rows.map((r) => r[0]), inks: rows.map((r) => (r[0] === beat ? 'gold' : 'chalk')), from: a, to: b });
  return pieces.map((p) => (p.kind === 'text' ? { ...p, to: b, delay: -1.9 } : { ...p, from: a, to: b }));
}
/** The beats a slate's rows cover. */
export const slateBeats = (rows) => [...new Set(rows.map((r) => r[0]))];

// ================================================ the wave flume ================================================================
export const TR = Object.freeze({ x0: -4.35, x1: 1.0, z: 0, w: 0.7, d: 0.62, wall: 0.08, level: 0.34, amp: 0.07, hinge: -4.2, beach: 0.35 });
export const trFloor = TOP + 0.18;
/** Floor units a metre, and how much slower than sound the film's time runs: the crests move at 343 × S / SLOW units a second. */
export const S = 2.8; export const SLOW = 1600;
export const CV = (343 * S) / SLOW;
/** The surface height at x for a tone of frequency f (Hz) at film time t: a wave leaving the flap, damped on the beach. */
export function surfaceY(x, f, t, amp = TR.amp) {
  const lam = (H.wavelength(f) * S); const xb = TR.x1 - TR.beach; const ramp = clamp01((x - TR.hinge) / 0.25) * clamp01((TR.x1 - 0.05 - x) / (TR.x1 - 0.05 - xb));
  return trFloor + TR.level + amp * ramp * Math.sin((2 * Math.PI * (x - TR.hinge)) / lam - (2 * Math.PI * CV * t) / lam);
}
/** The crests (x of each maximum) of the wave between the flap and the beach. */
export function crests(f, t) {
  const lam = H.wavelength(f) * S; const out = []; const ph = (CV * t) / lam;
  for (let m = -2; m < 400; m += 1) { const x = TR.hinge + lam * (0.25 + m + ph - Math.floor(ph)); if (x > TR.x1 - TR.beach) break; if (x > TR.hinge + 0.3) out.push(x); }
  return out;
}
/** The flume: base, back wall, ends, beach, rule; the water one body from floor to surface; the hinged flap swinging at the tone. */
export function flume(id, f, t, o = {}) {
  const { x0, x1, w, d, wall, hinge } = TR; const L = x1 - x0; const xc = (x0 + x1) / 2; const m = sh(o);
  const n = Math.max(120, Math.min(420, Math.round((L / (H.wavelength(f) * S)) * 24)));
  const top = range(n + 1).map((i) => { const x = hinge + 0.06 + ((x1 - 0.06 - hinge - 0.06) * i) / n; return [x, surfaceY(x, f, t)]; });
  const ang = 0.12 * Math.sin(-(2 * Math.PI * CV * t) / (H.wavelength(f) * S)); const ph = d + 0.12;
  const flapC = [hinge - (Math.sin(ang) * ph) / 2, trFloor + (Math.cos(ang) * ph) / 2, -w / 4];
  return [
    slab(`${id}-base`, 'stone', [xc, TOP + 0.09, TR.z - 0.04], [L + 0.2, 0.08, w + 0.24], { tint: '#8a8378', g: 70, ...m }),
    slab(`${id}-back`, 'stone', [xc, trFloor + d / 2 + 0.05, TR.z - w / 2 - wall / 2 - 0.05], [L + 0.2, d, wall], { tint: '#9a9286', g: 90, ...m }),
    slab(`${id}-end`, 'stone', [x0 - 0.02, trFloor + d / 2 + 0.05, TR.z - w / 4 - 0.05], [wall, d, w / 2 + 0.04], { tint: '#9a9286', g: 30, ...m }),
    { id: `${id}-beach`, kind: 'extrude', material: 'stone', channel: 1, tint: '#b8ac94', pos: [0, 0, TR.z - w / 4], outline: [[x1 - TR.beach - 0.05, trFloor], [x1, trFloor], [x1, trFloor + TR.level + 0.12]], depth: w / 2, bevel: 0.01, g: 30, ...m },
    { id: `${id}-water`, kind: 'extrude', material: 'glass', channel: 2, tint: WATER, pos: [0, 0, TR.z - w / 4 - 0.01], outline: [[hinge + 0.06, trFloor + 0.01], [x1 - 0.06, trFloor + 0.01], ...top.slice().reverse()], depth: w / 2 - 0.04, bevel: 0.004, g: 140, float: 'the water standing in the flume, cut open at the front', ...m },
    { id: `${id}-spray`, kind: 'cloud', material: 'water', body: false, g: 180, k: 0.55, points: (j) => { const x = hinge + 0.1 + (x1 - hinge - 0.2) * hash(j, 31); return [x, surfaceY(x, f, t) - 0.01, TR.z - w / 2 + (w / 2) * hash(j, 32)]; }, ...m },
    { id: `${id}-foam`, kind: 'spheres', material: 'water', channel: 3, points: crests(f, t).map((x) => [x, surfaceY(x, f, t) + 0.02, TR.z - w / 2 + 0.06]), radius: 0.03, g: 40, float: 'foam riding each crest along the back wall', ...m },
    slab(`${id}-flap`, 'wood', flapC, [0.05, ph, w / 2 - 0.06], { rot: [0, 0, ang], tint: '#a07848', g: 30, float: 'the flap turning on its hinge at the flume\'s floor', ...m }),
    bar(`${id}-hinge`, [hinge, trFloor + 0.02, TR.z - w / 2], [hinge, trFloor + 0.02, TR.z], 'iron', 0.03, { tint: '#3a3d42', ...m }),
    bar(`${id}-rule`, [hinge + 0.3, trFloor + 0.004, TR.z + 0.02], [x1 - 0.05, trFloor + 0.004, TR.z + 0.02], 'brass', 0.018, m),
    { id: `${id}-ticks`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: range(Math.floor((x1 - 0.05 - hinge - 0.3) / (0.1 * S)) + 1).map((k) => { const x = hinge + 0.3 + 0.1 * S * k; return [[x, trFloor + 0.004, TR.z + 0.02], [x, trFloor + 0.004, TR.z + 0.1]]; }), thick: 0.01, g: 30, ...m },
  ];
}
/** A brass bracket held over the flume from crest a to crest b (a measuring rod), with its reading above. */
export function bracket(id, xa, xb, y, say, o = {}) {
  const m = sh(o); const z = TR.z - 0.05;
  return [
    { id: `${id}-rod`, kind: 'tubes', material: o.material ?? 'brass', channel: 1, straight: true, paths: [[[xa, y - 0.12, z], [xa, y, z], [xb, y, z], [xb, y - 0.12, z]]], thick: 0.016, g: 30, float: 'a measuring rod held over the water', ...m },
    txt(`${id}-say`, say, [(xa + xb) / 2, y + 0.14, z], { h: o.h ?? 0.15, ink: o.ink ?? 'gold', ...m }),
  ];
}

// ================================================ the level ladder ===============================================================
export const LD = Object.freeze({ x: -1.65, z: -0.3, w: 4.6, y0: TOP + 0.3, dy: 0.31, n: 7 });
export const rungY = (k) => LD.y0 + LD.dy * k;
/** The ladder's height for a level in dB: one rung (a factor 10 in pressure, 20 dB) every dy. */
export const dbY = (db) => LD.y0 + (LD.dy * db) / 20;
export function ladder(id, db, t, o = {}) {
  const m = sh(o); const H0 = LD.dy * (LD.n - 1) + 0.5; const face = LD.z + 0.03 + 0.05; const y = dbY(clamp01(db / 125) * 125); const tx = LD.x;
  return [
    slab(`${id}-board`, 'wood', [LD.x, LD.y0 - 0.2 + H0 / 2 + 0.05, LD.z], [LD.w, H0, 0.06], { tint: '#4a3420', g: 90, ...m }),
    ...[-1, 1].map((s) => slab(`${id}-foot${s < 0 ? 'L' : 'R'}`, 'wood', [LD.x + s * (LD.w / 2 - 0.3), TOP + 0.05 + 0.04, LD.z], [0.14, 0.08, 0.5], { tint: '#3a2818', g: 16, ...m })),
    ...range(LD.n).map((k) => bar(`${id}-rung${k}`, [LD.x - LD.w / 2 + 0.25, rungY(k), face + 0.02], [LD.x + LD.w / 2 - 0.25, rungY(k), face + 0.02], 'brass', 0.02, { ...m, float: 'a brass rung pinned to the board' })),
    { id: `${id}-tube`, kind: 'lathe', material: 'glass', channel: 2, tint: '#d8ecf4', pos: [tx, LD.y0 - 0.12, face + 0.2], profile: [[0.1, 0], [0.11, 0], [0.11, H0 - 0.25], [0.1, H0 - 0.25], [0.1, 0.02]], g: 40, float: 'the glass tube clipped to the board', ...m },
    { id: `${id}-col`, kind: 'lathe', material: 'glass', channel: 2, tint: WATER, pos: [tx, LD.y0 - 0.1, face + 0.2], profile: [[0, 0], [0.095, 0], [0.095, Math.max(0.01, y - LD.y0 + 0.1)], [0, Math.max(0.01, y - LD.y0 + 0.1)]], g: 60, float: 'the water standing in the tube', ...m },
    { id: `${id}-wet`, kind: 'cloud', material: 'water', body: false, g: 200, k: 0.8, points: (j) => [tx + 0.09 * (hash(j, 41) - 0.5), LD.y0 - 0.1 + (y - LD.y0 + 0.1) * hash(j, 42), face + 0.2 + 0.09 * (hash(j, 43) - 0.5)], ...m },
    bar(`${id}-level`, [LD.x - LD.w / 2 + 0.15, y, face + 0.06], [LD.x + LD.w / 2 - 0.15, y, face + 0.06], 'gold', 0.035, { ...m, g: 30, float: 'a gold index line pinned at the level' }),
    { id: `${id}-float`, kind: 'lathe', material: 'wax', channel: 3, tint: '#e0c070', pos: [tx, y, face + 0.2], profile: [[0, 0], [0.08, 0], [0.08, 0.05], [0, 0.05]], g: 16, float: 'the float riding on the water', ...m },
    { id: `${id}-foot`, kind: 'lathe', material: 'stone', channel: 1, tint: '#7a746a', pos: [tx, TOP, face + 0.2], profile: [[0, 0], [0.16, 0], [0.14, LD.y0 - 0.12 - TOP], [0, LD.y0 - 0.12 - TOP]], g: 20, ...m },
  ];
}

// ================================================ two shells round a bell =========================================================
export const SH = Object.freeze({ x: -1.55, y: TOP + 1.3, z: 0, r1: 0.58, r2: 1.16, a: (38 * Math.PI) / 180, win: 0.34 });
const onShell = (r, a) => [SH.x + r * Math.cos(a), SH.y + r * Math.sin(a), SH.z + 0.05];
/** Beads (power) crossing a window: k × k beads in a square of side s centred at c, on the shell's face. */
const beadGrid = (c, k, s) => range(k * k).map((i) => [c[0] + s * (((i % k) + 0.5) / k - 0.5), c[1] + s * ((Math.floor(i / k) + 0.5) / k - 0.5), c[2] + 0.03]);
export function shells(id, show2, o = {}) {
  const m = sh(o); const c1 = onShell(SH.r1, SH.a); const c2 = onShell(SH.r2, SH.a); const s = SH.win; const big = 2 * s;
  const sq = (c, q) => [[c[0] - q / 2, c[1] - q / 2, c[2]], [c[0] + q / 2, c[1] - q / 2, c[2]], [c[0] + q / 2, c[1] + q / 2, c[2]], [c[0] - q / 2, c[1] + q / 2, c[2]], [c[0] - q / 2, c[1] - q / 2, c[2]]];
  const B = bell(`${id}-bell`, { top: [SH.x, SH.y + 0.22, SH.z - 0.28], height: 0.42, floorY: TOP, ...m });
  const rays = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const p = [c1[0] + (u * s) / 2, c1[1] + (v * s) / 2]; const q = [SH.x + 2 * (p[0] - SH.x), SH.y + 2 * (p[1] - SH.y)]; return [[SH.x, SH.y, SH.z + 0.06], [q[0], q[1], SH.z + 0.06]]; });
  return [
    ...B.pieces,
    { id: `${id}-s1`, kind: 'ring', material: 'glass', channel: 2, tint: '#cfe6f0', pos: [SH.x, SH.y, SH.z], radius: SH.r1, thick: 0.014, g: 40, float: 'a glass shell held round the bell', ...m },
    { id: `${id}-s1t`, kind: 'ring', material: 'glass', channel: 2, tint: '#cfe6f0', pos: [SH.x, SH.y, SH.z], rot: [1.25, 0, 0], radius: SH.r1, thick: 0.01, g: 30, float: 'the shell\'s waist', ...m },
    ...(show2 ? [
      { id: `${id}-s2`, kind: 'ring', material: 'glass', channel: 2, tint: '#cfe6f0', pos: [SH.x, SH.y, SH.z], radius: SH.r2, thick: 0.014, g: 50, float: 'a glass shell twice as far out', ...m },
      { id: `${id}-s2t`, kind: 'ring', material: 'glass', channel: 2, tint: '#cfe6f0', pos: [SH.x, SH.y, SH.z], rot: [1.25, 0, 0], radius: SH.r2, thick: 0.01, g: 40, float: 'the far shell\'s waist', ...m },
      { id: `${id}-rays`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: rays, thick: 0.007, g: 40, float: 'chalk lines from the bell through the near window\'s corners', ...m },
      { id: `${id}-w2`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [sq(c2, s)], thick: 0.016, g: 30, float: 'a brass window on the far shell', ...m },
      { id: `${id}-cone`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [sq(c2, big)], thick: 0.007, g: 30, float: 'where the near window\'s cone meets the far shell', ...m },
      { id: `${id}-b2`, kind: 'spheres', material: 'gold', channel: 3, points: beadGrid(c2, 4, big).filter((p) => Math.abs(p[0] - c2[0]) < s / 2 && Math.abs(p[1] - c2[1]) < s / 2), radius: 0.03, g: 40, float: 'beads crossing the far window', ...m },
      { id: `${id}-b2o`, kind: 'spheres', material: 'brass', channel: 3, points: beadGrid(c2, 4, big).filter((p) => !(Math.abs(p[0] - c2[0]) < s / 2 && Math.abs(p[1] - c2[1]) < s / 2)), radius: 0.02, g: 30, float: 'the same beads spread outside the window', ...m },
    ] : []),
    { id: `${id}-w1`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [sq(c1, s)], thick: 0.016, g: 30, float: 'a brass window on the near shell', ...m },
    { id: `${id}-b1`, kind: 'spheres', material: 'gold', channel: 3, points: beadGrid(c1, 4, s), radius: 0.028, g: 40, float: 'beads crossing the near window', ...m },
  ];
}
export const windowAt = (r) => onShell(r, SH.a);
/** The gold beads inside each window, counted from the pieces drawn (the near window's 16 and the far window's 4). */
export const beadsIn = (pieces, id) => pieces.find((p) => p.id === id)?.points.length ?? 0;

// ================================================ the harp in a tapering channel ===================================================
export const HC = Object.freeze({ X0: -3.75, X1: 0.85, y: TOP + 0.46, n: 26, hw0: 0.15, hw1: 0.48, wall: 0.07 });
export const HL = HC.X1 - HC.X0;
/** World x of relative place xp (Greenwood's: apex 0, base 1): the base stands at the left, by the oval window. */
export const placeX = (xp) => HC.X1 - HL * xp;
/** The membrane's half-width at world x: narrow at the base, wide at the apex (drawn, not to scale). */
export const halfW = (x) => HC.hw0 + (HC.hw1 - HC.hw0) * clamp01((x - HC.X0) / HL);
export const stringX = (i) => HC.X0 + (HL * (i + 0.5)) / HC.n;
/** The string nearest place xp. */
export const stringAt = (xp) => Math.max(0, Math.min(HC.n - 1, Math.round(((placeX(xp) - HC.X0) / HL) * HC.n - 0.5)));
/** The channel and its strings for a tone peaking at place xp (or none), at film time t; lit: the string to tint gold. */
export function harpChannel(id, xp, t, o = {}) {
  const m = sh(o); const { X0, X1, y, n, wall } = HC; const amp = o.amp ?? 0.11;
  const wallFor = (s) => { const a = [X0, s * (halfW(X0) + 0.06)]; const b = [X1, s * (halfW(X1) + 0.06)]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); return slab(`${id}-wall${s < 0 ? 'B' : 'F'}`, 'stone', [(a[0] + b[0]) / 2, TOP + (y - 0.03 - TOP) / 2, (a[1] + b[1]) / 2], [len, y - 0.03 - TOP - 0.1, wall], { rot: [0, -ang, 0], tint: '#8f877a', g: 70, ...m }); };
  const rail = (s) => bar(`${id}-rail${s < 0 ? 'B' : 'F'}`, [X0, y, s * (halfW(X0) + 0.06)], [X1, y, s * (halfW(X1) + 0.06)], 'wood', 0.05, { tint: '#6a4a2c', g: 40, ...m });
  const disp = (x) => (xp === null || xp === undefined ? 0 : amp * F.envelope(1 - (x - X0) / HL, xp) * Math.sin(2 * Math.PI * 0.8 * t - 9 * ((x - X0) / HL)));
  const lit = xp === null || xp === undefined ? -1 : stringAt(xp);
  const strs = range(n).map((i) => { const x = stringX(i); const hw = halfW(x); const d = disp(x); return [[x, y + 0.01, -hw], [x, y + 0.01 + d, 0], [x, y + 0.01, hw]]; });
  return [
    { id: `${id}-bed`, kind: 'extrude', material: 'stone', channel: 1, tint: '#6e675e', pos: [0, TOP + 0.04, 0], rot: [Math.PI / 2, 0, 0], outline: [[X0 - 0.05, -(halfW(X0) + 0.12)], [X1 + 0.05, -(halfW(X1) + 0.12)], [X1 + 0.05, halfW(X1) + 0.12], [X0 - 0.05, halfW(X0) + 0.12]], depth: 0.06, bevel: 0.01, g: 60, ...m },
    wallFor(-1), wallFor(1), rail(-1), rail(1),
    { id: `${id}-str`, kind: 'tubes', material: 'thread', channel: 2, tint: '#efe3c4', paths: strs.filter((_, i) => i !== lit), thick: 0.009, g: 300, smooth: 'a vibrating string sags in a smooth curve', ...m },
    ...(lit >= 0 ? [{ id: `${id}-lit`, kind: 'tubes', material: 'thread', channel: 3, tint: GOLD, paths: [strs[lit]], thick: 0.02, g: 40, smooth: 'a vibrating string sags in a smooth curve', ...m }] : []),
    { id: `${id}-pins`, kind: 'spheres', material: 'brass', channel: 1, points: range(n).flatMap((i) => { const x = stringX(i); const hw = halfW(x); return [[x, y + 0.03, -hw - 0.06], [x, y + 0.03, hw + 0.06]]; }), radius: 0.018, g: 60, float: 'brass pins set in the rails', ...m },
    { id: `${id}-piston`, kind: 'lathe', material: 'brass', channel: 1, pos: [X0 - 0.12 + (xp === null || xp === undefined ? 0 : 0.03 * Math.sin(2 * Math.PI * 0.8 * t)), y - 0.06, 0], rot: [0, 0, Math.PI / 2], profile: [[0, 0], [0.09, 0], [0.09, 0.05], [0.03, 0.05], [0.03, 0.2], [0, 0.2]], g: 24, float: 'the piston pressing on the channel\'s end', ...m },
  ];
}
/** The travelling wave's envelope drawn in the air over the channel's middle line (our sketch). */
export function envelopeLine(id, xp, o = {}) {
  return { id, kind: 'tubes', material: o.material ?? 'chalk', channel: 1, tint: o.tint, paths: [range(81).map((i) => { const x = HC.X0 + (HL * i) / 80; return [x, HC.y + 0.2 + 0.42 * F.envelope(1 - (x - HC.X0) / HL, xp), -0.02]; })], thick: 0.012, g: 70, float: 'the envelope drawn in the air over the channel', smooth: 'an envelope is a smooth curve', ...sh(o) };
}
/** A brass ruler along the channel's front with ticks at places xs, and its tags. */
export function placeRule(id, xs, tags, o = {}) {
  const m = sh(o); const z = halfW(HC.X1) + 0.35; const y = TOP + 0.03;
  return [
    bar(`${id}-bar`, [HC.X0, y + 0.02, z], [HC.X1, y + 0.02, z], 'brass', 0.03, { ...m, g: 30 }),
    { id: `${id}-ticks`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: xs.map((xp) => [[placeX(xp), y + 0.02, z], [placeX(xp), y + 0.17, z]]), thick: 0.014, g: 30, ...m },
    ...tags.map((s, k) => { const end = xs[k] >= 0.999 ? 'left' : xs[k] <= 0.001 ? 'right' : undefined; return txt(`${id}-t${k}`, s, [placeX(xs[k]) + (end === 'left' ? -0.06 : end === 'right' ? 0.06 : 0), y + 0.32 + (k % 2 ? 0.3 : 0), z], { h: o.h ?? 0.14, ink: (o.inks ?? [])[k] ?? 'chalk', ...(end ? { align: end } : {}), ...m }); }),
  ];
}
/** Bands lying over the channel: for each [f, tint], a flat ribbon over the place band one ERB wide, in two rows. */
export function erbBands(id, fs, o = {}) {
  return fs.map(([f, row], k) => {
    const e = F.erb(f); const a = placeX(H.greenwoodInverse(f + e / 2)); const b = placeX(H.greenwoodInverse(Math.max(1, f - e / 2))); const y = HC.y + 0.16 + 0.1 * row;
    return { id: `${id}-${k}`, kind: 'band', material: row ? 'brass' : 'gold', channel: 3, path: [[a, y, 0], [b, y, 0]], width: 0.5, flat: true, g: 20, float: 'a band held over the channel at its place', ...sh(o) };
  });
}

// ================================================ the ratchet and its trace ===========================================================
export const RT = Object.freeze({ wx: -3.55, wy: TOP + 1.05, wr: 0.62, z: 0.0, bx: -0.55, by: TOP + 1.15, bw: 3.2, bh: 1.9 });
/** How far the ratchet has turned after time t (s) of a tone of visual frequency fv: the integral of [sin]+ (one way only). */
export function ratchetTurn(t, fv = 0.4) {
  const w = 2 * Math.PI * fv; const cyc = Math.floor(t * fv); const ph = w * t - 2 * Math.PI * cyc;
  return (cyc * 2 + (ph < Math.PI ? 1 - Math.cos(ph) : 2)) / w;
}
export function ratchet(id, t, o = {}) {
  const m = sh(o); const ang = -1.6 * ratchetTurn(t); /* turns only while the push half lasts */ const { wx, wy, wr, z } = RT; const pv = 0.2 * Math.max(0, Math.sin(2 * Math.PI * 0.4 * t));
  return [
    { id: `${id}-wheel`, kind: 'gear', material: 'brass', channel: 1, pos: [wx, wy, z], radius: wr, teeth: 24, angle: ang, g: 120, ...m },
    { id: `${id}-axle`, kind: 'lathe', material: 'iron', channel: 1, tint: '#4a4d52', pos: [wx, wy, z - 0.25], rot: [Math.PI / 2, 0, 0], profile: [[0, 0], [0.05, 0], [0.05, 0.4], [0, 0.4]], g: 12, ...m },
    slab(`${id}-post`, 'wood', [wx, TOP + (wy - TOP) / 2 + 0.05 - 0.05, z - 0.2], [0.14, wy - TOP - 0.1, 0.1], { tint: '#5a3c22', g: 30, ...m }),
    bar(`${id}-pawl`, [wx + wr + 0.32, wy + wr + 0.1, z + 0.08], [wx + wr * 0.62, wy + wr * 0.72, z + 0.08], 'iron', 0.035, { tint: '#3a3d42', g: 14, float: 'the pawl resting in a tooth', ...m }),
    { id: `${id}-arm`, kind: 'tubes', material: 'thread', channel: 2, tint: GOLD, paths: [[[wx + wr + 0.32, wy + wr + 0.1, z + 0.08], [wx + wr + 0.5, wy + wr + 0.1 + pv, z + 0.08], [wx + wr + 0.7, TOP + 0.08, z + 0.08]]], thick: 0.014, g: 40, float: 'a string pulling the pawl on its push half only', smooth: 'a string under load sags in a smooth curve', ...m },
  ];
}
/** The trace slate: a sine in chalk and its rectified half in gold over one window of time, and the mean line. */
export function trace(id, show, o = {}) {
  const m = sh(o); const { bx, by, bw, bh } = RT; const face = 0.03 + 0.05; const X = (u) => bx - bw / 2 + 0.2 + (bw - 0.4) * u; const Y = (v) => by + 0.38 * bh * v;
  const pts = (fn) => range(121).map((i) => { const u = i / 120; return [X(u), Y(fn(4 * Math.PI * u)), face + 0.012]; });
  return [
    slab(`${id}-board`, 'stone', [bx, by, 0], [bw, bh, 0.06], { tint: '#2c3330', g: 80, ...m }),
    ...[-1, 1].map((s) => bar(`${id}-leg${s < 0 ? 'L' : 'R'}`, [bx + s * (bw / 2 - 0.2), TOP, -0.06], [bx + s * (bw / 2 - 0.2), by - bh / 2 - 0.04, -0.06], 'wood', 0.05, { tint: '#5a3c22', ...m })),
    { id: `${id}-axis`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[[X(0), Y(0), face + 0.01], [X(1), Y(0), face + 0.01]]], thick: 0.006, g: 20, float: 'chalk on the slate', ...m },
    { id: `${id}-sin`, kind: 'tubes', material: 'chalk', channel: 1, paths: [pts(Math.sin)], thick: 0.01, g: 60, float: 'chalk on the slate', smooth: 'a sine is a smooth curve', ...m },
    ...(show >= 1 ? [{ id: `${id}-rect`, kind: 'tubes', material: 'brass', tint: GOLD, channel: 2, paths: [pts((a) => Math.max(0, Math.sin(a)))], thick: 0.016, g: 60, float: 'gold on the slate', smooth: 'the rectified wave is a smooth curve with corners at zero', ...m }] : []),
    ...(show >= 2 ? [{ id: `${id}-mean`, kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: [[[X(0), Y(1 / Math.PI), face + 0.02], [X(1), Y(1 / Math.PI), face + 0.02]]], thick: 0.01, g: 20, float: 'gold on the slate', ...m }] : []),
  ];
}

// ================================================ bells on a log beam and the comb =====================================================
export const BB = Object.freeze({ fref: 180, x0: -4.15, so: 1.85, beam: TOP + 1.95, z: 0, r: 0.2, h: 0.45, drop: 0.08, spine: TOP + 0.66, tooth: 0.4, xa: -4.45, xb: 1.3 });
/** World x of frequency f on the beam: one octave is so units. */
export const fx = (f) => BB.x0 + BB.so * Math.log2(f / BB.fref);
export const bellLip = BB.beam - BB.drop - BB.h;
export function beamFrame(id, o = {}) {
  const m = sh(o); const { xa, xb, beam, z } = BB;
  return [
    slab(`${id}-beam`, 'wood', [(xa + xb) / 2, beam + 0.06 + 0.05, z], [xb - xa + 0.1, 0.12, 0.16], { tint: '#5a3c22', g: 60, ...m }),
    ...[xa, xb].map((x, k) => bar(`${id}-post${k}`, [x, TOP, z], [x, beam + 0.02, z], 'wood', 0.09, { tint: '#4a3018', g: 20, ...m })),
    ...[xa, xb].map((x, k) => slab(`${id}-foot${k}`, 'wood', [x, TOP + 0.05 + 0.04, z], [0.18, 0.08, 0.6], { tint: '#3a2818', g: 12, ...m })),
  ];
}
/** A cast bell hung at frequency f: rung (0..1) puts light round it, lit tints it gold, silenced hangs a felt damper on it. */
export function bellAtF(id, f, o = {}) {
  const m = sh(o); const x = fx(f); const { r, h, beam, drop } = BB; const z = BB.z + (o.dz ?? 0); const lip = beam - drop - h; const w = 0.022; const ring = o.ring ?? 0;
  const prof = [[r - w, 0], [r, 0], [r * 0.95, 0.045], [r * 0.64, 0.2], [r * 0.58, 0.3], [r * 0.38, h - 0.01], [0, h], [0, h - w], [r * 0.36 - w * 0.5, h - 0.01 - w], [r * 0.56 - w, 0.3], [r * 0.62 - w, 0.2], [r * 0.93 - w, 0.045]];
  return [
    bar(`${id}-staple`, [x, beam + 0.0, BB.z], [x, lip + h - 0.005, z], 'iron', 0.022, { tint: '#5a5048', g: 8, ...m }),
    { id: `${id}-bell`, kind: 'lathe', material: o.lit ? 'gold' : 'brass', channel: 1, tint: o.tint ?? (o.silent ? '#4a3e30' : o.lit ? '#f0c050' : '#8a6a40'), pos: [x, lip, z], profile: prof, g: 50, float: 'hung dead from the beam by its iron staple', ...m },
    ...(o.silent ? [slab(`${id}-felt`, 'wax', [x, lip + 0.12, z + r * 0.72 + 0.03], [0.16, 0.16, 0.04], { tint: '#3a3030', g: 12, float: 'a felt damper pressed on the bell', ...m })] : []),
    ...(ring > 0.03 && !o.silent ? [{ id: `${id}-ring`, kind: 'cloud', material: 'light', body: false, g: Math.round(30 + 90 * ring), k: 0.8, points: (j) => { const a = 6.283 * hash(j, 21); const rr = r * (1.2 + 0.8 * ring * hash(j, 23)); return [x + rr * Math.cos(a), lip + 0.05 + 0.25 * hash(j, 25), z + rr * Math.sin(a)]; }, ...m }] : []),
    ...(o.tag ? [txt(`${id}-hz`, o.tag, [x, lip - 0.17, z + 0.45], { h: 0.15, ink: o.lit ? 'gold' : 'chalk', ...m })] : []),
  ];
}
/** The comb's teeth: multiples n p of a candidate pitch p that fall on the beam. */
export const teethOf = (p) => range(40).map((k) => k + 1).filter((n) => { const x = fx(n * p); return x > BB.xa + 0.12 && x < BB.xb - 0.12; }).map((n) => ({ n, f: n * p, x: fx(n * p) }));
/** Is component f caught by a tooth of p (within the sieve's tolerance of 0.03 octave)? */
export const caught = (f, p, tol = 0.03) => Math.abs(Math.log2(f / (Math.max(1, Math.round(f / p)) * p))) < tol;
/** A brass comb on two iron stands: a spine and a tooth at every multiple of p; teeth that catch a component are gold. */
export function comb(id, p, comps, o = {}) {
  const m = sh(o); const y = o.y ?? BB.spine; const z = o.z ?? BB.z + 0.02; const T = teethOf(p); const tl = o.tooth ?? BB.tooth;
  const hit = (t) => comps.some((f) => Math.abs(Math.log2(f / t.f)) < 0.03);
  const xa = BB.xa + 0.2; const xb = BB.xb - 0.2;
  return [
    bar(`${id}-spine`, [xa, y, z], [xb, y, z], 'brass', 0.035, { ...m, g: 40, tint: o.tint }),
    ...[xa + (o.inset ?? 0.1), xb - (o.inset ?? 0.1)].map((x, k) => bar(`${id}-stand${k}`, [x, TOP, z], [x, y - 0.02, z], 'iron', 0.03, { tint: '#4a4d52', ...m })),
    ...[xa + (o.inset ?? 0.1), xb - (o.inset ?? 0.1)].map((x, k) => slab(`${id}-sfoot${k}`, 'iron', [x, TOP + 0.03 + 0.05, z], [0.2, 0.06, 0.3], { tint: '#3a3d42', g: 10, ...m })),
    ...(T.filter((t) => !hit(t)).length ? [{ id: `${id}-teeth`, kind: 'tubes', material: 'brass', channel: 1, tint: o.tint ?? '#6e5c40', straight: true, paths: T.filter((t) => !hit(t)).map((t) => [[t.x, y, z], [t.x, y + tl, z]]), thick: 0.022, g: 6 * T.length + 10, ...m }] : []),
    ...(T.filter(hit).length ? [{ id: `${id}-gold`, kind: 'tubes', material: 'brass', channel: 3, tint: GOLD, straight: true, paths: T.filter(hit).map((t) => [[t.x, y, z], [t.x, y + tl, z]]), thick: 0.04, g: 30, ...m }] : []),
  ];
}
/** A wooden metronome on the floor at (x, z): its pendulum swinging at a slowed beat. */
export function metronome(id, x, z, t, o = {}) {
  const m = sh(o); const Y = o.floorY ?? TOP; const a = 0.45 * Math.sin(2 * Math.PI * 0.5 * t); const pv = [x, Y + 0.16, z + 0.13]; const L = 0.62;
  return [
    { id: `${id}-case`, kind: 'extrude', material: 'wood', channel: 1, tint: '#7a4a2a', pos: [0, 0, z], outline: [[x - 0.26, Y], [x + 0.26, Y], [x + 0.08, Y + 0.8], [x - 0.08, Y + 0.8]], depth: 0.22, bevel: 0.01, g: 50, ...m },
    bar(`${id}-rod`, pv, [pv[0] + L * Math.sin(a), pv[1] + L * Math.cos(a), pv[2]], 'brass', 0.014, { g: 12, float: 'the pendulum on its pivot', ...m }),
    slab(`${id}-bob`, 'brass', [pv[0] + 0.45 * Math.sin(a), pv[1] + 0.45 * Math.cos(a), pv[2] + 0.02], [0.08, 0.06, 0.03], { rot: [0, 0, -a], g: 10, float: 'the weight clamped on the rod', ...m }),
  ];
}

// ================================================ ear trumpets ======================================================================
/** A brass ear trumpet on a wooden stand, its bell facing dir (+1 right, -1 left), its mouth at (x, y, z). */
export function trumpet(id, x, y, z, dir, o = {}) {
  const m = sh(o);
  return [
    { id: `${id}-horn`, kind: 'lathe', material: 'brass', channel: 1, pos: [x, y, z], rot: [0, 0, dir > 0 ? Math.PI / 2 : -Math.PI / 2], profile: [[0.3, 0], [0.32, 0], [0.14, 0.18], [0.06, 0.42], [0.04, 0.62], [0.025, 0.62], [0.045, 0.42], [0.12, 0.18], [0.29, 0.01]], g: 60, float: 'the horn held on its stand', ...m },
    bar(`${id}-stand`, [x - dir * 0.4, TOP, z], [x - dir * 0.4, y - 0.04, z], 'wood', 0.05, { tint: '#5a3c22', ...m }),
    slab(`${id}-foot`, 'wood', [x - dir * 0.4, TOP + 0.04 + 0.05, z], [0.3, 0.06, 0.3], { tint: '#3a2818', g: 10, ...m }),
  ];
}
