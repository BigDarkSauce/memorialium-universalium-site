/**
 * Film c10, deep dive 1: "Why V4; neglect; seeing and imagining" (plan: coverage/s3.json c10d1, clusters ch06.D, F and J). It
 * branches from the scene "shroud".
 *   v4-seeing           a stage: the hidden part of a statue sketched backstage (V2), only unhidden parts lit (V4) (ch06.D)
 *   visual-neglect      the glowing cloth torn on its left; extinction computed; a line that lets the cloth flow (ch06.F)
 *   retinotopic-qualia  a window sliding with the eyes over a painted landscape; a lever that opens imagery (ch06.J)
 * Every number is computed (js/core/cmrb/attention.js, c10-seeing.js) and rounded half up; the toys are ours.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { extinction, shroud, SHROUD_SIGNALS, gainField, headCentred, volition } from '../../../../core/cmrb/attention.js';
import { occlusion } from '../../../../core/cmrb/c10-seeing.js';
import { set, lab, win, slate, txt, cloud, table, waxShape, cloth, cam, clamp01, FY, FLOOR_TOP, phonedAt } from './c10-kit.js';
import * as V from './c10-values.js';

const { f3, f1, deg } = V;
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const S3 = { at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 };
const Q = V.QUALIA;

export const PLAY = Object.freeze({
  id: 'c10d1',
  title: 'Why V4; neglect; seeing and imagining',
  scenes: [
    {
      id: 'v4-seeing', dur: 28, title: 'A stage with a lit floor and a backstage board',
      beats: [
        { at: 0.4, say: 'A bar hidden behind a pillar is still recognised whole.' },
        { at: 4.8, say: 'Backstage, V2 completes the hidden part, for naming only.' },
        { at: 9.2, say: 'On the lit stage, V4 shows only unhidden surfaces of opaque things.' },
        { at: 13.6, say: `Were both seen, ${V.OCC.doubled.length} places would hold two surfaces: the pillar turns glass.` },
        { at: 18.0, say: 'V4 is the first stage complete enough: boundaries closed, surfaces filled.' },
        { at: 22.4, say: 'So only trustworthy surfaces become visible, and guide eyes and hands.' },
        { at: 25.4, say: 'Visibility is a flag for action: this surface is safe to use.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.4, 9.0], [0, 0.3, 0], 9.5), cam(14, [1.4, 1.2, 8.6], [0.8, 0.3, -0.4], 9.5), cam(28, [0.0, 1.6, 9.2], [0, 0.3, 0], 9.5)], [[0.0, [-1.0, -0.3, 0.3], 3.4], [6.0, [2.6, 0.1, -0.9], 3.6], [10.4, [-2.3, 0.2, -0.6], 4.6], [14.4, [-0.75, -0.3, 0.3], 3.4], [23.4, [-2.2, -0.6, 0.4], 4.2]]),
      shots: [S3, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 9.4, dur: 1.2, stagger: 0.3 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our line of 10 places: occluder over 3 to 5, bar over 1 to 8', up: 0.86 },
    },
    {
      id: 'visual-neglect', dur: 30, title: 'The glowing cloth with a torn half',
      beats: [
        { at: 0.4, say: 'After a parietal lesion, half of space can vanish from awareness.' },
        { at: 4.8, say: 'Under the torn half of the cloth, surfaces stay lit but undraped.' },
        { at: 9.2, say: 'Look to the right: the left objects slide under the intact half.' },
        { at: 13.6, say: `Alone, a halved left input still gets ${f3(V.EXT.alone)}.` },
        { at: 18.0, say: `Against an intact rival: ${f3(V.EXT.withRival.left)} to ${f3(V.EXT.withRival.right)}; chosen, ${f3(V.NEG_RIVAL.final[0])}.` },
        { at: 22.4, say: 'Join the two by a line, and attention flows along it.' },
        { at: 26.4, say: 'Neglected objects are still known: their feature-category resonances survive.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 2.4, 8.4], [0, -0.4, 0], 9), cam(15, [0.4, 2.6, 8.0], [0.2, -0.4, 0], 9), cam(30, [0.0, 2.4, 8.6], [0, -0.3, 0], 9)], [[0.0, [0.0, -0.9, 0.2], 5.0], [10.6, [2.8, -0.9, 0.2], 5.0], [14.6, [0.0, 1.0, -1.6], 4.4], [23.4, [0.0, -0.9, 0.2], 5.0]]),
      shots: [S3, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our toy: x = I/(1 + ΣI), the lesion halving the left input; choice net f = 4x²', up: 0.86 },
    },
    {
      id: 'retinotopic-qualia', dur: 28, title: 'A window over a painted landscape',
      beats: [
        { at: 0.4, say: 'What we see shifts opposite to every eye movement: it is retinotopic.' },
        { at: 4.8, say: `A point at head +4°: seen at ${deg(Q[0].retinal)}, ${deg(Q[1].retinal)}, ${deg(Q[2].retinal)}.` },
        { at: 9.2, say: 'Seeing and imagery both light V1; disrupting V1 disrupts both.' },
        { at: 13.6, say: `An expectation alone only primes: balanced inhibition leaves net ${f1(V.PRIME.net)}.` },
        { at: 18.0, say: `A basal ganglia lever halves the inhibition: net ${f1(V.IMAGERY.net)}, over threshold ${f1(V.THETA)}.` },
        { at: 22.4, say: 'The window fills from memory: imagery, opened by volition.' },
        { at: 25.4, say: 'Seen imagery should need V1 and parietal cortex; known imagery perhaps not.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.8, 9.0], [0, 0.4, 0], 9.5), cam(14, [0.0, 0.9, 8.6], [0, 0.4, 0], 9.5), cam(28, [0.3, 1.0, 9.2], [0.2, 0.4, 0], 9.5)], [[0.0, [0.0, 0.3, 0.0], 4.6], [6.0, [-2.2, 1.2, -0.4], 4.4], [9.2, [0.1, 0.3, 0.0], 4.2], [14.6, [2.4, 1.0, 0.4], 4.6], [22.4, [0.1, 0.3, 0.6], 4.2]]),
      shots: [S3, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our toy: net = E − s·inh, E = inh = 1, threshold 0.2', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 6; on Wikipedia, hemispatial neglect and mental image (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Hemispatial_neglect',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The stage line, the extinction toy, the window\'s angles and the volition toy are ours, computed by js/core/cmrb/attention.js and c10-seeing.js.',
});

export const ANCHORS = Object.freeze({
  domain: 'Stage and window',
  anchors: Object.freeze([
    Object.freeze({ noun: 'pillar', shares: 'hides part of what stands behind it' }),
    Object.freeze({ noun: 'window', shares: 'frames whatever lies behind it as it moves' }),
    Object.freeze({ noun: 'lever', shares: 'opens a gate that is shut by default' }),
  ]),
});

export const CAST = Object.freeze([
  part('seen against recognized surfaces', 'pillar', 'stone', 'v4-seeing', 'V4 holds one opaque surface per place while V2 completes the occluded bar for recognition', 'a stone pillar on a lit stage, the statue behind it sketched whole only on a backstage board',
    'c10d1.v4-seeing', 'No audience watches; seeing is a resonance between V4 and PPC, and the stage is only a map of where completions live.'),
  part('neglect as a torn shroud', 'shroud', 'thread', 'visual-neglect', 'a lesioned input that wins alone but loses to an intact rival in the normalized, then chosen, competition', 'a cloth torn on its left half over lit wax shapes',
    'c10d1.visual-neglect', 'The clinical literature remains debated, and the cloth\'s left-right tear simplifies a network of regions.'),
  part('retinotopic qualia', 'window', 'glass', 'retinotopic-qualia', 'seen position = head-centred position minus eye position, shifting opposite to each saccade', 'a glass window sliding with the eyes over a fixed painted landscape',
    'c10d1.retinotopic-qualia', 'Qualia are not seen through a window; retinotopic surface activity in V4 resonating with PPC is the seeing.'),
  part('volitional imagery', 'lever', 'iron', 'retinotopic-qualia', 'a basal ganglia signal that scales the on-centre\'s inhibition down so an expectation fires', 'an iron lever that opens the shuttered projector behind the window',
    'c10d1.imagery', 'A projector drives its picture by itself; the brain\'s top-down signal only primes until volition opens the gate, and caveats remain.'),
]);

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** Fixed-step RK4 of dx/dt = deriv(x) from x0 for T time units [ours]. */
const rk4run = (deriv, x0, dt, T) => {
  let x = Float64Array.from(x0); const n = x.length; const add = (a, b, h) => a.map((v, i) => v + h * b[i]);
  for (let s = 0; s < Math.round(T / dt); s += 1) {
    const k1 = deriv(x); const k2 = deriv(add(x, k1, dt / 2)); const k3 = deriv(add(x, k2, dt / 2)); const k4 = deriv(add(x, k3, dt));
    x = x.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  return n === 1 ? x[0] : Array.from(x);
};
/** The feedforward shunting network dx_i/dt = -x_i + (1 - x_i) I_i - x_i sum_{k != i} I_k, integrated from rest (A = B = 1). */
const shareRun = (I) => rk4run((x) => { const tot = I.reduce((a, b) => a + b, 0); return x.map((v, i) => -v + (1 - v) * I[i] - v * (tot - I[i])); }, I.map(() => 0), 0.01, 30);
/** Our own stage painted back to front, bar (far) then occluder (near): each place keeps the nearest paint ('.', 'b', 'o'). */
const paintStage = (n, occ, bar) => Array.from({ length: n }, (_, i) => (i >= occ[0] && i < occ[1] ? 'o' : i >= bar[0] && i < bar[1] ? 'b' : '.'));
/** Amodal completion read from the painted picture alone: visible bar runs whose gaps are covered wholly by the occluder join. */
function completeBar(img) {
  const runs = []; img.forEach((c, i) => { if (c !== 'b') return; const r = runs.at(-1); if (r && r[1] === i) r[1] = i + 1; else runs.push([i, i + 1]); });
  const out = [runs[0]]; for (const r of runs.slice(1)) { const last = out.at(-1); if (img.slice(last[1], r[0]).every((c) => c === 'o')) last[1] = r[1]; else out.push(r); }
  return img.map((_, i) => (out.some(([a, b]) => i >= a && i < b) ? 1 : 0));
}
/** The occlusion model's three layers against the ones read from the painted stage: '' when they agree. */
function stageFault(n, occ, bar, v2Of = (r) => r.v2) {
  const r = occlusion({ n, occluder: occ, bar }); const img = paintStage(n, occ, bar); const v2 = completeBar(img);
  if (JSON.stringify(v2Of(r, img)) !== JSON.stringify(v2)) return `V2 ${v2Of(r, img).join('')} against completed ${v2.join('')}`;
  if (JSON.stringify(r.v4) !== JSON.stringify(img.map((c) => (c === '.' ? 0 : 1)))) return 'V4 is not the painted picture';
  const two = img.map((c, i) => (c === 'o' && v2[i] ? i : -1)).filter((i) => i >= 0);
  return JSON.stringify(two) === JSON.stringify(r.doubled) ? '' : `doubled ${r.doubled} against ${two}`;
}
/** A shunting cell excited by E and inhibited by s·E (B = 1, reversal C), integrated by RK4 from rest [ours]. */
const imageryCell = (E, s, C = 1) => rk4run((x) => [-x[0] + (1 - x[0]) * E - (C + x[0]) * s * E], [0], 0.01, 25);
export const PROOFS = Object.freeze({
  'c10d1.v4-seeing': P('V2 completes, V4 shows the picture, two surfaces only under the occluder: for four occluders and five bars that pass under them on a line of 12 places, plus the film\'s own stage (10 places, pillar 3 to 6, bar 1 to 9, whose printed layers are checked too), the occlusion model\'s V2 equals the bar completed amodally from our own painted picture (visible runs whose gaps the occluder covers join), its V4 equals the painted picture (one paint per place), and its doubled places are exactly the painted occluder over the completed bar. Negative control: a V2 holding only the visible bar is rejected by the same comparison.',
    () => control(every([...grid([[2, 5], [3, 7], [4, 6], [5, 9]], [[0, 10], [1, 11], [0, 12], [1, 10], [0, 11]]).map(([o, b]) => [12, o, b]), [10, [3, 6], [1, 9]]], ([n, occ, bar]) => {
      const f = stageFault(n, occ, bar); if (f) return f;
      if (n === 10 && JSON.stringify(occlusion({ n, occluder: occ, bar })) !== JSON.stringify({ v2: V.OCC.v2, v4: V.OCC.v4, doubled: V.OCC.doubled })) return 'the printed layers differ';
      return true;
    }), () => stageFault(10, [3, 6], [1, 9], (r, img) => img.map((c) => (c === 'b' ? 1 : 0))) !== '', 'a V2 without the hidden part'),
  ),
  'c10d1.visual-neglect': P('A weakened left input (0.2 to 0.9 of normal) facing an intact right input (1 to 1.5): the extinction model\'s shares equal those of the feedforward shunting network integrated by RK4 to rest (to 1e-6), alone the left share exceeds its share against the rival and there it loses; and in the choice network (f = 4x², 20 units on, 40 off) the intact side alone keeps the shroud. Negative control: two intact inputs (1 and 1) leave no single winner, which the same winner check rejects.',
    () => control(every(grid([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], [1, 1.2, 1.5]), ([l, r]) => {
      const alone = shareRun([l]); const [left, right] = shareRun([l, r]);
      if (Math.abs(extinction({ lesion: l }).alone - alone) > 1e-6) return `alone ${alone}`;
      if (r === 1) { const w = extinction({ lesion: l }).withRival; if (Math.abs(w.left - left) > 1e-6 || Math.abs(w.right - right) > 1e-6) return 'against the rival'; }
      if (!(alone > left) || !(left < right)) return 'normalized shares';
      const c = shroud({ f: SHROUD_SIGNALS.square, inputs: [l, r], dt: 0.02 });
      return c.winner === 1 ? true : `choice ${c.final}`;
    }), () => shroud({ f: SHROUD_SIGNALS.square, inputs: [1, 1], dt: 0.02 }).winner !== 1, 'two intact inputs crowned the right'),
  ),
  'c10d1.retinotopic-qualia': P('For head-centred places from −8° to +10° and eye positions from −8° to +8°: the gain-field population (Gaussian retinal × eye tuning) fed the retinal place h − e and the eye position decodes h within 0.1°, and after a 4° saccade toward the straight-ahead (retinal place moved by −Δ, eye by +Δ) it decodes the same h again. Negative control: feeding the moved retinal place with the old eye position misses h by more than 3.9°, which the check rejects.',
    () => control(every(grid([-8, -2, 4, 10], [-8, -4, 0, 4, 8]), ([h, e]) => {
      const r = h - e; const d = e > 0 ? -4 : 4;
      if (Math.abs(gainField(r, e).head - h) >= 0.1) return `decoded ${gainField(r, e).head}`;
      if (headCentred(r, e) !== h) return 'head-centred sum';
      return Math.abs(gainField(r - d, e + d).head - h) < 0.1 ? true : `after the saccade ${gainField(r - d, e + d).head}`;
    }), () => Math.abs(gainField(4 - 0 - 4, 0).head - 4) > 3.9, 'a stale eye position decoded the place'),
  ),
  'c10d1.imagery': P('A prime is silent, the lever lets it fire: for excitation E 0.25 to 2 and volitional scales s 0 to 1.25 of an equal inhibition, a shunting cell excited by E and inhibited by s·E (ours, integrated by RK4 from rest) agrees in sign with volition\'s net input E − s·E at every setting: both exactly 0 at s = 1 (to 1e-9), both positive exactly when s < 1, and the cell is weaker at s + 0.1; the lever fires (net > θ = 0.2) only where the cell is active. Negative control: with the inhibition\'s reversal halved (C = 0.5) a prime alone excites the cell, which the zero check rejects.',
    () => control(every(grid([0.25, 0.5, 1, 2], [0, 0.25, 0.5, 0.75, 0.9, 1, 1.25]), ([E, s]) => {
      const v = volition({ E, inh: E, scale: s, theta: V.THETA }); const x = imageryCell(E, s);
      if (s === 1) return v.net === 0 && Math.abs(x) < 1e-9 ? true : `prime: net ${v.net}, cell ${x}`;
      if ((x > 1e-9) !== (v.net > 0) || (x > 1e-9) !== (s < 1)) return `sign: net ${v.net}, cell ${x}`;
      if (!(imageryCell(E, s + 0.1) < x)) return 'the cell did not weaken as s rose';
      return !v.fires || x > 0 ? true : 'fired while the cell was silent';
    }), () => Math.abs(imageryCell(1, 1, 0.5)) > 1e-9, 'an unbalanced prime stayed silent'),
  ),
});

// ---- sets ------------------------------------------------------------------------------------------------------------------
const PX = -1.0; const PIECE = 0.32; const BAR_X = -1.0; const BD = [2.6, FY + 1.6, -0.9];
/** Place i of the bar, counted up from the stage: place 1 rests on the stage top. */
const yOf = (i) => FY + 0.16 + PIECE * (i - 1);
const v4seeing = set('vs', (l) => {
  const glassy = win(l, 14.0, 15.0, 17.2, 18.0);
  const out = [
    table('vs-stage', [0, 0], 8.0, 2.4, { tint: '#3a2e24' }),
    // the occluder is a panel held up by two side posts that stand clear of the bar
    { id: 'vs-pillar-panel', kind: 'slab', material: 'stone', channel: 1, tint: '#7d756c', pos: [PX, (yOf(3) + yOf(5)) / 2, 0.45], size: [1.4, PIECE * 3, 0.4], g: 160, k: 0.5, alpha: 1 - glassy },
    ...[-1, 1].map((k, i) => ({ id: `vs-pillar-foot${'LR'[i]}`, kind: 'slab', material: 'stone', channel: 1, tint: '#7d756c', pos: [PX + k * 0.6, FY + 0.02, 0.45], size: [0.22, 0.04, 0.3], g: 12 })),
    ...[-1, 1].map((k, i) => ({ id: `vs-pillar-post${'LR'[i]}`, kind: 'bar', material: 'stone', channel: 1, tint: '#7d756c', a: [PX + k * 0.6, FY + 0.04, 0.45], b: [PX + k * 0.6, yOf(3) - PIECE / 2 + 0.04, 0.45], thick: 0.06, g: 20 })),
    { id: 'vs-pillar-glass', kind: 'slab', material: 'glass', channel: 2, tint: '#cfe6ee', pos: [PX, (yOf(3) + yOf(5)) / 2, 0.45], size: [1.4, PIECE * 3, 0.4], g: 60, from: 3, alpha: glassy },
    { id: 'vs-backb-slate', kind: 'slab', material: 'stone', channel: 1, tint: '#1f1c22', pos: BD, size: [1.6, 3.2, 0.12], g: 120, from: 1 },
    { id: 'vs-sketch', kind: 'tubes', straight: true, material: 'chalk', channel: 3, paths: [[[BD[0] - 0.15, yOf(1), BD[2] + 0.12], [BD[0] - 0.15, yOf(8) + 0.3, BD[2] + 0.12], [BD[0] + 0.15, yOf(8) + 0.3, BD[2] + 0.12], [BD[0] + 0.15, yOf(1), BD[2] + 0.12], [BD[0] - 0.15, yOf(1), BD[2] + 0.12]]], thick: 0.02, g: 120, from: 1 },
    { ...cloud('light', [BAR_X, 0.0, 0.6], [2.4, 3.0, 1.2], { g: 300, k: 0.7, from: 2 }), id: 'vs-lit' },
    { id: 'vs-arm-post', kind: 'bar', material: 'iron', channel: 2, a: [-3.4, FY, 0.8], b: [-3.4, FY + 0.6, 0.8], thick: 0.05, g: 16, from: 5 },
    { id: 'vs-arm-rod', kind: 'bar', material: 'iron', channel: 2, a: [-3.4, FY + 0.6, 0.8], b: [BAR_X - 0.2, yOf(7), 0.2], thick: 0.04, g: 30, from: 5 },
    ...slate('vs-sl', [-3.6, 1.15, -1.6], [`V2 ${V.OCC.v2.join('')}`, `V4 ${V.OCC.v4.join('')}`], { h: 0.18, from: 2, ink: 'gold' }),
    { ...txt('V2', [BD[0], yOf(9) + 0.2, BD[2] + 0.2], { h: 0.24, ink: 'gold', from: 1 }), id: 'vs-t2' },
  ];
  // the bar is whole: its middle stands behind the occluder (seen only when the occluder turns to glass)
  V.OCC.v2.forEach((b, i) => { if (b) out.push({ id: `vs-bar${i}`, kind: 'slab', material: 'wax', channel: 2, tint: '#efe2c4', pos: [BAR_X, yOf(i), 0.0], size: [0.3, PIECE * 0.95, 0.3], g: 26 }); });
  return out;
}, (l, end) => [
  lab('hid', 'recognised whole: the hidden part completed backstage', [BD[0], 1.75, BD[2]], { tone: 'light', size: 'xs', alpha: win(l, 6.0, 6.6, 10.0, 10.4) }),
  lab('gl', `${V.OCC.doubled.length} places with two surfaces: glass`, [PX, 0.6, 0.7], { tone: 'ember', size: 'sm', alpha: win(l, 14.2, 14.8, 17.4, 17.8) }),
  lab('act', 'only lit, unhidden surfaces guide the hand', [-2.2, FY - 0.25, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 23.0, 23.6, 27.2, 27.8) }),
  lab('brk', 'the analogy breaks: no audience watches; seeing is a V4-PPC resonance, the stage only maps where completions live', [0, FY - 0.6, 1.2], { tone: 'dim', size: 'xs', alpha: end(18.6) }),
]);

const L = { c: [-1.4, 0.2], w: 1.0, d: 0.8, top: FY + 0.45 }; const R = { c: [1.4, 0.2], w: 1.0, d: 0.8, top: FY + 0.45 };
const neglect = set('ng', (l) => {
  const slide = win(l, 9.6, 11.0, 12.6, 13.4) * 2.8; const joined = win(l, 22.8, 24.0);
  const at = (s) => ({ ...s, c: [s.c[0] + slide, s.c[1]] });
  const both = { c: [slide, 0.2], w: 3.8, d: 0.8, top: FY + 0.45 };
  const leftDrape = l > 9.6 && l < 13.4 ? clamp01((slide - 1.2) / 1.2) : joined;
  return [
    table('ng-table', [0, 0], 8.0, 2.6, { tint: '#262226' }),
    ...waxShape('ng-l', at(L).c, [L.w, 0.45, L.d], { tint: '#e6dcc4', lit: 0.45 + 0.5 * leftDrape }), ...waxShape('ng-r', at(R).c, [R.w, 0.45, R.d], { lit: 0.9 }),
    ...cloth('ng-cr', [at(R)], [1 - joined], { Y: 0.5 }),
    ...cloth('ng-cl', [at(L)], [leftDrape * (1 - joined)], { Y: 0.5, alpha: l > 9.6 && l < 13.4 ? 1 : 0.35 }),
    ...cloth('ng-cb', [both], [joined], { Y: 0.5, from: 4, alpha: joined }),
    { id: 'ng-line', kind: 'tubes', material: 'thread', channel: 1, tint: '#f6e7b8', paths: [[[slide - 0.9, FY + 0.12, 0.2], [slide + 0.9, FY + 0.12, 0.2]]], thick: 0.03, g: 60, from: 4 },
    { id: 'ng-tear', kind: 'slab', material: 'stone', channel: 1, tint: '#141216', pos: [-0.05, FY + 0.06, 1.25], size: [0.06, 0.02, 0.3], g: 10 },
    ...slate('ng-sl', [0, 1.35, -1.6], [`alone: ${f3(V.EXT.alone)}`, `against the rival: ${f3(V.EXT.withRival.left)} | ${f3(V.EXT.withRival.right)}`, `choice network: ${f3(V.NEG_RIVAL.final[0])} | ${f3(V.NEG_RIVAL.final[1])}`], { h: 0.16, from: 2, froms: [2, 3, 3], ink: 'gold' }),
  ];
}, (l, end) => [
  lab('torn', 'torn: lit surfaces, nothing drapes them', [-1.4, FY + 1.1, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 5.4, 6.0, 9.0, 9.4) }),
  lab('gaze', 'gaze right: a head-centred shroud, retinotopic qualia', [1.4, FY + 1.3, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 10.4, 11.0, 13.0, 13.4) }),
  lab('dm', 'Driver and Mattingley (1998): seen when fixating right; lost when paired', [0, FY - 0.35, 1.5], { tone: 'light', size: 'xs', alpha: win(l, 14.0, 14.6, 21.8, 22.2) }),
  lab('grp', 'grouped, even behind an occluder: extinction ends', [0, FY + 1.2, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 23.4, 24.0, 26.0, 26.4) }),
  lab('brk', 'the analogy breaks: neglect involves a debated network of regions; a clean tear is schematic', [0, FY - 0.35, 1.5], { tone: 'dim', size: 'xs', alpha: end(26.6) }),
]);

const HILLS = [[-3.6, 0.5, '#6f8a5a'], [-2.0, 0.9, '#58714a'], [-0.4, 0.6, '#7b9361'], [1.2, 1.1, '#526b45'], [2.8, 0.7, '#6a8556'], [4.2, 0.9, '#5e7a4e']];
const eyeAt = (l) => (l < 5.2 ? 0 : l < 6.6 ? Q[0].eye : l < 8.0 ? Q[1].eye : Q[2].eye);
const qualia = set('rq', (l) => {
  const ex = 0.3 * eyeAt(l); const dark = win(l, 13.8, 14.8); const open = win(l, 18.4, 19.6);
  return [
    { id: 'rq-wall', kind: 'slab', material: 'stone', channel: 1, tint: '#2c3a46', pos: [0, (2.4 + FLOOR_TOP) / 2, -1.0], size: [9.6, 2.4 - FLOOR_TOP, 0.12], g: 160, k: 0.45 * (1 - 0.7 * dark) },
    ...HILLS.map(([x, h, tint], i) => ({ id: `rq-hills-h${i}`, kind: 'slab', material: 'wax', channel: 2, tint, pos: [x, -0.6 + h / 2, -0.9], size: [1.5, h, 0.06], g: 40, alpha: 1 - 0.8 * dark })),
    { id: 'rq-pt', kind: 'spheres', material: 'gold', channel: 3, radius: 0.1, points: [[1.2, 0.8, -0.85]], g: 20, alpha: 1 - 0.8 * dark },
    { id: 'rq-rail-bar', kind: 'bar', material: 'iron', channel: 1, a: [-4.6, -1.0, 0.5], b: [4.6, -1.0, 0.5], thick: 0.04, g: 40 },
    ...[-4.5, 4.5].map((x, i) => ({ id: `rq-rail-post${'LR'[i]}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FLOOR_TOP, 0.5], b: [x, -1.02, 0.5], thick: 0.05, g: 16 })),
    { id: 'rq-win-pane', kind: 'slab', material: 'glass', channel: 2, tint: '#d6edf4', pos: [ex, 0.3, 0.5], size: [1.6, 1.6, 0.05], g: 70 },
    ...[[-0.8, 0], [0.8, 0]].map(([dx], i) => ({ id: `rq-win-f${i}`, kind: 'bar', material: 'iron', channel: 1, a: [ex + dx, -0.955, 0.5], b: [ex + dx, 1.1, 0.5], thick: 0.04, g: 20 })),
    ...[-0.5, 1.1].map((y, i) => ({ id: `rq-win-g${i}`, kind: 'bar', material: 'iron', channel: 1, a: [ex - 0.8, y, 0.5], b: [ex + 0.8, y, 0.5], thick: 0.04, g: 20 })),
    { ...cloud('light', [ex, 0.3, -0.7], [1.5, 1.5, 0.2], { g: 260, k: 1.0 }), id: 'rq-lit' },
    { id: 'rq-proj-foot', kind: 'slab', material: 'brass', channel: 2, pos: [ex, FLOOR_TOP + 0.02, 2.4], size: [0.4, 0.04, 0.4], g: 16, from: 2 },
    { id: 'rq-proj-post', kind: 'bar', material: 'brass', channel: 2, a: [ex, FLOOR_TOP + 0.04, 2.4], b: [ex, 0.02, 2.4], thick: 0.05, g: 20, from: 2 },
    { id: 'rq-proj-bowl', kind: 'bowl', material: 'brass', channel: 2, pos: [ex, 0.3, 2.4], rot: [Math.PI / 2, 0, 0], radius: 0.3, depth: 0.35, g: 60, from: 2 },
    { id: 'rq-lever-post', kind: 'bar', material: 'iron', channel: 2, a: [ex + 1.4, FLOOR_TOP, 2.0], b: [ex + 1.4, -1.0, 2.0], thick: 0.05, g: 16, from: 2 },
    { id: 'rq-lever-arm', kind: 'bar', material: 'iron', channel: 2, a: [ex + 1.4, -1.0, 2.0], b: [ex + 1.4 + 0.6 * Math.sin(-0.6 + 1.2 * open), -1.0 + 0.6 * Math.cos(-0.6 + 1.2 * open), 2.0], thick: 0.045, g: 30, from: 2 },
    { ...cloud('light', [ex, 0.3, 1.45], [0.4, 0.4, 1.8], { g: Math.round(30 + 260 * open), k: 1.1, from: 3 }), id: 'rq-beam' },
    ...slate('rq-sl', [-3.2, 1.75, -0.8], [`eye ${deg(Q[0].eye)}: seen ${deg(Q[0].retinal)}`, `eye ${deg(Q[1].eye)}: seen ${deg(Q[1].retinal)}`, `eye ${deg(Q[2].eye)}: seen ${deg(Q[2].retinal)}`], { h: 0.15, from: 1, ink: 'gold', stand: false }),
    ...slate('rq-sv', [3.2, 1.75, -0.8], [`prime: ${f1(V.PRIME.net)}`, `lever: ${f1(V.IMAGERY.net)} > ${f1(V.THETA)}`], { h: 0.16, from: 2, froms: [2, 3], ink: 'gold', stand: false }),
  ];
}, (l, end) => [
  lab('eye', `eye at ${deg(eyeAt(l))}`, [0.3 * eyeAt(l), 1.35, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 12.8, 13.2) }),
  lab('v1', 'Kosslyn and colleagues (1999): V1 in perception and imagery', [0, -1.45, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.6, 10.2, 13.0, 13.4) }),
  lab('bg', 'basal ganglia gate perceptual, cognitive, emotional and motor loops', [0, -1.45, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 18.8, 19.4, 22.0, 22.4) }),
  lab('brk', 'the analogy breaks: no window is looked through; retinotopic V4 activity resonating with PPC is the seeing', [0, -1.45, 0.6], { tone: 'dim', size: 'xs', alpha: end(22.8) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'v4-seeing': v4seeing, 'visual-neglect': neglect, 'retinotopic-qualia': qualia }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
