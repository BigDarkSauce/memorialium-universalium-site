/**
 * The station's interactive hold, "Find the stone" (plan section 4, gf06 "Hold"), played at the end of dive gf06d1's scene
 * `pairing`. Three numbers wait on brass-lit plates: 18, 52 and 200. For each the learner turns one dial, the diagonal w;
 * the panel shows the triangular number w(w + 1)/2 the diagonal starts at, the steps y = z − w(w + 1)/2 and x = w − y, and a
 * marker stands on stone (x, y) when 0 ≤ y ≤ w (the stone is on that diagonal), or hangs off the field when it is not. The
 * film resumes when all three stand on their stones, which happens exactly for w = unpairTrace(z).w (the proof
 * gf06d1.find checks that one diagonal, and only one, fits each z in 0..300). Pure: pieces are functions of the state.
 */
import { unpairTrace, pair } from '../../../../core/gebf/cardinal.js';
import { field, stoneAt, FX, FZ, N, R } from './gf06-field.js';
import { txt, GROUND } from './gf06-kit.js';
import { HOLD_TARGETS } from './gf06-values.js';

export const START = Object.freeze({ w0: 3, w1: 3, w2: 3 });
export const DIALS = Object.freeze(HOLD_TARGETS.map((z, i) => Object.freeze({ id: `w${i}`, label: `diagonal w for ${z}`, min: 0, max: 20, step: 1 })));
const T = (w) => (w * (w + 1)) / 2;
const wOf = (s, i) => Math.min(20, Math.max(0, Math.round(s[`w${i}`] ?? 0)));
/** For target i at dial w: the start of the diagonal, the steps, the stone, and whether it lies on the diagonal. */
export function walk(z, w) {
  const t = T(w); const y = z - t; const x = w - y; const on = y >= 0 && y <= w;
  return { z, w, t, y, x, on, back: on ? pair(x, y) === z : false };
}
const TINT = ['#ffd36b', '#9fd8ff', '#e8a0c8'];

export function judge(s) {
  const ws = HOLD_TARGETS.map((z, i) => walk(z, wOf(s, i)));
  if (ws.every((v) => v.on)) return { won: true, say: `All three found: ${ws.map((v) => `${v.z} is stone (${v.x}, ${v.y}), diagonal ${v.w} starts at ${v.t}`).join('; ')}.` };
  const bad = ws.find((v) => !v.on);
  return { won: false, say: `${bad.z} is not on diagonal ${bad.w}: it starts at ${bad.t}, so y = ${bad.y}${bad.y < 0 ? ' is below 0: try a smaller w' : ` exceeds w = ${bad.w}: try a larger w`}. Take the largest triangular number not above ${bad.z}.` };
}

export const readout = (s) => HOLD_TARGETS.map((z, i) => { const v = walk(z, wOf(s, i)); return `${z}: w(w+1)/2 = ${v.t}, y = ${v.y}${v.on ? `, x = ${v.x}` : ' (off)'}`; }).join(' · ');

/** Where target i's marker stands: on its stone, or hanging beyond the field's edge when the diagonal is wrong. */
function markerAt(v, i) {
  if (v.on && v.x < N && v.y < N) return stoneAt(v.x, v.y, 2 * R + 0.1);
  if (v.on) return stoneAt(Math.min(v.x, N - 1), Math.min(v.y, N - 1), 2 * R + 0.1);
  return [FX(N) + 0.4, GROUND + 0.6 + 0.45 * i, FZ(2 + 3 * i)];
}

export function layout(state, prev = state, mix = 1) {
  const m = Math.min(1, Math.max(0, mix));
  const now = HOLD_TARGETS.map((z, i) => walk(z, wOf(state, i))); const was = HOLD_TARGETS.map((z, i) => walk(z, wOf(prev, i)));
  const pts = now.map((v, i) => { const a = markerAt(was[i], i); const b = markerAt(v, i); return a.map((c, d) => c + (b[d] - c) * m); });
  return [
    field('hold-field'),
    ...pts.map((p, i) => ({ id: `hold-mk${i}`, kind: 'spheres', material: 'glass', channel: 2, points: [p], radius: 0.1, g: 12, tint: TINT[i] })),
    ...pts.map((p, i) => txt(`hold-z${i}`, now[i].on ? `${now[i].z}: (${now[i].x}, ${now[i].y})` : `${now[i].z}: off`, [p[0], p[1] + 0.32, p[2]], { h: 0.2, ink: now[i].on ? 'gold' : 'rust' })),
  ];
}

export function labels(state) {
  return HOLD_TARGETS.map((z, i) => { const v = walk(z, wOf(state, i)); return { id: `hold-n${i}`, text: `${z}: diagonal ${v.w} starts at ${v.t}`, at: [FX(N) + 0.6, 1.3 - 0.4 * i, FZ(4)], tone: v.on ? 'gold' : 'light', size: 'xs' }; });
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'find', start: START, dials: DIALS, title: 'Find the stone',
  goal: 'For each number turn its dial to the diagonal w whose stones it lies on: the largest w with w(w + 1)/2 not above the number. Then y counts the steps up that diagonal and x = w − y.',
  judge, readout, layout,
  camera: Object.freeze({ pos: [0.6, 3.6, 6.4], look: [-0.6, -1.5, -0.8], span: 7.5 }),
});
export { unpairTrace };
