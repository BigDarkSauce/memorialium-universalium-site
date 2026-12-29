/**
 * Dive w09d3: pots over flames. A pot warms by its flame and cools in proportion to its warmth, which is the leaky law with a level of rest; so a flame can be too
 * small for a line, as a trickle of sand can not. Then pebbles on balances, and three drums on one shaft that lift three arms. Laws: js/core/gw/races.js.
 */
import { B, set, room, note, slate, say, from, field, axes, curve, strip, slab, bar, lathe, ring, rails, bent, text, range, at, TOP, WALL, thermometer, pot, kettle, lamp, steam, valve, flag, fall, COPPER, STEEL, BRASS, IRON, HOT, COLD, clamp01 } from './w09-dives2-kit.js';
import * as V from './w09-dives2-values.js';

const { max, min, PI, sin, cos, hypot, atan2, acos } = Math; const RED = '#d3202a'; const pos = (v) => max(v, 0);
const up = (v, line, wide = 0.12) => clamp01((v - line) / wide);

// ---- three waits ---------------------------------------------------------------------------------------------------------------------------------------
const RATE = 1.5; const STARTS = Object.freeze([0.9, B[1] + 0.1, B[2] + 0.3, B[3] + 0.3, B[4] + 0.3]); const WHICH = Object.freeze([0, 0, 1, 2, 3]);
export function waitAt(l) {
  const k = max(0, STARTS.findLastIndex((s) => l >= s - 0.25)); const i = WHICH[k]; const p = V.RUNS[i]; const end = Number.isFinite(V.WAITS[i].all) ? V.WAITS[i].all + 0.35 : 9; const t = max(0, min(end, (l - STARTS[k]) * RATE * (i === 3 ? 1.8 : 1)));
  return { k, i, p, t, kettle: V.first(p, t), pot: V.second(p, t), way: Number.isFinite(V.WAITS[i].kettle) ? clamp01((t - V.WAITS[i].kettle) / p.lag) : 0 };
}
const PIPE = [at(-1.45, 1.2, 0), at(-1.45, 1.6, 0), at(1.05, 1.6, 0), at(1.05, 1.2, 0)]; const X0 = -1.08; const SC = 1.02; const NAMES = Object.freeze(['small flame', 'large flame', 'wide valve', 'tiny flame']);
const kettleSet = set('na', (l) => { const q = 'na'; const s = waitAt(l); const flow = pos(V.first(s.p, s.t - (s.way * s.p.lag) / 2) - s.p.d) * (s.way > 0 ? 1 : 0) + (s.way > 0 ? 0.12 : 0);
  const rows = [1, 2, 3, 4].flatMap((k) => { if (s.k < k) return []; const i = WHICH[k]; const w = V.WAITS[i]; const t = s.k === k ? s.t : 99; const cut = [w.kettle, w.kettle + w.way, w.all]; const n = k + 0.15; const y = { ink: 'chalk' };
    if (i === 3) return [say(`${q}-w-n${k}`, NAMES[i], n, y), say(`${q}-w-t${k}`, 'never', n, { x: X0, ink: 'rose' })]; const part = (a, b) => max(0, min(t, b) - a) * SC;
    return [say(`${q}-w-n${k}`, NAMES[i], n, y), ...strip(`${q}-w-a${k}`, X0, part(0, cut[0]), n, 'gold'), ...strip(`${q}-w-b${k}`, X0 + cut[0] * SC, part(cut[0], cut[1]), n, 'chalk'), ...strip(`${q}-w-c${k}`, X0 + cut[1] * SC, part(cut[1], cut[2]), n, 'ice'), ...(t >= cut[2] ? [say(`${q}-w-t${k}`, V.r2(w.all), n, { x: 2.12 })] : [])]; });
  return [...room(q, WALL), ...kettle(`${q}-kettle`, -1.45, COPPER), ...pot(`${q}-second`, 1.05, STEEL), ...lamp(`${q}-under`, -1.45, s.p.I, l), ...thermometer(`${q}-warm`, -2.4, 0.1, s.kettle, [[1, RED]], 1, -1.45), ...thermometer(`${q}-late`, 2.0, 0.1, s.pot, [[1, RED]], -1, 1.05),
    ...steam(`${q}-line`, PIPE, s.way, flow, l), ...valve(`${q}-line`, -0.25, 1.6, s.p.g / 4), ...flag(`${q}-reply`, 2.6, up(s.pot, 1)),
    ...from(l, B[1], [say(`${q}-w-k`, 'kettle', 0, { ink: 'gold' }), say(`${q}-w-p`, 'pipe', 0, { x: X0 }), say(`${q}-w-s`, 'pot', 0, { x: 0, ink: 'ice' }), say(`${q}-w-u`, 'all', 0, { x: 2.12 })]), ...from(l, B[1], rows)]; },
(l) => [note(l < B[3] ? 'ours: steam for signals; time in cooling times of a pot' : 'the valve stands for the trace that practice leaves', l)]);

// ---- who starts first ------------------------------------------------------------------------------------------------------------------------------------
export function lineAt(l) {
  const k = l < B[1] ? 0 : l < B[2] ? 1 : l < B[3] ? 2 : 3; const t = max(0, (l - (k ? B[k] + 0.45 : 1.3)) * (k ? 1.1 : 0.55)); const late = [0, 0, V.TWO.soon, V.TWO.late][k]; const big = k === 3 ? V.TWO.largest : V.TWO.large; const stop = [1.3, 1.9, 1.9, 2.3][k]; const u = min(t, stop); const line = k ? 1 : 0;
  return { k, t: u, late, line, big, small: V.first({ I: V.TWO.small }, u), large: V.first({ I: big }, u - late), lit: u >= late && l > 1 };
}
const lineSet = set('nb', (l) => { const q = 'nb'; const s = lineAt(l); const lift = s.k ? clamp01((l - B[1]) / 0.4) : 0; const lines = [[s.k ? lift : 0.005, RED]]; const fly = (v) => (s.line ? up(v, 1, 0.05) : up(v, 0.02, 0.05)); const f = V.FIRSTS[s.k]; const k = 1.35; const x = -0.62; const go = s.t;
  const row = (id, n, name, wait, end, ink) => [say(`${q}-w-${id}n`, name, n, { ink }), ...strip(`${q}-w-${id}a`, x, min(go, wait) * k, n, 'grey'), ...strip(`${q}-w-${id}b`, x + wait * k, pos(min(go, end) - wait) * k, n, ink), ...(go >= end - 1e-6 ? [say(`${q}-w-${id}t`, V.r2(end), n, { x: 2.14 })] : [])];
  return [...room(q, WALL), ...kettle(`${q}-small`, -1.2, COPPER), ...kettle(`${q}-large`, 1.2, COPPER, -1), ...lamp(`${q}-left`, -1.2, l > 1 ? V.TWO.small : 0, l), ...lamp(`${q}-right`, 1.2, s.lit ? s.big : 0, l), ...thermometer(`${q}-warm`, -2.15, 0.1, s.small, lines, 1, -1.2), ...thermometer(`${q}-hot`, 2.15, 0.1, s.large, lines, -1, 1.2), ...flag(`${q}-first`, -0.45, fly(s.small)), ...flag(`${q}-second`, 0.45, fly(s.large)),
    ...from(l, 3.4, [say(`${q}-w-h`, 'from the first flame to the flag', 0), ...row('s', 1.5, 'small flame', 0, f[0], 'gold'), ...row('l', 2.9, 'larger flame', s.late, f[1], 'ice')])]; },
(l) => [note(l < B[2] ? 'time in cooling times of a pot; no flag before its line' : 'grey: not yet lit. His rule; our numbers', l)]);

// ---- the masked reply ------------------------------------------------------------------------------------------------------------------------------------
const MASK = Object.freeze([[1.2, 0], [B[1], 1.1], [B[1] + 1.7, 3.2], [B[2], 4.2], [B[3] - 0.15, 9]]); const MASK2 = Object.freeze([[B[3] + 0.2, 0], [B[3] + 1.9, 2.6], [B[3] + 4.4, 8]]);
export function maskAt(l) { const own = l >= B[3]; const t = V.clock(l, own ? MASK2 : MASK); const r = V.reply(own ? V.OWN : 0); return { own, t: max(0, t), A: V.at(r.A, max(0, t), r.h), B: V.at(r.B, max(0, t), r.h), src: V.first({ I: V.REPLY.I }, t) }; }
const side = (q, id, x, m, flow, l) => { const s = m; return [...pot(`${q}-${id}`, x, STEEL), ...thermometer(`${q}-${id}-warm`, x + Math.sign(x) * 0.95, 0.1, flow, [[V.REPLY.low, COLD], [V.LINE, RED]], -Math.sign(x), x), ...flag(`${q}-${id}-reply`, x - Math.sign(x) * 0.78, up(flow, V.LINE, 0.08), -0.38),
  rails(`${q}-${id}-shower-pipe`, [[at(-x * 1.08, 1.08, -0.25), at(-x * 1.08, x > 0 ? 2.08 : 1.96, -0.25), at(x * 1.18, x > 0 ? 2.08 : 1.96, -0.25), at(x * 1.18, x > 0 ? 2.08 : 1.96, 0.05)]], 0.026, 'brass', COLD), lathe(`${q}-${id}-shower-rose`, at(x * 1.18, (x > 0 ? 2.08 : 1.96) - 0.09, 0.05), [[0, 0], [0.1, 0], [0.09, 0.03], [0.03, 0.09], [0, 0.09]], 'brass', COLD, { g: 8, float: 'the rose hangs on its pipe' }), slab(`${q}-${id}-tray`, 'iron', '#4c565e', at(x, 0.05, 0.1), [0.95, 0.05, 0.7], { g: 14 }),
  ...(s > 0.02 ? [...fall(`${q}-${id}-shower`, at(x * 1.18, x > 0 ? 1.97 : 1.85, 0.05), at(x * 1.18, 1.155, 0.05), 0.02 + 0.035 * Math.sqrt(s), COLD, l), ...fall(`${q}-${id}-runoff`, at(x * 1.18 + Math.sign(x) * 0.14, 0.84, 0.12), at(x * 1.18 + Math.sign(x) * 0.14, 0.09, 0.12), 0.02 + 0.03 * Math.sqrt(s), COLD, l)] : [])]; };
const maskSet = set('nc', (l) => { const q = 'nc'; const s = maskAt(l); const c = V.REPLY.c; const low = V.REPLY.low; const src = clamp01((s.t - 0.69) / 0.3); const send = pos(s.src - 1); const p1 = [at(-0.12, 1.2, 0), at(-0.12, 1.55, 0), at(-1.5, 1.55, 0), at(-1.5, 1.2, 0)]; const p2 = [at(0.12, 1.2, 0), at(0.12, 1.55, 0), at(1.5, 1.55, 0), at(1.5, 1.2, 0)]; const f = field(1); const T = 9; const k = 3.1; const r = V.reply(s.own ? V.OWN : 0); const n = V.alone(); const u = clamp01(s.t / T);
  return [...room(q, WALL), ...kettle(`${q}-kettle`, 0, COPPER), ...lamp(`${q}-under`, 0, l > 1 ? V.REPLY.I : 0, l), ...side(q, 'left', -1.5, c * pos(s.B - low), s.A, l), ...side(q, 'right', 1.5, c * pos(s.A - low), s.B, l), ...lamp(`${q}-right-own`, 1.5, s.own ? V.OWN * 0.9 : 0, l, 0.09), ...steam(`${q}-wide`, p1, src, send * 1.6, l), ...steam(`${q}-thin`, p2, src, send * 0.25, l), ...valve(`${q}-wide`, -0.62, 1.55, 1), ...valve(`${q}-thin`, 0.62, 1.55, 0.4),
    ...from(l, 3.4, [say(`${q}-w-0`, 'wide', 0, { ink: 'gold' }), say(`${q}-w-1`, 'narrow', 0, { x: -1.9, ink: 'ice' }), ...(s.own ? [say(`${q}-w-3`, 'own flame', 0, { x: -0.8, ink: 'ice' })] : l > B[2] ? [say(`${q}-w-2`, `narrow alone: ${V.r2(V.alone().B.at(-1))}`, 0, { x: -0.4, ink: 'grey' })] : []), axes(`${q}-w-axes`, f), { id: `${q}-w-line`, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint: '#ff9d8a', thick: 0.009, g: 12, paths: [[f.p(0, 1 / k), f.p(1, 1 / k)]] }, ...curve(`${q}-w-A`, f, (v) => V.at(r.A, v * T, r.h) / k, u, { ink: 'gold' }), ...curve(`${q}-w-B`, f, (v) => V.at(r.B, v * T, r.h) / k, u, { ink: 'ice' }), ...(!s.own && l > B[2] ? curve(`${q}-w-C`, f, (v) => V.at(n.B, v * T, n.h) / k, 1, { ink: 'grey', thick: 0.009 }) : [])])]; },
(l) => [note(l < B[3] ? 'red mark: flag; blue mark: cold water. Our numbers' : 'told in words in the paper; the run is ours', l)]);

// ---- more than all the others ----------------------------------------------------------------------------------------------------------------------------
const HUES = Object.freeze(['#f0b32a', '#4a9fe6', '#ef6a5b']); const K = 1; const STOP = 0.4;
export function mostAt(l) {
  const k = l < B[1] ? 0 : l < B[2] ? 1 : l < B[3] ? 2 : 3; const on = [1.6, B[1] + 0.3, B[2] + 0.4, B[3] + 0.5][k]; const t = max(0, (l - on) * (k === 3 ? 0.55 : k === 0 ? 0 : 0.7)); const shares = k === 2 ? V.CLAIMS.none : V.CLAIMS.one;
  const pans = k === 3 ? V.CLAIMS.race.map(([a, b]) => ({ own: a, rest: [b] })) : shares.map((a, i) => ({ own: a, rest: shares.filter((_, j) => j !== i) })); return { k, t, scales: pans.map((p) => { const net = V.net(p.own, p.rest.reduce((a, b) => a + b, 0)); return { ...p, net, x: max(-STOP, min(STOP, net * (1 - Math.exp(-t)))) }; }) };
}
const ARM = 0.5; const pebbles = (n, from0, cx, y) => range(n).map((j) => { const i = from0 + j; return at(cx + ((i % 5) - 2) * 0.13, y + 0.068 + Math.floor(i / 5) * 0.125, 0.04); });
function scale(q, i, x, s, race) {
  const a = s.x * K; const by = 1.92; const end = (e) => [x + e * ARM * cos(a), by + (e < 0 ? -1 : 1) * sin(a) * ARM]; const py = (e) => end(e)[1] - 0.95; const id = `${q}-scale${i}`; let n = 0; const others = s.rest.flatMap((c, j) => { const hue = race ? '#c8ced4' : HUES[range(3).filter((v) => v !== i)[j]]; const pts = pebbles(c, n, end(1)[0], py(1)); n += c; return [{ id: `${id}-rest${j}`, kind: 'spheres', material: 'stone', channel: 3, tint: hue, points: pts, radius: 0.06, g: 10 }]; });
  const own = race ? HUES[0] : HUES[i]; const pan = (e, w) => [lathe(`${id}-${w}-pan`, at(end(e)[0], py(e) - 0.04, 0.04), [[0, 0], [0.34, 0], [0.38, 0.05], [0.36, 0.05], [0.33, 0.03], [0, 0.03]], 'brass', BRASS, { g: 16, float: 'a pan on its cords' }), rails(`${id}-${w}-cords`, [-0.35, 0.35].map((u) => [at(end(e)[0], end(e)[1], 0.04), at(end(e)[0] + u, py(e), 0.04)]), 0.009, 'thread', '#e9e2d0', { g: 8 })];
  return [bar(`${id}-post`, at(x, 0, -0.1), at(x, by, -0.1), 0.045, 'iron', IRON), lathe(`${id}-foot`, at(x, 0, -0.1), [[0, 0], [0.24, 0], [0.2, 0.05], [0.05, 0.09], [0, 0.09]], 'iron', IRON, { g: 10 }), bar(`${id}-beam`, [...at(...end(-1), 0)], [...at(...end(1), 0)], 0.035, 'brass', BRASS), ...pan(-1, 'own'), ...pan(1, 'all'), { id: `${id}-own`, kind: 'spheres', material: 'stone', channel: 3, tint: own, points: pebbles(s.own, 0, end(-1)[0], py(-1)), radius: 0.06, g: 12 }, ...others,
    lathe(`${id}-stop`, at(x - ARM * cos(STOP), 0, 0.04), [[0, 0], [0.1, 0], [0.05, 0.05], [0.05, by - 0.95 - ARM * sin(STOP) - 0.05], [0, by - 0.95 - ARM * sin(STOP) - 0.05]], 'iron', s.x >= STOP - 1e-6 ? '#35c46a' : HOT, { g: 12 })];
}
const mostSet = set('nd', (l) => { const q = 'nd'; const s = mostAt(l); const race = s.k === 3; const xs = [-2, 0, 2];
  const words = race ? [...from(l, B[3] + 0.3, V.CLAIMS.race.map(([a, b], i) => say(`${q}-w-r${i}`, `${a} : ${b}`, 1.2, { x: xs[i], align: 'center', ink: 'gold' }))), ...from(l, B[3] + 0.3, [say(`${q}-w-h`, 'time until the pan touches its post', 0)]), ...from(l, B[3] + 1.9, V.CLAIMS.race.map((c, i) => say(`${q}-w-t${i}`, V.r2(V.raceTime(c)), 2.6, { x: xs[i], align: 'center' })))]
    : from(l, s.k ? B[s.k] : 3.4, [say(`${q}-w-h`, 'own pebbles : all the others', 0), ...s.scales.map((c, i) => say(`${q}-w-r${i}`, `${c.own} : ${c.rest.reduce((a, b) => a + b, 0)}`, 1.6, { x: xs[i], align: 'center', ink: c.own > 5 ? 'gold' : 'chalk' })), ...(s.k ? s.scales.map((c, i) => say(`${q}-w-a${i}`, c.own > 5 ? 'answers' : 'silent', 3, { x: xs[i], align: 'center', ink: c.own > 5 ? 'gold' : 'grey' })) : [])]);
  return [...room(q, WALL), ...s.scales.flatMap((c, i) => scale(q, i, xs[i], c, race)), ...words]; },
(l) => [note(l < B[3] ? 'only if all signals come together and add in proportion' : 'time in decay times; our numbers', l)]);

// ---- one gesture -----------------------------------------------------------------------------------------------------------------------------------------
const PULL = 1.1; const HALF = 0.5; export const GRIPS = Object.freeze([-2.05, -0.35, 1.35]); const LONG = 0.9; const HY = 0.72; const DY = 1.95; const RAD = V.DRUMS.map((p) => p * 0.4); const UNITS = 1.7;
export function handAt(l) {
  if (l < B[1]) return { k: 0, I: 0, t: 0, L: [0, 0, 0], pins: false }; const k = l < B[2] ? 1 : l < B[3] ? 2 : 3; const I = V.COMMANDS[k - 1]; const raw = max(0, (l - B[k] - 0.15) * UNITS); const stop = k === 3 ? V.when(I, HALF) : V.when(I); const t = min(raw, stop); return { k, I, t, L: V.wound(I, t), pins: k > 1 || t >= V.when(I, HALF), done: raw >= stop };
}
/** The angle of an arm whose string has come in by s. */
export function lift(s) { const [dx, dy] = [LONG, DY - HY]; const D = hypot(dx, dy); const string = dy - s; return atan2(dy, dx) - acos((LONG * LONG + D * D - string * string) / (2 * LONG * D)); }
const tip = (i, s) => { const a = lift(s); return [GRIPS[i] - 0.45 + LONG * cos(a), HY + LONG * sin(a)]; };
const gestureSet = set('ne', (l) => { const q = 'ne'; const s = handAt(l); const turn = (s.L[1] * PULL) / RAD[1]; const c = 2.62; const half = V.DRUMS.map((p) => (p / V.DRUMS[1]) * V.SHUT * HALF * PULL);
  return [...room(q, WALL), bar(`${q}-shaft`, at(-2.6, DY, 0), at(c, DY, 0), 0.03, 'iron', IRON, { g: 20 }), rails(`${q}-stand`, [[at(-2.6, 0, 0), at(-2.6, DY, 0)], [at(2.35, 0, 0), at(2.35, DY, 0)]], 0.045, 'wood', '#5b3f25'), rails(`${q}-crank`, [[at(c, DY, 0), at(c, DY + 0.24 * cos(turn), 0.24 * sin(turn)), at(c + 0.2, DY + 0.24 * cos(turn), 0.24 * sin(turn))]], 0.03, 'iron', HOT, { g: 10 }),
    ...GRIPS.flatMap((x, i) => { const w = s.L[i] * PULL; const [tx, ty] = tip(i, w); const [hx, hy] = [x - 0.45, HY]; const [px, py] = tip(i, half[i]); const mid = [(hx + tx) / 2, (hy + ty) / 2]; return [{ ...ring(`${q}-drum${i}`, at(x + 0.45, DY, 0), RAD[i], 0.02, 'wood', '#a9743f'), rot: [0, PI / 2, 0] }, bar(`${q}-spool${i}`, at(x + 0.33, DY, 0), at(x + 0.57, DY, 0), RAD[i], 'wood', '#a9743f', { g: 14 }), bar(`${q}-post${i}`, at(hx, 0, -0.05), at(hx, hy + 0.05, -0.05), 0.06, 'wood', '#6b4a2e'), bar(`${q}-arm${i}`, at(hx, hy, 0.08), at(tx, ty, 0.08), 0.05, 'wood', HUES[i], { channel: 3, g: 14 }), { id: `${q}-hand${i}`, kind: 'spheres', material: 'stone', channel: 3, tint: HUES[i], points: [at(tx, ty, 0.08), at(hx, hy, 0.08), at(...mid, 0.08)].slice(0, 2), radius: 0.09, g: 8 }, rails(`${q}-string${i}`, [[at(x + 0.45, DY, 0.1), at(tx, ty, 0.1)]], 0.012, 'thread', '#fff7df', { g: 10 }),
      ...(s.pins ? [rails(`${q}-pin${i}`, [[at(px + 0.1, py, 0.1), at(px + 0.3, py, 0.1)]], 0.022, 'iron', '#ffffff', { g: 6, float: 'a chalk mark on the wall behind the arm' })] : [])]; }),
    ...from(l, 3.4, [say(`${q}-w-0`, 'drums and strings  2 : 5 : 3', 0, { ink: 'gold' })]), ...[1, 2, 3].flatMap((k) => (s.k > k || (s.k === k && l > B[k] + 0.2) ? from(l, B[k] + 0.2, [say(`${q}-w-c${k}`, `command ${V.COMMANDS[k - 1]}`, 0.2 + 1.2 * k), ...(s.k > k || s.done ? [say(`${q}-w-t${k}`, k === 3 ? `half lift ${V.r2(V.when(9, HALF))}` : `full lift ${V.r2(V.when(V.COMMANDS[k - 1]))}`, 0.2 + 1.2 * k, { x: 0 })] : [])]) : []))]; },
(l) => [note(l < B[2] ? 'supposed: a muscle shortens as fast as its cell is active' : 'our numbers; time in decay times; ours: a crank for the command', l)]);

export const SETS = Object.freeze({ kettle: kettleSet, line: lineSet, mask: maskSet, most: mostSet, gesture: gestureSet });
