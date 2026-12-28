/**
 * Film rf08 (book cmrbf): its last seven scenes as sets for the shared dive kit (regions, fragile, lens, blind, tomodels,
 * share, coda). Each tray's sand is raked to the surface −½ xᵀ S x of its matrix's symmetric part (shown scaled), each marble
 * rides its computed solution, the trace-determinant board carries the computed (trace, det) of every tray, the lens stands
 * over the computed rest points and its small board draws the computed linear flow u′ = J u; the hold's wheels and paths
 * come from the computed contest of the two starts.
 */
import { set, lab, win, floor, txt, TOP, go, board, BZ, P, FL, head, tray, onSand, marble, raked, along, glassBowl, lens, hearth, mill, MILL, axes, field, pathOn, beads, nullclines, range } from './rf08-kit.js';
import { cisterns } from './rf03-kit.js';
import { slate, T4, T5 } from './rf07-sets.js';
import { row, clampT, PLB, millBoard, millAt } from './rf08-sets.js';
import * as V from './rf08-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ORBIT = 'an orbit traced on the glass curves';

const { R, L, Ph } = V; const F = V.fmt;
const top = (id, s, k = 0, o = {}) => txt(id, s, [o.x ?? -2.45, 0.98 + 0.24 * (1 - k), BZ + 0.15], { h: o.h ?? 0.15, ink: k ? 'chalk' : 'gold', align: 'left' });

// ================================================ regions: four trays, four portraits ======================================
const XS = [-5.05, -3.75, -2.45, -1.15]; const ZT = 0.75; const UT = 0.45;
const SURF = [(p) => 0.5 * p[0] * p[0] + p[1] * p[1] + 0, (p) => -0.5 * p[0] * p[0] + 0.5 * p[1] * p[1] + 0.7, (p) => 0.05 * (p[0] * p[0] + p[1] * p[1])];
const KS = [0.1, 0.15, 1.9];
const TRS = XS.slice(0, 3).map((cx, i) => Object.freeze({ cx, cz: ZT, u: UT, half: 1.15, k: KS[i], h: SURF[i] }));
const BOWL = glassBowl('rg-cen', [XS[3], ZT], 0.5, 0.17, UT);
export const PTD = { ox: -2.76, oy: -1.24, u: 0.34 };
const TD_LO = [-3.5, -1.2]; const TD_HI = [1.5, 2.6];
const parab = range(25).map((k) => { const T = -3.22 + (k / 24) * (1.5 + 3.22); return [T, (T * T) / 4]; });
function tdBoard(id, lit) {
  return [
    ...board(`${id}-bd`, -3.1, 3.0, 1.5),
    { id: `${id}-axes`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[P(PTD, [TD_LO[0], 0], 0.01), P(PTD, [TD_HI[0], 0], 0.01)], [P(PTD, [0, TD_LO[1]], 0.01), P(PTD, [0, TD_HI[1]], 0.01)]], thick: 0.008, g: 60 },
    { id: `${id}-par`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, paths: [parab.map((p) => P(PTD, p, 0.012))], thick: 0.009, g: 60 },
    txt(`${id}-tl`, 'trace', [P(PTD, [TD_HI[0], 0])[0] + 0.05, P(PTD, [0, 0])[1] - 0.05, BZ + 0.15], { h: 0.15, ink: 'chalk', align: 'left' }),
    txt(`${id}-dl`, 'det', [P(PTD, [0, 0])[0] + 0.05, P(PTD, [0, TD_HI[1]])[1] - 0.12, BZ + 0.15], { h: 0.15, ink: 'chalk', align: 'left' }),
    txt(`${id}-pl`, 'T² = 4D', [P(PTD, [-2.75, 0])[0], P(PTD, [0, 2.6])[1], BZ + 0.15], { h: 0.15, ink: 'chalk', align: 'left' }),
    ...V.PORTRAITS.map((p, i) => beads(`${id}-d${i}`, PTD, [[p.tr, p.det]], { material: lit === i ? 'gold' : 'brass', r: lit === i ? 0.06 : 0.04 })),
  ];
}
const RG_AT = [4.6, 8.6, 12.8, 17.0]; const RG_ORDER = [1, 0, 2, 3]; // saddle, node, focus, centre in caption order
/** A path kept inside its tray (a marble that leaves the sand is not drawn past the rim). */
const inBox = (pts) => { const out = []; for (const q of pts) { if (Math.abs(q[0]) > 1.08 || Math.abs(q[1]) > 1.08) break; out.push(q); } return out.length > 1 ? out : [pts[0], pts[0]]; };
const regionsSet = set('rg', (l) => {
  const lit = l < 4.4 ? -1 : l < 8.4 ? 1 : l < 12.6 ? 0 : l < 16.8 ? 2 : 3;
  const tOf = (i) => { const b = RG_AT[RG_ORDER.indexOf(i)]; return clampT((l - b) * (V.PORTRAITS[i].T / 3.6), 0, V.PORTRAITS[i].T); };
  return [
    floor('rg-floor'), ...tdBoard('rg-td', lit),
    ...TRS.flatMap((tr, i) => {
      const p = V.PORTRAITS[i]; const t = tOf(i);
      return [...tray(`rg-t${i}`, tr, { g: 360 }), raked(`rg-path${i}`, tr, inBox(R.upTo(p.run, Math.max(t, 0.02), 50)), { material: 'thread', tint: '#c8423a', channel: 3, thick: 0.009 }), marble(`rg-m${i}`, onSand(tr, inBox(R.upTo(p.run, Math.max(t, 0.02), 50)).at(-1)), { r: 0.055 })];
    }),
    ...BOWL.pieces,
    { id: 'rg-orbit', float: 'a path drawn on the glass', kind: 'tubes', smooth: SMOOTH_ORBIT, material: 'thread', channel: 3, tint: '#c8423a', paths: [R.upTo(V.PORTRAITS[3].run, Math.max(tOf(3), 0.02), 50).map((q) => BOWL.surf(q, 0.012))], thick: 0.009, g: 50 },
    marble('rg-m3', BOWL.surf(R.pointAt(V.PORTRAITS[3].run, tOf(3))), { r: 0.055 }),
    ...V.PORTRAITS.map((p, i) => head(`rg-n${i}`, p.id, XS[i] - 0.3, TOP + 0.3, { z: 0.02, h: 0.16, ink: lit === i ? 'gold' : 'chalk' })),
    ...slate('rg-pf', l, T5, [[0, 'λ² − T λ + D = (λ − λ₁)(λ − λ₂)'], [0, 'λ₁ + λ₂ = T,   λ₁ λ₂ = D'], [1, 'D < 0: opposite signs, saddle'], [2, 'D > 0, T² > 4D: node'], [2, 'stable if T < 0'], [3, 'T² < 4D: λ = T/2 ± i√(D − T²/4)'], [4, 'T = 0, D > 0: centre'], [4, `node (${V.TD.node.tr}, ${V.TD.node.det}), focus (${V.TD.focus.tr}, ${V.TD.focus.det})`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('groove', 'the spiral is drawn, not explained', [XS[2], TOP + 0.35, ZT + 0.75], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 16.4, 16.8) }),
]);

// ================================================ fragile: a spiral out, a centre undone ===================================
const DOME = Object.freeze({ cx: -4.55, cz: 0.55, u: 0.62, half: 1.15, k: 1.4, h: (p) => 0.2 - 0.1 * (p[0] * p[0] + p[1] * p[1]) + 0.15 });
const UF_SMALL = R.run(R.linear(V.UFOCUS), [0.15, 0], { dt: 0.02, T: 10 });
const BOWL2 = glassBowl('fg-cen', [-1.6, 0.55], 0.62, 0.2, 0.62);
const fragileSet = set('fg', (l) => {
  const tu = clampT((l - 0.8) * 1.3, 0, 10); const damped = l >= 12.6;
  const tc = clampT((l - 8.6) * 2.2, 0, 12.6); const td = clampT((l - 13.2) * 3.2, 0, 14);
  const run = damped ? V.DAMP_RUN : V.PORTRAITS[3].run; const tt = damped ? td : tc;
  return [
    floor('fg-floor'), ...tray('fg-dome', DOME, { g: 620 }),
    raked('fg-path', DOME, R.upTo(UF_SMALL, Math.max(tu, 0.02), 60), { material: 'thread', tint: '#c8423a', channel: 3, thick: 0.01 }),
    marble('fg-m', onSand(DOME, R.pointAt(UF_SMALL, tu))),
    ...BOWL2.pieces,
    { id: 'fg-orbit', float: 'a path drawn on the glass', kind: 'tubes', smooth: SMOOTH_ORBIT, material: 'thread', channel: 3, tint: damped ? '#d98a3a' : '#c8423a', paths: [R.upTo(run, Math.max(tt, 0.02), 60).map((q) => BOWL2.surf(q, 0.012))], thick: 0.01, g: 50 },
    marble('fg-m2', BOWL2.surf(R.pointAt(run, tt))),
    ...(damped ? [{ id: 'fg-pinch', kind: 'cloud', material: 'sand', body: false, g: 160, k: 1.1, points: (j) => { const u = ((j * 0.618034) % 1); const a = j * 2.4; return [-1.6 + 0.03 * Math.cos(a), TOP + 0.08 + 0.9 * u, 0.55 + 0.03 * Math.sin(a)]; } }] : []),
    head('fg-d0', l < 4.4 ? 'unstable focus' : `radius × ${V.UF.e2}`, -5.45, TOP + 1.0, { z: -0.5 }),
    ...(l >= 4.4 && l < 8.4 ? [head('fg-d1', 'from 0.15 to 1.108', -5.45, TOP + 0.78, { z: -0.5, ink: 'chalk' })] : []),
    head('fg-b0', damped ? `with sand: ${V.DAMP.type}` : 'trace 0: a centre', -2.55, TOP + 1.0, { z: -0.5 }),
    ...slate('fg-pf', l, T4, [[0, `[[0.2, −1], [1, 0.2]]: λ = 0.2 ± i`], [1, 'r(t) = exp(0.2 t)'], [1, `r(10) = e² = ${V.UF.e2}`], [1, 'a ceiling bends it into a cycle'], [2, 'centre: T = 0 exactly'], [2, 'T = −0.08: a stable focus'], [3, `r(14) = ${V.DAMP.r}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('pinch', 'a pinch of sand: the centre does not survive', [-1.6, TOP + 0.35, 1.35], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 16.6, 17) }),
]);

// ================================================ lens: a lens over the arrows =============================================
export const PLL = { ox: -3.05, oy: -1.55, u: 1.9 }; const HI = [1.1, 1.1];
export const PIN = { ox: -4.75, oy: -1.0, u: 0.55 };
const ringStarts = range(8).map((k) => { const a = (Math.PI / 4) * k + 0.3; return [1.15 * Math.cos(a), 1.15 * Math.sin(a)]; });
const clip = (pts) => { const out = []; for (const p of pts) { if (Math.abs(p[0]) > 1.2 || Math.abs(p[1]) > 1.2) break; out.push(p); } return out.length > 1 ? out : null; };
/** The linear flow u′ = J u from eight starts, forward and backward in time, kept inside the inset's box. */
const flowOf = (Jm) => {
  const fwd = ringStarts.map((s) => clip(R.run(R.linear(Jm), s, { dt: 0.05, T: 4 }).pts));
  const back = ringStarts.map((s) => clip(R.run(R.linear(Jm.map((r) => r.map((x) => -x))), L.scale(0.05, s), { dt: 0.05, T: 5 }).pts));
  return [...fwd, ...back].filter(Boolean);
};
const LIN = { s10: flowOf(V.EQ.share[1].J), sco: flowOf(V.EQ.share[3].J), cco: flowOf(V.EQ.choose[3].J), c10: flowOf(V.EQ.choose[1].J), circ: [0.4, 0.7, 1.0].map((r) => range(41).map((k) => [r * Math.cos((k / 40) * 2 * Math.PI), r * Math.sin((k / 40) * 2 * Math.PI)])) };
const eigLines = (Jm) => { const e = L.eig2(Jm); if (!e.real) return []; return e.vectors.filter(Boolean).map((v) => [L.scale(-1.15, v), L.scale(1.15, v)]); };
function inset(id, flows, Jm, o = {}) {
  return [
    ...board(`${id}-bd`, -4.75, 1.5, 1.5),
    ...(flows.length ? [{ id: `${id}-fl`, float: FL, kind: 'tubes', material: 'thread', channel: 3, tint: '#e0b04a', paths: flows.map((f) => f.map((p) => P(PIN, p, 0.016))), thick: 0.006, g: 120 }] : []),
    ...(Jm && eigLines(Jm).length ? [{ id: `${id}-ev`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: eigLines(Jm).map(([a, b]) => [P(PIN, a, 0.012), P(PIN, b, 0.012)]), thick: 0.008, g: 40 }] : []),
    { id: `${id}-o`, float: FL, kind: 'ring', material: 'brass', channel: 1, pos: P(PIN, [0, 0], 0.02), radius: 0.03, thick: 0.012, g: 10 },
    txt(`${id}-say`, o.say ?? '', [-5.45, -0.05, BZ + 0.15], { h: 0.13, ink: 'gold', align: 'left' }),
    ...(o.say2 ? [txt(`${id}-say2`, o.say2, [-5.45, -0.27, BZ + 0.15], { h: 0.13, ink: 'chalk', align: 'left' })] : []),
  ];
}
const LS = [[0, [1, 0], 'share', 's10'], [12.6, V.EQ.share[3].x, 'share', 'sco'], [16.8, V.EQ.choose[3].x, 'choose', 'cco'], [18.9, [1, 0], 'choose', 'c10']];
const lensSet = set('ln', (l) => {
  let i = 0; for (let k = 0; k < LS.length; k += 1) if (l >= LS[k][0]) i = k;
  const prev = LS[Math.max(0, i - 1)]; const cur = LS[i]; const u = i ? go(l, cur[0] + 0.1, 1.2) : 1;
  const at = [prev[1][0] + (cur[1][0] - prev[1][0]) * u, prev[1][1] + (cur[1][1] - prev[1][1]) * u];
  const a = cur[2] === 'share' ? V.A_SHARE : V.A_CHOOSE; const eq = V.EQ[cur[2]]; const e = eq[[1, 3, 3, 1][i]];
  const c = P(PLL, at, 0); const showLin = l >= 8.4 && u > 0.95;
  const say = { s10: `λ = ${V.JAC.s10e.join(', ')}`, sco: `λ = ${V.JAC.scoE.join(', ')}`, cco: `λ = ${V.JAC.ccoE.join(', ')}`, c10: 'λ = −1, −1' }[cur[3]];
  const say2 = { s10: V.JAC.s10t, sco: V.JAC.scoT, cco: V.JAC.ccoT, c10: V.JAC.c10T }[cur[3]];
  return [
    floor('ln-floor'), ...board('ln-bd', -2.0, 2.6), ...axes('ln-ax', PLL, [0, 0], HI, ['x', 'y'], { ax: [0.06, -0.14] }), // x beside the axis's end, clear of the lens rim at (1, 0)
    field('ln-fd', PLL, Ph.competition(a), [0, 0], HI), ...nullclines('ln-nc', PLL, a), beads('ln-eq', PLL, eq.map((q) => q.x)),
    ...lens('ln-lens', [c[0], c[1], 0.45]),
    ...inset('ln-in', showLin ? LIN[cur[3]] : [], showLin ? e.J : null, { say: showLin ? say : 'the lens view', say2: showLin ? say2 : '' }),
    top('ln-t0', l < 4.4 ? 'x = x* + u,  u small' : l < 8.4 ? 'u′ ≈ J u' : `a = ${F(a, a === 2 ? 0 : 1)}, lens at (${F(at[0], 3)}, ${F(at[1], 3)})`, 0, { x: -3.2 }),
    ...slate('ln-pf', l, T5, [[0, 'f(x* + u) ≈ f(x*) + fₓ u₁ + fᵧ u₂'], [0, 'f(x*) = 0 at a rest point'], [1, 'J = [[fₓ, fᵧ], [gₓ, gᵧ]] at x*'], [1, 'J = [[1 − 2x − ay, −ax],'], [1, '     [−ay, 1 − 2y − ax]]'], [2, `a = 0.5, (1, 0): ${V.JAC.s10}`], [3, `(0.667, 0.667): ${V.JAC.scoE.join(', ')}`], [4, `a = 2, (1, 0): ${V.JAC.c10}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('mag', 'inside the lens the flow looks linear', [-4.75, -1.85, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
]);

// ================================================ blind: what the lens cannot see ===========================================
const PP = [{ ox: -2.65, oy: -0.55, u: 0.5 }, { ox: -1.35, oy: -0.55, u: 0.5 }];
const blindSet = set('bl', (l) => {
  const tp = l < 12.6 ? 0 : clampT((l - 12.9) * 0.6, 0, 1.6); const t0 = Math.min(tp * 3.75, 6);
  const look = l < 4.4 ? -1 : l < 12.6 ? 0 : -1; const lc = look === 0 ? P(PP[0], [0, 0], 0) : [-2.0, -1.15, 0];
  return [
    floor('bl-floor'), ...board('bl-bd', -2.0, 2.6),
    ...PP.flatMap((pl, i) => [
      { id: `bl-ax${i}`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[P(pl, [-1.15, 0], 0.01), P(pl, [1.15, 0], 0.01)], [P(pl, [0, -1.15], 0.01), P(pl, [0, 1.15], 0.01)]], thick: 0.007, g: 40 },
      pathOn(`bl-p${i}`, pl, R.upTo(V.POLAR_RUNS[i], i ? Math.max(tp, 0.02) : Math.max(t0, 0.02), 70), { tint: i ? '#d98a3a' : '#e0b04a', thick: 0.016 }),
      { id: `bl-m${i}`, float: 'a glass bead marking the state on the board', kind: 'spheres', material: 'glass', channel: 2, tint: '#bfe8ff', points: [P(pl, R.pointAt(V.POLAR_RUNS[i], i ? tp : t0), 0.04)], radius: 0.045, g: 30 },
      txt(`bl-mu${i}`, i ? 'μ = +1' : 'μ = −1', [pl.ox - 0.25, pl.oy + 0.7, BZ + 0.15], { h: 0.13, ink: 'gold', align: 'left' }),
    ]),
    ...lens('bl-lens', [lc[0], lc[1], 0.45]),
    ...inset('bl-in', l >= 4.4 && l < 12.6 ? LIN.circ : [], null, { say: l >= 4.4 && l < 12.6 ? 'circles for' : 'the lens view', say2: l >= 4.4 && l < 12.6 ? 'both μ' : '' }),
    top('bl-t0', l < 4.4 ? 'hyperbolic: no eigenvalue on the axis' : l < 8.4 ? 'J at 0 = [[0, −1], [1, 0]]' : l < 12.6 ? 'r′ = μ r³' : l < 16.8 ? `r(1): ${V.POLAR_RK[0]} and ${V.POLAR_RK[1]}` : `error at 0.4: ${V.LINERR_S[4]}`, 0, { x: -3.2 }),
    ...slate('bl-pf', l, T5, [[0, 'no Re λ = 0 ⇒ the flow near x*'], [0, 'is a deformed copy of u′ = J u'], [1, 'x′ = −y + μ x r²,  y′ = x + μ y r²'], [2, 'r r′ = x x′ + y y′ = μ r⁴'], [2, 'r′ = μ r³,  1/r² = 1/r₀² − 2μ t'], [3, `μ = −1, r₀ = 1: r(1) = ${V.POLAR.in}`], [3, `μ = +1, r₀ = 0.5: r(1) = ${V.POLAR.out}`], [4, `error: d 0.1 → ${V.LINERR_S[2]}`], [4, `       d 0.4 → ${V.LINERR_S[4]}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('same', 'under the lens the two look the same', [-4.75, -1.85, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
]);

// ================================================ tomodels: from toys to the brain's pairs ===================================
const tomodelsSet = set('tm', (l) => [
  floor('tm-floor'), ...(l < 8.8 ? millAt('tm-mill', V.A_SHARE, [0.667, 0.667], 1.1 * l, 1.1 * l, l) : []),
  ...(l >= 0.4 ? hearth('tm-hearth', -2.3, 1.3, 0.45, 0.12) : []),
  ...(l >= 8.8 ? cisterns('tm-cis', [0.4, 0.667], [false, false], 0, l, { xs: [-1.3, 0.65] }) : []),
  head('tm-r0', l < 4.6 ? 'two wheels: a toy of choice' : l < 8.8 ? 'a fire and its ash' : 'two cisterns: slow gates', l < 8.8 ? -5.4 : -2.9, l < 8.8 ? TOP + 1.75 : TOP + 1.9, { z: -0.6 }), // above the cisterns' pipe
]);

// ================================================ share: the hold, Share or choose ===========================================
export const START = Object.freeze({ a: 0.5, g: 0.06 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'a', label: 'inhibition a', min: 0, max: 3, step: 0.05 }),
  Object.freeze({ id: 'g', label: 'start off the diagonal', min: 0.02, max: 0.2, step: 0.02 }),
]);
const readDial = (s, id) => { const d = DIALS.find((x) => x.id === id); const v = Math.round(((s[id] ?? START[id]) - d.min) / d.step) * d.step + d.min; return Math.min(d.max, Math.max(d.min, Math.round(v * 100) / 100)); };
const readings = (state) => V.contest(readDial(state, 'a'), readDial(state, 'g'));
const pt2 = (p) => `(${F(p[0], 2)}, ${F(p[1], 2)})`;
export function judge(state) {
  const m = readings(state);
  if (m.line) return { won: true, say: `Done: at a = ${F(m.a, 2)} the nullclines coincide, a whole line of rest points: below it the starts share, above it they choose.` };
  const apart = Math.hypot(m.ends[0][0] - m.ends[1][0], m.ends[0][1] - m.ends[1][1]) > 0.1;
  return apart ? { won: false, say: `At a = ${F(m.a, 2)} they end apart, ${pt2(m.ends[0])} and ${pt2(m.ends[1])}: the coexistence point is a ${m.type}. Lower a to the edge.` }
    : { won: false, say: `At a = ${F(m.a, 2)} both end at ${pt2(m.ends[0])}: a ${m.type}. Raise a to the edge.` };
}
export const readout = (state) => { const m = readings(state); return `a = ${F(m.a, 2)}: starts end at ${pt2(m.ends[0])} and ${pt2(m.ends[1])}; coexistence: ${m.type}.`; };
/** The parts the dials move: the board's nullclines and paths, the rest points, and the wheels at the first start's end speeds. */
export function holdLayout(state) {
  const m = readings(state); const e = m.ends[0];
  return [
    floor('sh-floor'), ...millAt('sh-mill', m.a, e, 0, 0, 0), ...millBoard('sh'),
    field('sh-fd', PLB, Ph.competition(m.a), [0, 0], HI), ...nullclines('sh-nc', PLB, m.a),
    beads('sh-eq', PLB, m.eq.map((q) => q.x)),
    ...m.runs.map((r, i) => pathOn(`sh-p${i}`, PLB, R.upTo(r, 80, 60), { tint: i ? '#d98a3a' : '#e0b04a' })),
    beads('sh-end', PLB, m.ends, { material: 'gold', r: 0.05, channel: 3 }),
    top('sh-t0', `a = ${F(m.a, 2)}: ${m.type}`, 0),
    top('sh-t1', `${pt2(m.ends[0])} and ${pt2(m.ends[1])}`, 1),
  ];
}
const shareSet = set('sh', () => holdLayout(START));

// ================================================ coda ==================================================================
const codaSet = set('cd', (l) => {
  const r = V.CHOOSE_RUNS[0]; const tm = clampT(l * 3, 0, 40); const p = R.pointAt(r, tm);
  return [
    floor('cd-floor'), ...millAt('cd-mill', V.A_CHOOSE, p, 1.6 * R.integral(r, (q) => q[0], tm), 1.6 * R.integral(r, (q) => q[1], tm), l), ...millBoard('cd'),
    field('cd-fd', PLB, Ph.competition(V.A_CHOOSE), [0, 0], HI), ...nullclines('cd-nc', PLB, V.A_CHOOSE), beads('cd-eq', PLB, V.EQ.choose.map((q) => q.x)),
    pathOn('cd-p', PLB, R.upTo(r, tm, 50)), beads('cd-now', PLB, [p], { material: 'gold', r: 0.05, channel: 3 }),
    top('cd-t0', 'the arrows decide', 0),
  ];
});
void MILL; void mill; void along; void T4;

export const SETS2 = { regions: regionsSet, fragile: fragileSet, lens: lensSet, blind: blindSet, tomodels: tomodelsSet, share: shareSet, coda: codaSet };
