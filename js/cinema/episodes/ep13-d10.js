/**
 * Episode 13, deep dive 10: "Lucas, the Dragon and the ladder of names" (plan s5.dv3, docs/rebuild/geb-study/coverage/s5.json;
 * Chapter XV, sections 9 to 12, in our words). It branches from the coda. An iron chain of seven links is Lucas's argument,
 * hung beside a theorem press that stamps axioms and applies rules by fair turns; weights are hung on it, the link "we can
 * always see G is true" opens and the chain hangs on a thread of light. A paper dragon is cut and folded, photographed flat,
 * cut again; on the third round the camera lands in its own photograph. A stone stair climbs past iron plaques ω, ω·2, ω²,
 * ω^ω to a blank one where ε₀ is cut by hand, and runs on into fog. Two mirrors at a table show each sitter only the other;
 * Whiteley's sentence is checked in every world, and Loocus's new word flakes off. Every count is computed
 * (js/core/geb/incompleteness-cinema.js); the dragon is our own drawing, not Escher's print.
 */
import { withModels } from '../dive-kit.js';
import { span } from '../../core/cinema/timeline.js';
import { pressRun, ladderName, systemName, ladderSentence, sentenceOf, OMEGA_SYSTEM, isOmegaAxiom, nat, wPow, OMEGA, ONE, cmpOrd, ordName, tower, atTen,
  whiteleyWorlds, godelWorlds, facesSeen, dragonCurve, foldLift, photograph, depthOf } from '../../core/geb/incompleteness-cinema.js';
import { makeDive, indexOf, part, P, fail, fade } from '../dive-kit.js';
import { stood, holdUp, rod, strut, floated, phonedPlay } from './ep13-stand-j.js';

const V = (at, pos, look, s = 7.4) => ({ at, pos, look, span: s });
const up = (local, a, b) => span(local, a, b);

// ---- the chain and the press ---------------------------------------------------------------------------------------
const CX = -2.6; const LY = (i) => 2.45 - i * 0.5; const OPEN = 31.2; const CRACK = 35.0;
const LINKS = Object.freeze([
  ['codes rule it ✓', 'gold'], ['so: a formal system ?', 'dim'], ['it does arithmetic ✓', 'gold'], ['so: it has its G ✓', 'gold'],
  ['we see G is true ✗', 'ember'], ['it never prints G ✓', 'gold'], ['so: we are smarter', 'light'],
]);
const loop = (cx, cy, plane, half = 'all', gap = 0) => {
  const out = [];
  for (let i = 0; i <= 24; i += 1) {
    const a = (i / 24) * Math.PI * 2; const left = Math.cos(a) < 0;
    if (half === 'left' && !left && i % 24) continue; if (half === 'right' && left) continue;
    const dx = 0.16 * Math.cos(a) + (half === 'left' ? -gap : half === 'right' ? gap : 0); const y = cy + 0.3 * Math.sin(a);
    out.push(plane ? [cx + dx, y, 0] : [cx, y, dx]);
  }
  return out;
};
const PRESSED = pressRun(20);
const printedAt = (local) => Math.max(1, Math.min(PRESSED.length, Math.floor((local - 3.0) / 1.2) + 1));
const ramY = (local) => 0.15 + 0.32 * Math.abs(Math.cos((Math.PI * (local - 3.0)) / 1.2));

// ---- the paper dragon ----------------------------------------------------------------------------------------------
const ROUNDS = Object.freeze([{ cut: 5.6, fold: [7.0, 10.0], flash: 16.0 }, { cut: 16.8, fold: [17.4, 19.8], flash: 21.2 }, { cut: 22.0, fold: [22.6, 25.0], flash: 26.4 }]);
const CURVE = dragonCurve(44).map(([x, y]) => [x * 0.95, y * 0.95 + 0.25, 0.04]);
/** Spikes along the dragon's back: a short tooth standing off the curve every fourth point. */
const SPIKES = (pts) => { const out = []; for (let i = 3; i < pts.length - 3; i += 3) { const [a, b] = [pts[i - 1], pts[i + 1]]; const dx = b[0] - a[0]; const dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1; out.push([pts[i], [pts[i][0] - (dy / L) * 0.22, pts[i][1] + (dx / L) * 0.22, pts[i][2]], pts[i + 1]]); } return out; };
const roundAt = (local) => ROUNDS.findIndex((r, i) => local < (ROUNDS[i + 1]?.cut ?? Infinity));
const photosAt = (local) => ROUNDS.filter((r) => local >= r.flash).length;
const liftAt = (local) => { const r = ROUNDS[Math.max(0, roundAt(local))]; return local >= r.flash ? 0 : up(local, ...r.fold); };
let flat = null;
/** The depth of the photographed, fully folded dragon: a constant, so it is computed once rather than every frame. */
const flatDepth = () => { flat ??= depthOf(photograph(foldLift(CURVE, 1))); return flat; };
const frame = (k) => { const w = 2.55 + 0.16 * k; const h = 1.72 + 0.16 * k; return [[-w, -h + 0.25, -0.03], [w, -h + 0.25, -0.03], [w, h + 0.25, -0.03], [-w, h + 0.25, -0.03], [-w, -h + 0.25, -0.03]]; };

// ---- the stair of names ---------------------------------------------------------------------------------------------
const STEP = (i) => [-2.6 + i * 0.36, -1.95 + i * 0.25, 0];
const PLAQUES = Object.freeze([[2, 'ω', 0.6], [5, 'ω·2', 3.0], [8, 'ω²', 5.0], [11, 'ω^ω', 7.0], [14, 'ε₀', 13.4]]);
const W2 = wPow(nat(2));

// ---- the mirrors -----------------------------------------------------------------------------------------------------
const SEAT = 2.3; const TURN = 5.8;
const figure = (x, seed) => [
  { id: `head${seed}`, kind: 'spheres', material: 'stone', channel: 2, tint: '#d8c8b0', points: [[x, 0.92, -0.3]], radius: 0.3, g: 120 },
  { id: `body${seed}`, kind: 'bar', material: 'stone', channel: 1, tint: '#9a8a78', a: [x, 0.55, -0.3], b: [x, -0.7, -0.3], thick: 0.34, g: 160 },
];
const mirrorRot = (side, local) => { const u = up(local, TURN, TURN + 1.6) * (1 - up(local, 10.6, 11.6)); return [0, side * FACE * (1 - 2 * u), 0]; };
const handX = (side) => side * 1.25;
const FACE = 0.95;

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  chain: [[0,[0.03,1.42,-0.07],7.6], [6.2,[-0.11,0.54,-0.03],7.38], [11.2,[-0.43,0.54,-0.02],7.07], [16.2,[-0.76,0.54,-0.01],6.98], [28.6,[-0.4,0.52,0.02],6.8], [36,[-0.54,0.5,0.02],7.52]],
  dragon: [[0,[0.02,1.16,-0.02],7.2], [6.2,[0.01,-0.11,0.02],6.94], [27,[0.2,0.16,0],7.32]],
  stair: [[0,[-0.02,0.81,-0.04],6.6], [7.5,[0.34,0.23,0.03],6.36], [13.9,[0.65,0.26,0.03],6.21], [23.6,[0.21,0.24,-0.04],6.6]],
  mirrors: [[0,[-0.07,1.22,-0.08],7.37], [6.6,[-1.16,0.08,0.05],6], [12,[-0.63,0.08,0.04],6.67], [17.4,[0,1.3,0],5.2], [22.8,[-0.05,0.08,0.01],7.4]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep13d10',
  title: 'Lucas, the Dragon and the ladder of names',
  scenes: [
    {
      id: 'chain', dur: 40, title: 'Lucas\'s chain',
      beats: [
        { at: 0.4, say: 'Lucas: a machine prints theorems, stamping axioms and applying rules by turns.' },
        { at: 5.4, say: 'Fair turns: every axiom and every rule gets its go.' },
        { at: 10.4, say: 'Link by link: codes, so a formal system, so a Gödel sentence.' },
        { at: 15.4, say: 'We see that sentence is true; the machine never prints it.' },
        { at: 20.6, say: 'Build Gödelizing in? Then it is one finite rule, out-Gödeled again.' },
        { at: 25.8, say: 'The weight it hangs: a mind consistent, and able to see it.' },
        { at: 31.0, say: 'This link opens: nobody can always see a system\'s Gödel sentence.' },
        { at: 35.2, say: 'The second cracks: thought may not live at the level of code.' },
      ],
      camera: [V(3, [0, 0.8, 10.4], [0, 0.4, 0], 7.6), V(16, [-0.6, 0.9, 9.2], [-0.6, 0.6, 0], 7.0), V(30, [-1.2, 0.4, 8.8], [-1.2, 0.2, 0], 6.8), V(40, [-0.4, 0.8, 9.8], [-0.4, 0.4, 0], 7.6)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: OPEN - 0.4, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'dragon', dur: 38, title: 'The paper dragon',
      beats: [
        { at: 0.4, say: 'A paper dragon, flat, insisting that it has three dimensions.' },
        { at: 5.4, say: 'Cut two slits and fold: the head pokes through, then the tail.' },
        { at: 10.6, say: 'But the slits and folds are paper too: still the flat page.' },
        { at: 15.8, say: 'Photograph the tangle: flat again, ready for the next trick.' },
        { at: 21.0, say: 'Each photograph is a new system: TNT+G, then TNT+G+G′.' },
        { at: 26.2, say: 'Round three: the camera lands inside its own photograph.' },
        { at: 31.4, say: 'It seems to favour Lucas, who stands outside. But we are dragons too.' },
      ],
      camera: [V(3, [0, 0.4, 9.6], [0, 0.2, 0], 7.2), V(12, [2.4, 1.2, 7.6], [0, 0.2, 0], 6.8), V(18, [0, 0.3, 9.4], [0, 0.2, 0], 7.2), V(38, [-1.2, 0.6, 9.6], [0.2, 0.1, 0], 7.4)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'stair', dur: 39, title: 'The stair of names',
      beats: [
        { at: 0.4, say: 'After ω come ω+1, ω·2, ω², ω^ω: each limit needs a name.' },
        { at: 6.0, say: 'A tower ω, ω^ω, ω^ω^ω: its limit gets an ad hoc name.' },
        { at: 11.6, say: 'No finite tower reaches ε₀, the first ε with ω^ε = ε.' },
        { at: 17.2, say: 'Hand the naming to a program? The irregularities come irregularly.' },
        { at: 22.8, say: 'Church and Kleene: no program names every constructive ordinal.' },
        { at: 28.4, say: 'So Gödelizing has a limit for us too: 250 pounds, never 250 tons.' },
        { at: 33.6, say: 'A vague threshold is still a threshold, unless minds are mystical.' },
      ],
      camera: [V(3, [0.2, 0.6, 10.2], [0, -0.1, 0], 6.6), V(14, [1.4, 1.6, 8.6], [0.6, 0.6, 0], 6.2), V(26, [0.6, 0.4, 9.8], [0.2, 0.0, 0], 6.6), V(39, [0, 0.8, 10.2], [0, 0.0, 0], 6.8)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 27.8, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'mirrors', dur: 40, title: 'Two mirrors at a table',
      beats: [
        { at: 0.4, say: 'Two at a table, each mirror showing only the other\'s face.' },
        { at: 5.8, say: 'Turned on oneself, the glass fogs: nobody sees their own face.' },
        { at: 11.2, say: 'Whiteley: "Lucas cannot consistently assert this sentence."' },
        { at: 16.6, say: 'Assert it and he is inconsistent; refrain, and it is true.' },
        { at: 22.0, say: 'Loocus renames her seeing "womanseeing", so it cannot count.' },
        { at: 27.4, say: 'The new word flakes off: the symmetry stands. Lucas is like us.' },
        { at: 32.8, say: 'Gödel proves neither that minds are machines nor that they are not.' },
      ],
      camera: [V(3, [0, 1.2, 10.0], [0, 0.2, 0], 7.4), V(9, [-1.6, 0.9, 7.4], [-1.2, 0.6, 0], 6.0), V(20, [0, 0.8, 9.8], [0, 0.0, 0], 7.4), V(40, [0.6, 1.2, 10.2], [0, 0.2, 0], 7.6)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.6, dur: 1.2, lift: 0.3 }, { at: 11.8, dur: 1.2, lift: 0.3 }, { at: 27.2, dur: 1.2, lift: 0.3 }],
    },
  ],
}, PHONE));

const RAW_SETS = {
  chain: {
    layout: (local) => {
      const op = up(local, OPEN, OPEN + 1.4); const cr = up(local, CRACK, CRACK + 0.8); const sag = 0.12 * op;
      const out = [{ id: 'ceiling', kind: 'slab', material: 'stone', channel: 1, pos: [CX, 2.95, 0], size: [2.2, 0.3, 1.2], g: 300 }];
      LINKS.forEach((_, i) => {
        const y = LY(i) - (i > 4 ? sag : 0); const plane = i % 2 === 0;
        if (i === 4) {
          out.push({ id: 'link4a', kind: 'tubes', material: 'iron', channel: 2, paths: [loop(CX, y, plane, 'left', 0.09 * op)], thick: 0.045, g: 110 });
          out.push({ id: 'link4b', kind: 'tubes', material: 'iron', channel: 2, paths: [loop(CX, y - sag, plane, 'right', 0.09 * op)], thick: 0.045, g: 110 });
        } else out.push({ id: `link${i}`, kind: 'tubes', material: 'iron', channel: 2, paths: [loop(CX, y, plane)], thick: 0.045, g: 200, ...(i === 1 && cr > 0 ? { tint: '#b0623c' } : {}) });
      });
      [0, 1, 2].forEach((k) => out.push({ id: `weight${k}`, kind: 'slab', material: 'iron', channel: 2, pos: [CX, LY(6) - 0.5 - k * 0.36 - sag, 0], size: [0.6 + 0.12 * k, 0.3, 0.5], alpha: up(local, 25.8 + k * 1.2, 26.6 + k * 1.2), g: 90 }));
      out.push({ id: 'thread', kind: 'cloud', material: 'light', body: false, from: 1, g: 420, k: 1.3, points: (j, count) => { const u = j / count; return [CX + 0.02 * Math.sin(j * 1.7), LY(3) - 0.2 - u * 1.25, 0.03 * Math.cos(j * 2.3)]; } });
      // the press: base, posts, crosshead, a ram that stamps, and the plate showing what it printed last
      const PX = 1.6;
      out.push({ id: 'pbase', kind: 'slab', material: 'iron', channel: 1, pos: [PX, -1.75, 0], size: [2.0, 0.34, 1.0], g: 240 });
      out.push({ id: 'post0', kind: 'bar', material: 'iron', channel: 1, a: [PX - 0.8, -1.58, 0], b: [PX - 0.8, 0.88, 0], thick: 0.06, g: 70 });
      out.push({ id: 'post1', kind: 'bar', material: 'iron', channel: 1, a: [PX + 0.8, -1.58, 0], b: [PX + 0.8, 0.88, 0], thick: 0.06, g: 70 });
      out.push({ id: 'head', kind: 'slab', material: 'iron', channel: 1, pos: [PX, 1.0, 0], size: [1.9, 0.24, 0.6], g: 120 });
      out.push({ id: 'ram', kind: 'slab', material: 'brass', channel: 2, pos: [PX, local < 3 ? 0.4 : ramY(local) - 0.7, 0], size: [1.0, 0.5, 0.5], g: 140 });
      out.push({ id: 'sheet', kind: 'slab', material: 'chalk', channel: 2, pos: [PX, -1.54, 0.05], size: [1.1, 0.05, 0.7], g: 80 });
      out.push({ id: 'plate', kind: 'slab', material: 'iron', channel: 1, pos: [PX, 1.85, -0.05], size: [2.1, 0.62, 0.08], g: 160 });
      out.push({ id: 'printed', kind: 'text', text: PRESSED[printedAt(local) - 1], font: 'mono', height: 0.3, material: 'gold', channel: 3, pos: [PX, 1.78, 0.1], g: 400 });
      return out;
    },
    labels: (local, end) => {
      const out = LINKS.map(([t, tone], i) => ({ id: `l${i}`, text: t, at: [CX + 2.0, LY(i) - (i > 4 ? 0.12 * up(local, OPEN, OPEN + 1.4) : 0), 0.2], tone: i === 1 && local > CRACK ? 'ember' : tone, size: 'xs', alpha: end(10.6 + i * 0.6) }));
      out.push({ id: 'n', text: `printed ${printedAt(local)} of ${PRESSED.length}, every one a theorem`, at: [1.0, -2.3, 0.4], tone: 'light', size: 'xs', alpha: end(5.6) * (1 - up(local, 20.0, 20.6)) });
      out.push({ id: 'op', text: `Gω built in: its own G is not among ${ladderName(0)}…${ladderName(19)}`, at: [0.6, -2.3, 0.4], tone: 'gold', size: 'xs', alpha: up(local, 21.0, 21.6) * (1 - up(local, 30.4, 31.0)) });
      out.push({ id: 'if', text: 'held only by: "if we could always do it"', at: [CX + 2.0, -1.75, 0.3], tone: 'gold', size: 'xs', alpha: end(OPEN + 1.0) });
      return out;
    },
  },
  dragon: {
    layout: (local) => {
      const u = liftAt(local); const pts = foldLift(CURVE, u).map(([x, y, z]) => [x, y, 0.08 + z]);
      const r = Math.max(0, roundAt(local)); const ro = ROUNDS[r]; const slit = local >= ro.cut && local < ro.flash ? up(local, ro.cut, ro.cut + 0.6) : 0;
      const photos = photosAt(local); const camIn = up(local, ROUNDS[2].flash - 0.2, ROUNDS[2].flash + 0.6);
      const out = [
        { id: 'sheet', kind: 'slab', material: 'chalk', channel: 1, pos: [0, 0.25, -0.03], size: [5.0, 3.3, 0.04], g: 500 },
        { id: 'dragon', kind: 'tubes', material: 'thread', channel: 2, tint: '#8c2f1c', paths: [pts], thick: 0.08, g: 600 },
        { id: 'spikes', kind: 'tubes', material: 'thread', channel: 2, tint: '#b8452a', straight: true, paths: SPIKES(pts), thick: 0.035, g: 300 },
        { id: 'jaw', kind: 'tubes', material: 'thread', channel: 2, tint: '#8c2f1c', straight: true, paths: [[pts.at(-1), [pts.at(-1)[0] + 0.45, pts.at(-1)[1] + 0.12, pts.at(-1)[2]], [pts.at(-1)[0] + 0.1, pts.at(-1)[1] - 0.12, pts.at(-1)[2]]], [[pts.at(-1)[0] + 0.1, pts.at(-1)[1] + 0.15, pts.at(-1)[2]], [pts.at(-1)[0] + 0.05, pts.at(-1)[1] + 0.42, pts.at(-1)[2]]]], thick: 0.05, g: 120 },
        { id: 'head', kind: 'spheres', material: 'stone', channel: 2, tint: '#8c2f1c', points: [pts.at(-1)], radius: 0.17, g: 60 },
        { id: 'slitA', kind: 'bar', material: 'iron', channel: 3, a: [-0.75, -0.25, 0.03], b: [-0.75, 0.75, 0.03], thick: 0.025, alpha: slit, g: 50 },
        { id: 'slitB', kind: 'bar', material: 'iron', channel: 3, a: [0.95, -0.15, 0.03], b: [0.95, 0.85, 0.03], thick: 0.025, alpha: slit, g: 50 },
        { id: 'camera', kind: 'slab', material: 'iron', channel: 3, pos: [2.9 - 1.4 * camIn, -1.6 + 0.5 * camIn, 1.4 - 1.36 * camIn], size: [0.8, 0.55, 0.5 - 0.46 * camIn], g: 120 },
        { id: 'lens', kind: 'lens', material: 'glass', channel: 3, pos: [2.9 - 1.4 * camIn - 0.55 * (1 - camIn), -1.6 + 0.5 * camIn, 1.4 - 1.36 * camIn + 0.1 * camIn + 2.0 * camIn * (1 - camIn)], radius: 0.2, thick: 0.12 * (1 - camIn) + 0.02, rot: [0, -Math.PI / 2 * (1 - camIn), 0], g: 60 },
      ];
      for (let k = 0; k < 3; k += 1) { const f = frame(k); for (let e = 0; e < 4; e += 1) out.push({ id: `frame${k}-${e}`, kind: 'bar', material: 'brass', channel: 3, a: f[e], b: f[e + 1], thick: 0.035, alpha: k < photos ? up(local, ROUNDS[k].flash, ROUNDS[k].flash + 0.5) : 0, g: 30 }); }
      return out;
    },
    labels: (local, end) => {
      const photos = photosAt(local);
      return [
        { id: 'depth', text: `depth after photograph ${photos || 1}: ${flatDepth()}`, at: [0, -1.85, 0.4], tone: 'gold', size: 'xs', alpha: up(local, 16.2, 16.8) * end(0) },
        { id: 'sys', text: photos ? `${systemName(photos)}: new sentence ${ladderName(photos)}` : 'TNT', at: [0, 2.35, 0.3], tone: 'light', size: 'xs', alpha: end(1.0) * (1 - up(local, 31.0, 31.6)) },
        { id: 'out', text: 'we see from outside; the dragon cannot', at: [0, 2.35, 0.3], tone: 'dim', size: 'xs', alpha: up(local, 31.8, 32.4) * end(0) },
      ];
    },
  },
  stair: {
    layout: (local) => {
      const out = [];
      for (let i = 0; i < 15; i += 1) out.push({ id: `step${i}`, kind: 'slab', material: 'stone', channel: 1, pos: STEP(i), size: [0.42, 0.26, 1.3], g: 50 });
      PLAQUES.forEach(([i, name, at], k) => {
        const p = STEP(i);
        out.push({ id: `plaque${k}`, kind: 'slab', material: 'iron', channel: 2, pos: [p[0] + (k === 3 ? -0.07 : 0), p[1] + 0.75, -0.62], size: [k === 3 ? 1.1 : 0.9, 0.5, 0.06], g: 90 });
        out.push({ id: `name${k}`, kind: 'text', text: name, font: 'serif', height: 0.36, material: 'gold', channel: 3, pos: [p[0] + (k === 3 ? -0.07 : 0), p[1] + 0.69, -0.5], alpha: up(local, at, at + 0.8), g: 300 });
      });
      out.push({ id: 'fog', kind: 'cloud', material: 'smoke', body: false, g: 900, k: 0.45, points: (j) => { const u = (j * 0.618) % 1; const v = (j * 0.7548) % 1; return [2.2 + u * 1.2, 1.5 + v * 1.3, -0.6 + ((j * 0.37) % 1) * 1.2]; } });
      [0.18, 0.28, 0.42].forEach((r, k) => out.push({ id: `stone${k}`, kind: 'spheres', material: 'stone', channel: 2, points: [[-0.6 + k * 1.0, -1.95 + r, 1.3]], radius: r, from: 1, g: 70 }));
      return out;
    },
    labels: (local, end) => {
      const cmp = ORD_PAIRS.length;
      return [
        { id: 'cmp', text: `${cmp} name pairs compared: all agree`, at: [-0.4, 2.35, 0], tone: 'light', size: 'xs', alpha: up(local, 1.0, 1.6) * (1 - up(local, 6.0, 6.6)) },
        { id: 'tw', text: `${ordName(tower(3))} < ${ordName(tower(4))} < … (20)`, at: [-0.4, 2.35, 0], tone: 'gold', size: 'xs', alpha: up(local, 6.4, 7.0) * (1 - up(local, 13.0, 13.6)) },
        { id: 'eps', text: 'ε₀ = ω^ε₀; no finite tower is', at: [-0.4, 2.35, 0], tone: 'gold', size: 'xs', alpha: up(local, 13.6, 14.2) * (1 - up(local, 22.6, 23.2)) },
        { id: 'ck', text: 'Church–Kleene: cited, not computed', at: [-0.4, 2.35, 0], tone: 'light', size: 'xs', alpha: up(local, 23.2, 23.8) * (1 - up(local, 28.0, 28.6)) },
        { id: 's0', text: 'lifted', at: [-0.6, -1.25, 1.3], tone: 'gold', size: 'xs', alpha: up(local, 29.4, 30.0) * end(0) },
        { id: 's1', text: 'some days', at: [0.4, -1.05, 1.3], tone: 'light', size: 'xs', alpha: up(local, 30.0, 30.6) * end(0) },
        { id: 's2', text: 'never', at: [1.4, -0.85, 1.3], tone: 'ember', size: 'xs', alpha: up(local, 30.6, 31.2) * end(0) },
        { id: 'fogl', text: 'no drawing shows the steps beyond', at: [0.2, 2.35, 0], tone: 'dim', size: 'xs', alpha: up(local, 34.0, 34.6) * end(0) },
      ];
    },
  },
  mirrors: {
    layout: (local) => {
      const fog = up(local, TURN + 1.2, TURN + 2.2) * (1 - up(local, 10.6, 11.6));
      const paint = up(local, 22.4, 23.4) * (1 - up(local, 27.6, 28.8));
      const out = [
        { id: 'top', kind: 'slab', material: 'stone', channel: 1, pos: [0, -0.85, 0], size: [4.6, 0.16, 1.6], g: 400 },
        { id: 'leg0', kind: 'bar', material: 'root', channel: 1, a: [-1.9, -0.95, 0.5], b: [-1.9, -2.0, 0.5], thick: 0.08, g: 50 },
        { id: 'leg1', kind: 'bar', material: 'root', channel: 1, a: [1.9, -0.95, 0.5], b: [1.9, -2.0, 0.5], thick: 0.08, g: 50 },
        ...figure(-SEAT, 0), ...figure(SEAT, 1),
        { id: 'sign', kind: 'slab', material: 'stone', channel: 1, pos: [0, 1.95, -0.4], size: [3.4, 0.6, 0.1], g: 200 },
        { id: 'seeing', kind: 'text', text: 'seeing', font: 'serif', height: 0.4, material: 'gold', channel: 3, pos: [0, 1.88, -0.26], alpha: 1 - paint, g: 360 },
        { id: 'woman', kind: 'text', text: 'womanseeing', font: 'serif', height: 0.4, material: 'chalk', channel: 3, pos: [0, 1.88, -0.25], alpha: paint, from: 2, g: 500 },
        { id: 'flakes', kind: 'cloud', material: 'ash', body: false, from: 3, g: 400, k: 0.6, points: (j) => { const u = (j * 0.618) % 1; const v = (j * 0.7548) % 1; return [-1.3 + u * 2.6, 1.6 - v * 3.4, -0.3 + v * 0.5]; } },
      ];
      [-1, 1].forEach((side) => {
        const rot = mirrorRot(side, local); const x = handX(side);
        out.push({ id: `rim${side}`, kind: 'disc', material: 'brass', channel: 2, pos: [x, 0.35, 0.1], radius: 0.36, thick: 0.06, rot, g: 140 });
        out.push({ id: `glass${side}`, kind: 'lens', material: 'glass', channel: 2, pos: [x + side * 0.03 * Math.cos(rot[1]), 0.35, 0.1], radius: 0.3, thick: 0.05, rot, alpha: 1 - 0.75 * fog, g: 90 });
        out.push({ id: `handle${side}`, kind: 'bar', material: 'brass', channel: 2, a: [x, -0.02, 0.1], b: [x, -0.5, 0.1], thick: 0.05, g: 40 });
        out.push({ id: `fog${side}`, kind: 'cloud', material: 'smoke', body: false, from: 1, to: 2, g: 260, k: 0.55, points: (j) => { const a = (j * 0.618) % 1 * Math.PI * 2; const r = 0.32 * Math.sqrt((j * 0.7548) % 1); return [x + 0.08 * side, 0.35 + r * Math.sin(a), 0.1 + r * Math.cos(a)]; } });
      });
      return out;
    },
    labels: (local, end) => {
      const W = whiteleyWorlds(); const ok = W.filter((w) => w.consistent);
      const row = (w) => `${w.asserts ? 'asserts' : 'silent'}, ${w.value ? 'true' : 'false'}: ${!w.honours ? 'not what W says' : w.consistent ? 'consistent' : 'inconsistent'}`;
      const out = [
        { id: 'shows0', text: 'shows the other', at: [-1.25, 0.95, 0.2], tone: 'light', size: 'xs', alpha: up(local, 1.6, 2.2) * (1 - up(local, TURN, TURN + 0.5)) },
        { id: 'shows1', text: 'shows the other', at: [1.25, 0.95, 0.2], tone: 'light', size: 'xs', alpha: up(local, 2.0, 2.6) * (1 - up(local, TURN, TURN + 0.5)) },
        { id: 'faces', text: `${FACES_N} sitters: each sees ${FACES_N - 1} faces, never their own`, at: [0, 2.6, 0], tone: 'gold', size: 'xs', alpha: up(local, 7.4, 8.0) * (1 - up(local, 11.0, 11.6)) },
      ];
      W.forEach((w, i) => out.push({ id: `w${i}`, text: row(w), at: [0, 1.45 - i * 0.25, 0.3], tone: w.consistent ? 'gold' : 'dim', size: 'xs', alpha: up(local, 16.8 + i * 0.4, 17.4 + i * 0.4) * (1 - up(local, 21.6, 22.2)) }));
      out.push({ id: 'wsum', text: `${ok.length} consistent world: silent, and the sentence true`, at: [0, 2.6, 0], tone: 'gold', size: 'xs', alpha: up(local, 18.6, 19.2) * (1 - up(local, 21.6, 22.2)) });
      out.push({ id: 'g', text: 'the same table as G, with TNT for Lucas', at: [0, 2.6, 0], tone: 'light', size: 'xs', alpha: up(local, 33.0, 33.6) * end(0) });
      return out;
    },
  },
};

const flying = (p, local) => { const c = up(local, ROUNDS[2].flash - 0.2, ROUNDS[2].flash + 0.6); return c > 0 && c < 1 ? floated(p, 'the camera leaps into its own photograph') : p; };
/** What holds each set up (ep13-stand-j.js): posts under the beam, the press's stem and sign rods, an easel under the paper, rods
 *  under the photographs' frames, posts under the plaques, the sign, the sitters and the hand mirrors. */
const SETS = {
  chain: stood(RAW_SETS.chain, (ps, local) => holdUp(ps, {
    ceiling: (p) => [-0.95, 0.95].map((dx, k) => rod(`chain-ceiling-post${k}`, [CX + dx, 2.8, 0], p)),
    ram: (p) => [strut('chain-ram-stem', [p.pos[0], p.pos[1] + 0.25, 0], [p.pos[0], 0.88, 0], p, { thick: 0.03 })],
    plate: (p) => [-0.8, 0.8].map((dx, k) => rod(`chain-plate-rod${k}`, [p.pos[0] + dx, 1.54, -0.05], p, { floorY: 1.12 })),
  })),
  dragon: stood(RAW_SETS.dragon, (ps, local) => holdUp(ps.map((p) => (p.id === 'camera' || p.id === 'lens' ? flying(p, local) : p)), {
    sheet: (p) => [-1.6, 1.6].map((x, k) => rod(`dragon-sheet-leg${k}`, [x, -1.05, -0.12], p)),
    'frame0-0': (p) => [-2.4, 2.4].map((x, k) => rod(`dragon-frame0-rod${k}`, [x, p.a[1], -0.12], p)),
    'frame1-0': (p) => [-2.56, 2.56].map((x, k) => rod(`dragon-frame1-rod${k}`, [x, p.a[1], -0.12], p)),
  })),
  stair: stood(RAW_SETS.stair, (ps) => holdUp(ps, Object.fromEntries(PLAQUES.map(([i], k) => [`plaque${k}`, (p) => [rod(`stair-plaque${k}-post`, [STEP(i)[0], STEP(i)[1] + 0.5, -0.62], p, { floorY: STEP(i)[1] + 0.13 })]])))),
  mirrors: stood(RAW_SETS.mirrors, (ps) => holdUp(ps, {
    sign: (p) => [-1.5, 1.5].map((x, k) => rod(`mirrors-sign-post${k}`, [x, 1.65, -0.4], p, { floorY: -0.77 })),
    body0: (p) => [rod('mirrors-sitter0-post', [-SEAT - 0.05, 0.92, -0.68], p)],
    body1: (p) => [rod('mirrors-sitter1-post', [SEAT + 0.05, 0.92, -0.68], p)],
    'handle-1': (p) => [rod('mirrors-hand0-rod', [handX(-1), -0.5, 0.1], p, { floorY: -0.77 })],
    handle1: (p) => [rod('mirrors-hand1-rod', [handX(1), -0.5, 0.1], p, { floorY: -0.77 })],
  })),
};

// ---- computed checks the labels and proofs share ---------------------------------------------------------------------
const FACES_N = 6;
/** Forty ordinals below ω^(ω·4) with coefficients below 10, from a fixed seed, paired off. */
function ordinalFrom(seed) {
  let a = seed * 7919 + 13; const rnd = (m) => { a = (a * 1103515245 + 12345) % 2147483648; return a % m; };
  const exps = new Set(); const n = 1 + rnd(3); while (exps.size < n) exps.add(rnd(4) * 10 + rnd(10));
  return [...exps].sort((x, y) => y - x).map((e) => [e >= 10 ? (e % 10 ? [[ONE, Math.floor(e / 10)], [[], e % 10]] : [[ONE, Math.floor(e / 10)]]) : nat(e), 1 + rnd(9)]);
}
const ORD_PAIRS = Array.from({ length: 40 }, (_, i) => [ordinalFrom(2 * i + 1), ordinalFrom(2 * i + 2)]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'J. R. Lucas, "Minds, Machines and Gödel" (1961); C. H. Whiteley\'s reply (1962); Kleene\'s O; Epsilon numbers, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Kleene%27s_O',
  note: 'A deep dive of episode 13. Lucas\'s argument and its replies are told in our own words; the dragon is our drawing, not Escher\'s print. The press, the photographs, the ordinal names and Whiteley\'s worlds are computed; the Church–Kleene theorem is cited, not computed.',
});

export const PROOFS = Object.freeze({
  'lucas.press': P('the press prints 20 distinct MIU theorems by fair turns, and for k = 0..19 the schema Gω contains the ladder sentence of TNT+G+…+G(k) but not the Gödel sentence of TNT+Gω itself', () => {
    let cases = 0;
    const iCount = (s) => [...s].filter((c) => c === 'I').length;
    for (const s of PRESSED) { cases += 1; if (!/^M[IU]*$/.test(s) || iCount(s) % 3 === 0) return fail(cases, `${s} is no theorem`); }
    if (new Set(PRESSED).size !== PRESSED.length) return fail(cases, 'printed twice');
    const own = sentenceOf(OMEGA_SYSTEM);
    for (let k = 0; k < 20; k += 1) { cases += 1; if (!isOmegaAxiom(ladderSentence(k)) || ladderSentence(k) === own) return fail(cases, `k = ${k}`); }
    if (isOmegaAxiom(own)) return fail(cases, 'Gω foresaw its own sentence');
    return { ok: true, cases };
  }),
  'lucas.photo': P('for 20 rounds a fold lifts the dragon off the sheet and the photograph returns every depth to 0, while each round\'s system adds a sentence no earlier system had', () => {
    let cases = 0; const seen = new Set();
    for (let r = 0; r < 20; r += 1) {
      cases += 1; const lifted = foldLift(CURVE, 0.5 + r / 40);
      if (!(depthOf(lifted) > 0) || depthOf(photograph(lifted)) !== 0) return fail(cases, `round ${r}`);
      const s = ladderSentence(r + 1); if (seen.has(s) || !systemName(r + 1).endsWith(ladderName(r))) return fail(cases, `system ${r}`); seen.add(s);
    }
    return { ok: true, cases };
  }),
  'lucas.ordinals': P('forty ordinals below ω^(ω·4) compare in Cantor normal form exactly as their values at ω = 10 do, and the towers ω, ω^ω, … rise for 20 steps with ω^t above every t (no fixed point below ε₀)', () => {
    let cases = 0;
    for (const [a, b] of ORD_PAIRS) { cases += 1; const v = atTen(a) === atTen(b) ? 0 : atTen(a) < atTen(b) ? -1 : 1; if (cmpOrd(a, b) !== v) return fail(cases, `${ordName(a)} vs ${ordName(b)}`); }
    for (let n = 1; n <= 20; n += 1) { cases += 1; if (cmpOrd(tower(n), tower(n + 1)) !== -1 || cmpOrd(wPow(tower(n)), tower(n)) !== 1) return fail(cases, `tower ${n}`); }
    if (ordName(W2) !== 'ω^2' || ordName(OMEGA) !== 'ω') return fail(cases, 'names');
    return { ok: true, cases };
  }),
  'lucas.whiteley': P('in all four worlds of Whiteley\'s sentence only "silent, and true" is consistent, and in all four worlds of G (with soundness) only "unprovable, and true"', () => {
    let cases = 0;
    for (const w of whiteleyWorlds()) { cases += 1; if (w.consistent !== (!w.asserts && w.value)) return fail(cases, JSON.stringify(w)); }
    for (const provG of [true, false]) for (const trueG of [true, false]) { cases += 1; const ok = godelWorlds().some((w) => w.provG === provG && w.trueG === trueG); if (ok !== (!provG && trueG)) return fail(cases, `G ${provG} ${trueG}`); }
    return { ok: true, cases };
  }, { cases: 8, domain: 'the 4 (asserts, true) worlds of Whiteley\'s sentence and the 4 (provable, true) worlds of G' }),
  'lucas.faces': P('at tables of 2 to 21 sitters each sees every face but their own, and each face is seen by all the others: the asymmetry Loocus claims never appears', () => {
    let cases = 0;
    for (let n = 2; n <= 21; n += 1) {
      cases += 1; const s = facesSeen(n);
      if (!s.every((seen, i) => seen.length === n - 1 && !seen.includes(i))) return fail(cases, `n = ${n}`);
      if (!Array.from({ length: n }, (_, j) => s.filter((seen) => seen.includes(j)).length).every((c) => c === n - 1)) return fail(cases, `n = ${n} symmetry`);
    }
    return { ok: true, cases };
  }),
});

export const ANCHORS = Object.freeze({ domain: 'Iron, paper and stone', anchors: Object.freeze([
  Object.freeze({ noun: 'chain', shares: 'holds only as long as every one of its links holds' }),
  Object.freeze({ noun: 'paper', shares: 'a flat sheet that can be cut and folded yet stays a sheet' }),
  Object.freeze({ noun: 'staircase', shares: 'steps climbed one by one up to landings that need names' }),
  Object.freeze({ noun: 'photograph', shares: 'flattens whatever stands before it into one more flat sheet' }),
]) });

export const CAST = Object.freeze([
  part('Lucas\'s argument', 'chain', 'iron', 'chain', 'a conclusion that stands only if every step of the argument does', 'a hanging chain that holds only if each link holds', 'lucas.press',
    'a real chain would fall at the open link; this one hangs on a thread of "if we could always do it"'),
  part('a system that simulates stepping out', 'paper', 'chalk', 'dragon', 'each extension of a system is again one flat formal system', 'a cut and folded sheet that every photograph makes flat again', 'lucas.photo',
    'the drawing needs an outsider with a camera; the theorem is about what the system can do from inside'),
  part('the names of the stages', 'staircase', 'stone', 'stair', 'limit stages ω, ω·2, ω², ω^ω, ε₀ each need a new name', 'a stair whose landings get plaques, the last cut by hand', 'lucas.ordinals',
    'no stair shows infinitely many steps under one landing, and a human threshold is vague where the theorem is exact'),
  part('seeing from outside', 'mirror', 'glass', 'mirrors', 'each can judge the other\'s sentence, none their own', 'hand mirrors that show only the other sitter', 'lucas.whiteley',
    'faces are seen with eyes, consistency is not; a fogged mirror is an image, not a proof'),
  part('the renamed ability', 'shards', 'glass', 'mirrors', 'calling the other side\'s act by a new name to deny it counts', 'a new word painted over "seeing" that flakes away', 'lucas.faces',
    'paint flakes by weather; the renaming fails because it was asserted, not shown'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  chain: "our toy press: MIU by fair turns",
  dragon: "our paper dragon, not Escher's",
  mirrors: { text: "our toy worlds", up: 0.86 },
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
