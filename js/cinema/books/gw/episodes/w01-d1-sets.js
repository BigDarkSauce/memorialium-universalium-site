/**
 * Dive w01d1: two bells hung dead (not swung) from an oak beam, as in towers where only the clapper moves: each clapper is pulled by its own rope.
 * A light ball on a thread leans on each bell's lip and is thrown off while the bell hums (the old demonstration that a sounding body shakes); how
 * far it flies is the bell's hum x, to scale. A rod that touches bell A holds up to ten strands; they run to the lever of a hammer at bell B.
 *
 * THE LAW'S QUANTITIES IN THE PICTURE: the throw of ball A is x_A, of ball B x_B. A place s along the strands is lifted by x_A(t - s tau), so the
 * past of A stands along the way. The strands' cross-section is z (ten strands: 1). The hammer moves by x_A(t - tau) z.
 */
import { set, room, say, field, axes, curve, mark, from, note, clamp01, range, TOP, lerp, ease, T4, T6 } from './w01-dkit.js';
import * as V from './w01-d1-values.js';

const { sin, cos, PI, sqrt } = Math; const { RATE } = V;
export const G = Object.freeze({ beam: 2.1, bells: [-1.5, 1.5], h: 0.86, r: 0.45, throw: 0.4, rod: -0.98, lever: 0.93, low: 0.62, gap: 0.052, lift: 0.1, count: 10, swing: 0.32 });
const OAK = '#8a6238'; const BRONZE = ['#d79a48', '#8fb3a0'];
const lathe = (id, pos, profile, material, o = {}) => ({ id, kind: 'lathe', material, channel: 2, pos, profile, g: 60, ...o });
const bar = (id, a, b, thick, material, o = {}) => ({ id, kind: 'bar', material, channel: 1, a, b, thick, g: 16, ...o });
const OUT = [[0.94, 0], [1, 0.03], [0.985, 0.09], [0.86, 0.2], [0.7, 0.4], [0.6, 0.62], [0.55, 0.8], [0.44, 0.91], [0.2, 0.965], [0, 0.97]]; const IN = [[0, 0.9], [0.36, 0.85], [0.47, 0.76], [0.52, 0.6], [0.62, 0.38], [0.78, 0.18], [0.88, 0.07], [0.94, 0]];
const lipY = TOP + G.beam - 0.12 - G.h;

const LR = (s) => (s < 0 ? 'L' : 'R');
function frame(q) {
  const y = TOP + G.beam; const slab = (id, pos, size) => ({ id: `${q}-${id}`, kind: 'slab', material: 'wood', channel: 1, tint: OAK, pos, size, g: 60 });
  return [slab('frame-beam', [0, y, 0], [5.9, 0.13, 0.17]), ...[-1, 1].flatMap((s) => [slab(`frame-post${LR(s)}`, [2.85 * s, TOP + (G.beam - 0.065) / 2, 0], [0.13, G.beam - 0.065, 0.15]), slab(`frame-foot${LR(s)}`, [2.85 * s, TOP + 0.05, 0], [0.17, 0.1, 0.8]), bar(`${q}-frame-brace${LR(s)}`, [2.82 * s, y - 0.36, 0], [2.5 * s, y - 0.03, 0], 0.035, 'wood', { tint: OAK })])];
}
/** A bell with its clapper (kick 0..1..0: how far it is pulled to the lip) and the ball; x: the hum; beat: the phase of the ball's bouncing. */
function bell(q, i, x, kick, beat) {
  const cx = G.bells[i]; const id = `${q}-bell${'AB'[i]}`; const side = i ? 1 : -1; const y = TOP + G.beam; const a = kick * 0.36 * side; const pin = [cx, lipY + 0.8 * G.h, 0]; const L = 0.86 * G.h + 0.04; const end = [cx + L * sin(a), pin[1] - L * cos(a), 0];
  const r = 0.075; const rest = cx + side * (G.r + r + 0.005); const long = y - 0.06 - lipY - 0.04; const out = G.throw * x * Math.abs(cos(beat)); const ang = Math.asin(Math.min(0.95, out / long)); const ball = [rest + side * long * sin(ang), y - 0.06 - long * cos(ang), 0];
  return [
    lathe(`${id}-body`, [cx, lipY, 0], [...OUT, ...IN].map(([u, v]) => [u * G.r, v * G.h]), 'brass', { tint: BRONZE[i], g: 160 }),
    bar(`${id}-hanger`, [cx, lipY + 0.95 * G.h, 0], [cx, y - 0.066, 0], 0.05, 'iron', { channel: 2 }), bar(`${id}-clapper`, pin, end, 0.022, 'iron', { channel: 2 }), { id: `${id}-tongue`, kind: 'spheres', material: 'brass', channel: 2, tint: '#7d8791', points: [end], radius: 0.055, g: 12 },
    { id: `${id}-pull`, kind: 'tubes', smooth: 'a rope hangs in a curve', material: 'thread', channel: 2, tint: '#d9c79c', thick: 0.012, g: 16, paths: [[[end[0], end[1] - 0.05, 0], [lerp(end[0], cx, 0.6), lerp(end[1], TOP, 0.5), 0.05], [cx, TOP + 0.12, 0.12]]] }, { id: `${id}-ring`, kind: 'ring', material: 'iron', channel: 2, pos: [cx, TOP + 0.066, 0.12], radius: 0.05, thick: 0.014, g: 8 },
    { id: `${id}-thread`, kind: 'tubes', straight: true, material: 'thread', channel: 2, tint: '#efe6d2', thick: 0.006, g: 12, paths: [[[rest, y - 0.06, 0], ball]] }, { id: `${id}-ball`, kind: 'spheres', material: 'glass', channel: 2, tint: '#fff3d6', points: [ball], radius: r, g: 26 },
    { id: `${id}-name`, kind: 'text', material: 'chalk', channel: 3, tint: '#1b1611', text: 'AB'[i], pos: [cx, lipY + 0.3 * G.h, G.r * 0.8 + 0.03], height: 0.27, font: 'mono', align: 'center', g: 20 },
  ];
}
/** The rod at A, the strands (z, and the past of A along them), the hammer at B. pastOf(s): x_A(t - s tau). */
export function strandsOf(z) { const n = Math.max(0, z) * G.count; return range(Math.min(G.count, Math.ceil(n - 0.02))).map((k) => clamp01(n - k)); }
function link(q, z, pastOf) {
  const foot = [G.lever - 0.02, TOP + 0.3, 0]; const push = pastOf(1) * z; const a = G.swing * push * 0.2; const top = lipY + 0.07 - foot[1]; const at = (h) => [foot[0] + h * sin(a), foot[1] + h * cos(a), 0]; const head = at(top); const y0 = TOP + G.low - 0.02;
  const strand = (share, k) => { const y = y0 + k * 0.034; const b = at(y - foot[1]); return { id: `${q}-link-strand${k + 1}`, kind: 'tubes', smooth: 'a strand carries a wave', material: 'thread', channel: 3, tint: k % 2 ? '#f0c869' : '#ffdf95', thick: 0.0145 * sqrt(share), g: 26, paths: [range(33).map((i) => { const s = i / 32; const tied = clamp01(s / 0.06) * clamp01((1 - s) / 0.06); return [lerp(G.rod, b[0], s), y + G.lift * pastOf(s) * tied, 0]; })] }; };
  return [
    bar(`${q}-link-rod`, [G.rod, TOP, 0], [G.rod, lipY + 0.06, 0], 0.024, 'wood', { tint: OAK, channel: 2 }), { id: `${q}-link-stand`, kind: 'slab', material: 'wood', channel: 2, tint: OAK, pos: [foot[0], TOP + 0.15, 0], size: [0.12, 0.3, 0.2], g: 16 },
    bar(`${q}-link-lever`, foot, head, 0.02, 'iron', { channel: 2 }), { id: `${q}-link-hammer`, kind: 'spheres', material: 'brass', channel: 2, tint: '#e0563a', points: [head], radius: 0.05, g: 14 }, ...strandsOf(z).map(strand),
  ];
}
/** The whole thing at a moment: hum and past of A, hum of B, strength; ka, kb: time since each rope was pulled. */
export const kick = (since) => (since < -0.18 || since > 0.5 ? 0 : since < 0 ? ease((since + 0.18) / 0.18) : 1 - ease(since / 0.5));
function tower(q, l, m) {
  const since = (list) => list.reduce((b, t) => (Math.abs(l - t) < Math.abs(b) ? l - t : b), 99); const beat = l * 2 * PI * 1.1;
  return [...room(q), ...frame(q), ...bell(q, 0, m.xA, kick(since(m.a ?? [])), beat), ...bell(q, 1, m.xB, kick(since(m.b ?? [])), beat), ...link(q, m.z, m.past)];
}
/** Stretches of film, each a run of the law from rest: what the picture shows at l. Before a stretch ends a hand stills the bells (STILL s). */
export const STILL = 0.3;
export function played(list, l) {
  const i = Math.max(0, list.findLastIndex((p) => l >= p.at)); const p = list[i]; const end = list[i + 1]?.at ?? Infinity; const calm = clamp01((end - l) / STILL); const t = (l - p.at) * (p.rate ?? RATE) - (p.wait ?? 0); const s = p.run.at(t); const film = (u) => p.at + (u + (p.wait ?? 0)) / (p.rate ?? RATE);
  return { i, t, p, xA: s.xA * calm, xB: s.xB * calm, z: s.z, past: (f) => p.run.at(t - f * V.PARAMS.tau).xA * calm, a: p.a.map(film), b: p.b.map(film) };
}
/** Hum of A and B against time on the slate, as far as it has come. */
function hums(q, l, m, span, f = field(2), { b = true } = {}) {
  const u = clamp01(m.t / span); const r = m.p.run;
  return [axes(`${q}-w-axes`, f), ...curve(`${q}-w-xa`, f, (v) => r.at(v * span).xA * V.SCALE, u, { ink: 'gold' }), ...(b ? curve(`${q}-w-xb`, f, (v) => r.at(v * span).xB * V.SCALE, u, { ink: 'ice' }) : [])];
}
const none = () => 0;

// ---- the hum fades ---------------------------------------------------------------------------------------------------------------------------------
export const HUM = [{ at: 0, wait: 0.9 * RATE, a: [0], b: [], run: V.hum() }, { at: T6[1] - 0.3, wait: 0.4, a: [0], b: [], run: V.hum() }, { at: T6[3] - 0.2, wait: 0.4, a: [0], b: [], run: V.hum() }, { at: T6[4] - 0.3, wait: 0.4, a: [0], b: [], run: V.hum('fade') }];
const humSet = set('hu', (l) => { const m = played(HUM, l); const q = 'hu'; return [...tower(q, l, { ...m, z: 0, xB: 0, past: none }), ...from(l, T6[1], hums(q, l, m, 8, field(2), { b: false })), ...from(l, T6[1], say(`${q}-w-1`, l < T6[3] ? 'the hum of A against time' : l < T6[4] ? 'dx/dt = -a x + I      I: the strike' : l < T6[5] ? 'dx/dt = I      (no -a x)' : 'other fades would serve: -a x^2', 0, { ink: l > T6[3] ? 'chalk' : 'gold' })), ...from(l, T6[5], say(`${q}-w-2`, 'the simplest: equal shares, -a x', 1, { ink: 'gold' }))]; },
  (l) => [note(l < T6[1] ? 'a hum is a thing to picture x by; a cell is no bell' : l < T6[4] ? `a real bell\'s partials fade at different rates; here one rate, a = ${V.PARAMS.alpha}` : 'without -a x: our run of the law with that term removed', l)]);

// ---- from A to B -----------------------------------------------------------------------------------------------------------------------------------
export const WAY = [{ at: 0, wait: 99, a: [], b: [], run: V.answer(1) }, { at: T6[1] - 0.6, wait: 0.3, a: [0], b: [], run: V.answer(1) }, { at: T6[2] - 0.1, wait: 0.3, a: [0], b: [], run: V.answer(1) }, { at: T6[3] - 0.7, wait: 0.5, a: [0], b: [], run: V.answer(0) }, { at: T6[4] - 0.8, wait: 0.5, a: [0], b: [], run: V.answer(0.5) }];
const waySet = set('wa', (l) => { const m = played(WAY, l); const q = 'wa'; const f = field(2); const span = 6; const t = V.PARAMS.tau / span;
  return [...tower(q, l, m), ...from(l, T6[1], hums(q, l, m, span, f)), ...from(l, T6[1], [say(`${q}-w-a`, 'hum of A', 0, { ink: 'gold' }), say(`${q}-w-b`, 'hum of B', 0, { x: 0.1, ink: 'ice' })]),
    ...(l > T6[2] && l < T6[3] - 0.7 ? from(l, T6[2] + 0.4, [mark(`${q}-w-t0`, f, 0, 0, 1), mark(`${q}-w-t1`, f, t, 0, 1), say(`${q}-w-lag`, 'T', 1, { x: f.p(t / 2, 0)[0], align: 'center' })]) : []),
    ...(l > T6[4] ? from(l, T6[4] + 0.1, say(`${q}-w-law`, 'to B:  b x_A(t-T) z', 1)) : l > T6[3] - 0.3 ? from(l, T6[3] - 0.3, say(`${q}-w-law`, 'z = 0: nothing gets through', 1)) : [])]; },
  (l) => [note(l < T6[1] ? 'ten strands stand for a strength z = 1; five for one half' : l < T6[5] ? 'our run; before each strike a hand has stilled both bells' : 'the paper grants it: proportional, lossless and added are its simplest choices', l)]);

// ---- where the two meet ----------------------------------------------------------------------------------------------------------------------------
export const MEET = [{ at: 0, wait: 99, a: [], b: [], run: V.lesson('') }, { at: T6[1] - 1.85, wait: 0.3, a: [0], b: [1], run: V.lesson('AB') }, { at: T6[2], wait: 0.3, a: [0], b: [], run: V.lesson('A') }, { at: T6[3] - 0.8, wait: 0.3, a: [], b: [0], run: V.lesson('B') }, { at: T6[4] - 0.4, wait: 0, a: [], b: [], run: V.lesson('') }];
const CASES = [['A, then B', 'AB'], ['A alone', 'A'], ['B alone', 'B'], ['nothing', '']];
const meetSet = set('me', (l) => { const m = played(MEET, l); const q = 'me'; const when = [T6[1] + 0.3, T6[2] + 0.85, T6[3] + 0.3, T6[4] + 0.1];
  return [...tower(q, l, m), ...from(l, 0, [say(`${q}-w-h`, 'said', 0, { ink: 'grey' }), say(`${q}-w-g`, 'strands laid', 0, { x: 0.1, ink: 'grey' })]), ...CASES.flatMap(([name, id], i) => from(l, when[i], [say(`${q}-w-n${i}`, name, i + 1), say(`${q}-w-v${i}`, V.laid(id), i + 1, { x: 0.1, ink: i ? 'chalk' : 'gold' })])), ...from(l, T6[4] + 0.3, say(`${q}-w-law`, 'dz/dt = c x_A(t-T) x_B', 5, { ink: 'gold', y: 0.12 }))]; },
  (l) => [note(l < T6[1] ? 'x_A(t-T) comes with the wave; x_B is there: at the arrowhead both are at hand' : l < T6[5] ? `each case starts from a bare link; one lag between A and B; c = ${V.PARAMS.c}` : 'ours: the smaller of the two would have the same three zeros', l)]);

// ---- does the memory fade? -------------------------------------------------------------------------------------------------------------------------
export const REST = Object.freeze({ units: 50, a0: 1.2, a1: T4[1] + 0.7, b0: T4[2] - 1.0, b1: T4[2] + 0.8 });
export function restAt(l) { const fresh = l < REST.b0; const t = REST.units * (fresh ? clamp01((l - REST.a0) / (REST.a1 - REST.a0)) : clamp01((l - REST.b0) / (REST.b1 - REST.b0))); return { fresh, t, z: fresh ? V.kept(t) : 1 }; }
const keepSet = set('ke', (l) => { const r = restAt(l); const q = 'ke'; const f = field(2); const one = (u) => V.kept(u * REST.units); return [...tower(q, l, { xA: 0, xB: 0, z: r.z, past: none }), ...from(l, 0, [axes(`${q}-w-axes`, f), ...curve(`${q}-w-loss`, f, (u) => one(u) * 0.92, r.fresh ? r.t / REST.units : 1, { ink: 'rose' }), ...(r.fresh ? [] : curve(`${q}-w-keep`, f, () => 0.92, r.t / REST.units, { ink: 'gold' })), say(`${q}-w-1`, `with -u z: ${V.KEPT} of 10 at ${REST.units}`, 0, { ink: 'rose' })]), ...from(l, T4[2], say(`${q}-w-2`, 'without it: 10 of 10', 1, { ink: 'gold' }))]; },
  (l) => [note(l < T4[3] ? `our run: ${REST.units} units of silence, u = ${V.PARAMS.u}` : 'other papers of the author have u = 0, or a loss only while A\'s signal arrives', l)]);

// ---- the two laws ----------------------------------------------------------------------------------------------------------------------------------
export const LAWS = [{ at: 0, wait: 0.5 * RATE, a: [0], b: [], run: V.lesson('A') }, { at: T6[1] - 0.1, wait: 0.4, rate: V.FAST, a: V.THREE.a, b: V.THREE.b, run: V.three() }, { at: T6[4] - 0.7, wait: 0.4, a: [0], b: [], run: V.after() }];
const lawsSet = set('la', (l) => { const m = played(LAWS, l); const q = 'la'; const f = field(3); return [...tower(q, l, m), ...from(l, T6[1], say(`${q}-w-1`, 'dx_B/dt = -a x_B + I + b x_A(t-T) z', 0, { ink: 'ice' })), ...from(l, T6[2], say(`${q}-w-2`, 'dz/dt = -u z + c x_A(t-T) x_B', 1, { ink: 'gold' })), ...from(l, T6[1], hums(q, l, m, m.i === 1 ? V.THREE.until : 6, f)), ...from(l, T6[3], say(`${q}-w-3`, `strands: ${V.Z3}`, 2))]; },
  (l) => [note(l < T6[3] ? 'the laws of 1969 for one link; thresholds and shares came with other papers' : l < T6[5] ? 'our run and our constants; between lessons and test the bells were stilled' : 'forced are the needs; the forms are choices, and the author says so', l)]);

export const SETS = Object.freeze({ hum: humSet, way: waySet, meet: meetSet, keep: keepSet, laws: lawsSet });
