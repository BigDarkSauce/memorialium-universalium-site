/**
 * Film rf24 (book cmrbf): its first six scenes as sets for the shared dive kit (lighthouses, drift, yoked, path, measured, place).
 * The lighthouses stand 6.5 cm apart to scale and the buoy at the scene's distance, so the brass arc where the beams cross reads
 * the computed vergence; the garden's path is the Vieth-Müller circle to scale and every lantern on it subtends the same angle;
 * the board plots the same values. Slates carry the derivations, one line a caption.
 */
import { set, lab, win, floor, txt, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, planMap, beam, lighthouse, buoy, sea, arcOn, post, ringPath, lamp, EYE_TINT, BEAM_TINT } from './rf24-kit.js';
import { slate } from './rf07-sets.js';
import { beatOf } from './rf14-sets.js';
import { say, gold, boardLab, objLab } from './rf23-sets.js';
import { T4, T5, T6 } from './rf24-play.js';
import * as V from './rf24-values.js';

/** The slate stands where rf23's does, its right edge inside the closer frame. */
export const SL = [2.85, -0.35, -0.2];
const fmt = V.fmt; const I = V.I; const B = V.B;
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
const ease = (u) => { const v = cl(u, 0, 1); return v * v * (3 - 2 * v); };
export { say, gold, boardLab, objLab };
/** Words above the objects, tilted back to face the high camera (rows 0 and 1, gold then chalk). */
export const sayT = (id, s, k, o = {}) => ({ ...txt(id, s, [o.x ?? -5.6, (o.y ?? TOP + 2.05) - 0.146 * k, (o.z ?? -0.3) + 0.136 * k], { h: o.h ?? 0.17, ink: k ? 'chalk' : 'gold', align: 'left' }), rot: [-0.75, 0, 0] });

// ================================================ the shore: lighthouses and a buoy, to scale ==================================
/** The shore's plan: eyes' midpoint at x −5.5 looking along +x, 10 floor units a metre (the lighthouses 0.65 apart). */
export const SHORE = planMap(-5.1, 9, 1);
export const LH_H = 0.9;
const lhs = (id, o = {}) => ['left', 'right'].map((e) => { const p = SHORE.at(e === 'left' ? -I / 2 : I / 2, 0); return lighthouse(`${id}-${e[0]}`, p[0], p[2], LH_H, { band: EYE_TINT[e], ...o }); });
/** The buoy's distance (m) at moment l of a scene of the shore. */
export function buoyZ(sid, l) {
  if (sid === 'lighthouses') { const b = beatOf(l, T5); return b <= 2 ? 0.25 : b === 3 ? 0.25 + 0.25 * ease((l - T5[3] - 0.3) / 1.1) : 0.5; }
  if (sid === 'drift') { const b = beatOf(l, T5); return b === 1 ? 0.5 + 0.01 * ease((l - T5[1] - 0.8) / 0.8) : 0.5; }
  return 0.4;
}
/** The shore at buoy distance Z (m), the beams crossing there, the arc reading the angle, and the angle (degrees). */
export function shore(id, Z, l, o = {}) {
  const L = lhs(id); const bz = SHORE.at(o.lat ?? 0, Z, 0); const y = L[0].lamp[1]; const tip = [bz[0], y, bz[2]];
  const v = B.vergence(I, Z); const dirs = L.map((h) => { const t = Math.atan2(h.lamp[2] - tip[2], h.lamp[0] - tip[0]); return t < 0 ? t + 2 * Math.PI : t; });
  return {
    v, tip,
    pieces: [
      ...sea(`${id}-sea`, -2.55, 0, 1.9), ...L.flatMap((h) => h.pieces), ...buoy(`${id}-by`, bz[0], bz[2], y),
      ...L.flatMap((h, k) => beam(`${id}-bm${k}`, h.lamp, tip, l, { tint: k ? EYE_TINT.right : EYE_TINT.left, cone: 0.07, n: 70 })),
      arcOn(`${id}-arc`, [tip[0], y, tip[2]], Math.min(...dirs), Math.max(...dirs), 0.32, { thick: 0.012 }),
      { ...txt(`${id}-read`, `${fmt(v, 2)}°`, [tip[0] - 0.75, y + 0.05, tip[2] + 0.45], { h: 0.2, ink: 'gold', align: 'center' }), rot: [-0.75, 0, 0] },
    ],
  };
}
// ================================================ lighthouses: vergence ======================================================
const lighthousesSet = set('lh', (l) => {
  const b = beatOf(l, T5); const Z = buoyZ('lighthouses', l); const S = shore('lh-s', Z, l);
  return [
    floor('lh-floor'), ...S.pieces, ...(l >= T5[1] && l < T5[3] ? halfTriangle('lh-ht', S) : []),
    sayT('lh-r0', `buoy ${fmt(Z, 2)} m: beams cross at ${fmt(S.v, 2)}°`, 0, { x: -4.9, h: 0.185 }),
    sayT('lh-r1', b >= 4 ? `2 m: ${V.VERG.deg[3]}°;  6 m: ${V.VERG.deg[4]}°` : 'eyes 6.5 cm apart, to scale', 1, { x: -4.9, h: 0.185 }),
    ...slate('lh-pf', l, T5, [[0, 'eyes (∓I/2, 0); F at (0, Z)'], [1, 'half angle: legs I/2 and Z'], [2, 'tan(v/2) = (I/2)/Z'], [2, 'v = 2 atan(I/2Z)'], [3, `0.25, 0.5, 1 m: ${V.VERG.deg.slice(0, 3).join(', ')}°`], [4, `2, 6 m: ${V.VERG.deg.slice(3).join(', ')}°;  v ≈ I/Z`]], { h: 0.165, pos: SL }),
  ];
}, (l) => [
  lab('lh', 'two lighthouses: the eyes', [SHORE.x0 + 0.8, TOP + LH_H + 0.15, 0.0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('by', 'the buoy: both eyes fixate it', [SHORE.at(0, buoyZ('lighthouses', l))[0] - 1.05, TOP + 0.08, 0.3], { tone: 'gold', size: 'xs', free: true, alpha: win(l, 10.9, 11.4, 17.6, 17.9) }),
]);
/** The half triangle: the midline from between the towers to the buoy, a right angle at its foot, I/2 and Z on the legs, v/2 at the buoy. */
export function halfTriangle(id, S) {
  const y = S.tip[1]; const x0 = SHORE.x0; const foot = [x0, y, 0]; const eyeR = [x0, y, SHORE.k * (I / 2)]; const m = 0.09;
  const word = (k, s, p) => ({ ...txt(`${id}-${k}`, s, p, { h: 0.16, ink: 'gold', align: 'center' }), rot: [-0.75, 0, 0] });
  return [
    { id: `${id}-mid`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[foot, [S.tip[0] - 0.04, y, 0]], [foot, eyeR]], thick: 0.01, g: 40, float: 'chalk lines held across the beams\' plane' },
    { id: `${id}-sq`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[[x0 + m, y, 0], [x0 + m, y, m], [x0, y, m]]], thick: 0.008, g: 20, float: 'a right-angle mark at the midline\'s foot' },
    word('i', 'I/2', [x0 - 0.36, y - 0.2, SHORE.k * (I / 4) + 0.3]), word('z', 'Z', [(x0 + S.tip[0]) / 2, y + 0.05, -0.16]), word('v', 'v/2', [S.tip[0] - 0.62, y + 0.05, -0.18]),
  ];
}

// ================================================ drift: the derivative ======================================================
const driftSet = set('dr', (l) => {
  const b = beatOf(l, T5); const Z = buoyZ('drift', l); const S = shore('dr-s', Z, l);
  return [
    floor('dr-floor'), ...S.pieces,
    ...(b === 1 ? buoy('dr-ghost', SHORE.at(0, 0.5)[0], 0.0, S.tip[1], { alpha: 0.45 }).map((p) => ({ ...p, id: p.id })) : []),
    sayT('dr-r0', b === 1 ? `1 cm at 0.5 m: ${V.SENS.d05}′; exact ${V.SENS.e05}′` : b >= 2 ? `1 cm at 6 m: ${V.SENS.e6}′ = ${V.SENS.sec6}″` : `buoy ${fmt(Z, 3)} m: ${fmt(S.v, 3)}°`, 0, { x: -4.9, h: 0.185 }),
    sayT('dr-r1', b >= 3 ? `a good observer: ~${V.SENS.eta}″` : 'a centimetre turns the beams', 1, { x: -4.9, h: 0.185 }),
    ...slate('dr-pf', l, T5, [[0, 'v ≈ I/Z  ⇒  dv/dZ ≈ −I/Z²'], [1, `I·0.01/0.5² = ${V.SENS.d05}′`], [1, `exact difference: ${V.SENS.e05}′`], [2, `(6/0.5)² = ${V.SENS.ratio};  ${V.SENS.e6}′ at 6 m`], [3, 'posture: coarse;  images: ~10″'], [4, 'vergence near, disparity fine']], { h: 0.165, pos: SL }),
  ];
}, (l) => [objLab('ghost', 'pale: the buoy before the step', [-3.0, TOP + 0.05, 1.2], l, 4.4, 7.2, 'gold')]);

// ================================================ yoked: conjugate and vergence movements =====================================
/** The buoy's lateral place and distance in the yoked scene: sliding sideways (conjugate), then in and out (vergence). */
export function yokedAt(l) {
  const b = beatOf(l, T5);
  if (b === 0) return { lat: 0.06 * Math.sin(((l - T5[0]) / 3.4) * 2 * Math.PI), Z: 0.4 };
  if (b === 1) return { lat: 0, Z: 0.4 + 0.08 * Math.sin(((l - T5[1]) / 3.4) * 2 * Math.PI) };
  return { lat: 0, Z: 0.4 };
}
const yokedSet = set('yk', (l) => {
  const b = beatOf(l, T5); const p = yokedAt(l); const S = shore('yk-s', p.Z, l, { lat: p.lat });
  return [
    floor('yk-floor'), ...S.pieces,
    sayT('yk-r0', b === 0 ? 'both beams swing alike: conjugate' : b === 1 ? 'opposite turns: vergence' : `door ${V.FINGER.door}°, finger ${V.FINGER.finger}°`, 0, { x: -4.9, h: 0.185 }),
    sayT('yk-r1', b >= 2 ? `finger ${V.FINGER.disp}° off: double` : `crossing at ${fmt(S.v, 2)}°`, 1, { x: -4.9, h: 0.185 }),
    ...slate('yk-pf', l, T5, [[0, 'conjugate: same turn, both eyes'], [1, 'vergence: opposite turns'], [2, `v(0.2 m) − v(3 m) = ${V.FINGER.disp}°`], [3, 'strabismus: many cells lost'], [4, 'fixation: disparity zero']], { h: 0.165, pos: SL }),
  ];
});

// ================================================ the garden: the horopter to scale =============================================
/** The garden's plan: eyes' midpoint at x −5.3 looking along +x, 3.3 floor units a metre; fixation 1 m. */
export const GARDEN = planMap(-5.6, 3.3, 1);
export const FIX = 1;
export const H1 = B.horopter(I, FIX);
export const centreW = () => GARDEN.at(0, H1.centre[1]);
/** The arc points the garden's lanterns stand on (four of the proof's 20, and the fixation point). */
export const ARC_SHOWN = Object.freeze([V.ARC[0], V.ARC[6], V.ARC[13], V.ARC[19]]);
const posts = (id) => ['left', 'right'].map((e) => { const p = GARDEN.at(e === 'left' ? -I / 2 : I / 2, 0); return post(`${id}-${e[0]}`, p[0], p[2], 0.28, { tint: e === 'left' ? '#e2b8a8' : '#a8d8cc' }); });
const eyeW = (e, h) => GARDEN.at(e === 'left' ? -I / 2 : I / 2, 0, h);
const chalkFloor = (id, paths, o = {}) => ({ id, kind: 'tubes', material: o.material ?? 'chalk', channel: 1, tint: o.tint, straight: true, paths, thick: o.thick ?? 0.012, g: 30 * paths.length + 20, float: 'chalk drawn on the floor', ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
/** The garden: path, posts, lanterns at plan points pts ([lat, depth]); beams from both posts to the lit one. */
export function garden(id, l, pts, o = {}) {
  const c = centreW(); const R = GARDEN.k * H1.radius; const lamps = pts.map((p, k) => lamp(`${id}-ln${k}`, ...(() => { const w = GARDEN.at(p[0], p[1]); return [w[0], w[2]]; })(), 0.38));
  const lit = o.lit ?? -1; const out = [ringPath(`${id}-path`, c[0], c[2], R), ...posts(id), ...lamps.flatMap((L) => L.pieces)];
  if (lit >= 0) { const f = lamps[lit].flame; out.push(...['left', 'right'].flatMap((e) => beam(`${id}-bm${e[0]}`, eyeW(e, 0.31), f, l, { tint: EYE_TINT[e], n: 60, thick: 0.009 }))); }
  return { pieces: out, flames: lamps.map((L) => L.flame) };
}
const FIXPT = [0, FIX];

// ================================================ path: the inscribed angle ======================================================
/** The board's own circle for the proof: a wide chord, so the angles are big enough to see. */
const BC = { cx: 0.5, cy: 1.05, r: 0.72, A: (200 * Math.PI) / 180, Bv: (340 * Math.PI) / 180 };
const bcPt = (a) => [BC.cx + (BC.r * Math.cos(a)) / 2, BC.cy + BC.r * Math.sin(a)];
export const proofP = (l) => (70 + 40 * Math.sin((l / 6) * Math.PI)) * Math.PI / 180;
const angleAt = (p, a, b) => { const u = [a[0] - p[0], a[1] - p[1]]; const v = [b[0] - p[0], b[1] - p[1]]; return Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))); };
/** The proof diagram's angles at P (APB) and at O (AOB), in degrees, in the board's true proportions (x scaled by 2 on the face). */
export function proofAngles(l) { const P = [Math.cos(proofP(l)), Math.sin(proofP(l))]; const A = [Math.cos(BC.A), Math.sin(BC.A)]; const Bp = [Math.cos(BC.Bv), Math.sin(BC.Bv)]; return { APB: (angleAt(P, A, Bp) * 180) / Math.PI, AOB: (angleAt([0, 0], A, Bp) * 180) / Math.PI }; }
/** The angle (degrees) between the floor plan's lines from point P to the two eyes' posts: the angle the drawn beams make at P. */
export const planAngle = (P) => { const u = ['left', 'right'].map((e) => { const q = eyeW(e, 0); return [q[0] - P[0], q[2] - P[2]]; }); return (Math.acos((u[0][0] * u[1][0] + u[0][1] * u[1][1]) / (Math.hypot(...u[0]) * Math.hypot(...u[1]))) * 180) / Math.PI; };
/** Which lantern the path scene lights at moment l (0 to 3 on the arc, 4 the fixated one). */
export const pathLit = (l) => { const b = beatOf(l, T6); return b >= 3 ? Math.floor((l - T6[3]) / 1.4) % 4 : 4; };
const pathSet = set('pa', (l) => {
  const b = beatOf(l, T6); const lit = pathLit(l); const G = garden('pa-g', l, [...ARC_SHOWN, FIXPT], { lit }); const floorAng = planAngle(G.flames[lit]);
  const c = centreW(); const P = GARDEN.at(...ARC_SHOWN[1]);
  const ang = proofAngles(l); const p = bcPt(proofP(l)); const A = bcPt(BC.A); const Bq = bcPt(BC.Bv); const O = [BC.cx, BC.cy];
  return [
    floor('pa-floor'), ...G.pieces,
    ...(b >= 2 && b <= 3 ? [chalkFloor('pa-rad', [[c, eyeW('left', 0.006)], [c, eyeW('right', 0.006)], [c, [P[0], TOP + 0.006, P[2]]]].map((s) => s.map((q) => [q[0], TOP + 0.008, q[2]])))] : []),
    ...plotBoard('pa'), baseLine('pa-base'),
    curve('pa-circ', range(49).map((k) => bcPt((2 * Math.PI * k) / 48)), { thick: 0.008 }),
    curve('pa-tri', [[A, p, Bq]], { material: 'thread', tint: '#e0b04a', thick: 0.011, straight: true }),
    ...(b >= 2 ? [curve('pa-rad2', [[A, O, Bq], [O, p]], { thick: 0.008, straight: true })] : []),
    sayT('pa-r0', b === 2 ? `APB ${fmt(ang.APB, 2)}°, AOB/2 ${fmt(ang.AOB / 2, 2)}°` : b >= 3 ? `lit lantern: ${fmt(floorAng, 4)}° at the posts` : 'path: through both posts and F', 0, { h: 0.2 }),
    sayT('pa-r1', b >= 5 ? `every lantern: ${V.ARCV.deg}°` : b >= 3 ? 'beams from the lit lantern' : 'posts 6.5 cm apart, to scale', 1, { h: 0.2 }),
    ...slate('pa-pf', l, T6, [[0, 'horopter: zero disparity'], [1, 'match = equal angle from fovea'], [2, 'OP = OB  ⇒  ∠OPB = ∠OBP = x'], [2, 'exterior angle at O: 2x'], [3, '∠APB = ½∠AOB, any P on the arc'], [4, `c = (Z² − I²/4)/2Z = ${V.HOR.c}`], [5, `R = Z − c = ${V.HOR.r};  20/20 at ${V.ARCV.deg}°`]], { h: 0.165, pos: SL }),
  ];
}, (l) => [
  objLab('pa', 'the stone path: the circle to scale, fixation 1 m', [-3.6, TOP + 0.05, 1.85], l, 1.0, 10.6),
  objLab('ps', 'two posts: the eyes', [-5.2, TOP + 0.05, -0.75], l, 4.4, 10.6, 'gold'),
  boardLab('d', 'gold: angle APB; chalk: radii OA, OB, OP', l, 7.6, 21.0),
]);

// ================================================ measured: flatter, crossed, uncrossed =========================================
/** The lantern stepped along the midline in the measured scene (m from the eyes). */
export function midlineZ(l) { const b = beatOf(l, T5); return b <= 1 ? 1 : b === 2 ? 1 - 0.1 * ease((l - T5[2] - 0.6) / 1.2) + 0.2 * ease((l - T5[2] - 2.0) / 1.2) : b === 3 ? (l - T5[3] < 1.7 ? 0.9 : 1.1) : 1; }
/** A flatter curve through the fixation point: a sketch only (the circle's sagitta halved), not measured data. */
const flatter = (avoid = []) => { const pts = range(41).map((k) => { const a = ((60 + (60 * k) / 40) * Math.PI) / 180; const x = H1.radius * Math.cos(a); const y = H1.centre[1] + H1.radius * Math.sin(a); const yf = FIX - 0.5 * (FIX - y); return GARDEN.at(x, yf, 0.008); });
  const paths = []; let cur = []; for (const p of pts) { if (avoid.some((q) => Math.hypot(p[0] - q[0], p[2] - q[2]) < 0.2)) { if (cur.length > 1) paths.push(cur); cur = []; } else cur.push(p); } if (cur.length > 1) paths.push(cur); return paths; };
const DX = (z) => 0.03 + (z - 0.8) / 0.53; const DY = (d) => 0.95 + d / 60;
const measuredSet = set('me', (l) => {
  const b = beatOf(l, T5); const z = midlineZ(l); const G = garden('me-g', l, [...ARC_SHOWN, [0, z]], { lit: 4 }); const d = B.disparityAt(I, FIX, z);
  return [
    floor('me-floor'), ...G.pieces,
    { ...chalkFloor('me-flat', flatter([...ARC_SHOWN, [0, z]].map((p) => GARDEN.at(p[0], p[1]))), { thick: 0.01 }), straight: false, smooth: 'a dashed sketch curve, smooth by design' },
    ...plotBoard('me'), baseLine('me-base'), curve('me-zero', [[0, DY(0)], [1, DY(0)]], { straight: true, thick: 0.006 }),
    curve('me-d', range(60).map((k) => { const zz = 0.8 + (0.5 * k) / 59; return [DX(zz), DY(B.disparityAt(I, FIX, zz))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 3 ? [gold('me-pts', [0.9, 1.1].map((zz) => bP(DX(zz), DY(B.disparityAt(I, FIX, zz)), 1, 0.05)), { r: 0.04 })] : []),
    sayT('me-r0', `midline ${fmt(z, 2)} m: ${d > 0.005 ? '+' : ''}${fmt(d, 2)}′`, 0, { h: 0.2 }),
    sayT('me-r1', d > 0.005 ? 'inside: crossed, nearer' : d < -0.005 ? 'outside: uncrossed, farther' : 'on the path: zero disparity', 1, { h: 0.2 }),
    ...slate('me-pf', l, T5, [[0, 'measured: flatter (Hering-Hillebrand)'], [1, 'assumed: equal spacing on both retinas'], [2, 'δ = angle at P − v;  δ > 0 crossed'], [3, `0.9 m: ${V.CROSS.nearDeg}° → +${V.CROSS.near}′`], [3, `1.1 m: ${V.CROSS.farDeg}° → ${V.CROSS.far}′`], [4, 'tuned near, zero and far cells']], { h: 0.165, pos: SL }),
  ];
}, (l) => [
  objLab('fl', 'chalk: a flatter curve, a sketch (not data)', [-3.6, TOP + 0.05, 1.85], l, 1.0, 7.2, 'gold'),
  boardLab('d', 'gold: signed disparity on the midline, 0.8 to 1.3 m', l, 7.6, 17.6),
]);

// ================================================ place: the hold ===============================================================
/** The three lanterns' lines from the eyes' midpoint, degrees off the midline (to the left negative), and the dials. */
export const RAYS = Object.freeze([-24, 9, 27]);
export const START = Object.freeze({ r0: 0.85, r1: 1.04, r2: 0.98 });
export const DIALS = Object.freeze(RAYS.map((a, k) => Object.freeze({ id: `r${k}`, label: `lantern ${k + 1}, ${Math.abs(a)}° ${a < 0 ? 'left' : 'right'}: distance`, min: 0.8, max: 1.05, step: 0.0001, unit: 'm' })));
const snap = (v, d) => Math.min(d.max, Math.max(d.min, Math.round(v / d.step) * d.step));
const rayPt = (a, r) => [r * Math.sin((a * Math.PI) / 180), r * Math.cos((a * Math.PI) / 180)];
/** Each lantern's place and signed disparity (arcmin) for a state of the dials (pure). */
export const readings = (state) => RAYS.map((a, k) => { const r = snap(state[`r${k}`] ?? START[`r${k}`], DIALS[k]); const p = rayPt(a, r); return { a, r, p, d: B.disparityAt(I, FIX, p), on: V.F.horopterOnRay(I, FIX, a) }; });
export const TOL = 0.1;
export function judge(state) {
  const m = readings(state); const off = m.filter((x) => Math.abs(x.d) >= TOL);
  if (!off.length) return { won: true, say: `All three on the horopter: ${m.map((x) => `${x.d >= 0 ? '+' : ''}${fmt(x.d, 3)}′`).join(', ')}.` };
  return { won: false, say: off.map((x) => `the ${Math.abs(x.a)}° lantern reads ${x.d >= 0 ? '+' : ''}${fmt(x.d, 2)}′: move it ${x.d > 0 ? 'out' : 'in'}`).join('; ') + '.' };
}
export const readout = (state) => readings(state).map((x, k) => `${k + 1}: ${fmt(x.r, 4)} m, ${x.d >= 0 ? '+' : ''}${fmt(x.d, 2)}′`).join(';  ');
export function holdLayout(state, l = 0) {
  const m = readings(state); const G = garden('pl-g', l, [...m.map((x) => x.p), FIXPT]);
  const rays = chalkFloor('pl-rays', m.map((x) => [GARDEN.at(0, 0, 0.008), GARDEN.at(...rayPt(x.a, 1.06), 0.008)]), { thick: 0.008 });
  return [
    floor('pl-floor'), ...G.pieces, rays,
    ...m.map((x, k) => { const w = GARDEN.at(...x.p); return { ...txt(`pl-d${k}`, `${x.d >= 0 ? '+' : ''}${fmt(x.d, 2)}′`, [w[0] - 0.3, TOP + 0.55, w[2] - 0.35], { h: 0.17, ink: Math.abs(x.d) < TOL ? 'gold' : 'chalk', align: 'right' }), rot: [-0.75, 0, 0] }; }),
  ];
}
const placeSet = set('pl', (l) => holdLayout(START, l));
export const HOLD = Object.freeze({
  id: 'place', start: START, dials: DIALS, title: 'Put it on the horopter',
  goal: 'Slide each lantern along its line until its disparity is within 0.1′ of zero.',
  judge, readout, layout: (state) => holdLayout(state),
  camera: Object.freeze({ pos: [-2.9, 3.0, 5.6], look: [-3.5, -1.6, 0.1], span: 5.6, phone: Object.freeze({ look: [-3.45, -1.6, 0.1], span: 4.1 }) }),
});

export const SETS1 = { lighthouses: lighthousesSet, drift: driftSet, yoked: yokedSet, path: pathSet, measured: measuredSet, place: placeSet };
void lab; void win; void T4; void BEAM_TINT;
