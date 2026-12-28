/**
 * Film c03, deep dive 2: "Stable markets: the ABC theorem and Smale's warning" (plan: coverage/s1.json, dive c03d2, one plan
 * scene split into three film scenes; branches from the scene "gardens"). Three stalls watch one chalk price and grow only at a
 * profit (ABC form): the price settles at 1.8 and the dearest stall leaves (ch01.G.2). Five starts, five paths, one resting
 * point, and what the theorem leaves out (G.1, G.3). Then three pools that compete in a circle with no shared level rise and
 * fall in turn and never settle (May and Leonard's cycle; Smale's warning, G.2). Words are our own (phase3/ch01.md); the runs
 * are js/core/cmrb/signal.js abcMarket and mayLeonard, our parameters, labelled on screen.
 */
import { abcMarket, mayLeonard, recurrentAt } from '../../../../core/cmrb/signal.js';
import { makeDive, indexOf, part, P as proof } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { phonedAt } from './c04-parts.js';
import { set, lab, win, f, txt, standSlate as slate, column, clamp01, floor, chalkBoard, FLOOR_TOP } from './c03-kit.js';

// ---- computed --------------------------------------------------------------------------------------------------------------
export const MKT = Object.freeze({ base: [1, 1.5, 3], slope: 0.5, demand: 4, dt: 0.01, T: 60, sampleDt: 0.1 });
export const run = (x0 = [0.5, 0.5, 0.5]) => abcMarket({ ...MKT, x0 });
export const STARTS = Object.freeze([[0.5, 0.5, 0.5], [2.5, 0.1, 0.3], [0.1, 2.0, 1.0], [1.2, 1.2, 0.05], [0.2, 0.2, 2.2]]);
export const ML = Object.freeze({ dt: 0.01, T: 300, sampleDt: 0.25 });
export const cycle = () => mayLeonard(ML);
const at = (r, tau) => recurrentAt(r, tau);
const priceOf = (x) => MKT.demand - x.reduce((a, b) => a + b, 0);

// ---- the market ------------------------------------------------------------------------------------------------------------
const SX = [-2.6, 0, 2.6]; const SY = -1.5;
const mktTau = (l) => MKT.T * clamp01((l - 6.0) / 16) ** 2;
const market = set('mk', (l) => {
  const x = at(run(), mktTau(l)); const pts = [];
  x.forEach((v, i) => pts.push(...column(SX[i], SY + 0.05, v * 1.4, 0.1, 8, 0.13)));
  return [
    floor('mk'),
    ...SX.map((sx, i) => ({ id: `mk-stall${i}`, kind: 'slab', material: 'stone', channel: 1, pos: [sx, SY - 0.35, 0], size: [1.5, 0.7, 0.8], g: 90, k: 0.45 })),
    { id: 'mk-goods', kind: 'spheres', material: 'stone', channel: 2, tint: '#c79a5a', radius: 0.13, points: pts, g: 300 },
    ...chalkBoard('mk-price', [0, 1.75, -0.6], [5.6, 1.6], { chalk: true }),
    ...['dxᵢ/dt = aᵢ(x) · [bᵢ(xᵢ) − c(x)]', 'firm i:  dxᵢ/dt = xᵢ · (P − uᵢ)', 'P = 4 − Σx,   uᵢ = cᵢ + 0.5·xᵢ'].map((t, i) => ({ id: `mk-price-w${i}`, ...txt(t, [0, 2.2 - i * 0.42, -0.42], { h: 0.21 }) })),
  ];
}, (l, end) => {
  const x = at(run(), mktTau(l)); const P = priceOf(x);
  return [
    lab('P', `price ${f(P, 2)}`, [0, 0.6, 0.2], { tone: 'gold', size: 'md', alpha: end(1.0) }),
    ...x.map((v, i) => lab(`s${i}`, `stall ${i + 1}: cost ${f(MKT.base[i] + MKT.slope * v, 2)}, output ${f(v, 2)}`, [SX[i], SY - 0.7 - 0.3 * (i % 2), 0.6], { tone: P > MKT.base[i] + MKT.slope * v + 1e-3 ? 'gold' : 'ember', size: 'xs', alpha: end(1.6) })),
    lab('fair', 'stable, not fair', [SX[2], SY + 0.7, 0.3], { tone: 'ember', size: 'sm', alpha: end(21.0) }),
  ];
});

// ---- the theorem: five starts, one rest ----------------------------------------------------------------------------------
const PX = (v) => -3.8 + v * 1.4; const PY = (v) => -1.5 + v * 1.4;
const pathOf = (x0) => { const r = run(x0); return Array.from({ length: 81 }, (_, k) => { const x = at(r, (MKT.T * (k / 80) ** 2)); return [PX(x[0]), PY(x[1]), 0]; }); };
const PATHS = Object.freeze(STARTS.map(pathOf));
const PIV = [2.6, 2.2, -0.3];
const theorem = set('th', (l) => {
  const ang = 0.9 * Math.exp(-0.25 * l) * Math.cos(1.6 * l);
  const bob = [PIV[0] + 1.8 * Math.sin(ang), PIV[1] - 1.8 * Math.cos(ang), PIV[2]];
  const rest = run().x;
  return [
    floor('th'),
    ...chalkBoard('th-board', [-1.6, 0.1, -0.2], [5.2, 3.8], { chalk: true }),
    { id: 'th-axes', kind: 'tubes', material: 'chalk', channel: 1, paths: [[[PX(0), PY(0), -0.1], [PX(3), PY(0), -0.1]], [[PX(0), PY(0), -0.1], [PX(0), PY(2.2), -0.1]]], thick: 0.015, g: 60 },
    { id: 'th-paths', kind: 'tubes', material: 'thread', channel: 1, paths: PATHS.map((pth) => pth.map(([x, y]) => [x, y, -0.1])), thick: 0.02, g: 360 },
    { id: 'th-rest', kind: 'spheres', material: 'gold', channel: 2, radius: 0.09, points: [[PX(rest[0]), PY(rest[1]), -0.07]], g: 50 },
    // the pendulum hangs from a gallows: a post on the floor and an arm to the pivot
    { id: 'th-gal-post', kind: 'bar', material: 'wood', channel: 1, a: [4.7, FLOOR_TOP, PIV[2]], b: [4.7, PIV[1] + 0.08, PIV[2]], thick: 0.05, g: 30 },
    { id: 'th-gal-foot', kind: 'slab', material: 'wood', channel: 1, pos: [4.7, FLOOR_TOP + 0.03, PIV[2]], size: [0.4, 0.06, 0.4], g: 12 },
    { id: 'th-gal-arm', kind: 'bar', material: 'wood', channel: 1, a: [4.7, PIV[1] + 0.05, PIV[2]], b: [PIV[0] - 0.05, PIV[1] + 0.05, PIV[2]], thick: 0.04, g: 24 },
    { id: 'th-pend-rod', kind: 'bar', material: 'brass', channel: 2, a: PIV, b: bob, thick: 0.025, g: 50 },
    { id: 'th-pend-bob', kind: 'spheres', material: 'brass', channel: 2, radius: 0.2, points: [bob], g: 60 },
  ];
}, (l, end) => {
  const rest = run().x;
  return [
    lab('ax', 'output of stall 1 →', [PX(1.5), PY(0) - 0.3, 0.2], { tone: 'dim', size: 'xs', alpha: end(1.4) }),
    lab('ay', 'output of stall 2', [PX(0) + 0.1, PY(2.3), 0.2], { tone: 'dim', size: 'xs', alpha: end(1.4) }),
    lab('rest', `rest (${f(rest[0], 1)}, ${f(rest[1], 1)}), price ${f(priceOf(rest), 1)}`, [PX(rest[0]) + 0.9, PY(rest[1]) + 0.3, 0.2], { tone: 'gold', size: 'xs', alpha: end(5.0) }),
    lab('brain', 'in the brain, c(x) is the broad recurrent off-surround', [2.6, -0.9, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 12.8, 13.4, 19.8, 20.4) }),
    lab('omit', 'omitted: credit, debt, strategy, entry, regulation, taxes, lags', [2.6, -0.9, 0.2], { tone: 'ember', size: 'xs', alpha: end(20.8) }),
  ];
});

// ---- Smale's warning: three pools in a circle ------------------------------------------------------------------------------
const QX = [-2.4, 0, 2.4]; const QY = -1.6;
const mlTau = (l) => ML.T * clamp01((l - 4.0) / 22) ** 1.6;
const smale = set('sm', (l) => {
  const x = at(cycle(), mlTau(l));
  return [
    floor('sm'),
    ...QX.map((qx, i) => ({ id: `sm-pool${i}-tank`, kind: 'slab', material: 'glass', channel: 1, pos: [qx, QY + 0.95, 0], size: [1.4, 1.9, 1.3], g: 120, k: 0.5 })),
    ...QX.map((qx, i) => ({ id: `sm-pool${i}-base`, kind: 'slab', material: 'stone', channel: 1, pos: [qx, (QY + FLOOR_TOP) / 2, 0], size: [1.6, QY - FLOOR_TOP, 1.1], g: 60, k: 0.4 })),
    ...x.map((v, i) => ({ id: `sm-pool${i}-water`, kind: 'water', material: 'water', channel: 2, pos: [QX[i], QY + 0.05 + 1.8 * v, 0], radius: 0.62, g: 140 })),
    ...slate('sm', [0, 2.3, -0.9], ['dxᵢ/dt = xᵢ·(1 − xᵢ − 0.8·xᵢ₊₁ − 1.3·xᵢ₊₂)'], { h: 0.21 }),
  ];
}, (l, end) => {
  const r = cycle(); const tau = mlTau(l); const x = at(r, tau);
  const seen = r.peaks.filter((p) => p <= tau);
  return [
    ...x.map((v, i) => lab(`p${i}`, `species ${i + 1}: ${f(v, 2)}`, [QX[i], 0.6, 0.6], { tone: 'gold', size: 'xs', alpha: end(1.6) })),
    lab('t', `time ${Math.round(tau)}`, [0, 1.5, 0.2], { tone: 'light', size: 'sm', alpha: end(4.2) }),
    lab('pk', seen.length ? `first species peaks at ${seen.map((p) => f(p, 1)).join(', ')}` : 'first species: no peak yet', [0, 1.15, 0.2], { tone: 'gold', size: 'xs', alpha: end(12.0) }),
    lab('art', 'the long late lull is a heteroclinic cycle; a computer may finally pick one species', [0, 1.85, 0.2], { fixed: true, tone: 'dim', size: 'xs', alpha: end(17.0) }),
  ];
});

export const PLAY = Object.freeze({
  id: 'c03d2',
  title: 'Stable markets: the ABC theorem and Smale\'s warning',
  scenes: [
    {
      id: 'market', dur: 30, title: 'One price on a slate',
      beats: [
        { at: 0.4, say: 'Firms make one product; more output drives the shared price down.' },
        { at: 4.4, say: 'Each firm sees only the price and its own unit cost.' },
        { at: 8.4, say: 'It grows when the price beats its cost, and shrinks when not.' },
        { at: 12.4, say: 'Every firm compares itself with one common level: ABC form.', concept: 'ABC theorem' },
        { at: 16.4, say: 'The price settles at 1.8; both survivors\' costs equal it.' },
        { at: 20.4, say: 'The third firm\'s lowest cost, 3, exceeds the price: it leaves.' },
        { at: 24.4, say: 'Stable, not fair: the theorem never says who survives.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0, 1.0, 10.4], look: [0, 0.2, 0], span: 9.2 }, { at: 30, pos: [0.4, 1.4, 10.0], look: [0.2, 0.2, 0], span: 9.2 }], [[0, [0, 0.1, 0], 7.4]]),
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }],
      model: 'our market: costs 1, 1.5, 3 plus 0.5·x; price 4 − Σx',
    },
    {
      id: 'theorem', dur: 28, title: 'Five starts, one rest',
      beats: [
        { at: 0.4, say: 'The theorem: with one shared level, every trajectory comes to rest.' },
        { at: 4.4, say: 'Five different starts, five paths, one resting point.' },
        { at: 8.4, say: 'Rest points may be many: any stored pattern can be one.' },
        { at: 12.4, say: 'In the brain, the shared level is the broad recurrent off-surround.' },
        { at: 16.4, say: 'Hirsch named it the ABC theorem, for the terms a, b and c.' },
        { at: 20.4, say: 'A model omits much: it is no advice for policy.' },
        { at: 24.2, say: 'Einstein\'s remark on comprehensibility is an ornament, not an argument.' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [0.2, 0.8, 10.2], look: [0.0, 0.2, 0], span: 9.2 }, { at: 28, pos: [-0.2, 1.0, 10.0], look: [0, 0.2, 0], span: 9.2 }], [[0, [-1.6, 0.1, 0], 5.8]]),
      shots: [{ at: 0.4, dur: 2.4, lift: 0.6, stagger: 0.4 }],
      model: 'our market, five starting outputs',
    },
    {
      id: 'smale', dur: 28, title: 'Smale\'s warning',
      beats: [
        { at: 0.4, say: 'Smale, 1976: competition in general can do anything at all.' },
        { at: 4.4, say: 'Three species, each harmed most by a different neighbour.' },
        { at: 8.4, say: 'No common level: each compares itself with its own mix.' },
        { at: 12.4, say: 'The pools rise and fall in turn, and never settle.' },
        { at: 16.4, say: 'Each cycle lasts longer than the last.' },
        { at: 20.4, say: 'Stability needs structure, like one shared level.' },
        { at: 24.2, say: 'Competition alone is no invisible hand.' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [0, 0.9, 10.0], look: [0, 0.1, 0], span: 8.8 }, { at: 28, pos: [0.3, 1.2, 9.6], look: [0, 0.1, 0], span: 8.8 }], [[0, [0, 0.4, 0], 7.0]]),
      shots: [{ at: 0.4, dur: 2.6, lift: 0.7, stagger: 0.5 }],
      model: 'May and Leonard (1975): α = 0.8, β = 1.3, start (0.5, 0.3, 0.2)',
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Competitive Lotka–Volterra equations, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Competitive_Lotka%E2%80%93Volterra_equations',
  note: 'Captions are our own words after Grossberg, Conscious Mind, Resonant Brain (2021), chapter 1. The market and the cycle are computed by js/core/cmrb/signal.js with our parameters (May and Leonard 1975 for the cycle).',
});

export const ANCHORS = Object.freeze({
  domain: 'Market',
  anchors: Object.freeze([
    Object.freeze({ noun: 'slate', shares: 'one public price chalked for every stall to read' }),
    Object.freeze({ noun: 'counter', shares: 'a stall whose stack grows only at a profit' }),
    Object.freeze({ noun: 'pendulum', shares: 'swings from any start and comes to rest' }),
    Object.freeze({ noun: 'whirlpool', shares: 'water that keeps circling and never settles' }),
  ]),
});

export const CAST = Object.freeze([
  part('the adaptation level c(x)', 'slate', 'chalk', 'market', 'one state-dependent level every population compares itself with',
    'a chalk price board that every stall reads before baking more', 'c03d2.slate',
    'a real price is set by people and news; here it is only demand minus total output'),
  part('a population in ABC form', 'counter', 'stone', 'market', 'x_i growing at rate a_i only while b_i exceeds the common level',
    'a stall\'s stack of loaves that grows only while the price beats its own cost', 'c03d2.market',
    'real firms plan ahead and know their rivals; these react only to the price'),
  part('convergence to an equilibrium', 'pendulum', 'brass', 'theorem', 'every trajectory of an ABC system comes to rest at some equilibrium',
    'a pendulum released from any angle that swings down to stillness', 'c03d2.pendulum',
    'a pendulum has one rest point; an ABC system may have many, even a continuum'),
  part('competition without a shared level', 'whirlpool', 'water', 'smale', 'cyclic competition outside the ABC class, which never settles',
    'three pools that drain and refill in turn, round and round', 'c03d2.whirlpool',
    'pools exchange water; species do not, they only harm each other'),
]);

const range = (n, fn) => Array.from({ length: n }, (_, k) => fn(k));
const starts = range(24, (k) => [0.1 + ((k * 0.618034) % 1) * 2, 0.1 + ((k * 0.7548777) % 1) * 2, 0.1 + ((k * 0.5698403) % 1) * 2]);

export const PROOFS = Object.freeze({
  'c03d2.market': proof('From every starting output tried, the three firms settle at outputs (1.6, 0.6, 0) and price 1.8, where each survivor\'s unit cost equals the price and the third firm\'s lowest cost exceeds it.', () => every(starts, (x0) => {
    const r = run(x0);
    if (Math.abs(r.x[0] - 1.6) > 1e-3 || Math.abs(r.x[1] - 0.6) > 1e-3 || r.x[2] > 1e-3) return `rests at ${r.x}`;
    if (Math.abs(r.price - 1.8) > 1e-3 || Math.abs(r.costs[0] - r.price) > 1e-3 || Math.abs(r.costs[1] - r.price) > 1e-3 || !(MKT.base[2] > r.price)) return 'books not balanced';
    return true;
  })),
  'c03d2.slate': proof('All along each run, every firm grows exactly when the one shared price exceeds its own unit cost and shrinks when it falls below: the ABC form, read from the run itself.', () => every(starts, (x0) => {
    const r = run(x0); const { frames, n } = r; const rows = frames.length / n;
    for (let k = 0; k + 1 < rows; k += 5) {
      const x = Array.from(frames.subarray(k * n, k * n + n)); const y = Array.from(frames.subarray((k + 1) * n, (k + 1) * n + n)); const P = priceOf(x);
      for (let i = 0; i < n; i += 1) { const gap = P - (MKT.base[i] + MKT.slope * x[i]); if (Math.abs(gap) > 0.05 && x[i] > 1e-6 && Math.sign(y[i] - x[i]) !== Math.sign(gap)) return `firm ${i} at frame ${k}`; }
    }
    return true;
  })),
  'c03d2.pendulum': proof('Every run of the market comes to rest: by the end the outputs change by less than one part in a million per step, from every start tried.', () => every(starts, (x0) => {
    const r = run(x0); const { frames, n } = r; const last = frames.length / n - 1;
    const d = Math.max(...range(n, (i) => Math.abs(frames[last * n + i] - frames[(last - 1) * n + i])));
    return d < 1e-6 ? true : `still moving by ${d}`;
  })),
  'c03d2.whirlpool': proof('Cyclic competition with α = 0.8 and β = 1.3 (α + β > 2) never settles from any interior start tried: the first species peaks again and again, each interval longer than the last.', () => every(range(20, (k) => [0.2 + 0.03 * k, 0.5 - 0.01 * k, 0.3]), (x0) => {
    const r = mayLeonard({ ...ML, x0 }); const p = r.peaks;
    if (p.length < 3) return `${p.length} peaks`;
    for (let i = 2; i < p.length; i += 1) if (!(p[i] - p[i - 1] > p[i - 1] - p[i - 2])) return 'intervals not lengthening';
    return true;
  })),
});

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { market, theorem, smale }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
