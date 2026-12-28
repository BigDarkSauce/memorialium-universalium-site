/**
 * Episode 13, deep dive 13: "Which arithmetic, and a Diophantine G" (plan s4.dv27, docs/rebuild/geb-study/coverage/s4.json;
 * the close of Chapter XIV, in our words). It branches from the patching scene. Planks measured end to end make two; two
 * clouds drifting together make one, so "one" does not apply to clouds; every theorem of TNT still holds with a
 * supernatural number. A ruler on a shelf measures other rulers: number theory used and mentioned. A brass sieve shaken for
 * whole-number solutions lets the solutions of 5x + 13y − 1 = 0 fall and pours on forever for an equation with none. Last,
 * the Fermat line, and a jar of air from which a melody is picked: the Prelude's Diophantine joke. Counts are computed
 * (js/core/geb/incompleteness-cinema.js); MRDP and Wiles are cited, not computed.
 */
import { withModels } from '../dive-kit.js';
import { span } from '../../core/cinema/timeline.js';
import { sAdd, sMul, sEq, sSucc, linearSolutions, boxSolutions, cubeSolutions, muDerivations, proofNum } from '../../core/geb/incompleteness-cinema.js';
import { makeDive, indexOf, part, P, fail } from '../dive-kit.js';
import { stood, holdUp, under, rod, phonedPlay } from './ep13-stand-j.js';

const V = (at, pos, look, s = 7.0) => ({ at, pos, look, span: s });
const up = (local, a, b) => span(local, a, b);
const ease = (u) => u * u * (3 - 2 * u);

// ---- computed ---------------------------------------------------------------------------------------------------------
const W = [0, 1, 0]; // a supernatural number w
/** Twenty triples, some holding w, for checking theorems of TNT in the structure of polynomials in w. */
const TRIPLES = Array.from({ length: 20 }, (_, i) => [[i % 4, i % 3 === 0 ? 1 : 0, 0], [(i * 3) % 5, i % 2, 0], [(i * 7) % 6, i % 5 === 0 ? 2 : 0, 0]]);
const THEOREMS = Object.freeze([
  ['a+b = b+a', (a, b) => sEq(sAdd(a, b), sAdd(b, a))],
  ['(a+b)+c = a+(b+c)', (a, b, c) => sEq(sAdd(sAdd(a, b), c), sAdd(a, sAdd(b, c)))],
  ['a·(b+c) = a·b+a·c', (a, b, c) => sEq(sMul(a, sAdd(b, c)), sAdd(sMul(a, b), sMul(a, c)))],
  ['a+Sb = S(a+b)', (a, b) => sEq(sAdd(a, sSucc(b)), sSucc(sAdd(a, b)))],
  ['Sa ≠ 0', (a) => !sEq(sSucc(a), [0, 0, 0])],
]);
const PROOFS30 = muDerivations(31).slice(1, 31);
const SOLS = linearSolutions(5, 13, 1, Array.from({ length: 30 }, (_, i) => i - 15));
const SHOWN = linearSolutions(5, 13, 1, [-1, 0, 1]);
const CUBE_PAIRS = 100 * 101 / 2;

// ---- the sieve --------------------------------------------------------------------------------------------------------
const SV = [0, 0.7, 0]; const SR = 1.5;
const rim = Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return [SV[0] + SR * Math.cos(a), SV[1], SV[2] + SR * 0.55 * Math.sin(a)]; });
/** A sieve's mesh inside a rim of radius r (an ellipse seen at 0.55): n wires each way, tilted by t. */
const mesh = (c, r, n, t) => { const out = []; for (let i = 1; i < n; i += 1) { const u = -1 + (2 * i) / n; const h = Math.sqrt(1 - u * u); out.push([[c[0] + u * r, c[1] + t * u * r, c[2] - h * r * 0.55], [c[0] + u * r, c[1] + t * u * r, c[2] + h * r * 0.55]]); out.push([[c[0] - h * r, c[1] - t * h * r, c[2] + u * r * 0.55], [c[0] + h * r, c[1] + t * h * r, c[2] + u * r * 0.55]]); } return out; };
const tilt = (local) => 0.06 * Math.sin(local * 5.5) * up(local, 1, 2);

// ---- planks and clouds -------------------------------------------------------------------------------------------------
const MERGE = [10.8, 14.4];
const cloudAt = (local, side) => { const u = ease(up(local, ...MERGE)); return [side * 1.6 * (1 - u) + 1.4, 1.6, 0]; };
const hash = (j, k) => { const x = Math.sin(j * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const LOBES = [[0, 0, 0, 0.55], [-0.55, -0.1, 0.1, 0.42], [0.55, -0.08, -0.1, 0.45], [0.2, 0.3, 0, 0.4], [-0.25, 0.25, -0.15, 0.38]];
const puff = (c, n0) => (j) => { const L = LOBES[j % LOBES.length]; const z = hash(j, n0 + 1) * 2 - 1; const a = hash(j, n0 + 2) * Math.PI * 2; const r = L[3] * Math.cbrt(hash(j, n0 + 3)); const q = Math.sqrt(1 - z * z); return [c[0] + L[0] + r * q * Math.cos(a), c[1] + L[1] + r * z * 0.7, c[2] + L[2] + r * q * Math.sin(a)]; };

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  tools: [[0,[0.04,1.14,-0.07],7], [6.4,[-1.0,-0.6,0.03],4.6], [11.6,[1.01,-0.32,0.03],6.41], [16.8,[0.73,-0.51,0.05],6.57], [22,[0.43,-0.78,0.06],6.8], [27.2,[0.1,-1.04,0.08],6.98]],
  choice: [[0,[0.06,0.85,-0.05],6.6], [6.4,[-0.23,0.01,0],6.28], [26.8,[-0.02,-0.01,-0.03],6.78]],
  sieve: [[0,[0.04,0.87,-0.37],6.8], [6.4,[0.2,-0.63,0.2],6.59]],
  close: [[0,[0.08,1.08,-0.06],7], [6.4,[0.42,-0.12,-0.02],6.75], [17,[0.16,-0.11,0.04],6.22], [27.4,[0.09,-0.11,0.04],6.94]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep13d13',
  title: 'Which arithmetic, and a Diophantine G',
  scenes: [
    {
      id: 'tools', dur: 32, title: 'Rule, tape and cloud',
      beats: [
        { at: 0.4, say: 'Which arithmetic is right? Rule, tape and cloud each fit a job.' },
        { at: 5.6, say: 'Two planks laid end to end: one plus one is two.' },
        { at: 10.8, say: 'Two clouds drift together and make one. "One" does not apply to clouds.' },
        { at: 16.0, say: 'Mathematics is applied where it fits, not the other way round.' },
        { at: 21.2, say: 'Nonstandard arithmetic keeps 2+2=4; it differs only about the infinite.' },
        { at: 26.4, say: 'Every theorem of TNT stays a theorem in every extension.' },
      ],
      camera: [V(3, [0, 0.6, 9.6], [0, 0.2, 0], 7.0), V(12, [1.2, 1.2, 8.4], [1.0, 0.8, 0], 6.4), V(32, [0, 0.6, 9.6], [0, 0.1, 0], 7.0)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 14.0, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'choice', dur: 30, title: 'A ruler measuring rulers',
      beats: [
        { at: 0.4, say: 'Number theory plays two parts in logic: studied, and used to study.' },
        { at: 5.6, say: 'Mentioned, it is TNT on the shelf; used, it is the ruler in hand.' },
        { at: 11.0, say: 'Counting a proof\'s lines from its number is arithmetic about arithmetic.' },
        { at: 16.4, say: 'So logicians must trust some number theory; the choice changes answers.' },
        { at: 21.8, say: 'Is ~G a theorem? Almost all say no: TNT is believed ω-consistent.' },
        { at: 26.0, say: 'Gentzen\'s proof by induction up to ε₀ gives one more ground.' },
      ],
      camera: [V(3, [0, 0.8, 9.0], [0, 0.0, 0], 6.6), V(14, [-1.0, 0.6, 8.0], [-0.4, -0.2, 0], 6.0), V(30, [0, 0.8, 9.4], [0, 0.0, 0], 6.8)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'sieve', dur: 32, title: 'The sieve',
      beats: [
        { at: 0.4, say: 'A Diophantine equation: whole-number coefficients, set equal to 0.' },
        { at: 5.6, say: 'a = 0 is solved by 0; 5x+13y−1=0 by many pairs.' },
        { at: 10.8, say: 'x = −5, y = 2; then x moves by 13, y by −5.' },
        { at: 16.2, say: 'Hilbert asked for a procedure deciding every such equation.' },
        { at: 21.4, say: 'None exists: Matiyasevich, 1970, on work of Davis, Putnam and Robinson.' },
        { at: 26.6, say: 'And a sieve that finds nothing in a box proves nothing.' },
      ],
      camera: [V(3, [0, 3.6, 8.0], [0, 0.1, 0], 6.8), V(14, [1.2, 2.6, 8.0], [0.2, -0.4, 0], 6.4), V(32, [0, 3.4, 8.2], [0, 0.1, 0], 7.0)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 10.6, dur: 1.4, lift: 0.4 }, { at: 26.4, dur: 1.4, lift: 0.4 }],
    },
    {
      id: 'close', dur: 32, title: 'An equation for G',
      beats: [
        { at: 0.4, say: 'Any strong enough system has a Diophantine equation equivalent to G.' },
        { at: 5.6, say: 'A solution would encode a proof that it has no solutions.' },
        { at: 10.8, say: 'So it has none, which is true, and the system cannot prove it.' },
        { at: 16.2, say: 'The book\'s Prelude plays this joke with Fermat\'s own equation.' },
        { at: 21.4, say: 'Its counterexample would be the blueprint of a proof there is none.' },
        { at: 26.6, say: 'Undecidability lives in plain equations, not only in odd sentences.' },
      ],
      camera: [V(3, [0, 0.8, 9.4], [0, 0.2, 0], 7.0), V(18, [1.4, 0.8, 8.2], [1.0, 0.2, 0], 6.2), V(32, [0, 0.8, 9.6], [0, 0.2, 0], 7.0)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 16.0, dur: 1.4, lift: 0.4 }],
    },
  ],
}, PHONE));

const ticks = (a, b, n, h, z) => Array.from({ length: n + 1 }, (_, i) => { const x = a[0] + ((b[0] - a[0]) * i) / n; return [[x, a[1], z], [x, a[1] + (i % 5 === 0 ? h : h * 0.55), z]]; });

const RAW_SETS = {
  tools: {
    layout: () => [
      { id: 'bench', kind: 'slab', material: 'stone', channel: 1, pos: [-0.6, -1.4, 0], size: [5.6, 0.25, 1.4], g: 300 },
      { id: 'plank0', kind: 'slab', material: 'wax', channel: 2, tint: '#a8763e', pos: [-2.0, -1.12, 0.1], size: [1.5, 0.3, 0.6], g: 120 },
      { id: 'plank1', kind: 'slab', material: 'wax', channel: 2, tint: '#9a6a36', pos: [-0.48, -1.12, 0.1], size: [1.5, 0.3, 0.6], g: 120 },
      { id: 'rule', kind: 'slab', material: 'brass', channel: 2, pos: [-1.24, -0.85, 0.38], size: [3.04, 0.12, 0.18], g: 120 },
      { id: 'ticks', kind: 'tubes', material: 'iron', channel: 2, straight: true, paths: ticks([-2.74, -0.79], [0.26, -0.79], 20, 0.1, 0.48), thick: 0.012, g: 200 },
      { id: 'tape', kind: 'band', material: 'thread', channel: 2, tint: '#d9c48a', path: Array.from({ length: 30 }, (_, i) => { const u = i / 29; return [1.0 + u * 1.6, -1.07 + 0.15 * Math.sin(u * 9), 0.4 * Math.cos(u * 4)]; }), width: 0.14, flat: true, g: 200 },
      { id: 'cloudA', kind: 'cloud', material: 'smoke', body: false, to: 1, g: 700, k: 0.8, points: puff(cloudAt(0, -1), 0) },
      { id: 'cloudB', kind: 'cloud', material: 'smoke', body: false, to: 1, g: 700, k: 0.8, points: puff(cloudAt(0, 1), 1) },
      { id: 'cloudAB', kind: 'cloud', material: 'smoke', body: false, from: 1, g: 1200, k: 0.9, points: puff(cloudAt(20, 1), 2) },
    ],
    labels: (local, end) => {
      const ok = TRIPLES.flatMap(([a, b, c]) => THEOREMS.map(([, f]) => f(a, b, c))).filter(Boolean).length;
      return [
        { id: 'planks', text: '1 + 1 = 2 planks', at: [-1.24, -0.35, 0.4], tone: 'gold', size: 'xs', alpha: up(local, 6.0, 6.6) * end(0) },
        { id: 'clouds', text: local < 14 ? '1 cloud · 1 cloud' : '→ 1 cloud', at: [1.4, 2.5, 0], tone: 'light', size: 'xs', alpha: up(local, 11.0, 11.6) * (1 - up(local, 20.8, 21.4)) },
        { id: 'w', text: `${ok} theorem instances hold with a supernatural w`, at: [0.2, 2.5, 0], tone: 'gold', size: 'xs', alpha: up(local, 21.6, 22.2) * end(0) },
        { id: 'bank', text: '2 + 2 = 4 in every extension', at: [1.4, 0.4, 0.3], tone: 'light', size: 'xs', alpha: up(local, 22.4, 23.0) * end(0) },
      ];
    },
  },
  choice: {
    layout: (local) => {
      const out = [
        { id: 'shelf', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.2, 0], size: [5.4, 0.2, 1.2], g: 300 },
        { id: 'back', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4038', pos: [0, 0.3, -0.7], size: [5.4, 3.2, 0.12], g: 300 },
        { id: 'tnt', kind: 'text', text: 'TNT', font: 'serif', height: 0.36, material: 'gold', channel: 3, pos: [-1.6, 1.4, -0.58], g: 260 },
        { id: 'used', kind: 'text', text: 'arithmetic', font: 'serif', height: 0.3, material: 'gold', channel: 3, pos: [1.5, 1.4, -0.58], g: 400 },
      ];
      [0, 1, 2].forEach((k) => out.push({ id: `r${k}`, kind: 'slab', material: 'brass', channel: 2, tint: k === 1 ? '#c8a060' : undefined, pos: [-1.6, -1.02 + k * 0.17, 0.1 - k * 0.1], size: [2.4 - k * 0.3, 0.14, 0.32], g: 100 }));
      const lean = ease(up(local, 3.0, 6.0));
      const a = [0.4 + 0.2 * lean, -1.1, 0.2]; const b = [0.4 + 1.6 * lean + 0.2, -1.1 + 2.0 - 0.6 * lean, 0.2];
      out.push({ id: 'hand', kind: 'bar', material: 'brass', channel: 2, a, b, thick: 0.08, g: 120 });
      out.push({ id: 'marks', kind: 'tubes', material: 'iron', channel: 2, straight: true, paths: Array.from({ length: 11 }, (_, i) => { const u = i / 10; const p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.07, 0.3]; return [p, [p[0] + 0.08, p[1] - 0.06, 0.3]]; }), thick: 0.012, g: 120 });
      return out;
    },
    labels: (local, end) => {
      const agree = PROOFS30.filter((d) => [...proofNum(d)].filter((c) => c === '3').length === d.length).length;
      return [
        { id: 'm', text: 'mentioned', at: [-1.6, -0.45, 0.4], tone: 'light', size: 'xs', alpha: up(local, 6.0, 6.6) * end(0) },
        { id: 'u', text: 'used', at: [1.4, 0.9, 0.4], tone: 'gold', size: 'xs', alpha: up(local, 6.4, 7.0) * end(0) },
        { id: 'lines', text: `lines = count of 3s in m: ${agree} of ${PROOFS30.length} proofs`, at: [0, 2.3, 0], tone: 'gold', size: 'xs', alpha: up(local, 11.4, 12.0) * (1 - up(local, 21.4, 22.0)) },
        { id: 'bel', text: '~G not a theorem: believed, not proved in TNT', at: [0, 2.3, 0], tone: 'light', size: 'xs', alpha: up(local, 22.2, 22.8) * end(0) },
      ];
    },
  },
  sieve: {
    layout: (local) => {
      const t = tilt(local);
      return [
        { id: 'rim', kind: 'tubes', material: 'brass', channel: 2, paths: [rim.map(([x, y, z]) => [x, y + t * x, z])], thick: 0.06, g: 300 },
        { id: 'mesh', kind: 'tubes', material: 'brass', channel: 2, straight: true, paths: mesh(SV, 1.35, 9, t), thick: 0.014, g: 300 },
        { id: 'floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.95, 0], size: [6.0, 0.2, 2.0], g: 300 },
        { id: 'falling', kind: 'cloud', material: 'sand', body: false, from: 1, to: 2, g: 500, k: 1.1, points: (j) => { const i = j % SHOWN.length; const u = (j * 0.618) % 1; const x0 = -0.7 + i * 0.7; const x1 = -1.6 + i * 1.6; return [x0 + (x1 - x0) * u + 0.06 * Math.sin(j), SV[1] - 0.1 - u * 2.15, 0.3 * u + 0.06 * Math.cos(j)]; } },
        { id: 'heap', kind: 'cloud', material: 'sand', body: false, from: 2, g: 900, k: 0.9, points: (j) => { const a = j * 2.399; const r = 1.3 * Math.sqrt((j * 0.618) % 1); return [SV[0] + r * Math.cos(a), SV[1] + 0.05 + 0.5 * (1 - r / 1.3) * ((j * 0.37) % 1), r * Math.sin(a) * 0.55]; } },
        { id: 'drops', float: 'gold drops in mid-fall through the sieve', kind: 'spheres', material: 'gold', channel: 3, points: SHOWN.map(([x, y], i) => [-1.6 + i * 1.6, -1.6, 0.6]), radius: 0.16, from: 1, to: 2, g: 60 },
      ];
    },
    labels: (local, end) => {
      const out = SHOWN.map(([x, y], i) => ({ id: `s${i}`, text: `(${x}, ${y})`, at: [-1.6 + i * 1.6, -1.15, 0.6], tone: 'gold', size: 'xs', alpha: up(local, 11.4 + i * 0.4, 12.0 + i * 0.4) * (1 - up(local, 26.0, 26.6)) }));
      out.push({ id: 'eq', text: '5x + 13y − 1 = 0', at: [0, 2.2, 0], tone: 'light', size: 'xs', alpha: up(local, 6.0, 6.6) * (1 - up(local, 26.0, 26.6)) });
      out.push({ id: 'fam', text: `x = −5 + 13t, y = 2 − 5t: ${SOLS.length} checked`, at: [0, 1.85, 0], tone: 'gold', size: 'xs', alpha: up(local, 12.6, 13.2) * (1 - up(local, 16.6, 17.2)) });
      out.push({ id: 'nat', text: `in whole numbers ≥ 0: ${boxSolutions((x, y) => (x >= 0 && y >= 0 ? 5 * x + 13 * y - 1 : 1), 20).length} solutions`, at: [0, 1.85, 0], tone: 'light', size: 'xs', alpha: up(local, 17.4, 18.0) * (1 - up(local, 26.0, 26.6)) });
      out.push({ id: 'none', text: `2x + 4y = 1: ${boxSolutions((x, y) => 2 * x + 4 * y - 1, 20).length} found in the box |x|, |y| ≤ 20`, at: [0, 2.2, 0], tone: 'ember', size: 'xs', alpha: up(local, 27.0, 27.6) * end(0) });
      out.push({ id: 'mrdp', text: 'MRDP theorem, 1970 (cited)', at: [0, -2.35, 0.6], tone: 'dim', size: 'xs', alpha: up(local, 21.8, 22.4) * (1 - up(local, 26.0, 26.6)) });
      return out;
    },
  },
  close: {
    layout: (local) => {
      const pick = up(local, 22.0, 26.0);
      return [
        { id: 'slate', kind: 'slab', material: 'iron', channel: 1, pos: [-1.2, 1.4, -0.3], size: [3.6, 0.8, 0.12], g: 300 },
        { id: 'fermat', kind: 'text', text: 'aⁿ + bⁿ = cⁿ', font: 'serif', height: 0.42, material: 'gold', channel: 3, pos: [-1.2, 1.36, -0.15], g: 500 },
        { id: 'rim', kind: 'tubes', material: 'brass', channel: 2, paths: [rim.map(([x, y, z]) => [x * 0.7 - 1.4, y * 0 - 0.9, z * 0.7])], thick: 0.05, g: 200 },
        { id: 'mesh', kind: 'tubes', material: 'brass', channel: 2, straight: true, paths: mesh([-1.4, -0.9, 0], 0.95, 7, 0), thick: 0.012, g: 200 },
        { id: 'jar', kind: 'slab', material: 'glass', channel: 2, pos: [2.0, -0.5, 0], size: [1.0, 1.6, 1.0], g: 200 },
        { id: 'lid', kind: 'disc', material: 'brass', channel: 2, pos: [2.0, 0.35, 0], radius: 0.52, thick: 0.08, rot: [Math.PI / 2, 0, 0], g: 80 },
        { id: 'air', kind: 'cloud', material: 'starlight', body: false, g: 600, k: 0.8, points: (j) => [2.0 + (((j * 0.618) % 1) - 0.5) * 0.8, -1.2 + ((j * 0.754) % 1) * 1.4, (((j * 0.37) % 1) - 0.5) * 0.8] },
        { id: 'tune', kind: 'cloud', material: 'starlight', body: false, from: 1, g: 500, k: 1.4, points: (j, count) => { const u = j / count; return [2.0 - u * 3.4, 0.5 + 0.5 * Math.sin(u * 12) * (0.4 + u), 0.4]; } },
        { id: 'notes', kind: 'spheres', material: 'gold', channel: 3, points: [0, 1, 2, 3, 4].map((i) => [1.4 - i * 0.65, 0.5 + 0.5 * Math.sin((i / 5) * 12 * 0.6 + 1), 0.4]), radius: 0.1, alpha: pick, from: 1, g: 60 },
      ];
    },
    labels: (local, end) => {
      const cubes = cubeSolutions(100).length;
      return [
        { id: 'chain', text: 'G true ⇔ the equation has no solution', at: [-0.4, 2.35, 0], tone: 'gold', size: 'xs', alpha: up(local, 6.0, 6.6) * (1 - up(local, 16.0, 16.6)) },
        { id: 'cubes', text: `a³ + b³ = c³, c ≤ 100: ${cubes} solutions in ${CUBE_PAIRS} pairs`, at: [-0.4, 2.35, 0], tone: 'light', size: 'xs', alpha: up(local, 16.6, 17.2) * (1 - up(local, 26.4, 27.0)) },
        { id: 'wiles', text: 'none for any n > 2: Wiles, 1995 (cited)', at: [-0.8, 0.65, 0.3], tone: 'dim', size: 'xs', alpha: up(local, 18.0, 18.6) * end(0) },
        { id: 'big', text: 'the equation for G is far too large to show', at: [-0.4, 2.35, 0], tone: 'dim', size: 'xs', alpha: up(local, 27.0, 27.6) * end(0) },
      ];
    },
  },
};

/** What holds each set up (ep13-stand-j.js): legs under the bench and the shelf, the sieve on two legs that rock with it, the small
 *  sieve and the jar on legs; the picked notes are a tune drawn in the air. */
const SETS = {
  tools: stood(RAW_SETS.tools, (ps) => holdUp(ps, { bench: (p) => under('tools-bench', p, { spread: 0.42 }) })),
  choice: stood(RAW_SETS.choice, (ps) => holdUp(ps, { shelf: (p) => under('choice-shelf', p, { spread: 0.42 }) })),
  sieve: stood(RAW_SETS.sieve, (ps, local) => holdUp(ps, { rim: (p) => [-1, 1].map((s, k) => rod(`sieve-rim-leg${k}`, [s * SR, SV[1] + tilt(local) * s * SR - 0.03, 0], p, { floorY: -1.85 })) })),
  close: stood(RAW_SETS.close, (ps) => holdUp(ps, {
    rim: (p) => [-1, 1].map((s, k) => rod(`close-sieve-leg${k}`, [-1.4 + s * SR * 0.7, -0.93, 0], p)),
    jar: (p) => under('close-jar', p),
    notes: () => 'a tune picked out of the air: the notes are drawn, not things',
  })),
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Hilbert\'s tenth problem; Diophantine equation; Fermat\'s Last Theorem, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Hilbert%27s_tenth_problem',
  note: 'A deep dive of episode 13. Told in our own words; the Prelude\'s joke is retold, not quoted. The planks, the supernatural structure (polynomials in w), the line counts, the solutions of 5x + 13y − 1 = 0 and the cubes up to 100 are computed; MRDP (1970) and Wiles (1995) are cited.',
});

export const PROOFS = Object.freeze({
  'dio.structure': P('five theorems of TNT hold for 20 triples of numbers of the form a + b·w + c·w² with a supernatural w, and planks add as numbers while merging clouds do not', () => {
    let cases = 0;
    for (const [a, b, c] of TRIPLES) { cases += 1; for (const [name, f] of THEOREMS) if (!f(a, b, c)) return fail(cases, name); }
    if (!sEq(sMul(W, W), [0, 0, 1]) || sEq(sAdd(W, [1, 0, 0]), W)) return fail(cases, 'w');
    const planks = 1 + 1; const clouds = new Set(['cloud', 'cloud']).size; if (planks !== 2 || clouds !== 1) return fail(cases, 'planks and clouds');
    return { ok: true, cases };
  }),
  'dio.lines': P('for 30 derivations, the number of lines read off the proof-number alone (one line starts at each digit 3) equals the derivation\'s length', () => {
    let cases = 0;
    for (const d of PROOFS30) { cases += 1; if ([...proofNum(d)].filter((c) => c === '3').length !== d.length) return fail(cases, d.join(',')); }
    return { ok: true, cases };
  }),
  'dio.linear': P('x = −5 + 13t, y = 2 − 5t solves 5x + 13y − 1 = 0 for 30 values of t; a box search finds no solution in whole numbers ≥ 0 and none at all of 2x + 4y = 1; 5·2⁵ + 17·1¹⁷ = 177', () => {
    let cases = 0;
    for (const [x, y] of SOLS) { cases += 1; if (5 * x + 13 * y - 1 !== 0) return fail(cases, `${x}, ${y}`); }
    if (SOLS[15][0] !== -5 || SOLS[15][1] !== 2) return fail(cases, 'the first solution');
    if (boxSolutions((x, y) => (x >= 0 && y >= 0 ? 5 * x + 13 * y - 1 : 1), 20).length) return fail(cases, 'a nonnegative solution');
    if (boxSolutions((x, y) => 2 * x + 4 * y - 1, 20).length) return fail(cases, 'parity');
    if (5 * 2 ** 5 + 17 * 1 ** 17 !== 177) return fail(cases, '177');
    return { ok: true, cases };
  }),
  'dio.cubes': P('a³ + b³ = c³ has no solution with 0 < a ≤ b and c ≤ 100: every pair (a, b) with a ≤ b ≤ 100 is tried', () => {
    const found = cubeSolutions(100); if (found.length) return fail(CUBE_PAIRS, JSON.stringify(found[0]));
    return { ok: true, cases: CUBE_PAIRS };
  }, { cases: CUBE_PAIRS, domain: 'all pairs 1 ≤ a ≤ b ≤ 100' }),
});

export const ANCHORS = Object.freeze({ domain: 'Measures and vessels', anchors: Object.freeze([
  Object.freeze({ noun: 'ruler', shares: 'a straight edge marked in units that measures other straight things' }),
  Object.freeze({ noun: 'cloud', shares: 'two of them drift together and become one' }),
  Object.freeze({ noun: 'sieve', shares: 'shaken, it lets some grains through and holds the rest' }),
  Object.freeze({ noun: 'jar', shares: 'holds air whose motion can still carry a sound' }),
]) });

export const CAST = Object.freeze([
  part('numbers that do not fit', 'cloud', 'smoke', 'tools', 'whole numbers apply where things stay separate', 'two clouds merging into one', 'dio.structure',
    'clouds show that "one" does not apply, not that one plus one is one'),
  part('number theory used and mentioned', 'ruler', 'brass', 'choice', 'arithmetic is both the object studied and the tool that studies', 'a ruler in hand measuring rulers on a shelf', 'dio.lines',
    'a ruler measures length; arithmetic about proofs reads lines from a proof\'s number by rule'),
  part('the search for solutions', 'sieve', 'brass', 'sieve', 'testing whole-number tuples for an equation', 'a sieve shaken over sand, some grains falling through', 'dio.linear',
    'a sieve is finite; the tuples are infinitely many, so no shaking shows there are none'),
  part('a melody kept in air', 'jar', 'glass', 'close', 'a solution\'s numbers would carry the meaning of a proof', 'a jar of air from which a tune is picked', 'dio.cubes',
    'the air holds no tune of itself; the meaning lives in the decoding, as G\'s does'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  tools: "our toy supernaturals: polynomials in w",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
