/**
 * Film w04 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with the law of js/core/gw/recall.js
 * or laws.js; every case could fail, and each check takes the premise whose removal breaks it (tests/cinema-w04.test.mjs).
 */
import * as Q from '../../../../core/gw/recall.js';
import { BASE, experiment, lawById } from '../../../../core/gw/laws.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { tile, M } from './w04-kit.js';
import { holeOf } from './w04-sets.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i);
const near = (a, b, t) => Math.abs(a - b) <= t;
const walk = (i, g, lo, hi) => lo + (hi - lo) * (((i + 1) * g) % 1);
/** Pictures of five parts spread by a fixed low-discrepancy walk. */
export const picture = (k) => Q.sharesOf([0.618034, 0.754878, 0.56984, 0.819173, 0.671044].map((g) => walk(k, g, 0.2, 1)));
/** The parts drawn: the area of each pit against the whole area of one. */
export const drawn = (pieces, id = 'q') => range(5).map((i) => { const p = pieces.find((q) => q.id === `${id}-pit${i}`); return p ? (p.profile[3][0] / M.c) ** 2 : 0; });
const paint = (Y, o = {}) => tile('q', { Y, ...o });

/** From 24 pictures the areas of the five pits drawn are the parts sent by every copy of a machine that nobody has asked, and add up to one. linear: radius, not area. */
export const pawCheck = (linear = false) => run(range(24).map((k) => { const th = picture(k); const got = drawn(paint(th)); const v = linear ? got.map(Math.sqrt) : got; return [v.every((a, i) => near(a, th[i], 0.012)), `picture ${th}: ${v}`]; }));

/** 24 pictures, a question to one spot after another: after two of them the pit drawn there is more than nine tenths, whatever the picture was. u: the fading. */
export const reedCheck = (u = 1) => run(range(24).map((k) => { const spot = k % 5; const { rows } = Q.ask({ theta: picture(k), spot, u, h: 0.1, N: 2 }); const got = drawn(paint(rows[1][spot])); return [got[spot] > 0.9, `spot ${spot}: ${got}`]; }));

/** 24 pictures asked eight times from outside: the pits are as they were, and the water drawn in them has the proportions of the answer. outside false: the asker is a spot. */
export const waterCheck = (outside = true) => run(range(24).map((k) => { const th = picture(k); let x = null; const lag = [0, 1, 2, 5][k % 4]; const { rows } = Q.ask({ theta: th, outside, tau: lag, h: 0.1, N: 8, each: (t, q) => { if (Math.abs(t - 140 - lag - 0.5) < 0.05) x = Q.sharesOf(q.x); } });
  const p = paint(rows[7][0], { level: 0.8 }); const area = Q.sharesOf(range(5).map((i) => (p.find((q) => q.id === `q-water${i}`)?.radius ?? 0) ** 2)); return [area.every((a, i) => near(a, th[i], 0.012) && near(a, x[i], 0.012)), `lag ${lag}, picture ${th}: ${area}`]; }));

/** At 24 settings of the free and the gated law, the hollow drawn passes its ring exactly where more is written than washed out. gain: a factor on what is written. */
export const gaugeCheck = (gain = 1) => run(range(24).map((k) => { const o = { ...BASE, b: walk(k, 0.754878, 0.4, 1.4), u: walk(k, 0.56984, 0.01, 0.12), v: walk(k, 0.819173, 0.3, 1.1), J: walk(k, 0.671044, 1, 3.5) }; const gated = k % 2 === 1;
  const e = experiment(lawById(gated ? '70gated' : '70free'), o); const kept = e.runaway ? Infinity : e.recall.kept; const f = Q.twoForces(o); const ratio = gain * f[gated ? 'gated' : 'free'].ratio; return [(holeOf(kept) > holeOf(1)) === (ratio > 1), `${gated ? 'gated' : 'free'}: kept ${kept}, ratio ${ratio}`]; }));

/** 24 pairs of an old and a new picture: the baked source ends with its old pits, and the wet tile beside it misses the lesson. G: the threshold of learning of the baked one. */
export const tileCheck = (G = 0.8) => run(range(24).map((k) => { const old = picture(k); const theta = picture(k + 31); const r = Q.performer({ theta, old, G0: G, T: 120, h: 0.04 }); const a = drawn(paint(r.performer, { bake: 1 })); const b = drawn(paint(r.learner));
  const far = Q.gap(old, theta); return [a.every((v, i) => near(v, old[i], 0.012)) && Q.gap(b, theta) > 0.15 * far, `pair ${k}: ${a}; off by ${Q.gap(b, theta)}`]; }));

export const PROOFS = Object.freeze({
  'w04.paw': Pr('From 24 pictures the areas of the five hollows drawn are the parts of the memory.', () => pawCheck()),
  'w04.reed': Pr('After two questions to one spot the hollow drawn there holds more than nine tenths, for 24 pictures.', () => reedCheck()),
  'w04.water': Pr('Asked eight times from outside, 24 pictures stay whole, and the water drawn has the proportions of the answer.', () => waterCheck()),
  'w04.gauge': Pr('At 24 settings the hollow drawn passes its ring exactly where more is written than washed out.', () => gaugeCheck()),
  'w04.tile': Pr('For 24 pairs of pictures the baked tile keeps the old one, and the wet tile beside it misses the new one.', () => tileCheck()),
});
