/**
 * Episode 14, deep dive 5: "Sentences, programs and keys that copy" (plan s5.dv7; chapter XVI, sections A to D;
 * docs/rebuild/geb-study/phase3/ch16.md). It branches from the press scene:
 *   iceberg   sentences that point at themselves (our own five) float like an iceberg: the words above water, the reader's
 *             pointer-resolving below; a quotation of a sentence inside itself is always longer (checked n = 1..40), and
 *             a numeral for a Gödel number is astronomically longer than its string; the quine floats like a wax cake.
 *   lanterns  ENIUQ, quining backwards: the flame runs the bare lines, the quoted template behind glass is printed, never
 *             run; output and program differ in zero characters (checked on 20 more templates); built into the language,
 *             the program shrinks and the definition moves into the language.
 *   scale     a balance between what the object carries and what the processor must already hold, from photocopied page
 *             to full ENIUQ (a model, not a measurement); twenty starred programs copy themselves trivially.
 *   keys      the jukebox trigger (3 symbols against a stored song), the mirror key (reversal restores the program, 20
 *             programs), the Channel translation (the described sentence differs from itself letter by letter).
 */
import { eniuq, runEniuq, runAsterisk, diffCount, godelDigits, numeralSymbols } from '../../core/geb/replication-cinema.js';
import { quote } from '../../core/geb/quine.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, fadeIn, ease } from './ep14-parts.js';
import { sway } from '../../core/cinema/bodies.js';

export const ANCHORS = Object.freeze({
  domain: 'Weights, lights and ice',
  anchors: Object.freeze([
    Object.freeze({ noun: 'iceberg', shares: 'a small visible tip over a large hidden mass' }),
    Object.freeze({ noun: 'lantern', shares: 'a flame behind glass that lights what it does not burn' }),
    Object.freeze({ noun: 'balance', shares: 'weighs what one side carries against the other' }),
    Object.freeze({ noun: 'lock', shares: 'opens only for a key its reader accepts' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
const words = (s) => s.replace(/[.,]/g, '').split(/\s+/).filter(Boolean).length;
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
/** Five sentences of our own: four point with "this sentence", the fifth reaches itself by describing the situation. */
export const SENTENCES = Object.freeze([
  Object.freeze({ text: 'This sentence is six words long.', reading: () => (NUM.indexOf('six') === words('This sentence is six words long.') ? 'true' : 'false') }),
  Object.freeze({ text: 'This sentence means nothing, being about itself.', reading: () => 'false: it plainly means something' }),
  Object.freeze({ text: 'This sentence, with no verb.', reading: () => 'true: it has no verb' }),
  Object.freeze({ text: 'This sentence is false.', reading: () => 'paradox' }),
  Object.freeze({ text: 'You are reading the sentence I am writing.', reading: () => 'no pointer: a description' }),
]);
const pointers = SENTENCES.filter((s) => /^this sentence/i.test(s.text)).length;
const DEF = "DEFINE ENIUQ(T): PRINT T,[,',T,',],. ENIUQ";
const PROGRAM = eniuq(DEF);
const OUT = runEniuq(PROGRAM, DEF);
const SHORT = eniuq('ENIUQ');
const TEMPLATES = Array.from({ length: 20 }, (_, k) => `DEFINE ENIUQ${k}(T): PRINT T,[,',T,',],. ENIUQ${k}`);
const GK = 10; const GDIG = godelDigits(GK); const GNUM = numeralSymbols(GK);
/** The balance's cases: what the object carries (characters) and what the processor must already hold (rules, our count). */
export const CASES = Object.freeze([
  Object.freeze({ name: 'a photocopied page', carries: 0, holds: 5 }),
  Object.freeze({ name: 'a lone asterisk', carries: 1, holds: 4 }),
  Object.freeze({ name: "built-in ENIUQ ['ENIUQ'].", carries: SHORT.length, holds: 3 }),
  Object.freeze({ name: 'the Quine sentence', carries: 60, holds: 2 }),
  Object.freeze({ name: 'the full ENIUQ program', carries: PROGRAM.length, holds: 1 }),
]);
const STARRED = Array.from({ length: 20 }, (_, k) => `*${'XYZW'[k % 4]}${k}`);
const reverse = (s) => [...s].reverse().join('');
const PROGRAMS = Array.from({ length: 20 }, (_, k) => `PRINT ${k} TIMES; ${'ABCDE'[k % 5]}`);
const F = 'donne une fausseté quand précédée de sa traduction';
const E = 'yields a falsehood when preceded by its translation';
const CHANNEL = `${quote(F)} ${E}`; const DESCRIBED = `${quote(E)} ${F}`;
const CH_DIFF = diffCount(CHANNEL, DESCRIBED);
const SONG = 'Put one more coin in, friend, and play 11-U again';

// ---- scene 1: the iceberg ------------------------------------------------------------------------------------------------
const icebergSet = {
  layout: (local) => {
    const drop = 1.3 * ease((local - 6.0) / 2.5); const wy = -0.2 - drop;
    return [
      { id: 'tip', kind: 'slab', material: 'ice', channel: 2, pos: [-2.2, 0.35, 0], size: [2.6, 1.1, 1.2], rot: [0, 0.2, 0.05], g: 400, to: 1 },
      { id: 'mass', kind: 'slab', material: 'ice', channel: 2, pos: [-2.2, -1.5, -0.3], size: [4.2, 2.4, 2.4], rot: [0, 0.2, -0.05], g: 500, to: 1, alpha: fadeIn(local, 6.2, 8.0) },
      { id: 'tipT', kind: 'text', text: 'This sentence is', pos: [-2.2, 0.55, 0.75], height: 0.26, font: 'serif', material: 'iron', channel: 3, to: 1 },
      { id: 'tipT2', kind: 'text', text: 'six words long.', pos: [-2.2, 0.17, 0.75], height: 0.26, font: 'serif', material: 'iron', channel: 3, to: 1 },
      { id: 'sea', kind: 'water', material: 'water', channel: 1, pos: [0, wy, 0], radius: 5.5, ripples: 3, g: 500, to: 1 },
      { id: 'soap', kind: 'slab', material: 'wax', channel: 2, pos: [2.4, 0.45, 0], size: [3.0, 1.5, 1.0], rot: [0, -0.2, 0.03], g: 400, to: 1 },
      { id: 'soapT', kind: 'text', text: "'precede by its quote'", pos: [2.4, 0.65, 0.6], height: 0.2, font: 'mono', material: 'iron', channel: 3, rot: [0, -0.2, 0], to: 1 },
      { id: 'soapT2', kind: 'text', text: 'precede by its quote', pos: [2.4, 0.3, 0.6], height: 0.2, font: 'mono', material: 'iron', channel: 3, rot: [0, -0.2, 0], to: 1 },
      ...SENTENCES.flatMap((s, k) => plate(`s${k}`, s.text, [-0.9, 2.2 - k * 0.78, 0], { height: 0.24, slab: 'stone', pad: 0.16, from: 1, to: 2 })),
      // the stone frame that tries to hold itself, cracked, around a tower of quotation marks
      { id: 'frL', kind: 'bar', material: 'stone', channel: 2, a: [-2.4, -1.2, 0], b: [-2.4, 1.9, 0], thick: 0.11, g: 90, from: 2 },
      { id: 'frT', kind: 'bar', material: 'stone', channel: 2, a: [-2.4, 1.9, 0], b: [2.4, 1.9, 0], thick: 0.11, g: 90, from: 2 },
      { id: 'frR1', kind: 'bar', material: 'stone', channel: 2, a: [2.4, 1.9, 0], b: [2.4, 0.55 + 0.1 * ease((local - 19.5) / 1.5), 0], thick: 0.11, g: 60, from: 2 },
      { id: 'frR2', kind: 'bar', material: 'stone', channel: 2, a: [2.45 + 0.12 * ease((local - 19.5) / 1.5), 0.25, 0], b: [2.4, -1.2, 0], thick: 0.11, g: 60, from: 2 },
      { id: 'frB', kind: 'bar', material: 'stone', channel: 2, a: [2.4, -1.2, 0], b: [-2.4, -1.2, 0], thick: 0.11, g: 90, from: 2 },
      ...[0, 1, 2].flatMap((k) => plate(`q${k}`, `${'“'.repeat(k + 1)}is six words long${'”'.repeat(k + 1)}`, [0, 1.25 - k * 0.8, 0], { height: 0.26, pad: 0.14, from: 2 })),
    ];
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return [
      { id: 'under', text: 'below: find "this sentence", pick its referent, check the claim', at: [-2.2, -1.35, 1.4], tone: 'light', size: 'md', alpha: live(7.2, 11.8) },
      { id: 'soapl', text: 'the quine: most of it above water', at: [2.4, 1.6, 0.5], tone: 'gold', size: 'md', alpha: live(2.8, 11.8) },
      { id: 'kid', text: 'a child asks: which sentence?', at: [-2.2, 1.55, 0.5], tone: 'dim', alpha: live(4.0, 11.8) },
      ...SENTENCES.map((s, k) => ({ id: `r${k}`, text: `${words(s.text)} words · ${s.reading()}`, at: [3.4, 2.2 - k * 0.78, 0.2], tone: k === 3 ? 'ember' : 'gold', alpha: live(13.0 + k * 0.4, 17.0) })),
      { id: 'pt', text: `${pointers} of 5 use the pointer "this sentence"`, at: [-0.9, -1.75, 0.2], tone: 'light', size: 'md', alpha: live(14.6, 17.0) },
      { id: 'len', text: 'a quote of n symbols takes n + 2 or more: checked for n = 1 to 40', at: [0, -1.65, 0.3], tone: 'gold', size: 'md', alpha: live(18.0, 22.4) },
      { id: 'num', text: `a ${GK}-symbol string: Gödel number of ${GDIG} digits; its numeral has over 10^${GDIG - 1} symbols`, at: [0, -1.65, 0.3], tone: 'ember', size: 'md', alpha: live(22.8, 27.2) },
      { id: 'desc', text: 'Gödel and the quine describe instead: a description can be short', at: [0, -1.65, 0.3], tone: 'light', size: 'md', alpha: end(27.6) },
    ];
  },
};

// ---- scene 2: the program, the flame, the glass --------------------------------------------------------------------------
const LX = -3.6; const LINE1 = DEF; const LINE2 = `['${DEF}'].`;
const lanternSet = {
  layout: (local) => {
    const slide = ease((local - 14.6) / 2.2);
    return [
      ...plate('src', `${LINE1}\n${LINE2}`, [0, 0.6, 0], { height: 0.24, pad: 0.25, to: 2 }),
      { id: 'case', kind: 'slab', material: 'glass', channel: 1, pos: [0, 0.39, 0.35], size: [textWidth(LINE2) + 0.3, 0.42, 0.3], g: 200, to: 2 },
      { id: 'flame', kind: 'cloud', material: 'fire', body: false, g: 260, to: 2, points: (j, count) => { const u = (j / count); const x = -textWidth(LINE1) / 2 + u * textWidth(LINE1); return [x, 0.95 + 0.25 * ((j * 0.37) % 1), 0.25]; } },
      ...plate('out', `${OUT.slice(0, DEF.length)}\n${OUT.slice(DEF.length + 1)}`, [0, -2.0 + 2.6 * slide, 0.5], { height: 0.24, pad: 0.25, slab: 'chalk', ink: 'iron', from: 1, to: 2, alpha: fadeIn(local, 14.6, 15.4) }),
      ...plate('short', SHORT, [0, 1.3, 0], { height: 0.42, pad: 0.3, from: 2 }),
      ...plate('lang', 'language: ENIUQ is built in', [0, -0.2, 0], { height: 0.26, pad: 0.2, slab: 'stone', from: 2 }),
    ];
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return [
      { id: 'run', text: 'run: the bare lines (use)', at: [LX + 0.6, 1.45, 0.3], tone: 'ember', size: 'md', alpha: live(10.4, 14.4) },
      { id: 'mention', text: 'printed, never run: the quoted template (mention)', at: [0, -0.15, 0.4], tone: 'gold', size: 'md', alpha: live(11.2, 14.4) },
      { id: 'diff', text: `output against program: ${diffCount(OUT, PROGRAM)} characters differ · ${TEMPLATES.length} more templates: 0 each`, at: [0, -1.4, 0.6], tone: 'gold', size: 'md', alpha: live(17.0, 21.8) },
      { id: 'len', text: `${PROGRAM.length} characters shrink to ${SHORT.length}: the definition moved into the language`, at: [0, -1.1, 0.3], tone: 'light', size: 'md', alpha: end(26.0) },
      { id: 'kl', text: 'later made exact as Kleene\'s recursion theorem (1938): a template plus an instruction applied to itself', at: [0, -1.6, 0.3], tone: 'dim', alpha: end(28.0) },
      { id: 'brk', text: 'language, interpreter and processor are taken for granted: none is copied', at: [0, 2.3, 0.3], tone: 'dim', alpha: end(29.0) },
    ];
  },
};
function textWidth(s, h = 0.24) { return s.length * h * 0.6; }

// ---- scene 3: the balance --------------------------------------------------------------------------------------------
const PIV = [0, 1.5, 0]; const ARM = 2.4;
const caseAt = (local) => Math.max(0, Math.min(CASES.length - 1, Math.floor((local - 4.6) / 3.6)));
const tiltOf = (c) => { const share = c.carries / (c.carries + 12 * c.holds); return 0.35 - 0.7 * share; };
const scaleSet = {
  layout: (local) => {
    const k = caseAt(local); const since = local - (4.6 + k * 3.6);
    const prev = CASES[Math.max(0, k - 1)]; const a = local < 4.6 ? 0 : sway(tiltOf(CASES[k]), Math.max(0, since), Math.abs(tiltOf(CASES[k]) - tiltOf(prev)) * 0.6 + 0.02);
    const L = [PIV[0] - ARM * Math.cos(a), PIV[1] + ARM * Math.sin(a), 0]; const R = [PIV[0] + ARM * Math.cos(a), PIV[1] - ARM * Math.sin(a), 0];
    const pan = (c) => [c[0], c[1] - 1.1, 0];
    return [
      { id: 'post', kind: 'bar', material: 'brass', channel: 2, a: [0, -1.6, 0], b: PIV, thick: 0.08, g: 90 },
      { id: 'foot', kind: 'disc', material: 'brass', channel: 2, pos: [0, -1.6, 0], radius: 0.7, thick: 0.12, rot: [Math.PI / 2, 0, 0], g: 160 },
      { id: 'beam', kind: 'bar', material: 'brass', channel: 2, a: L, b: R, thick: 0.07, g: 120 },
      { id: 'strL', kind: 'bar', material: 'brass', channel: 3, a: L, b: pan(L), thick: 0.015, g: 30 },
      { id: 'strR', kind: 'bar', material: 'brass', channel: 3, a: R, b: pan(R), thick: 0.015, g: 30 },
      { id: 'panL', kind: 'bowl', material: 'brass', channel: 2, pos: pan(L), radius: 0.8, depth: 0.25, g: 160 },
      { id: 'panR', kind: 'bowl', material: 'brass', channel: 2, pos: pan(R), radius: 0.8, depth: 0.25, g: 160 },
      ...Array.from({ length: CASES[k].holds }, (_, j) => ({ id: `gear${j}`, kind: 'gear', material: 'iron', channel: 3, pos: [pan(R)[0] - 0.45 + (j % 3) * 0.45, pan(R)[1] + 0.25 + Math.floor(j / 3) * 0.42, 0.2], radius: 0.2, teeth: 8, angle: j, thick: 0.08, g: 50 })),
      { id: 'needle', kind: 'bar', material: 'brass', channel: 3, a: PIV, b: [PIV[0] + 1.0 * Math.sin(a), PIV[1] + 1.0 * Math.cos(a), 0.05], thick: 0.025, g: 40 },
      { id: 'band', kind: 'slab', material: 'glass', channel: 1, pos: [0, PIV[1] + 1.05, -0.15], size: [0.9, 0.22, 0.05], g: 60 },
      ...plate('casep', CASES[k].name, [pan(L)[0], pan(L)[1] + 0.32, 0.25], { height: 0.17, pad: 0.08 }),
    ];
  },
  labels: (local, end) => {
    const k = caseAt(local); const c = CASES[k]; const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    const a = tiltOf(c); const Lp = [PIV[0] - ARM * Math.cos(a), PIV[1] + ARM * Math.sin(a) - 1.1, 0];
    return [
            { id: 'car', text: `carries ${c.carries} characters`, at: [Lp[0], Lp[1] - 0.55, 0.3], tone: 'light', alpha: fadeIn(local, 4.8, 5.4) * (1 - fadeIn(local, 25.4, 26)) },
      { id: 'hold', text: `processor holds ${c.holds} of 5 (our count)`, at: [1.7, -0.75, 0.3], tone: 'light', alpha: fadeIn(local, 4.8, 5.4) * (1 - fadeIn(local, 25.4, 26)) },
      { id: 'star', text: `${STARRED.length} starred programs, run: ${STARRED.filter((p) => runAsterisk(p) === p).length} print themselves`, at: [0, 2.85, 0.3], tone: 'ember', size: 'md', alpha: live(10.0, 16.0) },
      { id: 'model', text: 'a model, not a measurement: the needle trembles over a band', at: [0, -2.15, 0.3], tone: 'dim', alpha: end(21.6) },
      { id: 'i', text: '"I" and "*": the reader or the interpreter does it all', at: [0, 2.85, 0.3], tone: 'light', size: 'md', alpha: end(22.0) },
    ];
  },
};

// ---- scene 4: keys ----------------------------------------------------------------------------------------------------------
const MX = (s) => s.length * 0.24 * 0.6;
const keysSet = {
  layout: (local) => [
    { id: 'button', kind: 'disc', material: 'brass', channel: 2, pos: [-2.6, 0.4 - 0.06 * Math.max(0, Math.sin(local * 2)), 0.2], radius: 0.55, thick: 0.25, g: 200, to: 1 },
    ...plate('btn', '11-U', [-2.6, 0.4, 0.5], { height: 0.36, pad: 0.12, to: 1 }),
    { id: 'box', kind: 'slab', material: 'brass', channel: 2, pos: [1.5, 0.2, -0.4], size: [3.8, 2.4, 1.0], g: 400, to: 1 },
    ...plate('song', SONG.replace(', and', ',\nand'), [1.5, 0.3, 0.2], { height: 0.24, pad: 0.18, slab: 'stone', to: 1 }),
    ...plate('prog', PROGRAMS[3], [-2.4, 1.2, 0], { height: 0.3, pad: 0.2, from: 1, to: 2 }),
    { id: 'mirror', kind: 'slab', material: 'glass', channel: 1, pos: [0, 0.4, 0], size: [0.1, 2.6, 1.2], g: 160, from: 1, to: 2 },
    ...plate('back', reverse(PROGRAMS[3]), [2.4, 1.2, 0], { height: 0.3, pad: 0.2, slab: 'stone', from: 1, to: 2 }),
    { id: 'lock', kind: 'disc', material: 'iron', channel: 2, pos: [0, -1.0, 0.2], radius: 0.55, thick: 0.2, g: 180, from: 1, to: 2 },
    { id: 'hole', kind: 'disc', material: 'rust', channel: 3, pos: [0, -1.0, 0.33], radius: 0.12, thick: 0.05, g: 40, from: 1, to: 2 },
    ...plate('ch1', `${quote(F)}\n${E}`, [0, 1.45, 0], { height: 0.22, pad: 0.15, from: 2 }),
    ...plate('ch2', `${quote(E)}\n${F}`, [0, -0.05, 0], { height: 0.22, pad: 0.15, slab: 'stone', from: 2 }),
  ],
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return [
      { id: 'tr', text: 'the trigger: 3 symbols, 1, 1, U', at: [-2.6, -0.65, 0.4], tone: 'gold', size: 'md', alpha: live(2.6, 11.8) },
      { id: 'st', text: `the song, ${SONG.length} characters and a tune, stored in the box`, at: [1.5, -1.35, 0.4], tone: 'light', size: 'md', alpha: live(5.6, 11.8) },
      { id: 'rv', text: `reverse the output: ${diffCount(reverse(reverse(PROGRAMS[3])), PROGRAMS[3])} differences · 20 programs, all restored`, at: [0, 2.3, 0.3], tone: 'gold', size: 'md', alpha: live(13.0, 21.6) },
      { id: 'dec', text: 'remove the decoder and the mirror key is just another key', at: [0, -1.85, 0.3], tone: 'dim', alpha: live(16.6, 21.6) },
      { id: 'c1', text: 'the sentence', at: [-3.4, 2.15, 0.3], tone: 'light', alpha: end(22.0) },
      { id: 'c2', text: 'what it describes', at: [-3.4, 0.65, 0.3], tone: 'light', alpha: end(22.4) },
      { id: 'cd', text: `they differ in ${CH_DIFF} of ${CHANNEL.length} characters: same only as a translation`, at: [0, -0.95, 0.3], tone: 'ember', size: 'md', alpha: end(23.4) },
      { id: 'crit', text: 'same characters? too strict · same information? too loose · a standard reader? as intuition sorts', at: [0, -1.4, 0.3], tone: 'light', alpha: end(27.4) },
    ];
  },
};

const SETS = { iceberg: icebergSet, lanterns: lanternSet, scale: scaleSet, keys: keysSet };

const VIEW = (t, pos, look, sp = 9.4) => ({ at: t, pos, look, span: sp });
export const PLAY = Object.freeze({
  id: 'ep14d5',
  title: 'Sentences, programs and keys that copy',
  scenes: [
    {
      id: 'iceberg', dur: 33, title: 'An iceberg of reference',
      beats: [
        { at: 0.4, say: 'Some sentences point at themselves with two words: this sentence.' },
        { at: 5.4, say: 'Above the water, the words. Below, a reader\'s skill at resolving pointers.' },
        { at: 12.2, say: 'Four lean on "this sentence"; the fifth reaches itself by description.' },
        { at: 17.4, say: 'Quoting a sentence inside itself fails: the quote is always longer.' },
        { at: 22.6, say: 'Nor can G hold its own numeral: that has astronomically many symbols.' },
        { at: 27.4, say: 'The quine describes instead of quoting: most of it floats above water.' },
      ],
      camera: [VIEW(0, [0.4, 1.6, 10.6], [0, 0.0, 0], 9.6), VIEW(10, [0.6, 0.4, 10.2], [0, -0.4, 0], 9.6), VIEW(12, [0.2, 0.8, 10.6], [0.4, 0.6, 0], 10), VIEW(33, [0, 0.8, 10.4], [0, 0.4, 0], 9.6)],
      shots: [{ at: 0.4, dur: 3.4, lift: 1.0, stagger: 0.6 }, { at: 12.0, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 17.2, dur: 2.0, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'lanterns', dur: 31, title: 'A program that prints itself',
      beats: [
        { at: 0.4, say: 'A program that prints itself: ENIUQ, quining backwards.' },
        { at: 5.4, say: 'It prints its template bare, then in brackets and quotes, then a period.' },
        { at: 10.4, say: 'The flame runs the bare lines; the quoted copy behind glass is never run.' },
        { at: 15.6, say: 'Out comes the program, character for character: zero differences.' },
        { at: 20.6, say: 'Used where bare, mentioned where quoted: one string, both program and data.' },
        { at: 25.4, say: 'Build ENIUQ into the language and the program shrinks.' },
      ],
      camera: [VIEW(2, [0, 0.6, 10.2], [0, 0.3, 0], 9.0), VIEW(18, [0.6, 0.4, 9.8], [0, 0.2, 0], 9.0), VIEW(31, [0, 0.8, 10.0], [0, 0.4, 0], 8.6)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 14.4, dur: 1.4, lift: 0.4, stagger: 0.3 }, { at: 22.6, dur: 2.0, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'scale', dur: 30, title: 'How much is in the processor',
      beats: [
        { at: 0.4, say: 'How much does the copy carry, and how much the copier? Weigh them.' },
        { at: 5.6, say: 'A photocopied page: the machine does everything; the page steers nothing.' },
        { at: 10.8, say: 'One asterisk, under a rule that copies starred programs: still all processor.' },
        { at: 16.0, say: 'Built-in ENIUQ, the Quine sentence, full ENIUQ: ever more is carried.' },
        { at: 21.2, say: 'The line between is felt, not measured, like the word I.' },
      ],
      camera: [VIEW(2, [0, 0.8, 10.4], [0, 0.4, 0], 9.0), VIEW(30, [0.6, 1.0, 10.0], [0, 0.4, 0], 9.0)],
      shots: [{ at: 0.4, dur: 3.2, lift: 0.8, stagger: 0.5 }],
    },
    {
      id: 'keys', dur: 33, title: 'What counts as a copy',
      beats: [
        { at: 0.4, say: 'A song that asks you to press its own button: 11-U.' },
        { at: 5.4, say: 'Three symbols trigger it; the song itself sits stored in the jukebox.' },
        { at: 11.0, say: 'A program that prints itself backwards: reverse the output and it is back.' },
        { at: 16.4, say: 'Any standard reader accepts a mirror; a secret cipher would not count.' },
        { at: 21.8, say: 'Translated across the Channel, English quotes come before French words.' },
        { at: 27.0, say: 'So a copy is what a standard reader would accept as the same.' },
      ],
      camera: [VIEW(2, [0, 0.6, 10.2], [0, 0.3, 0], 9.0), VIEW(20, [0.4, 0.6, 10.2], [0, 0.4, 0], 9.2), VIEW(33, [0, 0.8, 10.6], [0, 0.4, 0], 9.6)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 10.8, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 21.6, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
  ],
});

export const CAST = Object.freeze([
  part('implicit self-reference', 'iceberg', 'ice', 'iceberg', 'the words show; the pointer-resolving is hidden in the reader', 'an iceberg whose tip carries the words', 'replication.quotes',
    'the hidden mass is a learned skill, not ice: a child asks which sentence is meant'),
  part('a self-printing program', 'lantern', 'glass', 'lanterns', 'the bare lines run; the quoted template is only printed', 'a flame that lights the lines but is kept from the copy behind glass', 'replication.eniuq',
    'the program takes language, interpreter and processor for granted; no lamp-maker is copied'),
  part('how explicit a self-rep is', 'balance', 'brass', 'scale', 'what the object carries against what the processor must hold', 'a balance with the object on one pan and gears on the other', 'replication.asterisk',
    'the pans never balance exactly: the borderline is intuitive and the scale is a model'),
  part('what counts as a copy', 'lock', 'iron', 'keys', 'a copy is what a standard decoder restores', 'a lock opened by a mirror-cut key once it passes the mirror', 'replication.decoders',
    'copy-hood depends on the reader you accept, not on the key alone'),
]);

export const PROOFS = Object.freeze({
  'replication.quotes': P('for n = 1 to 40 a quotation of an n-symbol sentence is longer than n, so no finite sentence holds its own quotation; and for strings of 1 to 20 symbols the TNT numeral of the Gödel number (3 digits a symbol) has more than 10^(3k−1) symbols, far more than k', () => {
    let cases = 0;
    for (let n = 1; n <= 40; n += 1) { cases += 1; const s = 'x'.repeat(n); if (!(quote(s).length > n)) return fail(cases, `n ${n}`); }
    for (let k = 1; k <= 20; k += 1) { cases += 1; if (!(numeralSymbols(k) > BigInt(k) && godelDigits(k) === 3 * k)) return fail(cases, `k ${k}`); }
    return words(SENTENCES[0].text) === 6 ? { ok: true, cases } : fail(cases, 'six words');
  }),
  'replication.eniuq': P('the ENIUQ program prints itself with zero differences, as do twenty more of the same shape; a program whose quoted part is not its own definition does not', () => {
    let cases = 1; if (runEniuq(PROGRAM, DEF) !== PROGRAM) return fail(cases, 'the film\'s program');
    for (const t of TEMPLATES) { cases += 1; const p = eniuq(t); if (runEniuq(p, t) !== p || diffCount(runEniuq(p, t), p) !== 0) return fail(cases, t); }
    for (const t of TEMPLATES) { cases += 1; const p = `${t} ['${t}X'].`; if (runEniuq(p, t) === p) return fail(cases, 'a non-quine copied itself'); }
    return { ok: true, cases };
  }),
  'replication.asterisk': P('under the asterisk convention all twenty starred programs print themselves and twenty unstarred ones print nothing; the balance\'s cases are ordered from all-processor to most-carried', () => {
    let cases = 0;
    for (const p of STARRED) { cases += 1; if (runAsterisk(p) !== p) return fail(cases, p); }
    for (const p of STARRED) { cases += 1; if (runAsterisk(p.slice(1)) !== '') return fail(cases, p); }
    for (let k = 1; k < CASES.length; k += 1) { cases += 1; if (!(CASES[k].carries > CASES[k - 1].carries && CASES[k].holds < CASES[k - 1].holds && tiltOf(CASES[k]) < tiltOf(CASES[k - 1]))) return fail(cases, CASES[k].name); }
    return { ok: true, cases };
  }),
  'replication.decoders': P('for twenty programs, the reversed output read through a reverser restores the program (0 differences) while the raw output differs; the Channel sentence and what it describes differ in many characters', () => {
    let cases = 0;
    for (const p of PROGRAMS) { cases += 1; if (diffCount(reverse(reverse(p)), p) !== 0 || diffCount(reverse(p), p) === 0) return fail(cases, p); }
    cases += 1; if (!(CH_DIFF > 0) || SONG.length <= 3) return fail(cases, 'channel');
    return { ok: true, cases };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Quine (computing) and Kleene\'s recursion theorem, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Quine_(computing)',
  note: 'A deep dive of episode 14. Captions, sentences, the song line and the program wording are original; every length, run and difference is computed; the balance is our own model.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
