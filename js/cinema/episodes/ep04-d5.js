/**
 * Episode 4, deep dive 5: "The fifth stone" (plan s2.dv2, docs/rebuild/geb-study/coverage/s2.json; Chapter IV, sections 6
 * to 8, in our words). It branches from the keystone. A skyscraper proves its girders by standing while a faulty proof in a
 * stack of tablets cracks in silence; an arch of five stones, the fifth long, stands when the fifth is pulled. A shaft cut
 * through layered rock: Saccheri chalks his way down, calls the vein repugnant and climbs out; two more shafts reach the
 * same vein, and violets open on the field. A water globe: two great circles always cross twice, so a POINT is a pair of
 * opposite spots. Angle sums, hyperbolic defects and the incidences of POINTS and LINES are computed
 * (js/core/geb/geometry.js, js/core/geb/consistency-cinema.js). The book's slips are corrected on screen: Lambert wrote in
 * 1766, Bolyai was twenty, and absolute geometry lies inside hyperbolic geometry, not elliptic.
 */
import { span } from '../../core/cinema/timeline.js';
import { flatAngles, sphericalAngles, angleSum } from '../../core/geb/geometry.js';
import { HTRIS, hsum, onGeodesic, AXES, linesOf, linesThrough, meet } from '../../core/geb/consistency-cinema.js';
import { makeDive, indexOf, part, P, fail } from '../dive-kit.js';
import { set, lab, at } from './ep01-parts.js';
import { chain } from '../../core/cinema/props.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key

const up = (l, a, b) => span(l, a, b);
const R = Math.PI / 180;

// ---- computed ---------------------------------------------------------------------------------------------------------
export const FLAT = Object.freeze(Array.from({ length: 24 }, (_, i) => [[0, 0], [1 + (i % 5) * 0.37, 0.1 * (i % 3)], [0.3 + ((i * 7) % 11) * 0.13, 0.4 + ((i * 3) % 7) * 0.21]]));
export const ROUND = Object.freeze(Array.from({ length: 24 }, (_, i) => [[10 + (i % 4) * 9, (i * 13) % 50], [-15 - (i % 3) * 11, 20 + (i * 7) % 40], [30 + (i % 5) * 7, 70 + (i * 11) % 30]]));
const flatSums = FLAT.map((t) => angleSum(flatAngles(t))); const roundSums = ROUND.map((t) => angleSum(sphericalAngles(t)));
const HSUMS = HTRIS.map((t) => hsum(...t));
const LINES = linesOf(AXES);
const PAIRS = []; for (let i = 0; i < AXES.length; i += 1) for (let j = i + 1; j < AXES.length; j += 1) PAIRS.push([AXES[i], AXES[j]]);
const LPAIRS = []; for (let i = 0; i < LINES.length; i += 1) for (let j = i + 1; j < LINES.length; j += 1) LPAIRS.push([LINES[i], LINES[j]]);

// ---- the arch -------------------------------------------------------------------------------------------------------------
const AC = [0.7, -1.55, 0]; const AR = 1.55; const ANG = [162, 126, 90, 54, 18];
const NUM = ['I', 'II', 'V', 'III', 'IV'];
const stone = (k, lift) => { const a = ANG[k] * R; const key = k === 2; const r = AR + (key ? 0.25 : 0); return { pos: [AC[0] + r * Math.cos(a), AC[1] + r * Math.sin(a) + (key ? lift : 0), 0], rot: [0, 0, a - Math.PI / 2], size: key ? [0.56, 1.2, 0.6] : [0.92, 0.62, 0.6] }; };

// ---- the globe -------------------------------------------------------------------------------------------------------------
const GC = [0, 0.15, 0]; const GR = 1.3;
const unit = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
const N1 = unit([0.12, 1, 0.3]); const N2 = unit([0.85, 0.55, -0.15]);
const cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const circle = (n, r = GR * 1.012) => { const a = unit(cr(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); const b = cr(n, a); return Array.from({ length: 65 }, (_, i) => { const t = (i / 64) * Math.PI * 2; return [0, 1, 2].map((d) => GC[d] + r * (a[d] * Math.cos(t) + b[d] * Math.sin(t))); }); };
const X = meet(N1, N2); const XP = X.map((x, i) => GC[i] + x * GR * 1.03); const XM = X.map((x, i) => GC[i] - x * GR * 1.03);

export const PLAY = Object.freeze({
  id: 'ep04d5',
  title: 'The fifth stone',
  scenes: [
    {
      id: 'arch', dur: 34, title: 'Five stones',
      beats: [
        { at: 0.4, say: 'Euclid built geometry so each result rests only on earlier ones.' },
        { at: 5.8, say: 'A skyscraper proves its girders by standing. A faulty proof falls silently.' },
        { at: 11.4, say: 'Four postulates: join, extend, draw circles, all right angles equal.' },
        { at: 17.0, say: 'The fifth is long and awkward: lines leaning together meet, however far.' },
        { at: 22.6, say: 'Euclid proved 28 propositions without it. By 1763, 28 failed proofs of it.' },
        { at: 28.2, say: 'Pull the fifth stone: four-postulate geometry still stands.' },
      ],
      camera: phonedAt([at(3, [0, 0.9, 9.2], [-0.3, 0.2, 0], 7.0), at(12, [0.6, 0.1, 7.6], [0.7, -0.4, 0], 5.6), at(24, [-0.6, -0.4, 7.2], [0.7, -0.2, 0], 5.6), at(34, [0.7, 0.6, 8.6], [0.7, 0.1, 0], 6.4)], [[0, [-0.7, 0.3, 0], 5.6], [12.2, [0.95, -0.1, 0], 5.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 10.6, dur: 2.4, stagger: 0.4, lift: 0.6 }, { at: 28.6, dur: 1.4, lift: 0.4 }],
    },
    {
      id: 'shaft', dur: 36, title: 'Down to the vein',
      beats: [
        { at: 0.4, say: 'Saccheri, in 1733, denied the fifth and dug for a contradiction.' },
        { at: 5.8, say: 'Step by step: the acute case, angle sums under 180 degrees.' },
        { at: 11.4, say: 'He called a result repugnant to straight lines, and stopped. No contradiction.' },
        { at: 17.0, say: 'Lambert wrote in 1766 and came closer; it was printed in 1786.' },
        { at: 22.6, say: 'In 1823 Bolyai, aged twenty, and Lobachevsky reached the same vein.' },
        { at: 28.2, say: 'Gauss had too. Strange, not contradictory: violets everywhere in spring.' },
      ],
      camera: phonedAt([at(3, [0, 1.0, 9.6], [0, 0.0, 0], 7.2), at(12, [-1.4, -0.4, 6.4], [-1.6, -0.6, 0], 4.6), at(24, [0.4, 0.2, 9.0], [0.2, -0.3, 0], 6.8), at(36, [0, 1.6, 9.2], [0, 0.4, 0], 7.0)], [[0, [0, 0.0, 0], 6.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 22.8, dur: 2.4, stagger: 0.4, lift: 0.6 }],
    },
    {
      id: 'globe', dur: 34, title: 'POINT and LINE',
      beats: [
        { at: 0.4, say: 'Deny the parallel postulate two ways: many parallels, or none.' },
        { at: 5.8, say: 'Many parallels: hyperbolic geometry, which keeps all of absolute geometry.' },
        { at: 11.4, say: 'None: elliptic geometry, which must first loosen Euclid\'s first postulates.' },
        { at: 17.0, say: 'On a globe a LINE is a great circle; two always cross twice.' },
        { at: 22.6, say: 'So a POINT is a pair of opposite spots: two LINES meet once.' },
        { at: 28.2, say: 'Undefined terms mean only what the postulates say about them.' },
      ],
      camera: phonedAt([at(3, [0, 1.2, 8.0], [0, 0.0, 0], 5.6), at(14, [3.6, 1.6, 6.8], [0, 0.1, 0], 5.2), at(24, [-2.4, 2.2, 6.8], [0, 0.1, 0], 5.2), at(34, [0.8, 1.0, 7.6], [0, 0.1, 0], 5.6)], [[0, [0, 0.3, 0], 4.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 15.6, dur: 1.6, lift: 0.5 }, { at: 23.0, dur: 1.2, lift: 0.4 }],
    },
  ],
});

const SETS = {
  arch: set('ar', (l) => {
    const lift = 1.0 * up(l, 28.8, 31.0);
    const out = [
      { kind: 'slab', material: 'stone', channel: 1, tint: '#3e3a36', pos: [0, -1.92, 0], size: [7, 0.06, 2.4], g: 200 },
      { kind: 'slab', material: 'iron', channel: 1, tint: '#2a2f38', pos: [-2.1, 0.4, -1.3], size: [1.0, 4.6, 0.9], to: 1, g: 260 },
      { kind: 'grid', material: 'iron', channel: 1, pos: [-2.1, 0.4, -0.84], xs: [-0.4, -0.13, 0.13, 0.4], ys: Array.from({ length: 12 }, (_, i) => -2.2 + i * 0.4), z: 0, thick: 0.02, to: 1, g: 200 },
    ];
    for (let k = 0; k < 5; k += 1) {
      const y = -1.75 + k * 0.32; const crack = k === 2;
      out.push({ kind: 'slab', material: 'stone', channel: 1, tint: '#cfc6b4', pos: [0.9, y, 0.5], size: [1.9, 0.26, 1.0], rot: [0, 0.05 * k, 0], to: 1, g: 80 });
      out.push({ kind: 'text', text: `Prop. ${k + 1}`, font: 'serif', height: 0.17, material: 'iron', channel: 3, pos: [0.9, y, 1.13], to: 1, g: 160 });
      if (crack) out.push({ kind: 'bar', material: 'rust', channel: 3, a: [0.3, y + 0.1, 1.04], b: [1.5, y - 0.1, 1.04], thick: 0.015, alpha: up(l, 7.0, 8.2), to: 1, g: 30 });
    }
    ANG.forEach((_, k) => {
      const s = stone(k, lift); const key = k === 2;
      out.push({ kind: 'slab', material: 'stone', channel: 1, tint: key ? '#8a7a64' : '#a49a88', pos: s.pos, size: s.size, rot: s.rot, from: 1, g: 120 });
      out.push({ kind: 'text', text: NUM[k], font: 'serif', height: 0.3, material: 'gold', channel: 3, pos: [s.pos[0], s.pos[1], 0.42], from: 1, g: 200 });
    });
    out.push({ kind: 'slab', material: 'stone', channel: 1, tint: '#a49a88', pos: [AC[0] - AR, -1.75, 0], size: [0.7, 0.3, 0.6], from: 1, g: 60 });
    out.push({ kind: 'slab', material: 'stone', channel: 1, tint: '#a49a88', pos: [AC[0] + AR, -1.75, 0], size: [0.7, 0.3, 0.6], from: 1, g: 60 });
    // the fifth stone is drawn up by a hoist: a thin iron post beside the arch, an arm over the stone, a chain down to it
    const keyTop = stone(2, lift).pos[1] + 0.6; const HX = 3.2; const HY = 2.4; const hk = { from: 2, delay: -1.8 };
    out.push({ id: 'arch-hoist-post', kind: 'bar', material: 'iron', channel: 2, a: [HX, -1.89, -0.1], b: [HX, HY, -0.1], thick: 0.04, g: 30, ...hk });
    out.push({ id: 'arch-hoist-arm', kind: 'bar', material: 'iron', channel: 2, a: [HX, HY, -0.1], b: [AC[0] - 0.15, HY, -0.1], thick: 0.032, g: 30, ...hk });
    out.push({ ...chain('arch-hoist-chain', [AC[0], HY - 0.03, -0.05], [AC[0], keyTop + 0.012, -0.05], { material: 'iron', channel: 2, thick: 0.011 }), ...hk });
    out.push({ kind: 'cloud', material: 'chalk', body: false, g: 280, k: 0.9, from: 1, points: (j) => { const u = (j * 0.618) % 1; const v = (j * 0.7548) % 1; return [AC[0] - 1.0 + 2.0 * u, -1.88 + 0.05 * v, 0.6 + 0.6 * ((j * 0.5698) % 1)]; } });
    return out;
  }, (l, end) => [
    lab('stand', 'a building stands, or it falls', [-2.1, 2.9, -1.2], { tone: 'light', size: 'xs', alpha: up(l, 6.0, 6.6) * (1 - up(l, 10.4, 11.0)) }),
    lab('crack', 'a bad proof: nothing falls', [0.9, -0.9, 1.0], { tone: 'ember', size: 'xs', alpha: up(l, 8.2, 8.8) * (1 - up(l, 10.4, 11.0)) }),
    lab('four', 'I join · II extend · III circle · IV right angles', [0.7, 1.35, 0], { tone: 'gold', size: 'xs', alpha: up(l, 13.4, 14.0) * (1 - up(l, 22.4, 23.0)) }),
    lab('flat', `24 flat triangles: sum ${Math.min(...flatSums).toFixed(9)}° to ${Math.max(...flatSums).toFixed(9)}°`, [0.7, -2.2, 0.8], { tone: 'light', size: 'xs', alpha: up(l, 17.6, 18.2) * (1 - up(l, 22.4, 23.0)) }),
    lab('round', `24 on a sphere: ${Math.min(...roundSums).toFixed(1)}° to ${Math.max(...roundSums).toFixed(1)}°`, [0.7, -2.5, 0.8], { tone: 'light', size: 'xs', alpha: up(l, 18.2, 18.8) * (1 - up(l, 22.4, 23.0)) }),
    lab('28', 'Props. 1–28: four stones only', [0.7, 1.75, 0], { tone: 'gold', size: 'xs', alpha: up(l, 23.0, 23.6) * (1 - up(l, 28.0, 28.6)) }),
    lab('28b', 'Klügel, 1763: 28 faulty proofs', [0.7, 1.35, 0], { tone: 'gold', size: 'xs', alpha: up(l, 23.0, 23.6) * (1 - up(l, 28.0, 28.6)) }),
    lab('still', 'a real arch would fall; absolute geometry stands', [0.7, -2.2, 0.8], { tone: 'gold', size: 'xs', alpha: up(l, 30.6, 31.2) * end(0) }),
  ]),
  shaft: set('sh', (l) => {
    const out = [];
    const TINTS = ['#6a5a48', '#5a4a3c', '#4c4034', '#3e342c', '#2e2822'];
    TINTS.forEach((t, i) => out.push({ kind: 'slab', material: 'stone', channel: 1, tint: t, pos: [0, 1.15 - i * 0.7, 0], size: [6.4, 0.7, 0.6], g: 180 }));
    out.push({ kind: 'slab', material: 'gold', channel: 2, pos: [0, -1.25, 0.31], size: [6.4, 0.2, 0.04], g: 260 });
    [-1.9, 0, 1.9].forEach((x, k) => out.push({ kind: 'slab', material: 'stone', channel: 1, tint: '#0c0a08', pos: [x, 0.12, 0.31], size: [0.55, 2.55, 0.03], ...(k ? { from: 1 } : {}), g: 120 }));
    [['acute case', 0.85], ['sum < 180°', 0.25], ['no contradiction', -0.35]].forEach(([t, y], i) => out.push({ kind: 'text', text: t, font: 'serif', height: 0.18, align: 'left', material: 'chalk', channel: 3, pos: [-1.55, y, 0.45], alpha: up(l, 6.0 + i * 1.6, 6.8 + i * 1.6), g: 260 }));
    out.push({ kind: 'text', text: 'repugnant!', font: 'serif', height: 0.22, align: 'left', material: 'rust', channel: 3, pos: [-1.55, -0.85, 0.45], alpha: up(l, 11.8, 12.6), to: 1, g: 260 });
    out.push({ kind: 'text', text: 'strange, not contradictory', font: 'serif', height: 0.2, align: 'left', material: 'gold', channel: 3, pos: [-1.55, -0.85, 0.45], from: 1, g: 400 });
    out.push({ kind: 'cloud', material: 'fire', body: false, g: 160, k: 1.2, points: (j) => { const u = (j * 0.618) % 1; const a = j * 2.4; return [-1.9 + 0.06 * Math.cos(a) * (1 - u), -1.0 + 0.2 * u, 0.4 + 0.06 * Math.sin(a)]; } });
    out.push({ kind: 'cloud', material: 'pollen', body: false, g: 420, k: 1.2, from: 1, points: (j) => [-3.0 + 6.0 * ((j * 0.618) % 1), 1.52 + 0.1 * ((j * 0.7548) % 1), -0.3 + 0.6 * ((j * 0.5698) % 1)] });
    return out;
  }, (l, end) => [
    lab('s', 'Saccheri, 1733', [-1.9, 1.85, 0], { tone: 'light', size: 'xs', alpha: up(l, 1.0, 1.6) * end(0) }),
    lab('lam', 'Lambert: 1766, printed 1786', [-1.2, 2.2, 0], { tone: 'light', size: 'xs', alpha: up(l, 17.2, 17.8) * (1 - up(l, 22.4, 23.0)) }),
    lab('leg', 'Legendre, still "proving" it', [1.2, -2.15, 0.4], { tone: 'light', size: 'xs', alpha: up(l, 23.4, 24.0) * (1 - up(l, 28.0, 28.6)) }),
    lab('b', 'Bolyai (20) · Lobachevsky, 1823', [0, 2.25, 0], { tone: 'gold', size: 'xs', alpha: up(l, 24.6, 25.2) * end(0) }),
    lab('g', 'Gauss', [1.9, 1.85, 0], { tone: 'light', size: 'xs', alpha: up(l, 28.4, 29.0) * end(0) }),
    lab('h', `24 hyperbolic triangles: all < 180° (${Math.min(...HSUMS).toFixed(0)}° to ${Math.max(...HSUMS).toFixed(0)}°)`, [-1.6, -2.15, 0.4], { tone: 'gold', size: 'xs', alpha: up(l, 7.0, 7.6) * (1 - up(l, 22.4, 23.0)) }),
  ]),
  globe: set('gl', (l) => [
    { kind: 'spheres', material: 'water', channel: 2, points: [GC], radius: GR, g: 360 },
    { kind: 'bar', material: 'brass', channel: 2, a: [GC[0], GC[1] - GR, 0], b: [GC[0], -1.6, 0], thick: 0.06, g: 40 },
    { kind: 'disc', material: 'brass', channel: 2, pos: [GC[0], -1.62, 0], radius: 0.6, thick: 0.08, rot: [-Math.PI / 2, 0, 0], g: 80 },
    { kind: 'tubes', material: 'brass', channel: 2, paths: [circle([1, 0, 0], GR * 1.08).slice(20, 46)], thick: 0.02, g: 120 },
    { kind: 'tubes', material: 'thread', channel: 3, paths: [circle(N1)], thick: 0.025, g: 260 },
    { kind: 'tubes', material: 'thread', channel: 3, paths: [circle(N2)], thick: 0.025, from: 1, g: 260 },
    { kind: 'spheres', material: 'gold', channel: 3, points: [XP, XM], radius: 0.09, from: 1, g: 60 },
    { kind: 'bar', material: 'gold', channel: 3, a: XP, b: XM, thick: 0.02, from: 2, g: 60 },
    { kind: 'slab', material: 'stone', channel: 1, tint: '#2a2826', pos: [0, -1.73, 0], size: [3.6, 0.12, 2.4], g: 120 },
  ], (l, end) => [
    lab('hyp', 'hyperbolic: absolute geometry + many parallels', [0, 1.95, 0], { tone: 'gold', size: 'xs', alpha: up(l, 6.0, 6.6) * (1 - up(l, 11.2, 11.8)) }),
    lab('ell', 'elliptic: a smaller common core, no parallels', [0, 1.95, 0], { tone: 'light', size: 'xs', alpha: up(l, 11.6, 12.2) * (1 - up(l, 16.8, 17.4)) }),
    lab('line', 'LINE', circle(N1)[16], { tone: 'light', size: 'sm', alpha: up(l, 17.2, 17.8) * end(0) }),
    lab('p1', 'point', XP, { tone: 'light', size: 'xs', alpha: up(l, 17.6, 18.2) * (1 - up(l, 22.6, 23.2)) }),
    lab('p2', 'point', XM, { tone: 'light', size: 'xs', alpha: up(l, 17.6, 18.2) * (1 - up(l, 22.6, 23.2)) }),
    lab('P', 'one POINT', XP, { tone: 'gold', size: 'sm', alpha: up(l, 23.6, 24.2) * end(0) }),
    lab('count', `${AXES.length} POINTS, ${LINES.length} LINES: every two POINTS on one LINE,`, [0, 2.1, 0], { tone: 'gold', size: 'xs', alpha: up(l, 26.0, 26.6) * end(0) }),
    lab('count2', 'every two LINES meet once', [0, 1.75, 0], { tone: 'gold', size: 'xs', alpha: up(l, 26.0, 26.6) * end(0) }),
  ]),
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Parallel postulate; Giovanni Girolamo Saccheri; Elliptic geometry, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Parallel_postulate',
  note: 'A deep dive of episode 4, told in our own words. Dates corrected from the study notes: Lambert wrote in 1766 (printed 1786); Bolyai was twenty in November 1823. Absolute geometry is contained in hyperbolic geometry; elliptic geometry shares only a smaller core. Every angle sum is computed.',
});

export const PROOFS = Object.freeze({
  'fifth.sums': P('24 flat triangles have angle sums of 180° to within 1e-9; 24 triangles on a sphere all exceed 180°', () => {
    let cases = 0;
    for (const s of flatSums) { cases += 1; if (Math.abs(s - 180) > 1e-9) return fail(cases, `${s}`); }
    for (const s of roundSums) { cases += 1; if (!(s > 180 + 1e-6)) return fail(cases, `${s}`); }
    return { ok: true, cases };
  }),
  'fifth.defect': P('24 hyperbolic triangles (hyperboloid model) have angle sums under 180°, and splitting each along a geodesic from a corner gives two defects that add up to the whole', () => {
    let cases = 0;
    for (const [A, B, C] of HTRIS) {
      cases += 1; const d = 180 - hsum(A, B, C); const D = onGeodesic(B, C, 0.4);
      if (!(d > 0) || Math.abs(d - ((180 - hsum(A, B, D)) + (180 - hsum(A, D, C)))) > 1e-8) return fail(cases, `${d}`);
    }
    return { ok: true, cases };
  }),
  'fifth.elliptic': P('the 13 axes of a cube as POINTS: each of the 78 pairs lies on exactly one LINE (great circle), and each of the pairs of the 25 LINES they span meets in exactly one POINT', () => {
    let cases = 0;
    for (const [a, b] of PAIRS) { cases += 1; if (linesThrough(a, b, LINES) !== 1) return fail(cases, 'pair'); }
    for (const [m, n] of LPAIRS) { cases += 1; if (!meet(m, n)) return fail(cases, 'lines'); }
    return { ok: true, cases };
  }, { cases: 78 + 300, domain: 'all 78 pairs of the 13 cube axes and all 300 pairs of the 25 great circles they span' }),
});

export const ANCHORS = Object.freeze({ domain: 'Mine and building', anchors: Object.freeze([
  Object.freeze({ noun: 'vein', shares: 'ore found where several shafts dug from different places meet' }),
  Object.freeze({ noun: 'scaffold', shares: 'a frame that shows by standing that its joints hold' }),
]) });

export const CAST = Object.freeze([
  part('the four postulates and the fifth', 'arch', 'stone', 'arch', 'four postulates carry absolute geometry; the fifth is the one added on top', 'an arch of five stones whose long fifth stone can be drawn out', 'fifth.sums',
    'a real arch falls without its keystone; four-postulate geometry stands, which is the discovery'),
  part('rigour that cannot show its faults', 'scaffold', 'iron', 'arch', 'a proof that silently borrows a picture is invalid, yet nothing visibly falls', 'an iron frame that proves by standing that its joints hold', 'fifth.sums',
    'the frame shows its faults by falling; a faulty proof shows nothing until someone checks it'),
  part('non-Euclidean geometry found', 'vein', 'gold', 'shaft', 'the consequences of denying the fifth are strange but consistent', 'a vein of gold that three shafts dug from different places all reach', 'fifth.defect',
    'the vein was there to dig; the new geometry needed a change of concept, not more digging'),
  part('POINT and LINE', 'globe', 'water', 'globe', 'undefined terms mean what the postulates force: a POINT is a pair of opposite spots', 'great circles on a globe, crossing twice at opposite spots', 'fifth.elliptic',
    'a single spot is not a POINT: two great circles through it also cross at its antipode'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
