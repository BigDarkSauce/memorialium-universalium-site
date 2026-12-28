/**
 * Episode 13, deep dive 4: "The quining bench" (plan s4.dv21; the dialogue Air on G's String, in our own examples). A
 * stone stair walked above and below by two walkers who come out on one courtyard, while a phrase is heard twice and the
 * quotation marks land on its first copy. A violin is played, swats a fly, and is shown in a glass case: using a word and
 * mentioning it. A wax stamp prints a phrase after its own quotation, and a fragment becomes a sentence (true, false or
 * odd, computed). Two paper strips slide together: only one filling of the blank makes the second strip equal the first,
 * letter for letter. Last, the stamp prints Quine's liar and a balance never settles; a second stamp says "has no proof"
 * and the iron press that would derive it jams. Phrases are our own; Quine's sentence is quoted from Wikipedia.
 */
import { withModels } from '../dive-kit.js';
import { build } from '../../core/cinema/timeline.js';
import { quine } from '../../core/geb/index.js';
import { godelWorlds } from '../../core/geb/incompleteness-cinema.js';
import { makeDive, P, every, at, fade, span, textWidth } from './ep13-kit.js';
import { iron, down, legs, floated, phonedPlay } from './ep13-stand-g.js';
import { QUINE_WORD, sameLetters, verdict, wordNumber, numberWord, wordsOf, lettersOf, template, fixedPoints } from '../../core/geb/selfquote-cinema.js';

// ---- the words, computed ---------------------------------------------------------------------------------------
const HEARD = 'yields a lullaby';
/** Read a doubled phrase of 2n words as a quotation of its first k words followed by the rest: the k that work. */
export function quoteSplits(phrase) {
  const w = `${phrase} ${phrase}`.split(' ');
  const out = []; for (let k = 1; k < w.length; k += 1) { const head = w.slice(0, k).join(' '); const rest = w.slice(k).join(' '); if (quine.precede(head) === `${quine.quote(head)} ${rest}` && head === rest) out.push(k); }
  return { words: w.length, splits: out };
}
const PHRASES = ['yields a lullaby', 'is heard twice', 'rings', 'sounds odd when shouted', 'has no proof', 'is a sentence', 'climbs the stair', 'is written in chalk', 'falls silent',
  'is spoken by Ground', 'turns into a sentence', 'means nothing', 'is a fragment', 'is false', 'is true', 'yields a theorem', 'wakes the porter', 'is long', 'is short', 'echoes', 'repeats itself', 'is quoted', 'names a tune', 'ends here'];
export const WORDS = ['violin', 'philosopher', 'quine', 'cat', 'stair', 'tower', 'stamp', 'quotation', 'sentence', 'fly', 'case', 'phrase', 'tortoise', 'figure', 'ground', 'bow', 'string', 'word', 'marks', 'name', 'letter', 'sound', 'courtyard', 'palm', 'window'];
/** "x has k words" is true of the quoted phrase x exactly when x has k words. */
export const countClaim = (x) => { const m = /^has (\w+) words?$/.exec(x); const n = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'].indexOf(m?.[1] ?? ''); return n < 0 ? null : x.split(' ').length === n; };
const FRAGS = ['ZOOT', 'has three words', 'has four words', 'is a verb'];
const BLANKS = ['smells of the sea', ...PHRASES.slice(0, 22)];
const SAID = 'yields a song of Ground';
const X0 = quine.construction(SAID)[1]; const PSENT = quine.precede(X0);
const QUINE_LIAR = 'yields falsehood when preceded by its quotation';
const NOPROOF = 'yields no proof when preceded by its quotation';
/** Split a long string into lines of at most `w` characters, at spaces. */
export const lines = (s, w) => { const out = ['']; for (const word of s.split(' ')) { if ((out.at(-1) + ' ' + word).trim().length > w) out.push(word); else out[out.length - 1] = `${out.at(-1)} ${word}`.trim(); } return out; };

// ---- sets --------------------------------------------------------------------------------------------------------
const STEPS = 22; const R = 1.25; const Y0 = -2.3; const RISE = 0.2; const TURN = 0.42;
const stepAt = (k) => ({ a: k * TURN, y: Y0 + 0.4 + k * RISE });
const stairSet = (marked) => [
  { id: 'yard', kind: 'disc', material: 'stone', channel: 1, pos: [0, Y0, 0], rot: [Math.PI / 2, 0, 0], radius: 3.4, thick: 0.18, n: 900, k: 0.4 },
  { id: 'column', kind: 'bar', material: 'stone', a: [0, Y0, 0], b: [0, Y0 + 0.6 + STEPS * RISE, 0], thick: 0.28, n: 400 },
  ...Array.from({ length: STEPS }, (_, k) => { const { a, y } = stepAt(k); return { id: `st${k}`, kind: 'slab', material: 'stone', pos: [R * Math.cos(a), y, R * Math.sin(a)], rot: [0, -a, 0], size: [1.5, 0.1, 0.5], n: 90 }; }),
  floated({ id: 'above', kind: 'spheres', material: 'gold', channel: 3, points: [[R, Y0 + 0.62, 0]], radius: 0.16, n: 80, live: (l, t, sc) => ({ points: [walker(sc, 0.22)] }) }, 'a walker token climbing over the treads, in mid-stride between two'),
  floated({ id: 'below', kind: 'spheres', material: 'glass', channel: 3, points: [[R, Y0 + 0.2, 0]], radius: 0.16, n: 80, live: (l, t, sc) => ({ points: [walker(sc, -0.2)] }) }, 'a walker token beneath the treads (Escher\'s other side), in mid-stride'),
  ...Array.from({ length: STEPS }, (_, k) => { const { a, y } = stepAt(k); return iron(`stair-step${k}-arm`, [0.27 * Math.cos(a), y, 0.27 * Math.sin(a)], [0.5 * Math.cos(a), y, 0.5 * Math.sin(a)], {}, { thick: 0.03 }); }),
  { id: 'heard', kind: 'text', text: marked ? quine.precede(HEARD) : `${HEARD} ${HEARD}`, pos: [0, 3.3, 0], height: 0.42, font: 'serif', material: 'chalk', channel: 3, n: 1100 },
];
/** A walker on the stair: up and round with time, then out onto the courtyard (the same one), as a function of local time. */
function walker(l, dy) { const u = span(l, 2.0, 20.0); const s = u * (STEPS - 1); const a = s * TURN; const y = Y0 + 0.4 + s * RISE + dy; const out = span(l, 20.0, 23.0); return [R * Math.cos(a) * (1 + out), y * (1 - out) + (Y0 + 0.25) * out, R * Math.sin(a) * (1 + out)]; }

const VI = [-1.2, 0.0, 0];
const BOW_Z = 0.13; // the bow lies on the strings (z 0.08)
/** The glass case: the prop keeps its box of grains, its body is the floor pane, and five more panes (no grains) close the box.
 * A thin pane shows two faces where the box showed one, so the five upright panes are drawn at half strength (same glass). */
const CASE = { c: [VI[0], VI[1] + 0.6, 0], s: [2.2, 4.4, 1.0], t: 0.04 };
const pane = (id, dp, size, rot) => ({ id, kind: 'slab', material: 'glass', channel: 2, n: 0, pos: CASE.c.map((x, d) => x + dp[d]), size, ...(rot ? { rot } : {}), solidAt: (l, s) => s * 0.5 });
const { s: CS, t: CT } = CASE;
const casePanes = [
  pane('violin-case-front', [0, 0, CS[2] / 2 - CT / 2], [CS[0], CS[1], CT]),
  pane('violin-case-left', [-CS[0] / 2 + CT / 2, 0, 0], [CS[2] - 2 * CT, CS[1], CT], [0, Math.PI / 2, 0]),
  pane('violin-case-right', [CS[0] / 2 - CT / 2, 0, 0], [CS[2] - 2 * CT, CS[1], CT], [0, Math.PI / 2, 0]),
  pane('violin-case-top', [0, CS[1] / 2 - CT / 2, 0], [CS[0] - 2 * CT, CS[2] - 2 * CT, CT], [Math.PI / 2, 0, 0]),
  pane('violin-case-back', [0, 0, -CS[2] / 2 + CT / 2], [CS[0], CS[1], CT]),
];
const CASE_FLOOR = CASE.c[1] - CS[1] / 2 + CT;
const violinPath = Array.from({ length: 33 }, (_, i) => { const u = (i / 32) * Math.PI * 2; const w = 0.62 + 0.18 * Math.cos(2 * u) - 0.22 * Math.cos(4 * u) * Math.abs(Math.sin(u)) * 0.6; return [VI[0] + w * Math.sin(u), VI[1] - 1.15 * Math.cos(u), VI[2]]; });
const violin = (encased) => [
  { id: 'body', kind: 'tubes', material: 'root', paths: [violinPath], thick: 0.07, n: 600 },
  { id: 'neck', kind: 'bar', material: 'root', a: [VI[0], VI[1] + 1.23, 0], b: [VI[0], VI[1] + 2.55, 0], thick: 0.08, n: 200 },
  { id: 'strings', kind: 'tubes', material: 'thread', paths: [-0.09, -0.03, 0.03, 0.09].map((x) => [[VI[0] + x * 1.6, VI[1] - 0.7, 0.08], [VI[0] + x, VI[1] + 2.5, 0.08]]), thick: 0.012, n: 300 },
  ...(encased ? [
    { id: 'case', kind: 'slab', material: 'glass', pos: [VI[0], VI[1] + 0.6, 0], size: [2.2, 4.4, 1.0], n: 700, k: 0.22, live: () => ({ pos: [CASE.c[0], CASE.c[1] - CS[1] / 2 + CT / 2, 0], size: [CS[0] - 2 * CT, CT, CS[2] - 2 * CT] }) },
    ...casePanes,
    ...legs('violin-case', { pos: [CASE.c[0], CASE.c[1] - CS[1] / 2 + CT / 2, 0], size: [CS[0] - 2 * CT, CT, CS[2] - 2 * CT] }),
    down('violin-body-pin', [VI[0], VI[1] - 1.22, 0], {}, { floorY: CASE_FLOOR }),
    { id: 'plaque', kind: 'slab', material: 'stone', pos: [VI[0], VI[1] - 2.05, 0.4], size: [2.0, 0.5, 0.1], n: 300 },
    { id: 'plaquet', kind: 'text', overlaps: 'the label leaves as the next shot gathers', text: '"violin"', pos: [VI[0], VI[1] - 2.05, 0.55], height: 0.32, font: 'serif', material: 'gold', channel: 3, n: 300 },
  ] : [
    { id: 'bow', kind: 'bar', material: 'root', a: [VI[0] - 1.4, VI[1] + 0.1, BOW_Z], b: [VI[0] + 1.4, VI[1] + 0.6, BOW_Z], thick: 0.035, n: 200, live: (l) => { const d = 0.6 * Math.sin(l * 2.2); return { a: [VI[0] - 1.4 + d, VI[1] + 0.1 + d * 0.18, BOW_Z], b: [VI[0] + 1.4 + d, VI[1] + 0.6 + d * 0.18, BOW_Z] }; } },
    floated({ id: 'fly', kind: 'spheres', material: 'stone', channel: 3, points: [[1.0, 1.6, 0.3]], radius: 0.07, n: 40, live: (l) => ({ points: [[1.0 + 0.5 * Math.sin(l * 3.1), 1.6 + 0.3 * Math.sin(l * 4.3) - 2.2 * span(l, 9.2, 10.0) ** 2, 0.3]] }) }, 'a fly in the air'),
    down('violin-body-pin', [VI[0], VI[1] - 1.22, 0], {}),
  ]),
  { id: 'word', kind: 'text', text: 'violin', pos: [2.2, 1.0, 0], height: 0.7, font: 'serif', material: 'gold', channel: 3, n: 500 },
];

const PAPER = [1.6, -0.2, -0.32];
const stampSet = (x, shown) => {
  const printed = quine.precede(x); const h = Math.min(0.42, 4.6 / Math.max(8, printed.length * 0.5));
  return [
    { id: 'stamp', kind: 'slab', material: 'wax', pos: [-2.6, 1.3, 0], size: [textWidth(x, 0.4, 'serif') + 0.8, 0.9, 0.5], n: 600, live: (l) => ({ pos: [-2.6 + 0.5 * press(l), 1.3 - 0.4 * press(l), 0] }) },
    { id: 'stampt', kind: 'text', text: x, pos: [-2.6, 1.3, 0.38], height: 0.4, font: 'serif', material: 'chalk', channel: 3, n: Math.min(700, x.length * 45), live: (l) => ({ pos: [-2.6 + 0.5 * press(l), 1.3 - 0.4 * press(l), 0.38] }) },
    { id: 'handle', kind: 'bar', material: 'root', a: [-2.6, 1.75, 0], b: [-2.6, 2.9, 0], thick: 0.11, n: 160, live: (l) => ({ a: [-2.6 + 0.5 * press(l), 1.75 - 0.4 * press(l), 0], b: [-2.6 + 0.5 * press(l), 2.9 - 0.4 * press(l), 0] }) },
    { id: 'paper', kind: 'slab', material: 'stone', channel: 1, pos: PAPER, size: [5.2, 1.6, 0.06], n: 600, k: 0.35 },
    ...legs('stamp-paper', { channel: 1, pos: PAPER, size: [5.2, 1.6, 0.06] }),
    down('stamp-stamp-rod', [-2.6, 1.3, -0.276], {}, { thick: 0.03, live: (l) => ({ a: [-2.6 + 0.5 * press(l), 1.3 - 0.4 * press(l), -0.276], b: [-2.6 + 0.5 * press(l), -1.9, -0.276] }) }),
    { id: 'print', kind: 'text', text: printed, pos: [PAPER[0], PAPER[1], PAPER[2] + 0.18], height: h, font: 'serif', material: 'gold', channel: 3, n: Math.min(900, printed.length * 30), win: shown ? [0, 0.01] : [3.3, 3.8] },
  ];
};
const press = (l) => Math.max(0, Math.sin(Math.PI * span(l, 2.4, 4.0)));

const strip = (id, y, text, mat) => { const ls = lines(text, 34); return [
  { id, kind: 'slab', material: 'stone', channel: 1, pos: [0, y, -0.1], size: [8.6, 0.5 * ls.length + 0.3, 0.08], n: 700, k: 0.35 },
  ...ls.map((t, i) => ({ id: `${id}t${i}`, kind: 'text', text: t, pos: [0, y + ((ls.length - 1) / 2 - i) * 0.5, 0.12], height: 0.32, font: 'serif', material: mat, channel: 3, n: Math.min(900, t.length * 22) })),
]; };
const stripSet = (blank) => { const p = strip('p', 1.3, PSENT, 'gold'); const q = strip('q', -1.2, quine.precede(blank), blank === X0 ? 'gold' : 'chalk');
  return [...p, ...q, ...legs('strips-p', p[0], { back: true }), ...(q[0].pos[1] - q[0].size[1] / 2 > -1.8 ? legs('strips-q', q[0], { spread: 0.3 }) : [])]; };

const BEAM = [-2.1, 1.7, 0];
const balance = [
  { id: 'post', kind: 'bar', material: 'brass', a: [BEAM[0], -2.2, 0], b: BEAM, thick: 0.07, n: 200 },
  { id: 'beam', kind: 'bar', material: 'brass', a: [BEAM[0] - 1.4, BEAM[1], 0], b: [BEAM[0] + 1.4, BEAM[1], 0], thick: 0.05, n: 200, live: (l) => { const a = tilt(l); return { a: [BEAM[0] - 1.4 * Math.cos(a), BEAM[1] - 1.4 * Math.sin(a), 0], b: [BEAM[0] + 1.4 * Math.cos(a), BEAM[1] + 1.4 * Math.sin(a), 0] }; } },
  { id: 'panL', kind: 'bowl', material: 'brass', pos: [BEAM[0] - 1.4, BEAM[1] - 1.0, 0], radius: 0.5, depth: 0.2, n: 200, live: (l) => ({ pos: [BEAM[0] - 1.4 * Math.cos(tilt(l)), BEAM[1] - 1.4 * Math.sin(tilt(l)) - 1.0, 0] }) },
  { id: 'panR', kind: 'bowl', material: 'brass', pos: [BEAM[0] + 1.4, BEAM[1] - 1.0, 0], radius: 0.5, depth: 0.2, n: 200, live: (l) => ({ pos: [BEAM[0] + 1.4 * Math.cos(tilt(l)), BEAM[1] + 1.4 * Math.sin(tilt(l)) - 1.0, 0] }) },
  { id: 'tL', kind: 'text', text: 'true', pos: [BEAM[0] - 1.4, BEAM[1] - 1.55, 0.3], height: 0.32, font: 'serif', material: 'gold', channel: 3, n: 160, live: (l) => ({ pos: [BEAM[0] - 1.4 * Math.cos(tilt(l)), BEAM[1] - 1.4 * Math.sin(tilt(l)) - 1.55, 0.3] }) },
  { id: 'tR', kind: 'text', text: 'false', pos: [BEAM[0] + 1.4, BEAM[1] - 1.55, 0.3], height: 0.32, font: 'serif', material: 'gold', channel: 3, n: 160, live: (l) => ({ pos: [BEAM[0] + 1.4 * Math.cos(tilt(l)), BEAM[1] + 1.4 * Math.sin(tilt(l)) - 1.55, 0.3] }) },
];
/** The liar's balance never settles: each value tips it to the other, so it keeps swinging (no damping). */
const tilt = (l) => 0.28 * Math.sin(l * 1.6);
const beamEnd = (l, sgn) => { const a = tilt(l); return [BEAM[0] + sgn * 1.4 * Math.cos(a), BEAM[1] + sgn * 1.4 * Math.sin(a) - 0.05, 0]; };
const hangers = (side, sgn) => [-1, 1].map((k) => { const at0 = (l) => { const e = beamEnd(l, sgn); return { a: e, b: [e[0] + k * 0.5, e[1] - 0.95, 0] }; };
  return iron(`press-pan${side}-hang${k < 0 ? 'L' : 'R'}`, at0(0).a, at0(0).b, {}, { thick: 0.012, live: (l) => at0(l) }); });
const panHangers = [...hangers('L', -1), ...hangers('R', 1)];
const PR = [2.3, 0.2, 0];
const pressSet = [
  { id: 'colL', kind: 'bar', material: 'iron', a: [PR[0] - 1.3, -1.56, 0], b: [PR[0] - 1.3, 2.26, 0], thick: 0.11, n: 220 },
  { id: 'colR', kind: 'bar', material: 'iron', a: [PR[0] + 1.3, -1.56, 0], b: [PR[0] + 1.3, 2.26, 0], thick: 0.11, n: 220 },
  ...[-1, 1].map((k) => ({ id: `press-col${k < 0 ? 'L' : 'R'}-foot`, kind: 'bar', material: 'iron', a: [PR[0] + k * 1.3, -2.2, 0], b: [PR[0] + k * 1.3, -1.64, 0], thick: 0.11, n: 0 })),
  { id: 'top', kind: 'bar', material: 'iron', a: [PR[0] - 1.45, 2.4, 0], b: [PR[0] + 1.45, 2.4, 0], thick: 0.14, n: 200 },
  { id: 'screw', kind: 'bar', material: 'iron', a: [PR[0], 2.26, 0], b: [PR[0], 1.0, 0], thick: 0.07, n: 150, live: (l) => ({ b: [PR[0], 1.0 - jam(l), 0] }) },
  { id: 'platen', kind: 'disc', material: 'iron', pos: [PR[0], 0.9, 0], rot: [Math.PI / 2, 0, 0], radius: 1.0, thick: 0.16, n: 300, live: (l) => ({ pos: [PR[0], 0.9 - jam(l), 0] }) },
  { id: 'sheet', kind: 'slab', material: 'chalk', channel: 1, pos: [PR[0], -1.6, 0], size: [3.0, 0.08, 1.4], n: 300, k: 0.35 },
];
/** The press comes down, stops short of the sheet and shudders there: nothing in the system derives the sentence. */
const jam = (l) => 0.9 * span(l, 3.0, 5.0) + (l > 5 ? 0.03 * Math.sin(l * 31) * Math.exp(-(l % 3)) : 0);
const pressText = (txt, mat) => lines(quine.precede(txt), 30).map((t, i) => ({ id: `q${i}`, kind: 'text', text: t, pos: [-1.4, 3.4 - i * 0.46, 0.6], height: 0.34, font: 'serif', material: mat, channel: 3, n: Math.min(700, t.length * 20) }));

// ---- the jokes: a word asked about and answered as type; a walker under a banner ----------------------------------
const QX = (i) => -1.6 + i * 0.8;
const jokesPot = [
  { id: 'pot', kind: 'bowl', material: 'brass', pos: [0, -0.6, 0], radius: 1.4, depth: 0.8, n: 600 },
  { id: 'oats', kind: 'water', material: 'honey', pos: [0, -0.8, 0], radius: 1.28, n: 500 },
  { id: 'spoon', kind: 'bar', material: 'root', a: [0, -1.0, 0], b: [0.4, 1.4, 0.2], thick: 0.07, n: 160, live: (l) => { const a = l * 2.4; return { a: [0.6 * Math.cos(a), -0.85, 0.6 * Math.sin(a)], b: [0.3 * Math.cos(a), 1.4, 0.3 * Math.sin(a)] }; } },
];
const jokesWord = [
  ...[...QUINE_WORD.word].flatMap((ch, i) => [
    { id: `qb${i}`, kind: 'slab', material: 'iron', channel: 1, pos: [QX(i), 1.0, 0], size: [0.7, 0.8, 0.3], n: 160 },
    { id: `qt${i}`, kind: 'text', text: ch, pos: [QX(i), 0.82, 0.3], height: 0.6, font: 'serif', material: 'gold', channel: 3, n: 160 },
    { id: `sb${i}`, kind: 'slab', material: 'stone', channel: 1, pos: [QX(i), -1.2, 0], size: [0.7, 0.8, 0.3], n: 120, win: [7.6, 8.4] },
    { id: `st${i}`, kind: 'text', text: QUINE_WORD.surname[i], pos: [QX(i), -1.38, 0.3], height: 0.6, font: 'serif', material: 'chalk', channel: 3, n: 120, win: [7.6, 8.4] },
  ]),
  iron('jokes-type-rail', [-2.2, 0.578, 0], [2.2, 0.578, 0], { channel: 1 }),
  ...[-2.2, 2.2].map((x, k) => down(`jokes-type-post${k}`, [x, 0.556, 0], { channel: 1 })),
  iron('jokes-sur-rail', [-2.05, -1.622, 0], [2.05, -1.622, 0], { channel: 1, win: [7.6, 8.4] }),
  ...[-2.05, 2.05].map((x, k) => down(`jokes-sur-post${k}`, [x, -1.644, 0], { channel: 1, win: [7.6, 8.4] })),
  { id: 'links', kind: 'tubes', material: 'thread', paths: [...QUINE_WORD.word].map((_, i) => [[QX(i), 0.55, 0.2], [QX(i) + 0.08, -0.15, 0.3], [QX(i), -0.75, 0.2]]), thick: 0.02, n: 40, win: [11.2, 12.0] },
];
const WALK = [-3.6, -1.55, 0.4];
const BANNER = 'walks in to applause';
const jokesBanner = [
  { id: 'postL', kind: 'bar', material: 'root', a: [-2.7, -2.1, 0], b: [-2.7, 2.2, 0], thick: 0.08, n: 160 },
  { id: 'postR', kind: 'bar', material: 'root', a: [2.7, -2.1, 0], b: [2.7, 2.2, 0], thick: 0.08, n: 160 },
  { id: 'cloth', kind: 'band', material: 'chalk', channel: 1, path: [[-2.7, 1.55, 0], [-0.9, 1.45, 0], [0.9, 1.45, 0], [2.7, 1.55, 0]], width: 0.75, n: 400 },
  { id: 'clotht', kind: 'text', text: BANNER, pos: [0, 1.38, 0.12], height: 0.4, font: 'serif', material: 'rust', channel: 3, n: 700 },
  { id: 'walker', kind: 'spheres', material: 'stone', channel: 2, points: [WALK], radius: 0.3, n: 80, live: (l) => ({ points: [[WALK[0] + 7.2 * span(l, 0.6, 4.4), WALK[1] + 0.08 * Math.abs(Math.sin(l * 6)), WALK[2]]] }) },
  ...lines(quine.precede(BANNER), 26).map((t, i) => ({ id: `bq${i}`, kind: 'text', text: t, pos: [0, -0.05 - i * 0.5, 0.3], height: 0.36, font: 'serif', material: 'gold', channel: 3, n: Math.min(600, t.length * 20), win: [4.4, 5.2] })),
];

// ---- the self-counting sentence: try every N ----------------------------------------------------------------------
const WORDS_HIT = fixedPoints('words', 1, 20); const LETTERS_HIT = fixedPoints('letters', 1, 99);
const CX = (i) => -4.18 + i * 0.44;
const SWEEP = (k, t0, dt) => t0 + k * dt;
const wordSentence = quine.precede(template(WORDS_HIT[0], 'words'));
/** Where each word of a mono line starts and ends (0.6 em a character), for numbering the words under it. */
const monoWords = (s, x0, h) => { const out = []; let i = 0; for (const w of s.split(' ')) { out.push(x0 + (i + w.length / 2) * h * 0.6); i += w.length + 1; } return out; };
const SENT_H = 0.27; const SENT_X0 = -(wordSentence.length * SENT_H * 0.6) / 2;
const fixedWords = [
  { id: 'tmpl', kind: 'text', text: 'when quined has N words', pos: [0, 2.35, 0], height: 0.42, font: 'serif', material: 'gold', channel: 3, n: 900 },
  ...Array.from({ length: 20 }, (_, i) => [
    { id: `chip${i}`, kind: 'slab', material: 'iron', channel: 1, pos: [CX(i), 0.55, 0], size: [0.38, 0.42, 0.12], n: 40 },
    { id: `cn${i}`, kind: 'text', text: String(i + 1), pos: [CX(i), 0.45, 0.12], height: 0.22, font: 'mono', material: 'chalk', channel: 3, n: 50 },
    { id: `lamp${i}`, kind: 'spheres', material: WORDS_HIT.includes(i + 1) ? 'gold' : 'glass', channel: 2, points: [[CX(i), 1.15, 0]], radius: WORDS_HIT.includes(i + 1) ? 0.15 : 0.09, n: 20,
      solidAt: (local, s) => s * span(local, SWEEP(i, 4.2, 0.17), SWEEP(i, 4.2, 0.17) + 0.2) },
  ]).flat(),
  { id: 'needle', kind: 'bar', material: 'brass', a: [CX(0), 0.2, 0.17], b: [CX(0), 1.5, 0.17], thick: 0.03, n: 60, live: (l, t, local) => { const x = CX(Math.min(19, Math.max(0, (local - 4.2) / 0.17))); return { a: [x, 0.2, 0.17], b: [x, 1.5, 0.17] }; } },
  iron('fixed-chips-rail', [CX(0) - 0.29, 0.318, 0], [CX(19) + 0.29, 0.318, 0], { channel: 1 }),
  ...[CX(0) - 0.29, CX(19) + 0.29].map((x, k) => down(`fixed-chips-post${k}`, [x, 0.296, 0], { channel: 1 })),
  ...Array.from({ length: 20 }, (_, i) => { const r = WORDS_HIT.includes(i + 1) ? 0.15 : 0.09; return iron(`fixed-lamp${i}-stem`, [CX(i), 0.76, 0], [CX(i), 1.15 - r, 0], { solidAt: (local, s) => s * span(local, SWEEP(i, 4.2, 0.17), SWEEP(i, 4.2, 0.17) + 0.2) }, { thick: 0.015 }); }),
  { id: 'sent', kind: 'text', text: wordSentence, pos: [0, -1.0, 0.2], height: SENT_H, font: 'mono', material: 'chalk', channel: 3, n: 1400, win: [7.6, 8.4] },
];
const GX = (k) => -1.9 + (k % 10) * 0.42; const GY = (k) => 2.0 - Math.floor(k / 10) * 0.3;
const MISS = Array.from({ length: 99 }, (_, i) => i + 1).filter((k) => !LETTERS_HIT.includes(k));
const lettersSentences = LETTERS_HIT.map((n) => quine.precede(template(n, 'letters')));
const fixedLetters = [
  { id: 'tmpl2', kind: 'text', text: 'when quined has N letters', pos: [0, 2.6, 0], height: 0.36, font: 'serif', material: 'gold', channel: 3, n: 900 },
  floated({ id: 'misses', kind: 'spheres', material: 'glass', channel: 2, points: MISS.map((k) => [GX(k), GY(k), 0]), radius: 0.07, n: 200,
    live: (l, t, local) => { const upto = Math.floor((local - 15.3) / 0.036); return { points: MISS.map((k) => [GX(k), GY(k), k <= upto ? 0 : -60]) }; } }, 'a grid of lamps, one for each N from 1 to 99: a picture of the search'),
  floated({ id: 'hits', kind: 'spheres', material: 'gold', channel: 2, points: LETTERS_HIT.map((k) => [GX(k), GY(k), 0.05]), radius: 0.13, n: 60, solidAt: (local, s) => s * span(local, 15.3 + 0.036 * LETTERS_HIT[0], 15.6 + 0.036 * LETTERS_HIT[0]) }, 'the lamps of the grid that fit, in the same picture of the search'),
  ...lettersSentences.map((t, i) => ({ id: `ls${i}`, kind: 'text', text: t, pos: [0, -1.2 - i * 0.55, 0.2], height: 0.24, font: 'mono', material: 'chalk', channel: 3, n: 1100, win: [4.0 + i * 0.6, 4.8 + i * 0.6] })),
];

const SETS = {
  dust: [],
  'stair:twice': stairSet(false), 'stair:marks': stairSet(true),
  'violin:play': violin(false), 'violin:case': violin(true),
  'jokes:pot': jokesPot, 'jokes:word': jokesWord, 'jokes:banner': jokesBanner, 'fixed:words': fixedWords, 'fixed:letters': fixedLetters,
  'stamp:0': stampSet(FRAGS[0], false), 'stamp:1': stampSet(FRAGS[1], false), 'stamp:2': stampSet(FRAGS[2], false), 'stamp:3': stampSet(FRAGS[3], false),
  'strip:mustard': stripSet(BLANKS[0]), 'strip:own': stripSet(X0), 'strip:part': stripSet(FRAGS[1]),
  'press:liar': [...balance, ...pressText(QUINE_LIAR, 'gold'), ...panHangers], 'press:noproof': [...pressSet, ...pressText(NOPROOF, 'gold')],
};

// ---- screenplay ---------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  stair: [[0, [0.03, 1.48, -0.12], 8.43], [4.7, [0.03, 0.43, -0.04], 8.24]],
  violin: [[0, [0.38, 1.62, 0], 7.99], [6.2, [0.36, 0.36, 0.03], 7.64]],
  jokes: [[0, [-0.1, 0.21, -0.1], 6.76], [6.3, [0, -0.17, -0.02], 7.6], [16.4, [0.07, -0.24, 0.01], 8.35], [24, [-0.03, 0.05, 0.01], 8.4]],
  stamp: [[0, [-0.24, 0.93, 0.01], 9.6], [5.6, [-0.23, 0.44, 0.03], 9.6]],
  strips: [[0, [-0.02, 1.32, -0.04], 9.2], [6.4, [0.02, 0.22, 0.01], 9.2], [9.2, [0.02, 0.9, -0.01], 9.2], [13.3, [0.06, 0.05, 0.03], 9.2], [20.1, [0, 0.96, -0.02], 9.2], [24, [-0.05, 0.2, 0], 9.2]],
  fixed: [[0, [-0.04, 1.85, -0.03], 9.25], [6.4, [0.03, 0.29, -0.01], 9.18], [17.3, [0.05, 1.02, -0.02], 9], [19.8, [0, 0.46, -0.01], 10]],
  press: [[0, [-0.66, 1.64, -0.04], 9.8], [6.8, [-0.19, 0.68, 0.02], 9.8], [12.2, [0.1, 1.02, 0], 9.8], [17.2, [0.27, 0.63, 0], 9.8]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep13d4',
  title: 'The quining bench',
  scenes: [
    {
      id: 'stair', dur: 26, title: 'A phrase heard twice',
      beats: [
        { at: 0.5, say: 'One walker on top, one beneath: up for one is down for the other.' },
        { at: 3.3, say: 'The courtyard follows Escher\'s Above and Below: one place, seen up and down.' },
        { at: 6.0, say: 'A phrase comes over the line twice. Where were the quotation marks?' },
        { at: 11.6, say: 'Speech has no marks. Read it with them on the first copy.' },
        { at: 16.8, say: 'Of all the ways to split it, one makes a quotation then its phrase.' },
        { at: 21.6, say: 'Both walkers step out onto the courtyard they left.' },
      ],
      camera: [at(0, [0, 1.6, 12.5], [0, 0.4, 0], 8.5), at(10, [3.2, 0.6, 9.4], [0, 0.2, 0], 8), at(18, [-2.6, 1.8, 9.6], [0, 0.8, 0], 8.5), at(26, [0, 2.4, 11], [0, 0.2, 0], 8.5)],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'stair:twice', dur: 3.6, lift: 1.0, stagger: 0.6 }, { at: 12.0, key: 'stair:marks', dur: 1.4, lift: 0.3, stagger: 0.2 }],
    },
    {
      id: 'violin', dur: 26, title: 'Used, then mentioned',
      beats: [
        { at: 0.4, say: 'A violin used: it plays. A word used: it means.' },
        { at: 5.4, say: 'Swatting a fly with it treats it as a mere object.' },
        { at: 10.6, say: 'In a glass case with a label, it is shown, not played.' },
        { at: 15.8, say: 'Quotation marks do that to a word: "violin" has six letters.' },
        { at: 18.4, say: 'Quoting subtracts the meaning and leaves marks on paper, sounds in the air.' },
        { at: 21.0, say: 'The marks leave only the shape, yet we still know which word.' },
      ],
      camera: [at(2.5, [0.4, 1.0, 11], [0.4, 0.6, 0], 8), at(13, [-0.4, 0.8, 9.6], [0.2, 0.4, 0], 7.4), at(26, [0.6, 1.0, 10.4], [0.4, 0.4, 0], 7.6)],
      shots: [{ at: 0.3, key: 'violin:play', dur: 3.6, lift: 0.8, stagger: 0.5 }, { at: 10.4, key: 'violin:case', dur: 2.0, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'jokes', dur: 27, title: 'What sort of word?',
      beats: [
        { at: 0.5, say: 'They come from touring a porridge factory: colour, no reason given.' },
        { at: 4.2, say: 'Figure asks what sort of word "quine" is, meaning where it comes from.' },
        { at: 8.0, say: 'Ground answers the mention instead: a five-letter word. Count the type: five.' },
        { at: 11.8, say: 'It honours the philosopher Quine. Why do these five letters make his name?' },
        { at: 15.6, say: 'Nothing in the letters explains the man: the joke treats a name as type.' },
        { at: 19.4, say: 'Another slip: a person pictured entering under a banner of his own words.' },
        { at: 23.2, say: 'Only phrases can be quoted. Confusing the two roles is the paradox\'s engine.' },
      ],
      camera: [at(1.5, [0, 1.6, 8.4], [0, -0.2, 0], 6.4), at(5.0, [0, 0.6, 9.8], [0, 0.0, 0], 7.6), at(12, [0, 0.2, 9.4], [0, 0.0, 0], 7.6), at(19, [0, 0.4, 10.6], [0, 0.0, 0], 8.4), at(27, [0.2, 0.4, 10.6], [0, -0.2, 0], 8.4)],
      shots: [{ at: 0.3, key: 'jokes:pot', dur: 1.8, lift: 0.7, stagger: 0.3 }, { at: 3.8, key: 'jokes:word', dur: 1.8, lift: 0.5, stagger: 0.3 }, { at: 18.8, key: 'jokes:banner', dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'stamp', dur: 34, title: 'Preceded by its quotation',
      beats: [
        { at: 0.4, say: 'Quining: write a phrase after its own quotation.', concept: 'quining' },
        { at: 4.8, say: 'Quine nonsense and you get nonsense twice, no sentence.' },
        { at: 9.8, say: 'Quine a fragment: its quotation becomes the subject.' },
        { at: 14.0, say: 'This one is a sentence, and true: the quoted phrase has three words.' },
        { at: 17.6, say: 'Change one word and the same press prints a falsehood.' },
        { at: 25.4, say: 'Quine "is a verb": it says a phrase is a verb. False.' },
        { at: 30.0, say: 'Quining supplies the subject; truth is judged separately.' },
      ],
      camera: [at(2.5, [0, 1.2, 11.6], [-0.2, 0.6, 0], 9.6), at(34, [0.6, 0.8, 11], [0, 0.4, 0], 9.6)],
      shots: [{ at: 0.3, key: 'stamp:0', dur: 2.0, lift: 0.8, stagger: 0.5 }, { at: 9.6, key: 'stamp:1', dur: 1.4, lift: 0.3, stagger: 0.3 }, { at: 17.4, key: 'stamp:2', dur: 1.4, lift: 0.3, stagger: 0.3 }, { at: 25.2, key: 'stamp:3', dur: 1.4, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'strips', dur: 28, title: 'Two strips',
      beats: [
        { at: 0.4, say: 'Top strip: a sentence. Bottom: whatever fills the blank, quined.' },
        { at: 5.6, say: 'Fill it with another phrase: the strips differ, so it speaks of something else.' },
        { at: 8.4, say: 'Then the top sentence is about the bottom one, not about itself.' },
        { at: 11.2, say: 'Fill it with the top strip\'s own predicate: letter for letter the same.' },
        { at: 16.6, say: 'No "I", no "this sentence", yet it speaks of exactly itself.' },
        { at: 19.3, say: 'Only one choice of filler makes them coincide: a lucky blank.' },
        { at: 22.0, say: 'A sentence about its quoted part is only partly about itself.' },
      ],
      camera: [at(2.5, [0, 0.4, 11.2], [0, 0.1, 0], 9.2), at(28, [0, 0.6, 10.8], [0, 0.1, 0], 9.2)],
      shots: [{ at: 0.3, key: 'strip:mustard', dur: 3.0, lift: 0.6, stagger: 0.4 }, { at: 10.8, key: 'strip:own', dur: 1.8, lift: 0.3, stagger: 0.2 }, { at: 21.6, key: 'strip:part', dur: 1.8, lift: 0.3, stagger: 0.2 }],
    },
    {
      id: 'fixed', dur: 27, title: 'A sentence that counts itself',
      beats: [
        { at: 0.5, say: 'Quining can be put to work: let a sentence count itself.' },
        { at: 4.2, say: 'Our predicate: when quined, has N words. Try every N from one.' },
        { at: 7.9, say: 'Quined, five words become ten. Only N equal to ten fits.' },
        { at: 11.6, say: 'That sentence is true, and what it counts is exactly itself.' },
        { at: 15.3, say: 'Count letters instead. From one to ninety-nine, two values fit.' },
        { at: 19.0, say: 'Fifty and fifty-six: each quined sentence has exactly that many letters.' },
        { at: 22.7, say: 'Self-reference by quining comes from the right blank, found by search.' },
      ],
      camera: [at(2.5, [0, 0.8, 11.0], [0, 0.6, 0], 9.6), at(14, [0, 0.6, 11.0], [0, 0.4, 0], 9.6), at(16, [0, 0.6, 10.6], [0, 0.6, 0], 9.0), at(27, [0.3, 0.4, 10.8], [0, 0.4, 0], 9.0)],
      shots: [{ at: 0.3, key: 'fixed:words', dur: 2.6, lift: 0.6, stagger: 0.4 }, { at: 14.8, key: 'fixed:letters', dur: 1.6, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'press', dur: 30, title: 'The liar, quined',
      beats: [
        { at: 0.4, say: 'Quine "yields falsehood when preceded by its quotation". That is Quine\'s liar.' },
        { at: 6.0, say: 'True means false, and false means true: the balance never settles.' },
        { at: 11.4, say: 'Now trade falsehood for having no proof.' },
        { at: 16.4, say: 'The press would have to derive it, and it jams: no contradiction, a gap.' },
        { at: 19.5, say: 'Arithmetic cannot say falsehood of its sentences; it can say theoremhood.' },
        { at: 22.6, say: 'Quotation will become a number, quining arithmoquining. That is Chapter XIV.' },
        { at: 26.4, say: 'Predicate, quotation, sentence line up with G\'s uncle, its number, and G.' },
      ],
      camera: [at(2.5, [0, 1.0, 12], [-0.6, 0.4, 0], 9.8), at(12, [0, 0.8, 11.4], [0, 0.4, 0], 9.8), at(30, [0.8, 1.0, 11.6], [0.4, 0.4, 0], 9.8)],
      shots: [{ at: 0.3, key: 'press:liar', dur: 3.4, lift: 0.8, stagger: 0.5 }, { at: 11.2, key: 'press:noproof', dur: 2.4, lift: 0.6, stagger: 0.4 }],
    },
  ],
}, PHONE));

// ---- labels ------------------------------------------------------------------------------------------------------
function labelsAt(scene, local, L) {
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'stair') {
    const q = quoteSplits(HEARD);
    L('staging', 'staging: the stair echoes the idea, it is not its mechanism', [0, -2.95, 1.0], { tone: 'dim', size: 'sm', alpha: fade(local, 2.0, 2.8, 9.0, 9.6) });
    L('splits', `ways to split it: ${q.words - 1} · quotation then the same phrase: ${q.splits.length}`, [0, 1.85, 0.5], { tone: 'gold', alpha: end(17.0, 17.8) });
  }
  if (scene.id === 'violin') {
    L('used', 'used', [-1.2, 3.0, 0], { tone: 'light', alpha: fade(local, 0.8, 1.6, 10.0, 10.6) });
    L('ment', 'mentioned', [-1.2, 3.3, 0], { tone: 'light', alpha: end(11.0, 11.8) });
    L('six', `"violin": ${'violin'.length} letters, no strings`, [2.2, 0.0, 0.2], { tone: 'gold', alpha: end(16.2, 17.0) });
    L('brk', 'a cased violin is still a violin; a quoted word is only marks', [0.4, -2.95, 0.5], { tone: 'dim', size: 'sm', alpha: end(21.4, 22.2) });
  }
  if (scene.id === 'jokes') {
    L('pot', 'a porridge factory: no reason in the text', [0, 1.9, 0.3], { tone: 'dim', size: 'sm', alpha: fade(local, 0.8, 1.6, 3.6, 4.2) });
    L('use', 'use: where the word comes from', [0, 2.2, 0.3], { tone: 'light', alpha: fade(local, 4.6, 5.4, 7.6, 8.0) });
    [...QUINE_WORD.word].forEach((_, i) => L(`n${i}`, String(i + 1), [QX(i), 1.75, 0.4], { tone: 'gold', alpha: fade(local, 8.4 + i * 0.4, 8.8 + i * 0.4, 18.2, 18.8) }));
    L('ment', `mention: "${QUINE_WORD.word}" has ${QUINE_WORD.word.length} letters`, [0, 2.2, 0.3], { tone: 'gold', alpha: fade(local, 8.4, 9.2, 18.2, 18.8) });
    L('same', `the word and the surname: ${sameLetters(QUINE_WORD.word, QUINE_WORD.surname) ? 'the same 5 letters, in order' : 'different'}; the letters say nothing of the man`, [0, -2.35, 0.3], { tone: 'light', size: 'sm', alpha: fade(local, 15.8, 16.6, 18.2, 18.8) });
    L('who', 'a walker is not a phrase: nothing quotes him', [0, -1.25, 0.3], { tone: 'ember', alpha: fade(local, 20.6, 21.4, 26.2, 27) });
    L('ph', 'a phrase preceded by its quotation:', [0, 0.55, 0.3], { tone: 'light', size: 'sm', alpha: fade(local, 23.4, 24.2, 26.2, 27) });
  }
  if (scene.id === 'fixed') {
    const xs = monoWords(wordSentence, SENT_X0, SENT_H);
    if (local < 14.6) xs.forEach((x, i) => L(`w${i}`, String(i + 1), [x, -1.55, 0.3], { tone: 'gold', size: 'sm', alpha: fade(local, 8.4 + i * 0.12, 8.8 + i * 0.12, 13.8, 14.4) }));
    L('cnt', `quined, it has ${wordsOf(wordSentence)} words; N = ${WORDS_HIT.join(', ')} is the only fit from 1 to 20`, [0, -2.05, 0.3], { tone: 'gold', alpha: fade(local, 9.0, 9.8, 13.8, 14.4) });
    L('found', `fits from 1 to 99: ${LETTERS_HIT.join(' and ')}`, [2.9, 2.0, 0.3], { tone: 'gold', alpha: fade(local, 19.2, 20.0, 26.2, 27) });
    L('lc', lettersSentences.map((t) => `${lettersOf(t)} letters`).join(' · '), [2.9, 1.5, 0.3], { tone: 'light', size: 'sm', alpha: fade(local, 20.0, 20.8, 26.2, 27) });
  }
  if (scene.id === 'stamp') {
    const x = local < 9.6 ? FRAGS[0] : local < 17.4 ? FRAGS[1] : local < 25.2 ? FRAGS[2] : FRAGS[3];
    const verdict = x === FRAGS[0] ? 'no subject, no predicate: no sentence' : x === FRAGS[3] ? 'says the quoted phrase is a verb: false' : `says "${x}" ${x}: ${countClaim(x) ? 'true' : 'false'}`;
    L('verdict', verdict, [PAPER[0], PAPER[1] - 1.25, 0.2], { tone: x === FRAGS[1] ? 'gold' : 'ember', alpha: fade(local, 4.1, 4.7, 9.0, 9.6) + fade(local, 13.4, 14.0, 16.8, 17.4) + fade(local, 21.2, 21.8, 24.6, 25.2) + end(29.0, 29.6) });
    L('subj', 'subject: the quotation · predicate: the phrase', [PAPER[0], PAPER[1] + 1.15, 0.2], { tone: 'light', alpha: end(30.2, 31.0) });
  }
  if (scene.id === 'strips') {
    const b = local < 10.8 ? BLANKS[0] : local < 21.6 ? X0 : FRAGS[1];
    const q = quine.precede(b); let same = 0; for (let i = 0; i < Math.min(q.length, PSENT.length); i += 1) if (q[i] === PSENT[i]) same += 1;
    L('match', `${q === PSENT ? 'equal' : 'different'}: ${same} of ${PSENT.length} letters in place`, [0, -2.55, 0.2], { tone: q === PSENT ? 'gold' : 'ember', alpha: fade(local, 6.0, 6.8, 10.4, 10.8) + fade(local, 12.4, 13.2, 21.2, 21.6) });
    L('part', `"${FRAGS[1]}" is true of its quoted part, which is not the whole sentence`, [0, -2.55, 0.2], { tone: 'light', alpha: end(22.6, 23.4) });
    L('brk', 'self-reference comes from what the words describe, not from touching', [0, 2.75, 0.2], { tone: 'dim', size: 'sm', alpha: fade(local, 17.0, 17.8, 21.2, 21.6) });
  }
  if (scene.id === 'press') {
    const w1 = quine.rows([{ id: 'L', of: 'L', value: false }]);
    L('ifT', `if true: ${w1[0].claims.L ? 'true' : 'false'} · if false: ${w1[1].claims.L ? 'true' : 'false'} · values that fit: ${w1.filter((r) => r.consistent).length}`, [BEAM[0], -2.75, 0.3], { tone: 'ember', alpha: fade(local, 6.4, 7.2, 10.8, 11.2) });
    const g = godelWorlds();
    L('gap', `worlds that fit: ${g.length}: true, ${g[0].provG ? 'proved' : 'never pressed'}`, [PR[0], -2.75, 0.3], { tone: 'gold', alpha: fade(local, 17.0, 17.8, 22.2, 22.6) });
    L('map', 'falsehood → no proof\nquotation → Gödel number\nquining → arithmoquining', [-2.4, -0.4, 0.3], { tone: 'light', alpha: end(23.0, 23.8) });
  }
}

// ---- cast and proofs ---------------------------------------------------------------------------------------------
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const ANCHORS = Object.freeze({ domain: 'The type case and the counter', anchors: Object.freeze([
  Object.freeze({ noun: 'movable type', shares: 'letters set as objects, counted without being read' }),
  Object.freeze({ noun: 'odometer', shares: 'a counter that rolls through every value in turn' }),
]) });
export const CAST = Object.freeze([
  part('a phrase heard twice', 'hall of mirrors', 'stone', 'stair', 'a phrase and its copy, the first one framed by quotation marks', 'a stair walked on both sides, each walker the other\'s reflection', 'quining.split',
    'the stair only echoes self-reference; it is not how quining works'),
  part('use and mention', 'glass', 'glass', 'violin', 'quotation marks turn a word into a thing shown, not used', 'a glass case turns a violin into an exhibit', 'quining.mention',
    'a violin in a case is still a violin; a quoted word is only marks'),
  part('quining', 'rubber stamp', 'wax', 'stamp', 'a phrase printed after its own quotation', 'a wax stamp pressed after a print of its own face', 'quining.stamp',
    'a stamp copies only its own face; quining copies any phrase, and judges no truth'),
  part('self-reference by quining', 'mirror', 'chalk', 'strips', 'the quined predicate equals the sentence, letter for letter', 'two strips laid together, every letter over its twin', 'quining.strips',
    'strips match by contact; the sentence refers through what its words describe'),
  part('a sentence with no proof', 'lock', 'iron', 'press', 'trading falsehood for no proof turns the paradox into a gap', 'a press that comes down and cannot close on its sheet', 'quining.liar',
    'a press can be forced; in a sound system nothing derives the sentence'),
  part('a word answered as type', 'movable type', 'iron', 'jokes', 'asked what a word is, the answer counts its letters: mention for use', 'five blocks of type, counted one by one, set over the surname', 'quining.jokes',
    'type blocks are things; a word is quoted only by marks, and a name stands for a person'),
  part('a sentence that counts itself', 'odometer', 'brass', 'fixed', 'when quined, has N words is true for one N: the sentence counts itself', 'a needle sweeping chips 1 to 20, one lamp lighting gold', 'quining.count',
    'an odometer counts what passes it; the sentence counts the very string that says it'),
]);

export const PROOFS = Object.freeze({
  'quining.jokes': P('for 25 words, the mention answer "has k letters" is true of the word exactly for k its length (k from 1 to 12), and "quine" and "Quine" are the same five letters',
    () => { const r = every(WORDS, (w) => Array.from({ length: 12 }, (_, k) => k + 1).every((k) => verdict(`has ${numberWord(k)} letters`, w) === (k === w.length)) || 'miscounted'); return r.ok && sameLetters(QUINE_WORD.word, QUINE_WORD.surname) && QUINE_WORD.word.length === QUINE_WORD.letters ? r : { ...r, ok: false, fault: r.fault ?? 'quine' }; }),
  'quining.count': P('for N from 1 to 99, words and letters, "when quined has N" is true exactly when the quined sentence, counted directly, has N; the fits are 10 words, and 50 and 56 letters, and each fit splits into its quotation and the same phrase',
    () => { const cases = ['words', 'letters'].flatMap((u) => Array.from({ length: 99 }, (_, i) => ({ u, n: i + 1 })));
      const r = every(cases, ({ u, n }) => { const t = template(n, u); const q = quine.precede(t); const direct = (u === 'words' ? wordsOf(q) : lettersOf(q)) === n; return (verdict(t, t) === direct && wordNumber(numberWord(n)) === n) || 'disagree'; });
      const fits = fixedPoints('words').join() === '10' && fixedPoints('letters').join() === '50,56' && [...lettersSentences, wordSentence].every((x) => { const sp = quine.split(x); return sp.quoted === sp.rest; });
      return r.ok && fits ? r : { ...r, ok: false, fault: r.fault ?? 'fits' }; }),
  'quining.split': P('for 24 phrases heard twice, of all the ways to split the doubled words, exactly one reads as a quotation followed by the same phrase', () => every(PHRASES, (p) => { const q = quoteSplits(p); return (q.splits.length === 1 && q.splits[0] === p.split(' ').length) || `splits ${q.splits}`; })),
  'quining.mention': P('for 25 words, the quotation gives back exactly the word, its letters are the word\'s letters, and the marks add two characters that belong to no word', () => every(WORDS, (w) => { const s = quine.split(`${quine.quote(w)} x`); return (s.quoted === w && quine.quote(w).length === w.length + 2) || 'not the word'; })),
  'quining.stamp': P('for 24 phrases, quining prints the quotation then the phrase, read back as subject and predicate; "has k words" quined is true exactly when k is three', () => {
    const r = every([...PHRASES], (x) => { const s = quine.split(quine.precede(x)); return (s.quoted === x && s.rest === x) || 'not quote then phrase'; });
    const counts = ['has one word', 'has two words', 'has three words', 'has four words', 'has five words'].every((x) => countClaim(x) === (x === 'has three words'));
    return r.ok && counts ? r : { ...r, ok: false, fault: r.fault ?? 'the counts' };
  }),
  'quining.strips': P('over 23 fillings of the blank, the quined filling equals the top sentence only for its own predicate, and that sentence describes itself', () => {
    const r = every(BLANKS, (b) => (quine.precede(b) === PSENT) === (b === X0) || 'wrong match');
    return r.ok && quine.describesItself(PSENT) && quine.precede(X0) === PSENT ? { ok: true, cases: r.cases + 1 } : { ...r, ok: false, fault: r.fault ?? 'not itself' };
  }),
  'quining.liar': P('the quined liar fits neither truth value, while its no-proof twin fits exactly one world under soundness: true and unproved', () => {
    const liar = quine.rows([{ id: 'L', of: 'L', value: false }]); const g = godelWorlds();
    const ok = liar.length === 2 && liar.every((r) => !r.consistent) && g.length === 1 && g[0].trueG && !g[0].provG;
    return ok ? { ok: true, cases: 10 } : { ok: false, cases: 10, fault: 'the worlds' };
  }, { cases: 10, domain: 'the 2 values of the quined liar and the 8 assignments of G true?, G provable?, not-G provable?' }),
});

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Quine\'s paradox, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Quine%27s_paradox',
  note: 'A deep dive of episode 13. Captions and example phrases are our own; Quine\'s sentence is his. Every split, match and verdict on screen is computed.',
});

const filmOf = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, labelsAt, credit: CREDIT, index: INDEX });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  stair: { text: 'our example phrases', right: 0.62, up: 0.55 },   // the badge stands below and right of the phrase it would cover
  jokes: "our example phrases",
  fixed: "our predicate; every count computed",
  violin: "our example phrases",
  strips: "our example phrases",
  press: { text: 'our example phrases', right: 0.62 },
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
