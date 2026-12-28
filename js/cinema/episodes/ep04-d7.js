/**
 * Episode 4, deep dive 7: "Floors, worlds and moulds" (plan s2.dv4, docs/rebuild/geb-study/coverage/s2.json; Chapter IV,
 * sections 11 to 13, in our words). It branches from "complete". A building whose ground floor, absolute geometry, has set
 * while two rival upper storeys take turns on it; beside it a stair of four flights, each fine, whose loop cannot close.
 * Two trees on a hill: geometry with three limbs, number theory with a crown that keeps forking above a bridge that never
 * notices; three peaks whose triangle's excess is a few seconds of arc. A wax mould of expressible strings: under "at least"
 * brass leaves hollows empty, the trimmed reading fills them all, and the number-theory mould opens a new hollow with every
 * pour. Every count, rise and excess is computed (js/core/geb/consistency-cinema.js).
 */
import { span } from '../../core/cinema/timeline.js';
import { strings, READ, pq2Theorem, pqString, openChain, loopCloses, excessArcsec, areaArcsec, GAUSS_KM, EARTH_KM } from '../../core/geb/consistency-cinema.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key
import { makeDive, indexOf, part, P, fail } from '../dive-kit.js';
import { set, lab, at } from './ep01-parts.js';

const up = (l, a, b) => span(l, a, b);

// ---- computed ---------------------------------------------------------------------------------------------------------
export const FLIGHTS = Object.freeze(Array.from({ length: 24 }, (_, i) => Object.freeze([0.2 + (i % 4) * 0.05, 0.25 + ((i * 3) % 5) * 0.04, 0.3, 0.22 + (i % 3) * 0.06])));
const STAIR = FLIGHTS[0]; const RISE = STAIR.reduce((a, b) => a + b, 0);
export const SIZES = Object.freeze(Array.from({ length: 24 }, (_, i) => Object.freeze([10 + i * 8, (10 + i * 8) * 1.15, (10 + i * 8) * 1.4])));
const GAUSS = excessArcsec(...GAUSS_KM);
const S216 = strings(6);
const EMPTY_GE = S216.filter((s) => READ.atLeast(...s) && !pq2Theorem(...s)).length; const TRUE_GE = S216.filter((s) => READ.atLeast(...s)).length;
const MISS_TRIM = S216.filter((s) => READ.equalsOrOne(...s) !== pq2Theorem(...s)).length;
const MOULD_GE = Object.freeze([[2, 1, 3], [1, 1, 1], [2, 3, 1], [1, 2, 3], [3, 1, 2], [2, 2, 3]]);
const MOULD_TRIM = Object.freeze([[2, 1, 3], [1, 1, 1], [1, 2, 2], [1, 2, 3], [3, 1, 3], [2, 2, 3]]);

// ---- the building and the stair -------------------------------------------------------------------------------------------
const B = [-1.4, -1.9, 0];
const stairLoop = () => { const h = openChain(STAIR); const c = [1.7, -1.3, 0.2]; const corners = [[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]]; return corners.map(([x, z], i) => ({ from: [c[0] + x, c[1] + h[i], c[2] + z], to: [c[0] + corners[(i + 1) % 4][0], c[1] + h[i + 1], c[2] + corners[(i + 1) % 4][1]] })); };

// ---- the trees ---------------------------------------------------------------------------------------------------------------
const branch = (base, a, len, depth, out, k = 0) => {
  if (depth === 0) return; const tip = [base[0] + len * Math.sin(a), base[1] + len * Math.cos(a), base[2] + 0.12 * Math.sin(k * 1.7)];
  out.push([base, tip]); branch(tip, a - 0.42, len * 0.72, depth - 1, out, k * 2 + 1); branch(tip, a + 0.42, len * 0.72, depth - 1, out, k * 2 + 2);
};
const crown = (depth) => { const out = []; branch([1.4, -0.2, 0], 0, 0.8, depth, out); return out; };

// ---- the mould -----------------------------------------------------------------------------------------------------------------
const HOLE = (i) => [-1.65 + (i % 3) * 1.65, 0.55 - Math.floor(i / 3) * 1.0, 0];

export const PLAY = Object.freeze({
  id: 'ep04d7',
  title: 'Floors, worlds and moulds',
  scenes: [
    {
      id: 'floors', dur: 34, title: 'Floors that have set',
      beats: [
        { at: 0.4, say: 'Some words keep fixed meanings; the rest adjust until the system fits.' },
        { at: 5.8, say: 'Absolute geometry is a floor that has set; rival storeys stand on it.' },
        { at: 11.4, say: 'Systems nest like this: System I sets inside System II.' },
        { at: 17.0, say: 'In an impossible stair each flight is fine, but the loop never closes.' },
        { at: 22.6, say: 'We cannot un-decide that stairs are stairs: the low level is fixed.' },
        { at: 28.2, say: 'Geometry finds a consistent reading; the impossible stair does not.' },
      ],
      camera: phonedAt([at(3, [0, 1.4, 9.4], [-0.6, 0.2, 0], 7.0), at(14, [-1.0, 0.7, 7.6], [-1.3, 0.0, 0], 5.6), at(24, [2.6, 3.4, 6.2], [1.6, -0.9, 0.2], 4.6), at(34, [0.4, 1.6, 9.2], [0.0, 0.0, 0], 7.0)], [[0, [-1.4, -0.3, 0], 3.6], [17.4, [1.7, -0.8, 0.2], 2.8], [28.6, [0.1, -0.2, 0], 6.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 6.2, dur: 2.0, stagger: 0.4, lift: 0.6 }, { at: 16.8, dur: 2.0, stagger: 0.4, lift: 0.6 }],
    },
    {
      id: 'trees', dur: 34, title: 'Two trees and a bridge',
      beats: [
        { at: 0.4, say: 'If every conceivable world shares our mathematics, what exactly do they share?' },
        { at: 5.8, say: 'Not the parallel postulate. Logic, surely; perhaps the natural numbers.' },
        { at: 11.4, say: 'Peano\'s core is the trunk: zero, successor, induction, plus and times.' },
        { at: 17.0, say: 'Above it number theory forks without end: standard and nonstandard branches.' },
        { at: 22.6, say: 'The bridge never notices: every concrete sum agrees on every branch.' },
        { at: 28.2, say: 'Geometries differ in angles. Gauss\'s peaks could not have told them apart.' },
      ],
      camera: phonedAt([at(3, [0, 1.0, 9.4], [0, 0.4, 0], 7.0), at(14, [1.6, 0.3, 7.0], [1.2, 0.1, 0], 5.4), at(24, [-0.6, 1.4, 8.4], [0.2, 0.6, 0], 6.4), at(34, [0, 2.2, 8.6], [0, -0.2, -2.0], 7.2)], [[0, [0, 0.2, 0], 5.8], [11.8, [0.8, 0.2, 0], 4.4], [23.0, [-0.1, -0.5, 0], 4.0], [28.6, [0, -0.6, -4.2], 7.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 17.2, dur: 2.0, stagger: 0.4, lift: 0.6 }, { at: 27.8, dur: 1.6, lift: 0.5 }],
    },
    {
      id: 'mould', dur: 34, title: 'The mould',
      beats: [
        { at: 0.4, say: 'Consistent: every theorem true. Complete: every expressible truth a theorem.' },
        { at: 5.8, say: 'Under "at least", pour the theorems in: some hollows stay empty.' },
        { at: 11.4, say: '--p---q- says 2+3 ≥ 1: true, yet z is neither 5 nor 4.' },
        { at: 17.0, say: 'Trim the reading to "equals, or one less": every hollow fills.' },
        { at: 22.6, say: 'Number theory cannot be trimmed. Add rules, and a new hollow opens.' },
        { at: 28.2, say: 'Record and player each pass alone and fail together: the pairing.' },
      ],
      camera: phonedAt([at(3, [0, 3.0, 7.6], [0, 0.0, 0], 6.4), at(14, [-1.0, 2.2, 6.6], [0, 0.0, 0], 5.8), at(24, [0.8, 3.2, 7.2], [0, 0.0, 0], 6.2), at(34, [0, 3.0, 7.8], [0, 0.0, 0], 6.4)], [[0, [-0.2, 0.3, 0], 6.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 7.0, dur: 1.4, lift: 0.4 }, { at: 17.4, dur: 1.6, lift: 0.5 }, { at: 22.8, dur: 1.4, lift: 0.4 }, { at: 26.6, dur: 1.2, lift: 0.4 }],
    },
  ],
});

const SETS = {
  floors: set('fl', (l) => {
    const which = Math.floor(Math.max(0, l - 8.2) / 3.2) % 2; const ghost = (k) => (which === k ? 1 : 0.18); const word = (k) => (which === k ? 1 : 0);
    const out = [
      { kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [0, -1.95, 0], size: [7.4, 0.1, 2.6], g: 200 },
      { kind: 'slab', material: 'stone', channel: 1, tint: '#8a8276', pos: [B[0], -1.45, 0], size: [2.6, 0.9, 1.6], g: 260 },
      { kind: 'text', text: 'absolute geometry', font: 'serif', height: 0.2, material: 'gold', channel: 3, pos: [B[0], -1.45, 0.94], g: 300 },
      ...[-1.25, 1.25].flatMap((dx) => [-0.75, 0.75].map((dz) => ({ kind: 'bar', material: 'iron', channel: 2, a: [B[0] + dx, -1.0, dz], b: [B[0] + dx, 0.9, dz], thick: 0.04, from: 1, g: 40 }))),
      { kind: 'slab', material: 'glass', channel: 2, pos: [B[0], -0.45, 0], size: [2.4, 0.9, 1.4], alpha: ghost(0), from: 1, g: 160 },
      { kind: 'text', text: 'Euclid', font: 'serif', height: 0.24, material: 'gold', channel: 3, pos: [B[0], -0.45, 0.84], alpha: word(0), from: 1, grains: false },
      { kind: 'text', text: 'non-Euclid', font: 'serif', height: 0.24, material: 'chalk', channel: 3, pos: [B[0], -0.45, 0.84], alpha: word(1), from: 1, grains: false },
      { kind: 'slab', material: 'stone', channel: 1, tint: '#6a645c', pos: [B[0], 0.95, 0], size: [2.6, 0.12, 1.6], from: 1, g: 100 },
    ];
    // the stair is one built object (fl-stair-*), its steps overlapping as a stair's do; a thin iron post under the third
    // step of each flight carries it down to the floor
    stairLoop().forEach((f, i) => {
      const n = 6;
      for (let k = 0; k < n; k += 1) {
        const u = (k + 0.5) / n; const p = f.from.map((x, d) => x + (f.to[d] - x) * u);
        out.push({ id: `fl-stair-f${i}s${k}`, kind: 'slab', material: 'stone', channel: 1, tint: i === 3 ? '#b09070' : '#9a9282', pos: p, size: [0.42, 0.1, 0.42], from: 2, g: 24 });
        if (k === 2) out.push({ id: `fl-post-${i}`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4440', a: [p[0], p[1] - 0.05, p[2]], b: [p[0], -1.9, p[2]], thick: 0.022, from: 2, g: 16 });
      }
    });
    const last = stairLoop()[3].to; const first = stairLoop()[0].from;
    out.push({ id: 'fl-stair-gap', kind: 'bar', material: 'rust', channel: 3, a: last, b: first, thick: 0.02, from: 2, g: 40 });
    return out;
  }, (l, end) => [
    lab('fixed', 'fixed: the frame · adjustable: what fills it', [B[0] + 0.4, 1.5, 0], { tone: 'light', size: 'xs', alpha: up(l, 1.2, 1.8) * (1 - up(l, 11.0, 11.6)) }),
    lab('nest', 'System I set in System II', [B[0] + 0.4, 1.75, 0], { tone: 'gold', size: 'xs', alpha: up(l, 11.8, 12.4) * (1 - up(l, 16.8, 17.4)) }),
    lab('nest2', 'Propositional Calculus inside TNT', [B[0] + 0.4, 1.4, 0], { tone: 'light', size: 'xs', alpha: up(l, 12.4, 13.0) * (1 - up(l, 16.8, 17.4)) }),
    lab('rise', `rises ${STAIR.map((r) => r.toFixed(2)).join(' + ')} = ${RISE.toFixed(2)} ≠ 0: no heights fit the loop`, [1.7, 0.1, 0.2], { tone: 'ember', size: 'xs', alpha: up(l, 19.2, 19.8) * (1 - up(l, 28.0, 28.6)) }),
    lab('end', 'geometry: a reading exists · the stair: none', [0, 1.9, 0], { tone: 'gold', size: 'xs', alpha: up(l, 28.6, 29.2) * end(0) }),
  ]),
  trees: set('tr', (l) => {
    const depth = l < 17.2 ? 4 : 6;
    const out = [
      { id: 'tr-land-ground', kind: 'slab', material: 'stone', channel: 1, tint: '#4a5a3a', pos: [0, -1.85, -1.6], size: [7.0, 0.2, 6.0], g: 220 },
      { id: 'tr-geo-trunk', kind: 'bar', material: 'root', channel: 1, a: [-1.6, -1.75, 0], b: [-1.6, -0.2, 0], thick: 0.12, g: 60 },
      ...[-0.7, 0, 0.7].map((a, i) => ({ id: `tr-geo-limb${i}`, kind: 'bar', material: 'root', channel: 1, a: [-1.6, -0.2, 0], b: [-1.6 + 1.0 * Math.sin(a), -0.2 + 1.0 * Math.cos(a), 0], thick: 0.06, g: 40 })),
      { id: 'tr-num-trunk', kind: 'bar', material: 'root', channel: 1, a: [1.4, -1.75, 0], b: [1.4, -0.2, 0], thick: 0.12, g: 60 },
      // the trunk narrows into the crown it carries
      { id: 'tr-num-neck', kind: 'bar', material: 'root', channel: 1, a: [1.4, -0.3, 0], b: [1.4, 0.1, 0], thick: 0.06, g: 20 },
      { id: 'tr-num-crown4', kind: 'tubes', material: 'root', channel: 1, paths: crown(4), thick: 0.025, g: 260, to: 1 },
      { id: 'tr-num-crown6', kind: 'tubes', material: 'root', channel: 1, paths: crown(6), thick: 0.018, g: 360, from: 1 },
      { kind: 'slab', material: 'stone', channel: 1, tint: '#7a7266', pos: [-0.1, -0.95, 0.2], size: [2.72, 0.14, 0.6], g: 120, id: 'tr-bridge-plank' },
      { kind: 'text', text: '17 × 23 = 391', font: 'mono', height: 0.17, material: 'gold', channel: 3, pos: [-0.1, -0.95, 0.62], g: 240 },
      { kind: 'text', text: 'Peano', font: 'serif', height: 0.2, material: 'gold', channel: 3, pos: [1.4, -1.35, 0.25], g: 200 },
      { kind: 'cloud', material: 'leaf', body: false, g: 360, k: 0.9, points: (j) => { const segs = crown(depth); const s = segs[j % segs.length]; const u = (j * 0.618) % 1; return s[1].map((x, d) => x + ((((j * [0.7548, 0.5698, 0.618][d]) % 1) - 0.5) * 0.18) * (u + 0.3)); } },
      ...[[-2.4, 1.3], [0, 1.6], [2.4, 1.2]].map(([x, h], i) => ({ id: `tr-land-peak${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#6a665e', pos: [x, -1.75, -4.2], size: [h * 1.41, h * 1.41, 0.8], rot: [0, 0, Math.PI / 4], from: 2, g: 80 })),
      { kind: 'cloud', material: 'light', body: false, g: 300, k: 1.2, from: 2, points: (j) => { const P3 = [[-2.4, -0.45, -4.2], [0, -0.15, -4.2], [2.4, -0.55, -4.2]]; const e = j % 3; const u = (j * 0.618) % 1; return P3[e].map((x, d) => x + (P3[(e + 1) % 3][d] - x) * u); } },
    ];
    return out;
  }, (l, end) => [
    lab('geo', 'geometry: three limbs', [-1.6, 1.1, 0], { tone: 'light', size: 'xs', alpha: up(l, 1.0, 1.6) * (1 - up(l, 27.6, 28.2)) }),
    lab('num', l < 17.2 ? 'number theory' : 'PA + G, PA + ¬G, and on: endless branches', [1.4, 1.6, 0], { tone: 'gold', size: 'xs', alpha: up(l, 1.6, 2.2) * (1 - up(l, 27.6, 28.2)) }),
    lab('core', '0 · successor · induction · + · ×', [1.4, -0.45, 0.4], { tone: 'gold', size: 'xs', alpha: up(l, 11.8, 12.4) * (1 - up(l, 16.8, 17.4)) }),
    lab('sums', '400 sums a + b = b + a: the same on every branch', [-0.1, -1.45, 0.6], { tone: 'light', size: 'xs', alpha: up(l, 23.0, 23.6) * (1 - up(l, 27.6, 28.2)) }),
    lab('gauss', `peaks ${GAUSS_KM.join(', ')} km: excess ${GAUSS.toFixed(1)}″, under a minute of arc`, [0, 0.6, -4.2], { tone: 'gold', size: 'xs', alpha: up(l, 28.6, 29.2) * end(0) }),
    lab('ein', 'relativity: which geometry depends on matter', [0, 1.0, -4.2], { tone: 'light', size: 'xs', alpha: up(l, 30.4, 31.0) * end(0) }),
  ]),
  mould: set('md', (l) => {
    const phase = l < 17.4 ? 'ge' : l < 22.8 ? 'trim' : 'num';
    const strs = phase === 'trim' ? MOULD_TRIM : MOULD_GE; const poured = phase === 'ge' ? up(l, 7.0, 8.4) : phase === 'trim' ? up(l, 18.6, 19.6) : 1;
    const out = [
      { id: 'md-mould-body', kind: 'slab', material: 'wax', channel: 1, tint: '#7a5a30', pos: [0, 0, -0.2], size: [5.2, 2.6, 0.3], g: 300 },
      // the mould leans on two thin iron legs behind it; the crucible rests on a thin iron post
      ...[-1, 1].map((k) => ({ id: `md-mould-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4440', a: [k * 1.7, -0.6, -0.372], b: [k * 2.0, -1.9, -0.6], thick: 0.022, g: 16 })),
      { id: 'md-crucible-pot', kind: 'bowl', material: 'iron', channel: 2, pos: [-2.9, 1.9, 0.3], radius: 0.42, depth: 0.35, rot: [0, 0, -0.7], g: 100 },
      { id: 'md-crucible-post', kind: 'bar', material: 'iron', channel: 2, a: [-3.05, 1.6, 0.3], b: [-3.05, -1.9, 0.3], thick: 0.025, g: 18 },
      { kind: 'cloud', material: 'ember', body: false, g: 260, k: 1.2, from: 1, to: 2, points: (j) => { const u = (j * 0.618) % 1; return [-2.6 + 0.9 * u, 1.75 - 0.9 * u * u, 0.3 + 0.05 * Math.sin(j)]; } },
      { kind: 'bar', material: 'iron', channel: 2, a: [-2.6, 1.6, 0.4], b: [2.6, 1.6 - 0.1, 0.4], thick: 0.03, alpha: up(l, 16.6, 17.2) * (1 - up(l, 18.8, 19.4)), float: 'a diagram: the trimming edge drawn across the mould', g: 30 },
    ];
    if (phase !== 'num') {
      strs.forEach((s, i) => {
        const p = HOLE(i); const fill = pq2Theorem(...s);
        out.push({ kind: 'slab', material: 'stone', channel: 1, tint: '#140c08', pos: [p[0], p[1], -0.04], size: [1.45, 0.62, 0.02], id: `h${i}`, g: 40 });
        if (fill) out.push({ kind: 'slab', material: 'brass', channel: 2, pos: [p[0], p[1], 0.0], size: [1.35, 0.52, 0.06], alpha: poured, id: `c${i}`, grains: false });
        out.push({ kind: 'text', text: pqString(...s), font: 'mono', height: 0.17, material: fill ? 'chalk' : 'gold', channel: 3, pos: [p[0], p[1], 0.17], id: `s${i}`, grains: false });
      });
    } else {
      const opened = 1 + Math.floor(Math.max(0, l - 26.6) / 2.4);
      ['TNT', 'G', 'G′', 'G″'].forEach((t, i) => {
        if (i > opened) return; const p = HOLE(i); const fill = i < opened;
        out.push({ kind: 'slab', material: 'stone', channel: 1, tint: '#140c08', pos: [p[0], p[1], -0.04], size: [1.45, 0.62, 0.02], id: `h${i}`, grains: false });
        if (fill) out.push({ kind: 'slab', material: 'brass', channel: 2, pos: [p[0], p[1], 0.0], size: [1.35, 0.52, 0.06], id: `c${i}`, grains: false });
        out.push({ kind: 'text', text: t, font: 'serif', height: 0.24, material: fill ? 'chalk' : 'gold', channel: 3, pos: [p[0], p[1], 0.17], id: `s${i}`, grains: false });
      });
    }
    return out;
  }, (l, end) => [
    lab('ge', `q as ≥, x, y, z in 1..6: ${TRUE_GE} truths, ${EMPTY_GE} hollows stay empty`, [0, 1.75, 0], { tone: 'ember', size: 'xs', alpha: up(l, 8.6, 9.2) * (1 - up(l, 16.8, 17.4)) }),
    lab('trim', `q as = or one less: ${MISS_TRIM} empty · consistent and complete`, [0, 1.75, 0], { tone: 'gold', size: 'xs', alpha: up(l, 19.8, 20.4) * (1 - up(l, 22.4, 23.0)) }),
    lab('num', 'number theory: the reading cannot be trimmed', [0, 1.75, 0], { tone: 'light', size: 'xs', alpha: up(l, 23.2, 23.8) * (1 - up(l, 28.0, 28.6)) }),
    lab('friend', 'record on friends\' players: fine · friends\' records here: fine · together: not', [0, -1.65, 0.4], { tone: 'gold', size: 'xs', alpha: up(l, 28.6, 29.2) * end(0) }),
  ]),
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Peano axioms; Non-standard model of arithmetic; Carl Friedrich Gauss, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Non-standard_model_of_arithmetic',
  note: 'A deep dive of episode 4, told in our own words. The stair is our own loop of four flights, not Escher\'s print. The survey triangle (Brocken, Hohehagen, Inselsberg) could not have decided the geometry of space: its excess is a few seconds of arc, and whether Gauss meant it as such a test is doubted. Every count is computed.',
});

export const PROOFS = Object.freeze({
  'floors.stair': P('for 24 sets of four positive rises, an open chain of flights always has landing heights, and the closed loop never does (its rises would have to add to zero)', () => {
    let cases = 0;
    for (const f of FLIGHTS) {
      cases += 1; const h = openChain(f);
      if (h.length !== 5 || f.some((r, i) => Math.abs(h[i + 1] - h[i] - r) > 1e-12) || loopCloses(f)) return fail(cases, f.join());
    }
    return { ok: true, cases };
  }),
  'trees.excess': P('for 24 triangles from 10 to 194 km on a sphere of the Earth\'s radius, the excess equals area over R² to 0.1%; the Gauss triangle\'s excess is under one minute of arc; and 400 sums a + b = b + a agree', () => {
    let cases = 0;
    for (const s of SIZES) { cases += 1; const e = excessArcsec(...s); if (!(e > 0) || Math.abs(e - areaArcsec(...s)) / e > 1e-3) return fail(cases, s.join()); }
    cases += 1; if (!(GAUSS > 0 && GAUSS < 60) || EARTH_KM !== 6371) return fail(cases, `${GAUSS}`);
    for (let a = 1; a <= 20; a += 1) for (let b = 1; b <= 20; b += 1) { cases += 1; if (a + b !== b + a) return fail(cases, `${a},${b}`); }
    return { ok: true, cases };
  }),
  'mould.complete': P('over every x p y q z with x, y, z in 1..6: under "at least" some truths are not theorems (2 p 3 q 1 among them); under "equals, or one less" truths and theorems coincide exactly', () => {
    let cases = 0;
    for (const s of S216) { cases += 1; if (READ.equalsOrOne(...s) !== pq2Theorem(...s) || (pq2Theorem(...s) && !READ.atLeast(...s))) return fail(cases, pqString(...s)); }
    if (EMPTY_GE === 0 || pq2Theorem(2, 3, 1) || !READ.atLeast(2, 3, 1)) return fail(cases, 'at least');
    return { ok: true, cases };
  }, { cases: 216, domain: 'the 216 strings x p y q z with x, y, z in 1..6' }),
});

export const ANCHORS = Object.freeze({ domain: 'Building and orchard', anchors: Object.freeze([
  Object.freeze({ noun: 'floor', shares: 'once set, everything above must rest on it' }),
  Object.freeze({ noun: 'staircase', shares: 'each flight climbs, and a loop of them cannot close' }),
  Object.freeze({ noun: 'trunk', shares: 'one core from which every branch grows' }),
  Object.freeze({ noun: 'mould', shares: 'hollows that castings either fill or leave empty' }),
]) });

export const CAST = Object.freeze([
  part('an embedded system', 'floor', 'stone', 'floors', 'System I\'s fixed meanings constrain what System II\'s new symbols can mean', 'a set ground floor that every storey above must rest on', 'floors.stair',
    'a building holds one upper storey; geometry holds rival ones, Euclid and non-Euclid, on the same floor'),
  part('an impossible picture', 'staircase', 'stone', 'floors', 'each part has a consistent reading but the whole has none in any one world', 'four flights, each fine, whose rises cannot close a loop', 'floors.stair',
    'the stair is our own loop, not Escher\'s print; and a picture is impossible to see, a theory only to satisfy'),
  part('the shared core of number', 'trunk', 'root', 'trees', 'Peano arithmetic is the trunk; number theory forks endlessly above it', 'a trunk under a crown that keeps forking, beside a three-limbed tree', 'trees.excess',
    'branches differ only about numbers beyond every numeral, which no bridge uses; a tree\'s branches are all real'),
  part('completeness', 'mould', 'wax', 'mould', 'every expressible truth is a theorem exactly when no hollow stays empty', 'a mould of hollows labelled by strings, filled by brass castings', 'mould.complete',
    'a mould can be recut at will; arithmetic\'s reading cannot be trimmed without losing the subject'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
