/** Film w10 (book gw): the canals it draws and every number it shows, computed by js/core/gw/sheet.js. Plans are [x, z] on flat land; z runs toward the sea. */
import { fmt } from '../../../../core/cmrb/round.js';
import * as S from '../../../../core/gw/sheet.js';

export const num = (v, d = 1) => fmt(v, d);
/** One unit of the study's measured drawings in units of the scene. */
export const K = 1 / 60;
export const PORTS = Object.freeze({ J: Object.freeze([-1.7, 2]), K: Object.freeze([0, 2]), M: Object.freeze([1.7, 2]) });
const NODES = Object.freeze({
  loop: Object.freeze({ 1: [0, -1 / 3], 2: [0, 0], 3: [-1, 0.25], ...PORTS }),
  cross: Object.freeze({ 1: [0, -2], 2: [0, -1], 3: [-1.35, -0.75], 4: [-1.4, 0.85], 5: [0, 0.75], ...PORTS }),
});
/** Which way each canal is bent, so that its drawn length is the prescribed one. */
const SIDE = Object.freeze({ cross: Object.freeze([1, 1, -1, -1, 1, 1, 1, 1, -1]), loop: Object.freeze([1, 1, 1, 1, 0]) });

/** The long way round: up behind the spring and down to M, stretched until it has its length. */
function roundabout(a, b, length) {
  const draw = (k) => { const c = [[a[0], a[1]], [-1.2 * k, -0.45], [-0.75 * k, -1.2 * k], [0.1, -1.55 * k], [1.0 * k, -1.2 * k], [1.4 * k, -0.2], [1.62, 0.9], [b[0], b[1]]]; const out = [];
    for (let i = 0; i < c.length - 1; i += 1) { const [p, q, r, s] = [c[Math.max(0, i - 1)], c[i], c[i + 1], c[Math.min(c.length - 1, i + 2)]]; for (let j = 0; j < 7; j += 1) { const u = j / 7; out.push([0, 1].map((d) => 0.5 * (2 * q[d] + (r[d] - p[d]) * u + (2 * p[d] - 5 * q[d] + 4 * r[d] - s[d]) * u * u + (3 * q[d] - p[d] - 3 * r[d] + s[d]) * u * u * u))); } }
    return [...out, b].map(([x, z]) => [x, 0, z]); };
  let lo = 0.5; let hi = 1.6; for (let i = 0; i < 50; i += 1) { const m = (lo + hi) / 2; if (S.lengthOf(draw(m)) < length) lo = m; else hi = m; }
  return draw((lo + hi) / 2);
}
const drawn = (name) => S.PLANS[name].edges.map(([a, b, L], i) => (SIDE[name][i] ? S.bent(NODES[name][a], NODES[name][b], L * K, { side: SIDE[name][i] }) : roundabout(NODES[name][a], NODES[name][b], L * K)));
export const LINES = Object.freeze({ loop: drawn('loop'), cross: drawn('cross') });
export const RUNS = Object.freeze({ loop: S.walk(S.PLANS.loop.edges, '1'), cross: S.walk(S.PLANS.cross.edges, '1'), lift: S.walk(S.PLANS.lift.edges, '1') });

const join = (...lines) => lines.flatMap((l, i) => (i ? l.slice(1) : l));
/** The same land with M's canal held up: each way runs whole from the spring to its lamp. high: the way (in units of the drawing) up to which it is held up, low: where it is down. */
export const WAYS = Object.freeze((() => { const [a12, a25, a23, inner, outer, a4J, a45, a5K, a5M] = LINES.cross; return {
  M: { line: join(a12, a23, outer, a45, a5M), high: 395, low: 505 }, K: { line: join(a12, a25, a5K), high: 72, low: 142 }, J: { line: join(a12, a23, inner, a4J), high: 163, low: 232 } }; })());
export const HIGH = 0.72;
/** The height of a way at s (units of the drawing) when the whole is raised by `up` (0 to 1). */
export const heightAt = (w, s, up = 1) => up * HIGH * (s <= w.high ? 1 : s >= w.low ? 0 : 1 - (s - w.high) / (w.low - w.high));
export function raised(name, up = 1) { const w = WAYS[name]; let s = 0; return w.line.map((p, i) => { if (i) s += Math.hypot(p[0] - w.line[i - 1][0], p[2] - w.line[i - 1][2]) / K; return [p[0], heightAt(w, s, up), p[2]]; }); }

const kept = S.keep(S.PLANS.cross); export const KEPT = Math.round(100 * kept.share); export const FEWEST = kept.fewest;

// ---- two springs ---------------------------------------------------------------------------------------------------------------------
export const SPRING = Object.freeze({ A: Object.freeze([0, -1.7]), z: 0.3, B: Object.freeze([-0.55, 0.3]) });
const flat = (a, b, extra = 0) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return S.bent(a, b, L + extra, { waves: extra ? 5 : 1, side: -1, steps: extra ? 50 : 28 }); };
/** A canal that swings out to one side by `extra` of length, so that two that meet at a lamp come in apart. */
const bow = (a, b, extra, side) => S.bent(a, b, Math.hypot(b[0] - a[0], b[1] - a[1]) + extra, { side });
export const FIRST = Object.freeze({ J: bow(SPRING.A, PORTS.J, 0.3, 1), K: flat(SPRING.A, PORTS.K), M: bow(SPRING.A, PORTS.M, 0.3, -1) });
/** The second spring's canals: at place x, with M's canal longer by `more`, and with or without a bridge over K's old canal. */
export function second({ place, more = 0, bridge = 0 }) {
  return Object.fromEntries(['J', 'K', 'M'].map((p) => { const line = p === 'K' ? bow([place, SPRING.z], PORTS.K, 0.05, place < 0 ? 1 : -1) : flat([place, SPRING.z], PORTS[p], p === 'M' ? more : 0); const L = S.lengthOf(line); const over = S.meets(line, FIRST.K).filter((m) => L - m.sp > 0.02).map((m) => m.sp); const last = Math.max(0, ...over); let s = 0;
    const high = over.length ? last + 0.22 : 0.05; const low = Math.max(high + 0.5, over.length ? L - 0.2 : 0.8);
    return [p, line.map((q, i) => { if (i) s += S.lengthOf([line[i - 1], q]); return [q[0], bridge ? BRIDGE * (s <= high ? 1 : s >= low ? 0 : 1 - (s - high) / (low - high)) : 0, q[2]]; })]; }));
}
export const BRIDGE = 0.5;
/** The calls of the second spring's wave, among all six canals. */
export function callsOf(st) { const mine = second(st); return S.spread([...['J', 'K', 'M'].map((p) => ({ port: p, line: mine[p], enter: true })), ...['J', 'K', 'M'].map((p) => ({ port: p, line: FIRST[p], enter: false }))], { clear: 0.3 }); }

// ---- the floor -----------------------------------------------------------------------------------------------------------------------
export const FLOOR = Object.freeze({ rows: Object.freeze([-1.5, -0.6, 0.3]), sources: Object.freeze([-0.35, -1.15, 1.15]), columns: Object.freeze({ J: -1.7, K: 0, M: 1.7 }), up: 0.95, z0: -1.75 });
export const FLOOR_CALLS = S.floorCalls({ sources: FLOOR.sources, columns: FLOOR.columns, drop: FLOOR.up, run: FLOOR.rows.map((z) => 2 - z) });

// ---- the long cell -------------------------------------------------------------------------------------------------------------------
export const EVEN = S.fan(); export const GROWN = S.fan({ grow: S.GROW.asLoss }); export const RATIO = S.evenness(EVEN);
