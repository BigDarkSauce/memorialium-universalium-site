/**
 * Episode 16, deep dive 11: "Pipes, cages and a dry stone" (plan s6.dv14, docs/rebuild/geb-study/coverage/s6.json; answers
 * in phase3/ch20.md, "Symbol and object in modern music and art" and "Three vortices where all levels cross"). It branches
 * from the bridge: a white gallery whose glass case turns a word into an exhibit and a fruit dish onto a blank canvas;
 * smoke that spells its own denial and thins to smudges, a crate that becomes art only inside the frame, and a wall that
 * says "ism"; a stone basin whose loop of markers tightens to one, around a dry stone the water never reaches; and a ring
 * of brass bells that climbs twelve semitones and lands where it began (Shepard tones). Every quotation depth, reading,
 * loop, radius and weight is computed (js/core/geb/vortex-cinema.js). No Magritte or Escher picture is reproduced.
 */
import { withModels } from '../dive-kit.js';
import { quote, unquote, QUOTED, SMOKE_READINGS, smokeConsistent, CRATE, hashText, insideLoop, copyRadius, KEYS } from '../../core/geb/vortex-cinema.js';
import { shepard } from '../../core/geb/strange-cinema.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { strut, floated, phonedPlay } from './ep16-stand-e.js';

const fadeIn = (local, a, b) => { const u = Math.min(1, Math.max(0, (local - a) / (b - a))); return u * u * (3 - 2 * u); };
const VIEW = (pos, look, span = 7.0) => ({ pos, look, span });
const lerp3 = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);

// ---- the gallery -----------------------------------------------------------------------------------------------------
const gallery = () => [
  { id: 'floor', kind: 'slab', material: 'stone', tint: '#c9c3b8', channel: 1, pos: [0, -1.95, 0], size: [7.0, 0.1, 5.0], g: 300 },
  { id: 'wall', kind: 'slab', material: 'chalk', channel: 1, pos: [0, 0.4, -2.0], size: [7.0, 4.8, 0.12], g: 400 },
];
const CASE = [-0.9, -0.55, 0]; // the vitrine's centre
const vitrine = (id = 'case') => [
  { id: `${id}-plinth`, kind: 'slab', material: 'stone', tint: '#e8e2d6', channel: 1, pos: [CASE[0], -1.45, 0], size: [1.4, 0.9, 1.0], g: 160 },
  { id: `${id}-glass`, kind: 'slab', material: 'glass', tint: '#dfeaf2', channel: 1, pos: [CASE[0], -0.45, 0], size: [1.3, 1.1, 0.9], g: 200, behindGlass: 'the quoted word is displayed inside a clear glass vitrine' },
];
const qDepth = (local) => (local < 22.0 ? 0 : local < 27.4 ? 1 : 2);
const ROUND = QUOTED.every((w) => [0, 1, 2, 3].every((k) => { const u = unquote(quote(w, k)); return u.s === w && u.depth === k; }));

// ---- smoke and the crate ---------------------------------------------------------------------------------------------
const DOOR = [3.0, -1.65, 1.2]; const SPOT = [1.0, -1.65, 0.2];
const crateAt = (local) => (local < 16.6 ? DOOR : lerp3(DOOR, SPOT, fadeIn(local, 16.8, 19.0)));
const inside = (local) => local > 19.0;
const H_OUT = hashText(JSON.stringify(CRATE)); const H_IN = hashText(JSON.stringify(CRATE));
const SMOKE_TEXT = 'NOT A MESSAGE';

// ---- the basin -------------------------------------------------------------------------------------------------------
const B = [0, -1.5, 0]; const BR = 2.1;
const markersAt = (local) => (local < 11.2 ? 3 : local < 14.0 ? 2 : local < 16.6 ? 1 : local < 21.0 ? 6 : 3);
const MARK = (i, n) => { const a = (i / n) * Math.PI * 2 + 0.4; return [B[0] + 1.45 * Math.cos(a), B[1], B[2] + 1.45 * Math.sin(a)]; };
const LOOPS = [3, 2, 1, 6].map((k) => insideLoop(k));
const R24 = copyRadius(24);

// ---- the bells -------------------------------------------------------------------------------------------------------
const stepAt = (local) => Math.max(0, Math.min(12, Math.floor((local - 11.2) / 0.85)));
const OCT = 6; const SPEC0 = JSON.stringify(shepard(0).map((p) => p.weight.toFixed(9)));
const SPEC12 = JSON.stringify(shepard(12).map((p) => p.weight.toFixed(9)));
const bellAt = (k) => { const a = -Math.PI / 2 + (k / 12) * Math.PI * 2; return [2.1 * Math.cos(a), 2.1 * Math.sin(a)]; };

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  vitrine: [[0, [0.02, 0.45, -0.14], 6.4], [17.4, [-0.3, 0.34, -0.14], 5.91]],
  smoke: [[0, [0.07, 1.31, -0.02], 6.58], [6.6, [-0.29, 0.36, 0.03], 5.07], [12, [-0.25, 0.36, 0.01], 4.42], [17.4, [0.54, 0.34, -0.15], 6.01], [28.2, [0.31, 0.26, -0.02], 6.75]],
  basin: [[0, [0.02, -1.15, 0.07], 4.8], [22.8, [0.02, -0.55, 0.11], 5.45], [28.2, [0.1, 0.6, 0.1], 4.69]],
  bells: [[0, [0.03, 1.07, -0.13], 6.2], [6.6, [0.01, 0.25, 0.01], 6.2]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep16d11',
  title: 'Pipes, cages and a dry stone',
  scenes: [
    {
      id: 'vitrine', dur: 32, title: 'A glass case',
      beats: [
        { at: 0.4, say: 'In the twentieth century, music and art began to show, not say.' },
        { at: 5.8, say: 'Cage assembled sounds with no code: twelve radios, whatever stations played.' },
        { at: 11.2, say: 'Lockwood set a piano burning: the sound is mentioned, not used.' },
        { at: 16.6, say: 'Magritte set a fruit dish on a blank canvas: depicted on depicting.' },
        { at: 22.0, say: 'Put a word in a case and it is shown, not said: mention.', concept: 'use and mention' },
        { at: 27.4, say: 'Quote it again, and the mention itself is mentioned.' },
      ],
      camera: [{ at: 3, ...VIEW([0.4, 0.6, 7.4], [0, -0.4, 0], 6.4) }, { at: 32, ...VIEW([-1.0, 0.4, 6.0], [-0.4, -0.5, 0], 5.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'smoke', dur: 32, title: 'Smoke, a crate, and ism',
      beats: [
        { at: 0.4, say: 'Smoke curls from a painted pipe and spells a message: not a message.' },
        { at: 5.8, say: 'Find it, and it denies itself; miss it, and you miss the point.' },
        { at: 11.2, say: 'Step close: the letters are only smudges of smoke, saying nothing.' },
        { at: 16.6, say: 'A crate on a gallery floor: why does the janitor not throw it out?' },
        { at: 22.0, say: 'A frame makes meaning; even the absence of code becomes a code.' },
        { at: 27.4, say: 'A suffix with no prefix: ism. Art asking what art is.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.8, 7.8], [0, 0.4, 0], 6.6) }, { at: 13, ...VIEW([-0.6, 0.9, 4.2], [-0.4, 0.7, 0], 4.2) }, { at: 19, ...VIEW([1.2, 0.4, 7.0], [0.6, -0.6, 0], 6.0) }, { at: 32, ...VIEW([0.4, 0.8, 7.6], [0.2, 0.4, 0], 6.6) }],
      shots: [{ at: 0.4, dur: 3.4, stagger: 0.6, lift: 0.8 }, { at: 11.4, dur: 1.8, stagger: 0.4, lift: 0.4 }],
    },
    {
      id: 'basin', dur: 32, title: 'A dry stone in a whirlpool',
      beats: [
        { at: 0.4, say: 'A gallery inside a town, inside a picture, inside a viewer\'s mind.' },
        { at: 5.8, say: 'Three kinds of in: inclusion, depiction, representation. Round, and back again.' },
        { at: 11.2, say: 'Lift one marker: two steps. Lift another: the picture is in itself.' },
        { at: 16.6, say: 'Add markers and the loop widens, like water that climbs to its source.' },
        { at: 22.0, say: 'At the centre, a blank no finite drawing can fill, seen from outside.', concept: 'incompleteness' },
        { at: 27.4, say: 'Lenstra and de Smit completed the map: infinitely many copies fill it.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 5.4, 3.4], [0, -1.5, 0], 6.6) }, { at: 20, ...VIEW([2.4, 3.6, 4.4], [0, -1.4, 0], 6.0) }, { at: 32, ...VIEW([0.6, 2.4, 3.4], [0, -1.4, 0], 4.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'bells', dur: 34, title: 'Bells that rise forever',
      beats: [
        { at: 0.4, say: 'The Endlessly Rising Canon climbs a whole tone each time round.' },
        { at: 5.8, say: 'Six steps of two semitones: twelve, an octave. Back, but higher.' },
        { at: 11.2, say: 'Shepard tones fix it: every octave sounds at once, each weighted.' },
        { at: 16.6, say: 'As the notes rise, the top fades out and a new bottom fades in.' },
        { at: 22.0, say: 'After twelve steps, the sound is exactly where it began.', concept: 'Shepard tone' },
        { at: 27.4, say: 'The author says Bach hid his name near the ricercar\'s end.' },
        { at: 31.0, say: 'Gödel, Escher, Bach: three vortices; the self, a fourth.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 1.2, 7.4], [0, 0.2, 0], 6.8) }, { at: 34, ...VIEW([1.6, 1.0, 7.2], [0, 0.2, 0], 6.8) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}, FRAMES));

const SETS = {
  vitrine: {
    layout: (local) => {
      const d = qDepth(local); const w = quote('sound', d); const float = fadeIn(local, 21.6, 23.0);
      return [
        ...gallery(), ...vitrine(),
        { id: 'word', kind: 'text', text: w, font: 'serif', material: 'gold', channel: 2, pos: lerp3([-2.6, 1.4, 0.8], [CASE[0], -0.45, 0], float), height: 0.34, alpha: fadeIn(local, 21.6, 22.2), grains: false },
        { id: 'easel-l', kind: 'bar', material: 'root', channel: 1, a: [1.2, -1.9, 0.4], b: [1.6, 0.4, 0.0], thick: 0.04, g: 40 },
        { id: 'easel-r', kind: 'bar', material: 'root', channel: 1, a: [2.4, -1.9, 0.4], b: [2.0, 0.4, 0.0], thick: 0.04, g: 40 },
        { id: 'canvas', kind: 'slab', material: 'chalk', channel: 1, pos: [1.8, -0.35, 0.24], size: [1.5, 1.1, 0.05], rot: [-0.12, 0, 0], g: 200 },
        // the canvas rests on a thin iron ledge laid across the front of the legs
        strut('easel-ledge', [1.25, -0.92, 0.292], [2.35, -0.92, 0.292], { channel: 1 }),
        { id: 'dish', kind: 'disc', material: 'brass', channel: 2, pos: [1.8, 0.3, 0.1], radius: 0.38, thick: 0.06, rot: [Math.PI / 2, 0, 0], alpha: fadeIn(local, 16.6, 17.6), g: 60 },
        { id: 'fruit', kind: 'spheres', material: 'gold', tint: '#d94a2a', channel: 3, points: [[1.65, 0.45, 0.1], [1.9, 0.47, 0.15], [1.8, 0.62, 0.05]], radius: 0.13, alpha: fadeIn(local, 16.8, 17.8), g: 60 },
        { id: 'flame', kind: 'cloud', material: 'fire', body: false, g: 400, points: (j, n) => { const u = (j / n); const a = u * 40; return [-2.6 + 0.4 * Math.sin(a) * (1 - u), -1.6 + u * 1.2, -1.2 + 0.3 * Math.cos(a)]; } },
        { id: 'piano', kind: 'slab', material: 'stone', tint: '#1d1a18', channel: 1, pos: [-2.6, -1.55, -1.2], size: [1.2, 0.7, 0.8], g: 120 },
      ];
    },
    labels: (local, end) => [
      { id: 'cage', text: 'Imaginary Landscape No. 4 (1951): 12 radios, 24 players', at: [0, 2.3, -1.9], tone: 'light', size: 'xs', alpha: fadeIn(local, 6.0, 6.6) * (1 - fadeIn(local, 10.8, 11.2)) },
      { id: 'lock', text: 'Annea Lockwood, Piano Burning (1968): the book spells her Anna', at: [-2.0, 0.2, -1.2], tone: 'ember', size: 'xs', alpha: fadeIn(local, 11.4, 12.0) * (1 - fadeIn(local, 16.2, 16.6)) },
      { id: 'sense', text: 'the depicted thing stands on the surface that depicts it', at: [1.8, 1.25, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 17.4, 18.0) * (1 - fadeIn(local, 21.6, 22.0)) },
      { id: 'depth', text: `depth ${qDepth(local)}: ${['used', 'mentioned', 'the mention mentioned'][qDepth(local)]}`, at: [CASE[0], 0.45, 0.2], tone: 'gold', size: 'xs', alpha: fadeIn(local, 22.4, 23.0) * end(0) },
      { id: 'round', text: `${QUOTED.length} words quoted to depth 3 and back: ${ROUND ? 'all return' : 'some lost'}`, at: [CASE[0], 0.8, 0.2], tone: 'light', size: 'xs', alpha: fadeIn(local, 28.0, 28.6) * end(0) },
      { id: 'loose', text: 'a case shows objects; quotation shows words: alike only loosely', at: [0.6, -2.35, 1.2], tone: 'light', size: 'xs', alpha: fadeIn(local, 24.4, 25.0) * end(0) },
    ],
  },
  smoke: {
    layout: (local) => {
      const c = crateAt(local); const fr = inside(local) ? 1 : 0;
      const out = [
        ...gallery(),
        { id: 'canvas', kind: 'slab', material: 'chalk', tint: '#efe8da', channel: 1, pos: [-1.0, 0.5, -1.86], size: [3.0, 2.2, 0.05], g: 200 },
        { id: 'stem', kind: 'bar', material: 'root', channel: 2, a: [-2.0, -0.2, -1.785], b: [-1.39, -0.113, -1.785], thick: 0.05, g: 40 },
        { id: 'bowl', kind: 'bar', material: 'root', channel: 2, a: [-1.28, -0.25, -1.725], b: [-1.22, 0.1, -1.725], thick: 0.11, g: 40 },
        { id: 'words', kind: 'text', text: SMOKE_TEXT, font: 'serif', material: 'smoke', body: false, pos: [-0.85, 0.95, -1.6], height: 0.36, to: 1, g: 3900 },
        { id: 'smudge', kind: 'cloud', material: 'smoke', body: false, from: 1, g: 2200, points: (j) => [-0.85 + 2.2 * (((j * 7919) % 1000) / 1000 - 0.5), 0.95 + 0.4 * (((j * 104729) % 997) / 997 - 0.5), -1.6 + 0.1 * ((j * 31) % 7) / 7] },
        { id: 'crate', kind: 'slab', material: 'chalk', tint: '#9a7a50', channel: 2, pos: [c[0], c[1], c[2]], size: CRATE.size, g: 160 },
        { id: 'ism', kind: 'text', text: 'ism', font: 'serif', material: 'gold', channel: 3, pos: [1.8, 1.4, -1.86], height: 0.9, alpha: fadeIn(local, 27.4, 28.4), grains: false },
      ];
      const [w, h] = [CRATE.size[0] + 0.3, CRATE.size[1] + 0.3]; const y = SPOT[1]; const x = SPOT[0]; const z = SPOT[2] - 0.4;
      [[[-w / 2, -h / 2], [w / 2, -h / 2]], [[w / 2, -h / 2], [w / 2, h / 2]], [[w / 2, h / 2], [-w / 2, h / 2]], [[-w / 2, h / 2], [-w / 2, -h / 2]]].forEach(([a, b], i) => out.push({ id: `frame${i}`, kind: 'bar', material: 'gold', channel: 3, a: [x + a[0], y + a[1] + 0.05, z], b: [x + b[0], y + b[1] + 0.05, z], thick: 0.035, alpha: fr * fadeIn(local, 19.2, 20.0), grains: false }));
      return out;
    },
    labels: (local, end) => {
      const r = SMOKE_READINGS[local < 11.2 ? 0 : 1];
      return [
        { id: 'read', text: `${r.read ? 'read' : 'not read'}: ${r.why}`, at: [-0.85, 1.75, -1.6], tone: r.read ? 'ember' : 'light', size: 'xs', alpha: fadeIn(local, 6.0, 6.6) * (1 - fadeIn(local, 16.2, 16.6)) },
        { id: 'hash', text: `the crate, outside: ${H_OUT} · inside: ${H_IN}: the same object`, at: [1.0, -0.55, 0.4], tone: 'light', size: 'xs', alpha: fadeIn(local, 20.0, 20.6) * (1 - fadeIn(local, 27.0, 27.4)) },
        { id: 'frame', text: 'only the frame differs', at: [1.0, -0.85, 0.4], tone: 'gold', size: 'xs', alpha: fadeIn(local, 21.0, 21.6) * (1 - fadeIn(local, 27.0, 27.4)) },
        { id: 'johns', text: 'Johns, Rauschenberg: objects as symbols of themselves', at: [0, 2.6, -1.8], tone: 'light', size: 'xs', alpha: fadeIn(local, 22.4, 23.0) * (1 - fadeIn(local, 27.0, 27.4)) },
        { id: 'is', text: '"is" in "ism": half used, half mentioned', at: [0.8, 0.6, -1.8], tone: 'light', size: 'xs', alpha: fadeIn(local, 28.4, 29.0) * end(0) },
      ];
    },
  },
  basin: {
    layout: (local) => {
      const m = markersAt(local); const out = [
        ...Array.from({ length: 20 }, (_, k) => { const a = (k / 20) * Math.PI * 2; const b = ((k + 1) / 20) * Math.PI * 2; return { id: `rim${k}`, kind: 'bar', material: 'stone', channel: 1, a: [B[0] + BR * Math.cos(a), B[1], B[2] + BR * Math.sin(a)], b: [B[0] + BR * Math.cos(b), B[1], B[2] + BR * Math.sin(b)], thick: 0.13, g: 24 }; }),
        { id: 'bed', kind: 'disc', material: 'stone', channel: 1, pos: [B[0], B[1] - 0.4, B[2]], radius: BR, thick: 0.12, rot: [Math.PI / 2, 0, 0], g: 200 },
        { id: 'water', kind: 'water', material: 'water', channel: 3, pos: [B[0], B[1] - 0.05, B[2]], radius: BR - 0.1, g: 300 },
        { id: 'dry', kind: 'spheres', material: 'stone', tint: '#c8b89a', channel: 2, points: [[B[0], B[1] + 0.05, B[2]]], radius: 0.3, g: 80 },
        { id: 'spiral', kind: 'cloud', material: 'light', body: false, g: 900, points: (j, n) => { const u = j / n; const th = u * Math.PI * 2 * 1.6; const r = 1.7 * 256 ** (-th / (Math.PI * 2)) + 0.32 * (1 - u) * 0; return [B[0] + Math.max(0.33, r) * Math.cos(th), B[1] + 0.02, B[2] + Math.max(0.33, r) * Math.sin(th)]; } },
      ];
      for (let i = 0; i < 6; i += 1) { const p = MARK(i, m); out.push({ id: `mark${i}`, kind: 'bar', material: 'stone', tint: '#9a8f80', channel: 1, a: [p[0], B[1] - 0.2, p[2]], b: [p[0], B[1] + 0.75, p[2]], thick: 0.11, alpha: i < m ? 1 : 0, grains: i < 3 }); }
      const leaves = Array.from({ length: 5 }, (_, i) => { const a = local * 0.7 + (i / 5) * Math.PI * 2; const r = 1.15 + 0.08 * Math.sin(local + i); return [B[0] + r * Math.cos(a), B[1] + 0.02, B[2] + r * Math.sin(a)]; });
      out.push(floated({ id: 'leaves', kind: 'spheres', material: 'gold', tint: '#6f9a3a', channel: 3, points: leaves, radius: 0.07, grains: false }, 'leaves afloat on the water, carried round by the whirl'));
      return out;
    },
    labels: (local, end) => {
      const m = markersAt(local); const L = LOOPS[[3, 2, 1, 6].indexOf(m)];
      return [
        { id: 'loop', text: L ? `${m} step${m === 1 ? '' : 's'}: ${L.steps.map((s) => s.from).join(' in ')} … back: ${L.back ? 'yes' : 'no'}` : '', at: [0, 0.75, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 1.0, 1.6) * (1 - fadeIn(local, 21.6, 22.0)) },
        { id: 'kinds', text: 'in: includes · depicts · represents', at: [0, 1.1, -0.3], tone: 'light', size: 'xs', alpha: fadeIn(local, 6.0, 6.6) * (1 - fadeIn(local, 21.6, 22.0)) },
        { id: 'dry', text: `copy 24 of the centre: ${R24.toExponential(1)} of the first, never 0`, at: [0, 0.75, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 22.2, 22.8) * end(0) },
        { id: 'placed', text: 'here the stone is only placed; in the print, the rules force the blank', at: [0, 1.1, -0.3], tone: 'ember', size: 'xs', alpha: fadeIn(local, 23.4, 24.0) * end(0) },
        { id: 'ls', text: 'the hole belongs to finite drawing, not to the structure', at: [0, 1.45, -0.6], tone: 'gold', size: 'xs', alpha: fadeIn(local, 27.8, 28.4) * end(0) },
      ];
    },
  },
  bells: {
    layout: (local) => {
      const k = stepAt(local); const spec = shepard(k);
      const out = [
        { id: 'base', kind: 'disc', material: 'stone', channel: 1, pos: [0, -1.85, 0], radius: 2.6, thick: 0.16, rot: [Math.PI / 2, 0, 0], g: 300 },
        { id: 'frame', kind: 'bar', material: 'iron', channel: 1, a: [0, -1.8, -0.4], b: [0, 1.9, -0.4], thick: 0.05, g: 60 },
        ...Array.from({ length: 12 }, (_, i) => { const [x, z] = bellAt(i); return { id: `peg${i}`, kind: 'bar', material: 'iron', channel: 1, a: [x * 0.9, -1.8, z * 0.6], b: [x * 0.9, -1.45, z * 0.6], thick: 0.03, g: 10 }; }),
      ];
      for (const p of spec) {
        const y = -1.3 + p.x * 0.55; const r = 0.42 - p.x * 0.05;
        const bell = { id: `bell${p.o}`, kind: 'bowl', material: 'brass', channel: 2, pos: [0, y + r * 0.6, 0], radius: r, depth: r * 0.9, rot: [Math.PI, 0, 0], alpha: Math.max(0.02, p.weight), grains: false };
        // each bell hangs from the post on a short iron hook over its crown
        const top = y + r * 1.5 + 0.022;
        out.push(bell, strut(`bell${p.o}-hook`, [0, top, -0.352], [0, top, 0], bell));
      }
      out.push({ id: 'smoke', kind: 'cloud', material: 'smoke', body: false, g: 500, points: (j, n) => { const u = j / n; return [0.35 * Math.sin(u * 30), 1.55 + u * 0.5, 0.35 * Math.cos(u * 30)]; } });
      out.push({ id: 'marker', kind: 'spheres', material: 'gold', channel: 3, points: [[bellAt(k % 12)[0] * 0.9, -1.4, bellAt(k % 12)[1] * 0.6]], radius: 0.1, grains: false });
      return out;
    },
    labels: (local, end) => {
      const k = stepAt(local); const key = Math.max(0, Math.min(6, Math.floor((local - 1.0) / 0.8)));
      return [
        { id: 'key', text: `${KEYS[key]}${key === 6 ? ', an octave up: 6 × 2 = 12 semitones' : ''}`, at: [0, 1.8, 0], tone: key === 6 ? 'ember' : 'gold', size: 'xs', alpha: fadeIn(local, 1.0, 1.6) * (1 - fadeIn(local, 10.8, 11.2)) },
        { id: 'step', text: `step ${k} of 12 · ${k === 12 ? (SPEC12 === SPEC0 ? 'the same sound as step 0' : 'different') : 'rising'}`, at: [0, 1.8, 0], tone: k === 12 ? 'gold' : 'light', size: 'xs', alpha: fadeIn(local, 11.4, 12.0) * end(0) },
        { id: 'oct', text: `${OCT} octaves at once; the loudest in the middle`, at: [0, 2.1, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 12.4, 13.0) * end(0) },
        { id: 'hide', text: 'it closes only by hiding the octave', at: [0, -2.35, 1.0], tone: 'ember', size: 'xs', alpha: fadeIn(local, 22.6, 23.2) * end(0) },
        { id: 'name', text: 'Shepard, not "Shephard" as the figure has it', at: [0, 2.4, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 17.0, 17.6) * (1 - fadeIn(local, 26.8, 27.2)) },
        { id: 'bach', text: 'B-A-C-H in two high voices: the author\'s claim', at: [0, 2.4, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 27.6, 28.2) * end(0) },
      ];
    },
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Imaginary Landscape; Annea Lockwood; Use-mention distinction; Print Gallery (M. C. Escher); Shepard tone; Canon per tonos, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Shepard_tone',
  note: 'A deep dive of episode 16. No Magritte, Escher or Johns picture is reproduced: the gallery, case, crate, basin and bells are our own. Lenstra and de Smit, "The Mathematical Structure of Escher\'s Print Gallery", Notices of the AMS, 2003. Every depth, reading, loop, radius and weight is computed.',
});

export const ANCHORS = Object.freeze({ domain: 'Gallery and belfry', anchors: Object.freeze([
  Object.freeze({ noun: 'cage', shares: 'holds a thing apart so it is looked at, not used' }),
  Object.freeze({ noun: 'frame', shares: 'turns whatever stands inside it into something to interpret' }),
  Object.freeze({ noun: 'bell', shares: 'rings in many octaves at once, one heard as its pitch' }),
]) });

export const PROOFS = Object.freeze({
  'd11.quote': P('each of 24 words quoted 0 to 3 times comes back whole when unquoted, with its depth of mention counted', () => {
    let cases = 0;
    for (const w of QUOTED) { cases += 1; for (let k = 0; k <= 3; k += 1) { const u = unquote(quote(w, k)); if (u.s !== w || u.depth !== k) return fail(cases, `${w} at ${k}`); } }
    return { ok: true, cases };
  }),
  'd11.frame': P('both readings of the smoke are consistent only as stated (a message that denies itself, or smudges that say nothing), and the crate in and out of the frame is one object', () => {
    let cases = 0;
    for (const r of SMOKE_READINGS) { cases += 1; if (!smokeConsistent(r)) return fail(cases, r.why); }
    return hashText(JSON.stringify(CRATE)) === H_IN && H_IN === H_OUT ? { ok: true, cases } : fail(cases, 'crate');
  }, { cases: 2, domain: 'the two readings of the smoke, read or not' }),
  'd11.inside': P('for loops of 1 to 24 markers, the "in" steps chain place to place and come back to the gallery; one marker puts it in itself', () => {
    let cases = 0;
    for (let k = 1; k <= 24; k += 1) { cases += 1; const L = insideLoop(k); if (!L.back || L.steps.length !== k || (k === 1) !== !!L.selfIn) return fail(cases, `${k} markers`); }
    return copyRadius(24) > 0 && copyRadius(24) < copyRadius(23) ? { ok: true, cases } : fail(cases, 'radius');
  }),
  'd11.shepard': P('for each of the twelve semitone steps the Shepard spectrum rises, and after twelve it equals the start exactly, while the canon\'s six whole tones make twelve semitones', () => {
    let cases = 0; const w = (k) => JSON.stringify(shepard(k).map((p) => p.weight.toFixed(9)));
    for (let k = 1; k <= 12; k += 1) { cases += 1; if (k < 12 && w(k) === w(0)) return fail(cases, `step ${k} already back`); if (k === 12 && w(k) !== w(0)) return fail(cases, 'not back'); }
    return 6 * 2 === 12 && KEYS[0] === KEYS[6] ? { ok: true, cases } : fail(cases, 'keys');
  }, { cases: 12, domain: 'the twelve semitone steps of one octave' }),
});

export const CAST = Object.freeze([
  part('a word shown, not used', 'cage', 'glass', 'vitrine', 'quotation marks hold a word apart, as a glass case holds an object', 'a glass case where a floating word freezes into an exhibit', 'd11.quote',
    'quoting a word and showing an object differ; the case unifies them only loosely'),
  part('the frame effect', 'frame', 'gold', 'smoke', 'whatever is framed gains an aura of meaning, even a denial of meaning', 'a gold frame round a plain crate on a gallery floor', 'd11.frame',
    'a frame adds nothing to the crate; the meaning is in the viewers, and the smoke must turn to smudges to destroy itself'),
  part('a loop of levels with a hole at its centre', 'whirlpool', 'water', 'basin', 'gallery in town in picture in mind, round to the gallery; the centre stays blank', 'a stone basin of turning water around a dry stone', 'd11.inside',
    'the stone is only placed, while the print\'s blank is forced by finite drawing; and this loop is finite, unlike derivations in TNT'),
  part('a tone that rises forever', 'bell', 'brass', 'bells', 'every octave sounds at once, the top fading as a new bottom swells', 'brass bells in six octaves, rung up twelve steps', 'd11.shepard',
    'the bells close only by hiding the octave from the ear; derivations hide nothing and do not close'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  vitrine: "our own case, not a painting",
  smoke: "our own crate, not a painting",
  basin: { text: "our basin, not Escher's print", up: 0.86 },
  bells: "our own bells",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
