/**
 * Film c13 (book cmrb): its first four scenes as sets for the shared dive kit. The skimmer and sieve read the twelve patches
 * through H.mtTuning and H.tracking; the snow is H.flow's exact projection (./c13-kit.js flakeAt); the head-turn ticks are
 * H.falseFocus and H.efferenceResidual; the wax strip's arrows are H.toCortex at each retinal point.
 */
import * as V from './c13-values.js';
import { floor, slate, FY, set, lab, win, clamp01, mix, hash, ease, bench, easel, plinth, rod, ownSet, FT, spans, snow, snowfall, screen, screenMap, crosshair, backLines, ruler, flakeAt, dotAt, offDotAt, stripMap, arrows, R_IN, R_OUT } from './c13-kit.js';

const { f1, f2, f3, mn } = V;

// =============================================== two instruments ===========================================================
const PX = (i) => -4.4 + i * 0.8; // patch i along the river (downstream = +x)
const RZ = 0.5;
/** Patch directions by shot: uniform drift, one leaf crossing, one leaf against a counter-current. */
const DIRS = [V.UNIFORM, V.CROSS, V.AGAINST]; const REFS = [0, 0, 180];
const shotOf = (l) => (l < 17.8 ? 0 : l < 22.4 ? 1 : 2);
const readings = (k) => {
  const d = DIRS[k]; const H = V.skim(d, REFS[k]);
  const R = k === 0 ? V.R_UNIFORM.R : k === 1 ? V.R_STILL.R : V.R_AGAINST.R; return { H, R };
};
const leaves = (k) => ({ id: `ti-leaf${k}`, kind: 'cloud', material: 'leaf', body: false, g: 360, k: 1, from: k, to: k + 1,
  points: (j) => { const i = j % 12; const odd = i === 7 && k > 0; const dz = odd && k === 1 ? -0.7 : 0; const dx = odd && k === 2 ? 0.25 : 0; return [PX(i) + dx + (hash(j, 61) - 0.5) * 0.5, FY + 0.06, RZ + dz + (hash(j, 63) - 0.5) * 0.8]; } });
const arrowPaths = (i, dir, len = 0.5) => {
  const a = dir * V.DEG; const u = [Math.cos(a), 0, -Math.sin(a)]; const c = [PX(i), FY + 0.12, RZ];
  const tip = c.map((v, d) => v + u[d] * len / 2); const tail = c.map((v, d) => v - u[d] * len / 2);
  const head = (s) => [tip[0] - 0.14 * (u[0] * Math.cos(s) - u[2] * Math.sin(s)), tip[1], tip[2] - 0.14 * (u[0] * Math.sin(s) + u[2] * Math.cos(s))];
  return [[tail, tip], [head(0.6), tip, head(-0.6)]];
};

const twoSet = ownSet('ti', (l) => {
  const k = shotOf(l); const prev = Math.max(0, k - 1); const u = ease((l - [0.4, 17.8, 22.4][k]) / 1.2);
  const r0 = readings(prev); const r1 = readings(k); const H = mix(r0.H, r1.H, u); const R = mix(r0.R, r1.R, u);
  const swing = (H / V.PATCHES) * 0.9 + 0.08 * Math.sin(l * 1.7) * (H / V.PATCHES);
  return [
    floor('ti-floor', { size: [12, 0.06, 5] }),
    { id: 'ti-bed', kind: 'slab', material: 'glass', channel: 1, tint: '#1f4e6a', pos: [0, FY + 0.02, RZ], size: [10.4, 0.03, 1.8], g: 120, k: 0.5 },
    ...[-3, 0, 3].map((x, i) => ({ id: `ti-w${i}`, kind: 'water', material: 'water', channel: 2, pos: [x, FY + 0.05, RZ], radius: 0.85, ripples: 2, g: 90 })),
    leaves(0), leaves(1), leaves(2),
    { id: 'ti-arrows', kind: 'tubes', material: 'chalk', channel: 3, paths: DIRS[k].flatMap((d, i) => arrowPaths(i, d)), thick: 0.025, straight: true, g: 80 },
    // the brass skimmer on the near-left bank: a net on two posts, a mast carrying its compass needle swung by the summed drift, a gold gauge of H
    { id: 'ti-skim-net', kind: 'grid', material: 'brass', channel: 1, pos: [-3.2, FY + 0.9, 1.9], xs: [-0.8, -0.4, 0, 0.4, 0.8], ys: [-0.4, 0, 0.4], thick: 0.02, g: 90 },
    ...[-4.0, -2.4].flatMap((x, i) => rod(`ti-skim-post${'LR'[i]}`, [x, FY + 1.3, 1.83], { mat: 'brass' })),
    ...rod('ti-skim-mast', [-3.2, FY + 1.5, 1.83], { mat: 'brass' }),
    { id: 'ti-skim-needle', kind: 'bar', material: 'brass', channel: 2, a: [-3.2, FY + 1.5, 1.9], b: [-3.2 + 0.7 * Math.sin(swing), FY + 1.5 + 0.7 * Math.cos(swing), 1.9], thick: 0.04, g: 30 },
    { id: 'ti-skim-gauge', kind: 'bar', material: 'gold', channel: 3, a: [-2.1, FY, 1.9], b: [-2.1, FY + 0.05 + 0.15 * H, 1.9], thick: 0.07, g: 30 },
    // the iron sieve on the far-right bank, on two posts: it lifts the leaf on a stem by R
    { id: 'ti-sieve-grid', kind: 'grid', material: 'iron', channel: 1, pos: [3.2, FY + 0.9, 1.9], xs: [-0.6, -0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45, 0.6], ys: [-0.4, -0.25, -0.1, 0.05, 0.2, 0.35], thick: 0.012, g: 90 },
    ...[2.6, 3.8].flatMap((x, i) => rod(`ti-sieve-post${'LR'[i]}`, [x, FY + 1.25, 1.83])),
    ...rod('ti-sieve-stem', [3.2, FY + 0.4 + 0.55 * R, 2.02]),
    { id: 'ti-sieve-leaf', kind: 'spheres', material: 'gold', channel: 3, radius: 0.1, points: [[3.2, FY + 0.5 + 0.55 * R, 2.02]], g: 20 },
    { id: 'ti-sieve-gauge', kind: 'bar', material: 'gold', channel: 3, a: [2.1, FY, 1.9], b: [2.1, FY + 0.05 + 0.6 * R, 1.9], thick: 0.07, g: 30 },
    // the slate comes in with the leaf (17.8 s): before that the captions carry the formulas, and a phone shows each instrument alone
    ...slate('ti-slate', [0, 0.9, -1.6], [
      { text: 'sieve:    R = [C(pref) − C(anti)] − [S(pref) − S(anti)]', from: 1 },
      { text: 'skimmer:  H = Σ over the field of G(φᵢ − φₚ; 38°)', from: 1 },
      { text: `uniform drift:  R = ${V.R_UNIFORM.R},  H = ${f2(V.H_UNIFORM)}`, from: 1 },
      { text: `one leaf across:  R = ${V.R_STILL.R},  H = ${f2(V.H_CROSS)}`, from: 1 },
      { text: `against a counter-current:  R = ${V.R_AGAINST.R},  H = ${f2(V.H_AGAINST)}`, from: 2 },
    ], { h: 0.16, from: 1 }),
  ];
}, (l, end) => {
  const k = shotOf(l); const { H, R } = readings(k);
  return [
    lab('sk', `skimmer (MT+ to MSTd): H = ${f2(H)}`, [-3.2, FY + 2.45, 1.9], { tone: 'gold', size: 'sm', alpha: spans(l, [9.0, 13.4]) }),
    lab('sv', `sieve (MT− to MSTv): R = ${R}`, [3.2, FY + 2.45, 1.9], { tone: 'gold', size: 'sm', alpha: spans(l, [4.6, 9.0], [17.8, 26.4]) }),
    lab('up', 'one river upstream: the shared front end', [-4.6, FY + 0.4, RZ - 1.3], { tone: 'dim', size: 'xs', alpha: spans(l, [9.0, 13.4]) }),
    lab('born', 'Born and Tootell: small-field and wide-field clusters in MT', [0, FY + 1.75, 1.9], { tone: 'dim', size: 'xs', alpha: win(l, 26.6, 27.2, 29.2, 29.6) }),
    lab('brk', 'the banks glide; the water is still: the observer makes the flow', [0, FY + 1.75, 1.9], { tone: 'dim', size: 'xs', alpha: win(l, 29.8, 30.4, 31.2, 32) }),
  ];
});

// =============================================== snow ======================================================================
const SC = [-2.25, 0.35, 0]; const SS = 4.4; const MAP = screenMap(SC, SS);
const foeX = (l) => mix(0, V.FOE_SIDE.x0, ease((l - 22.4) / 1.4));
const fallOf = (l) => 0.05 * ease((l - 29.8) / 1.0);
const snowO = (l) => ({ x0: foeX(l), y0: 0, fall: fallOf(l) });
const pickVisible = (t, o, want = 2) => { const out = []; for (let j = 0; j < 90 && out.length < want; j += 1) { const f = flakeAt(j, t, o); if (f.Z < 8 && Math.abs(f.x - o.x0) > 0.12 && Math.abs(f.x) < 0.47 && Math.abs(f.y) < 0.3) out.push(j); } return out; };
const snowSet = ownSet('sn', (l) => {
  const o = snowO(l);
  return [
    floor('sn-floor', { size: [12, 0.06, 5] }),
    snowfall('sn-fall', [SC[0], SC[1], 0.45], [4.8, 3.2, 0.3], { g: 320 }),
    ...screen('sn-scr', SC, SS),
    ...snow('sn', l, o, { c: SC, S: SS }),
    crosshair('sn-foe', MAP, o.x0, 0, { alpha: clamp01((l - 13.4) / 1.0) }),
    backLines('sn-back', l, o, pickVisible(l, o), MAP, { alpha: win(l, 26.4, 27.0, 29.4, 29.8) }),
    ...slate('sn-slate', [2.65, 0.45, -0.3], [
      { text: 'x = X/Z,  dX/dt = −Tx,  dZ/dt = −Tz' },
      { text: 'dx/dt = (dX/dt)/Z − X (dZ/dt)/Z²' },
      { text: 'u = (x Tz − Tx)/Z,  v = (y Tz − Ty)/Z', from: 1 },
      { text: 'u = v = 0 at x0 = Tx/Tz, y0 = Ty/Tz', from: 1 },
      { text: '(u, v) = (Tz/Z) (x − x0, y − y0)', from: 1 },
      { text: `Tx = 0.2, Tz = 2:  x0 = ${f2(V.FOE_SIDE.x0)} rad = ${f2(V.FOE_SIDE.xDeg)}°`, from: 2 },
    ], { h: 0.15 }),
  ];
}, (l, end) => [
  lab('foe', `focus of expansion: x0 = ${f2(foeX(l))}`, [SC[0] + SS * foeX(l), SC[1] + 0.45, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 14.0, 14.6, 26.2, 26.4) }),
  lab('w5', `0.1 rad off at 5 m: ${f2(V.FLOW5.u)} rad/s · at 20 m: ${f2(V.FLOW20.u)} · at 2 m: ${f2(V.FLOW2.u)}`, [SC[0], SC[1] - 1.85, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 18.0, 18.6, 22.0, 22.4) }),
  lab('zeros', `flow at x0 for Z = 1, 3, 7, 50 m: ${V.FOE_ZEROS.map((u) => f2(Math.abs(u))).join(', ')}`, [SC[0], SC[1] - 1.85, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 23.8, 24.4, 26.2, 26.4) }),
  lab('gib', 'Gibson (1950): heading from the flow, not from the retina', [SC[0], SC[1] - 1.85, 0.4], { tone: 'dim', size: 'xs', alpha: spans(l, [0.4, 4.6]) }),
  lab('dir', 'directions alone find heading; speeds carry depth', [SC[0], SC[1] - 1.85, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 26.6, 27.2, 29.2, 29.6) }),
  lab('brk', 'the world is not still: the burst point smears', [SC[0], SC[1] - 1.85, 0.4], { tone: 'ember', size: 'xs', alpha: end(30.2) }),
]);

// =============================================== head turn =================================================================
const RK = 0.2; const RC = [SC[0] - 1.0, -1.55, 0.2]; // the ruler: 0.2 per degree, its zero at the true heading
const omegaOf = (l) => V.OMEGA * ease((l - 4.6) / 1.6);
const gainOf = (l) => (l < 22.4 ? 0 : l < 26.4 ? ease((l - 22.4) / 1.6) : l < 29.8 ? mix(1, 0.9, ease((l - 26.4) / 0.8)) : 0);
/** The fanned ticks: each depth's false-focus shift left after the copy, in degrees (H.efferenceResidual). */
const ticksOf = (l) => {
  const w = omegaOf(l); const g = gainOf(l);
  const zs = l < 29.8 ? V.DEPTHS : [10];
  return zs.map((Z) => V.H.efferenceResidual({ g, omega: w, Z, Tz: V.TZ }).shiftDeg);
};
const headSet = ownSet('ht', (l) => {
  const w = omegaOf(l) * (1 - gainOf(l)); const o = { x0: 0, y0: 0, omega: w };
  const fan = clamp01((l - 9.2) / 1.6); const ticks = ticksOf(l).map((d) => d * (l < 29.8 ? fan : 1));
  const g = gainOf(l);
  return [
    floor('ht-floor', { size: [12, 0.06, 5] }),
    snowfall('ht-fall', [SC[0], SC[1], 0.45], [4.8, 3.2, 0.3], { g: 320 }),
    ...screen('ht-scr', SC, SS),
    ...snow('ht', l, o, { c: SC, S: SS }),
    crosshair('ht-true', MAP, 0, 0, { r: 0.03 }),
    ...ruler('ht-ru', RC, RK, ticks),
    // the ruler lies on a trestle bench; the brass counterweight of the copy slides along a rail behind its ticks, in with g
    ...bench('ht-bench', { x: [RC[0] - 0.55, RC[0] + 2.85], topY: RC[1] - 0.05, z: RC[2] - 0.12, d: 0.44 }),
    { id: 'ht-copy-rail', kind: 'bar', material: 'brass', channel: 1, a: [RC[0] + 1.2, RC[1], RC[2] - 0.24], b: [RC[0] + 2.8, RC[1], RC[2] - 0.24], thick: 0.02, g: 20, from: 2 },
    { id: 'ht-copy-wt', kind: 'slab', material: 'brass', channel: 2, pos: [RC[0] + 2.6 - 1.2 * g, RC[1] + 0.13, RC[2] - 0.24], size: [0.36, 0.22, 0.16], g: 40, from: 2 },
    ...slate('ht-slate', [2.65, 0.45, -0.3], [
      { text: 'uₜ = (x − x0) Tz/Z,   uᵣ ≈ −ω  (no Z)' },
      { text: 'u = 0:  x* = x0 + ω Z / Tz', from: 1 },
      { text: `ω = 1°/s, Tz = 2:  ${V.SHIFTS.map(f1).join(', ')}°`, from: 1 },
      { text: 'copy g:  f − fᵣ(gω) = fₜ + fᵣ((1 − g)ω)', from: 2 },
      { text: `2ω and 2Tz:  shift at 10 m still ${f1(V.SHIFT_DOUBLE)}°`, from: 2 },
    ], { h: 0.15 }),
  ];
}, (l, end) => {
  const t = ticksOf(l);
  return [
    lab('ru', l < 29.8 ? `ticks for 2, 5, 10, 20 m: ${t.map(f1).join(', ')}°` : `one depth (10 m): ${f1(t[0])}°, sharp and wrong`, [RC[0] + 1.2, RC[1] - 0.32, 0.4], { tone: 'gold', size: 'xs', alpha: spans(l, [13.4, 22.2], [26.4, Infinity]) }),
    lab('zero', 'true heading', [RC[0], RC[1] + 0.42, 0.3], { tone: 'light', size: 'xs', alpha: spans(l, [13.4, 22.2], [26.4, Infinity]) }),
    lab('g', `copy gain g = ${f2(gainOf(l))}`, [RC[0] + 3.2, RC[1] + 0.25, 0.4], { tone: 'light', size: 'xs', alpha: spans(l, [26.4, 29.8]) }),
    lab('data', 'needed 1-3° (Cutting); simulated rotation tolerated to about 1°/s at 2 m/s', [SC[0], SC[1] + 1.85, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 18.0, 18.6, 22.0, 22.2) }),
    lab('spiral', 'one plane: a displaced expansion; a true spiral needs roll or depth', [SC[0], SC[1] + 1.85, 0.3], { tone: 'dim', size: 'xs', alpha: spans(l, [0.4, 4.6]) }),
    lab('ratio', 'the ratio of rotation to translation sets the tolerance', [SC[0], SC[1] + 1.85, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 26.6, 27.2, 29.4, 29.8) }),
  ];
});

// =============================================== log-polar =================================================================
const PC = [-2.6, 0.1, 0]; const PS = 1.15; // plate centre and scale (plate radius R_OUT * PS)
const SCc = [2.3, 0.1, 0]; const SW = 3.4; const SH = 2.5; const SMAP = stripMap([SCc[0], SCc[1], SCc[2] + 0.08], SW, SH);
const Z0 = 0.45;
/** The flow on the plate at local time l: centred (k, Omega) or off-centre about Z0. */
function regime(l) {
  if (l >= 30.0) return { off: true, k: V.K };
  if (l >= 26.4) return { k: V.K, Omega: 0, copy: true };
  if (l >= 24.3) return { k: V.K, Omega: V.K / 2 };
  if (l >= 22.2) return { k: V.K, Omega: V.K };
  if (l >= 19.8) return { k: 0, Omega: V.K };
  if (l >= 17.8) return { k: V.K, Omega: 0 };
  if (l >= 9.0) return { k: V.K, Omega: V.K };
  return { k: V.K, Omega: 0 };
}
const fieldOf = (r) => (r.off ? (z) => V.H.toCortex(z, [r.k * (z[0] - Z0), r.k * z[1]]) : (z) => V.H.toCortex(z, [r.k * z[0] - r.Omega * z[1], r.k * z[1] + r.Omega * z[0]]));
const NDOT = 46;
const inkSpiral = { id: 'lp-ink', kind: 'cloud', material: 'ink', body: false, g: 520, k: 1,
  points: (j) => { const arm = j % 4; const u = hash(j, 71); const th = u * 2.2 * Math.PI; const r = R_IN * Math.exp(th * 0.33); const a = th + (arm * Math.PI) / 2; return [PC[0] + PS * Math.min(r, R_OUT) * Math.cos(a), PC[1] + PS * Math.min(r, R_OUT) * Math.sin(a), PC[2] + 0.06]; } };
const logSet = ownSet('lp', (l) => {
  const r = regime(l); const plate = []; const strip = [];
  for (let j = 0; j < NDOT; j += 1) {
    if (r.off) { const d = offDotAt(j, l, { k: r.k, z0: Z0 }); const rr = Math.hypot(d.x, d.y); if (rr < R_IN || rr > R_OUT) continue; plate.push([PC[0] + PS * d.x, PC[1] + PS * d.y, PC[2] + 0.1]); strip.push(SMAP(d.rho, d.th)); continue; }
    const d = dotAt(j, l, r); const rr = Math.exp(d.rho); plate.push([PC[0] + PS * rr * Math.cos(d.th), PC[1] + PS * rr * Math.sin(d.th), PC[2] + 0.1]); strip.push(SMAP(d.rho, d.th));
  }
  const slide = r.copy ? ease((l - 26.4) / 1.4) : 0;
  return [
    floor('lp-floor', { size: [12, 0.06, 5] }),
    { id: 'lp-plate', kind: 'lens', material: 'glass', channel: 1, pos: PC, radius: R_OUT * PS + 0.08, thick: 0.08, g: 200, k: 0.4 },
    // the plate and the strip stand on wooden easels, their lower edges on the ledges
    ...easel('lp-plate-ez', { x: [PC[0] - 0.75, PC[0] + 0.75], y: [PC[1] - R_OUT * PS - 0.08, PC[1] + R_OUT * PS + 0.08], z: PC[2], d: 0.08, floorY: FT }),
    inkSpiral,
    { id: 'lp-arms', kind: 'tubes', material: 'thread', channel: 1, thick: 0.012, g: 120, paths: [0, 1, 2, 3].map((arm) => Array.from({ length: 40 }, (_, i) => { const th = (i / 39) * Math.log(R_OUT / R_IN) / 0.33; const r = R_IN * Math.exp(th * 0.33); const a = th + (arm * Math.PI) / 2; return [PC[0] + PS * r * Math.cos(a), PC[1] + PS * r * Math.sin(a), PC[2] + 0.07]; })) },
    { id: 'lp-fov', kind: 'spheres', material: 'stone', channel: 1, tint: '#4a4540', radius: 0.05, points: [[PC[0], PC[1], PC[2] + 0.1]], g: 10 },
    { id: 'lp-dots', kind: 'spheres', material: 'gold', channel: 2, radius: 0.045, points: plate, g: 90 },
    { id: 'lp-strip', kind: 'slab', material: 'wax', channel: 1, pos: SCc, size: [SW + 0.2, SH + 0.2, 0.1], g: 220 },
    ...easel('lp-strip-ez', { x: [SCc[0] - SW / 2 - 0.1, SCc[0] + SW / 2 + 0.1], y: [SCc[1] - SH / 2 - 0.1, SCc[1] + SH / 2 + 0.1], z: SCc[2], d: 0.1, floorY: FT }),
    { id: 'lp-cdots', kind: 'spheres', material: 'gold', channel: 2, radius: 0.04, points: strip.length ? strip : [SCc], g: 90 },
    arrows('lp-arr', SMAP, fieldOf(r)),
    // the copy: a brass weight sliding along a rail laid on the strip's upper edge
    { id: 'lp-copy-rail', kind: 'bar', material: 'brass', channel: 1, a: [SCc[0] - SW / 2, SCc[1] + SH / 2 + 0.12, 0], b: [SCc[0] + SW / 2, SCc[1] + SH / 2 + 0.12, 0], thick: 0.02, g: 20, from: 3, to: 4 },
    { id: 'lp-copy-wt', kind: 'slab', material: 'brass', channel: 2, pos: [SCc[0] - SW / 2 + 0.2 + (SW - 0.4) * slide, SCc[1] + SH / 2 + 0.25, 0], size: [0.34, 0.22, 0.2], g: 30, from: 3, to: 4 },
    ...slate('lp-slate', [0, 2.5, -0.6], [
      { text: 'w = ln z = ln r + iθ    (ρ across, θ up)' },
      { text: 'dz/dt = (k + iΩ) z,   dw/dt = (1/z) dz/dt', from: 1 },
      { text: 'dw/dt = (1/z)(k + iΩ) z = k + iΩ', from: 1 },
      { text: `Ω = k: ${f2(V.SPIRAL.dirDeg)}°    Ω = k/2: ${f2(V.HALF.dirDeg)}°`, from: 2 },
      { text: 'minus the copy iΩ:  dw/dt = k', from: 3 },
      { text: 'off-centre:  dw/dt = k (1 − z0/z)', from: 4 },
    ], { h: 0.15 }),
  ];
}, (l, end) => {
  const r = regime(l);
  const name = r.off ? 'expansion about z0 off the fovea' : r.k === 0 ? 'rotation: vertical' : r.Omega === 0 ? (r.copy ? 'copy removed Ω: horizontal again' : 'expansion: horizontal') : `spiral: ${f2(Math.atan2(r.Omega, r.k) / V.DEG)}°`;
  return [
    lab('pl', 'retina: glass plate, fovea at the centre', [PC[0], PC[1] - 1.75, 0.3], { tone: 'light', size: 'xs', alpha: spans(l, [4.6, 9.0]) }),
    lab('st', `cortex: wax strip · ${name}`, [SCc[0], SCc[1] - 1.75, 0.3], { tone: 'gold', size: 'sm', alpha: spans(l, [17.8, 22.2], [26.4, Infinity]) }),
    lab('off', `at z = 2: ${f2(V.OFF[0].speed)}k · z = −2: ${f2(V.OFF[1].speed)}k · z = 2i: ${f2(V.OFF[2].dirDeg)}°`, [SCc[0], SCc[1] - 2.1, 0.3], { tone: 'gold', size: 'xs', alpha: end(30.4) }),
    lab('mag', 'stretch |dw/dz| = 1/r: the fovea gets the most cortex', [PC[0], PC[1] - 2.1, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.6, 9.0) }),
    lab('yaw', `a laminar drift is not kind: at z = i it points ${mn(V.LAMINAR[1].dirDeg, 0)}°, at z = 2 speed ${f2(V.LAMINAR[3].speed)}`, [0, -1.45, 0.8], { tone: 'dim', size: 'xs', alpha: win(l, 13.6, 14.2, 17.4, 17.8) }),
    lab('mst', 'after the map, one summed direction is a spiral detector', [0, -1.45, 0.8], { tone: 'dim', size: 'xs', alpha: win(l, 22.4, 23.0, 26.0, 26.4) }),
  ];
});

export const SETS_A = Object.freeze({ 'two-instruments': twoSet, snow: snowSet, 'head-turn': headSet, 'log-polar': logSet });
export { MAP, SC, SS };
