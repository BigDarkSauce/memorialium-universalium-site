/**
 * Episode 2, deep dive 6: "Two true readings" (plan s1.dv16, docs/rebuild/geb-study/coverage/s1.json; Chapter II, active
 * and passive meaning, double-entendre, formal systems and reality, in our words). It branches from the second reading.
 * A river in sand carves a new branch after rain beside a stone canal whose water presses on a wall carved --p--p--p--q;
 * only when a hand cuts a new lock (a rule added on purpose) does water pass. Beads on a wire turn between two lamps and
 * cast two shadows, each wall reading the same string truly, and both false together for a false string. Snow falls on
 * velvet; under a lens one flake grows arm by arm by a fixed rule, others by a rule with a choice, while a brass register
 * clicks sums. Every theorem, reading, crystal and total is computed (js/core/geb/pq-dives-cinema.js).
 */
import { withModels } from '../dive-kit.js';
import { span } from '../../core/cinema/timeline.js';
import { string, parse, isTheorem, theorems, interpret } from '../../core/geb/pq.js';
import { extended, chainParse, chainTrue, READINGS, agreement, crystal, sixfold, register } from '../../core/geb/pq-dives-cinema.js';
import { makeDive, indexOf, part, P, fail, FLOOR } from '../dive-kit.js';
import { boxPoint } from './ep02-signs.js';

// phone: what a 390 px phone shows at this key ({ look, span }, docs/MAKING-OBJECTS.md "On a phone"); desktop ignores it
const V = (at, pos, look, s = 6.0, phone = null) => ({ at, pos, look, span: s, ...(phone ? { phone } : {}) });
const PH = (look, span) => ({ look, span });
const PH_SAND = PH([-0.4, -1.4, 0.4], 4.8); const PH_SEAL = PH([1.0, -1.3, -1.2], 2.8); const PH_LOCK = PH([1.0, -1.0, -1.6], 3.0);
const PH_WIRE = PH([-0.9, 0.4, -1.0], 5.2); const PH_SNOW = PH([0.3, -0.3, 0.5], 5.0); const PH_REG = PH([0.75, -0.3, 0.5], 3.9); const PH_WILD = PH([0.1, -0.5, 0.5], 5.0);
const up = (local, a, b) => span(local, a, b);
const lit = (local, a, b, c = Infinity, d = Infinity) => up(local, a, b) * (1 - up(local, c, d));

// ---- computed --------------------------------------------------------------------------------------------------------
const OLD12 = theorems(5); // every theorem of the pq-system up to 12 marks (z <= 5)
const NEW = extended(22); const NEW_ONLY = NEW.filter((s) => chainParse(s).parts.length > 2);
const WISH = '--p--p--p--q'; const PASSES = '--p--p--p--q--------';
const FIVE = ['plus', 'taken', 'powers', 'coins', 'atMost'];
const SHARES = Object.fromEntries(FIVE.map((k) => [k, agreement(READINGS[k], 6)]));
const FLAKE = [3, 6, 9, 12].map((n) => crystal(n)); const WILD = [3, 7, 11].map((s) => crystal(9, s));

// ---- canal ---------------------------------------------------------------------------------------------------------
const RIVER = (t) => [-1.7 + 0.55 * Math.sin(t * 3.1), FLOOR + 0.04, 1.6 - 3.6 * t];
const BRANCH = (t) => [-1.55 + 0.4 * Math.sin(1.1) + 1.0 * t * t, FLOOR + 0.04, 0.1 - 1.4 * t];
const along = (f, w) => (j, c) => { const t = (j * 0.618034) % 1; const p = f(t); const s = (((j * 0.754878) % 1) - 0.5) * w; return [p[0] + s, p[1] + 0.03 * Math.sin(j), p[2] + s * 0.3]; };
const CX0 = 0.35; const CX1 = 1.65; const WALL_Z = -1.3;
const canalWater = (level, zFar) => (j) => { const [x, y, z] = boxPoint(j, [CX0 + 0.1, CX1 - 0.1], [0, 1], [zFar, 1.5]); return [x, FLOOR + 0.05 + level * y, z]; };

// ---- wire ------------------------------------------------------------------------------------------------------------
const turnAt = (local) => 0.35 * local;
const wirePoints = (s, turn) => [...s].map((c, i) => { const a = i * 0.52 + turn; const r = 0.62; return { c, p: [r * Math.cos(a), -0.75 + i * 0.12, r * Math.sin(a)] }; });
const WL = -2.0; const WB = -2.0; const TABLE_TOP = -0.88; // the turntable's top: the coil of wire stands on it
/** A lamp on a stand: a turned foot on the floor, a post, the glowing ball on top. */
const lampOn = (id, p, r) => [
  { id, kind: 'spheres', material: 'brass', channel: 3, points: [p], radius: r, g: 40 },
  { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, a: [p[0], FLOOR, p[2]], b: [p[0], p[1] - r * 0.8, p[2]], thick: 0.04, g: 60 },
  { id: `${id}-foot`, kind: 'lathe', material: 'iron', channel: 1, pos: [p[0], FLOOR, p[2]], profile: [[0, 0], [0.2, 0], [0.2, 0.03], [0.06, 0.08], [0, 0.08]], g: 40 },
];
const shadowOn = (pts, wall) => (j, cnt) => { const u = (j / cnt) * (pts.length - 1); const i = Math.floor(u); const f = u - i; const a = pts[i].p; const b = pts[Math.min(pts.length - 1, i + 1)].p; const p = a.map((v, d) => v + (b[d] - v) * f); return wall === 'left' ? [WL + 0.08, p[1] * 1.1 + 0.1, p[2] * 1.3] : [p[0] * 1.3, p[1] * 1.1 + 0.1, WB + 0.08]; };

// ---- snow ------------------------------------------------------------------------------------------------------------
const cellXY = (k, s, cx, cy, z) => { const [q, r] = k.split(',').map(Number); return [cx + s * (q + r / 2), cy + s * (r * Math.sqrt(3) / 2), z]; };
const SUMS = [[1, 1], [2, 3], [7, 5], [9, 9]];
const VELVET = -0.91; // flakes lie on the velvet's face (the cloth is at z -1, 0.1 thick)

export const PLAY = Object.freeze({
  id: 'ep02d6',
  title: 'Two true readings',
  scenes: [
    {
      id: 'canal', dur: 37, title: 'River and canal',
      beats: [
        { at: 0.4, say: 'In a language, learning a word lets you make new sentences.' },
        { at: 5.6, say: 'Meaning is active there: like a river after rain, new branches form.', concept: 'active meaning' },
        { at: 10.8, say: 'A formal system\'s theorems are fixed by its rules in advance.' },
        { at: 16.0, say: 'Wish --p--p--p--q were a theorem? It is not even well-formed.' },
        { at: 21.2, say: 'Rules make theorems, theorems make meanings; meanings never make theorems.', concept: 'passive meaning' },
        { at: 26.4, say: 'A designer may cut a new lock: add a rule, make a new system.' },
        { at: 31.6, say: 'Then --p--p--p--q-------- passes; and its meaning is passive again.' },
      ],
      camera: [V(3, [0, 3.6, 6.4], [0, -1.2, 0], 6.0, PH_SAND), V(12, [0.4, 3.2, 6.0], [0, -1.3, 0], 5.6, PH_SAND), V(19, [1.0, 0.6, 3.6], [1.0, -1.2, -1.2], 3.4, PH_SEAL), V(30, [1.0, 1.2, 4.0], [1.0, -1.1, -1.3], 3.6, PH_LOCK), V(37, [0.2, 2.6, 6.2], [0.2, -1.2, -0.3], 5.6, PH_SAND)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.6 }, { at: 5.6, dur: 1.6, lift: 0.4 }, { at: 11.0, dur: 1.4, lift: 0.3 }, { at: 27.0, dur: 1.6, lift: 0.4 }],
    },
    {
      id: 'wire', dur: 36, title: 'Two shadows',
      beats: [
        { at: 0.4, say: 'Read p as equals and q as taken from: a second reading.' },
        { at: 5.6, say: '--p---q----- then says 2 equals 3 taken from 5: true.', concept: 'double-entendre' },
        { at: 10.8, say: 'Every theorem casts true shadows on both walls; a false string, false on both.' },
        { at: 16.0, say: 'So asking which reading is the meaning is silly: both are faithful.' },
        { at: 21.2, say: 'Additions and subtractions are isomorphic, so one system mirrors both.' },
        { at: 26.4, say: 'A third lamp, "at most", lights theorems true, and some non-theorems too.' },
        { at: 31.4, say: 'Double meaning returns with Gödel: strings about numbers, and about strings.' },
      ],
      camera: [V(3, [2.2, 0.9, 5.0], [-0.8, 0.3, -0.8], 4.6, PH_WIRE), V(14, [3.0, 1.1, 4.0], [-0.8, 0.3, -0.8], 4.6, PH_WIRE), V(25, [1.8, 1.4, 5.0], [-0.6, 0.0, -0.6], 5.0, PH_WIRE), V(36, [2.2, 0.9, 5.0], [-0.8, 0.2, -0.8], 4.8, PH_WIRE)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 11.6, dur: 1.4, lift: 0.3 }, { at: 16.6, dur: 1.4, lift: 0.3 }, { at: 26.6, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'snow', dur: 37, title: 'Snow on velvet',
      beats: [
        { at: 0.4, say: 'The pq-system mirrors addition, yet the two are independent.' },
        { at: 5.6, say: 'One plus one is two whether or not anyone derives -p-q--.' },
        { at: 10.8, say: 'We learn that adding can be imitated by marks, as a register\'s gears do.' },
        { at: 16.0, say: 'Picture the universe as a formal system: particles, laws, one first moment.' },
        { at: 21.2, say: 'A flake grows by a fixed rule; with a branching choice, many flakes.' },
        { at: 26.4, say: 'Whether nature is deterministic is open; the picture is only theoretical.' },
        { at: 31.6, say: 'In mathematics, trust a theorem\'s reading only once the match is proved.' },
      ],
      camera: [V(3, [0, 0.4, 7.4], [0, 0.0, 0], 5.0, PH_SNOW), V(14, [0, 0.6, 5.4], [0, 0.5, 0], 3.2, PH_REG), V(24, [0, 0.1, 6.8], [0, -0.3, 0], 4.6, PH_WILD), V(37, [0.3, 0.4, 7.4], [0, 0.0, 0], 5.0, PH_SNOW)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.6 }, { at: 6.0, dur: 1.2, lift: 0.3 }, { at: 11.0, dur: 1.2, lift: 0.3 }, { at: 16.0, dur: 1.2, lift: 0.3 }, { at: 21.4, dur: 1.4, lift: 0.3 }],
    },
  ],
});

const SETS = {
  canal: {
    layout: () => [
      { id: 'sand', kind: 'cloud', material: 'sand', body: false, g: 1000, k: 0.7, points: (j) => boxPoint(j, [-2.9, 0.1], [FLOOR + 0.01, FLOOR + 0.06], [-2.0, 1.8]) },
      { id: 'pool', kind: 'water', material: 'water', channel: 1, pos: [-1.6, FLOOR + 0.03, 1.45], radius: 0.75, ripple: [-1.6, 1.45, 6.0, 0.6], g: 200 },
      { id: 'river', kind: 'cloud', material: 'water', body: false, g: 700, k: 1.1, points: along(RIVER, 0.35) },
      { id: 'branch', kind: 'cloud', material: 'water', body: false, from: 1, g: 400, k: 1.1, points: along(BRANCH, 0.25) },
      { id: 'rain', kind: 'cloud', material: 'water', body: false, from: 1, to: 2, g: 600, k: 0.9, points: (j) => boxPoint(j, [-2.8, -0.4], [FLOOR + 0.2, 2.2], [-1.6, 1.4]) },
      { id: 'clouds', kind: 'cloud', material: 'smoke', body: false, g: 700, k: 0.5, points: (j) => boxPoint(j, [-2.9, -0.2], [2.2, 2.7], [-1.8, 1.0]) },
      { id: 'wallL', kind: 'slab', material: 'stone', channel: 1, pos: [CX0, FLOOR + 0.3, 0], size: [0.16, 0.6, 3.6], g: 200 },
      { id: 'wallR', kind: 'slab', material: 'stone', channel: 1, pos: [CX1, FLOOR + 0.3, 0], size: [0.16, 0.6, 3.6], g: 200 },
      { id: 'lock0', kind: 'slab', material: 'iron', channel: 2, pos: [1.0, FLOOR + 0.3, 0.6], size: [1.15, 0.5, 0.06], g: 100 },
      { id: 'water0', kind: 'cloud', material: 'water', body: false, to: 2, g: 500, k: 1.0, points: canalWater(0.15, WALL_Z + 0.1) },
      { id: 'water1', kind: 'cloud', material: 'water', body: false, from: 2, to: 3, g: 700, k: 1.0, points: canalWater(0.45, WALL_Z + 0.1) },
      { id: 'seal', kind: 'slab', material: 'stone', channel: 1, tint: '#6a645c', pos: [1.0, FLOOR + 0.45, WALL_Z], size: [CX1 - CX0 - 0.17, 0.9, 0.2], to: 3, g: 240 },
      { id: 'sealT', kind: 'text', text: WISH, font: 'mono', height: 0.13, material: 'chalk', channel: 3, pos: [1.0, FLOOR + 0.5, WALL_Z + 0.23], to: 3, g: 360 },
      { id: 'gate', kind: 'slab', material: 'iron', channel: 2, pos: [1.0, FLOOR + 0.25, WALL_Z], size: [1.15, 0.4, 0.06], from: 3, g: 100 },
      { id: 'plaque', kind: 'slab', material: 'stone', channel: 1, pos: [1.0, FLOOR + 0.63, WALL_Z - 0.6], size: [2.4, 1.26, 0.1], from: 3, g: 240 }, // a stone standing past the canal's end
      { id: 'plaqueT', kind: 'text', text: PASSES, font: 'mono', height: 0.17, material: 'gold', channel: 3, pos: [1.0, FLOOR + 1.03, WALL_Z - 0.48], from: 3, g: 500 },
      { id: 'chisel', kind: 'bar', material: 'iron', channel: 3, a: [2.0, FLOOR + 1.4, WALL_Z + 0.4], b: [1.55, FLOOR + 0.6, WALL_Z + 0.1], thick: 0.04, from: 3, g: 60 },
      { id: 'water2', kind: 'cloud', material: 'water', body: false, from: 3, g: 800, k: 1.0, points: canalWater(0.2, -2.0) },
    ],
    labels: (local, end) => [
      { id: 'twelve', text: `all ${OLD12.length} theorems up to 12 marks: one p each`, at: [1.0, 0.2, 0.4], tone: 'light', size: 'xs', alpha: lit(local, 11.6, 12.2, 15.6, 16.2) },
      { id: 'wf', text: 'three p\'s, nothing after q: no shape, no meaning', at: [1.0, 0.2, 0.4], tone: 'ember', size: 'xs', alpha: lit(local, 16.6, 17.2, 26.0, 26.6) },
      { id: 'rule', text: 'new rule: from A q z and z p w q v, make A p w q v', at: [1.0, 0.45, 0.4], tone: 'gold', size: 'xs', alpha: lit(local, 28.0, 28.6, 31.2, 31.8) },
      { id: 'new', text: `${NEW_ONLY.length} new theorems up to 22 marks: every one a true sum`, at: [1.0, 0.45, 0.4], tone: 'gold', size: 'xs', alpha: end(32.0) },
    ],
  },
  wire: {
    layout: (local) => {
      const turn = turnAt(local);
      const piece = (s, from, to) => {
        const pts = wirePoints(s, turn);
        return [
          { id: `wire${from}`, kind: 'tubes', material: 'iron', channel: 2, paths: [[[pts[0].p[0], TABLE_TOP, pts[0].p[2]], ...pts.map((q) => q.p)]], thick: 0.018, from, to, g: 160 },
          { id: `beads${from}`, kind: 'spheres', material: 'glass', channel: 2, points: pts.filter((q) => q.c === '-').map((q) => q.p), radius: 0.07, from, to, g: 160 },
          { id: `pq${from}`, kind: 'spheres', material: 'brass', channel: 2, points: pts.filter((q) => q.c !== '-').map((q) => q.p), radius: 0.11, from, to, g: 60 },
          { id: `shL${from}`, kind: 'cloud', material: 'shadow', body: false, from, to, g: 500, k: 0.4, points: shadowOn(wirePoints(s, turnAt(5)), 'left') },
          { id: `shB${from}`, kind: 'cloud', material: 'shadow', body: false, from, to, g: 500, k: 0.4, points: shadowOn(wirePoints(s, turnAt(5)), 'back') },
        ];
      };
      const reading = (id, text, wall, tone, from, to) => (wall === 'left'
        ? { id, kind: 'text', text, font: 'serif', height: 0.34, material: tone, ...(tone === 'iron' ? { tint: '#1c140e' } : {}), channel: 3, pos: [WL + 0.2, 1.3, 0], rot: [0, Math.PI / 2, 0], from, to, g: 400 }
        : { id, kind: 'text', text, font: 'serif', height: 0.34, material: tone, ...(tone === 'iron' ? { tint: '#1c140e' } : {}), channel: 3, pos: [-0.45, 1.3, WB + 0.2], from, to, g: 400 });
      return [
        { id: 'room-wallL', kind: 'slab', material: 'stone', channel: 1, tint: '#5e5850', pos: [WL, (FLOOR + 1.8) / 2, 0], size: [0.1, 1.8 - FLOOR, 4.0], g: 400 },
        { id: 'room-wallB', kind: 'slab', material: 'stone', channel: 1, tint: '#5e5850', pos: [0.025, (FLOOR + 1.8) / 2, WB], size: [3.95, 1.8 - FLOOR, 0.1], g: 400 },
        { id: 'table', kind: 'disc', material: 'brass', channel: 1, tint: '#6a4a22', pos: [0, -0.92, 0], radius: 0.85, thick: 0.08, rot: [Math.PI / 2, 0, 0], g: 160 },
        { id: 'leg', kind: 'bar', material: 'brass', channel: 1, a: [0, FLOOR, 0], b: [0, -0.92, 0], thick: 0.06, g: 50 },
        ...lampOn('lampA', [1.6, 0.2, 0], 0.16), ...lampOn('lampB', [0, 0.2, 2.4], 0.16),
        { id: 'glowA', kind: 'cloud', material: 'light', body: false, g: 160, k: 1.5, points: (j) => { const a = j * 2.4; const r = 0.22 * ((j * 0.618) % 1); return [1.6 + r * Math.cos(a), 0.2 + r * Math.sin(a), 0.1 * Math.sin(j)]; } },
        { id: 'glowB', kind: 'cloud', material: 'light', body: false, g: 160, k: 1.5, points: (j) => { const a = j * 2.4; const r = 0.22 * ((j * 0.618) % 1); return [r * Math.cos(a), 0.2 + r * Math.sin(a), 2.4 + 0.1 * Math.sin(j)]; } },
        ...piece('--p---q-----', 0, 1), ...piece('--p--q-', 1, 2), ...piece('--p---q-----', 2, Infinity),
        reading('rA0', '2 plus 3 equals 5', 'left', 'gold', 0, 1), reading('rB0', '2 equals 3 taken from 5', 'back', 'gold', 0, 1),
        reading('rA1', '2 plus 2 equals 1', 'left', 'rust', 1, 2), reading('rB1', '2 equals 2 taken from 1', 'back', 'rust', 1, 2),
        reading('rA2', '2 plus 3 equals 5', 'left', 'gold', 2, Infinity), reading('rB2', '2 equals 3 taken from 5', 'back', 'gold', 2, Infinity),
        { id: 'lampC', kind: 'spheres', material: 'brass', channel: 3, points: [[0.6, 2.3, 0.6]], radius: 0.14, from: 3, g: 40 },
        // the third lamp hangs from an arm on its own post, clear of the turning wire and the words on the floor
        { id: 'lampC-post', kind: 'bar', material: 'iron', channel: 1, a: [-1.0, FLOOR, 1.2], b: [-1.0, 2.42, 1.2], thick: 0.04, from: 3, g: 60 },
        { id: 'lampC-arm', kind: 'bar', material: 'iron', channel: 1, a: [-1.0, 2.42, 1.2], b: [0.6, 2.42, 0.6], thick: 0.03, from: 3, g: 40 },
        { id: 'lampC-foot', kind: 'lathe', material: 'iron', channel: 1, pos: [-1.0, FLOOR, 1.2], profile: [[0, 0], [0.2, 0], [0.2, 0.03], [0.06, 0.08], [0, 0.08]], from: 3, g: 40 },
        { id: 'floorT', kind: 'text', text: '2 plus 2 is at most 5', font: 'serif', height: 0.22, material: 'gold', channel: 3, pos: [0.5, FLOOR + 0.13, 1.3], rot: [-Math.PI / 2, 0, 0], from: 3, g: 400 },
      ];
    },
    labels: (local, end) => [
      { id: 'n', text: `plus ${Math.round(100 * SHARES.plus.share)}%, taken from ${Math.round(100 * SHARES.taken.share)}%, powers of 2 ${Math.round(100 * SHARES.powers.share)}%, coins ${Math.round(100 * SHARES.coins.share)}%`, at: [-0.4, 2.15, -0.6], tone: 'gold', size: 'xs', alpha: lit(local, 17.4, 18.0, 26.0, 26.6) },
      { id: 'at', text: `"at most": every theorem true, but only ${Math.round(100 * SHARES.atMost.share)}% agree`, at: [-0.4, 2.15, -0.6], tone: 'ember', size: 'xs', alpha: end(27.6) },
    ],
  },
  snow: {
    layout: () => {
      const out = [
        { id: 'velvet', kind: 'slab', material: 'stone', channel: 1, tint: '#14101a', pos: [0, 0.2, -1.0], size: [5.0, 4.2, 0.1], g: 300 },
        { id: 'snow', kind: 'cloud', material: 'snow', body: false, g: 1100, k: 1.0, points: (j) => boxPoint(j, [-2.6, 2.6], [FLOOR + 0.1, 2.4], [-0.8, 1.2]) },
        { id: 'fog', kind: 'cloud', material: 'smoke', body: false, g: 700, k: 0.35, points: (j) => boxPoint(j, [-2.8, -1.6], [-1.6, 2.2], [-0.8, 0.6]) },
        { id: 'lens', kind: 'lens', material: 'glass', channel: 3, pos: [0, 0.55, 0.85], radius: 1.0, thick: 0.12, g: 160 },
        { id: 'lens-stand', kind: 'bar', material: 'brass', channel: 1, a: [0, FLOOR, 0.85], b: [0, -0.43, 0.85], thick: 0.05, g: 60 },
        { id: 'lens-foot', kind: 'lathe', material: 'brass', channel: 1, pos: [0, FLOOR, 0.85], profile: [[0, 0], [0.3, 0], [0.3, 0.04], [0.08, 0.1], [0, 0.1]], g: 40 },
        { id: 'box', kind: 'slab', material: 'brass', channel: 1, pos: [1.625, (FLOOR - 1.0) / 2, 0.4], size: [1.55, -1.0 - FLOOR, 0.6], g: 200 }, // the register stands on the floor
        { id: 'wheel', kind: 'gear', material: 'brass', channel: 2, pos: [1.15, -1.35, 0.76], radius: 0.28, teeth: 10, thick: 0.08, g: 80 },
        { id: 'wheel-axle', kind: 'bar', material: 'iron', channel: 2, a: [1.15, -1.35, 0.7], b: [1.15, -1.35, 0.84], thick: 0.04, g: 20 },
      ];
      FLAKE.forEach((f, k) => out.push({ id: `flake${k}`, kind: 'spheres', material: 'ice', channel: 2, points: [...f.keys()].map((c) => cellXY(c, 0.07, 0, 0.55, VELVET)), radius: 0.04, from: k + 1, to: k + 2 < 5 ? k + 2 : Infinity, g: 600 }));
      WILD.forEach((f, k) => out.push({ id: `wild${k}`, kind: 'spheres', material: 'ice', channel: 2, points: [...f.keys()].map((c) => cellXY(c, 0.035, -1.75 + 0.95 * k, -1.25, VELVET)), radius: 0.02, from: 4, g: 200 }));
      SUMS.forEach(([a, b], k) => out.push({ id: `sum${k}`, kind: 'text', overlaps: 'each sum fades out as the next one is written', text: `${a}+${b}=${register(a, b)}`, font: 'mono', height: 0.22, material: 'iron', channel: 3, pos: [1.85, -1.28, 0.83], from: k, to: k + 1 < SUMS.length ? k + 1 : Infinity, g: 300 }));
      return out;
    },
    labels: (local, end) => [
      { id: 'reg', text: '100 sums: register and theorem list agree', at: [1.6, -0.75, 0.5], tone: 'gold', size: 'xs', alpha: lit(local, 11.6, 12.2, 16.0, 16.6) },
      { id: 'det', text: `fixed rule: the same six-fold flake every time (${FLAKE[3].size} cells)`, at: [0, 1.95, 0.5], tone: 'light', size: 'xs', alpha: lit(local, 16.4, 17.0, 21.0, 21.6) },
      { id: 'rnd', text: '20 coin-tossing seeds: 20 different flakes', at: [0, -0.7, 0.8], tone: 'gold', size: 'xs', alpha: lit(local, 22.6, 23.2, 31.2, 31.8) },
      { id: 'fog', text: 'unchecked', at: [-2.2, 0.4, 0.2], tone: 'dim', size: 'xs', alpha: end(27.0) },
    ],
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Isomorphism; Snowflake; Determinism, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Snowflake',
  note: 'A deep dive of episode 2 (Chapter II, in our words). The added rule, the crystal automaton and the register are our own models, labelled as such; every theorem, reading and count is computed.',
});

export const PROOFS = Object.freeze({
  'pq.canal': P('no theorem of the pq-system up to 12 marks has two p\'s; with the added rule every new theorem up to 22 marks is a true sum, --p--p--p--q-------- is among them and --p--p--p--q is not', () => {
    let cases = 0;
    for (const s of OLD12) { cases += 1; if (s.split('p').length !== 2 || !isTheorem(s)) return fail(cases, s); }
    for (const s of NEW_ONLY) { cases += 1; if (!chainTrue(s)) return fail(cases, s); }
    if (!NEW.includes(PASSES) || NEW.includes(WISH)) return fail(cases, 'the lock');
    return { ok: true, cases };
  }),
  'pq.shadows': P('on all 216 strings with groups up to 6, the readings plus, taken from, powers of two and coins are true exactly for the theorems, while "at most" is true for every theorem and for some non-theorems too', () => {
    let cases = 0; let extra = 0;
    for (let x = 1; x <= 6; x += 1) for (let y = 1; y <= 6; y += 1) for (let z = 1; z <= 6; z += 1) {
      cases += 1; const th = isTheorem(string(x, y, z));
      for (const k of ['plus', 'taken', 'powers', 'coins']) if (READINGS[k].truth(x, y, z) !== th) return fail(cases, `${k} ${string(x, y, z)}`);
      if (th && !READINGS.atMost.truth(x, y, z)) return fail(cases, 'at most');
      if (!th && READINGS.atMost.truth(x, y, z)) extra += 1;
    }
    if (!extra) return fail(cases, 'at most is exact');
    return { ok: true, cases };
  }, { cases: 216, domain: 'every well-formed string with groups 1 to 6' }),
  'snow.rule': P('20 seeds: the fixed rule grows the same six-fold flake every time, while the rule with a coin grows 20 different flakes; and a digit-by-digit register agrees with the theorem list on all 100 sums up to 10 + 10', () => {
    let cases = 0; const fixed = [...crystal(12).keys()].sort().join(';'); const seen = new Set();
    for (let s = 1; s <= 20; s += 1) {
      cases += 1; const d = crystal(12); const w = crystal(12, s);
      if ([...d.keys()].sort().join(';') !== fixed || !sixfold(d)) return fail(cases, `fixed ${s}`);
      const k = [...w.keys()].sort().join(';'); if (seen.has(k) || k === fixed) return fail(cases, `seed ${s}`); seen.add(k);
    }
    for (let a = 1; a <= 10; a += 1) for (let b = 1; b <= 10; b += 1) { cases += 1; if (!isTheorem(string(a, b, register(a, b))) || interpret(string(a, b, a + b)) !== `${a} plus ${b} equals ${register(a, b)}`) return fail(cases, `${a}+${b}`); }
    return { ok: true, cases };
  }),
});

export const ANCHORS = Object.freeze({ domain: 'Water, wire and snow', anchors: Object.freeze([
  Object.freeze({ noun: 'river', shares: 'cuts new channels for itself when rain comes' }),
  Object.freeze({ noun: 'lock', shares: 'a gate that passes water only where someone built it' }),
  Object.freeze({ noun: 'wire', shares: 'one bent shape that casts different shadows from different lamps' }),
  Object.freeze({ noun: 'snowflake', shares: 'grows by local laws into a shape no one designed' }),
]) });

export const CAST = Object.freeze([
  part('active meaning', 'river', 'water', 'canal', 'learning a meaning makes new sentences possible', 'a river carving a new branch after rain', 'pq.canal',
    'rivers carve by force; language grows by rules at some level, and the picture should not suggest it is lawless'),
  part('passive meaning and an added rule', 'lock', 'stone', 'canal', 'theorems fixed by rules; only a designer adds a rule', 'a stone canal whose water passes only a lock someone cut', 'pq.canal',
    'a canal never cuts itself; adding a rule on purpose makes a new system, it is not the old one reasoning'),
  part('double-entendre', 'wire', 'iron', 'wire', 'one string, two true readings', 'one wire shape casting two true shadows on two walls', 'pq.shadows',
    'a shadow loses a dimension; each reading of a string loses nothing, and both are complete'),
  part('the universe as a formal system', 'snowflake', 'ice', 'snow', 'configurations made by fixed laws from a first one', 'a flake growing arm by arm by a fixed rule, or by a rule with a choice', 'snow.rule',
    'whether nature follows fixed rules is open, and a flake is not a statement anyone reads'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  canal: "our model: an added rule",
  snow: "our models: a crystal automaton, a register",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
