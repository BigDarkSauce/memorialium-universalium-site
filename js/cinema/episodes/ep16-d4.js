/**
 * Episode 16, deep dive 4: "Loops you can walk around" (plan s1.dv2, docs/rebuild/geb-study/coverage/s1.json). It
 * branches from the seam of the staircase and asks what such loops are made of: three glass bars that close into a
 * triangle from one place only, with water running round them; the loops of the introduction ranked by how many steps
 * they take, each step rising and the whole closing; a glass globe of nested pictures whose levels lose their top when the
 * chain closes; a six-tooth brass wheel that stands for an endless climb; and one solid casting three shadows, the
 * book's picture of its own three strands. Every height, step, key and shadow is computed (js/core/geb/escher-cinema.js).
 */
import { penrose, LOOP_STEPS, loopRises, canonRound, hasTop, LETTERS, solidOf, shadowsOf, sameShadows, leaner } from '../../core/geb/escher-cinema.js';
import { project } from '../../core/geb/strange-cinema.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { legs, rod, floated, phonedPlay } from './ep16-stand-b.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_THREAD = 'a drawn thread curves';

// ---- the bars --------------------------------------------------------------------------------------------------------
const PEN = penrose(2.6, [-1.6, -1.3, -1.0]);
const [P0, P1, P2, P3] = PEN.ends;
const CENTRE = [P0[0] + 1.6, P0[1] + 0.9, P0[2] + 1.3];
const EYE = PEN.eye(15);
const ORBIT = (a) => { const r = Math.hypot(EYE[0] - CENTRE[0], EYE[2] - CENTRE[2]); const a0 = Math.atan2(EYE[2] - CENTRE[2], EYE[0] - CENTRE[0]); return [CENTRE[0] + r * Math.cos(a0 + a), EYE[1], CENTRE[2] + r * Math.sin(a0 + a)]; };
/** A drop's place on the chain P0 -> P1 -> P2 -> P3 (u in 0..3), and the wrap from P3 back to P0. */
const chainAt = (u) => { const w = ((u % 3) + 3) % 3; const i = Math.floor(w); const f = w - i; const a = PEN.ends[i]; const b = PEN.ends[i + 1]; return a.map((x, d) => x + (b[d] - x) * f); };
const drops = (local) => Array.from({ length: 6 }, (_, k) => chainAt(k * 0.5 + Math.max(0, local - 4) * 0.32));

// ---- the ranked loops: helices that rise one step at a time and close with a seam ------------------------------------
const RANK_X = [-3.6, -1.2, 1.2, 3.4]; const RANK_R = [0.95, 0.7, 0.6, 0.45]; const RISE = 1.8; const RANK_Y = -1.2;
const helixAt = (li, s) => { const k = LOOP_STEPS[li].steps; const a = -Math.PI / 2 + (s / k) * Math.PI * 2; return [RANK_X[li] + RANK_R[li] * Math.cos(a), RANK_Y + (RISE * s) / k, RANK_R[li] * Math.sin(a) * 0.7]; };
const helixPath = (li) => Array.from({ length: 49 }, (_, i) => helixAt(li, (i / 48) * LOOP_STEPS[li].steps));
const BEAD_MAT = ['stone', 'glass', 'gold', 'brass'];

// ---- the globe -------------------------------------------------------------------------------------------------------
const DESK = Object.freeze({ id: 'desk', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.65, 0], size: [5.2, 0.2, 2.6], g: 600 });
const G = [0, -0.35, 0]; const GR = [1.15, 0.6, 0.32, 0.17];

// ---- the wheel and the climb -----------------------------------------------------------------------------------------
const WHEEL = [-2.2, 0.2, 0]; const ROUND0 = 3.5; const ROUND = 1.15;
const roundAt = (local) => Math.max(0, Math.min(18, Math.floor((local - ROUND0) / ROUND) + 1));
const climbBead = (n) => { const a = Math.PI / 2 - (canonRound(n).pitchClass / 12) * Math.PI * 2; return [1.8 + 1.1 * Math.cos(a), -1.5 + n * 0.2, 1.1 * Math.sin(a) * 0.6]; };

// ---- the solid and its three shadows ---------------------------------------------------------------------------------
const VOX = solidOf(LETTERS.U, LETTERS.I, LETTERS.M); const LEAN = (() => { let w = VOX; for (let l = leaner(w); l; l = leaner(w)) w = l; return w; })();
const C = 0.42; const ROOM = 3.0;
const voxAt = ([x, y, z]) => [(x - 2) * C, 0.6 + (2 - y) * C, (z - 2) * C];
const WALL_BACK = -ROOM; const WALL_LEFT = -ROOM; const FLOOR_SOLID = -1.6;
function shadowTiles(img, plane) {
  const out = [];
  img.forEach((row, i) => row.forEach((on, j) => {
    if (!on) return;
    if (plane === 'back') out.push([(j - 2) * C, 0.6 + (2 - i) * C, WALL_BACK + 0.12]);
    if (plane === 'left') out.push([WALL_LEFT + 0.12, 0.6 + (2 - i) * C, (j - 2) * C]);
    if (plane === 'floor') out.push([(j - 2) * C, FLOOR_SOLID + 0.1, (i - 2) * C]);
  }));
  return out;
}
// the braid starts just inside the left wall (it ran through it), keeping its far end and its two turns
const BRAID_X0 = WALL_LEFT + 0.15; const BRAID_LEN = 4.6 - BRAID_X0;
const braid = (k) => Array.from({ length: 41 }, (_, i) => { const u = i / 40; const a = u * Math.PI * 4 + (k * Math.PI * 2) / 3; return [BRAID_X0 + u * BRAID_LEN, -0.9 + 0.3 * Math.sin(a), 1.6 + 0.3 * Math.cos(a)]; });
/** Where strand k is lowest (a = 3π/2 + 2πm): rods from there to the floor pass no other strand. */
const braidFeet = (k) => [0, 1].map((m) => { const u = (1.5 * Math.PI - (k * Math.PI * 2) / 3 + 2 * Math.PI * m) / (4 * Math.PI); return [BRAID_X0 + u * BRAID_LEN, -1.2, 1.6]; });
/** The glass bars stop short of the gold joints, which hide their ends, so no bar runs into the next. */
const JOINT = 0.22;
const toward = (a, b, d) => { const L = Math.hypot(...b.map((x, i) => x - a[i])); return a.map((x, i) => x + ((b[i] - x) * d) / L); };

const VIEW = (pos, look, span = 8.6) => ({ pos, look, span });

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  bars: [[0, [-0.39, 0.41, -0.15], 7.6], [6.4, [0.46, -1.18, 0.72], 7.6], [22.8, [0.53, -1.22, 0.41], 7.6]],
  rank: [[0, [0.05, 0.98, -0.28], 9.4], [6.4, [-1.6, 0.5, 0], 7], [11.6, [-0.6, 0.5, 0], 7], [16.6, [0.4, 0.5, 0], 7], [21.8, [1.0, 0.5, 0], 7], [26.8, [-0.1, 0.5, 0], 7.2]],
  globe: [[0, [0.02, 0.45, -0.17], 6.18], [6.4, [-0.43, -0.59, 0.07], 4.42], [11.6, [0.5, 0.0, 0.1], 5.6], [17, [-0.05, -0.57, 0.09], 5.93]],
  wheel: [[0, [0.01, 1.18, -0.07], 7.6], [6.2, [0.08, 0.16, 0.02], 7.6]],
  solid: [[0, [-0.54, 1.26, -0.85], 8.4], [6.4, [-0.4, 0.14, -0.65], 8.4]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep16d4',
  title: 'Loops you can walk around',
  scenes: [
    {
      id: 'bars', dur: 30, title: 'Three glass bars',
      beats: [
        { at: 0.4, say: 'Three straight glass bars, joined end to end at right angles.' },
        { at: 5.6, say: 'From this one place they close into a triangle. Water runs round forever.' },
        { at: 11.0, say: 'Every joint is honest: each bar meets the next where it should.' },
        { at: 16.4, say: 'Step aside, and the seam opens: the last end hangs high above the first.' },
        { at: 22.0, say: 'Locally possible everywhere, globally impossible. No single patch is to blame.' },
      ],
      camera: [{ at: 3, ...VIEW([...EYE], [...CENTRE], 7.6) }, { at: 14, ...VIEW([...EYE], [...CENTRE], 7.6) }, { at: 22, ...VIEW(ORBIT(-0.55), [...CENTRE], 7.6) }, { at: 30, ...VIEW(ORBIT(-0.6), [...CENTRE], 7.6) }],
      shots: [{ at: 0.4, dur: 3.2, stagger: 0.6, lift: 0.9 }],
    },
    {
      id: 'rank', dur: 30, title: 'Loose loops and tight ones',
      beats: [
        { at: 0.4, say: 'Rank such loops by how many steps they take to come round.' },
        { at: 5.4, say: 'The monastery stair: forty-five stairs, or four flights, as you count.' },
        { at: 11.0, say: 'The waterfall: six steps, like the canon\'s six modulations.' },
        { at: 16.0, say: 'Two drawing hands: two steps. The liar pair is this case too.' },
        { at: 21.2, say: 'The gallery: one step, the tightest loop. Each step rises; the whole closes.' },
        { at: 26.4, say: 'Penrose drew the stair in 1958; Escher\'s hands date from 1948.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 2.6, 10.6], [0, -0.2, 0], 9.4) }, { at: 30, ...VIEW([0.8, 2.2, 10.2], [0, -0.2, 0], 9.4) }],
      shots: [{ at: 0.4, dur: 3.4, stagger: 0.7, lift: 0.9 }],
    },
    {
      id: 'globe', dur: 28, title: 'Levels in a globe',
      beats: [
        { at: 0.4, say: 'A glass globe on a desk holds a picture of the whole room.' },
        { at: 5.6, say: 'Inside that picture, a smaller globe; inside it, smaller still.' },
        { at: 10.8, say: 'Two levels shown invite you to count yourself as a third, more real.' },
        { at: 16.2, say: 'Now close the chain: the smallest picture shows the room again.' },
        { at: 21.6, say: 'A closed chain has no top level. Which one is real?' },
      ],
      camera: [{ at: 3, ...VIEW([0, 1.4, 8.4], [0, -0.3, 0], 6.2) }, { at: 13, ...VIEW([0.42, 0.1, 4.8], [0, -0.64, 0], 3.2) }, { at: 20, ...VIEW([0.2, 1.65, 7.6], [0, 0.15, 0], 6.0) }, { at: 28, ...VIEW([-0.4, 1.4, 8.2], [0, -0.3, 0], 6.2) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'wheel', dur: 30, title: 'A finite wheel, an endless climb',
      beats: [
        { at: 0.4, say: 'A brass wheel of six teeth: one tooth per round of the canon.' },
        { at: 5.4, say: 'Each round lifts the key a whole tone: C, D, E, F sharp…' },
        { at: 10.6, say: 'Six rounds bring back C, but an octave higher than before.' },
        { at: 16.0, say: 'The wheel is finite; the climb it stands for never ends.' },
        { at: 21.4, say: 'A loop is a finite rule for an endless process.' },
        { at: 25.8, say: 'What the wheel hides: the octaves gained on every turn.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 1.0, 9.6], [0, 0.2, 0], 7.6) }, { at: 30, ...VIEW([0.6, 2.2, 9.4], [0, 0.8, 0], 7.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'solid', dur: 34, title: 'One solid, three shadows',
      beats: [
        { at: 0.4, say: 'A solid of glass cubes, lit from three sides, casts three shadows.' },
        { at: 5.6, say: 'Front, a U. Side, an I. From above, an M. One solid.' },
        { at: 11.0, say: 'So the book: Gödel, Escher, Bach as shadows of one central idea.' },
        { at: 16.6, say: 'But shadows do not fix their solid: here is another, eleven cubes lighter.' },
        { at: 22.6, say: 'A braid runs through: each dialogue a bead, each chapter the next.' },
        { at: 28.0, say: 'A fourth wall stays blank: what no strand matches would show there.' },
      ],
      camera: [{ at: 3, ...VIEW([4.6, 2.8, 7.6], [-0.4, 0.2, -0.6], 8.4) }, { at: 17, ...VIEW([3.2, 3.8, 8.4], [-0.4, 0.2, -0.6], 8.4) }, { at: 34, ...VIEW([5.2, 2.4, 7.2], [-0.4, 0.2, -0.6], 8.4) }],
      shots: [{ at: 0.4, dur: 3.4, stagger: 0.6, lift: 0.9 }, { at: 16.6, dur: 2.0, stagger: 0.4, lift: 0.5 }],
    },
  ],
}, FRAMES));

const fadeIn = (local, a, b) => { const u = Math.min(1, Math.max(0, (local - a) / (b - a))); return u * u * (3 - 2 * u); };

const SETS = {
  bars: {
    layout: (local) => [
      { id: 'table', kind: 'disc', material: 'stone', channel: 1, pos: [CENTRE[0], P0[1] - 0.35, CENTRE[2]], radius: 2.6, thick: 0.22, rot: [Math.PI / 2, 0, 0], g: 600 },
      ...[0, 1, 2].map((k) => { const a = (k / 3) * Math.PI * 2 + 0.5; return rod(`bars-table-leg${k}`, [CENTRE[0] + 1.9 * Math.cos(a), P0[1] - 0.35 - 0.11, CENTRE[2] + 1.9 * Math.sin(a)], { channel: 1 }); }),
      { id: 'bar-x', kind: 'bar', material: 'glass', channel: 2, a: P0, b: toward(P1, P0, JOINT), thick: 0.2, g: 500 },
      { id: 'bar-z', kind: 'bar', material: 'glass', channel: 2, a: toward(P1, P2, JOINT), b: toward(P2, P1, JOINT), thick: 0.2, g: 500 },
      { id: 'bar-y', kind: 'bar', material: 'glass', channel: 2, a: toward(P2, P3, JOINT), b: P3, thick: 0.2, g: 500 },
      { id: 'post', kind: 'bar', material: 'stone', channel: 1, a: [P0[0], P0[1] - 0.35, P0[2]], b: [P0[0], P0[1] - 0.2, P0[2]], thick: 0.25, g: 60 },
      { id: 'joints', kind: 'spheres', material: 'gold', channel: 3, points: [P1, P2], radius: 0.24, g: 120 },
      { id: 'drops', kind: 'spheres', material: 'water', channel: 3, points: drops(local), radius: 0.12, g: 60 },
    ],
    labels: (local, end) => [
      { id: 'j1', text: 'joint fits', at: [P1[0], P1[1] - 0.45, P1[2]], tone: 'gold', size: 'xs', alpha: fadeIn(local, 11.2, 11.8) * end(0) },
      { id: 'j2', text: 'joint fits', at: [P2[0] + 0.35, P2[1] - 0.4, P2[2]], tone: 'gold', size: 'xs', alpha: fadeIn(local, 11.6, 12.2) * end(0) },
      { id: 'seam', text: `seam: this end stands ${PEN.L.toFixed(1)} above the first`, at: [P3[0], P3[1] + 0.5, P3[2]], tone: 'ember', size: 'xs', alpha: fadeIn(local, 17.0, 17.8) * end(0) },
      { id: 'rise', text: `rises round the circuit: 0 + 0 + ${PEN.L.toFixed(1)}, never back to 0`, at: [CENTRE[0], P0[1] - 1.0, CENTRE[2]], tone: 'light', size: 'xs', alpha: fadeIn(local, 22.4, 23.0) * end(0) },
    ],
  },
  rank: {
    layout: () => {
      const floor = { id: 'floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, RANK_Y - 0.35, 0], size: [9.6, 0.16, 2.6], g: 500 };
      const out = [floor, ...legs('rank-floor', floor, { inset: 0.5 })];
      LOOP_STEPS.forEach((l, li) => {
        // two rods from the plinth hold each coil: under its foot and under the point half a turn on
        for (const [nm, s] of [['foot', 0], ['half', l.steps / 2]]) { const q = helixAt(li, s); out.push(rod(`rank-coil${li}-${nm}`, [q[0], q[1] - 0.024, q[2]], { channel: 2 }, { floorY: RANK_Y - 0.35 + 0.08 })); }
        const pts = Array.from({ length: l.steps }, (_, s) => helixAt(li, s));
        out.push({ id: `beads${li}`, kind: 'spheres', material: BEAD_MAT[li], channel: li === 0 ? 1 : 3, points: pts, radius: li === 0 ? 0.07 : 0.15, g: li === 0 ? 450 : 120 });
        out.push({ id: `cord${li}`, kind: 'tubes', material: 'thread', channel: 2, paths: [helixPath(li)], thick: 0.025, g: 200 });
        const top = helixAt(li, l.steps); const foot = helixAt(li, 0);
        out.push({ id: `seam${li}`, kind: 'cloud', material: 'light', body: false, g: 160, points: (j, count) => { const u = j / count; return top.map((x, d) => x + (foot[d] - x) * u); } });
      });
      return out;
    },
    labels: (local, end) => LOOP_STEPS.flatMap((l, li) => {
      const at = [5.4, 11.0, 16.0, 21.2][li];
      return [
        { id: `n${li}`, text: l.name, at: [RANK_X[li] + (li === 0 ? 0.8 : 0), RANK_Y + RISE + 0.75 + (li % 2) * 0.8, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, at, at + 0.6) * end(0) },
        { id: `s${li}`, text: `${l.steps} ${l.what}${l.alt ? ` (or ${l.alt} flights)` : ''}`, at: [RANK_X[li] + (li === 0 ? 0.8 : 0), RANK_Y + RISE + 0.4 + (li % 2) * 0.8, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, at + 0.4, at + 1.0) * end(0) },
      ];
    }),
  },
  globe: {
    layout: (local) => [
      DESK, ...legs('globe-desk', DESK, { inset: 0.4 }),
      ...GR.map((r, k) => { const g = { id: `globe${k}`, kind: 'spheres', material: 'glass', channel: 2, points: [[G[0], G[1], G[2]]], radius: r, g: [700, 300, 180, 120][k] }; return k ? floated(g, 'a picture inside the glass globe, seen through it') : g; }),
      { id: 'stand', kind: 'bar', material: 'brass', channel: 3, a: [0, -1.55, 0], b: [0, G[1] - GR[0] + 0.05, 0], thick: 0.16, g: 100 },
      ...['1', '2', '3', '4'].map((n, k) => ({ id: `num${k}`, kind: 'text', text: n, font: 'serif', material: 'chalk', channel: 3, pos: [-2.1 + k * 0.5, -1.3, 1.0], rot: [-0.35, 0, 0], height: 0.34, g: 300 })),
      { id: 'close', kind: 'tubes', smooth: SMOOTH_THREAD, material: 'thread', channel: 3, paths: [[[0.1, G[1], 0.1], [0.9, G[1] + 0.9, 0.5], [2.0, -0.2, 0.6], [2.2, -1.2, 0.4], [1.0, -1.5, 0.6]]], thick: 0.03, alpha: fadeIn(local, 16.4, 17.4), g: 160 },
    ],
    labels: (local, end) => {
      const closed = local > 16.4;
      return [
        ...GR.map((r, k) => ({ id: `lv${k}`, text: `level ${k + 1}${k === 0 ? ': the globe in the room' : ': its picture'}`, at: [-1.2 - k * 0.25, G[1] + r * 0.95 - k * 0.05 + 1.0 - k * 0.35, 0], tone: k === 0 ? 'light' : 'gold', size: 'xs', alpha: fadeIn(local, 1.0 + k * 1.6, 1.6 + k * 1.6) * (1 - fadeIn(local, 15.6, 16.2)) })),
        { id: 'you', text: 'you: level 0?', at: [2.0, 1.4, 0], tone: 'ember', size: 'sm', alpha: fadeIn(local, 11.0, 11.6) * (1 - fadeIn(local, 15.6, 16.2)) },
        { id: 'open', text: `open chain of ${GR.length}: a top level exists (${hasTop(GR.length, false) ? 'yes' : 'no'})`, at: [0, 1.5, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 16.4, 17.0) * end(0) },
        { id: 'shut', text: `closed: a top level exists (${hasTop(GR.length, true) ? 'yes' : 'no'})`, at: [0, 1.15, 0], tone: closed ? 'ember' : 'light', size: 'xs', alpha: fadeIn(local, 21.8, 22.4) * end(0) },
      ];
    },
  },
  wheel: {
    layout: (local) => {
      const n = roundAt(local); const pts = Array.from({ length: Math.max(1, n + 1) }, (_, k) => climbBead(k));
      return [
        { id: 'base', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.75, 0], size: [8.0, 0.2, 2.4], g: 500 },
        { id: 'axle', kind: 'bar', material: 'iron', channel: 1, a: [WHEEL[0], -1.65, -0.3], b: [WHEEL[0], WHEEL[1], -0.3], thick: 0.07, g: 80 },
        { id: 'wheel', kind: 'gear', material: 'brass', channel: 2, pos: WHEEL, radius: 1.3, teeth: 6, angle: -(n * Math.PI) / 3 - (local > ROUND0 ? 0 : 0), thick: 0.3, g: 700 },
        { id: 'post', kind: 'bar', material: 'brass', channel: 2, a: [1.8, -1.65, 0], b: [1.8, -1.5 + 18 * 0.2 + 0.2, 0], thick: 0.04, g: 120 },
        { id: 'climb', kind: 'spheres', material: 'gold', channel: 3, points: pts, radius: 0.12, g: 400 },
      ];
    },
    labels: (local, end) => {
      const n = roundAt(local); const r = canonRound(n);
      return [
        { id: 'key', text: n ? `round ${n}: key ${r.key}` : 'round 0: key C', at: [WHEEL[0], WHEEL[1] + 1.8, 0], tone: 'gold', size: 'md', alpha: end(3.0) },
        { id: 'up', text: `${r.semitones} semitones up · ${r.octaves} octave${r.octaves === 1 ? '' : 's'} gained`, at: [WHEEL[0], WHEEL[1] - 1.75, 0.4], tone: 'light', size: 'xs', alpha: end(5.6) },
        { id: 'top', text: 'the run: same keys, ever higher', at: [1.8, -1.5 + 18 * 0.2 + 0.6, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 16.2, 16.8) * end(0) },
      ];
    },
  },
  solid: {
    layout: (local) => {
      const flick = 0.55 + 0.45 * (0.5 + 0.5 * Math.cos(local * 2.1)) ** 3;
      const sh = shadowsOf(VOX);
      const wall = (id, pos, size) => ({ id, kind: 'slab', material: 'chalk', channel: 1, pos, size, g: 500 });
      return [
        // the back wall starts at the left wall's face instead of running into it
        wall('back', [0.03, 0.4, WALL_BACK], [5.94, 4.2, 0.12]), wall('left', [WALL_LEFT, 0.4, 0], [0.12, 4.2, 6.0]), wall('floor', [0, FLOOR_SOLID, 0], [6.0, 0.12, 6.0]),
        ...legs('solid-floor', { pos: [0, FLOOR_SOLID, 0], size: [6.0, 0.12, 6.0], channel: 1 }, { inset: 0.4 }),
        { id: 'blank', kind: 'slab', material: 'chalk', channel: 1, pos: [ROOM + 0.4, 0.4, -0.6], size: [0.12, 2.6, 2.6], rot: [0, -0.5, 0], g: 200 },
        // two legs under the blank wall's lower edge: to the room's floor where it lies over it, else to the ground
        ...[-0.9, 0.9].map((w, k) => { const x = ROOM + 0.4 + w * Math.sin(-0.5); const z = -0.6 + w * Math.cos(-0.5); const over = Math.abs(x) < ROOM && Math.abs(z) < ROOM;
          return rod(`solid-blank-leg${k}`, [x, 0.4 - 1.3, z], { channel: 1 }, { floorY: over ? FLOOR_SOLID + 0.06 : -1.9 }); }),
        { id: 'tiles-back', kind: 'spheres', material: 'stone', channel: 3, points: shadowTiles(sh.front, 'back'), radius: C * 0.42, g: 420 },
        { id: 'tiles-left', kind: 'spheres', material: 'stone', channel: 3, points: shadowTiles(sh.side, 'left'), radius: C * 0.42, g: 300 },
        { id: 'tiles-floor', kind: 'spheres', material: 'stone', channel: 3, points: shadowTiles(sh.top, 'floor'), radius: C * 0.42, g: 420 },
        ...VOX.map((v, i) => ({ id: `vox${i}`, kind: 'slab', material: 'glass', channel: 2, pos: voxAt(v), size: [C * 0.94, C * 0.94, C * 0.94], to: LEAN.some((w) => w.join() === v.join()) ? Infinity : 1, alpha: flick, g: 40 })),
        ...[0, 1, 2].map((k) => ({ id: `braid${k}`, kind: 'tubes', material: 'thread', channel: 1, paths: [braid(k)], thick: 0.035, g: 160 })),
        ...[0, 1, 2].flatMap((k) => braidFeet(k).map((q, m) => rod(`solid-braid${k}-rod${m}`, [q[0], q[1] - 0.034, q[2]], { channel: 1 }, { floorY: Math.abs(q[0]) < ROOM ? FLOOR_SOLID + 0.06 : -1.9 }))),
        { id: 'dialogues', kind: 'spheres', material: 'gold', channel: 1, points: [0, 2, 4, 6].map((i) => braid(i % 3)[4 + i * 5]), radius: 0.11, g: 60 },
        { id: 'chapters', kind: 'spheres', material: 'glass', channel: 1, points: [1, 3, 5, 7].map((i) => braid(i % 3)[4 + i * 5]), radius: 0.11, g: 60 },
      ];
    },
    labels: (local, end) => [
      { id: 'u', text: 'front: U', at: [0, 2.15, WALL_BACK + 0.2], tone: 'gold', size: 'xs', alpha: fadeIn(local, 5.8, 6.4) * end(0) },
      { id: 'i', text: 'side: I', at: [WALL_LEFT + 0.2, 2.15, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 6.6, 7.2) * end(0) },
      { id: 'm', text: 'above: M', at: [1.6, FLOOR_SOLID + 0.2, 1.4], tone: 'gold', size: 'xs', alpha: fadeIn(local, 7.4, 8.0) * end(0) },
      { id: 'count', text: local < 16.6 ? `${VOX.length} glass cubes` : `${LEAN.length} cubes: the same three shadows`, at: [0, 3.1, 0], tone: local < 16.6 ? 'light' : 'ember', size: 'sm', alpha: end(1.0) },
      { id: 'model', text: 'the solid is a reconstruction from its shadows', at: [0, -2.15, 1.2], tone: 'dim', size: 'xs', alpha: fadeIn(local, 19.0, 19.6) * end(0) },
      { id: 'bd', text: 'gold: a dialogue · glass: a chapter', at: [-3.0, -0.35, 1.6], tone: 'gold', size: 'xs', alpha: fadeIn(local, 23.0, 23.6) * end(0) },
      { id: 'blankw', text: 'no counterpart: blank', at: [ROOM + 0.4, 1.95, -0.6], tone: 'dim', size: 'xs', alpha: fadeIn(local, 28.2, 28.8) * end(0) },
    ],
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Penrose triangle; Penrose stairs; M. C. Escher, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Penrose_triangle',
  note: 'A deep dive of episode 16. No Escher print is shown: the bars, rings, globe, wheel and solid are our own models; every height, step, key and shadow is computed.',
});

export const PROOFS = Object.freeze({
  'loops.penrose': P('three bars along x, z and y join at real joints, yet their chain closes only for an eye on the line through its two ends: from 24 other places round it the seam shows, and the rises never cancel', () => {
    let cases = 0;
    for (const L of [1.6, 2.2, 2.6, 3.0]) for (const dist of [8, 12, 15, 20]) {
      const pen = penrose(L, [-1.6, -1.3, -1.0]); const [a, b, c, d] = pen.ends; cases += 1;
      if (Math.hypot(b[0] - a[0] - L, b[1] - a[1], b[2] - a[2]) > 1e-9 || Math.hypot(c[2] - b[2] - L, c[0] - b[0], c[1] - b[1]) > 1e-9) return fail(cases, 'a joint does not fit');
      const eye = pen.eye(dist); const look = [a[0] + 1.6, a[1] + 0.9, a[2] + 1.3];
      const p = project(eye, look, a); const q = project(eye, look, d);
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-9) return fail(cases, 'the triangle does not close from the eye');
      for (let k = 1; k < 24; k += 1) {
        const ang = (k / 24) * Math.PI * 2; const r = Math.hypot(eye[0] - look[0], eye[2] - look[2]); const a0 = Math.atan2(eye[2] - look[2], eye[0] - look[0]);
        const off = [look[0] + r * Math.cos(a0 + ang), eye[1], look[2] + r * Math.sin(a0 + ang)]; cases += 1;
        const s = project(off, look, a); const t = project(off, look, d);
        if (Math.hypot(s[0] - t[0], s[1] - t[1]) < 1e-3) return fail(cases, 'a second place closes it');
      }
      if (!(d[1] - a[1] > 0)) return fail(cases, 'the rises cancel');
    }
    return { ok: true, cases };
  }),
  'loops.rank': P('every joint of the four loops (45, 6, 2 and 1 steps) rises locally, and round each loop the rises sum to its step count, never zero', () => {
    let cases = 0;
    for (const l of LOOP_STEPS) {
      const r = loopRises(l.steps);
      for (const x of r) { cases += 1; if (!(x > 0)) return fail(cases, l.name); }
      if (r.reduce((s, x) => s + x, 0) !== l.steps) return fail(cases, `${l.name}: the sum`);
    }
    return { ok: true, cases };
  }, { cases: 54, domain: 'every joint of the four loops: 45 + 6 + 2 + 1' }),
  'loops.globe': P('a chain of 2 to 21 nested pictures has a top level while it is open, and none once its smallest picture shows the first again', () => {
    let cases = 0;
    for (let k = 2; k <= 21; k += 1) {
      cases += 1; if (!hasTop(k, false)) return fail(cases, `open ${k}`);
      cases += 1; if (hasTop(k, true)) return fail(cases, `closed ${k}`);
    }
    return { ok: true, cases };
  }, { cases: 40, domain: 'chains of 2 to 21 levels, open and closed' }),
  'loops.canon6': P('round n of a canon rising a whole tone each round (n = 0..40) has the key of round n + 6, yet stands an octave higher: the key repeats, the height never does', () => {
    let cases = 0;
    for (let n = 0; n <= 40; n += 1) {
      cases += 1; const a = canonRound(n); const b = canonRound(n + 6);
      if (a.key !== b.key || b.semitones - a.semitones !== 12) return fail(cases, `round ${n}`);
      if (n && !(a.semitones > canonRound(n - 1).semitones)) return fail(cases, 'the climb fell back');
    }
    return { ok: true, cases };
  }),
  'loops.shadows': P('the solid of glass cubes casts exactly U, I and M, cell by cell, and a different solid of eleven fewer cubes casts the same three', () => {
    let cases = 0; const s = shadowsOf(VOX);
    for (const [img, want] of [[s.front, LETTERS.U], [s.side, LETTERS.I], [s.top, LETTERS.M]]) for (let i = 0; i < 5; i += 1) for (let j = 0; j < 5; j += 1) { cases += 1; if (img[i][j] !== want[i][j]) return fail(cases, `cell ${i},${j}`); }
    cases += 1; if (!(LEAN.length === VOX.length - 11 && sameShadows(VOX, LEAN))) return fail(cases, 'the lean solid');
    return { ok: true, cases };
  }, { cases: 76, domain: 'every cell of the three 5×5 shadows (75) and the lean solid (1)' }),
});

export const CAST = Object.freeze([
  part('a loop locally possible, globally impossible', 'waterfall', 'water', 'bars', 'every joint fits, yet the whole closes only from one place', 'water running round three bars, falling forever, from where the triangle looks closed', 'loops.penrose',
    'real water needs a pump; here the closure is a line of sight, and stepping aside shows the seam'),
  part('steps that only rise', 'staircase', 'stone', 'rank', 'each step of a loop climbs one level, and the loop still comes round', 'forty-five stone beads climbing round a ring that closes with one drop', 'loops.rank',
    'a stone stair cannot close; how many steps you count depends on how you divide it'),
  part('levels of pictures', 'mirror tunnel', 'glass', 'globe', 'each level is a picture inside the level above', 'a glass globe holding a picture of itself, holding a smaller one', 'loops.globe',
    'a globe only reflects; a closed chain of levels is a claim about which level is real'),
  part('a finite rule for an endless climb', 'echo', 'brass', 'wheel', 'six rounds of a whole tone come back to the same key', 'a brass wheel of six teeth that comes round to the same tooth', 'loops.canon6',
    'a wheel returns to where it was; the canon returns an octave higher, which the wheel cannot show'),
  part('three strands of one idea', 'braid', 'thread', 'solid', 'Gödel, Escher and Bach are three views of one form', 'three shadows of one solid on three walls, and a braid of beads through the room', 'loops.shadows',
    'shadows do not fix a solid: two different solids here cast the same three'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
