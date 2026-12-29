/**
 * Film w20 (book gw): a dabbing machine, ours. Two ink brushes (bamboo handle, brass ferrule, hair) hang from one arm, which a carriage carries along a
 * rail: to the paper, where both tips dab, and back to two wet felt pads. The strip of blotting paper lies on a sloping desk and is drawn from one roll to
 * the other between dabs. Waxed lines across it keep each dab in its own lane, so that the ink can only run down the lane.
 *
 * THE LENGTH OF A DAB IS THE INK GIVEN, THE DARK LENGTH OF THE HAIR IS THE INK LEFT, both to scale (LANE.k, HAIR.h).
 */
import { set, lab, win, ease, clamp01, txt, range, TOP, lerp, board, ground, curve } from './w18-kit.js';

export { set, lab, win, ease, clamp01, txt, range, TOP, lerp, curve };
const { cos, sin, PI } = Math; const TILT = (38 * PI) / 180;
export const TINT = Object.freeze({ broad: '#d2421a', fine: '#1d4fc4', broadPale: '#eaa58c', finePale: '#8fb0ec', broadInk: '#8e240a', fineInk: '#0e2f86', paper: '#efe8d6', rule: '#b9b39f', wax: '#a9762c', field: '#faf6ea', hair: '#f3ead3', bamboo: '#cda761', wood: '#6b5135', dark: '#54402b', felt: '#8a8175' });
/** The desk: height and depth of its upper edge, the length of its slope. */
export const DESK = Object.freeze({ y: 1.5, z: -0.35, len: 1.5, left: -2.66, right: 1.66 });
/** The lanes: where a dab begins on the slope, how long the ink of a whole store would run, how wide. */
export const LANE = Object.freeze({ s0: 0.05, k: 3.7, w: 0.19 });
/** Where the brushes stand: over the paper, and how far off the pads are. gap: from the broad to the fine one; pitch: the paper's step. */
export const PLACE = Object.freeze({ x: 0.88, gap: 0.28, pitch: 0.66, pad: 1.24, z: -0.3 }); export const HAIR = Object.freeze({ h: 0.6 });
/** A point on the paper: x along the strip, s down the slope, h above the sheet. */
export const onPaper = (x, s, h = 0) => [x, TOP + DESK.y - s * cos(TILT) + h * sin(TILT), DESK.z + s * sin(TILT) + h * cos(TILT)];
const plate = (id, x, s, h, outline, material, tint, o = {}) => ({ id, kind: 'extrude', material, channel: 1, tint, pos: onPaper(x, s, h), rot: [-TILT, 0, 0], outline, depth: 0.02, bevel: 0, g: 40, ...o });
const box = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const bar = (id, a, b, thick, material = 'wood', o = {}) => ({ id, kind: 'bar', material, channel: 1, ...(material === 'wood' ? { tint: TINT.dark } : {}), a, b, thick, g: 14, ...o });
const P = (x, y, z) => [x, TOP + y, z];

// ---- the time of a train ------------------------------------------------------------------------------------------------------------------------
/** `count` dabs from t0 on, one every `period` seconds of the film. */
export const beats = (t0, period, count) => range(count).map((i) => t0 + i * period);
const CONTACT = 0.12; const GO = [0.14, 0.38]; const FILL = [0.4, 0.76]; const BACK = 0.8;
/**
 * The machine at film time l. times: when each dab lands; period: how long one round takes (a longer gap is spent waiting on the pad); stay: seconds the
 * tips rest on the paper after a dab (for looking), the same for all or by the dab's number.
 */
export function clock(l, times, { period = 1, stay: rests = 0 } = {}) {
  let k = 0; while (k < times.length && l >= times[k]) k += 1; const stay = typeof rests === 'number' ? rests : rests[k] ?? 0; const gap = k && k < times.length ? times[k] - times[k - 1] : period; const g = Math.min(period, k ? Math.max(gap - stay, 0.05) : period);
  let u = 1; if (k) { const dt = l - times[k - 1]; const c = CONTACT * g; u = dt < c ? dt / g : dt < c + stay ? CONTACT : (dt - stay) / g; u = Math.min(u, FILL[1]); }
  if (k < times.length) { const back = 1 - (times[k] - l) / g; if (back > (k ? BACK : 0)) u = Math.max(k ? u : 0, back > BACK ? back : FILL[1]); else if (!k) u = FILL[1]; }
  const out = ease(clamp01((u - GO[0]) / (GO[1] - GO[0]))); const home = u > BACK ? ease((u - BACK) / (1 - BACK)) : 0; const place = out - home; const more = k < times.length;
  return { k, place, lift: 0.18 * sin(PI * clamp01(place)), give: k ? clamp01(u / 0.1) : 0, soak: k ? ease(clamp01((l - times[k - 1]) / (0.34 * g))) : 0, fill: k ? clamp01((u - FILL[0]) / (FILL[1] - FILL[0])) : 1, step: k ? Math.max(0, k - 1) + (more ? out : 0) : 0 };
}
/** What is in the hair now: full before the first dab, then from before to after in the dab, then up to the next store on the pad. */
export function hairOf(run, c) { if (!c.k) return 1; const i = c.k - 1; const low = lerp(run.before[i], run.left[i], c.give); return c.fill > 0 ? lerp(run.left[i], run.before[i + 1], c.fill) : low; }
/** The dabs on the strip now: their number, place and length. */
export function dabsOf(run, c) { return range(c.k).map((i) => ({ n: i + 1, off: -PLACE.pitch * (c.step - i), length: LANE.k * run.given[i] * (i === c.k - 1 ? c.soak : 1) })); }

// ---- the parts of the machine -------------------------------------------------------------------------------------------------------------------
const SHAPE = Object.freeze({ broad: [[0, 0], [0.085, 0.004], [0.112, 0.045], [0.122, 0.16], [0.124, 0.32], [0.1, 0.48], [0.07, 0.6]], fine: [[0, 0], [0.022, 0.025], [0.062, 0.1], [0.108, 0.22], [0.124, 0.34], [0.1, 0.48], [0.07, 0.6]] });
const radiusAt = (p, y) => { let i = 1; while (i < p.length - 1 && p[i][1] < y) i += 1; const [a, b] = [p[i - 1], p[i]]; return lerp(a[0], b[0], clamp01((y - a[1]) / (b[1] - a[1]))); };
/** One brush, its tip at [x, y, z]; ink: 0..1. */
function brush(q, kind, [x, y, z], ink) {
  const p = SHAPE[kind]; const id = (n) => `${q}-${kind}-${n}`; const turned = (n, dy, profile, material, o = {}) => ({ id: id(n), kind: 'lathe', material, channel: 1, pos: [x, y + dy, z], profile, g: 26, ...o }); const top = HAIR.h * ink;
  const wet = [...p.filter((v) => v[1] < top - 1e-6), [radiusAt(p, top), top]].map(([r, h]) => [r === 0 ? 0 : r + 0.004, h]);
  return [turned('hair', 0, p, 'wax', { tint: TINT.hair, g: 30 }), turned('ink', -0.003, [...wet, [0, top]], 'wax', { channel: 3, tint: TINT[`${kind}Ink`], g: 40 }),
    turned('ferrule', 0.58, [[0.074, 0], [0.078, 0.02], [0.062, 0.13], [0.05, 0.14]], 'brass'), turned('handle', 0.7, [[0.043, 0], [0.043, 0.2], [0.048, 0.21], [0.043, 0.22], [0.043, 0.42], [0.048, 0.43], [0.043, 0.44], [0.043, 0.6], [0, 0.61]], 'wood', { tint: TINT.bamboo })];
}
/** Frame, desk, rolls and pads: all that does not move. */
function frame(q) {
  const z = PLACE.z; const id = (n) => `${q}-frame-${n}`; const deskId = (n) => `${q}-desk-${n}`; const padX = [PLACE.x + PLACE.pad, PLACE.x + PLACE.pad + PLACE.gap]; const mid = (padX[0] + padX[1]) / 2;
  const leg = (n, x, s) => { const a = onPaper(x, s, -0.09); return bar(deskId(n), a, [a[0], TOP, a[2]], 0.035); };
  return [
    ...[-2.95, 2.95].flatMap((x, i) => [bar(id(`post${i}`), P(x, 0, z), P(x, 3.09, z), 0.04), bar(id(`foot${i}`), P(x, 0.04, z - 0.3), P(x, 0.04, z + 0.3), 0.04)]), bar(id('rail'), P(-2.95, 3.05, z), P(2.95, 3.05, z), 0.028, 'iron'),
    plate(deskId('top'), 0, 0, -0.055, box(DESK.left, DESK.right, -DESK.len, 0), 'wood', TINT.wood, { depth: 0.06, g: 90 }), leg('leg0', -2.5, 1.35), leg('leg1', 1.5, 1.35), leg('leg2', -2.5, 0.12), leg('leg3', 1.5, 0.12),
    ...[[-2.77, 0], [1.77, 1]].map(([x, i]) => bar(`${q}-roll-${i ? 'new' : 'used'}`, onPaper(x, -0.02, -0.065), onPaper(x, DESK.len + 0.02, -0.065), 0.075, 'chalk', { tint: TINT.paper, g: 24 })),
    bar(`${q}-pad-post`, P(mid, 0, z), P(mid, 1.28, z), 0.045), { id: `${q}-pad-foot`, kind: 'lathe', material: 'wood', channel: 1, tint: TINT.dark, pos: P(mid, 0, z), profile: [[0, 0], [0.26, 0], [0.24, 0.05], [0, 0.06]], g: 16 },
    { id: `${q}-pad-tray`, kind: 'extrude', material: 'brass', channel: 1, pos: P(mid, 1.27, z), outline: [[-0.33, 0], [0.33, 0], [0.33, 0.12], [0.305, 0.12], [0.305, 0.03], [-0.305, 0.03], [-0.305, 0.12], [-0.33, 0.12]], depth: 0.5, bevel: 0.004, g: 30 },
    ...['broad', 'fine'].map((k, i) => ({ id: `${q}-pad-${k}`, kind: 'slab', material: 'earth', channel: 2, tint: TINT[`${k}Ink`], pos: P(padX[i], 1.4, z), size: [0.17, 0.09, 0.34], g: 30 })),
  ];
}
/** The strip with its waxed lanes and the dabs in them; numbers: the count under each pair. */
function strip(q, c, runs, { numbers = true } = {}) {
  const inside = (x, half) => x - half > DESK.left - 0.03 && x + half < DESK.right + 0.03; const out = [plate(`${q}-paper-strip`, 0, 0, -0.012, box(-2.72, 1.72, -DESK.len, 0), 'chalk', TINT.paper, { depth: 0.024, g: 90 })];
  const mid = PLACE.x + PLACE.gap / 2; const first = Math.floor(c.step) - 7; // fields are printed on the whole strip, also where no dab has come yet
  range(10).forEach((j) => { const i = first + j; const x = mid - PLACE.pitch * (c.step - i); if (inside(x, 0.29)) out.push(plate(`${q}-paper-field${((i % 10) + 10) % 10}`, x, 0, 0.004, box(-0.265, 0.265, -DESK.len + 0.01, -0.13), 'chalk', TINT.field, { depth: 0.01, g: 14 }), { id: `${q}-paper-wax${((i % 10) + 10) % 10}`, kind: 'tubes', straight: true, material: 'chalk', channel: 1, tint: TINT.wax, paths: [-0.245, -0.035, 0.035, 0.245].map((d) => [onPaper(x + d, 0.03, 0.012), onPaper(x + d, 1.29, 0.012)]), thick: 0.0055, g: 12, float: 'lines of wax printed on the paper' }); });
  for (const v of [0.1, 0.2, 0.3]) out.push(plate(`${q}-paper-rule${Math.round(v * 10)}`, 0, LANE.s0 + LANE.k * v, 0.012, box(DESK.left, DESK.right, -0.005, 0.005), 'chalk', TINT.rule, { depth: 0.008, g: 10 }));
  ['broad', 'fine'].forEach((kind, i) => dabsOf(runs[kind], c).forEach(({ n, off, length }) => { const x = PLACE.x + i * PLACE.gap + off; if (length > 0.004 && inside(x, LANE.w / 2)) { const r = Math.min(0.05, length / 2); const w = LANE.w / 2; out.push(plate(`${q}-dab-${kind}${n}`, x, LANE.s0, 0.024, [[-w, 0], [-w, -length + r], [-w + 0.3 * r, -length + 0.3 * r], [-w + r, -length], [w - r, -length], [w - 0.3 * r, -length + 0.3 * r], [w, -length + r], [w, 0]], 'wax', TINT[kind], { channel: 3, depth: 0.016, g: 26 })); } }));
  if (numbers) range(c.k).forEach((i) => { const x = mid - PLACE.pitch * (c.step - i); if (inside(x, 0.2)) { const p = onPaper(x, 1.38, 0.05); out.push({ ...txt(`${q}-dab-n${i + 1}`, String(i + 1), p, { h: 0.2, ink: 'chalk', align: 'center' }), tint: '#3a332a', rot: [-TILT, 0, 0] }); } });
  return out;
}
/** The whole machine at a moment of a train: c from clock(), runs { broad, fine }. */
export function machine(q, c, runs, o = {}) {
  const z = PLACE.z; const x = PLACE.x + PLACE.pad * c.place; const y = TOP + lerp(DESK.y - LANE.s0 * cos(TILT) + 0.02, DESK.y - 0.005, c.place) + c.lift; const mid = x + PLACE.gap / 2; const back = z - 0.11; const id = (n) => `${q}-arm-${n}`;
  return [ground(q, 4.2), ...board(q, 3.05, 5.7, 0, BZ), ...frame(q), ...strip(q, c, runs, o), ...brush(q, 'broad', [x, y, z], hairOf(runs.broad, c)), ...brush(q, 'fine', [x + PLACE.gap, y, z], hairOf(runs.fine, c)),
    bar(id('clamp'), [x - 0.1, y + 1.05, back], [x + PLACE.gap + 0.1, y + 1.05, back], 0.045, 'brass'), bar(id('rod'), [mid, y + 1.05, back], [mid, y + 1.7, back], 0.022, 'iron'),
    ...['broad', 'fine'].map((k, i) => ({ id: `${q}-${k}-collar`, kind: 'ring', material: 'brass', channel: 1, pos: [x + i * PLACE.gap, y + 1.05, z], rot: [PI / 2, 0, 0], radius: 0.058, thick: 0.017, g: 10 })),
    { id: id('carriage'), kind: 'extrude', material: 'brass', channel: 1, pos: [mid, TOP + 3.05, z - 0.05], outline: box(-0.2, 0.2, -0.075, 0.075), depth: 0.24, bevel: 0.01, g: 20 }];
}

// ---- the slate ----------------------------------------------------------------------------------------------------------------------------------
export const BZ = -1.0; export const on = (x, y, z = 0) => [x, TOP + y, BZ + 0.12 + z]; export const LEFT = -2.62;
/** Words on the slate: 12 pixels and more on a phone. */
export const TEXT = 0.2;
export const say = (id, text, y, o = {}) => txt(id, text, on(o.x ?? LEFT, y), { h: TEXT, align: 'left', ...o });
/** A bar drawn on the slate, from (x0, y0) to (x1, y1). */
export const block = (id, x0, x1, y0, y1, tint, z = 0) => ({ id, kind: 'extrude', material: 'chalk', channel: 3, tint, pos: on((x0 + x1) / 2, (y0 + y1) / 2, z), outline: box(-Math.abs(x1 - x0) / 2, Math.abs(x1 - x0) / 2, -Math.abs(y1 - y0) / 2, Math.abs(y1 - y0) / 2), depth: 0.03, bevel: 0, g: 24, float: 'a bar drawn on the slate' });
export const LARGE = Object.freeze({ k: 7.5, x: LEFT, y: [2.16, 1.9], h: 0.2 });
/** The two dabs of one number, drawn large on the slate, and what the broad one is of the fine. */
export function large(q, [a, b], per) {
  const [ya, yb] = LARGE.y; const x = (v) => LARGE.x + LARGE.k * v; const put = (id, v, y, tint, ink, t) => [block(`${q}-large-${id}`, LARGE.x, x(v), y - LARGE.h / 2, y + LARGE.h / 2, tint), say(`${q}-large-${id}n`, t, y, { x: x(v) + 0.08, ink })];
  return [...put('broad', a, ya, TINT.broad, 'gold', per), ...put('fine', b, yb, TINT.fine, 'ice', '100 %')];
}
/** One bar a pair: how far the broad dab stands above (or below) the fine one, the fine one being 100. */
export const CHART = Object.freeze({ x: LEFT + 0.05, y: 2.04, k: 0.74, w: 3.1 });
export function chart(q, per, upTo, count) {
  const w = CHART.w / count; const out = [block(`${q}-chart-line`, CHART.x - 0.03, CHART.x + CHART.w, CHART.y - 0.007, CHART.y + 0.007, '#f3efe4', 0.03)];
  range(Math.min(upTo, count)).forEach((i) => { const v = ((per(i + 1) - 100) / 100) * CHART.k; const d = Math.sign(v) * Math.max(Math.abs(v), 0.012); /* a bar too short to see is drawn as a hair's breadth on its side */ const x = CHART.x + w * i; out.push(block(`${q}-chart-bar${i + 1}`, x + 0.12 * w, x + 0.88 * w, CHART.y, CHART.y + d, d > 0 ? '#ff8a5c' : '#6d9dff')); });
  return out;
}
