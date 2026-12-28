/**
 * Episode 13, deep dive 15: "The theorem as a mirror, not a law" (plan s6.dv13, docs/rebuild/geb-study/coverage/s6.json;
 * Chapter XX, on Gödel's theorem and the self, in our words). It branches from the lock. Two stone camera obscuras on a
 * hill: the large one pictures the valley sharply, the small one dimly; a mirror swung to show the large one its own front
 * wall leaves the pinhole a dark spot, its copies shrinking by a third and never closing. A plaque says metaphor, not
 * theorem. Then a rack too small to list itself, beside a bigger rack that lists it and a diagonal row no rack holds: a
 * limit of capacity against a limit of structure. Last, a thermometer that cools the cup it measures, with the correction
 * that recovers the true heat, and a rod laid along itself that reads only itself. Counts are computed
 * (js/core/geb/incompleteness-cinema.js); the physics of mixing is the plain heat balance.
 */
import { withModels } from '../dive-kit.js';
import { span } from '../../core/cinema/timeline.js';
import { nested, SELF_CASES, selfListFits, otherListFits, mixReading, correctReading, tableOf, outside, patch } from '../../core/geb/incompleteness-cinema.js';
import { makeDive, indexOf, part, P, fail } from '../dive-kit.js';
import { stood, holdUp, rod, bounds, span as upright, phonedPlay, FLOOR } from './ep13-stand-k.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_THREAD = 'a drawn thread curves';

const V = (at, pos, look, s = 7.0) => ({ at, pos, look, span: s });
const up = (local, a, b) => span(local, a, b);
const ease = (u) => u * u * (3 - 2 * u);
const hash = (j, k) => { const x = Math.sin(j * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

// ---- computed ---------------------------------------------------------------------------------------------------------
const LEVELS = nested(1 / 3, 20);
const CAPS = Array.from({ length: 24 }, (_, i) => i + 1);
/** Twenty-four cups: water mass and heat, thermometer mass and starting heat, all in grams and degrees. */
export const CUPS = Object.freeze(Array.from({ length: 24 }, (_, i) => Object.freeze({ mw: 60 + 10 * (i % 6), tw: 55 + 5 * (i % 5), mt: 4 + (i % 4) * 2, tt: 18 + (i % 3) * 2 })));
const CUP = CUPS[3]; const READ = mixReading(CUP); const BACK = correctReading(CUP, READ);
const TABLES = CAPS.map((n) => tableOf(n, n, n + 5));
const fmt = (x) => x.toFixed(1);

// ---- the camera obscuras ----------------------------------------------------------------------------------------------
const BIG = { c: [-1.3, 0.2, 0], w: 3.0, h: 2.0, d: 1.6 }; const SMALL = { c: [2.1, -0.5, 0], w: 1.4, h: 1.0, d: 1.0 };
const chamber = (id, { c, w, h, d }) => [
  { id: `${id}back`, kind: 'slab', material: 'stone', channel: 1, tint: '#2a2622', pos: [c[0], c[1], c[2] - d / 2], size: [w - 0.1, h - 0.12, 0.1], g: 160 },
  { id: `${id}roof`, kind: 'slab', material: 'stone', channel: 1, pos: [c[0], c[1] + h / 2, c[2]], size: [w + 0.1, 0.12, d], g: 120 },
  { id: `${id}floor`, kind: 'slab', material: 'stone', channel: 1, pos: [c[0], c[1] - h / 2, c[2]], size: [w + 0.1, 0.12, d], g: 120 },
  { id: `${id}l`, kind: 'slab', material: 'stone', channel: 1, pos: [c[0] - w / 2, c[1], c[2]], size: [0.1, h - 0.12, d], g: 80 },
  { id: `${id}r`, kind: 'slab', material: 'stone', channel: 1, pos: [c[0] + w / 2, c[1], c[2]], size: [0.1, h - 0.12, d], g: 80 },
];
/** The valley as projected: a ridge line and a sun, on the back wall; blur scatters it. */
const valley = ({ c, w, h, d }, blur, n0) => (j) => {
  const k = j % 5; const u = hash(j, n0); const z = c[2] - d / 2 + 0.07;
  if (k === 0) { const a = u * Math.PI * 2; const r = 0.12 * w * Math.sqrt(hash(j, n0 + 1)); return [c[0] + 0.25 * w + r * Math.cos(a) + (hash(j, 9) - 0.5) * blur, c[1] + 0.22 * h + r * Math.sin(a) + (hash(j, 8) - 0.5) * blur, z]; }
  const x = (u - 0.5) * w * 0.9; const ridge = 0.18 * h * Math.sin(x * 3.1 / w * 2) - 0.1 * h + 0.1 * h * Math.sin(x * 9 / w);
  return [c[0] + x + (hash(j, 7) - 0.5) * blur, c[1] + ridge - (k > 1 ? hash(j, n0 + 2) ** 2 * 0.3 * h : 0) + (hash(j, 6) - 0.5) * blur, z];
};
const SWING = [11.2, 13.4];
const SPOT = [BIG.c[0] - 0.35, BIG.c[1] - 0.1];
/** The large chamber's picture once the mirror shows it its own front: the valley with a hole at the pinhole, and around
 * the hole the chamber's own front drawn smaller and smaller (a third each time). */
const selfImage = (j) => {
  if (j % 3 === 0) { const k = Math.floor(hash(j, 21) * 2); const sc = (1 / 3) ** (k + 1) * 0.9 * 2.2; const t = hash(j, 22) * 4; const e = Math.floor(t); const f = t - e; const w = BIG.w * sc * 0.5; const h = BIG.h * sc * 0.5; const P4 = [[-w, -h], [w, -h], [w, h], [-w, h], [-w, -h]]; const a = P4[e]; const b = P4[e + 1]; return [SPOT[0] + a[0] + (b[0] - a[0]) * f, SPOT[1] + a[1] + (b[1] - a[1]) * f, BIG.c[2] - BIG.d / 2 + 0.08]; }
  let q = valley(BIG, 0.02, 1)(j); let tries = 0; while (Math.hypot(q[0] - SPOT[0], q[1] - SPOT[1]) < 0.3 && tries < 9) { tries += 1; q = valley(BIG, 0.02, 1)(j + 1000 * tries); } return q;
};

// ---- the racks ----------------------------------------------------------------------------------------------------------
const CAP = 4; const NEED = 3 * CAP;
const cell = (x0, y, i, size = 0.42) => [x0 + (i % 4) * (size + 0.06), y + Math.floor(i / 4) * (size + 0.06), 0];

// ---- the cup ------------------------------------------------------------------------------------------------------------
const CUPP = [-1.4, -1.1, 0.2]; const DIP = [5.6, 8.0];
/** The mercury column: beads from the bulb at y0 up to frac of a 0..100° scale 1.5 long. */
/** The cup as thin glass: a base and four walls making the same 1.0 × 1.1 × 1.0 box as before, open at the top. */
const cupOf = ([x, y0, z], t = 0.04) => { const y = y0 - 0.2; const h = 1.1; const b = y - h / 2; const H = h - t; const m = b + t + H / 2; const G = { kind: 'slab', material: 'glass', channel: 2 };
  return [{ id: 'cup', ...G, pos: [x, b + t / 2, z], size: [1.0, t, 1.0], g: 40 }, { id: 'cup-wallL', ...G, pos: [x - 0.5 + t / 2, m, z], size: [t, H, 1.0], g: 20 }, { id: 'cup-wallR', ...G, pos: [x + 0.5 - t / 2, m, z], size: [t, H, 1.0], g: 20 },
    { id: 'cup-wallB', ...G, pos: [x, m, z - 0.5 + t / 2], size: [1.0 - 2 * t, H, t], g: 20 }, { id: 'cup-wallF', ...G, pos: [x, m, z + 0.5 - t / 2], size: [1.0 - 2 * t, H, t], g: 20 }]; };
const column = (frac, y0) => Array.from({ length: Math.max(2, Math.round(1 + frac * 21)) }, (_, i) => [CUPP[0] + 0.15, y0 + i * 0.07, CUPP[2] + 0.05]);

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  camera: [[0, [0.4, 0.93, -0.11], 6.95], [6.6, [0.4, 0.2, -0.1], 6.95], [22.8, [0.29, -0.4, 0.02], 6.94], [28.2, [0.4, 1.2, 0], 6.4]],
  dark: [[0, [0, 1.03, -0.04], 7], [6.4, [-0.31, 0.09, -0.01], 6.87], [18.2, [-0.64, -1.06, 0.03], 6.61], [23.3, [0.33, -0.19, -0.01], 6.77]],
  thermometer: [[0, [-0.02, 0.72, -0.05], 6.57], [6.4, [-1.27, -0.46, -0.01], 4.44], [11.6, [-0.79, -0.46, 0], 4.92], [16.8, [0.28, -0.45, 0.03], 6.34], [31.6, [0.04, -0.27, -0.02], 6.98]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep13d15',
  title: 'The theorem as a mirror, not a law',
  scenes: [
    {
      id: 'camera', dur: 37, title: 'A camera obscura that sees itself',
      beats: [
        { at: 0.4, say: 'Is there a Gödel\'s theorem of psychology? As metaphor, perhaps; as law, no.' },
        { at: 5.8, say: 'A camera obscura pictures the valley sharply on its back wall.' },
        { at: 11.2, say: 'Swing a mirror to show its own front wall: the pinhole stays dark.' },
        { at: 16.6, say: 'Can a mind judge its own sanity with only its own logic?' },
        { at: 22.0, say: 'Gödel\'s second theorem: a consistent system cannot prove its own consistency.' },
        { at: 27.4, say: 'Consistent and dim, consistent and sharp, or inconsistent: incomplete each time.' },
        { at: 32.2, say: 'Only the sharp case even uses the Gödel metaphor.' },
      ],
      camera: [V(3, [0.4, 0.8, 9.6], [0.4, 0.0, 0], 7.0), V(9, [-1.2, 0.4, 6.4], [-1.3, 0.2, -0.6], 4.6), V(18, [-1.0, 0.4, 7.0], [-1.0, 0.2, -0.4], 5.2), V(26, [0.4, 0.8, 9.6], [0.4, 0.0, 0], 7.0), V(37, [0.4, 1.0, 9.8], [0.4, 0.0, 0], 7.0)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 12.8, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'dark', dur: 32, title: 'Too small, or never',
      beats: [
        { at: 0.4, say: 'The best analogue: imagining my own absence from the world.' },
        { at: 5.6, say: 'To do it I map myself onto someone else, as TNT mirrors its metatheory.' },
        { at: 10.8, say: 'But only in part: TNT states provability, it cannot define its truth.' },
        { at: 16.0, say: 'A giraffe\'s brain is too small to understand itself: a capacity limit.' },
        { at: 21.2, say: 'A bigger brain could list it; a diagonal row fits no list.' },
        { at: 26.4, say: 'Our case may be the giraffe\'s, not Gödel\'s: nobody knows yet.' },
      ],
      camera: [V(3, [0, 0.6, 9.4], [0, 0.1, 0], 7.0), V(18, [-0.8, 0.4, 8.6], [-0.6, -0.2, 0], 6.6), V(32, [0, 0.6, 9.4], [0, 0.0, 0], 7.0)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 15.8, dur: 1.4, lift: 0.4 }, { at: 21.0, dur: 1.4, lift: 0.4 }],
    },
    {
      id: 'thermometer', dur: 35, title: 'The thermometer and the rod',
      beats: [
        { at: 0.4, say: 'Since Gödel, science has turned toward the observer itself.' },
        { at: 5.6, say: 'A thermometer cools the hot cup it measures.' },
        { at: 10.8, say: 'Yet the disturbance can be computed, and the true heat recovered.' },
        { at: 16.0, say: 'Gödel, Church, Turing, Tarski, Heisenberg: each fusion of subject and object limited.' },
        { at: 21.2, say: 'Lay a rod along itself: the reading folds back and tells nothing new.' },
        { at: 26.4, say: 'Physical disturbance has a correction table; the diagonal has none.' },
        { at: 30.8, say: 'Self-application is not always a limit: Löb, quines, self-reproduction.' },
      ],
      camera: [V(3, [0, 0.6, 9.0], [0, -0.1, 0], 6.6), V(10, [-1.2, -0.6, 5.6], [-1.3, -1.0, 0], 4.2), V(20, [0.6, 0.4, 8.6], [0.4, -0.2, 0], 6.4), V(35, [0, 0.6, 9.4], [0, -0.1, 0], 7.0)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 21.0, dur: 1.4, lift: 0.4 }],
    },
  ],
}, PHONE));

const SETS = {
  camera: {
    layout: (local) => {
      const sw = ease(up(local, ...SWING)); const spot = up(local, SWING[1] - 0.4, SWING[1] + 0.6);
      const out = [
        { id: 'hill', kind: 'slab', material: 'stone', channel: 1, tint: '#3c4a30', pos: [0.4, -1.75, 0], size: [7.2, 0.3, 2.6], rot: [0, 0, 0.05], g: 400 },
        ...chamber('big', BIG), ...chamber('small', SMALL),
        { id: 'imgBig', kind: 'cloud', material: 'light', body: false, to: 1, g: 1600, k: 1.6, points: valley(BIG, 0.02, 1) },
        { id: 'imgSelf', kind: 'cloud', material: 'light', body: false, from: 1, g: 1600, k: 1.6, points: selfImage },
        { id: 'imgSmall', kind: 'cloud', material: 'light', body: false, g: 500, k: 0.55, points: valley(SMALL, 0.22, 3) },
        { id: 'mirror', kind: 'slab', material: 'glass', channel: 2, pos: [BIG.c[0] - 1.0, -0.55, 1.4], rot: [0, 0.4 + 0.9 * sw, 0], size: [0.7, 1.0, 0.05], g: 80 },
        { id: 'mframe', kind: 'bar', material: 'brass', channel: 2, a: [BIG.c[0] - 1.0, -1.05, 1.4], b: [BIG.c[0] - 1.0, -1.9, 1.4], thick: 0.04, g: 30 },
        { id: 'camera-picture-spot', kind: 'disc', material: 'stone', channel: 3, tint: '#050505', pos: [SPOT[0], SPOT[1], BIG.c[2] - BIG.d / 2 + 0.09], radius: 0.16, thick: 0.01, alpha: spot, g: 30 },
        { id: 'shadow', kind: 'cloud', material: 'shadow', body: false, from: 1, g: 300, k: 0.9, points: (j) => { const a = hash(j, 4) * Math.PI * 2; const r = 0.2 * Math.sqrt(hash(j, 5)); return [BIG.c[0] - 0.35 + r * Math.cos(a), BIG.c[1] - 0.1 + r * Math.sin(a), BIG.c[2] - BIG.d / 2 + 0.1]; } },
        { id: 'plaque', kind: 'slab', material: 'iron', channel: 1, pos: [2.1, 0.75, 0.1], size: [2.0, 0.5, 0.08], g: 120 },
        { id: 'plaquet', kind: 'text', text: 'metaphor, not theorem', font: 'serif', height: 0.22, material: 'gold', channel: 3, pos: [2.1, 0.72, 0.2], g: 500 },
      ];
      // the nested copies of the chamber in its own picture: a third, a ninth, …
      LEVELS.slice(0, 4).forEach((s, k) => { const w = BIG.w * 0.9 * s; const h = BIG.h * 0.9 * s; const cx = BIG.c[0] - 0.35; const cy = BIG.c[1] - 0.1; const z = BIG.c[2] - BIG.d / 2 + 0.08; const pts = [[cx - w / 2, cy - h / 2, z], [cx + w / 2, cy - h / 2, z], [cx + w / 2, cy + h / 2, z], [cx - w / 2, cy + h / 2, z], [cx - w / 2, cy - h / 2, z]]; for (let e = 0; e < 4; e += 1) out.push({ id: `camera-picture-n${k}e${e}`, kind: 'bar', material: 'brass', channel: 3, a: pts[e], b: pts[e + 1], thick: 0.022, alpha: up(local, SWING[1] + k * 0.5, SWING[1] + 0.5 + k * 0.5), g: 8 }); });
      return out;
    },
    labels: (local, end) => {
      const out = [
        { id: 'sharp', text: 'sharp', at: [BIG.c[0], BIG.c[1] + BIG.h / 2 + 0.3, 0], tone: 'gold', size: 'xs', alpha: up(local, 6.2, 6.8) * (1 - up(local, 16.4, 17.0)) },
        { id: 'dim', text: 'dim, blurred', at: [SMALL.c[0], SMALL.c[1] + SMALL.h / 2 + 0.3, 0], tone: 'light', size: 'xs', alpha: up(local, 6.6, 7.2) * (1 - up(local, 16.4, 17.0)) },
        { id: 'lev', text: `copies at 1/3, 1/9 …: level 20 is ${LEVELS.at(-1).toExponential(1)}, not 0`, at: [0.2, 2.2, 0], tone: 'gold', size: 'xs', alpha: up(local, 14.4, 15.0) * (1 - up(local, 21.8, 22.4)) },
        { id: 'g2', text: 'consistent ⇒ Con not provable (standard Con)', at: [0.2, 2.2, 0], tone: 'light', size: 'xs', alpha: up(local, 22.4, 23.0) * (1 - up(local, 27.2, 27.8)) },
      ];
      SELF_CASES.forEach((c, i) => out.push({ id: `c${i}`, text: `${c.consistent ? 'consistent' : 'inconsistent'}${c.consistent ? `, ${c.fidelity}` : ''}: ${c.ends}`, at: [0.2, 2.4 - i * 0.3, 0], tone: i === 1 ? 'gold' : 'light', size: 'xs', alpha: up(local, 27.8 + i * 0.5, 28.4 + i * 0.5) * end(0) }));
      return out;
    },
  },
  dark: {
    layout: (local) => {
      const spill = up(local, 16.4, 18.4);
      const out = [
        { id: 'floor', kind: 'slab', material: 'stone', channel: 1, tint: '#3a332c', pos: [0, -1.9, 0], size: [7, 0.12, 2.2], g: 300 },
        { id: 'void', kind: 'disc', material: 'stone', channel: 3, tint: '#050505', pos: [0, 1.4, -0.4], radius: 0.7, thick: 0.02, to: 1, g: 60 },
        { id: 'ring', kind: 'tubes', material: 'thread', channel: 2, tint: '#cfc4b0', paths: [Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return [0.8 * Math.cos(a), 1.4 + 0.8 * Math.sin(a), -0.35]; })], thick: 0.02, to: 1, g: 200 },
        { id: 'other', kind: 'spheres', material: 'stone', channel: 2, tint: '#d8c8b0', points: [[2.0, 1.0, 0]], radius: 0.3, to: 1, g: 60 },
        { id: 'otherb', kind: 'bar', material: 'stone', channel: 2, tint: '#9a8a78', a: [2.0, 0.65, 0], b: [2.0, -0.6, 0], thick: 0.3, to: 1, g: 80 },
        { id: 'map', kind: 'tubes', smooth: SMOOTH_THREAD, material: 'thread', channel: 2, tint: '#e2c46a', paths: [[[0.8, 1.4, -0.3], [1.4, 1.6, 0], [1.8, 1.1, 0.1]]], thick: 0.02, to: 1, g: 100 },
        // the racks: a small one of 4 cells that would need 12 to list itself; a big one of 12 that lists it
        { id: 'rackS', kind: 'tubes', material: 'iron', channel: 2, straight: true, paths: rack(-3.0, -1.3, 4, 1), thick: 0.025, from: 1, g: 160 },
        { id: 'rackB', kind: 'tubes', material: 'brass', channel: 2, straight: true, paths: rack(-0.4, -1.3, 4, 3), thick: 0.025, from: 1, g: 200 },
        { id: 'diagPlate', kind: 'slab', material: 'iron', channel: 1, pos: [2.2, 1.6, -0.1], size: [2.5, 0.5, 0.08], from: 2, g: 100 },
        { id: 'diag', kind: 'text', text: '1 0 0 1 1 0 …', font: 'mono', height: 0.26, material: 'rust', channel: 3, pos: [2.2, 1.57, 0.02], from: 2, g: 300 },
      ];
      for (let i = 0; i < NEED; i += 1) {
        const inS = i < CAP; const p = inS ? cell(-2.8, -1.1, i) : [-3.0 + (i - CAP) * 0.22 + 0.2 * spill, -1.1 - spill * (0.5 + 0.1 * (i % 3)) + (1 - spill) * 0.6, (0.6 + (i % 2 ? 0.2 : -0.2)) * spill];
        out.push({ id: `e${i}`, kind: 'slab', material: 'stone', channel: 2, tint: inS ? '#c9bda8' : '#b0623c', pos: p, size: [0.36, 0.36, 0.36], from: 1, alpha: inS ? 1 : spill, g: 12 });
        out.push({ id: `f${i}`, kind: 'slab', material: 'gold', channel: 2, pos: cell(-0.2, -1.1, i), size: [0.36, 0.36, 0.36], from: 1, alpha: up(local, 21.4 + i * 0.12, 21.8 + i * 0.12), g: 12 });
      }
      return out;
    },
    labels: (local, end) => {
      const fails = CAPS.filter((c) => !selfListFits(c)).length; const fits = CAPS.filter((c) => otherListFits(c, 3 * c)).length; const diag = TABLES.filter((t) => outside(t)).length;
      return [
        { id: 'part', text: 'states "provable"; cannot define "true" (Tarski)', at: [0, 2.5, 0], tone: 'light', size: 'xs', alpha: up(local, 11.2, 11.8) * (1 - up(local, 15.6, 16.2)) },
        { id: 'cap', text: `capacity ${CAP}: needs ${NEED} cells to list itself`, at: [-2.2, 0.2, 0.4], tone: 'ember', size: 'xs', alpha: up(local, 17.0, 17.6) * end(0) },
        { id: 'big', text: `a rack of ${NEED} lists it`, at: [0.6, 0.65, 0.4], tone: 'gold', size: 'xs', alpha: up(local, 22.0, 22.6) * end(0) },
        { id: 'sum', text: `24 capacities: ${fails} too small for themselves, ${fits} listed by a 3× rack`, at: [0, 2.5, 0], tone: 'light', size: 'xs', alpha: up(local, 22.6, 23.2) * (1 - up(local, 26.2, 26.8)) },
        { id: 'dg', text: `diagonal: outside all ${diag} tables`, at: [2.2, 2.1, 0], tone: 'ember', size: 'xs', alpha: up(local, 22.0, 22.6) * end(0) },
      ];
    },
  },
  thermometer: {
    layout: (local) => {
      const dip = ease(up(local, ...DIP)); const frac = (CUP.tt + (READ - CUP.tt) * up(local, DIP[1], DIP[1] + 2.0)) / 100; const fold = ease(up(local, 21.4, 23.4));
      return [
        { id: 'table', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.95, 0], size: [6.6, 0.2, 2.0], g: 300 },
        ...cupOf(CUPP),
        { id: 'water', kind: 'water', material: 'water', channel: 2, pos: [CUPP[0], CUPP[1] + 0.2, CUPP[2]], radius: 0.44, g: 60 },
        { id: 'steam', kind: 'cloud', material: 'smoke', body: false, to: 1, g: 300, k: 0.5, points: (j) => [CUPP[0] + (hash(j, 1) - 0.5) * 0.7, CUPP[1] + 0.4 + hash(j, 2) * 1.0, CUPP[2] + (hash(j, 3) - 0.5) * 0.5] },
        { id: 'tube', kind: 'bar', material: 'glass', channel: 2, a: [CUPP[0] + 0.15, 1.2 - 1.0 * dip, CUPP[2] + 0.05], b: [CUPP[0] + 0.15, -0.4 - 1.0 * dip, CUPP[2] + 0.05], thick: 0.06, g: 60 },
        { id: 'mercury', kind: 'spheres', material: 'mercury', channel: 3, points: column(frac, -0.35 - 1.0 * dip), radius: 0.04, g: 80 },
        { id: 'ruler', kind: 'slab', material: 'brass', channel: 2, pos: [1.6, -1.72, 0.2], size: [3.0, 0.08, 0.3], g: 100 },
        { id: 'rod', kind: 'bar', material: 'iron', channel: 2, a: [0.6, -1.62, 0.2], b: [0.6 + 2.0 * Math.cos(Math.PI * fold), -1.62 + 0.5 * Math.sin(Math.PI * fold), 0.2 - 0.9 * Math.sin((Math.PI * fold) / 2)], thick: 0.05, g: 80 },
        { id: 'rack', kind: 'slab', material: 'iron', channel: 1, pos: [1.6, 0.9, -0.2], size: [3.0, 1.5, 0.08], from: 1, g: 200 },
      ];
    },
    labels: (local, end) => {
      const ok = CUPS.filter((c) => Math.abs(correctReading(c, mixReading(c)) - c.tw) < 1e-9).length;
      return [
        { id: 'before', text: `water ${fmt(CUP.tw)}° · thermometer ${fmt(CUP.tt)}°`, at: [CUPP[0], 1.55, 0.3], tone: 'light', size: 'xs', alpha: up(local, 5.8, 6.4) * (1 - up(local, 20.8, 21.4)) },
        { id: 'read', text: `reads ${fmt(READ)}°`, at: [CUPP[0] + 1.0, 0.0, 0.4], tone: 'ember', size: 'xs', alpha: up(local, 8.2, 8.8) * end(0) },
        { id: 'corr', text: `corrected: ${fmt(BACK)}° (${ok} of 24 cups exact)`, at: [CUPP[0] + 0.6, 1.2, 0.4], tone: 'gold', size: 'xs', alpha: up(local, 11.2, 11.8) * (1 - up(local, 20.8, 21.4)) },
        { id: 'heis', text: 'Heisenberg: a bound on states, a metaphor here', at: [0, 2.3, 0], tone: 'dim', size: 'xs', alpha: up(local, 16.4, 17.0) * (1 - up(local, 20.8, 21.4)) },
        { id: 'rodl', text: 'the rod reads its own length', at: [1.6, -1.1, 0.5], tone: 'light', size: 'xs', alpha: up(local, 22.8, 23.4) * end(0) },
        { id: 'tab1', text: `thermometer: ${ok} corrections`, at: [1.6, 1.25, 0], tone: 'gold', size: 'xs', alpha: up(local, 26.8, 27.4) * end(0) },
        { id: 'tab2', text: 'diagonal row: no correction', at: [1.6, 0.6, 0], tone: 'ember', size: 'xs', alpha: up(local, 27.4, 28.0) * end(0) },
      ];
    },
  },
};
function rack(x0, y0, cols, rows) { const s = 0.48; const out = []; for (let i = 0; i <= cols; i += 1) out.push([[x0 + i * s, y0, 0], [x0 + i * s, y0 + rows * s, 0]]); for (let j = 0; j <= rows; j += 1) out.push([[x0, y0 + j * s, 0], [x0 + cols * s, y0 + j * s, 0]]); return out; }

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Gödel\'s incompleteness theorems; Löb\'s theorem; Camera obscura, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/G%C3%B6del%27s_incompleteness_theorems',
  note: 'A deep dive of episode 13. The chapter\'s argument is told in our own words, and its psychology is marked as metaphor. The nested copies, the racks, the diagonal rows and the heat balance of the cup (water 4.18, glass and mercury 0.8 J/g·K, our own figures) are computed.',
});

export const PROOFS = Object.freeze({
  'mirror.nested': P('a picture that holds itself at a third: its 20 nested copies shrink by a third each time, are never 0, and together cover less than half the picture', () => {
    let cases = 0;
    for (let k = 0; k < LEVELS.length; k += 1) { cases += 1; if (!(LEVELS[k] > 0) || (k && Math.abs(LEVELS[k] * 3 - LEVELS[k - 1]) > 1e-12)) return fail(cases, `level ${k}`); }
    if (!(LEVELS.reduce((a, b) => a + b, 0) < 0.5)) return fail(cases, 'sum');
    return { ok: true, cases };
  }),
  'mirror.cases': P('the chapter\'s three cases (consistent below the critical point, consistent past it, inconsistent) each end in incompleteness, and only the second uses the Gödel metaphor', () => {
    let cases = 0;
    for (const c of SELF_CASES) { cases += 1; if (c.ends !== 'incomplete' || (/Gödel/.test(c.why) !== (c.fidelity === 'high'))) return fail(cases, c.fidelity); }
    return { ok: true, cases };
  }, { cases: 3, domain: 'consistent with low fidelity, consistent with high fidelity, inconsistent' }),
  'mirror.capacity': P('for capacities 1 to 24 a rack cannot list itself (3c cells needed) while a rack three times larger lists it; and for 24 tables of size 1 to 24 the flipped diagonal is in none', () => {
    let cases = 0;
    for (const c of CAPS) { cases += 1; if (selfListFits(c) || !otherListFits(c, 3 * c)) return fail(cases, `capacity ${c}`); }
    for (const t of TABLES) { cases += 1; if (!outside(t)) return fail(cases, `table ${t.length}`); }
    return { ok: true, cases };
  }),
  'mirror.thermo': P('for 24 cups the heat balance gives the reading, and the correction recovers the water\'s own heat exactly; a table patched with its diagonal 24 times has a new diagonal outside it each time', () => {
    let cases = 0;
    for (const c of CUPS) { cases += 1; const r = mixReading(c); if (!(r < c.tw && r > c.tt) || Math.abs(correctReading(c, r) - c.tw) > 1e-9) return fail(cases, JSON.stringify(c)); }
    let t = tableOf(4, 30, 9); for (let k = 0; k < 24; k += 1) { cases += 1; if (!outside(t)) return fail(cases, `patch ${k}`); t = patch(t); }
    return { ok: true, cases };
  }),
});

export const ANCHORS = Object.freeze({ domain: 'Heat and shade', anchors: Object.freeze([
  Object.freeze({ noun: 'thermometer', shares: 'its own heat changes the heat it measures' }),
  Object.freeze({ noun: 'shadow', shares: 'a dark patch where the light source itself stands in the way' }),
  Object.freeze({ noun: 'cup', shares: 'holds a fixed amount and no more' }),
]) });

export const CAST = Object.freeze([
  part('the self-image', 'mirror', 'glass', 'camera', 'a system turned to represent its own structure', 'a mirror swung to show a camera obscura its own front wall', 'mirror.nested',
    'a plaque says metaphor, not theorem: the dark spot is optics and the dim chamber is weakness, not impossibility'),
  part('the blind spot', 'shadow', 'shadow', 'camera', 'what a self-representation leaves out about itself', 'the pinhole showing as a dark spot that never shrinks to nothing', 'mirror.cases',
    'a blind spot is optical; the theorem\'s limit is logical and holds for every consistent system strong enough'),
  part('a capacity limit', 'cage', 'iron', 'dark', 'a mind too small to understand itself, as a giraffe\'s', 'a rack of four cells that would need twelve to list itself', 'mirror.capacity',
    'the giraffe\'s limit is capacity, lifted by a bigger rack; the diagonal is drawn in another material because no rack lifts it'),
  part('the observer\'s disturbance', 'thermometer', 'mercury', 'thermometer', 'measuring changes what is measured, yet can be corrected', 'a cold thermometer cooling the hot cup it reads', 'mirror.thermo',
    'physical disturbance has a correction table; the logical limits have none, so the metaphor understates them'),
]);

// What holds it all up (ep13-stand-k.js): thin iron stilts under the two chambers down into the hill, two posts from the
// small chamber's roof to the plaque, posts under the ring, the other figure, the racks and the diagonal plate, legs under the
// correction board, and a thin stand whose arm carries the thermometer into the cup (its rod no taller than the arm); each on the channel and timing of what
// it holds.
const HILL = (x) => -1.6 + 0.05 * (x - 0.4) - 0.005;
const DARK_FLOOR = -1.835; const TABLE_TOP = -1.845;
const stilts = (id, p) => { const { lo, hi } = bounds(p); return [[lo[0] + 0.15, -0.6], [hi[0] - 0.15, -0.6], [lo[0] + 0.15, 0.6], [hi[0] - 0.15, 0.6]].map(([x, z], k) => rod(`${id}-stilt${k}`, [x, lo[1] + 0.004, z], p, { floorY: HILL(x), thick: 0.03 })); };
const rackLegs = (id, x0, cols, p) => [x0 + 0.05, x0 + cols * 0.48 - 0.05].map((x, k) => rod(`${id}-leg${k}`, [x, -1.32, 0], p, { floorY: DARK_FLOOR }));
const STOOD = {
  camera: stood(SETS.camera, (ps) => holdUp(ps, {
    bigfloor: (p) => stilts('camera-big', p),
    smallfloor: (p) => stilts('camera-small', p),
    plaque: (p) => [1.5, 2.7].map((x, k) => upright(`camera-plaque-post${k}`, x, 0.1, bounds(p).lo[1], 0.062, p)),
  })),
  dark: stood(SETS.dark, (ps) => holdUp(ps, {
    void: (p) => [rod('dark-void-post', [0, 0.7, -0.37], p, { floorY: DARK_FLOOR })],
    otherb: (p) => [-0.29, 0.29].map((dx, k) => rod(`dark-other-leg${k}`, [2.0 + dx, bounds(p).lo[1] + 0.004, 0], p, { floorY: DARK_FLOOR })),
    rackS: (p) => rackLegs('dark-rackS', -3.0, 4, p),
    rackB: (p) => rackLegs('dark-rackB', -0.4, 4, p),
    diagPlate: (p) => [1.75, 3.3].map((x, k) => rod(`dark-diag-post${k}`, [x, bounds(p).lo[1] + 0.004, -0.1], p, { floorY: DARK_FLOOR })),
  })),
  thermometer: stood(SETS.thermometer, (ps) => holdUp(ps, {
    tube: (p) => [upright('thermometer-stand-post', -2.05, 0.25, p.a[1] + 0.05, TABLE_TOP, p, { thick: 0.025 }),
      { id: 'thermometer-stand-arm', kind: 'bar', material: 'iron', tint: '#4a4440', channel: p.channel, grains: false, a: [-2.05, p.a[1] - 0.05, 0.25], b: [p.a[0] - 0.06, p.a[1] - 0.05, p.a[2]], thick: 0.022 }],
    rack: (p) => [0.4, 2.8].map((x, k) => upright(`thermometer-board-leg${k}`, x, -0.2, bounds(p).lo[1], TABLE_TOP, p)),
  })),
};

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: STOOD, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  camera: { text: "our model: nested copies", up: 0.86 },
  dark: "our toy racks and diagonal rows",
  thermometer: "our figures for the cup's heat",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
