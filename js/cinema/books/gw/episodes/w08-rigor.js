/**
 * Film w08 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with the law of
 * js/core/gw/fibres.js; every case could fail, and each check takes the premise whose removal breaks it (tests/cinema-w08.test.mjs).
 */
import * as F from '../../../../core/gw/fibres.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { race, laneEnd, flume, warp, FL, WP, RC, levelOf, TOP } from './w08-kit.js';
import { MANY } from './w08-values.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i);
const PICTURES = [[0.5, 0.3, 0.2], [0.2, 0.3, 0.5], [0.6, 0.1, 0.3], [0.34, 0.33, 0.33], [0.1, 0.45, 0.45], [0.25, 0.5, 0.25]];
const WIDTHS = [[1, 2, 3], [3, 2, 1], [1, 1, 2], [2, 0.5, 1]];

/** How much of a channel is drawn wet: its water's length over the channel's. */
export const wetOf = (pieces, id) => (pieces.find((p) => p.id === `${id}-run`)?.depth ?? 0) / pieces.find((p) => p.id === `${id}-bed`).depth;
/** 40 cases (two rules of speed, four moments, five lengths): each channel is drawn wet as far as speed x time, and splashes once the water is in. law: the rule the drawing is held to. */
export const canalCheck = (law = (L, v) => v(L)) => run([[F.oneSpeed(2), 0], [F.byLength(0.5), 1]].flatMap(([v, tilt]) => { const arrive = F.arrivals(F.LENGTHS, v); return [0.31, 0.83, 1.71, 2.23].flatMap((s) => { const d = race('q', { arrive, tilt, since: s, k: 1, labels: false });
  return F.LENGTHS.map((L, i) => { const want = Math.min(1, (law(L, v) * s) / L); const wet = wetOf(d, `ql${i}`); const wetIn = d.some((p) => p.id === `ql${i}-splash`); return [Math.abs(wet - want) < 0.02 && wetIn === (want >= 1), `length ${L}, tilt ${tilt}, time ${s}: wet ${wet}, wanted ${want}`]; }); }); }));

/** The area drawn blue under an iron gate. */
const areaOf = (pieces, id) => { const o = pieces.find((p) => p.id === `${id}-mouth`).outline; return (o[1][0] - o[0][0] + 0.02) * (o[2][1] - o[1][1]); };
/** 72 openings (six pictures, four sets of widths): the area under each gate is the wanted part, whatever the width. learn: another rule of learning. */
export const sluiceCheck = (learn = F.LEARN.divided) => run(PICTURES.flatMap((theta) => WIDTHS.flatMap((widths) => { const { z } = F.settled({ widths, theta, learn }); return widths.map((p, i) => { const a = areaOf(flume('q', 0, { p, z: z[i], share: theta[i] }), 'q') / (FL.unit * FL.open);
  return [Math.abs(a - theta[i]) < 0.02 * Math.max(...widths) / 2 + 0.004, `width ${p}, part ${theta[i]}: area ${a}`]; }); })));

/** 72 jars: the water drawn stands at the brass ring. learn: another rule of learning. */
export const jarCheck = (learn = F.LEARN.divided) => run(PICTURES.flatMap((theta) => WIDTHS.flatMap((widths) => { const { z, shares } = F.settled({ widths, theta, learn }); return widths.map((p, i) => { const d = flume('q', 0, { p, z: z[i], share: shares[i], want: theta[i] }); const fill = d.find((q) => q.id === 'q-fill'); const top = fill.pos[1] + Math.max(...fill.profile.map((q) => q[1])); const ring = d.find((q) => q.id === 'q-ring').pos[1];
  return [Math.abs(top - ring) < 0.006, `width ${p}, part ${theta[i]}: water ${top}, ring ${ring}`]; }); })));

/** 60 beads (ten threads, six moments): a bead drawn is past the wire exactly when its lag d / (theta L) is over. one: every bead at one speed instead. */
export const loomCheck = (one = false) => run([0.31, 0.47, 0.62, 0.93, 1.21, 1.77].flatMap((s) => { const beads = warp('q', { s, wire: 1 }).find((p) => p.id === 'q-beads').points; return range(MANY.M).map((i) => { const L = i + 1; const lag = one ? MANY.d / (MANY.theta * MANY.M) : F.lagAt(L, MANY.d, MANY.theta);
  const u = (beads[i][2] - WP.z0 - 0.1) / (WP.unit * 0.98); return [(u >= MANY.d - 1e-9) === (lag !== null && s >= lag), `thread ${L} at ${s}: bead at ${u}, lag ${lag}`]; }); }));

export const HEIGHTS = Object.freeze({ of: (L, tilt) => laneEnd(L, tilt).y - TOP, head: RC.head, levelOf });
export const PROOFS = Object.freeze({
  'w08.canal': Pr('In 40 cases a channel is drawn wet as far as its speed times the time, and splashes only when the water is in.', () => canalCheck()),
  'w08.sluice': Pr('With learning divided by width, the area drawn under each of 72 gates is the part that was wanted.', () => sluiceCheck()),
  'w08.jar': Pr('With learning divided by width, the water drawn in each of 72 jars stands at its ring.', () => jarCheck()),
  'w08.loom': Pr('For ten threads at six moments, a bead drawn is past the wire exactly when its computed lag is over.', () => loomCheck()),
});
