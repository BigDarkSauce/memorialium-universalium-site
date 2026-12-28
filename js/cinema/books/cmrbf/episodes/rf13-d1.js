/**
 * Deep dive rf13d1 of the CMRB foundations (book cmrbf), "Markets and the limits of convergence" (plan section 4, rf13 dive 1;
 * coverage/s3.json ch13.E.1 to E.3), branching from rf13's scene `threshold`. Three market stalls under one chalk price board:
 * our toy market settles where price meets cost and the costliest stall closes (stalls); the Cohen-Grossberg conditions, three
 * bonfires that compete asymmetrically and never settle, and what is false and what is true (guarantee); how many items a
 * competition keeps, and what a graded memory needs (graded). Every value is computed by competition.js and the cmrb signal
 * code; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, bars, curve, baseLine, PB, stall, priceBoard, hearth, drainLine } from './rf13-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { clampT, beatOf, T6 } from './rf12-sets.js';
import { above, FIVE_X } from './rf13-sets.js';
import { fiveValves, sig, FN, runAt } from './rf13-sets2.js';
import * as V from './rf13-values.js';

export { PROOFS } from './rf13-rigor.js';
const F = V.fmt;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const STALLS = fr([-3.6, -0.95, 0.1], 3.9); const BOARD = fr([-0.6, -0.5, -0.1], 3.3); const FIRES = fr([-3.6, -1.1, -0.2], 3.9);
const TRAY = fr([-3.65, 0.05, 0.15], 3.6);
export const OBJ = Object.freeze({ stalls: { o: STALLS, p: BOARD }, guarantee: { o: FIRES }, graded: { o: TRAY, p: BOARD } });
export const PAT = Object.freeze({ stalls: 'ossopo', guarantee: 'soooso', graded: 'pooooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at3(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const M = V.MARKET;

export const PLAY = Object.freeze(keyed({
  id: 'rf13d1',
  title: 'Markets and the limits of convergence',
  scenes: [
    sc({ id: 'stalls', dur: 25, title: 'Stalls under one price board', model: { text: 'our toy market: costs 1, 1.5, 3; slope 0.5; demand 4', up: 0.6 }, beats: [
      B(0.4, 'Toy market: price P = 4 − Σx; unit cost cᵢ + 0.5xᵢ.'),
      B(4.4, 'Each stall grows with its margin: xᵢ′ = xᵢ(P − cᵢ − 0.5xᵢ).'),
      B(8.4, 'That is the ABC form xᵢ[bᵢ(xᵢ) − Σx]: the price is the shared term.'),
      B(12.6, `Costs 1, 1.5, 3 settle at ${M.x}, price ${M.price}.`),
      B(16.8, `Each survivor: price = cost, ${M.check[0]} = ${M.check[1]} = ${M.price}.`),
      B(20.8, `The third, at margin ${M.price} − 3 = ${M.lose}, cannot grow: quenched.`),
    ] }),
    sc({ id: 'guarantee', dur: 25, title: 'The stalls beside three bonfires', model: 'May-Leonard, α = 0.8, β = 1.3: our example', beats: [
      B(0.4, 'Cohen-Grossberg: xᵢ′ = aᵢ(xᵢ)[bᵢ(xᵢ) − Σₖcᵢₖdₖ(xₖ)].'),
      B(4.4, 'If aᵢ ≥ 0, cᵢₖ = cₖᵢ and each dₖ increases, every run settles.'),
      B(8.4, 'The market meets them: aᵢ = xᵢ, every cᵢₖ = 1, dₖ = xₖ.'),
      B(12.6, 'May-Leonard breaks symmetry: three species, α ≠ β, circle for ever.'),
      B(16.8, '"Every competitive system converges" is false: three species already suffice.'),
      B(20.8, 'Even nearly symmetric weights can oscillate: symmetry is a design rule.'),
    ] }),
    sc({ id: 'graded', dur: 25, title: 'Jars keeping a staircase', model: 'our example: five cells, A = 0.1, B = 1', beats: [
      B(0.4, `k winners: K = 0.05 … 0.5 keeps ${V.SWEEP.join(', ')}`),
      B(4.4, `But the sigmoid levels its survivors: K = 0.05 keeps all five at ${V.GRADED.level05}.`),
      B(8.4, 'A straight valve keeps a graded staircase, and keeps its noise too.'),
      B(12.6, 'Working memory needs a gradient: earlier items stronger, recalled first (c17).'),
      B(16.8, `Attention adds to an input: 0.25 raised to 0.31 now wins, at ${V.ATTN.level}.`),
      B(20.8, 'Too strong keeps one; too weak keeps noise or a smear. Tune between.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const ST_X = [-4.6, -3.6, -2.6]; const TINTS = ['#8a3a2a', '#2a5a8a', '#6a6a2a'];
const mktAt = (t) => V.recurrentAt(M.run, t);
const mktT = (l) => (l < 12.6 ? 0 : 40 * clampT((l - 12.8) / 3.4, 0, 1) ** 1.5);
const mktCurves = (tEnd) => range(3).map((i) => { const pts = []; for (let k = 0; k <= 40; k += 1) { const t = (k * 40) / 40; if (t > tEnd + 1e-9) break; pts.push([t / 40, 0.9 * mktAt(t)[i]]); } return pts.length > 1 ? pts : [[0, 0.45], [0.001, 0.45]]; });
const stallsSet = set('ms', (l) => {
  const b = beatOf(l, T6); const t = mktT(l); const x = mktAt(t); const P = V.MKT.demand - x.reduce((a, v) => a + v, 0);
  return [
    floor('ms-floor'),
    ...ST_X.flatMap((cx, i) => stall(`ms-st${i}`, cx, 0.25, 0.12 * x[i], clampT((0.06 - x[2]) / 0.05, 0, 1) * (i === 2 ? 1 : 0), { tint: TINTS[i] })),
    ...priceBoard('ms-pb', -3.6, -0.75, `price ${F(P, 2)}`),
    ...plotBoard('ms'), baseLine('ms-base'),
    ...(b >= 3 ? mktCurves(t).map((pts, i) => curve(`ms-x${i}`, pts, { straight: true, ...(i === 0 ? { material: 'brass', thick: 0.012 } : i === 1 ? { material: 'thread', tint: '#5a8ad0', thick: 0.01 } : { thick: 0.007 }) })) : []),
    ...(b >= 4 ? [curve('ms-p', [[0, 0.9 * M.pv], [1, 0.9 * M.pv]], { straight: true, thick: 0.006, material: 'thread', tint: '#e0b04a' })] : []),
    above('ms-r0', `t = ${F(t, 1)}`, 0),
    above('ms-r1', `supplies (${x.map((v) => F(v, 2)).join(', ')})`, 1),
    ...slate('ms-pf', l, T6, [[0, 'P = 4 − Σx;  cost cᵢ + 0.5xᵢ'], [1, 'xᵢ′ = xᵢ(P − cᵢ − 0.5xᵢ)'], [2, 'bᵢ = 4 − cᵢ − 0.5xᵢ;  c(x) = Σx'], [3, `→ ${M.x},  P = ${M.price}`], [4, '4 − x₁ − x₂ = 1 + 0.5x₁ = 1.5 + 0.5x₂'], [4, 'x₁ = x₂ + 1:  3 − 2x₂ = 1.5 + 0.5x₂'],
      [4, 'x₂ = 0.6,  x₁ = 1.6'], [5, `third: ${M.price} − 3 = ${M.lose} < 0`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('toy', 'costs and demand are our toy; real markets are not ABC systems in general', [-3.6, TOP + 0.05, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 1.6, 2.2, 4.0, 4.4) }),
  lab('curves', 'supplies over time; gold line: the price 1.8', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 17.2, 17.8, 20.2, 20.6) }),
]);

const FIRE_AT = [[-4.45, 0.35], [-2.75, 0.35], [-3.6, -0.95]];
const mlAt = (t) => V.recurrentAt(V.ML, t);
const mlT = (l) => (l < 12.6 ? 30 * clampT(l / 12.6, 0, 1) : 30 + 270 * clampT((l - 12.6) / 12.0, 0, 1));
const guaranteeSet = set('gu', (l) => {
  const b = beatOf(l, T6); const t = mlT(l); const x = mlAt(t);
  return [
    floor('gu-floor'),
    ...FIRE_AT.flatMap(([fx, fz], i) => hearth(`gu-h${i}`, fx, fz, 0.1 + 1.1 * x[i], 0.06 + 0.1 * (1 - x[i]))),
    ...[-1.3, -0.4, 0.5].flatMap((cx, i) => stall(`gu-st${i}`, cx, 0.25, 0.12 * M.xv[i], i === 2 ? 1 : 0, { tint: TINTS[i] })),
    above('gu-r0', `bonfires: t = ${F(t, 0)}`, 0, { y: TOP + 2.5 }),
    above('gu-r1', `(${x.map((v) => F(v, 2)).join(', ')})`, 1, { y: TOP + 2.5 }),
    ...slate('gu-pf', l, T6, [[0, 'xᵢ′ = aᵢ(xᵢ)[bᵢ(xᵢ) − Σₖcᵢₖdₖ(xₖ)]'], [1, 'aᵢ ≥ 0,  cᵢₖ = cₖᵢ,  dₖ′ ≥ 0'], [2, 'market: aᵢ = xᵢ,  cᵢₖ = 1,  dₖ = xₖ'], [3, 'May-Leonard: α ≠ β'], [3, `fire one peaks ${V.MLV.peaks.join(', ')}`], [4, 'two species: no cycle possible'],
      [4, 'five or more: anything (Smale)'], [5, 'nearly symmetric can oscillate']], { h: 0.15 }),
  ];
}, (l) => [
  lab('gaps', 'each fire returns later than the last: the circle slows but never stops', [-3.6, TOP + 0.05, 1.2], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 16.2, 16.5) }),
]);

const gradedState = (l) => {
  const b = beatOf(l, T6);
  if (b === 0) { const k = clampT(Math.floor((l - 0.6) / 0.75), 0, 4); const K = V.SWEEP_K[k]; return { K, x: V.F.survivors(V.X0, K, V.P).x, kind: 'sigmoid', f: sig(K), say: `K = ${F(K, 2)}: ${V.SWEEP[k]} kept` }; }
  if (b === 1) return { K: 0.05, x: V.F.survivors(V.X0, 0.05, V.P).x, kind: 'sigmoid', f: sig(0.05), say: `K = 0.05: all at ${V.GRADED.level05}` };
  if (b <= 3) return { x: V.GRADED.lin, kind: 'linear', f: FN.linear, say: 'straight valve: the staircase kept' };
  if (b === 4) return { K: 0.5, x: runAt(V.ATTN.run, 80 * clampT((l - 17.0) / 3.2, 0, 1) ** 2), kind: 'sigmoid', f: sig(0.5), say: 'K = 0.5, cell two raised to 0.31' };
  return { K: 0.5, x: V.SIG.k5.x, kind: 'sigmoid', f: sig(0.5), say: 'K = 0.5 unbiased: cell one wins' };
};
const gradedSet = set('gd', (l) => {
  const b = beatOf(l, T6); const m = gradedState(l);
  return [
    floor('gd-floor'), ...fiveValves('gd', m.x, m.kind, m.f, l),
    ...(b === 2 ? [drainLine('gd-noise', FIVE_X[4], TOP, m.x[4], { tint: '#d04030', thick: 0.016 })] : []),
    ...plotBoard('gd'), baseLine('gd-base'),
    ...(b === 0 || b === 5 ? [bars('gd-k', V.SWEEP.map((c) => 0.34 * c), { thick: 0.1 })] : [bars('gd-x', m.x.map((v) => 1.8 * v), { thick: 0.1 })]),
    above('gd-r0', m.say, 0),
    above('gd-r1', `(${m.x.map((v) => F(v, 3)).join(', ')})`, 1),
    ...slate('gd-pf', l, T6, [[0, `K ${V.SWEEP_K.join(', ')}`], [0, `kept ${V.SWEEP.join(', ')}`], [1, `K = 0.05:  all ${V.GRADED.level05}`], [2, 'f = w:  staircase, noise kept'], [3, 'primacy: first item strongest'], [3, 'needs moderate competition'],
      [4, `(0.30, 0.31, …) → cell two, ${V.ATTN.level}`], [5, 'too strong: one;  too weak: all']], { h: 0.15 }),
  ];
}, (l) => [
  lab('k', 'board: how many are kept for each K', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 3.9, 4.3) }),
  lab('noise', 'red chalk: the noise kept with the staircase', [FIVE_X[4], TOP + 0.05, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
  lab('model', 'the gradient of a real working memory needs more than this toy', [-3.65, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 16.2, 16.5) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: an ABC market of firms coupled through one price, its zero-profit end, the Cohen-Grossberg conditions, May and Leonard\'s cyclic competition, and k-winners competition, worked from our own synthesis; M. Cohen and S. Grossberg, Absolute stability of global pattern formation and parallel memory storage by competitive neural networks (IEEE 1983, open copy on a University of Illinois course page); M. Carandini and D. Heeger, Normalization as a canonical neural computation (Nat Rev Neurosci 2012, open on PubMed Central); on Wikipedia (CC BY-SA 4.0), Competitive Lotka-Volterra equations, Winner-take-all (computing)',
  href: 'https://en.wikipedia.org/wiki/Competitive_Lotka%E2%80%93Volterra_equations',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. The market (costs 1, 1.5, 3, slope 0.5, demand 4), the bonfires\' α = 0.8 and β = 1.3, the five-cell start and the raised input are examples, labelled on screen; every heap, flame and column is a computed run (signal.abcMarket, signal.mayLeonard, signal.recurrent) read by time.',
});
export const CAST = Object.freeze([
  part('competitive markets', 'market stall', 'sand', 'stalls',
    'three stalls whose heaps of grain stand as high as the computed supplies of the toy market, settling at 1.6 and 0.6 while the third shutters, the chalk board reading the computed price down to 1.8', 'wooden posts, counters, cloth awnings, sacks, heaps of grain, a shutter, a chalk price board on posts',
    'rf13d1.stalls', 'Costs and demand are our toy; real markets have strategies, delays and new entrants, and are not ABC systems in general.'),
  part('the shared price', 'chalk board', 'chalk', 'stalls',
    'one chalk price board that every stall reads, its number the computed 4 − Σx at each moment', 'a slate board on two posts, chalk figures',
    'rf13d1.stalls', 'A real price is set by trades and haggling, not read off the total supply by a single formula.'),
  part('competition that never settles', 'bonfire', 'fire', 'guarantee',
    'three bonfires burning as high as May and Leonard\'s computed species, each in turn flaring and dying, the first peaking at 3.8, 53.9, 120.5 and 250.8', 'stone hearths, logs, fire, ash',
    'rf13d1.fires', 'Real fires burn out their fuel; these flare again for ever only because the equations feed them.'),
  part('k winners', 'jar', 'mercury', 'graded',
    'five mercury columns with S-shaped valves keeping 5, 4, 3, 2 or 1 survivors as K grows, and a raised input taking the win at 0.883', 'the brass tray, columns, valves and floats',
    'rf13.threshold', 'The toy levels its survivors; a graded working memory needs a gentler competition than this network has.'),
]);

export const SETS = Object.freeze(gl({ stalls: stallsSet, guarantee: guaranteeSet, graded: gradedSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
