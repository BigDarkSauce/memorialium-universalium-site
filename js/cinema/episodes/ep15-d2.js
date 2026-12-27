/**
 * Episode 15, deep dive 2: "The thesis, weak to bold" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives").
 * It branches from the versions scene and takes each strength of the Church–Turing thesis in turn: what it adds, what
 * evidence there is (different methods keep computing the same functions), what the bold, step-for-step version means
 * (correspondence at the level of digits, not of neurons), and what halting then says about any mind the thesis covers.
 * Built on episode 15's own sets (same scene ids, bodies and labels).
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep15-film.js';
import { RAW as EP } from './ep15-play.js';
import { phonedPlay } from './ep15-stand.js';
import { PROOFS as ALL } from './ep15-rigor.js';

const scene = (id, beats) => ({ ...EP.scenes.find((s) => s.id === id), beats });

export const RAW = Object.freeze({
  id: 'ep15d2',
  title: 'The thesis, weak to bold',
  scenes: [
    scene('versions', [
      { at: 0.4, say: 'Each version claims more than the last. Watch what each one adds.' },
      { at: 4.6, say: 'In words: methods people can pass on by language are programs.' },
      { at: 9.0, say: 'Standard: any method that always ends, with one answer, is a program.' },
      { at: 13.4, say: 'Step for step: and its steps mirror a program\'s, on some level.', concept: 'isomorphism version' },
      { at: 17.8, say: 'Cell by cell: each cell can be simulated. Any mind: every process.' },
    ]),
    scene('thesis', [
      { at: 0.4, say: 'The standard version has evidence: different methods keep agreeing.' },
      { at: 5.4, say: 'Tape machine and loop program: the same sums, every time.' },
      { at: 10.4, say: 'The methods of Church, Turing, Kleene and Post all reach the same functions.' },
      { at: 15.4, say: 'Agreement is evidence, not proof: the thesis stays a thesis.' },
    ]),
    scene('steps', [
      { at: 0.4, say: 'The bold version says the steps themselves correspond.' },
      { at: 5.6, say: 'Long multiplication takes one step per pair of digits, by hand or chip.' },
      { at: 10.6, say: 'Same steps, same growth: twice the digits, four times the work.' },
      { at: 15.0, say: 'The match is at the level of digits, not of neurons or transistors.' },
    ]),
    scene('computable', [
      { at: 0.4, say: 'Every version agrees on adding: one bead per pass, then it stops.' },
      { at: 6.0, say: 'Halting is the limit: a function no method at all can compute.' },
      { at: 11.6, say: 'How bold your version is decides what you think minds can do.' },
    ]),
  ],
});

/** What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay). */
export const FRAMES = Object.freeze({
  versions: [[0, [0.03, 1.32, -0.07], 8.4], [5.4, [0.04, 0.17, -0.02], 8.4]],
  thesis: [[0, [-0.03, 1.41, -0.07], 9.6], [6.2, [-0.01, -0.17, 0.06], 9.6]],
  steps: [[0, [0.01, 1.53, -0.08], 10], [6.4, [-0.06, 0.18, -0.02], 10]],
  computable: [[0, [0.03, 1.6, -0.1], 11], [6.8, [0.06, -0.29, 0.05], 11]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Church–Turing thesis, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Church%E2%80%93Turing_thesis',
  note: 'A deep dive of episode 15. Captions are original; every sum, count of steps and bead is computed.',
});

const C = (stands, anchor, material, sc, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene: sc, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('the evidence for the thesis', 'loom', 'thread', 'thesis', 'different methods of computing reach the same functions', 'two looms built differently weave the same cloth', 'halting.thesis',
    'the check covers one function on small inputs; the thesis itself cannot be proved by any computation'),
  C('steps that take time', 'hourglass', 'sand', 'steps', 'more digits need more one-digit steps, by any method that works digit by digit', 'more sand takes longer through the same neck', 'halting.slows',
    'sand falls by gravity alone; the steps of a calculation follow rules and could be taken in other orders'),
  C('one pass, one step', 'turnstile', 'brass', 'computable', 'each pass of the loop adds exactly one, then the loop stops', 'one click per person through, and the count is the clicks', 'halting.computable',
    'a turnstile counts whoever comes; the loop knows in advance how many passes it will make'),
  C('a method that always ends', 'abacus', 'glass', 'computable', 'a function is computable when a fixed procedure always stops with its value', 'beads slid by fixed moves until the answer stands on the wire', 'halting.computable',
    'an abacus has few beads; a computable function must stop on every one of infinitely many inputs'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
