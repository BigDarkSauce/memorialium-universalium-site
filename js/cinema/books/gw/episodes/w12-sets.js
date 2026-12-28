/** Film w12 (book gw): its scenes as pure functions of time, on ./w12-kit.js. Every height, share and place is read from a run of the law. */
import { set, lab, win, ease, clamp01, txt, range, TOP, slab, bar, proof, TINT, tree, stake, ground, light, figure, wood, shelf, SHELF, SL, slope, level, track, slopeX, slopeY, radiusOf } from './w12-kit.js';
import { pose, VIEW, PH, T4, T5, T6 } from './w12-play.js';
import * as V from './w12-values.js';

const ramp = (l, a, b) => clamp01((l - a) / (b - a));
const note = (text, l, pos = [0, TOP, 0.9]) => lab('brk', text, pos, { tone: 'note', size: 'xs', alpha: win(l, 0.5, 1, 40, 41), keep: true, end: 'foot' });
/** The run's own time at a moment of a scene: it starts at `from`, `rate` units a second. */
const clock = (l, from, rate) => Math.max(0, (l - from) * rate);

// ---- the woods ---------------------------------------------------------------------------------------------------------------------------
export const START = Object.freeze({ low: T5[2] + 0.4, tall: T5[2] + 0.4, side: T4[1] + 0.8, law: T6[4] - 0.2, frozen: T4[1] + 0.6 });
export const RATE = Object.freeze({ low: 1.5, tall: 1.5, side: 2.2, law: 1.3, frozen: 1.4 });
export const stateAt = (id, l) => ({ low: V.LOW, tall: V.TALL, side: V.TALLER, law: V.TALL, frozen: V.TALL })[id].at(clock(l, START[id], RATE[id]));
const digits = (q, x, l, from) => [0, -1.24, 1.24].map((px, i) => (i === 0 || l >= from ? figure(`${q}-n${i}`, px, x[i], { ink: i ? 'chalk' : 'gold' }) : null)).filter(Boolean);
const lowSet = set('lo', (l) => { const x = stateAt('low', l); return [...ground('lo'), ...wood('lo', x, V.LOW, { l, forms: ['sapling', 'sapling', 'sapling'] }), ...digits('lo', x, l, T5[1] - 0.2)]; }, (l) => [note(l < T5[2] ? 'height stands for the activity of a cell' : 'beads of light fall by share: our picture', l)]);
const tallSet = set('ta', (l) => { const x = stateAt('tall', l); return [...ground('ta'), ...wood('ta', x, V.TALL, { l }), ...digits('ta', x, l, T5[1] - 0.2)]; },
  (l) => [note(l < T5[4] ? 'the law knows heights, not places' : 'a real one dries up standing, or waits for years', l)]);
const sideSet = set('si', (l) => { const x = stateAt('side', l); return [...ground('si'), ...wood('si', x, V.TALLER, { l }), ...digits('si', x, l, 0),
  { id: 'si-rod', kind: 'lathe', material: 'brass', channel: 3, pos: [0.42, TOP, -0.2], g: 24, profile: [[0, 0], [0.028, 0], [0.028, V.SAPLING * 5.6], [0, V.SAPLING * 5.6]] }, ...(l >= T4[1] - 0.2 ? [txt('si-old', '.15', [0.72, TOP + V.SAPLING * 5.6 + 0.1, -0.1], { h: 0.22, ink: 'gold' })] : [])]; }, (l) => [note('real saplings die of many other things too', l)]);

// ---- law ---------------------------------------------------------------------------------------------------------------------------------
export const LAWSCALE = 2.9;
const pot = (id, x, y, z) => ({ id, kind: 'lathe', material: 'stone', channel: 1, tint: '#a65f3d', pos: [x, y, z], g: 40, profile: [[0, 0], [0.1, 0], [0.145, SL.pot], [0.16, SL.pot], [0.16, SL.pot + 0.03], [0, SL.pot + 0.03]] });
export const lawPlaces = (l) => stateAt('law', l).map((v) => ({ v, x: slopeX(v), y: slopeY(V.Q.perUnit(v)) }));
const lawSet = set('la', (l) => {
  const p = lawPlaces(l); const G = V.Q.average(p.map((q) => q.v)); const y = slopeY(G); const zc = SL.z + SL.depth / 2 + 0.14; const xs = [SL.x0 - 0.12, slopeX(SL.far) - 0.1];
  return [...ground('la'), slope('la'), level('la'), track('la'), ...p.flatMap((q, i) => [pot(`la-t${i}-pot`, q.x, q.y - (q.v < V.Q.LAW.bend ? -0.05 : 0.01), SL.z), ...tree(`la-t${i}`, q.x, SL.z, q.v, { scale: LAWSCALE, y: q.y + SL.pot + (q.v < V.Q.LAW.bend ? 0.08 : 0.02), form: i ? 'tree' : 'sapling', from0: i ? q.v : V.TALL.start[0], seed: 1 + 3 * i, wide: i ? 0.27 : 0.42 })]),
    { ...txt('la-zero', '0', [slopeX(0), TOP + 0.16, zc], { h: 0.24 }), g: 80 }, ...(l >= T6[1] ? [txt('la-bend', 'bend .2', [slopeX(V.Q.LAW.bend) + 0.05, TOP + 0.55, zc], { h: 0.26, ink: 'gold' }), bar('la-edge', [slopeX(V.Q.LAW.bend), TOP + 0.75, zc - 0.1], [slopeX(V.Q.LAW.bend), slopeY(1) - 0.02, zc - 0.1], 'gold', 0.018, { g: 20 }), txt('la-high', 'height', [slopeX(0.42), TOP + 0.16, zc], { h: 0.22 })] : []),
    ...(l >= T6[3] - 0.1 ? [...xs.map((x, i) => bar(`la-post${i}`, [x, TOP, zc + 0.1], [x, slopeY(1.12), zc + 0.1], 'wood', 0.03, { tint: TINT.wood, g: 20 })), { id: 'la-average', kind: 'tubes', material: 'thread', channel: 3, tint: TINT.red, straight: true, thick: 0.02, g: 70, paths: [[[xs[0], y, zc + 0.1], [xs[1], y, zc + 0.1]]] }] : [])];
}, (l) => [note('the slope is a graph: height across, earning up', l)]);

// ---- total: trunks end to end --------------------------------------------------------------------------------------------------------------
export const ROW = Object.freeze({ x0: -2.35, k: 4.6, r: 0.12 });
const rowX = (v) => ROW.x0 + ROW.k * v;
const LOGS = Object.freeze(['#a5835a', '#6d5038', '#84633f']);
const FRONT = 0.55;
export const totalRows = (l) => [{ id: 'up', x: V.LOW.at(clock(l, T5[1] + 0.2, 1.2)), y: TOP + SHELF.h, z: SHELF.z + 0.15 }, { id: 'dn', x: V.TALLER.at(clock(l, T5[2] + 0.2, 1.2)), y: TOP, z: FRONT }];
const totalSet = set('to', (l) => [...ground('to'), shelf('to'), ...totalRows(l).flatMap((r) => {
  let s = 0; const y = r.y + ROW.r; const sum = V.Q.total(r.x);
  return [...r.x.flatMap((v, i) => { const a = rowX(s); s += v; const b = rowX(s); return v < 0.004 ? [] : [bar(`to-${r.id}-log${i}`, [a + 0.012, y, r.z], [b - 0.012, y, r.z], 'wood', ROW.r * (0.8 + 0.1 * i), { tint: LOGS[i], g: 60 })]; }),
    txt(`to-${r.id}-sum`, V.num(sum), [rowX(0.6), r.y + 0.56, r.z], { h: 0.3, ink: 'gold' }),
    ...(l >= T5[3] - 0.1 ? [bar(`to-${r.id}-one`, [rowX(1), r.y, r.z - 0.2], [rowX(1), r.y + 0.4, r.z - 0.2], 'iron', 0.02, { g: 16 }), txt(`to-${r.id}-room`, '1', [rowX(1) + 0.16, r.y + 0.14, r.z], { h: 0.24 })] : []),
    ...(l >= T5[4] - 0.1 ? [bar(`to-${r.id}-full`, [rowX(V.FULL), r.y, r.z + 0.17], [rowX(V.FULL), r.y + 0.62, r.z + 0.17], 'brass', 0.024, { g: 20 })] : [])];
})], (l) => [note('all growth stops where gain and loss are equal', l, [0, TOP, 1.0])]);

// ---- mark: planks cut into shares -----------------------------------------------------------------------------------------------------------
export const PLANK = Object.freeze({ h: 0.34, thick: 0.2, scale: 1.9 });
export const markRows = (l) => [{ id: 'up', name: 'low wood', run: V.LOW, y: TOP + SHELF.h, z: SHELF.z + 0.25 }, { id: 'dn', name: 'tall wood', run: V.TALL, y: TOP, z: FRONT }].map((r) => { const x = r.run.at(clock(l, T6[5] + 0.2, 2.4)); return { ...r, x, X: V.Q.shares(x) }; });
const markSet = set('ma', (l) => [...ground('ma'), shelf('ma'), ...markRows(l).flatMap((r) => {
  let s = 0; const top = r.y + PLANK.h;
  return [...r.X.flatMap((X, i) => { const a = rowX(s); s += X; const b = rowX(s); if (X < 0.004) return []; const mid = (a + b) / 2;
    return [slab(`ma-${r.id}-part${i}`, 'wood', [mid, r.y + PLANK.h / 2, r.z], [b - a - 0.02, PLANK.h, PLANK.thick], { tint: i ? LOGS[i] : '#a06d2e', g: 80 }), ...tree(`ma-${r.id}-t${i}`, mid, r.z, r.x[i], { scale: PLANK.scale, y: top, form: r.id === 'up' || !i ? 'sapling' : 'tree', from0: i ? r.x[i] : r.run.start[0], green: i ? 'tree' : 'sapling', seed: 1 + 3 * i, wide: i ? 0.3 : 0.42 }).filter((p) => !/fallen/.test(p.id))]; }),
    ...(l >= T6[1] - 0.1 ? [txt(`ma-${r.id}-share`, V.num(r.X[0], 4), [ROW.x0 + (r.X[0] > 0.02 ? 0.36 : 0.12), r.y + 0.17, r.z + 0.25], { h: 0.22 })] : []),
    ...(l >= T6[4] - 0.1 ? [bar(`ma-${r.id}-rod`, [rowX(V.MARK), r.y, r.z + 0.17], [rowX(V.MARK), r.y + 0.86, r.z + 0.17], 'iron', 0.024, { tint: TINT.red, g: 26 }), txt(`ma-${r.id}-mark`, V.num(V.MARK, 4), [rowX(V.MARK) + (r.id === 'up' ? 0.02 : -0.42), r.y + (r.id === 'up' ? 1.0 : 0.84), r.z + 0.17], { h: 0.23, ink: 'gold' })] : [])];
})], (l) => [note('the mark judges the least tree of a wood', l, [0, TOP, 1.0])]);

// ---- frozen: the cord ----------------------------------------------------------------------------------------------------------------------
export const CORD = Object.freeze({ peg: -2.5, k: 10.4, scale: 4 });
export const cordX = (i) => CORD.peg + CORD.k * V.TALL.start[i];
const frozenSet = set('fr', (l) => {
  const x = stateAt('frozen', l); const slopeOf = (x[2] * CORD.scale) / (cordX(2) - CORD.peg); const far = cordX(2) + 0.55; const z = -0.45; const u = ease(ramp(l, 0.3, 1.6)); const end = CORD.peg + (far - CORD.peg) * Math.max(0.05, u);
  return [...ground('fr'), ...x.flatMap((v, i) => tree(`fr-t${i}`, cordX(i), z, v, { scale: CORD.scale, form: i ? 'tree' : 'sapling', from0: i ? v : V.TALL.start[0], seed: 1 + 3 * i, wide: i ? 0.235 : 0.42 })), ...stake('fr', cordX(0), z),
    { id: 'fr-peg', kind: 'lathe', material: 'wood', channel: 1, tint: TINT.wood, pos: [CORD.peg, TOP, z], g: 20, profile: [[0, 0], [0.05, 0], [0.04, 0.12], [0, 0.12]] },
    { id: 'fr-cord', kind: 'tubes', material: 'thread', channel: 3, tint: TINT.gold, straight: true, thick: 0.017, g: 90, float: 'a cord pulled tight from its peg over both tops', paths: [[[CORD.peg, TOP, z], [end, TOP + slopeOf * (end - CORD.peg), z]]] },
    ...x.map((v, i) => figure(`fr-n${i}`, cordX(i), v, { ink: i ? 'gold' : 'chalk', h: 0.25 })), ...(l >= T4[2] - 0.1 ? [txt('fr-ratio', `ratio ${V.num(x[1] / x[2], 4)}`, [cordX(1) - 1.55, TOP + 1.95, -0.45], { h: 0.3, ink: 'gold' })] : [])];
}, (l) => [note('kept while both stand past the bend', l)]);

// ---- noise and totals: small woods in rows --------------------------------------------------------------------------------------------------
export const NOISE = Object.freeze({ xs: Object.freeze([-1.05, 0.75, -2.15, -1.75, -0.2, 1.65, 2.15]), scale: 3.1 });
export const noiseRows = (l) => [{ id: 'up', x: V.STRAIGHT.at(clock(l, T5[1] + 0.3, 1.5)), y: TOP + SHELF.h, z: SHELF.z }, { id: 'dn', x: V.BENT.at(clock(l, T5[3] + 0.3, 1.5)), y: TOP, z: FRONT }];
const noiseSet = set('no', (l) => [...ground('no'), shelf('no', 5.4), ...noiseRows(l).flatMap((r) => r.x.flatMap((v, i) => tree(`no-${r.id}-t${i}`, NOISE.xs[i], r.z, v, { scale: NOISE.scale, y: r.y, form: i < 2 ? 'tree' : 'tuft', from0: i < 2 ? v : Math.min(v * 9, V.NOISY[i]), seed: 1 + i, wide: i < 2 ? 0.32 : 0.95, green: i < 2 ? 'tree' : 'sapling' }))),
  txt('no-up-word', 'straight', [-0.08, TOP + SHELF.h - 0.2, SHELF.z + SHELF.depth / 2 + 0.14], { h: 0.2 }), txt('no-dn-word', 'bent', [-2.0, TOP + 0.15, 1.35], { h: 0.24 })], (l) => [note('noise: small activities nobody meant', l, [0, TOP, 1.0])]);
export const TOTALS = Object.freeze({ xs: Object.freeze([-0.72, -0.02, 0.82]), mid: Object.freeze([-1.4, 1.4]), scale: 2.75 });
export const totalsRows = (l) => [{ id: 'rich', x: V.RICH.at(clock(l, T5[2] + 0.2, 1.7)), run: V.RICH }, { id: 'poor', x: V.POOR.at(clock(l, T5[2] + 0.2, 1.7)), run: V.POOR }];
const totalsSet = set('tt', (l) => [...ground('tt'), bar('tt-fence', [0.08, TOP, -0.9], [0.08, TOP, 1.0], 'wood', 0.05, { tint: TINT.wood, g: 30 }), ...totalsRows(l).flatMap((r, k) => [...r.x.flatMap((v, i) => tree(`tt-${r.id}-t${i}`, TOTALS.mid[k] + TOTALS.xs[i], -0.65, v, { scale: TOTALS.scale, form: v * TOTALS.scale > 0.45 ? 'tree' : 'sapling', green: 'tree', from0: Math.min(r.run.start[i], v * 9), seed: 1 + 3 * i, wide: 0.27 })),
  ...(l >= T5[1] - 0.1 ? [txt(`tt-${r.id}-sum`, `${V.num(V.Q.total(r.x), k && l < T5[2] ? 3 : 2)} in all`, [TOTALS.mid[k], TOP + 0.26, 1.0], { h: 0.27, ink: 'gold' })] : [])])], (l) => [note('shares .125, .213 and .662 in both at the start', l, [0, TOP, 0.95])]);

// ---- zone: the bed ------------------------------------------------------------------------------------------------------------------------
export const PLOT = Object.freeze({ dx: 0.4, dz: 0.3, z0: 1.0, soil: 0.14 });
export const bedX = (X) => (X - (V.BED.Xs[0] + V.BED.Xs.at(-1)) / 2) * (PLOT.dx / 0.0145);
export const bedZ = (T) => PLOT.z0 - ((T - V.BED.Ts[0]) / 0.1) * PLOT.dz;
const Y = TOP + PLOT.soil;
const up = (x, z, j) => { const t = 0.05 * Math.sin(j * 2.1); return [[[x, Y, z], [x + t * 0.3, Y + 0.09, z], [x + t, Y + 0.17, z]], [[x - 0.12 + t, Y + 0.27, z], [x - 0.05 + t, Y + 0.2, z], [x + t, Y + 0.16, z], [x + 0.05 + t, Y + 0.2, z], [x + 0.12 + t, Y + 0.27, z]]]; };
const down = (x, z, j) => { const s = j % 2 ? 1 : -1; return [[[x, Y, z], [x + s * 0.03, Y + 0.05, z + 0.02], [x + s * 0.13, Y + 0.035, z + 0.05], [x + s * 0.2, Y + 0.03, z + 0.03]]]; };
const plants = (id, list, of, tint, thick, alpha) => (list.length && alpha > 0.01 ? [{ id, kind: 'tubes', material: 'leaf', channel: 2, tint, thick, g: 6 * list.length, alpha, smooth: 'a sprout bends', paths: list.flatMap((c) => of(bedX(c.X), bedZ(c.T), c.row * 11 + c.col)) }] : []);
/** The gold cord: share times what the wood can hold at least, min(.9, total), is the bend. */
export const sureLine = () => [...[0.68, 0.72, 0.76, 0.8, 0.85, 0.9].map((T) => [V.Q.LAW.bend / T, T]), [V.MARK, 1.03]];
const zoneSet = set('zo', (l) => {
  const lost = V.SPROUTS.filter((c) => c.says === 'lost'); const kept = V.SPROUTS.filter((c) => c.says === 'kept'); const open = V.SPROUTS.filter((c) => c.says === 'open'); const goes = open.filter((c) => !c.lives); const stays = open.filter((c) => c.lives);
  const a = ramp(l, T5[2], T5[2] + 1.6); const b = ramp(l, T5[4], T5[4] + 0.7); const at = (X, T, h) => [bedX(X), Y + h, bedZ(T)]; const xr = V.MARK - 0.0012;
  return [...ground('zo', { size: [13, 0.06, 5] }), slab('zo-bed', 'earth', [0, TOP + PLOT.soil / 2 - 0.05, bedZ(0.65)], [4.75, PLOT.soil, 2.75], { tint: '#5a4128', g: 260 }),
    ...plants('zo-kept', kept, up, TINT.live, 0.024, 1), ...plants('zo-stays', stays, up, TINT.live, 0.024, 1), ...plants('zo-lost', lost, up, TINT.live, 0.024, 1 - a), ...plants('zo-lostdown', lost, down, '#a9793f', 0.024, a), ...plants('zo-goes', goes, up, TINT.live, 0.024, 1 - b), ...plants('zo-goesdown', goes, down, '#a9793f', 0.024, b),
    ...(l >= T5[2] - 0.2 ? [{ id: 'zo-red', kind: 'tubes', material: 'thread', channel: 3, tint: TINT.red, straight: true, thick: 0.022, g: 60, paths: [[at(xr, 0.25, 0.05), at(xr, 1.05, 0.05)]] }] : []), ...(l >= T5[3] - 0.2 ? [{ id: 'zo-gold', kind: 'tubes', material: 'thread', channel: 3, tint: TINT.gold, straight: true, thick: 0.022, g: 60, paths: [sureLine().map(([X, T]) => at(X + 0.001, T, 0.05))] }] : []),
    ...(l >= T5[1] - 0.2 ? [{ ...txt('zo-share', 'share .15 to .295', [0, TOP + 0.14, 1.5], { h: 0.23 }), rot: [-0.75, 0, 0] }, { ...txt('zo-total', 'total 1', [-1.7, Y + 0.32, bedZ(1.12)], { h: 0.23 }), rot: [-0.75, 0, 0] }] : [])];
}, (l) => [note('two others split the rest, 48 to 52', l, [0, TOP, 1.85])]);

// ---- tested, coda --------------------------------------------------------------------------------------------------------------------------
export const LINES = Object.freeze(['proved in 1973:', '  the two sure sides', 'run by us:', '  88 woods in a bed', 'loosely said:', '  "a level of activity"', 'an exception:', '  trees exactly equal']);
const testedSet = set('te', (l) => [...ground('te'), ...proof('te', [0, -0.35, 0], LINES, { h: 0.215, from: 0, froms: [1, 1, 2, 2, 3, 3, 3, 3], inks: range(8).map((i) => (i % 2 ? 'chalk' : 'gold')), w: 4.3 })], (l) => [note('a sigmoid never quite straight has a zone, no line', l)]);
const codaSet = set('co', (l) => { const x = l < T4[1] + 0.2 ? V.LOW : V.TALL; const v = x.at(clock(l, l < T4[1] + 0.2 ? 99 : T4[2], 0.9)); return [...ground('co'), ...wood('co', v, x, { l, forms: l < T4[1] + 0.2 ? ['sapling', 'sapling', 'sapling'] : ['sapling', 'tree', 'tree'] })]; });

// ================================================ choose: the hold =====================================================================
export const HOLD_START = Object.freeze({ height: 0.18, count: 0 });
const dial = (id, label, min, max, step) => Object.freeze({ id, label, min, max, step });
export const DIALS = Object.freeze([dial('height', 'height of the new neighbours', 0.08, 0.3, 0.02), dial('count', 'how many new neighbours', 0, 2, 1)]);
export const readout = (st) => `the sapling's share: ${V.num(V.holdRun(st).share, 4)}`;
export function judge(st) {
  const { fate, share } = V.holdRun(st); const lives = fate.lives[0]; const over = share >= V.MARK; const s = V.num(share, 4); const least = Math.round(st.count) === 0 || st.height >= V.SAPLING;
  if (!lives && over) return { won: true, say: `Its share is ${s}, over the mark, and still it dies. Only the run could tell.` };
  if (!lives) return { won: false, say: `Its share is ${s}, under the mark: it was sure to die.` };
  if (!least) return { won: false, say: `The new ones are the least, and they go. The sapling lives with a share of ${s} at the start.` };
  return { won: false, say: `It lives. Its share was ${s}, over the mark. Can you make it die from over the mark?` };
}
const HPLACE = Object.freeze([[0, -0.2], [-1.3, -0.4], [1.3, -0.4], [-0.66, -1.0], [0.66, -1.0]]);
export const HSCALE = 4.6;
export const HOLD_RUN = Object.freeze({ wait: 1.2, rate: 2.2, round: 11 });
export function holdLayout(st, t = 40, now = 0) {
  const { run } = V.holdRun(st); const x = run.at(t); const at = x.map((v, i) => ({ v, x: HPLACE[i][0], z: HPLACE[i][1], wide: 0.36 }));
  return [...ground('ch'), ...x.flatMap((v, i) => [...tree(`ch-t${i}`, at[i].x, at[i].z, v, { scale: HSCALE, form: 'sapling', from0: run.start[i], green: i ? 'tree' : 'sapling', seed: 1 + 3 * i, wide: 0.36 }), ...(i < 3 ? [figure(`ch-n${i}`, at[i].x, v, { ink: i ? 'chalk' : 'gold' })] : [figure(`ch-n${i}`, at[i].x, v, { y: TOP + v * HSCALE, z: -0.5, h: 0.24 })])]), ...stake('ch', ...HPLACE[0]), light('ch-light', at, now, { scale: HSCALE })];
}
/** In the hold the run starts again and again, with a rest at both ends. */
const roundAt = (time) => Math.max(0, ((((time % HOLD_RUN.round) + HOLD_RUN.round) % HOLD_RUN.round) - HOLD_RUN.wait) * HOLD_RUN.rate);
const chooseSet = set('ch', (l) => holdLayout({ height: 0.18, count: 1 }, clock(l, T4[2] + 1.2, 6), l), (l) => [note('the two old neighbours start at .16 and .17', l)]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'One more neighbour', goal: 'Choose new neighbours so that the sapling dies although its share is over the mark of .2222.',
  judge, readout, layout: (state, prev, mixed, time) => (time === undefined ? holdLayout(state) : holdLayout(state, roundAt(time), time)), labels: () => [],
  camera: Object.freeze({ ...pose({ ...VIEW.wood, look: [1.2, -0.62, 0], width: 9.6 }), phone: Object.freeze({ look: [0, -0.9, 0], span: 5 }) }),
});

export const SETS = Object.freeze({ low: lowSet, tall: tallSet, side: sideSet, law: lawSet, total: totalSet, mark: markSet, frozen: frozenSet, noise: noiseSet, totals: totalsSet, zone: zoneSet, choose: chooseSet, tested: testedSet, coda: codaSet });
export { radiusOf, PH };
