/**
 * Film gf13's interactive hold, "Build multiplication" (plan section 4, gf13 "Hold"): two dials choose f (the start) and g (the
 * step) of h = Rec(f, g) from a tray of parts (zero, successor, projections, add); 49 lamps, one for each x, y <= 6, light gold
 * where h(x, y) = x · y, computed by primrec.evaluate through gf13-cinema.holdVerdict. The film resumes when all 49 agree.
 * Pure: pieces are functions of (state, prev, mix).
 */
import { HOLD_F, HOLD_G, holdVerdict, holdTerm } from '../../../../core/gebf/gf13-cinema.js';
import { evaluate } from '../../../../core/gebf/primrec.js';
import { floor, txt, boardFrame, board, GROUND, ease } from './gf13-kit.js';
import { HOLD_START, HOLD_WINNERS } from './gf13-values.js';

export const START = HOLD_START;
export const DIALS = Object.freeze([
  Object.freeze({ id: 'f', label: 'f, the start h(x, 0): 0, 1 or 2 on the board', min: 0, max: HOLD_F.length - 1, step: 1 }),
  Object.freeze({ id: 'g', label: 'g, the step: 0 to 7 on the board', min: 0, max: HOLD_G.length - 1, step: 1 }),
]);
const N = 6;
export const LB = boardFrame([-2.4, -0.15, -0.5], 2.5, 2.9);
export const PB = boardFrame([0.2, -0.15, -0.5], 2.3, 2.9);
const pick = (s) => [Math.round(s.f), Math.round(s.g)];
const lampAt = (x, y) => [-0.75 + 0.27 * y, 0.72 - 0.29 * x];
const said = (fi, gi, x, y) => evaluate(holdTerm(fi, gi), [x, y]).value;

export function judge(state) {
  const [fi, gi] = pick(state); const v = holdVerdict(fi, gi);
  if (v.won) return { won: true, say: `All ${v.total} cases agree: h(x, 0) = 0 and h(x, y+1) = h(x, y) + x is multiplication. ${HOLD_WINNERS.length} choice of the ${HOLD_F.length * HOLD_G.length} wins.` };
  const [x, y] = v.firstFail;
  return { won: false, say: `${v.agree} of ${v.total} agree. First wrong: h(${x}, ${y}) = ${v.said}, but ${x} · ${y} = ${x * y}.` };
}
export const readout = (state) => { const [fi, gi] = pick(state); const v = holdVerdict(fi, gi); return `f = ${HOLD_F[fi].name}, g = ${HOLD_G[gi].name} · ${v.agree} of ${v.total} agree`; };

export function layout(state, prev = state, mix = 1) {
  const [fi, gi] = pick(state); const v = holdVerdict(fi, gi); const [pf, pg] = pick(prev); const u = ease(mix);
  const ok = []; const bad = [];
  for (let x = 0; x <= N; x += 1) for (let y = 0; y <= N; y += 1) (said(fi, gi, x, y) === x * y ? ok : bad).push(LB.at(...lampAt(x, y), 0.1));
  const changed = pf !== fi || pg !== gi;
  const lines = [`h(x, 0) = ${HOLD_F[fi].name}`, `h(x, y+1) = ${HOLD_G[gi].name.replace('z', 'h')}`, `${v.agree} of ${v.total} agree`];
  return [
    floor('ho-floor'),
    ...board('hol', LB),
    ok.length ? { id: 'hol-gold', kind: 'spheres', material: 'gold', channel: 2, points: ok, radius: 0.085, g: Math.max(40, 8 * ok.length), alpha: changed ? u : 1, float: 'lamps set in the board' } : null,
    bad.length ? { id: 'hol-dark', kind: 'spheres', material: 'glass', channel: 2, tint: '#3a3f46', points: bad, radius: 0.085, g: Math.max(40, 8 * bad.length), float: 'lamps set in the board' } : null,
    txt('hol-x', 'x ↓', [LB.x - 1.0, LB.y + 1.2, LB.z + 0.12], { h: 0.14 }),
    txt('hol-y', 'y →', [LB.x - 0.45, LB.y + 1.2, LB.z + 0.12], { h: 0.14 }),
    ...[0, 1, 2, 3, 4, 5, 6].map((k) => txt(`hol-c${k}`, String(k), [LB.x + lampAt(0, k)[0], LB.y + 0.97, LB.z + 0.12], { h: 0.14 })),
    ...[0, 1, 2, 3, 4, 5, 6].map((k) => txt(`hol-r${k}`, String(k), [LB.x - 1.0, LB.y + lampAt(k, 0)[1] - 0.05, LB.z + 0.12], { h: 0.14 })),
    txt('hol-agree', lines[2], [LB.x, LB.y - 1.28, LB.z + 0.12], { h: 0.16, ink: v.won ? 'gold' : 'chalk' }),
    ...board('hop', PB),
    txt('hop-f', 'f: 0 = 0, 1 = x, 2 = 1', [PB.x - 1.05, PB.y + 1.15, PB.z + 0.12], { h: 0.14, align: 'left', ink: 'gold' }),
    ...HOLD_G.map((g, k) => txt(`hop-g${k}`, `${k}: g = ${g.name}`, [PB.x - 1.05, PB.y + 0.82 - k * 0.22, PB.z + 0.12], { h: 0.14, align: 'left', ink: k === gi ? 'gold' : 'chalk' })),
    ...lines.slice(0, 2).map((t, i) => txt(`hop-l${i}`, t, [PB.x - 1.05, PB.y - 1.0 - i * 0.24, PB.z + 0.12], { h: 0.15, align: 'left', ink: 'gold' })),
  ].filter(Boolean);
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'mul', start: START, dials: DIALS, layout, judge, readout, title: 'Build multiplication',
  goal: 'Choose f and g so that h(x, 0) = f(x), h(x, y+1) = g(x, y, h(x, y)) gives h(x, y) = x · y for every x, y ≤ 6.',
  camera: Object.freeze({ pos: [-1.2, 0.6, 9.6], look: [-1.2, -0.2, 0], span: 9.6, phone: Object.freeze({ look: [-1.2, -0.15, 0], span: 5.0 }) }),
});
export { GROUND };
