/**
 * Film rf15 (book cmrbf): its last seven scenes as sets for the shared dive kit (wide, thread, gold, cross, place, wall, coda),
 * and the hold "Place the wall". The quill stands at the computed (F(c), H(c)) of the wall's position; the thread on the
 * board is the computed ROC up to that criterion; the gold dust fills the area under it; the race's beads are a seeded run;
 * the hold's heaps are weighted by the dialled prior and its board curve is the computed score of every wall.
 */
import { set, lab, win, floor, TOP, range, clamp01, plotBoard, curve, baseLine, PB, bP, saltTray, heapsPair, glassWall, tx, quill, tie, goldDust, race, rocP } from './rf15-kit.js';
import { slate } from './rf07-sets.js';
import { T4, T5, T6 } from './rf15-play.js';
import { beatOf, go } from './rf14-sets.js';
import { say, trayScene } from './rf15-sets.js';
import * as V from './rf15-values.js';

const F = V.fmt; const D = V.D;
const rocPts = (d, s = 1, cTo = -6, n = 90) => range(n + 1).map((i) => { const c = 6 - ((6 - cTo) * i) / n; const p = D.sdt(d, c, s); return [p.F, 1.8 * p.H]; });
const Hof = (d, s = 1) => (Fv) => (Fv <= 0 ? 0 : Fv >= 1 ? 1 : V.F.hitAt(Fv, d, s));
const BRD = { y: TOP + 2.82 };

// ================================================ wide: unequal widths ============================================================
const zx = (z) => (z + 2.5) / 5; const zy = (z) => (1.8 * (z + 2.5)) / 5;
const zLine = (d, s) => range(41).map((i) => { const c = -3 + (7 * i) / 40; const p = D.sdt(d, c, s); return [zx(V.invNormal(p.F)), zy(V.invNormal(p.H))]; }).filter(([x, y]) => x >= 0 && x <= 1 && y >= 0 && y <= 1.8);
const wideSet = set('wd', (l) => {
  const b = beatOf(l, T5); const sS = b >= 1 ? 2 : 1; const c = b <= 1 ? null : b === 2 ? 0 : 1.5;
  return [
    ...trayScene('wd', 1, c, { sS }),
    ...plotBoard('wd'), baseLine('wd-base'),
    ...(b >= 4 ? [curve('wd-eq', zLine(1, 1), { thick: 0.008 }), curve('wd-w', zLine(1, 2), { material: 'brass', thick: 0.012 })] : []),
    say('wd-r0', sS === 2 ? 'tinted heap twice as wide' : 'equal widths', 0, { y: TOP + 1.7 }),
    say('wd-r1', c === 0 ? `c = 0: d′ = ${V.WIDE.d0}` : c === 1.5 ? `c = 1.5: d′ = ${V.WIDE.d1}` : 'equal widths only: z(H) − z(F) = d', 1, { y: TOP + 1.7 }),
    ...slate('wd-pf', l, T5, [[0, 'z(H) = z(F) + d   (slope 1)'], [1, 'signal N(1, 2²)'], [2, `c = 0:  (${V.WIDE.H0}, ${V.WIDE.F0}) → ${V.WIDE.d0}`], [3, `c = 1.5: (${V.WIDE.H1}, ${V.WIDE.F1}) → ${V.WIDE.d1}`], [4, 'z(H) = (z(F) + 1)/2:  slope ½']], { h: 0.15 }),
  ];
}, (l) => [
  lab('z', 'z axes: chalk slope 1 (equal), brass slope ½ (wide)', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

// ================================================ thread: the ROC drawn by the wall ========================================================
const sweep = (l) => 3.6 - 6.2 * go(l, 0.8, 6.2); // the wall from far right (3.6) to far left (−2.6)
const tangent = (c, half = 0.12) => { const p = D.sdt(1, c); const m = D.gaussianLR(c, 1); const k = half / Math.hypot(1, 1.8 * m); return [[p.F - k, 1.8 * (p.H - k * m)], [p.F + k, 1.8 * (p.H + k * m)]]; };
const threadSet = set('th', (l) => {
  const b = beatOf(l, T5); const c = b <= 1 ? sweep(l) : -2.6; const p = D.sdt(1, c);
  return [
    ...trayScene('th', 1, c), ...plotBoard('th'), baseLine('th-base'), curve('th-left', [[0, 0], [0, 1.8]], { straight: true, thick: 0.006 }),
    curve('th-diag', [[0, 0], [1, 1.8]], { straight: true, thick: 0.005 }),
    curve('th-roc', rocPts(1, 1, c), { material: 'thread', tint: '#e0b04a', thick: 0.012, g: 90 }),
    ...(b <= 1 ? [...quill('th-q', p.F, p.H), tie('th-tie', c, p.F, p.H)] : []),
    ...(b === 2 ? [curve('th-t05', tangent(0.5, 0.2), { material: 'brass', thick: 0.01 })] : []),
    ...(b === 3 ? [0, 1, 2].map((x) => curve(`th-t${x}`, tangent(x, 0.16), { material: 'brass', thick: 0.01 })) : []),
    say('th-r0', b <= 1 ? `wall at c = ${F(c, 2)}` : b === 3 ? `slopes ${V.ROC.lr.join(', ')}` : 'the ROC: every wall at once', 0, BRD),
    say('th-r1', b <= 1 ? `(F, H) = (${F(p.F, 4)}, ${F(p.H, 4)})` : 'F across, H up; diagonal d = 0', 1, BRD),
    ...slate('th-pf', l, T5, [[0, 'c → (F(c), H(c)),  c from +∞ to −∞'], [1, 'd = 0:  H = F, the diagonal'], [2, 'dH/dc = −φ(c − d),  dF/dc = −φ(c)'], [2, 'dH/dF = φ(c − d)/φ(c) = LR(c)'], [3, `LR(c) = exp(dc − d²/2):  ${V.ROC.slope} at ½`], [4, 'LR rises with c: the thread is concave']], { h: 0.14 }),
  ];
}, (l) => [
  lab('quill', 'a quill tied to the wall records (F, H)', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'gold', size: 'xs', alpha: win(l, 1.6, 2.2, 6.8, 7.1) }),
  lab('tan', 'brass: the slope at the wall, the likelihood ratio', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 13.6, 13.9) }),
]);

// ================================================ gold: the area ======================================================================
const goldSet = set('gd', (l) => {
  const b = beatOf(l, T6);
  return [
    ...trayScene('gd', 1, b === 1 || b === 2 ? null : -2.6), ...(b === 1 || b === 2 ? race('gd-race', V.RACE.pairs, 12) : []),
    ...plotBoard('gd'), baseLine('gd-base'), curve('gd-diag', [[0, 0], [1, 1.8]], { straight: true, thick: 0.005 }),
    ...(b === 3 ? V.ROC.ds.map((d, i) => curve(`gd-r${i}`, d === 0 ? [[0, 0], [1, 1.8]] : rocPts(d), { material: d === 1 ? 'thread' : 'chalk', tint: d === 1 ? '#e0b04a' : undefined, thick: d === 1 ? 0.012 : 0.007 })) : [curve('gd-roc', rocPts(1), { material: 'thread', tint: '#e0b04a', thick: 0.012, g: 90 })]),
    ...(b !== 1 && b !== 2 ? [goldDust('gd-dust', Hof(1), 480)] : []),
    say('gd-r0', b === 1 || b === 2 ? `signal ahead in ${V.RACE.pairs.filter(([s, n]) => s > n).length} of 12 pairs` : b === 3 ? `areas ${V.ROC.areas[1]} … ${V.ROC.areas[4]}` : `area under the thread ${V.ROC.areas[2]}`, 0, BRD),
    say('gd-r1', b === 4 ? `trapezoids ${V.ROC.trap}; race ${V.RACE.share}` : b === 1 || b === 2 ? 'gold thread: signal ahead' : 'gold dust: the area A', 1, BRD),
    ...slate('gd-pf', l, T6, [[0, 'A = ∫ H dF,   F(c) = P(N > c)'], [0, 'A = ∫ P(S > c) φ(c) dc'], [1, '  = P(S > N)'], [2, 'S − N ~ N(d, 1 + 1)'], [2, 'A = P(S − N > 0) = Φ(d/√2)'], [3, `d = 1:  Φ(0.7071) = ${V.ROC.areas[2]}`],
      [4, `trapezoids, 4000 walls: ${V.ROC.trap}`], [5, 'two intervals: correct iff S > N']], { h: 0.14 }),
  ];
}, (l) => [
  lab('race', 'one bead from each heap: which is further right?', [tx(0.5), TOP + 0.05, 0.75], { tone: 'gold', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) }),
  lab('five', 'threads for d′ = 0, 0.5, 1, 2, 3', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
]);

// ================================================ cross: two detectors =================================================================
const crossSet = set('cx', (l) => {
  const b = beatOf(l, T5); const fx = Number(V.CROSS.at); const hx = V.F.hitAt(fx, 1);
  return [
    ...trayScene('cx', 1, 0.5), ...plotBoard('cx'), baseLine('cx-base'), curve('cx-diag', [[0, 0], [1, 1.8]], { straight: true, thick: 0.005 }),
    curve('cx-a', rocPts(1), { material: 'thread', tint: '#e0b04a', thick: 0.012 }), curve('cx-b', rocPts(0.6, 2), { material: 'thread', tint: '#8fb0c8', thick: 0.012 }),
    ...(b >= 1 ? [{ id: 'cx-x', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [rocP(fx, hx, 0.05)], radius: 0.04, g: 12 }] : []),
    ...(b === 2 ? [{ id: 'cx-low', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'glass', channel: 3, points: [rocP(0.01, V.F.hitAt(0.01, 1), 0.05), rocP(0.01, V.F.hitAt(0.01, 0.6, 2), 0.05), rocP(0.5, V.F.hitAt(0.5, 1), 0.05), rocP(0.5, V.F.hitAt(0.5, 0.6, 2), 0.05)], radius: 0.035, g: 20 }] : []),
    say('cx-r0', `A ${V.CROSS.areaA} (gold); B ${V.CROSS.areaB}`, 0, BRD),
    say('cx-r1', b >= 4 ? 'vigilance: a wall on a match' : b >= 2 ? `F 0.01: B ${V.CROSS.lowB}, A ${V.CROSS.lowA}` : b >= 1 ? `they cross at F = ${V.CROSS.at}` : 'two detectors, two threads', 1, BRD),
  ];
}, (l) => [
  lab('costs', 'no cost of a miss or a false alarm is on this board', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'gold', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
]);

// ================================================ place: the hold "Place the wall" ===========================================================
export const START = Object.freeze({ prior: 0.2, cost: 1, wall: 0.5 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'prior', label: 'chance a trial holds a signal', min: 0.05, max: 0.5, step: 0.01 }),
  Object.freeze({ id: 'cost', label: 'a miss costs this many false alarms', min: 1, max: 10, step: 1 }),
  Object.freeze({ id: 'wall', label: 'the wall (criterion c)', min: -2.5, max: 3.5, step: 0.001 }),
]);
const readS = (s) => ({ prior: Math.min(0.5, Math.max(0.05, Math.round((s.prior ?? START.prior) * 100) / 100)), cost: Math.min(10, Math.max(1, Math.round(s.cost ?? START.cost))), wall: Math.min(3.5, Math.max(-2.5, Math.round((s.wall ?? START.wall) * 1000) / 1000)) });
export const readings = (state) => { const r = readS(state); return V.holdAt(r.prior, r.cost, r.wall); };
export const GOAL = 0.001;
/** Won when the wall stands within 0.001 of the computed optimum for the dialled prior and cost. */
export function judge(state) {
  const m = readings(state); const off = m.wall - m.opt;
  if (Math.abs(off) <= GOAL) return { won: true, say: `The wall stands at the best place, ${F(m.opt, 4)}: ${m.eq ? `correct ${F(m.at, 4)}` : `cost ${F(m.at, 4)} a trial`}.` };
  return { won: false, say: `Wall ${F(m.wall, 3)}: ${m.eq ? `correct ${F(m.at, 4)}` : `cost ${F(m.at, 4)} a trial`}. ${off > 0 ? 'Move it left.' : 'Move it right.'}` };
}
export const readout = (state) => { const m = readings(state); return m.eq ? `Prior ${F(m.prior, 2)}, equal costs: correct ${F(m.at, 4)} (midpoint ${F(m.mid, 4)}, always no ${F(m.no, 4)}).` : `Prior ${F(m.prior, 2)}, a miss costs ${m.cost}: expected cost ${F(m.at, 4)} a trial (always no ${F(m.no, 4)}).`; };
const cx = (c) => (c + 2.5) / 6;
/** The parts the dials move: heaps weighted by the prior, the wall, and the board's score of every wall. */
export function holdLayout(state, prev, mix = 1, time = 0) {
  const m = readings(state); const pm = prev ? readings(prev) : m; const u = clamp01(mix);
  const wall = pm.wall + (m.wall - pm.wall) * u; const p = pm.prior + (m.prior - pm.prior) * u; const big = Math.max(p, 1 - p);
  const cs = range(121).map((i) => -2.5 + (6 * i) / 120); const sc = cs.map((c) => m.score(c)); const top = Math.max(...sc, 1e-9);
  const yOf = (v) => (m.eq ? 1.8 * v : 1.8 * (v / top));
  return [
    floor('pl-floor'), ...saltTray('pl-tray'),
    ...heapsPair('pl-h', V.HOLD_D, wall, { hn: (1 - p) / big, hs: p / big, n: 520 }), ...glassWall('pl-w', wall),
    ...plotBoard('pl'), baseLine('pl-base'),
    curve('pl-score', cs.map((c, i) => [cx(c), yOf(sc[i])]), { material: 'thread', tint: '#e0b04a', thick: 0.012, g: 90 }),
    { id: 'pl-at', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'glass', channel: 3, points: [bP(cx(m.wall), yOf(m.at), 1, 0.05)], radius: 0.045, g: 12 },
    { id: 'pl-best', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [bP(cx(Math.min(3.5, Math.max(-2.5, m.opt))), yOf(m.best), 1, 0.06)], radius: 0.035, g: 12 },
    say('pl-r0', `prior ${F(m.prior, 2)}; a miss costs ${m.cost}`, 0, { y: TOP + 2.2 }),
    say('pl-r1', m.eq ? `wall ${F(m.wall, 3)}: correct ${F(m.at, 4)}` : `wall ${F(m.wall, 3)}: cost ${F(m.at, 4)}`, 1, { y: TOP + 2.2 }),
  ];
}
const placeSet = set('pl', (l) => holdLayout(START, null, 1, l), (l) => [
  lab('curve', 'gold thread: the score of every wall;  gold bead: the best', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 13.4, 13.6) }),
]);

// ================================================ wall: the bridge ============================================================
const wallAt = (l, b) => (b === 1 ? (l < 5.6 ? 0.5 + (V.OPT.rareV - 0.5) * go(l, 4.0, 1.2) : V.OPT.rareV + (V.OPT.costlyV - V.OPT.rareV) * go(l, 5.8, 1.2)) : 0.5);
const wallSet = set('wl', (l) => {
  const b = beatOf(l, T5);
  return [
    ...trayScene('wl', 1, b === 2 ? null : wallAt(l, b)), ...(b === 2 ? race('wl-race', V.RACE.pairs, 1) : []),
    say('wl-r0', b === 1 ? `rare: ${V.OPT.rare};  costly misses: ${V.OPT.costly}` : b === 2 ? 'two trials compared: no wall' : 'where should the wall stand?', 0, { y: TOP + 1.7 }),
    say('wl-r1', b >= 3 ? 'a lens on a heap, or a hand on the wall?' : 'what does each error cost?', 1, { y: TOP + 1.7 }),
  ];
}, (l) => [
  lab('dives', 'Go deeper: the ideal observer; detection in the brain', [tx(0.5), TOP + 0.05, 0.75], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);
void T6;

// ================================================ coda =====================================================================================
const codaSet = set('cd', (l) => [
  ...trayScene('cd', 1, 0.5),
  say('cd-r0', 'a share of a sieved pile; a wall in salt', 0, { y: TOP + 1.7 }),
]);

export const SETS2 = { wide: wideSet, thread: threadSet, gold: goldSet, cross: crossSet, place: placeSet, wall: wallSet, coda: codaSet };
void T4; void clamp01;
