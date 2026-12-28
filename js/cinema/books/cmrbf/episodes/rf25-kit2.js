/**
 * Station rf25 (book cmrbf): the things its two dives draw, on top of ./rf25-kit.js. New here, each built as the real thing is
 * (sources in the dives' credits):
 * - a rope bridge: two wooden posts at each bank, two main ropes hanging in a shallow sag with the deck's planks laid across them,
 *   two handrail ropes tied by short side ropes (a simple suspension bridge), lanterns standing on the deck, pulses of light
 *   running along the front handrail from the two banks;
 * - a stone plate cut as a head seen from above, standing on a wooden stand, brass ears, chalk wavefronts and gold paths;
 * - two wave strips on a slate (an ear's pressure in thread), a brass caliper between their crests;
 * - a row of small bells hung in time order from a beam, threads joining the tones heard as one stream;
 * - an upright board with a log-frequency axis, a gold envelope of thread and brass harmonic bars standing under it.
 * Every position, delay, angle, phase and height is computed from the dive's own model.
 */
import { set, lab, win, floor, txt, range, TOP, clamp01, hash, slab, bar, GOLD } from './rf25-kit.js';
import { lantern } from '../../../../core/cinema/props.js';
import * as F from '../../../../core/cmrbf/rf25-film.js';

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
export { set, lab, win, floor, txt, range, TOP, clamp01, hash, slab, bar, GOLD };

// ================================================ the rope bridge ==================================================================
export const RB = Object.freeze({ x0: -4.3, x1: 1.0, y: TOP + 0.78, sag: 0.12, z: 0.32, rail: 0.5, n: 7, lamp: 0.34 });
/** The deck's height at x: a shallow sag between the banks. */
export const deckY = (x) => { const u = (x - RB.x0) / (RB.x1 - RB.x0); return RB.y - 4 * RB.sag * u * (1 - u); };
/** Detector j's place on the deck. */
export const detX = (j) => RB.x0 + 0.35 + ((RB.x1 - RB.x0 - 0.7) * j) / (RB.n - 1);
/** Film seconds a millisecond of delay takes on the bridge: one detector spacing per 0.1 ms. */
export const MS = 4.5;
export const pulseV = (detX(1) - detX(0)) / (0.1 * MS);
/** The two pulses' places at time tau into a cycle, the left leaving at 0 and the right itd ms later (itd > 0: from the left). */
export function pulses(tau, itd) {
  const tl = 0; const tr = itd * MS; const xl = detX(0) + pulseV * (tau - tl); const xr = detX(RB.n - 1) - pulseV * (tau - tr);
  const met = tau >= tl && tau >= tr && xl >= xr - 1e-9; const xm = (detX(0) + detX(RB.n - 1) + pulseV * tr) / 2; // where they meet: both rest there once met
  return { xl: tau >= tl ? (met ? xm : xl) : null, xr: tau >= tr ? (met ? xm : xr) : null, met };
}
export function bridge(id, o = {}) {
  const m = sh(o); const { x0, x1, z, rail } = RB; const pts = (dz, dy) => range(25).map((i) => { const x = x0 + ((x1 - x0) * i) / 24; return [x, deckY(x) + dy, dz]; });
  const planks = range(Math.floor((x1 - x0 - 0.2) / 0.19)).map((k) => x0 + 0.15 + 0.19 * k);
  return [
    ...[x0, x1].flatMap((x, a) => [-z, z].map((zz, b) => bar(`${id}-post${a}${b}`, [x, TOP, zz], [x, RB.y + rail + 0.1, zz], 'wood', 0.08, { tint: '#4a3018', g: 20, ...m }))),
    ...[x0, x1].map((x, a) => slab(`${id}-bank${a}`, 'stone', [x, TOP + 0.08 + 0.05, 0], [0.45, 0.16, 0.95], { tint: '#7a746a', g: 30, ...m })),
    { id: `${id}-ropes`, kind: 'tubes', material: 'thread', channel: 1, tint: '#b89a6a', paths: [pts(-z, -0.02), pts(z, -0.02)], thick: 0.022, g: 80, smooth: 'a hanging rope sags in a smooth curve', ...m },
    { id: `${id}-rails`, kind: 'tubes', material: 'thread', channel: 1, tint: '#b89a6a', paths: [pts(-z, rail), pts(z, rail)], thick: 0.018, g: 70, smooth: 'a hanging rope sags in a smooth curve', ...m },
    { id: `${id}-sides`, kind: 'tubes', material: 'thread', channel: 1, tint: '#a08860', straight: true, paths: range(9).flatMap((k) => { const x = x0 + ((x1 - x0) * (k + 1)) / 10; return [[[x, deckY(x) - 0.02, -z], [x, deckY(x) + rail, -z]], [[x, deckY(x) - 0.02, z], [x, deckY(x) + rail, z]]]; }), thick: 0.01, g: 60, ...m },
    ...planks.map((x, k) => slab(`${id}-plank${k}`, 'wood', [x, deckY(x) + 0.015, 0], [0.15, 0.02, 2 * z + 0.06], { tint: k % 2 ? '#8a6a44' : '#7a5a38', g: 10, ...m })),
  ];
}
/** Lanterns standing on the deck at the detectors; those in `lit` burn. */
export function lanterns(id, lit, o = {}) {
  return range(RB.n).flatMap((j) => {
    const x = detX(j); const L = lantern(`${id}-${j}`, { foot: [x, deckY(x) + 0.04, 0], height: RB.lamp, level: 0.6, ...sh(o) }); const f = L.at.flame;
    return [...L.pieces, ...(lit.includes(j) ? [{ id: `${id}-${j}-fire`, kind: 'cloud', material: 'fire', body: false, g: 220, k: 1.6, points: (q) => [f[0] + 0.05 * (hash(q, 11) - 0.5), f[1] - 0.02 + 0.14 * hash(q, 12), f[2] + 0.05 * (hash(q, 13) - 0.5)], ...sh(o) }] : [])];
  });
}
/** The two pulses as light on the front handrail. */
export function pulseBeads(id, p, o = {}) {
  const pts = [p.xl, p.xr].filter((x) => x !== null && x >= detX(0) - 0.01 && x <= detX(RB.n - 1) + 0.01).map((x) => [x, deckY(x) + RB.rail + 0.06, RB.z]);
  return pts.length ? [{ id: `${id}-pulse`, kind: 'spheres', material: 'gold', channel: 3, points: pts, radius: 0.07, g: 30, float: 'pulses riding the handrail rope', ...sh(o) }] : [];
}

// ================================================ the head plate ====================================================================
export const HP = Object.freeze({ x: -1.65, y: TOP + 1.25, r: 0.95, z: -0.1 });
const circ = (r, n = 64) => range(n).map((i) => { const a = (2 * Math.PI * i) / n; return [r * Math.cos(a), r * Math.sin(a)]; });
/** World point of a head point at angle a (0 to the right ear, π/2 the front, drawn upward). */
export const headAt = (a, r = HP.r) => [HP.x + r * Math.cos(a), HP.y + r * Math.sin(a), HP.z + 0.06 + 0.012];
/** The plate, its stand, two brass ears, chalk wavefronts from direction θ (from the front toward the right ear), and gold paths. */
export function headPlate(id, theta, show, o = {}) {
  const m = sh(o); const { x, y, r, z } = HP; const u = [Math.sin(theta), Math.cos(theta)]; const face = z + 0.06 + 0.012;
  const front = (s, half = 1.6) => { const c = [x + s * u[0], y + s * u[1]]; const t = [-u[1], u[0]]; return [[c[0] - half * t[0], c[1] - half * t[1], face + 0.01], [c[0] + half * t[0], c[1] + half * t[1], face + 0.01]]; };
  const graze = Math.PI - theta; const arcPts = range(25).map((i) => headAt(graze + (theta * i) / 24 * 1, r + 0.03)).map((p) => [p[0], p[1], face + 0.02]);
  const ear = headAt(0); const nearFoot = [ear[0] - r * Math.sin(theta) * u[0], ear[1] - r * Math.sin(theta) * u[1], face + 0.02]; // from the plane through the centre to the near ear, along the rays: r sin θ
  return [
    { id: `${id}-plate`, kind: 'extrude', material: 'stone', channel: 1, tint: '#a39a8a', pos: [x, y, z], outline: circ(r), depth: 0.12, bevel: 0.01, g: 120, ...m },
    bar(`${id}-stand`, [x, TOP, z - 0.1], [x, y - r * 0.6, z - 0.1], 'wood', 0.07, { tint: '#5a3c22', ...m }),
    slab(`${id}-foot`, 'wood', [x, TOP + 0.04 + 0.05, z - 0.1], [0.6, 0.06, 0.4], { tint: '#3a2818', g: 10, ...m }),
    ...[0, Math.PI].map((a, k) => { const p = headAt(a, r + 0.04); return { id: `${id}-ear${k}`, kind: 'spheres', material: 'brass', channel: 1, points: [[p[0], p[1], z]], radius: 0.07, g: 10, ...m }; }),
    { id: `${id}-fronts`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [1.25, 1.55, 1.85].map(front), thick: 0.008, g: 40, float: 'chalk wavefronts drawn on the dark', ...m },
    { id: `${id}-axis`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[[x, y, face + 0.01], [x + 1.8 * u[0], y + 1.8 * u[1], face + 0.01]], front(0, r).map((p) => [p[0], p[1], face + 0.01])], thick: 0.006, g: 30, float: 'chalk on the plate', ...m },
    ...(show >= 1 ? [{ id: `${id}-lead`, kind: 'tubes', material: 'brass', channel: 3, tint: GOLD, straight: true, paths: [[[ear[0], ear[1], face + 0.02], nearFoot]], thick: 0.02, g: 20, float: 'gold drawn on the plate', ...m }] : []),
    ...(show >= 2 ? [{ id: `${id}-arc`, kind: 'tubes', material: 'brass', channel: 3, tint: GOLD, paths: [arcPts], thick: 0.02, g: 40, float: 'gold drawn round the plate\'s rim', smooth: 'an arc is a smooth curve', ...m }] : []),
  ];
}

// ================================================ two wave strips =================================================================
export const WS = Object.freeze({ x: -1.6, y: TOP + 1.15, w: 4.6, h: 2.0, z: -0.2 });
/** Two ears' waves at frequency f (Hz) with the near ear leading by itd ms, drawn over a window of 2.5 ms; caliper from a near crest to the far crest that follows it. */
export function waveStrips(id, f, itd, o = {}) {
  const m = sh(o); const { x, y, w, h, z } = WS; const face = z + 0.03 + 0.05 + 0.012; const T = 2.5; const X = (tm) => x - w / 2 + 0.25 + ((w - 0.5) * tm) / T;
  const row = (dy, lag) => range(161).map((i) => { const tm = (T * i) / 160; return [X(tm), y + dy + 0.28 * Math.sin(2 * Math.PI * (f / 1000) * (tm - lag)), face]; });
  const per = 1000 / f; const c0 = per / 4; const c1 = c0 + itd;
  return [
    slab(`${id}-board`, 'stone', [x, y, z], [w, h, 0.06], { tint: '#2c3330', g: 80, ...m }),
    ...[-1, 1].map((s) => bar(`${id}-leg${s < 0 ? 'L' : 'R'}`, [x + s * (w / 2 - 0.25), TOP, z - 0.08], [x + s * (w / 2 - 0.25), y - h / 2 - 0.04, z - 0.08], 'wood', 0.05, { tint: '#5a3c22', ...m })),
    { id: `${id}-near`, kind: 'tubes', material: 'thread', channel: 2, tint: '#d86a4a', paths: [row(0.42, 0)], thick: 0.014, g: 70, float: 'thread pinned on the slate', smooth: 'a pressure wave is a smooth curve', ...m },
    { id: `${id}-far`, kind: 'tubes', material: 'thread', channel: 2, tint: '#4fb0a0', paths: [row(-0.42, itd)], thick: 0.014, g: 70, float: 'thread pinned on the slate', smooth: 'a pressure wave is a smooth curve', ...m },
    { id: `${id}-cal`, kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: [[[X(c0), y + 0.7, face + 0.01], [X(c0), y + 0.08, face + 0.01], [X(c1), y + 0.08, face + 0.01], [X(c1), y - 0.14, face + 0.01]]], thick: 0.016, g: 30, float: 'a brass caliper held on the slate', ...m },
  ];
}

// ================================================ a row of bells in time ==========================================================
export const RW = Object.freeze({ x0: -4.1, dx: 0.42, beam: TOP + 2.0, z: 0, n: 12 });
/** The drop of a tone's bell below the beam: higher tones hang higher, one unit per 1.5 octaves (log scale). */
export const toneY = (f) => RW.beam - 1.55 + 0.62 * Math.log2(f / 1000);
export function timeRow(id, tones, streams, o = {}) {
  const m = sh(o); const xs = tones.map((_, k) => RW.x0 + RW.dx * k); const xa = xs[0] - 0.35; const xb = xs.at(-1) + 0.35;
  const out = [
    slab(`${id}-beam`, 'wood', [(xa + xb) / 2, RW.beam + 0.06 + 0.05, RW.z], [xb - xa, 0.12, 0.16], { tint: '#5a3c22', g: 50, ...m }),
    ...[xa, xb].map((x, k) => bar(`${id}-post${k}`, [x, TOP, RW.z], [x, RW.beam + 0.02, RW.z], 'wood', 0.08, { tint: '#4a3018', ...m })),
  ];
  tones.forEach((f, k) => {
    if (!f) return; const y = toneY(f);
    out.push(bar(`${id}-cord${k}`, [xs[k], RW.beam, RW.z], [xs[k], y + 0.2, RW.z], 'iron', 0.012, { tint: '#5a5048', ...m }));
    out.push({ id: `${id}-bell${k}`, kind: 'lathe', material: 'brass', channel: 1, tint: o.tints?.[k] ?? '#c08a42', pos: [xs[k], y, RW.z], profile: [[0.1, 0], [0.11, 0], [0.07, 0.12], [0.05, 0.2], [0, 0.2], [0, 0.18], [0.04, 0.18], [0.055, 0.12], [0.09, 0.01]], g: 30, float: 'hung by its cord', ...m });
  });
  for (const [s, ks] of streams.entries()) out.push({ id: `${id}-st${s}`, kind: 'tubes', material: 'thread', channel: 3, tint: s ? '#4fb0a0' : GOLD, straight: true, paths: [ks.map((k) => [xs[k], toneY(tones[k]) - 0.06, RW.z + 0.16])], thick: 0.014, g: 40, float: 'a thread joining the tones heard as one stream', ...m });
  return out;
}

// ================================================ the spectrum board ===============================================================
export const SB = Object.freeze({ x: -1.6, y: TOP + 1.2, w: 4.8, h: 2.1, z: -0.2, f0: 100, f1: 3200 });
/** World x of frequency f on the board's log axis. */
export const sbX = (f) => SB.x - SB.w / 2 + 0.3 + ((SB.w - 0.6) * Math.log2(f / SB.f0)) / Math.log2(SB.f1 / SB.f0);
/** Our sketch of a vowel's envelope: two resonance bumps on a log axis at F1 and F2 (0..1). */
export const envAt = (f, [F1, F2]) => Math.max(0.12, Math.exp(-((Math.log2(f / F1) / 0.28) ** 2)), 0.85 * Math.exp(-((Math.log2(f / F2) / 0.3) ** 2)));
export function spectrumBoard(id, formants, f0, hi, o = {}) {
  const m = sh(o); const { x, y, w, h, z } = SB; const face = z + 0.03 + 0.05 + 0.012; const base = y - h / 2 + 0.3; const H = h - 0.6;
  const fs = range(40).map((k) => (k + 1) * f0).filter((f) => f >= SB.f0 * 1.02 && f <= SB.f1);
  return [
    slab(`${id}-board`, 'stone', [x, y, z], [w, h, 0.06], { tint: '#2c3330', g: 80, ...m }),
    ...[-1, 1].map((s) => bar(`${id}-leg${s < 0 ? 'L' : 'R'}`, [x + s * (w / 2 - 0.25), TOP, z - 0.08], [x + s * (w / 2 - 0.25), y - h / 2 - 0.04, z - 0.08], 'wood', 0.05, { tint: '#5a3c22', ...m })),
    { id: `${id}-axis`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[[sbX(SB.f0), base, face], [sbX(SB.f1), base, face]]], thick: 0.006, g: 20, float: 'chalk on the board', ...m },
    { id: `${id}-env`, kind: 'tubes', material: 'brass', channel: 2, tint: GOLD, paths: [range(121).map((i) => { const f = SB.f0 * (SB.f1 / SB.f0) ** (i / 120); return [sbX(f), base + H * envAt(f, formants), face + 0.005]; })], thick: 0.014, g: 70, float: 'gold on the board', smooth: 'an envelope is a smooth curve', ...m },
    { id: `${id}-bars`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: fs.filter((f) => !hi.includes(f)).map((f) => [[sbX(f), base, face + 0.01], [sbX(f), base + H * envAt(f, formants), face + 0.01]]), thick: 0.016, g: 60, float: 'brass bars standing on the axis', ...m },
    ...(hi.length ? [{ id: `${id}-hi`, kind: 'tubes', material: 'brass', channel: 3, tint: '#f0d070', straight: true, paths: hi.map((f) => [[sbX(f), base, face + 0.012], [sbX(f), base + H * envAt(f, formants), face + 0.012]]), thick: 0.03, g: 30, float: 'brass bars standing on the axis', ...m }] : []),
    ...(o.tags === false ? [] : [100, 200, 400, 800, 1600, 3200]).map((f, k) => txt(`${id}-t${k}`, String(f), [sbX(f), base - 0.18, face + 0.02], { h: 0.15, ink: 'chalk', ...m })),
  ];
}
void F; void clamp01; void win; void lab;
