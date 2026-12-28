/**
 * Episode 16, deep dive 12: "Characters, Author and the return" (plan s6.dv17, docs/rebuild/geb-study/coverage/s6.json;
 * answers in phase3/dl-six-part-ricercar.md, clusters D to F). It branches from the palace: two brass automata, one in a
 * glass case and one outside, each winding the other while a typewriter takes the judges' questions, until the doors open
 * and they have swapped places; sand castles, each a character, smoothed by a wave while every grain stays on the beach,
 * and a stone stair whose landing was not the top; and a spiral stair of themes whose last step is its first, an octave
 * up. The mutual quine, the verdicts, the host's bytes, both self-references and the stair are computed
 * (js/core/geb/vortex-cinema.js). Dialogue lines are our own paraphrase; no line of the book is quoted.
 */
import { withModels } from '../dive-kit.js';
import { sourceOf, runToy, ASSIGN, VERDICTS, host, byQuote, byCode, readQuote, readCode, encode } from '../../core/geb/vortex-cinema.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { glassCase, under, strut, bracket, phonedPlay } from './ep16-stand-e.js';

const fadeIn = (local, a, b) => { const u = Math.min(1, Math.max(0, (local - a) / (b - a))); return u * u * (3 - 2 * u); };
const VIEW = (pos, look, span = 7.0) => ({ pos, look, span });
const lerp3 = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);

// ---- the winders -----------------------------------------------------------------------------------------------------
const IN = [-1.35, -1.0, -0.2]; const OUT = [1.35, -1.0, -0.2];
const swap = (local) => fadeIn(local, 22.4, 25.0);
// while they swap, Turing passes in front and Babbage behind, so the two never run through each other
const ARC = 0.3; const arc = (local) => ARC * Math.sin(Math.PI * swap(local));
const posOf = (who, local) => { const u = swap(local); const p = who === 'Turing' ? lerp3(IN, OUT, u) : lerp3(OUT, IN, u); p[2] += (who === 'Turing' ? 1 : -1) * arc(local); return p; };
const doorOpen = (local) => fadeIn(local, 21.6, 22.4) * (1 - fadeIn(local, 25.2, 26.0));
const automaton = (id, p, local, face) => [
  { id: `${id}-legs`, kind: 'bar', material: 'brass', channel: 2, a: [p[0], p[1] - 0.85, p[2]], b: [p[0], p[1] - 0.1, p[2]], thick: 0.08, g: 30 },
  { id: `${id}-body`, kind: 'slab', material: 'brass', channel: 2, pos: [p[0], p[1] + 0.25, p[2]], size: [0.5, 0.7, 0.32], g: 80 },
  { id: `${id}-head`, kind: 'spheres', material: 'brass', channel: 2, points: [[p[0], p[1] + 0.82, p[2]]], radius: 0.2, g: 40 },
  { id: `${id}-key`, kind: 'gear', material: 'brass', channel: 3, pos: [p[0] - face * 0.4, p[1] + 0.3, p[2]], radius: 0.18, teeth: 6, angle: local * 2.2, rot: [0, Math.PI / 2, 0], g: 40 },
  { id: `${id}-arm`, kind: 'bar', material: 'brass', channel: 2, a: [p[0] + face * 0.25, p[1] + 0.45, p[2]], b: [p[0] + face * 0.75, p[1] + 0.3, p[2] + 0.1], thick: 0.05, g: 20 },
];
const DESK = { id: 'desk', kind: 'slab', material: 'iron', channel: 1, pos: [0, -1.5, 0.9], size: [0.9, 0.18, 0.6], g: 80 };
const ROUNDS = Array.from({ length: 20 }, (_, i) => i).reduce((acc) => [...acc, runToy(acc.at(-1))], [sourceOf('Turing')]);
const ROUND_OK = ROUNDS.every((s, i) => s === sourceOf(i % 2 ? 'Babbage' : 'Turing'));
const roundAt = (local) => Math.max(0, Math.min(20, Math.floor((local - 6.0) / 0.25)));
const typed = (local) => (local < 16.6 ? '' : local < 18.6 ? 'Q: a sonnet, please' : local < 20.6 ? 'X: a limerick instead' : 'Y: bored of chess');

// ---- sand castles -------------------------------------------------------------------------------------------------
const CASTLES = ['Achilles', 'Tortoise', 'Crab', 'Babbage', 'Turing'];
const castleX = (i) => -2.0 + i * 1.0;
const waveX = (local) => -5 + 10 * fadeIn(local, 10.6, 14.0);
const HOST = host(24); const STOPPED = HOST.stop(); const SAME_BYTES = STOPPED.memory.every((b, i) => b === HOST.memory[i]);
const STAIR = (k) => [1.0 + k * 0.32, -1.6 + k * 0.22, -2.0 - k * 0.12];

// ---- the spiral --------------------------------------------------------------------------------------------------
const NS = 13; const stepAt = (k) => { const a = (k / 12) * Math.PI * 2; return [1.3 * Math.cos(a), -1.7 + k * 0.3, 1.3 * Math.sin(a)]; };
const LANDINGS = ['formal systems', 'recursion', 'figure and ground', 'self-reference', 'hierarchies'];
const TWENTY = ['yields falsehood', 'is a sentence', 'this', 'Achilles', 'a ricercar', 'MU', 'S0=0', 'G', 'the Crab', 'quoted', 'Tumbolia', 'Turing', 'Babbage', 'figure', 'ground', 'canon', 'BACH', 'loop', 'self', 'return'];
const SAME20 = TWENTY.every((s) => JSON.stringify(readQuote(byQuote(s))) === JSON.stringify(readCode(byCode(s))));
// the camera circles the stair, so the column and the next treads pass over step 0's carving for a while; neither carving is
// covered during the caption that names them (27.4 s to the end)
const CIRCLE = 'the camera circles the stair; both carved C are uncovered while their caption is up';
const camSpiral = (t) => { const a = 0.6 + t * 0.12; return { pos: [7.0 * Math.cos(a), -0.2 + t * 0.08, 7.0 * Math.sin(a)], look: [0, -0.9 + t * 0.07, 0], span: 6.2 }; };

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay); the typed
// line is read close at the desk while the judges speak, then the frame opens to show the two swap
const FRAMES = Object.freeze({
  winders: [[0, [0.03, 0.33, -0.13], 6.2], [6.6, [0.06, -0.61, 0], 6.2], [17.4, [0, -0.61, 0.03], 3.1], [22.4, [0.06, -0.61, 0], 6.2]],
  sandcastles: [[0, [0.08, -0.39, -0.17], 5], [6.6, [0.12, -0.78, -0.34], 5], [12, [0.22, -1.61, -0.42], 6.4], [17.4, [0.49, -0.92, -0.98], 6.4], [22.6, [1.64, -1.09, -1.99], 6.12], [27.8, [2.92, -0.13, -3.22], 5.66]],
  spiral: [[0, [-0.13, -0.16, 0.09], 6.2], [6.6, [-0.17, 0.29, 0.11], 6.2]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep16d12',
  title: 'Characters, Author and the return',
  scenes: [
    {
      id: 'winders', dur: 32, title: 'Two figures winding each other',
      beats: [
        { at: 0.4, say: 'Babbage writes a program: Alan Turing, six times as clever as himself.' },
        { at: 5.8, say: 'The program repeats his announcement, names swapped: it has written Babbage.' },
        { at: 11.2, say: 'Each winds the other. Which of them is the machine?' },
        { at: 16.6, say: 'A test: typed questions to two screens. Four judges, four verdicts.' },
        { at: 22.0, say: 'Doors open at once, and the two have swapped places.' },
        { at: 27.4, say: 'Only the hand that drew both, outside the picture, settles it.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.4, 7.2], [0, -0.5, 0], 6.2) }, { at: 32, ...VIEW([0.8, 0.8, 7.0], [0, -0.4, 0], 6.2) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'sandcastles', dur: 32, title: 'Sand castles and a stair',
      beats: [
        { at: 0.4, say: 'Achilles learns he is a character, speaking lines another mind wrote.' },
        { at: 5.8, say: 'Dream people, hiccups and characters live on a host, their stage.' },
        { at: 11.2, say: 'A wave comes, and the castles are gone; every grain is still there.' },
        { at: 16.6, say: 'What is lost is the pattern, not the sand.', concept: 'Tumbolia' },
        { at: 21.8, say: 'The Author may be a hiccup in a higher author\'s brain.' },
        { at: 27.0, say: 'Each landing seemed the top; the stair climbs on.' },
      ],
      camera: [{ at: 3, ...VIEW([0.2, 0.2, 6.6], [0, -1.2, 0], 6.4) }, { at: 20, ...VIEW([0.6, 0.6, 6.2], [0.6, -0.9, -1], 6.4) }, { at: 32, ...VIEW([3.2, 2.2, 5.0], [3.0, 1.0, -3.4], 5.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 12.6, dur: 1.6, stagger: 0.3, lift: 0.4 }],
    },
    {
      id: 'spiral', dur: 32, title: 'A stair whose last step is its first',
      beats: [
        { at: 0.4, say: 'The Crab: in LISP a program can speak of itself directly.' },
        { at: 5.8, say: 'The Author: no reference is direct; every one runs through a code.' },
        { at: 11.2, say: 'Quote a sentence, or number it: one self-reference, built two ways.' },
        { at: 16.6, say: 'The Crab improvises but cannot say how: perhaps a Gödelian limit.' },
        { at: 22.0, say: 'Landings: formal systems, recursion, figure and ground, self-reference, hierarchies.' },
        { at: 27.4, say: 'The last step is the first, an octave up: back to the Introduction.', concept: 'strange loop' },
      ],
      camera: [{ at: 3, ...camSpiral(0) }, { at: 12, ...camSpiral(9) }, { at: 22, ...camSpiral(19) }, { at: 32, ...camSpiral(29) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}, FRAMES));

const SETS = {
  winders: {
    layout: (local) => {
      const t = posOf('Turing', local); const b = posOf('Babbage', local);
      return [
        { id: 'floor', kind: 'slab', material: 'stone', tint: '#5a4a3a', channel: 1, pos: [0, -1.95, 0], size: [6.4, 0.1, 3.6], g: 300 },
        // the case: four thin panes and a lid, its door sliding back along the side while the two swap
        ...glassCase('case', [IN[0], -0.55, IN[2]], [1.6, 2.7, 1.3], doorOpen(local), { material: 'glass', tint: '#d8e6f0', channel: 1, g: 220 }),
        ...automaton('turing', t, local, 1), ...automaton('babbage', b, local, -1),
        DESK, ...under('desk', DESK),
        { id: 'paper', kind: 'slab', material: 'chalk', channel: 1, pos: [0, -1.2, 0.75], size: [0.6, 0.42, 0.03], rot: [-0.25, 0, 0], g: 60 },
        { id: 'line', kind: 'text', text: typed(local), font: 'mono', material: 'iron', channel: 2, pos: [0, -1.12, 0.86], height: 0.07, rot: [-0.25, 0, 0], alpha: typed(local) ? 1 : 0, grains: false },
      ];
    },
    labels: (local, end) => {
      const r = roundAt(local);
      return [
        { id: 't', text: 'Turing', at: [posOf('Turing', local)[0], 0.25 + 0.4 * Math.sin(Math.PI * swap(local)), -0.2], tone: 'gold', size: 'xs', alpha: end(1.0) },
        { id: 'b', text: 'Babbage', at: [posOf('Babbage', local)[0], 0.25, -0.2], tone: 'gold', size: 'xs', alpha: end(1.0) },
        { id: 'q', text: r ? `round ${r}: each program printed the other, byte for byte: ${ROUND_OK ? 'yes' : 'no'}` : '', at: [0, 1.15, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 6.2, 6.8) * (1 - fadeIn(local, 16.2, 16.6)) },
        { id: 'v', text: `${ASSIGN.length} who-is-where pairs · Crab: ${VERDICTS[0].says} · Tortoise: ${VERDICTS[1].says}`, at: [0, 1.15, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 17.0, 17.6) * (1 - fadeIn(local, 21.6, 22.0)) },
        { id: 'room', text: 'the room holding both: the Author\'s level', at: [0, 1.15, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 27.8, 28.4) * end(0) },
        { id: 'wind', text: 'winding stands in for programming', at: [0, -2.35, 0.9], tone: 'light', size: 'xs', alpha: fadeIn(local, 11.6, 12.2) * end(0) },
      ];
    },
  },
  sandcastles: {
    layout: (local) => {
      const upper = Array.from({ length: 6 }, (_, k) => ({ id: `upper${k}`, kind: 'slab', material: 'stone', channel: 1, pos: [STAIR(9 + k)[0] + 0.6, STAIR(9 + k)[1] + 0.1, STAIR(9 + k)[2] - 0.3], size: [0.9, 0.22, 0.5], alpha: fadeIn(local, 26.6, 28.0), g: 30, from: 1 }));
      const out = [
        { id: 'beach', kind: 'slab', material: 'stone', tint: '#b89c70', channel: 1, pos: [0, -1.95, 0], size: [7.0, 0.1, 4.0], g: 260 },
        { id: 'sea', kind: 'water', material: 'water', channel: 3, pos: [waveX(local), -1.82, 0.3], radius: 2.2, alpha: fadeIn(local, 10.4, 11.0) * (1 - fadeIn(local, 14.0, 15.0)), grains: false },
        ...Array.from({ length: 8 }, (_, k) => ({ id: `stair${k}`, kind: 'slab', material: 'stone', channel: 1, pos: STAIR(k), size: [0.9, 0.22, 0.5], g: 40 })),
        { id: 'landing', kind: 'slab', material: 'stone', tint: '#9a9080', channel: 1, pos: [STAIR(8)[0] + 0.3, STAIR(8)[1], STAIR(8)[2]], size: [1.4, 0.22, 0.9], g: 60 },
        ...upper,
        // the flight above stands on the landing on one short iron post
        strut('upper-post', [4.3, STAIR(8)[1] + 0.11, -3.27], [4.3, upper[0].pos[1] - 0.11, -3.27], upper[0]),
        { id: 'castles', kind: 'cloud', material: 'sand', body: false, to: 1, g: 3000, points: (j) => { const i = j % 5; const u = ((j * 7919) % 1000) / 1000; const v = ((j * 104729) % 997) / 997; const h = 0.9 * u; const r = 0.42 * (1 - u * 0.75); const a = v * Math.PI * 2; const tower = (j % 3 === 0) ? 0.25 : 0; return [castleX(i) + r * Math.cos(a) + (tower ? 0.25 * Math.cos(j) : 0), -1.88 + h + tower * u, 0.4 + r * Math.sin(a)]; } },
        { id: 'flat', kind: 'cloud', material: 'sand', body: false, from: 1, g: 3000, points: (j) => [-2.6 + 5.2 * ((j * 7919) % 1000) / 1000, -1.88 + 0.03 * ((j * 13) % 7) / 7, 0.4 + 0.9 * (((j * 104729) % 997) / 997 - 0.5)] },
      ];
      return out;
    },
    labels: (local, end) => [
      ...CASTLES.map((c, i) => ({ id: `c${i}`, text: c, at: [castleX(i), -0.7, 0.4], tone: 'light', size: 'xs', alpha: fadeIn(local, 1.0 + i * 0.3, 1.6 + i * 0.3) * (1 - fadeIn(local, 11.6, 12.4)) })),
      { id: 'host', text: `host stopped: ${SAME_BYTES ? 'every byte where it was' : 'bytes changed'} · guests running: ${HOST.running} → ${STOPPED.running}`, at: [0, -0.6, 0.4], tone: 'gold', size: 'xs', alpha: fadeIn(local, 14.6, 15.2) * (1 - fadeIn(local, 21.4, 21.8)) },
      { id: 'feel', text: 'castles feel nothing; the dialogue says its beings do', at: [0, -0.95, 0.4], tone: 'ember', size: 'xs', alpha: fadeIn(local, 17.2, 17.8) * (1 - fadeIn(local, 21.4, 21.8)) },
      { id: 'canned', text: 'canned lines, felt as free: Achilles is not satisfied', at: [0, -0.6, 0.4], tone: 'light', size: 'xs', alpha: fadeIn(local, 22.2, 22.8) * (1 - fadeIn(local, 26.6, 27.0)) },
      { id: 'top', text: 'the landing that seemed the top', at: [STAIR(8)[0] + 0.3, STAIR(8)[1] + 0.5, STAIR(8)[2]], tone: 'gold', size: 'xs', alpha: fadeIn(local, 27.4, 28.0) * end(0) },
    ],
  },
  spiral: {
    layout: (local) => {
      const out = [
        { id: 'column', kind: 'bar', material: 'stone', channel: 1, a: [0, -1.95, 0], b: [0, 2.6, 0], thick: 0.28, g: 200, covers: CIRCLE },
        { id: 'shaft', kind: 'cloud', material: 'light', body: false, g: 700, points: (j) => [0.6 * (((j * 7919) % 1000) / 1000 - 0.5), 3.4 - 5.2 * ((j * 104729) % 997) / 997, 0.6 * (((j * 31) % 97) / 97 - 0.5)] },
      ];
      for (let k = 0; k < NS; k += 1) {
        const p = stepAt(k); const a = (k / 12) * Math.PI * 2;
        const step = { id: `step${k}`, kind: 'slab', material: 'stone', ...(k % 12 === 0 ? { tint: '#d8cbb0' } : {}), channel: 1, pos: p, size: [1.1, 0.12, 0.42], rot: [0, -a, 0], g: 30, ...(k >= 1 && k <= 4 ? { covers: CIRCLE } : {}) };
        // each tread is held out from the column by a thin iron bracket under its inner end
        out.push(step, { ...bracket(`step${k}-bracket`, 0.28, step), ...(k >= 1 && k <= 4 ? { covers: CIRCLE } : {}) });
      }
      [0, 12].forEach((k, i) => { const p = stepAt(k); out.push({ id: `mark${i}`, kind: 'text', ...(i === 0 ? { overlaps: 'the first C drops below as the camera climbs the spiral' } : {}), text: 'C', font: 'serif', material: 'gold', channel: 2, pos: [p[0] + 0.2, p[1] + 0.16, p[2]], height: 0.3, rot: [-Math.PI / 2, 0, -(k / 12) * Math.PI * 2 - Math.PI / 2], g: 300 }); });
      out.push({ id: 'twoways', kind: 'text', text: byQuote('MU'), font: 'mono', material: 'gold', channel: 3, pos: [0, 0.2, 1.7], height: 0.3, alpha: fadeIn(local, 11.4, 12.4) * (1 - fadeIn(local, 21.4, 21.8)), grains: false });
      out.push({ id: 'twoways2', kind: 'text', text: `MU ${encode('MU')}`, font: 'mono', material: 'gold', channel: 3, pos: [0, -0.2, 1.7], height: 0.3, alpha: fadeIn(local, 12.4, 13.4) * (1 - fadeIn(local, 21.4, 21.8)), grains: false });
      return out;
    },
    labels: (local, end) => {
      const land = Math.max(0, Math.min(4, Math.floor((local - 22.0) / 1.0)));
      return [
        { id: 'same', text: `20 sentences, quoted or coded: ${SAME20 ? 'alike' : 'differ'}`, at: [0, 0.75, 1.7], tone: 'light', size: 'xs', alpha: fadeIn(local, 13.6, 14.2) * (1 - fadeIn(local, 21.4, 21.8)) },
        { id: 'code', text: 'even LISP\'s quote is a code, only an invisible one', at: [0, 1.1, 1.7], tone: 'gold', size: 'xs', alpha: fadeIn(local, 6.2, 6.8) * (1 - fadeIn(local, 10.8, 11.2)) },
        { id: 'limit', text: 'an analogy, not a theorem', at: [0, 1.1, 1.7], tone: 'ember', size: 'xs', alpha: fadeIn(local, 17.0, 17.6) * (1 - fadeIn(local, 21.4, 21.8)) },
        { id: 'land', text: LANDINGS[land], at: [stepAt(1 + land * 2)[0], stepAt(1 + land * 2)[1] + 0.5, stepAt(1 + land * 2)[2]], tone: 'gold', size: 'xs', alpha: fadeIn(local, 22.2, 22.8) * (1 - fadeIn(local, 27.0, 27.4)) },
        { id: 'oct', text: `step 12: C again, ${Math.floor(12 / 12)} octave above step 0`, at: [stepAt(12)[0], stepAt(12)[1] + 0.5, stepAt(12)[2]], tone: 'gold', size: 'xs', alpha: fadeIn(local, 27.6, 28.2) * end(0) },
        { id: 'under', text: 'the stair returns in space; the book, in understanding', at: [0, 2.85, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 29.0, 29.6) * end(0) },
      ];
    },
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Turing test; Computing Machinery and Intelligence; Quine (computing); Kleene\'s recursion theorem; The Musical Offering, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Quine_(computing)',
  note: 'A deep dive of episode 16. The automata, castles and stairs are our own; the dialogue is paraphrased, never quoted. The toy language of the mutual quine, the host and its guests, and the two codings are our own models; every round, verdict, byte and step is computed.',
});

export const ANCHORS = Object.freeze({ domain: 'Clockwork and the beach', anchors: Object.freeze([
  Object.freeze({ noun: 'clockwork', shares: 'runs only once something outside it has wound it' }),
  Object.freeze({ noun: 'cage', shares: 'holds one figure apart while the other stands outside' }),
  Object.freeze({ noun: 'sand', shares: 'stays on the beach when the shape it held is gone' }),
]) });

export const PROOFS = Object.freeze({
  'd12.quine': P('Turing\'s program prints Babbage\'s and Babbage\'s prints Turing\'s, byte for byte, for twenty rounds', () => {
    let cases = 0; let src = sourceOf('Turing');
    for (let i = 1; i <= 20; i += 1) { cases += 1; src = runToy(src); if (src !== sourceOf(i % 2 ? 'Babbage' : 'Turing')) return fail(cases, `round ${i}`); }
    return { ok: true, cases };
  }),
  'd12.judges': P('the four who-is-where assignments of Turing and Babbage to screens X and Y each fit at least one judge\'s verdict, so the test as played picks none out', () => {
    let cases = 0;
    for (const a of ASSIGN) { cases += 1; if (!VERDICTS.some((v) => v.fits.some((f) => f[0] === a[0] && f[1] === a[1]))) return fail(cases, a.join('/')); }
    return { ok: true, cases };
  }, { cases: 4, domain: 'every assignment of Turing or Babbage to the two screens' }),
  'd12.host': P('a host running 24 guests, when stopped, keeps every byte of its memory and runs no guest', () => {
    let cases = 0; const h = host(24); const s = h.stop();
    for (let g = 0; g < 24; g += 1) { cases += 1; for (let c = 0; c < 8; c += 1) if (s.memory[g * 8 + c] !== h.memory[g * 8 + c]) return fail(cases, `guest ${g}`); }
    return s.running === 0 && h.running === 24 ? { ok: true, cases } : fail(cases, 'still running');
  }),
  'd12.code': P('twenty sentences made to refer to themselves by quotation and by numeric code read back to the same pair, and step 12 of the stair has the pitch of step 0, one octave up', () => {
    let cases = 0;
    for (const s of TWENTY) { cases += 1; const q = readQuote(byQuote(s)); const c = readCode(byCode(s)); if (!q || q[0] !== s || q[1] !== s || c[0] !== s || c[1] !== s) return fail(cases, s); }
    return (NS - 1) % 12 === 0 && Math.floor((NS - 1) / 12) === 1 ? { ok: true, cases } : fail(cases, 'stair');
  }),
});

export const CAST = Object.freeze([
  part('two programs that wrote each other', 'clockwork', 'brass', 'winders', 'Turing\'s program prints Babbage\'s, which prints Turing\'s', 'two brass automata, each winding the key in the other\'s back', 'd12.quine',
    'clockwork implies both are mere machines, while the dialogue leaves open which is; winding is not programming'),
  part('a test that cannot tell who is where', 'cage', 'glass', 'winders', 'four judges read four verdicts into the same replies', 'a glass case with one figure inside and one outside, until they swap', 'd12.judges',
    'a case shows who is inside at a glance; behind screens, nothing shows'),
  part('a character who dissolves', 'sand', 'sand', 'sandcastles', 'when the host changes state, the pattern goes and the substrate stays', 'sand castles smoothed by a wave, every grain still on the beach', 'd12.host',
    'castles neither speak nor feel; the dialogue claims its beings do'),
  part('a book that returns to its start', 'staircase', 'stone', 'spiral', 'the last step is the first, one level up', 'a spiral stone stair whose last step has the first one\'s carving, an octave higher', 'd12.code',
    'the stair returns in space; the book returns in understanding, which stone cannot hold'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  winders: "our toy language for the mutual quine",
  sandcastles: "our toy host and its guests",
  spiral: { text: "our two toy codings", up: 0.86 },
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
