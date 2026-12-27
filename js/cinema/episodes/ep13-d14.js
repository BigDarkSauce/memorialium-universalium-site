/**
 * Episode 13, deep dive 14: "Bells up to epsilon zero" (plan s4.dv28, docs/rebuild/geb-study/coverage/s4.json; the dialogue
 * Birthday Cantatatata..., retold in our own words with Figure and Ground in the parts, not quoted). It branches from the
 * patching scene. Bronze bells hang on a branch, one more for each question, while the title on the sign stutters. A row of
 * bells is recast into one bell marked ω, the row goes on, and big bells are recast into ω². Bells stack into a tower ω,
 * ω^ω, ω^ω^ω; the last gets a new name, ε₀, and one more hangs unnamed. Last, each bell carries its own G, a card says
 * "uncle", and there is soup. The ordinals are computed in Cantor normal form (js/core/geb/incompleteness-cinema.js); the
 * dialogue's "2ω" is corrected on screen to ω·2 (2·ω is ω).
 */
import { withModels } from '../dive-kit.js';
import { span } from '../../core/cinema/timeline.js';
import { nat, wPow, OMEGA, ONE, cmpOrd, ordName, tower, ladderName, patches, tableOf, outside } from '../../core/geb/incompleteness-cinema.js';
import { makeDive, indexOf, part, P, fail } from '../dive-kit.js';
import { stood, holdUp, under, rod, bounds, span as upright, phonedPlay, GROUND, FLOOR } from './ep13-stand-k.js';

const V = (at, pos, look, s = 7.0) => ({ at, pos, look, span: s });
const up = (local, a, b) => span(local, a, b);

// ---- computed ---------------------------------------------------------------------------------------------------------
/** The premises of question n + 1: the three first statements and the answers 1..n. */
export const premises = (n) => ['button', 'tune', 'his word', ...Array.from({ length: n }, (_, i) => `yes ${i + 1}`)];
/** An ordinal below ω³ from a triple: ω²·a + ω·b + c. */
export const triple = ([a, b, c]) => [...(a ? [[nat(2), a]] : []), ...(b ? [[ONE, b]] : []), ...(c ? [[[], c]] : [])];
/** n·α for a finite n: the infinite terms stay, the finite tail is multiplied (so 2·ω = ω, while ω·2 = ω + ω). */
export const leftNat = (n, a) => a.map(([e, c]) => (e.length ? [e, c] : [e, n * c]));
const TRIPLES = []; for (let a = 0; a < 10; a += 1) for (let b = 0; b < 10; b += 1) for (let c = 0; c < 10; c += 1) TRIPLES.push([a, b, c]);
const PATCHED = patches(tableOf(4, 30, 3), 20);

// ---- bells -----------------------------------------------------------------------------------------------------------
/** A bell: a brass pan turned mouth down, a clapper below; few grains of its own (the branch carries the gathering). */
const bell = (id, [x, y, z], r, material = 'brass', alpha = 1, from, to, stem = true) => [
  { id, kind: 'bowl', material, channel: 2, pos: [x, y, z], radius: r, depth: r * 1.35, rot: [Math.PI, 0, 0], alpha, g: 8, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) },
  { id: `${id}c`, kind: 'spheres', material: 'gold', channel: 2, points: [[x, y - r * 0.25, z]], radius: r * 0.18, alpha, g: 8, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) },
  // the clapper's thin stem up into the crown (a bell on a spindle has the spindle instead)
  ...(stem ? [{ id: `${id}-stem`, kind: 'bar', material: 'iron', channel: 2, grains: false, a: [x, y - r * 0.25, z], b: [x, y + r * 1.3, z], thick: Math.max(0.01, r * 0.04), alpha, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) }] : []),
];
const BRANCH = Array.from({ length: 30 }, (_, i) => { const u = i / 29; return [-3.3 + 6.6 * u, 2.05 + 0.12 * Math.sin(u * 7), 0.15 * Math.cos(u * 5)]; });
const ringsAt = (local) => Math.max(1, Math.min(8, Math.floor((local - 1.0) / 3.2) + 1));
const TITLE = (k) => `Cantata${'ta'.repeat(Math.max(0, k - 1))}…`;

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  bells: [[0, [0.03, 1.74, -0.03], 7], [7.8, [0.29, 0.17, -0.02], 6.76]],
  omega: [[0, [0.06, 1.53, 0.01], 7], [8, [0.03, 0.22, 0.04], 6.89]],
  epsilon: [[0, [0.03, 1.2, -0.02], 6.99], [7.2, [0.21, 0.18, 0.02], 6.56]],
  uncle: [[0, [0, 1.49, -0.01], 7], [6.4, [0.15, 0.31, -0.01], 6.95]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep13d14',
  title: 'Bells up to epsilon zero',
  scenes: [
    {
      id: 'bells', dur: 31, title: 'One more bell',
      beats: [
        { at: 0.4, say: 'Figure\'s May birthday: a button, a tune, and Figure\'s own word.' },
        { at: 5.6, say: 'May Ground conclude it? Is that logical? Is it enough?' },
        { at: 10.8, say: 'Each question takes all the earlier answers as one more premise.' },
        { at: 16.0, say: 'Carroll\'s regress: a rule written down as a premise needs another rule.' },
        { at: 21.2, say: 'The title stutters as the questions do: cantata, tata, tata…' },
        { at: 26.0, say: 'No finite stock of yeses closes it; only using the rule would.' },
      ],
      camera: [V(3, [0, 0.8, 9.4], [0, 0.8, 0], 7.0), V(16, [1.2, 1.2, 8.4], [0.6, 1.0, 0], 6.4), V(31, [0, 0.8, 9.6], [0, 0.6, 0], 7.0)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'omega', dur: 28, title: 'Answer schema ω',
      beats: [
        { at: 0.4, say: 'Figure answers all at once: yes to every question. Answer schema ω.' },
        { at: 5.8, say: 'A new object, so a new question: ω+1, ω+2, then ω·2.' },
        { at: 11.2, say: 'Schemas ω, ω·2, ω·3 bundled together make ω², not an exit.' },
        { at: 16.6, say: 'The dialogue writes 2ω; in ordinal arithmetic 2·ω is just ω.' },
        { at: 22.0, say: 'An infinite row cannot be melted: each casting is a naming.' },
      ],
      camera: [V(3, [0, 0.8, 9.6], [0, 0.6, 0], 7.0), V(14, [0, 1.4, 9.0], [0, 0.9, 0], 6.8), V(28, [0, 1.0, 9.8], [0, 0.6, 0], 7.0)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.6, dur: 1.4, lift: 0.5 }, { at: 11.0, dur: 1.4, lift: 0.5 }],
    },
    {
      id: 'epsilon', dur: 28, title: 'The tower and ε₀',
      beats: [
        { at: 0.4, say: 'Past ω³ and ω^ω climbs the tower ω, ω^ω, ω^ω^ω…' },
        { at: 5.8, say: 'Bundle the whole tower: the old names run out. Call it ε₀.' },
        { at: 11.2, say: 'ε₀ is the first ordinal with ω^ε = ε; no finite tower reaches it.' },
        { at: 16.6, say: 'Every name is a finite description; every named stage invites a question.' },
        { at: 22.0, say: 'Church–Kleene: no mechanical naming reaches every constructive ordinal.' },
      ],
      camera: [V(3, [0, 0.4, 9.6], [0, 0.3, 0], 7.0), V(12, [1.0, 1.4, 8.6], [0.2, 1.0, 0], 6.4), V(28, [0, 0.6, 9.8], [0, 0.4, 0], 7.0)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 21.8, dur: 1.4, lift: 0.4 }],
    },
    {
      id: 'uncle', dur: 32, title: 'The uncle\'s birthday',
      beats: [
        { at: 0.4, say: 'Each schema is one more axiom; each question, a new system\'s G.' },
        { at: 5.6, say: 'T, T+G, T+G+G′: twenty steps, a fresh unprovable row each time.' },
        { at: 11.0, say: 'Every instance yes; the general line no rule of the system reaches.' },
        { at: 16.4, say: 'That rule is the ω-rule. With it, proofs stop being finite.' },
        { at: 21.8, say: 'Then Ground\'s birthday turns out its uncle\'s: almost the same.' },
        { at: 27.0, say: 'Proof is not compulsion; Ground may still refuse. Soup, then.' },
      ],
      camera: [V(3, [0, 0.8, 9.6], [0, 0.6, 0], 7.0), V(20, [0.6, 0.6, 9.0], [0.2, 0.0, 0], 6.8), V(32, [0, 0.6, 9.6], [0, 0.2, 0], 7.0)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 21.6, dur: 1.4, lift: 0.4 }],
    },
  ],
}, PHONE));

const SETS = {
  bells: {
    layout: (local) => {
      const k = ringsAt(local);
      const out = [
        { id: 'branch', kind: 'tubes', material: 'root', channel: 1, paths: [BRANCH], thick: 0.09, g: 500 },
        { id: 'sign', kind: 'slab', material: 'stone', channel: 1, pos: [0, -0.3, -0.2], size: [5.4, 0.8, 0.14], g: 400 },
        { id: 'title', kind: 'text', text: TITLE(Math.min(k, 4)), font: 'serif', height: 0.44, material: 'gold', channel: 3, pos: [0, -0.35, -0.08], g: 600 },
        { id: 'ground', kind: 'slab', material: 'stone', channel: 1, tint: '#3a332c', pos: [0, -1.85, 0], size: [7, 0.12, 2.2], g: 300 },
      ];
      for (let i = 0; i < 8; i += 1) { const x = -2.8 + i * 0.8; out.push(...bell(`b${i}`, [x, 1.55 - 0.04 * Math.sin(i * 1.3 + local * (i < k ? 3 : 0)), 0], 0.26, 'brass', i < k ? up(local, 1.0 + i * 3.2, 1.6 + i * 3.2) : 0)); out.push({ id: `cord${i}`, kind: 'bar', material: 'root', channel: 1, a: [x, BRANCH[Math.round(((x + 3.3) / 6.6) * 29)][1], 0], b: [x, 1.6, 0], thick: 0.015, alpha: i < k ? 1 : 0, g: 10 }); }
      return out;
    },
    labels: (local, end) => {
      const k = ringsAt(local);
      return [
        { id: 'q', text: `question ${k + 1}: given ${premises(k).length} premises, may I conclude?`, at: [0, 0.7, 0.4], tone: 'light', size: 'xs', alpha: up(local, 6.0, 6.6) * end(0) },
        { id: 'none', text: `30 questions: premises grow 4 … ${premises(30).length}, the step never taken`, at: [0, 2.6, 0], tone: 'gold', size: 'xs', alpha: up(local, 26.4, 27.0) * end(0) },
      ];
    },
  },
  omega: {
    layout: (local) => {
      const out = [{ id: 'beam', kind: 'bar', material: 'iron', channel: 1, a: [-3.3, 2.2, 0], b: [3.3, 2.2, 0], thick: 0.07, g: 200 }];
      const hook = (id, x, y, from, to) => ({ id, kind: 'bar', material: 'iron', channel: 1, a: [x, 2.13, 0], b: [x, y, 0], thick: 0.02, g: 12, from, ...(to !== undefined ? { to } : {}) });
      // shot 0: a row of small bells going on to the right, shrinking
      for (let i = 0; i < 11; i += 1) { const x = -3.0 + i * 0.58 * (1 - i * 0.025); const r = 0.22 * (1 - i * 0.05); out.push(...bell(`s${i}`, [x, 1.3, 0], r, 'brass', 1, 0, 1)); out.push(hook(`h${i}`, x, 1.3 + r * 1.3, 0, 1)); }
      // shot 1: the row recast as one bell ω, and the row goes on: ω+1, ω+2, …
      out.push(...bell('w', [-2.3, 1.05, 0], 0.55, 'gold', 1, 1, 2)); out.push(hook('hw', -2.3, 1.05 + 0.7, 1, 2));
      out.push({ id: 'wt', kind: 'text', text: 'ω', font: 'serif', height: 0.4, material: 'iron', channel: 3, pos: [-2.3, 1.25, 0.62], from: 1, to: 2, g: 120 });
      for (let i = 0; i < 8; i += 1) { const x = -1.2 + i * 0.55; out.push(...bell(`p${i}`, [x, 1.3, 0], 0.2 * (1 - i * 0.05), 'brass', 1, 1, 2)); out.push(hook(`hp${i}`, x, 1.55, 1, 2)); }
      // shot 2: big bells ω, ω·2, ω·3, … recast into ω²
      ['ω', 'ω·2', 'ω·3'].forEach((t, i) => { const x = -2.6 + i * 1.25; out.push(...bell(`B${i}`, [x, 1.1, 0], 0.45, 'gold', 1, 2)); out.push(hook(`hB${i}`, x, 1.68, 2)); out.push({ id: `Bt${i}`, kind: 'text', text: t, font: 'serif', height: 0.28, material: 'iron', channel: 3, pos: [x, 1.25, 0.52], from: 2, g: 100 }); });
      out.push(...bell('W2', [2.2, 0.75, 0], 0.85, 'gold', 1, 2)); out.push(hook('hW2', 2.2, 1.85, 2));
      out.push({ id: 'W2t', kind: 'text', text: 'ω²', font: 'serif', height: 0.5, material: 'iron', channel: 3, pos: [2.2, 1.05, 0.95], from: 2, g: 160 });
      out.push({ id: 'melt', kind: 'cloud', material: 'ember', body: false, from: 1, to: 2, g: 260, k: 1.1, points: (j) => [-2.3 + 0.5 * Math.sin(j * 2.4) * ((j * 0.618) % 1), -0.2 - 0.6 * ((j * 0.754) % 1), 0.4 * Math.cos(j * 2.4)] });
      out.push({ id: 'ground', kind: 'slab', material: 'stone', channel: 1, tint: '#3a332c', pos: [0, -1.85, 0], size: [7, 0.12, 2.2], g: 300 });
      return out;
    },
    labels: (local, end) => {
      const okT = TRIPLES.filter((t, i) => i === TRIPLES.length - 1 || cmpOrd(triple(t), triple(TRIPLES[i + 1])) === -1).length;
      const out = [];
      if (local > 6) ['ω+1', 'ω+2', 'ω+3'].forEach((t, i) => out.push({ id: `p${i}`, text: t, at: [-1.2 + i * 0.55, 0.55 - (i % 2) * 0.22, 0.3], tone: 'light', size: 'xs', alpha: up(local, 7.0 + i * 0.4, 7.6 + i * 0.4) * (1 - up(local, 10.8, 11.2)) }));
      out.push({ id: 'cnf', text: `ω²·a + ω·b + c: ${okT} of ${TRIPLES.length} in order`, at: [0, -0.6, 0.4], tone: 'gold', size: 'xs', alpha: up(local, 12.4, 13.0) * (1 - up(local, 16.4, 17.0)) });
      out.push({ id: 'two', text: `2·ω = ${ordName(leftNat(2, OMEGA))}, but ω·2 = ω+ω`, at: [0, -0.6, 0.4], tone: 'ember', size: 'xs', alpha: up(local, 17.0, 17.6) * end(0) });
      return out;
    },
  },
  epsilon: {
    layout: (local) => {
      const named = up(local, 6.6, 7.6);
      const out = [{ id: 'ground', kind: 'slab', material: 'stone', channel: 1, tint: '#3a332c', pos: [0, -1.85, 0], size: [7, 0.12, 2.2], g: 300 }];
      const T = [[-0.9, -0.85, 0.25], [-0.9, -0.3, 0.36], [-0.9, 0.45, 0.5], [-0.9, 1.45, 0.68]];
      for (let i = 0; i < 4; i += 1) out.push(...bell(`t${i}`, [T[i][0], T[i][1], 0], T[i][2], i === 3 ? 'gold' : 'brass', i === 3 ? up(local, 5.8, 6.6) : 1, undefined, undefined, false));
      ['ω', 'ω^ω', 'ω^ω^ω'].forEach((t, i) => {
        out.push({ id: `pl${i}`, kind: 'slab', material: 'iron', channel: 1, pos: [1.0, T[i][1] - 0.1, 0], size: [1.2, 0.36, 0.06], g: 60 });
        out.push({ id: `plt${i}`, kind: 'text', text: t, font: 'serif', height: 0.26, material: 'gold', channel: 3, pos: [1.0, T[i][1] - 0.13, 0.12], g: 160 });
      });
      out.push({ id: 'pl3', kind: 'slab', material: 'iron', channel: 1, pos: [1.0, T[3][1] - 0.1, 0], size: [1.2, 0.42, 0.06], g: 60 });
      out.push({ id: 'eps', kind: 'text', text: 'ε₀', font: 'serif', height: 0.34, material: 'gold', channel: 3, pos: [1.0, T[3][1] - 0.14, 0.12], alpha: named, g: 200 });
      out.push(...bell('next', [2.6, 1.2, 0], 0.4, 'brass', 1, 1));
      out.push({ id: 'qm', kind: 'text', text: '?', font: 'serif', height: 0.4, material: 'gold', channel: 3, pos: [2.6, 0.55, 0.3], from: 1, g: 100 });
      return out;
    },
    labels: (local, end) => [
      { id: 'tw', text: `${ordName(tower(2))} < ${ordName(tower(3))} < ${ordName(tower(4))} … 20 steps`, at: [0, 2.55, 0], tone: 'light', size: 'xs', alpha: up(local, 1.2, 1.8) * (1 - up(local, 11.0, 11.6)) },
      { id: 'fix', text: 'ω^t > t for every tower t; ω^ε₀ = ε₀', at: [0, 2.55, 0], tone: 'gold', size: 'xs', alpha: up(local, 11.6, 12.2) * (1 - up(local, 21.6, 22.2)) },
      { id: 'ck', text: 'Church–Kleene (cited)', at: [2.6, 2.05, 0.3], tone: 'dim', size: 'xs', alpha: up(local, 22.6, 23.2) * end(0) },
    ],
  },
  uncle: {
    layout: (local) => {
      const out = [{ id: 'beam', kind: 'bar', material: 'iron', channel: 1, a: [-3.3, 2.3, 0], b: [3.3, 2.3, 0], thick: 0.07, g: 200 }];
      for (let i = 0; i < 5; i += 1) {
        const x = -2.6 + i * 1.3;
        out.push(...bell(`g${i}`, [x, 1.5, 0], 0.32, 'brass', up(local, 1.0 + i * 1.0, 1.6 + i * 1.0)));
        out.push({ id: `hk${i}`, kind: 'bar', material: 'iron', channel: 1, a: [x, 2.23, 0], b: [x, 1.9, 0], thick: 0.02, g: 10 });
        out.push({ id: `pl${i}`, kind: 'slab', material: 'iron', channel: 1, pos: [x, 0.7, 0], size: [0.9, 0.36, 0.06], g: 40 });
        out.push({ id: `G${i}`, kind: 'text', text: i < 4 ? ladderName(i) : '…', font: 'serif', height: 0.28, material: 'gold', channel: 3, pos: [x, 0.67, 0.12], g: 120 });
      }
      out.push({ id: 'card', kind: 'slab', material: 'chalk', channel: 2, pos: [2.6, 0.05, 0.3], rot: [0, -0.25, 0.08], size: [1.0, 0.5, 0.03], from: 1, g: 60 });
      out.push({ id: 'cardt', kind: 'text', text: 'uncle', font: 'serif', height: 0.26, material: 'iron', channel: 3, pos: [2.6, 0.03, 0.4], rot: [0, -0.25, 0.08], from: 1, g: 200 });
      out.push({ id: 'table', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.25, 0.3], size: [5.0, 0.16, 1.6], from: 1, g: 300 });
      out.push({ id: 'pan', kind: 'bowl', material: 'brass', channel: 2, pos: [-0.4, -0.915, 0.4], radius: 0.55, depth: 0.25, from: 1, g: 120 });
      out.push({ id: 'soup', kind: 'water', material: 'water', channel: 2, pos: [-0.4, -0.965, 0.4], radius: 0.48, from: 1, g: 80 });
      out.push({ id: 'steam', kind: 'cloud', material: 'smoke', body: false, from: 1, g: 300, k: 0.5, points: (j) => [-0.4 + 0.3 * Math.sin(j * 2.4) * ((j * 0.618) % 1), -0.9 + 0.9 * ((j * 0.754) % 1), 0.4 + 0.3 * Math.cos(j * 2.4) * ((j * 0.618) % 1)] });
      return out;
    },
    labels: (local, end) => {
      const fresh = PATCHED.filter(outside).length;
      return [
        { id: 'pt', text: `${PATCHED.length - 1} extensions: a fresh diagonal row ${fresh === PATCHED.length ? 'each time' : '?'}`, at: [0, 0.05, 0.4], tone: 'gold', size: 'xs', alpha: up(local, 6.0, 6.6) * (1 - up(local, 16.2, 16.8)) },
        { id: 'inst', text: 'P(0), P(1), P(2) … all theorems · ∀n P(n): not', at: [0, -0.4, 0.4], tone: 'light', size: 'xs', alpha: up(local, 11.4, 12.0) * (1 - up(local, 21.4, 22.0)) },
        { id: 'wr', text: 'ω-rule: infinitely many premises', at: [0, 0.05, 0.4], tone: 'ember', size: 'xs', alpha: up(local, 16.8, 17.4) * (1 - up(local, 21.4, 22.0)) },
      ];
    },
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Ordinal arithmetic; Epsilon numbers; ω-consistent theory, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Ordinal_arithmetic',
  note: 'A deep dive of episode 13. The dialogue is retold in our own words, not quoted. The question counts, the 1,000 ordinals below ω³, the towers below ε₀ and the twenty patched lists are computed; Church–Kleene is cited. The dialogue\'s "2ω" is shown as ω·2, since 2·ω = ω.',
});

export const PROOFS = Object.freeze({
  'bells.regress': P('for n = 1..30, question n + 1 has the three first statements and the n earlier answers as premises: one more each time, and no premise is the act of concluding', () => {
    let cases = 0;
    for (let n = 1; n <= 30; n += 1) { cases += 1; const p = premises(n); if (p.length !== n + 3 || p.length !== premises(n - 1).length + 1 || p.includes('conclude')) return fail(cases, `n = ${n}`); }
    return { ok: true, cases };
  }),
  'bells.triples': P('the 1,000 ordinals ω²·a + ω·b + c with a, b, c below 10 come in the same order as their triples, and exactly those with c = 0 (and not 0) are limits', () => {
    let cases = 0;
    for (let i = 0; i < TRIPLES.length; i += 1) {
      cases += 1; const t = TRIPLES[i]; const o = triple(t);
      if (i + 1 < TRIPLES.length && cmpOrd(o, triple(TRIPLES[i + 1])) !== -1) return fail(cases, t.join(','));
      const limit = o.length > 0 && o.at(-1)[0].length > 0; if (limit !== (t[2] === 0 && (t[0] > 0 || t[1] > 0))) return fail(cases, `limit ${t}`);
    }
    return { ok: true, cases };
  }, { cases: 1000, domain: 'all triples (a, b, c) with 0 ≤ a, b, c ≤ 9' }),
  'bells.tower': P('the towers ω, ω^ω, … rise for 20 steps with ω^t above each t (no fixed point below ε₀), and 2·ω = ω while ω·2 = ω + ω is larger', () => {
    let cases = 0;
    for (let n = 1; n <= 20; n += 1) { cases += 1; if (cmpOrd(tower(n), tower(n + 1)) !== -1 || cmpOrd(wPow(tower(n)), tower(n)) !== 1) return fail(cases, `tower ${n}`); }
    cases += 1; if (cmpOrd(leftNat(2, OMEGA), OMEGA) !== 0 || cmpOrd(wPow(ONE, 2), OMEGA) !== 1) return fail(cases, '2ω');
    return { ok: true, cases };
  }),
  'bells.patches': P('twenty extensions in a row (a list of proofs, then each time its flipped diagonal added) each leave their own new diagonal outside', () => {
    let cases = 0;
    for (const rows of PATCHED.slice(1)) { cases += 1; if (!outside(rows)) return fail(cases, `step ${cases}`); }
    return { ok: true, cases };
  }),
});

export const ANCHORS = Object.freeze({ domain: 'Bronze and ceremony', anchors: Object.freeze([
  Object.freeze({ noun: 'bell', shares: 'rung once more for every new question' }),
  Object.freeze({ noun: 'crucible', shares: 'melts a row of small castings into one larger one' }),
  Object.freeze({ noun: 'gong', shares: 'one great casting that names a whole series of bells' }),
  Object.freeze({ noun: 'parchment', shares: 'a card on which one more name is written by hand' }),
]) });

export const CAST = Object.freeze([
  part('the regress of questions', 'bell', 'brass', 'bells', 'each question adds the earlier answers as one more premise', 'one more bell rung on the branch for each question', 'bells.regress',
    'the gap is between a rule and using it; no number of bells can close it'),
  part('an answer schema', 'crucible', 'iron', 'omega', 'all answers 1, 2, 3 … bundled and named ω', 'a row of bells recast into one larger bell', 'bells.triples',
    'no infinite row can be melted; each casting is a naming'),
  part('ε₀', 'gong', 'gold', 'epsilon', 'the limit of the tower ω, ω^ω, ω^ω^ω …, named anew', 'the great bell at the top of a stack, given a new name', 'bells.tower',
    'names run out for any finite scheme, not at ε₀ in particular'),
  part('the uncle', 'parchment', 'chalk', 'uncle', 'G\'s uncle, one step from G, "almost the same"', 'a card that says uncle on the last bell', 'bells.patches',
    'a card names a relative; arithmoquining makes G from its uncle by one exact operation'),
]);

// What holds it all up (ep13-stand-k.js): thin iron posts under the branch and the beams, legs behind the sign and under the
// table, wires from the beam to each name plate, a spindle through the stacked bells and rods between the stacked plates, on
// the channel and timing of what they hold, down to the ground slab's top.
const PLATE_X = [0.48, 1.52];
const STOOD = {
  bells: stood(SETS.bells, (ps) => holdUp(ps, {
    branch: (p) => [rod('bells-branch-postL', [-3.25, 2.0, 0.15], p, { floorY: GROUND }), rod('bells-branch-postR', [3.2, 2.08, 0.05], p, { floorY: GROUND })],
    sign: (p) => under('bells-sign', p, { back: true, floorY: GROUND, spread: 0.4 }),
  })),
  omega: stood(SETS.omega, (ps) => holdUp(ps, {
    beam: (p) => [-3.2, 3.2].map((x, k) => rod(`omega-beam-post${k}`, [x, 2.13, 0], p, { floorY: GROUND })),
  })),
  epsilon: stood(SETS.epsilon, (ps) => holdUp(ps, {
    t0: (p) => [upright('epsilon-tower-spindle', -0.9, 0, 1.12, GROUND, p)],
    t3: (p) => [upright('epsilon-tower-spindletop', -0.9, 0, 2.37, 1.12, p)],
    pl0: (p) => PLATE_X.map((x, k) => upright(`epsilon-plate0-leg${k}`, x, 0, bounds(p).lo[1], GROUND, p)),
    pl1: (p) => PLATE_X.map((x, k) => upright(`epsilon-plate1-rod${k}`, x, 0, bounds(p).lo[1], -0.77, p)),
    pl2: (p) => PLATE_X.map((x, k) => upright(`epsilon-plate2-rod${k}`, x, 0, bounds(p).lo[1], -0.22, p)),
    pl3: (p) => PLATE_X.map((x, k) => upright(`epsilon-plate3-rod${k}`, x, 0, bounds(p).lo[1], 0.53, p)),
    next: (p) => [-0.38, 0.38].map((dx, k) => upright(`epsilon-next-leg${k}`, 2.6 + dx, 0, 1.22, GROUND, p)),
  })),
  uncle: stood(SETS.uncle, (ps) => holdUp(ps, {
    beam: (p) => [-3.2, 3.2].map((x, k) => rod(`uncle-beam-post${k}`, [x, 2.23, 0], p)),
    ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`pl${i}`, (p) => [-0.38, 0.38].map((dx, k) => upright(`uncle-plate${i}-wire${k}`, p.pos[0] + dx, 0, 2.23, 0.88, p))])),
    table: (p) => under('uncle-table', p, { floorY: FLOOR, spread: 0.42 }),
    card: (p) => [rod('uncle-card-post', [2.3, -0.2, 0.3], p, { floorY: -1.165 })],
  })),
};

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: STOOD, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  uncle: "our toy tables: twenty patched lists",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
