/**
 * Film gf09 (book gebf): the last seven scenes as sets for the shared dive kit (independent, globe-disk, disk, rim, hold,
 * doors, coda). Every angle, sum and area is geometry.sphericalAngles / sphereArea or models.diskTriangle, every distance
 * models.diskDistance, every line models.diskLine, the fan gf09-cinema.fanMisses (./gf09-values.js).
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, plaque, chest, hangLock, globeFrame, globe, globeArc, greatCircle, diskFrame, disk, diskTube, diskDots, segment, fullLine, island, arch, fog } from './gf09-kit.js';
import { layout as holdLayout, START as HOLD_START } from './gf09-hold.js';
import * as V from './gf09-values.js';

const { deg, fmt } = V;
const CX = -2.6;
const SLATE2 = [3.45, -0.3, -0.2];

// ================================================ independent ============================================================
const ICX = -3.4; const PLATE = [-1.3, -0.5, 0.2];
const SMALL = diskFrame([-0.25, -0.55, 0], 0.42);
const INDEP = ['T + φ has a model M₁', 'T + ¬φ has a model M₂', '1 suppose T ⊢ φ', '2 M₂ ⊨ T, so M₂ ⊨ φ', '3 but M₂ ⊨ ¬φ: no', '4 so T ⊬ φ; likewise ¬φ  ∎', 'T: postulates 1 to 4; φ: the fifth', 'M₁: the plane of number pairs', 'M₂: Poincaré\'s disk'];
const independent = set('in', (l) => {
  const Ch = chest('inch', ICX, -0.3);
  return [
    floor('in-floor'),
    ...Ch.pieces,
    ...Ch.staples.flatMap((p, k) => hangLock(`inlock${k}`, p, 0)),
    { id: 'inplate-face', kind: 'slab', material: 'brass', channel: 1, pos: PLATE, size: [0.8, 0.8, 0.04], g: 60, from: 1 },
    { id: 'inplate-tri', kind: 'tubes', material: 'chalk', channel: 2, paths: [[[-0.25, -0.25], [0.3, -0.25], [-0.05, 0.25], [-0.25, -0.25]].map(([u, v]) => [PLATE[0] + u, PLATE[1] + v, PLATE[2] + 0.06])], straight: true, thick: 0.018, g: 30, from: 1, float: 'a triangle scratched on the brass plate' },
    ...[-1, 1].map((k) => ({ id: `inplate-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [PLATE[0] + k * 0.3, PLATE[1] - 0.4, PLATE[2] - 0.04], b: [PLATE[0] + k * 0.36, GROUND, PLATE[2] - 0.25], thick: 0.03, g: 10, from: 1 })),
    ...disk('insmall', SMALL, { from: 1 }),
    ...plaque('in-keys', -0.8, ['number plane: 5 true', 'glass disk: 5 false'], { z: 0.8, h: 0.15, from: 1, ink: 'gold' }),
    ...proof('in-pf', SLATE, INDEP, { h: 0.15, froms: [1, 1, 2, 2, 2, 2, 0, 1, 1], inks: inksFor(l, [4.4, 8.4, 12.4], [0, 0, 1, 1, 1, 2, 9, 0, 0]) }),
  ];
}, (l, end) => [
  lab('both', 'both keys open all four locks', [ICX, GROUND + 1.95, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ globe-disk ============================================================
const GL = globeFrame([-2.6, -0.2, 0], 1.05, 20, 70);
const GLOBE = ['sphere, R = 1: lines are', '  great circles; any two', '  cross twice, at antipodes', 'elliptic: each point a pair', 'pole, (0°,0°), (0°,90°):', `  ${V.OCT.map((a) => deg(a, 0)).join(', ')}: sum ${deg(V.OCT_SUM, 0)}`, `  area π/2 = ${fmt(V.OCT_AREA, 4)}`, '(30°N,0°), (0°,0°), (0°,40°E):', `  ${V.SM.map((a) => deg(a)).join(' ')}`, `  sum ${deg(V.SM_SUM)}, area ${fmt(V.SM_AREA, 4)}`, `opposite poles: ${V.POLE_LINES} lines`, 'not a model of postulates 1 to 4'];
const tri = (G, P) => [...globeArc(G, P[0], P[1], 24, 1.02), ...globeArc(G, P[1], P[2], 24, 1.02), ...globeArc(G, P[2], P[0], 24, 1.02)];
const globeDisk = set('gd', (l) => [
  floor('gd-floor'),
  ...globe('gdglobe', GL),
  { id: 'gd-equator', kind: 'tubes', material: 'chalk', channel: 2, paths: [greatCircle(GL, [0, 0], [0, 90])], tint: '#f4efe4', thick: 0.026, g: 90, float: 'a great circle drawn on the globe' },
  { id: 'gd-meridian', kind: 'tubes', material: 'chalk', channel: 2, paths: [greatCircle(GL, [90, 0], [0, 0])], tint: '#f4efe4', thick: 0.026, g: 90, float: 'a great circle drawn on the globe' },
  { id: 'gd-cross', kind: 'spheres', material: 'gold', channel: 2, points: V.CROSS.map(([la, lo]) => GL.w(la, lo, 1.03)), radius: 0.085, g: 60, float: 'the two crossings marked on the globe' },
  { id: 'gd-oct', kind: 'tubes', material: 'brass', channel: 1, paths: [tri(GL, V.OCTANT)], thick: 0.03, g: 90, from: 2, to: 4, float: 'a triangle drawn on the globe' },
  { id: 'gd-small', kind: 'tubes', material: 'brass', channel: 1, paths: [tri(GL, V.SMALL)], thick: 0.03, g: 60, from: 4, to: 5, float: 'a triangle drawn on the globe' },
  { id: 'gd-meridians', kind: 'tubes', material: 'chalk', channel: 2, tint: '#e8c870', paths: [30, 60, 120, 150].map((lon) => greatCircle(GL, [90, 0], [0, lon])), thick: 0.018, g: 160, from: 5, float: 'great circles drawn through both poles of the globe' },
  ...proof('gd-pf', SLATE2, GLOBE, { h: 0.14, froms: [0, 0, 0, 1, 2, 2, 3, 4, 4, 4, 5, 5], inks: inksFor(l, [0.4, 8.4, 12.4, 16.4, 20.4], [0, 0, 0, 0, 1, 1, 2, 3, 3, 3, 4, 4]) }),
], (l, end) => [
  lab('twice', 'every two lines meet: twice, at opposite points', [GL.c[0], GL.c[1] + 1.55, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 1.2, 1.8, 8.0, 8.4) }),
]);

// ================================================ disk ===================================================================
const DK = diskFrame([-2.6, -0.3, 0], 1.3);
const TRIS = V.DISK.map((d) => V.TRI(d.r));
const triPath = (t) => [...segment(t[0], t[1]), ...segment(t[1], t[2]), ...segment(t[2], t[0])];
const DISKL = ['lines: arcs ⟂ the rim', `through P: ${V.FAN.misses} of ${V.FAN.lines.length} lines miss`, 'triangle 0, r, r turned 60°:', ...V.DISK.map((d) => `  r = ${d.r}: sum ${deg(d.sum)}`), 'area = π − sum (radians)', `  r = 0.9: ${fmt(V.DISK[2].area, 4)}`, `r = 0.5: ${V.SIDES_05.map((x) => fmt(x, 4)).join(', ')}`];
const diskSet = set('dk', (l) => [
  floor('dk-floor'),
  ...disk('dkdisk', DK),
  diskTube('dk-dia', DK, [[-0.99, 0], [0.99, 0]], { material: 'brass', channel: 1, thick: 0.026, from: 1, to: 2 }),
  ...V.FAN.lines.map((ln, k) => diskTube(`dk-fan${k}`, DK, fullLine(ln.line), { material: ln.misses ? 'brass' : 'chalk', tint: ln.misses ? '#f0c050' : undefined, channel: ln.misses ? 1 : 2, thick: ln.misses ? 0.02 : 0.012, from: 1, to: 2 })),
  diskDots('dk-p', DK, [V.FAN_P], { from: 1, to: 2, r: 0.06 }),
  ...TRIS.map((t, k) => diskTube(`dk-tri${k}`, DK, triPath(t), { material: 'brass', tint: k === 1 && l >= 16.4 ? '#f0c050' : undefined, channel: 1, thick: 0.026, from: 2 })),
  diskDots('dk-vx', DK, TRIS.flat(), { from: 2, r: 0.04 }),
  ...proof('dk-pf', SLATE2, DISKL, { h: 0.14, froms: [0, 1, 2, 2, 2, 2, 2, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 1, 2, 2, 2, 2, 3, 3, 4]) }),
], (l, end) => [
  lab('P', 'gold lines through P never meet the brass one', [DK.c[0], DK.c[1] + DK.R + 0.35, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
  lab('look', 'looks equilateral; the disk measures otherwise', [DK.c[0], DK.c[1] + DK.R + 0.35, 0.6], { tone: 'ember', size: 'xs', alpha: end(16.8) }),
]);

// ================================================ rim ====================================================================
const TICKS = V.DIST.map((x) => x.r);
const RIMP = ['d(0, r) = 2 artanh r', ...V.DIST.map((x) => `  r = ${x.r}: ${fmt(x.d, 4)}`), 'r → 1: d grows without end', 'z, w: reflect z to z/|z|²', '  one circle through all', '  three meets the rim at 90°', 'angles: Euclidean (conformal)'];
const ruler = () => {
  const y = -0.13; const a = DK.w([0, y], 0.03); const b = DK.w([1.0, y], 0.03);
  return [
    { id: 'rmruler-bar', kind: 'bar', material: 'brass', channel: 1, a, b, thick: 0.035, g: 40, float: 'a ruler laid on the glass disk' },
    { id: 'rmruler-ticks', kind: 'tubes', material: 'brass', channel: 1, paths: TICKS.map((r) => [DK.w([r, y + 0.03], 0.04), DK.w([r, y - 0.09], 0.04)]), thick: 0.012, g: 30, float: 'ticks on a ruler laid on the glass disk' },
  ];
};
const ORTHO = fullLine(V.REFL_LINE);
const OUTER = Array.from({ length: 49 }, (_, i) => { const a = (2 * Math.PI * i) / 48; return [V.REFL_LINE.center[0] + V.REFL_LINE.radius * Math.cos(a), V.REFL_LINE.center[1] + V.REFL_LINE.radius * Math.sin(a)]; });
const rim = set('rm', (l) => [
  floor('rm-floor'),
  ...disk('rmdisk', DK),
  ...ruler(),
  diskDots('rm-ticks', DK, TICKS.map((r) => [r, 0]), { r: 0.035, to: 2 }),
  ...plaque('rm-table', -0.55, ['glass r → disk distance', ...V.DIST.map((x) => `${x.r} → ${fmt(x.d, 4)}`)], { z: 0.7, h: 0.13, inks: ['chalk', 'gold', 'gold', 'gold'], from: 1, to: 2 }),
  diskTube('rm-outer', DK, OUTER, { material: 'chalk', channel: 2, thick: 0.01, from: 2 }),
  diskTube('rm-ortho', DK, ORTHO, { material: 'brass', tint: '#f0c050', channel: 1, thick: 0.024, from: 2 }),
  diskDots('rm-zw', DK, [...V.REFL, V.REFL_OUT], { from: 2, r: 0.05 }),
  ...proof('rm-pf', SLATE2, RIMP, { h: 0.14, froms: [0, 1, 1, 1, 1, 2, 2, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 1, 1, 1, 2, 3, 3, 3, 3]) }),
], (l, end) => [
  lab('ruler', `glass 0.99; disk distance ${fmt(V.DIST[2].d, 2)}`, [DK.c[0], DK.c[1] + DK.R + 0.35, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ hold ===================================================================
const holdSet = set('ho', () => holdLayout(HOLD_START));

// ================================================ doors ==================================================================
const DOOR = ['dive: bridges that carry', '  contradictions', 'dive: complete theories', '  and incomplete ones', 'negation-complete:', '  T proves φ or ¬φ, every φ'];
const doors = set('dr', (l) => [
  floor('dr-floor'),
  island('drisA', -5.2, -3.7), island('drisB', -1.9, -0.6),
  ...arch('drarch', -3.75, -1.85),
  fog('dr-fog', -0.8, 0.6, l, { g: 500 }),
  ...proof('dr-pf', [2.6, -0.3, -0.2], DOOR, { h: 0.16, froms: [0, 0, 1, 1, 1, 1], inks: inksFor(l, [0.4, 4.4, 8.4], [0, 0, 2, 2, 1, 1]) }),
], (l, end) => [
  lab('bridge', 'each bridge: one model built inside another', [-3.2, GROUND + 1.7, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.0, 4.4) }),
]);

// ================================================ coda ===================================================================
const CG = globeFrame([-3.7, -0.65, 0], 0.7, 20, 90);
const CD = diskFrame([-1.5, -0.55, 0], 0.75);
const NEXT = ['next: episode 10,', '  completeness', 'GEB episodes 4, 7, 8:', '  geometry, propositions, TNT'];
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...globe('cdglobe', CG),
  ...disk('cddisk', CD),
  ...proof('cd-pf', [2.7, -0.3, -0.2], NEXT, { h: 0.17, from: 1, inks: NEXT.map(() => 'gold') }),
], (l, end) => [
  lab('fg', 'Figure and Ground', [-2.6, GROUND + 2.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2, 5.2, 5.6) }),
]);

export const SETS2 = { independent, 'globe-disk': globeDisk, disk: diskSet, rim, hold: holdSet, doors, coda };
export { GL, DK };
