/** Dive w05d1: every number it shows, from js/core/gw/answers.js. Runs are made once, at first use. */
import { BASE, lesson, cue, shareOf, needed, availability, correcting, pairsRun, listRun, bothWays, direct } from '../../../../core/gw/answers.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const two = (v) => fmt(v, 2);
/** Scene 1: a list of six shown eight times; after each trial the second item is the cue. A tube is full at FULL; the answer comes at MARK. */
export const TRIALS = 8; export const FULL = 0.045; export const MARK = 0.035;
export const CLACK = () => once('clack', () => lesson(6, TRIALS, 1, 4, { ...BASE, gp: 0.0002 }).lines.map((c) => ({ line: shareOf(c, 6, 1, 2), answer: cue(c, 6, [{ t: 0, i: 1 }], { r: 0.6, from: 0.6 })[2] })));
export const firstClack = () => CLACK().findIndex((t) => t.answer >= MARK) + 1; export const percent = () => CLACK().map((t) => fmt((100 * t.answer) / FULL, 0));
/** Scene 2: the strength one answer needs over 1, 9 and 19 weak rivals. */
export const RIVALS = Object.freeze([1, 9, 19]); export const WEAK = 0.05; export const TAU = 0.3; export const NEED = Object.freeze(RIVALS.map((n) => needed(n + 1, WEAK, TAU)));
export const atFull = () => availability([1, ...new Array(RIVALS[2]).fill(WEAK)], 0);
/** Scene 3: a wrong line that starts ahead, said or held back. */
export const SAID = () => once('said', () => correcting()); export const HELD = () => once('held', () => correcting({ talk: false, trials: 9 }));
export const overtakes = () => HELD().findIndex((t) => t.right > t.wrong) + 1;
/** Scenes 4 and 5. */
export const PAIR = () => once('pair', () => pairsRun()); export const LIST = () => once('list', () => listRun()); export const EVEN = () => once('even', () => bothWays(false)); export const THIRD = () => once('third', () => bothWays(true));
export const RATE = Object.freeze({ fast: 0.5, slow: 2 }); export const WAY = Object.freeze({ fast: () => once('fast', () => direct(RATE.fast)), slow: () => once('slow', () => direct(RATE.slow)) });
export const N = Object.freeze({ need: NEED.map(two), full: () => two(atFull()), from: () => two(SAID()[0].wrong), to: () => two(SAID().at(-1).wrong), right: () => two(SAID().at(-1).right), pair: () => [two(PAIR().forward), two(PAIR().back)], list: () => [two(LIST().forward), two(LIST().back)], even: () => two(EVEN().onward), third: () => [two(THIRD().onward), two(THIRD().back)], way: (k) => [two(WAY[k]().straight), two(WAY[k]().product)] });
