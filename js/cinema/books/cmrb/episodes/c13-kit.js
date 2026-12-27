/**
 * Film c13 (book cmrb) and its dives: the pieces they draw again and again, for the shared dive kit (js/cinema/dive-kit.js).
 * Every moving thing is a closed form of time and of computed values:
 *   snow     flakes of ice in a windscreen, each a world point carried toward the eye at Tz, projected exactly
 *            (x = X/Z), so the drawn flow obeys u = (x Tz - Tx)/Z; a turning eye adds the depth-free drift -omega
 *   streaks  each flake's last 0.35 s as a chalk stroke; back-extended strokes; a chalk crosshair at the focus
 *   ruler    a chalk ruler in degrees with ticks
 *   plate    a round glass plate with gold dots moving by dz/dt = (k + i Omega) z (or about an off-centre point), and the
 *            wax strip of the log-polar map with the same dots at (ln r, theta) and iron arrows computed by H.toCortex
 *   vanes    brass vanes on posts, each arm pointing along its preferred cortical direction, gold gauges of their votes
 *   ridge    the steering ridge laid round a walker: sand along an arc indexed by direction, its chalk profile, a glass marble
 * Slates, floor and text come from station c09's kit (./c09-kit.js).
 */
import { floor, slate, FLOOR_Y, set, lab, win, at, every, clamp, clamp01, mix, hash, txt, ease, textWidth } from './c09-kit.js';
import * as V from './c13-values.js';

export { floor, slate, FLOOR_Y, set, lab, win, at, every, clamp, clamp01, mix, hash, txt, ease, textWidth };
export const FY = FLOOR_Y + 0.04;
/** A label's alpha over several caption spans [a, b): it fades in just after a and out just before b (b = Infinity: to the end). */
export const spans = (l, ...ws) => Math.max(0, ...ws.map(([a, b]) => win(l, a + 0.2, a + 0.8, b - 0.4, b)));
// ---- standing pieces (the repair: every object stands on the floor or on something that does) ------------------------------
import { easel, plinth, rod, slateUp, ownSet, phonedAt, FT } from './c12-kit.js';
export { easel, plinth, rod, slateUp, ownSet, phonedAt, FT };
/** A wooden trestle bench: a plank whose upper face is at topY, from x0 to x1, depth d, on two legs at its ends. */
export function bench(id, { x, topY, z, d = 0.36, from, to }) {
  const [x0, x1] = x; const s = sh(from, to); const wood = { material: 'wood', channel: 1 };
  return [
    { id: `${id}-plank`, kind: 'slab', ...wood, pos: [(x0 + x1) / 2, topY - 0.025, z], size: [x1 - x0, 0.05, d], g: 40, ...s },
    ...[x0 + 0.12, x1 - 0.12].flatMap((px, i) => [
      { id: `${id}-leg${'LR'[i]}`, kind: 'bar', ...wood, a: [px, FT, z], b: [px, topY - 0.05, z], thick: 0.04, g: 14, ...s },
      { id: `${id}-foot${'LR'[i]}`, kind: 'slab', ...wood, pos: [px, FT + 0.025, z], size: [0.1, 0.05, d], g: 10, ...s },
    ]),
  ];
}
const sh = (from, to, alpha) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) });
const frac = (x) => x - Math.floor(x);

// ================================================ snow ======================================================================
export const ZFAR = 24; export const ZNEAR = 1.2;
/**
 * Flake j at time t: a world point that started at depth ZFAR with image offset delta from the focus and has moved toward the
 * eye for s seconds. x = x0 + dx ZFAR/Z - omega s (- fall s for y): the exact projection plus a depth-free eye drift.
 * @returns {{ x: number, y: number, Z: number }} image coordinates (unit focal length) and depth
 */
export function flakeAt(j, t, { x0 = 0, y0 = 0, omega = 0, fall = 0, Tz = V.TZ, spread = 0.03 } = {}) {
  const L = ZFAR - ZNEAR; const p = frac(hash(j, 11) + (t * Tz) / L); const Z = ZFAR - p * L; const s = (p * L) / Tz;
  const r = spread * Math.sqrt(hash(j, 13)); const a = hash(j, 17) * Math.PI * 2;
  return { x: x0 + r * Math.cos(a) * (ZFAR / Z) - omega * s, y: y0 + r * Math.sin(a) * (ZFAR / Z) - fall * s, Z };
}

/** The windscreen: image (x, y) maps to c + S (x, y); points outside |x| <= w, |y| <= h are not drawn. */
export const screenMap = (c, S) => (x, y, dz = 0) => [c[0] + S * x, c[1] + S * y, c[2] + dz];

/** Snow in the windscreen: two ice bodies (near flakes big, far flakes small), and optionally their chalk streaks. */
export function snow(id, t, o, { c, S, w = 0.5, h = 0.32, n = 140, streaks = true, from, to, alpha } = {}) {
  const map = screenMap(c, S); const near = []; const far = []; const paths = [];
  for (let j = 0; j < n; j += 1) {
    const f = flakeAt(j, t, o); if (Math.abs(f.x) > w || Math.abs(f.y) > h) continue;
    (f.Z < 7 ? near : far).push(map(f.x, f.y, 0.02));
    if (streaks && f.Z < 12) {
      const b = flakeAt(j, t - 0.35, o);
      if (b.Z > f.Z && Math.abs(b.x) <= w && Math.abs(b.y) <= h) paths.push([map(b.x, b.y, 0.02), map(f.x, f.y, 0.02)]);
    }
  }
  const out = [];
  if (near.length) out.push({ id: `${id}-near`, kind: 'spheres', material: 'ice', channel: 2, radius: 0.055, points: near, g: 120, ...sh(from, to, alpha) });
  if (far.length) out.push({ id: `${id}-far`, kind: 'spheres', material: 'ice', channel: 2, radius: 0.028, points: far, g: 60, ...sh(from, to, alpha) });
  if (paths.length) out.push({ id: `${id}-st`, kind: 'tubes', material: 'chalk', channel: 3, paths, thick: 0.01, straight: true, g: 60, ...sh(from, to, alpha) });
  return out;
}

/** Snow grains filling a headlight cone in front of the windscreen (grains only: snow stays snow). */
export const snowfall = (id, c, size, { g = 520, from, to } = {}) => ({ id, kind: 'cloud', material: 'snow', body: false, g, k: 1.1, ...sh(from, to),
  points: (j) => [c[0] + (hash(j, 21) - 0.5) * size[0], c[1] + (hash(j, 23) - 0.5) * size[1], c[2] + (hash(j, 29) - 0.5) * size[2]] });

/** A glass windscreen with an iron frame. */
export function screen(id, c, S, { w = 0.5, h = 0.32, from, to } = {}) {
  const W = 2 * w * S + 0.2; const Hh = 2 * h * S + 0.2;
  const corners = [[-W / 2, -Hh / 2], [W / 2, -Hh / 2], [W / 2, Hh / 2], [-W / 2, Hh / 2], [-W / 2, -Hh / 2]].map(([x, y]) => [c[0] + x, c[1] + y, c[2]]);
  return [
    { id: `${id}-gl`, kind: 'slab', material: 'stone', channel: 1, tint: '#111827', pos: [c[0], c[1], c[2] - 0.08], size: [W, Hh, 0.03], g: 120, k: 0.3, ...sh(from, to) },
    { id: `${id}-fr`, kind: 'tubes', material: 'iron', channel: 1, paths: [corners], thick: 0.04, straight: true, g: 90, ...sh(from, to) },
    // two iron posts on flat feet carry the frame's lower corners
    ...[-1, 1].flatMap((k) => rod(`${id}-post${k < 0 ? 'L' : 'R'}`, [c[0] + k * (W / 2 - 0.25), c[1] - Hh / 2 - 0.03, c[2]], { thick: 0.045, ...sh(from, to) })),
  ];
}

/** A chalk crosshair at image point (x, y). */
export const crosshair = (id, map, x, y, { r = 0.045, from, to, alpha } = {}) => ({ id, kind: 'tubes', material: 'chalk', channel: 3,
  paths: [[map(x - r, y, 0.04), map(x + r, y, 0.04)], [map(x, y - r, 0.04), map(x, y + r, 0.04)]], thick: 0.022, straight: true, g: 40, ...sh(from, to, alpha) });

/** Back-extensions: chalk lines from flakes j (at time t) through the focus and a little beyond. */
export function backLines(id, t, o, js, map, { from, to, alpha } = {}) {
  const paths = js.map((j) => { const f = flakeAt(j, t, o); const dx = f.x - (o.x0 ?? 0); const dy = f.y - (o.y0 ?? 0); return [map(f.x, f.y, 0.03), map((o.x0 ?? 0) - 0.25 * dx, (o.y0 ?? 0) - 0.25 * dy, 0.03)]; });
  return { id, kind: 'tubes', material: 'chalk', channel: 3, paths, thick: 0.008, straight: true, g: 40, ...sh(from, to, alpha) };
}

/** A chalk ruler along x at y, degrees scaled by k, with ticks at the given degrees. */
export function ruler(id, c, k, ticks, { span = 12, from, to, alpha, tickH = 0.22 } = {}) {
  const base = { id: `${id}-r`, kind: 'bar', material: 'chalk', channel: 2, a: [c[0] - 0.4 * k, c[1], c[2]], b: [c[0] + span * k, c[1], c[2]], thick: 0.02, g: 40, ...sh(from, to, alpha) };
  const marks = Array.from({ length: span + 1 }, (_, d) => [[c[0] + d * k, c[1], c[2]], [c[0] + d * k, c[1] + (d % 5 === 0 ? 0.08 : 0.04), c[2]]]);
  return [base,
    { id: `${id}-m`, kind: 'tubes', material: 'chalk', channel: 2, paths: marks, thick: 0.008, straight: true, g: 40, ...sh(from, to, alpha) },
    ...(ticks.length ? [{ id: `${id}-t`, kind: 'tubes', material: 'chalk', channel: 3, paths: ticks.map((d) => [[c[0] + d * k, c[1] - 0.02, c[2] + 0.02], [c[0] + d * k, c[1] + tickH, c[2] + 0.02]]), thick: 0.02, straight: true, g: 40, ...sh(from, to, alpha) }] : []),
  ];
}

// ================================================ the plate and the wax strip =================================================
export const R_IN = 0.15; export const R_OUT = 1.25;
const RHO0 = Math.log(R_IN); const RHO1 = Math.log(R_OUT);
/**
 * Dot j of a centred flow dz/dt = (k + i Omega) z at time t: z = z_j e^((k + i Omega) tau), tau its age; it is reborn at
 * R_IN when it leaves R_OUT (k > 0), so the flow on the plate is exact at every frame.
 */
export function dotAt(j, t, { k, Omega }) {
  const L = RHO1 - RHO0; const th0 = hash(j, 31) * Math.PI * 2;
  if (k > 1e-9) { const p = frac(hash(j, 37) + (t * k) / L); const rho = RHO0 + p * L; const tau = (p * L) / k; return { rho, th: th0 + Omega * tau }; }
  return { rho: RHO0 + hash(j, 37) * L, th: th0 + Omega * t };
}
/** Dot j of an expansion about z0 (real) at time t: z = z0 + (zj - z0) e^(k tau), reborn when it leaves the plate. */
export function offDotAt(j, t, { k, z0 }) {
  const a = hash(j, 41) * Math.PI * 2; const r0 = 0.06 + 0.05 * hash(j, 43); const life = Math.log(1.5 / r0) / k;
  const tau = frac(hash(j, 47) + t / life) * life; const r = r0 * Math.exp(k * tau);
  const x = z0 + r * Math.cos(a); const y = r * Math.sin(a); return { x, y, rho: Math.log(Math.hypot(x, y)), th: Math.atan2(y, x) };
}
/** Map the strip: rho to x over width W, theta (wrapped to -pi..pi) to y over height Hh, centred at c. */
export const stripMap = (c, W, Hh) => (rho, th) => { const tw = Math.atan2(Math.sin(th), Math.cos(th)); return [c[0] + ((rho - RHO0) / (RHO1 - RHO0) - 0.5) * W, c[1] + (tw / (2 * Math.PI)) * Hh, c[2]]; };

/** Iron arrows on the strip: the cortical velocity H.toCortex at retinal points of a grid, drawn as short shafts with heads. */
export function arrows(id, cMap, field, { len = 0.28, from, to, alpha } = {}) {
  const paths = [];
  for (const r of [0.22, 0.45, 0.85]) for (let a = -150; a <= 180; a += 60) {
    const z = [r * Math.cos(a * V.DEG), r * Math.sin(a * V.DEG)]; const w = field(z); const m = Math.hypot(...w); if (m < 1e-9) continue;
    const u = [w[0] / m, w[1] / m]; const p = cMap(Math.log(r), a * V.DEG); const q = [p[0] + u[0] * len, p[1] + u[1] * len, p[2] + 0.04];
    const back = (s) => [q[0] - len * 0.35 * (u[0] * Math.cos(s) - u[1] * Math.sin(s)), q[1] - len * 0.35 * (u[0] * Math.sin(s) + u[1] * Math.cos(s)), q[2]];
    paths.push([[p[0], p[1], p[2] + 0.04], q], [back(0.5), q, back(-0.5)]);
  }
  return { id, kind: 'tubes', material: 'iron', channel: 3, paths, thick: 0.014, straight: true, g: 80, ...sh(from, to, alpha) };
}

// ================================================ vanes =====================================================================
/** A brass vane on a post at base: its arm points along the cortical direction prefDeg (0 right, 90 up), its gauge is the vote. */
export function brassVane(id, base, prefDeg, vote, { post = 1.0, len = 0.42, gscale = 1.1, from, to } = {}) {
  const top = [base[0], base[1] + post, base[2]]; const u = [Math.cos(prefDeg * V.DEG), Math.sin(prefDeg * V.DEG), 0];
  const tip = top.map((v, d) => v + u[d] * len); const tail = top.map((v, d) => v - u[d] * len * 0.5);
  return [
    { id: `${id}-p`, kind: 'bar', material: 'brass', channel: 1, a: base, b: top, thick: 0.03, g: 24, ...sh(from, to) },
    { id: `${id}-a`, kind: 'bar', material: 'brass', channel: 2, a: tail, b: tip, thick: 0.03, g: 30, ...sh(from, to) },
    { id: `${id}-f`, kind: 'disc', material: 'brass', channel: 2, pos: tail, radius: 0.09, thick: 0.02, g: 20, ...sh(from, to) },
    { id: `${id}-g`, kind: 'bar', material: 'gold', channel: 3, a: [base[0] + 0.16, base[1], base[2] + 0.12], b: [base[0] + 0.16, base[1] + Math.max(0.02, vote * gscale), base[2] + 0.12], thick: 0.05, g: 24, ...sh(from, to) },
  ];
}
/** A heap of sand of height h at base (grains only). */
export const heap = (id, pos, h, { r = 0.24, g = 110, from, to } = {}) => ({ id, kind: 'cloud', material: 'sand', body: false, g, k: 1, ...sh(from, to),
  points: (j) => { const u = Math.sqrt(hash(j, 3)); const a = hash(j, 5) * Math.PI * 2; return [pos[0] + r * u * Math.cos(a), pos[1] + Math.max(0.02, h) * (1 - u) * hash(j, 7) ** 0.3, pos[2] + r * u * Math.sin(a) * 0.6]; } });

// ================================================ the steering ridge ==========================================================
/** A direction phi (deg, right positive) on the floor at radius r about the walker c (forward is -z). */
export const onFloor = (c, phi, r, y = 0) => [c[0] + r * Math.sin(phi * V.DEG), c[1] + y, c[2] - r * Math.cos(phi * V.DEG)];
export const PHI0 = -60; export const PHI1 = 80;
/** Sand along the arc with heights k S(phi) (grains). */
export function ridgeSand(id, c, R, input, { k = 0.55, g = 900, from, to } = {}) {
  const phis = Array.from({ length: 141 }, (_, i) => PHI0 + i); const S = V.profileAt(input, phis);
  return { id, kind: 'cloud', material: 'sand', body: false, g, k: 1, ...sh(from, to),
    points: (j) => { const u = hash(j, 51); const i = Math.min(140, Math.floor(u * 141)); const hgt = Math.max(0, S[i]) * k * hash(j, 53) ** 0.4; const rr = R + (hash(j, 57) - 0.5) * 0.36 * (1 - hgt / (k * 2.2)); return onFloor(c, phis[i] + (hash(j, 59) - 0.5), rr, hgt); } };
}
/** The chalk line along the ridge's crest and the glass marble on its highest point. */
export function ridgeCrest(id, c, R, input, { k = 0.55, from, to, alpha } = {}) {
  const phis = Array.from({ length: 71 }, (_, i) => PHI0 + 2 * i); const S = V.profileAt(input, phis);
  const path = phis.map((p, i) => onFloor(c, p, R, Math.max(0, S[i]) * k + 0.04));
  const st = V.H.steer(input); const top = V.profileAt(input, [st.direction])[0];
  return [
    { id: `${id}-cr`, kind: 'tubes', material: 'chalk', channel: 3, paths: [path], thick: 0.018, g: 80, ...sh(from, to, alpha) },
    { id: `${id}-mb`, kind: 'spheres', material: 'glass', channel: 3, radius: 0.13, points: [onFloor(c, st.direction, R, top * k + 0.17)], g: 30, ...sh(from, to, alpha) },
  ];
}
/** The walker (a stone post with an arrow toward heading) and the trajectory thread toward a direction. */
export function walker(id, c, heading, { from, to } = {}) {
  return [
    { id: `${id}-b`, kind: 'bar', material: 'stone', channel: 1, a: [c[0], c[1], c[2]], b: [c[0], c[1] + 0.7, c[2]], thick: 0.09, g: 30, ...sh(from, to) },
    { id: `${id}-h`, kind: 'bar', material: 'brass', channel: 2, a: onFloor(c, heading, 0.05, 0.08), b: onFloor(c, heading, 1.1, 0.08), thick: 0.035, g: 30, ...sh(from, to) },
  ];
}
