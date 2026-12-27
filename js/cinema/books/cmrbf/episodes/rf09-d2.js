/**
 * Deep dive rf09d2 of the CMRB foundations (book cmrbf), "Checking the theorem and its limits" (plan section 4, rf09 dive 2;
 * coverage/s2.json ch09.D.3, E.2, E.3), branching from rf09's scene `campfires`. The three jars restarted twenty times, the
 * silenced jar, what the theorem promises and what a sample is (check); embers so faint a number rounds them to zero (capture);
 * where the brain needs settling and where rhythm (why). Every value is computed (lyapunov.js, rf09-film.js, ode.js); the
 * narration is ours, from phase3/ch09.md.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, floor, txt, TOP, board, BZ, P, FL, bell, bench, jars, siphons, ringOfFires, gauge } from './rf09-kit.js';
import { slate, T4, T5 } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { cgV, vRises, cohenGrossberg } from '../../../../core/cmrbf/lyapunov.js';
import { euler } from '../../../../core/cmrbf/ode.js';
import { rng } from '../../../../core/cmrbf/rf08-film.js';
import * as F from '../../../../core/cmrbf/rf09-film.js';
import { fmt, vec } from './rf07-values.js';
import { sci } from './rf09-values.js';

export { PROOFS } from './rf09-rigor.js';

// ---- the checks, computed ---------------------------------------------------------------------------------------------------
const START = [0.4, 0.5, 0.3];
const ONE = F.cgRun(F.SHUNT, START, { dt: 0.01, T: 200 }); const ONEV = vRises(ONE, (x) => cgV(F.SHUNT, x), { every: 100 });
const lcg = rng(11);
const RUNS = Array.from({ length: 20 }, () => { const x0 = [lcg() + 0.05, lcg() + 0.05, lcg() + 0.05]; const r = F.cgRun(F.SHUNT, x0, { dt: 0.01, T: 200 }); const q = vRises(r, (x) => cgV(F.SHUNT, x), { every: 200 }); return { pts: r.filter((_, k) => k % 100 === 0).map((s) => s.x), checks: q.checks, rises: q.rises, end: r.at(-1).x }; });
const ENDS = new Set(RUNS.map((r) => vec(r.end, 3)));
const EU = (() => { const r = euler((t, x) => cohenGrossberg(F.SHUNT)(x), START, { dt: 2.5, T: 500 }); const k = r.findIndex((p) => !p.x.every(Number.isFinite)); return vRises(r.slice(0, k < 0 ? r.length : k), (x) => cgV(F.SHUNT, x)).rises; })();
const LONG = F.mlPlain({ T: 6000, keep: 1000 });
export const CHK = {
  v0: fmt(ONEV.values[0], 4), v1: fmt(ONEV.values.at(-1), 4), checks: String(ONEV.checks), rises: String(ONEV.rises),
  all: String(RUNS.reduce((s, r) => s + r.checks, 0)), allRises: String(RUNS.reduce((s, r) => s + r.rises, 0)), end: [...ENDS].join(' '), ends: ENDS.size,
  bracket: fmt(F.brackets(F.SHUNT, ONE.at(-1).x)[0], 4), euler: String(EU),
  low: sci(Math.exp(LONG.low), 1), lnLow: fmt(LONG.low, 1), cross: LONG.crossings.map((t) => fmt(t, 0)), min: sci(Number.MIN_VALUE, 1), lnMin: fmt(Math.log(Number.MIN_VALUE), 1), lowT: fmt(LONG.lowAt, 0),
}; // −0.4761 −0.5612 200 0 2000 0 (0.000, 0.303, 0.700) −0.0622 12; 6.6 × 10⁻²⁰⁴ −467.8 116 230 528 1445 4448 4.9 × 10⁻³²⁴ −744.4

// ---- the screenplay ---------------------------------------------------------------------------------------------------------
const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const JF = fr([-3.0, -0.95, 0.35], 4.6); const BF = fr([0.0, -0.75, 0], 2.8); const FF = fr([-3.8, -0.85, -0.4], 5.4);
export const OBJ = Object.freeze({ check: { o: JF }, capture: { o: FF, p: BF }, why: { o: fr([-2.5, -0.9, 0.3], 5.6) } });
export const PAT = Object.freeze({ check: 'oooso', capture: 'oppp', why: 'oooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at3(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say) => ({ at: t, say });

export const PLAY = Object.freeze(keyed({
  id: 'rf09d2',
  title: 'Checking the theorem and its limits',
  scenes: [
    sc({ id: 'check', dur: 21, title: 'The jars restarted twenty times', model: 'our model: the three jars', beats: [
      B(0.4, `From (0.4, 0.5, 0.3): V falls ${CHK.v0} to ${CHK.v1}, ${CHK.rises} rises in ${CHK.checks} checks.`),
      B(4.4, `20 starts: ${CHK.allRises} rises in ${CHK.all} checks; all end at ${CHK.end}.`),
      B(8.4, `Jar 1 is silenced: a₁ = x₁ = 0 and its bracket is ${CHK.bracket}.`),
      B(12.6, 'The theorem promises the set of rest points, not one end point.'),
      B(16.8, `Euler steps of 2.5: V rose ${CHK.euler} times. Samples are evidence, not proof.`),
    ] }),
    sc({ id: 'capture', dur: 17, title: 'An ember too faint for the meter', model: 'our example: May-Leonard, 0.8 and 1.3', beats: [
      B(0.4, `Along the cycle the losers sink: ${CHK.low} by t = ${CHK.lowT}.`),
      B(4.4, `Fire one returns at t = ${CHK.cross.join(', ')}.`),
      B(8.4, `Smallest storable number: ${CHK.min}. A fire rounded to 0 never relights.`),
      B(12.6, `Store ln x: ${CHK.low} is just ${CHK.lnLow}; the equations never reach 0.`),
    ] }),
    sc({ id: 'why', dur: 17, title: 'Settle, or ring', beats: [
      B(0.4, 'Storage (c03, c17) and ART\'s search (c09) must settle, or nothing is read.'),
      B(4.4, 'Rhythm must not settle: synchrony (c10) and rivalry (c15) break a hypothesis.'),
      B(8.4, 'Grossberg (1978, 1980) claimed more for competitive systems; we proved only this form.'),
      B(12.6, 'Proved here: symmetric c ≥ 0, aᵢ ≥ 0, dₖ non-decreasing: V never rises.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const above = (id, s, k = 0, y = TOP + 2.45) => txt(id, s, [-4.6, y - 0.26 * k, 0.35], { h: 0.17, ink: k ? 'chalk' : 'gold', align: 'left' });
const lerpPts = (pts, u) => { const k = Math.min(pts.length - 1, Math.max(0, u * (pts.length - 1))); const i = Math.min(pts.length - 2, Math.floor(k)); const w = k - i; return pts[i].map((v, d) => v + (pts[i + 1][d] - v) * w); };
const ONEPTS = ONE.filter((_, k) => k % 100 === 0).map((s) => s.x);
const checkSet = set('ck', (l) => {
  const many = l >= 4.4 && l < 8.4; const k = many ? Math.min(19, Math.floor((l - 4.4) * 5)) : 0; const u = many ? (l - 4.4) * 5 - k : Math.min(1, (l - 0.6) / 3);
  const x = many ? lerpPts(RUNS[k].pts, Math.sqrt(Math.min(1, u * 1.25))) : l < 4.4 ? lerpPts(ONEPTS, Math.sqrt(Math.max(0, u))) : ONE.at(-1).x;
  const done = many ? k : l >= 8.4 ? 20 : 0;
  return [
    floor('ck-floor'), ...bench('ck-bench'), ...jars('ck-jar', x), ...siphons('ck-siphon', F.C3),
    above('ck-r0', many ? `start ${k + 1} of 20` : l < 4.4 ? 'from (0.4, 0.5, 0.3)' : `rest ${CHK.end}`),
    above('ck-r1', many || l >= 8.4 ? `checks ${done * 100}, rises 0` : `x = (${x.map((v) => fmt(v, 2)).join(', ')})`, 1),
    ...slate('ck-pf', l, T5, [[0, `V: ${CHK.v0} → ${CHK.v1}`], [0, `${CHK.checks} checks, ${CHK.rises} rises`], [1, `20 starts: ${CHK.all} checks, ${CHK.allRises} rises`], [2, 'units 2, 3: bracket 0, at balance'], [2, `unit 1: a₁ = 0, bracket ${CHK.bracket}`], [3, 'promise: approach to the rest set'], [4, `Euler, step 2.5: ${CHK.euler} rises`], [4, 'a sample can miss; the proof cannot']], { h: 0.15 }),
  ];
}, (l) => [
  lab('off', 'jar 1 held empty: silenced, not broken', [-4.2, TOP + 1.95, 0.35], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.2, 12.6) }),
]);
const PL = { ox: -0.8, oy: TOP + 0.5, u: 1 };
const lnY = (v) => 0.05 + ((v + 800) / 800) * 1.4; // ln x from −800 (bottom) to 0 (top) of the board
const tX = (t) => (t / 6000) * 1.55;
const captureSet = set('cp', (l) => {
  const u = Math.min(1, Math.max(0, (l - 0.6) / 7)); const n = Math.max(2, Math.round(u * (LONG.samples.length - 1)) + 1); const s = LONG.samples[n - 1];
  const lines = [1, 2, 3].map((d) => LONG.samples.slice(0, n).map((q) => P(PL, [tX(q[0]), lnY(Math.max(-800, q[d]))], 0.02)));
  return [
    floor('cp-floor'), ...ringOfFires('cp-h', [1, 2, 3].map((d) => Math.exp(s[d])), { dx: -0.6 }),
    ...board('cp-bd', 0.0, 1.8, 1.9),
    ...lines.map((pts, i) => ({ id: `cp-ln${i}`, float: FL, kind: 'tubes', material: 'thread', channel: 3, tint: ['#e0b04a', '#d98a3a', '#c8423a'][i], paths: [pts], thick: 0.007, g: 50 })),
    { id: 'cp-floorline', float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[P(PL, [0, lnY(Math.log(Number.MIN_VALUE))], 0.01), P(PL, [1.55, lnY(Math.log(Number.MIN_VALUE))], 0.01)]], thick: 0.01, g: 30 },
    txt('cp-yl', 'ln x', [PL.ox + 0.05, PL.oy + 1.55, BZ + 0.15], { h: 0.12, ink: 'chalk', align: 'left' }),
    txt('cp-fl', `smallest number: ${CHK.lnMin}`, [PL.ox + 0.05, PL.oy + lnY(Math.log(Number.MIN_VALUE)) - 0.2, BZ + 0.15], { h: 0.12, ink: 'gold', align: 'left' }),
    above('cp-r0', `t = ${fmt(s[0], 0)}`),
    above('cp-r1', `smallest ln x = ${fmt(Math.min(s[1], s[2], s[3]), 1)}`, 1),
    ...slate('cp-pf', l, T4, [[0, `x at t = ${CHK.lowT}: ${CHK.low}`], [1, 'returns: x₁ crossing 0.9 upward'], [1, `t = ${CHK.cross.join(', ')}`], [2, `smallest double ${CHK.min}`], [2, 'x = 0 ⇒ x′ = x(…) = 0 forever'], [3, 'uᵢ = ln xᵢ:'], [3, 'uᵢ′ = 1 − xᵢ − 0.8xᵢ₊₁ − 1.3xᵢ₊₂'], [3, `ln x = ${CHK.lnLow}: easily held`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('meter', 'the meter reads zero; the fire is not out', [0.0, TOP + 2.25, -0.2], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.2, 12.6) }),
]);
const BELL = { x: -0.55, top: TOP + 1.35, z: 0.35 };
const whySet = set('wy', (l) => {
  const swing = l >= 4.4 && l < 8.4 ? 0.35 * Math.sin((l - 4.4) * 2.6) : 0;
  return [
    floor('wy-floor'), ...bench('wy-bench'), ...jars('wy-jar', ONE.at(-1).x), ...siphons('wy-siphon', F.C3),
    ...bell('wy-bell', { top: [BELL.x, BELL.top, BELL.z], height: 0.55, swing, floorY: TOP }).pieces,
    above('wy-r0', l < 4.4 ? 'storage: the jars must rest' : l < 8.4 ? 'rhythm: the bell must ring' : l < 12.6 ? 'claimed more widely (1978, 1980)' : 'proved here: this form'),
    ...slate('wy-pf', l, T4, [[0, 'short-term and working memory: rest'], [0, 'ART search: must end'], [1, 'synchrony, rivalry: must swing'], [1, 'slow gates, asymmetry, delay'], [2, 'broader claims: named, not proved'], [3, 'cᵢₖ = cₖᵢ ≥ 0, aᵢ ≥ 0, dₖ′ ≥ 0'], [3, '⇒ dV/dt ≤ 0, rest set approached']], { h: 0.15 }),
  ];
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: checking a Lyapunov function along simulated runs, what the Cohen-Grossberg theorem promises (approach to the set of equilibria), why a too-large step can break it, and how numbers too small for floating point end a cycle in a simulation, worked from our own synthesis; R. Vilela Mendes, Tools for network dynamics (arXiv cond-mat/0304640, open), sections 2.1.1 and 2.1.2; on Wikipedia (CC BY-SA 4.0), Competitive Lotka–Volterra equations and LaSalle\'s invariance principle',
  href: 'https://arxiv.org/abs/cond-mat/0304640',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the foundations cores lyapunov.js, ode.js and rf09-film.js; the three-jar network, the twenty starts (seeded) and May-Leonard\'s 0.8 and 1.3 are examples, labelled on screen. Grossberg\'s 1978 and 1980 papers are named from their bibliographic records only; their claims are not proved or quoted here.',
});
export const ANCHORS = G('Bell tower', A('bell', 'a bell that swings and never comes to rest while it is rung'), A('jar', 'a glass jar whose level settles and can be read'));
export const CAST = Object.freeze([
  part('checking the theorem', 'siphon', 'mercury', 'check',
    'the three jars of mercury restarted from twenty seeded starts: each run of the computed network rests at (0.000, 0.303, 0.700), V rising 0 times in 100 checks each', 'a bench, three glass jars of mercury, three siphons',
    'rf09d2.check', 'Twenty starts are a sample: a region of starts nobody tried could behave otherwise, and only the derivation covers them all.'),
  part('the faint ember', 'ember', 'fire', 'capture',
    'three hearths whose fires stand as tall as the computed activities, and a board of ln x for each falling lap by lap toward the line where a double rounds to zero', 'three stone hearths, a board of three log curves and the zero line',
    'rf09d2.capture', 'Real fires burn fuel and go out; these numbers only shrink, and a meter that reads zero is the number format, not the fire.'),
  part('settle or ring', 'bell', 'brass', 'why',
    'the jars at their computed rest beside a brass bell that swings while rhythm is wanted', 'the jars at rest, a brass bell in a wooden frame',
    'rf09d2.check', 'A bell rings because it is struck from outside; brain rhythms come from the network\'s own slow gates and asymmetries.'),
  part('the silenced jar', 'mercury', 'mercury', 'check',
    'jar 1\'s mercury sinks to the floor of its jar and stays: its speed a₁ = x₁ is zero and its bracket is −0.0622, so the computed network holds it empty while jars 2 and 3 balance', 'the first glass jar, empty, beside two jars at rest',
    'rf09d2.check', 'Mercury poured out of a jar would go somewhere; here nothing is conserved, the activity simply stops at zero.'),
]);

export const SETS = Object.freeze(gl({ check: checkSet, capture: captureSet, why: whySet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void gauge;
