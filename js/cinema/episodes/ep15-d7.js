/**
 * Episode 15, deep dive 7: "Intuition and the goddess of numbers" (plan s5.dv18; docs/rebuild/geb-study/coverage/s5.json).
 * It branches from the thesis scene: deduction floods with valid, irrelevant conclusions while judgment picks one channel;
 * a lister names theorems but never says no, and theorem and truth part at G; a fallible compass still guides; Ramanujan's
 * flashes, right and wrong, are checked by number; 1729 and the street puzzle whose every answer comes from one continued
 * fraction. Every number is computed in js/core/geb/church-cinema.js. Built with ep15-kit.js.
 */
import { solidity, settle } from '../../core/cinema/bodies.js';
import { parse as pcParse, evaluate as pcEval } from '../../core/geb/logic.js';
import { flood, fragment, isTrue, compass, nestedRadical, firstDifferentDigit, houses, housesFromFraction, sqrt2Convergents } from '../../core/geb/church-cinema.js';
import { twoWays } from '../../core/geb/crab-cinema.js';
import { makeDive, FRONT, fade, lerp, ease, vlerp, textProp, beam, part, P, L } from './ep15-kit.js';
import { withModels } from '../dive-kit.js';
import { SCENES as MORE, MODELS as MORE_MODELS, PROOFS as MORE_PROOFS } from './ep15-d7-more.js';
import { iron, leg, legs, FLOOR, phonedScenes } from './ep15-stand-k.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_CHANNEL = 'channels wind across the delta';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];
const DARK = '#2c2824';

// ---- computed ------------------------------------------------------------------------------------------------------------
const FLOOD = flood(5);
const LISTED = fragment(6).flat().slice(0, 20);
const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };
const RANGE = Array.from({ length: 100 }, (_, i) => 100 + i); const COMPASS_RIGHT = RANGE.filter((n) => compass(n) === isPrime(n)).length;
// Born 22 December 1887, died 26 April 1920 (Wikipedia, "Srinivasa Ramanujan"): his age in whole years, computed.
const AGE_AT_DEATH = (() => { const [b, d] = [[1887, 12, 22], [1920, 4, 26]]; return d[0] - b[0] - (d[1] < b[1] || (d[1] === b[1] && d[2] < b[2]) ? 1 : 0); })();
const NEAR = 9801 / (2206 * Math.SQRT2); const NEAR_DIGIT = firstDifferentDigit(NEAR, Math.PI);
const RADICALS = Array.from({ length: 19 }, (_, i) => i + 1).map((n) => ({ n, v: nestedRadical(n), want: n + 1 }));
const CU = twoWays(3, 2000); const HOUSES = houses(100000).filter(([x]) => x > 1);

// ---- scene 1: the delta -------------------------------------------------------------------------------------------------
const SPRING = [-4.0, 1.4, 0];
const node = (d, i, n) => [SPRING[0] + d * 1.35, SPRING[1] - 0.2 * d + (n > 1 ? ((i / (n - 1)) - 0.5) * Math.min(4.6, 0.9 * d + 0.3) : 0), 0];
const SHOWN = [1, 4, 8, 12, 14, 16];
const delta = {
  id: 'delta', dur: 26, title: 'A delta of deductions',
  beats: [
    { at: 0.4, say: 'AI might stand for artificial intuition: choosing, silently, what makes sense.' },
    { at: 5.6, say: 'You were reading? Then you have eyes. At least one. Valid, and absurd.' },
    { at: 11.0, say: 'Deduction floods with true but irrelevant conclusions; judgment picks one channel.' },
    { at: 16.4, say: 'The Crab claims more: he sorts true statements of number theory from false.' },
    { at: 21.4, say: 'Church: no infallible way to tell theorems. Tarski–Church–Turing: none for truth.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 1.0, 0, 10.4, [0, 0.4, 0]) }, { at: 26, ...FRONT(10.0, 1.6, 0.6, 10.4, [0, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const gate = ease((local - 11.2) / 3.0);
    const paths = []; const keep = [];
    for (let d = 1; d < SHOWN.length; d += 1) for (let i = 0; i < SHOWN[d]; i += 1) {
      const parent = Math.floor((i * SHOWN[d - 1]) / SHOWN[d]); const a = node(d - 1, parent, SHOWN[d - 1]); const b = node(d, i, SHOWN[d]);
      (i === 0 && parent === 0 ? keep : paths).push([a, vlerp(a, b, 0.5).map((x, k) => x + (k === 2 ? 0.2 * Math.sin(i + d) : 0)), b]);
    }
    return [
      { id: 'spring', kind: 'cloud', material: 'water', grains: 300, glow: 1.2, at: (j, g) => X(SPRING, (g(1) - 0.5) * 0.4, (g(2) - 0.5) * 0.4, (g(3) - 0.5) * 0.4) },
      { id: 'channels', kind: 'tubes', smooth: SMOOTH_CHANNEL, material: 'chalk', channel: 1, solid: s * (1 - 0.75 * gate), paths, thick: 0.03, grains: 1600 },
      { id: 'kept', kind: 'tubes', smooth: SMOOTH_CHANNEL, material: 'brass', channel: 2, solid: s, paths: keep, thick: 0.06, grains: 300 },
      { id: 'sea', kind: 'water', material: 'water', channel: 1, solid: s * fade(local, 12.0, 13.0), pos: [3.8, -1.6, 0.4], radius: 1.4, ripple: [0, 0.4, local % 2, 1], grains: 300 },
      { id: 'crab', kind: 'spheres', material: 'gold', channel: 2, solid: s * fade(local, 16.4, 17.0), radius: 0.12, points: [[lerp(-3.8, 4.2, ease((local - 16.4) / 8)), -1.85, 1.0]], tint: '#ff8a4a', grains: 0 },
    ];
  },
  labels(local) {
    const d = Math.max(0, Math.min(5, Math.floor((local - 5.4) / 1.0)));
    return [
      L('count', `conclusions after ${d} step${d === 1 ? '' : 's'}: ${FLOOD.slice(0, d + 1).flat().length.toLocaleString('en')}, all valid`, [0, 2.75, 0], { tone: 'light', size: 'xs', alpha: fade(local, 5.6, 6.2, this.dur - 0.8, this.dur) }),
      L('eye', 'R: you were reading · E: you have eyes', [SPRING[0] + 0.6, SPRING[1] + 0.6, 0], { tone: 'sand', size: 'xs', alpha: fade(local, 5.8, 6.4, 10.8, 11.4) }),
      L('one', 'the one that matters', [2.6, 1.0, 0.2], { tone: 'gold', size: 'xs', alpha: fade(local, 12.4, 13.0, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 2: two doors and a compass -------------------------------------------------------------------------------------
const IRON = [-2.0, 0.3, 0]; const GLASSD = [1.0, 0.3, 0]; const COMP = [3.7, -0.9, 0.5];
const listedNow = (local) => Math.max(0, Math.min(LISTED.length, Math.floor((local - 5.8) * 3.4)));
const doors = {
  id: 'doors', dur: 26, title: 'A lister and a compass',
  beats: [
    { at: 0.4, say: 'A decision procedure always ends with yes or no. A lister only says yes.' },
    { at: 5.8, say: 'The lister names twenty theorems, and stays silent forever on the rest.' },
    { at: 11.2, say: 'Theorem and truth part at G: true, yet never on the list.' },
    { at: 16.6, say: 'A compass that is often right still guides ships across the sea.' },
    { at: 21.6, say: 'Church and Tarski forbid only the infallible procedure, not a good guesser.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.8, 0, 10.4, [0, 0.3, 0]) }, { at: 26, ...FRONT(10.0, 1.0, 0.7, 10.4, [0.3, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const n = listedNow(local); const open = Math.min(1, n > 0 ? 0.5 + 0.5 * Math.sin(local * 4) ** 2 : 0);
    const needle = settle(1.6, 0.25, Math.max(0, local - 16.8), 1.4) + 0.08 * Math.sin(local * 2.3);
    return [
      { id: 'ironframe', kind: 'bar', material: 'iron', channel: 1, solid: s, a: X(IRON, -0.9, -1.9, 0), b: X(IRON, -0.9, 1.7, 0), thick: 0.08, grains: 120 },
      { id: 'ironframe2', kind: 'bar', material: 'iron', channel: 1, solid: s, a: X(IRON, 0.9, -1.9, 0), b: X(IRON, 0.9, 1.7, 0), thick: 0.08, grains: 120 },
      ...legs('doors-frame-foot', [X(IRON, -0.9, -1.905, 0), X(IRON, 0.9, -1.905, 0)], { channel: 1, solid: s }),
      ...legs('doors-glass-leg', [X(GLASSD, -0.6, -1.805, 0), X(GLASSD, 0.6, -1.805, 0)], { channel: 1, solid: s * 0.8 }),
      iron('doors-lamp-arm', X(IRON, -0.99, 1.2 + 0.08 * Math.sin(local * 3), 0), X(IRON, -1.3, 1.2 + 0.08 * Math.sin(local * 3), 0.6), { channel: 2, solid: s }),
      leg('doors-compass-post', X(COMP, 0, 0, 0), { channel: 2, solid: s }),
      iron('doors-compass-pin', X(COMP, 0, 0.086, 0.098), X(COMP, 0, 0.042, 0.027), { channel: 2, solid: s }),
      { id: 'irondoor', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: X(IRON, -0.75 + 0.75 * Math.cos(open * 1.1), -0.1, 0.75 * Math.sin(open * 1.1)), rot: [0, -open * 1.1, 0], size: [1.5, 3.4, 0.12], grains: 400 },
      { id: 'glassdoor', kind: 'slab', material: 'glass', channel: 1, solid: s * 0.8, pos: X(GLASSD, 0, -0.1, 0), size: [1.5, 3.4, 0.08], grains: 300 },
      textProp('thm', 'theorem', X(IRON, 0, 2.0, 0), { height: 0.3, font: 'serif', material: 'chalk', channel: 3, solid: s }),
      textProp('tru', 'true', X(GLASSD, 0, 2.0, 0), { height: 0.3, font: 'serif', material: 'glass', channel: 3, solid: s }),
      textProp('g', 'G', [-0.5, -0.2, 0.6], { height: 0.7, font: 'serif', material: 'gold', channel: 3, solid: s * fade(local, 11.2, 12.0) }),
      { id: 'lamp', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.15, points: [X(IRON, -1.3, 1.2 + 0.08 * Math.sin(local * 3), 0.6)], grains: 40 },
      { id: 'dial', kind: 'disc', material: 'brass', channel: 2, solid: s, pos: COMP, radius: 0.75, thick: 0.1, rot: [-1.0, 0, 0], grains: 200 },
      { id: 'needle', kind: 'bar', material: 'iron', channel: 2, solid: s, a: X(COMP, -0.55 * Math.sin(needle), 0.12 - 0.3 * Math.cos(needle), 0.12), b: X(COMP, 0.55 * Math.sin(needle), 0.12 + 0.3 * Math.cos(needle), 0.12), thick: 0.03, grains: 60 },
    ];
  },
  labels(local) {
    const n = listedNow(local);
    return [
      L('list', n ? `listed: ${LISTED[n - 1]} (${n} of 20)` : 'the lister starts', X(IRON, 0, -2.25, 0.3), { tone: 'gold', size: 'xs', alpha: fade(local, 5.8, 6.2, 11.0, 11.4) }),
      L('never', 'asked about 0=S0: no answer, ever', X(IRON, 0, -2.25, 0.3), { tone: 'ember', size: 'xs', alpha: fade(local, 11.4, 11.8, 16.4, 16.8) }),
      L('gl', 'G: true, not a theorem', [-0.5, -1.0, 0.6], { tone: 'gold', size: 'xs', alpha: fade(local, 12.0, 12.6, this.dur - 0.8, this.dur) }),
      L('comp', `a rough test for primes: right on ${COMPASS_RIGHT} of 100 numbers (100–199)`, (X(COMP, -0.9, 1.1, 0.3)).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'light', size: 'xs', alpha: fade(local, 16.8, 17.4, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 3: the dream -----------------------------------------------------------------------------------------------------
const DESK = [0, -1.4, 0.4];
const FORMULAS = [
  { t: '√(1+2√(1+3√(1+…))) = 3', ok: true },
  { t: '1³ + 12³ = 9³ + 10³', ok: true },
  { t: '9801 / (2206·√2) = π ?', ok: false },
];
const dream = {
  id: 'dream', dur: 26, title: 'Formulas from a dream',
  beats: [
    { at: 0.4, say: 'Ramanujan taught himself from an old textbook, then wrote to Hardy in 1913.' },
    { at: 5.8, say: 'Hardy reasoned: formulas this strange are true, for no fraud could invent them.' },
    { at: 11.0, say: 'He credited a goddess in his dreams; many of his flashes were wrong.' },
    { at: 16.2, say: 'Wrongness read as deeper rightness: a delicious thought, and unwarranted.' },
    { at: 21.0, say: 'Errors are the mark of ordinary, fallible processes, not of an oracle.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 1.0, 0, 9.8, [0, 0.4, 0]) }, { at: 26, ...FRONT(9.8, 1.4, -0.6, 9.8, [0, 0.5, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4);
    const rise = (i) => ease((local - 6.0 - i * 1.6) / 2.4);
    return [
      { id: 'desk', kind: 'slab', material: 'wax', channel: 1, solid: s, pos: DESK, size: [6.4, 0.25, 2.0], tint: '#5a3a22', grains: 600 },
      ...legs('dream-desk-leg', [[-3.0, -0.85], [3.0, -0.85], [-3.0, 0.85], [3.0, 0.85]].map(([x, z]) => X(DESK, x, -0.13, z)), { channel: 1, solid: s }),
      { id: 'book', kind: 'slab', material: 'wax', channel: 1, solid: s, pos: X(DESK, -2.0, 0.28, 0), size: [1.4, 0.32, 1.0], tint: '#6b2f2a', grains: 200 },
      { id: 'letter', kind: 'slab', material: 'chalk', channel: 1, solid: s, pos: X(DESK, 0.3, 0.16, 0.1), size: [1.2, 0.04, 0.9], grains: 150 },
      { id: 'candle', kind: 'bar', material: 'wax', channel: 2, solid: s, a: X(DESK, 2.4, 0.12, 0), b: X(DESK, 2.4, 1.2 - 0.02 * local, 0), thick: 0.13, grains: 200 },
      { id: 'flame', kind: 'cloud', material: 'fire', grains: 200, glow: 1.4, at: (j, g) => { const h = g(1) ** 1.6; const r = 0.1 * (1 - h) * Math.sqrt(g(2)); const a = g(3) * 6.283; return X(DESK, 2.4 + r * Math.cos(a), 1.28 + 0.45 * h, r * Math.sin(a)); } },
      ...FORMULAS.map((f, i) => textProp(`f${i}`, f.t, vlerp(X(DESK, 0.3, 0.4, 0.1), [0, 0.7 + i * 0.8, 0], rise(i)), { height: 0.36, font: 'serif', material: 'gold', channel: 3, solid: s * fade(local, 6.0 + i * 1.6, 6.6 + i * 1.6) * (f.ok ? 1 : 1 - ease((local - 12.6) / 1.6)) })),
      { id: 'ash', kind: 'cloud', material: 'ash', grains: 360, at: (j, g) => [(g(1) - 0.5) * 3.6, 2.3 - 2.8 * g(2) ** 1.5, (g(3) - 0.5) * 0.6] },
    ];
  },
  labels(local) {
    const held = RADICALS.filter((r) => Math.abs(r.v - r.want) < 1e-9).length;
    return [
      L('chk', `checked: the radical for n = 1 to 19 gives n + 1 (${held} of 19 to nine places)`, [0, 3.0, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 8.2, 8.8, 12.4, 13.0) }),
      L('miss', `9801/(2206·√2) = ${NEAR.toFixed(9)}; π = ${Math.PI.toFixed(9)}: wrong at digit ${NEAR_DIGIT}`, [0, 3.0, 0], { tone: 'ember', size: 'xs', alpha: fade(local, 13.0, 13.6, this.dur - 0.8, this.dur) }),
      L('year', `letter: 1913 · to England: 1914 (the book says 1913)\ndied 1920, aged ${AGE_AT_DEATH} (the book says 33)`, X(DESK, 0.3, -0.5, 1.2), { tone: 'sand', size: 'xs', alpha: fade(local, 1.0, 1.6, 10.4, 11.0) }),
    ];
  },
};

// ---- scene 4: cubes and a long street ----------------------------------------------------------------------------------------
const STREET = { y: -1.75, x0: -4.6, w: 9.2 };
const cubesScene = {
  id: 'cubes', dur: 27, title: '1729 and a long street',
  beats: [
    { at: 0.4, say: 'Taxi 1729: the smallest sum of two cubes in two ways.' },
    { at: 5.0, say: 'Hardy jumped at once to fourth powers: 635318657. Why that generalisation?' },
    { at: 10.4, say: 'A street puzzle: the house whose lower numbers sum to the higher ones.' },
    { at: 15.6, say: 'Ramanujan answered with a continued fraction: every solution, as the street grows.' },
    { at: 21.0, say: 'Hardy\'s version: at bottom, all mathematicians are isomorphic, Ramanujan included.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 1.1, 0, 10.2, [0, 0.4, 0]) }, { at: 27, ...FRONT(10.0, 1.6, 0.4, 10.2, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const { props, pans } = beam('cu', { x: 0, y: 2.2, half: 2.6, solid: s * (1 - fade(local, 9.6, 10.4)), panR: 1.0, drop: 1.3 });
    const beamSolid = s * (1 - fade(local, 9.6, 10.4));
    const hung = props.map((p) => { const m = /^cu-cord(\d)(\d)$/.exec(p.id); return m ? { ...p, b: [pans[+m[1]][0], pans[+m[1]][1] + 0.05, m[2] === '1' ? 0.9 : -0.9] } : p; });
    const k = 0.11; const cube = (id, side, at) => ({ id, kind: 'slab', material: 'gold', channel: 3, solid: s * (1 - fade(local, 9.6, 10.4)), pos: X(at, 0, side * k / 2 + 0.02, 0), size: [side * k, side * k, side * k], grains: 60 });
    const [[a, b], [c, d]] = CU.ways;
    const street = local > 10.0 ? (local < 16 ? HOUSES[0] : HOUSES[1]) : HOUSES[0];
    const nH = street[1]; const wH = STREET.w / nH;
    const houseProps = Array.from({ length: nH }, (_, i) => ({ id: `h${i}`, kind: 'slab', material: 'stone', channel: 2, solid: s * fade(local, 10.2, 11.0), pos: [STREET.x0 + (i + 0.5) * wH, FLOOR + 0.25, 0], size: [wH * 0.8, 0.5, 0.4], tint: i + 1 === street[0] ? '#e8b85a' : undefined, grains: Math.max(4, Math.floor(400 / nH)) }));
    return [
      ...hung, leg('cubes-balance-stem', [0, -0.485, 0], { channel: 2, solid: beamSolid }),
      cube('c1', a, X(pans[0], 0.45, -0.2, 0)), cube('c12', b, X(pans[0], -0.69, 0, 0)),
      cube('c9', c, X(pans[1], -0.525, 0, 0)), cube('c10', d, X(pans[1], 0.58, 0, 0)),
      ...houseProps.map((h) => (h.tint ? h : (({ tint, ...rest }) => rest)(h))),
      textProp('cf', '√2 = 1 + 1/(2 + 1/(2 + 1/(2 + …)))', [0, 1.3, 0], { height: 0.36, font: 'serif', material: 'chalk', channel: 1, solid: s * fade(local, 15.4, 16.2) }),
    ];
  },
  labels(local) {
    const conv = sqrt2Convergents(6).slice(1).map(([p, q]) => `${p}/${q}`).join(', ');
    const street = local < 16 ? HOUSES[0] : HOUSES[1];
    return [
      L('w', `${CU.n} = ${CU.ways.map(([x, y]) => `${x}³ + ${y}³`).join(' = ')}`, [0, 3.2, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 1.0, 1.6, 9.4, 10.0) }),
      L('h', `street of ${street[1]}: house ${street[0]}; 1 + … + ${street[0] - 1} = ${street[0] + 1} + … + ${street[1]} = ${((street[0] - 1) * street[0]) / 2}`, [0, STREET.y + 0.95, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 11.0, 11.6, this.dur - 0.8, this.dur) }),
      L('all', `all streets to 100,000 houses: ${HOUSES.map(([x, n]) => `${x} of ${n}`).join(', ')}`, [0, 2.4, 0], { tone: 'light', size: 'xs', alpha: fade(local, 16.4, 17.0, this.dur - 0.8, this.dur) }),
      L('conv', `its convergents ${conv} give exactly these`, [0, 1.9, 0], { fixed: true, tone: 'light', size: 'xs', alpha: fade(local, 17.2, 17.8, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- rigor --------------------------------------------------------------------------------------------------------------------
const PROOFS = {
  'halting.d7.flood': P('every conclusion in the flood follows from R (checked on every row of its truth table), and their number grows fourfold at every step', () => {
    let cases = 0;
    for (const f of FLOOD.flat()) {
      cases += 1; const tree = pcParse(f);
      for (const E of [true, false]) for (const O of [true, false]) for (const T of [true, false]) if (!pcEval(tree, { R: true, E, O, T })) return { ok: false, cases, fault: f };
    }
    for (let d = 1; d < FLOOD.length; d += 1) if (FLOOD[d].length !== 4 * FLOOD[d - 1].length) return { ok: false, cases, fault: `depth ${d}` };
    return { ok: true, cases };
  }),
  'halting.d7.lister': P('the lister names twenty theorems of the toy arithmetic, each true and well formed, and 0=S0 is not among the first 3,000 it lists', () => {
    let cases = 0;
    for (const t of LISTED) { cases += 1; if (!isTrue(t)) return { ok: false, cases, fault: t }; }
    const many = fragment(9).flat(); cases += 1;
    return many.length >= 3000 && !many.includes('0=S0') ? { ok: true, cases } : { ok: false, cases, fault: 'listed 0=S0' };
  }),
  'halting.d7.dream': P('nineteen of Ramanujan\'s nested radicals give n + 1 to nine places, and the near miss 9801/(2206·√2) parts from π at the seventh digit', () => {
    let cases = 0;
    for (const r of RADICALS) { cases += 1; if (Math.abs(r.v - r.want) > 1e-9) return { ok: false, cases, fault: `n=${r.n}` }; }
    cases += 1;
    return NEAR_DIGIT === 7 ? { ok: true, cases } : { ok: false, cases, fault: `digit ${NEAR_DIGIT}` };
  }),
  'halting.d7.street': P('every street of up to 100,000 houses with a balancing house is one the continued fraction of √2 predicts, and 1729 is the least sum of two cubes in two ways', () => {
    const pred = housesFromFraction(8).filter(([, n]) => n <= 100000).map(String); const got = HOUSES.map(String);
    const ok = pred.length === got.length && pred.every((p, i) => p === got[i]) && CU.n === 1729;
    return ok ? { ok: true, cases: 100000 } : { ok: false, cases: 100000, fault: got.join(' ') };
  }),
  'halting.d7.compass': P('the rough test for primes (odd, not divisible by 3, 5 or 7) is right on most numbers from 100 to 199 and wrong on some: useful, not infallible', () => (COMPASS_RIGHT >= 90 && COMPASS_RIGHT < 100 ? { ok: true, cases: 100 } : { ok: false, cases: 100, fault: String(COMPASS_RIGHT) })),
};

const CAST = [
  part('a flood of valid conclusions', 'waterfall', 'water', 'delta', 'every step of deduction is valid, and the valid conclusions multiply fourfold a step', 'water that splits at every fall into more channels than anyone can follow', 'halting.d7.flood',
    'water picks no channel; choosing the one that matters is judgment, and the scene does not say how judgment is built'),
  part('a lister of theorems', 'turnstile', 'brass', 'doors', 'one theorem let through at a time, and never a word about the rest', 'a turnstile that clicks for each one that passes and is silent otherwise', 'halting.d7.lister',
    'a turnstile has a crowd in sight; a lister cannot know who will never come'),
  part('a flash that can fail', 'candle', 'wax', 'dream', 'an intuition lights up formulas, some true and some wrong', 'a candle that lights the desk but may gutter', 'halting.d7.dream',
    'a candle\'s failing has a cause one can see; where the flashes came from the scene does not say'),
  part('cubes weighed two ways', 'abacus', 'gold', 'cubes', '1729 counted out as two cubes in two different ways', 'gold cubes on two pans that balance', 'halting.d7.street',
    'the balance checks the answer; it does not show which generalisation is natural'),
];

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep15-stand-k.js phonedScenes)
const FRAMES = Object.freeze({ delta: [[0, [0.03, 0.56, -0.03], 10.4], [12.6, [0.02, -0.82, 0.09], 10.4]], doors: [[0, [0.3, 0.23, 0.03], 9.76]], decide: [[0, [-0.04, 1.48, -0.11], 10.03], [5.1, [0.5, -0.06, -0.01], 9.75], [14.8, [0.3, -0.6, 0.1], 8.8]], dream: [[0, [-0.04, -1.17, 0.12], 9.8], [8, [-0.04, -0.61, 0.1], 9.8], [11.8, [-0.05, -0.21, 0.07], 9.8]], myth: [[0, [0.02, 1.47, -0.09], 9.8], [4.6, [0.01, 1, -0.07], 9.8], [14.8, [-0.05, -0.01, 0.01], 9.8], [18.2, [0.01, -0.42, 0.06], 9.8]], cubes: [[0, [0.02, 1.61, -0.06], 10.2], [5.8, [0.06, 0.29, 0.03], 10.2], [11.2, [0.01, -1.47, 0.2], 10.2], [16.4, [-0.04, -0.45, 0.09], 10.2]], taxis: [[0, [-0.01, 1.71, -0.07], 10.01], [4.6, [0.05, -0.02, -0.02], 10]], street: [[0, [-0.07, 1.57, -0.04], 10], [4.5, [-0.06, -1.47, 0.11], 10], [7.8, [-0.02, -0.05, 0.05], 9.1]] });
const DIVE = makeDive({
  id: 'ep15d7', title: 'Intuition and the goddess of numbers',
  scenes: phonedScenes([delta, doors, MORE[0], dream, MORE[1], cubesScene, MORE[2], MORE[3]], FRAMES),
  credit: { text: 'Srinivasa Ramanujan; Church\'s theorem; Taxicab number, Wikipedia, CC BY-SA 4.0', href: 'https://en.wikipedia.org/wiki/Srinivasa_Ramanujan', note: 'A deep dive of episode 15. Captions are original; every count, check, near miss and street is computed (js/core/geb/church-cinema.js).' },
  cast: CAST, proofs: { ...PROOFS, ...MORE_PROOFS },
});
export const { PLAY, INDEX, CREDIT } = DIVE;
// Our own choices, said in the frame (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  delta: 'our toy deduction from one premise',
  doors: 'our toy lister and prime test',
  dream: "our examples of his formulas, not the book's",
  ...MORE_MODELS,
});
export const makeEpisode = (o) => withModels(DIVE.makeEpisode(o), MODELS);
const { CAST: CAST_OUT, PROOFS: PROOFS_OUT } = DIVE;
export { CAST_OUT as CAST, PROOFS_OUT as PROOFS };
