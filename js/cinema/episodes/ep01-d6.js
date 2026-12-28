/**
 * Episode 1, deep dive 6: "Inside, outside and neither" (plan s1.dv11; docs/rebuild/geb-study/phase3/ch01.md, "Inside and
 * outside" and "Two sheets of paper, and a third mode"). It branches from the scene "outside".
 *   mine     a cut-away hill: every tunnel branches from one shaft marked M; induction on the rules (every M-string up to
 *            seven letters keeps exactly one leading M under every rule; all theorems within 6 steps begin with M).
 *   ladders  a brass digger that lists 1000 theorems and never makes U; a ladder to the surface and more ladders above
 *            (book, channel, switch, resign) fading into smoke; a watcher of the count stops at once on 20 non-theorems.
 *   slates   three slates on a plaster wall: chalk for the machine, gold for thought (count of U? length? count of I mod 3),
 *            the third left blank.
 *   wiped    a wet cloth wipes the third slate; three stones for the M-, I- and U-modes; a sorter answers 20 questions yes,
 *            no or ill-posed.
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 1's parts (ep01-parts.js).
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key
import { miu } from '../../core/geb/index.js';
import { allStrings, theoremsWithin, listUntilU, sortQuestion, CANDIDATES, invariantChecks, guidedCost, blindSearch } from '../../core/geb/miu-dives-cinema.js';
import { at, lab, set, board, cloud, trail, win, every } from './ep01-parts.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_TUNNEL = 'tunnels wind through the rock';

// ---- the numbers ------------------------------------------------------------------------------------------------------
const MSTR = allStrings(7).filter((s) => /^M[IU]*$/.test(s));
const T6 = theoremsWithin(6);
const LIST = listUntilU(1000);
const NON = Object.freeze(['MU', 'MUU', 'MIII', 'MUIII', 'MIIIU', 'MIUII', 'MIIUI', 'MUUU', 'MIIIIII', 'MUIIIU', 'MIIIUU', 'MUUIII', 'MIUUII', 'MIIUUI', 'MUUUU', 'MIIIIIIIII', 'MUIIIIII', 'MUUUIII', 'MIUIUI', 'MUIUIUI']);
const YES = Object.freeze(['MI', 'MIU', 'MII', 'MUI', 'MIIU', 'MUIU', 'MIUIU', 'MIUU', 'MUIIU', 'MIIIIU', 'MUUII', 'MIIII', 'MIUUI', 'MUUI', 'MIIUII', 'MIIIIIII', 'MUIUU', 'MUUIU', 'MIUUU', 'MUUUI']);
const PICK = ['count of U is even', 'length leaves 2 on division by 3', 'count of I leaves 1 or 2 on division by 3'];
const TRIED = PICK.map((n) => [n, invariantChecks(CANDIDATES.find(([m]) => m === n)[1]).kept]);
const QUESTIONS = Object.freeze(['MIU', 'MU', 'MxI', 'MIIU', 'UIM', 'MUI', 'M2', 'MIII', 'MUIIU', 'Mxx', 'MUUMUU', 'MIIII', 'MU?', 'MUU', 'MIUIU', 'IIU', 'M+I', 'MUIU', 'mu', 'MIIIIII']);
const SORTED = QUESTIONS.map(sortQuestion);
const COUNT = (k) => SORTED.filter((x) => x === k).length;

// ---- scene 1: the mine ------------------------------------------------------------------------------------------------------
const SHAFT_X = -2.0;
const TUNNELS = [['MIU', 0.7, 1.3], ['MII', 0.1, 2.0], ['MIUIU', -0.5, 1.0], ['MIIU', -1.0, 2.4], ['MIIII', -1.5, 1.6]];
function hill(l, { ladders = false } = {}) {
  const lamp = TUNNELS[Math.min(TUNNELS.length - 1, Math.floor(l / 6))];
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -0.3, -0.5], size: [6.6, 3.8, 0.4], g: 360 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, 1.65, 0], size: [6.6, 0.12, 1.4], g: 120 },
    { kind: 'tubes', smooth: SMOOTH_TUNNEL, material: 'root', channel: 2, paths: [[[SHAFT_X, 1.6, -0.2], [SHAFT_X, -2.0, -0.2]], ...TUNNELS.map(([, y, len]) => [[SHAFT_X, y, -0.2], [SHAFT_X + len * 0.5, y - 0.12, -0.2], [SHAFT_X + len, y + 0.05, -0.2]])], thick: 0.11, g: 360 },
    { kind: 'text', text: 'M', pos: [SHAFT_X, 2.05, 0.1], height: 0.5, material: 'gold', channel: 3 },
    ...TUNNELS.map(([s, y, len]) => ({ kind: 'text', text: s, pos: [SHAFT_X + len + 0.15, y + 0.05, 0.05], height: 0.26, align: 'left', material: 'gold', channel: 3 })),
    cloud('light', [SHAFT_X + lamp[2], lamp[1] + 0.05, 0], [0.3, 0.3, 0.3], { g: 160, k: 1.4 }),
    // the ladder from the shaft's foot to the surface
    { kind: 'bar', material: 'iron', channel: 2, a: [SHAFT_X - 0.42, -1.9, 0.1], b: [SHAFT_X - 0.42, 1.59, 0.1], thick: 0.035, g: 40 },
    { kind: 'bar', material: 'iron', channel: 2, a: [SHAFT_X - 0.72, -1.9, 0.1], b: [SHAFT_X - 0.72, 1.59, 0.1], thick: 0.035, g: 40 },
    { kind: 'tubes', material: 'iron', channel: 2, paths: Array.from({ length: 10 }, (_, k) => [[SHAFT_X - 0.69, -1.7 + k * 0.36, 0.1], [SHAFT_X - 0.45, -1.7 + k * 0.36, 0.1]]), thick: 0.02, g: 60 },
    ...(ladders ? [] : []),
  ];
}
function mine(l) { return hill(l); }

// ---- scene 2: the digger and the ladders above -------------------------------------------------------------------------------
const ABOVE = ['close the book', 'change the channel', 'switch the set off', 'resign the game'];
function ladders(l) {
  const base = hill(l).filter((p) => p.kind !== 'cloud');
  return [
    ...base,
    { kind: 'gear', material: 'brass', channel: 2, pos: [1.5, -1.5, 0.1], radius: 0.4, teeth: 10, thick: 0.2, angle: l * 2.2, g: 160, to: 1 },
    ...ABOVE.flatMap((t, i) => {
      const y0 = 1.7 + i * 0.6; const x = -2.0 + i * 0.55;
      return [
        { kind: 'tubes', material: 'iron', channel: 2, paths: [[[x, y0, 0.3], [x + 0.3, y0 + 0.6, 0.3]], [[x + 0.22, y0, 0.3], [x + 0.52, y0 + 0.6, 0.3]], ...[0.15, 0.3, 0.45].map((u) => [[x + 0.5 * u * 1.2, y0 + u * 1.2 * 0.5 + 0.0, 0.3], [x + 0.22 + 0.5 * u * 1.2, y0 + u * 1.2 * 0.5, 0.3]])], thick: 0.025, g: 50, from: 1 },
        { kind: 'text', text: t, pos: [x + 0.7, y0 + 0.28, 0.35], height: 0.22, align: 'left', material: 'chalk', channel: 3, from: 1 },
      ];
    }),
    cloud('smoke', [1.6, 4.2, 0], [2.2, 0.8, 0.6], { g: 360, from: 1 }),
  ];
}

// ---- scene 3: three slates ---------------------------------------------------------------------------------------------------
const SLATES = [-2.05, 0, 2.05];
function slates(l) {
  const machine = ['MI', 'MII', 'MIIII', 'MUI', 'MIU'];
  const thought = ['count U? no', 'length? no', 'I mod 3: holds'];
  const shownM = Math.max(1, Math.min(machine.length, Math.floor((l - 0.5) / 1.6) + 1));
  return [
    { kind: 'slab', material: 'chalk', channel: 1, pos: [0, 0.3, -0.6], size: [6.8, 4.4, 0.2], g: 300 }, // the plaster wall, down to the floor
    ...SLATES.map((x) => ({ kind: 'slab', material: 'iron', channel: 2, pos: [x, 0.4, -0.4], size: [1.85, 2.8, 0.1], g: 160 })),
    ...machine.map((s, i) => ({ kind: 'text', text: s, pos: [SLATES[0], 1.45 - i * 0.5, -0.18], height: 0.3, material: 'chalk', channel: 3, alpha: i < shownM ? 1 : 0 })),
    ...thought.map((s, i) => ({ kind: 'text', text: s, pos: [SLATES[1], 1.3 - i * 0.62, -0.18], height: 0.2, material: 'gold', channel: 3, from: 1 })),
    { kind: 'text', text: '3 · 2', pos: [SLATES[1], -0.6, -0.18], height: 0.36, material: 'gold', channel: 3, from: 1 },
  ];
}

// ---- scene 4: wiped --------------------------------------------------------------------------------------------------------------
function wiped(l) {
  const sweep = Math.max(0, Math.min(1, (l - 1.5) / 4));
  return [
    { kind: 'slab', material: 'chalk', channel: 1, pos: [0, 0.35, -0.6], size: [6.8, 4.5, 0.2], g: 260 }, // the plaster wall, down to the table
    { kind: 'slab', material: 'iron', channel: 2, pos: [0, 1.0, -0.4], size: [2.2, 2.4, 0.1], g: 160 },
    { kind: 'slab', material: 'wax', channel: 2, pos: [-0.6 + 1.2 * Math.sin(sweep * Math.PI * 3) * 0.5, 2.0 - 1.9 * sweep, -0.25], size: [0.7, 0.4, 0.12], g: 60, to: 1 },
    cloud('water', [0, 1.6 - sweep, -0.3], [1.6, 0.6, 0.05], { g: 260, k: 0.7, to: 1 }),
    { kind: 'text', text: 'mu', pos: [0, 1.0, -0.2], height: 0.6, font: 'serif', material: 'chalk', channel: 3, from: 1 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [6.8, 0.3, 2.4], g: 160 },
    ...[['M-mode', -1.9], ['I-mode', 0], ['U-mode', 1.9]].flatMap(([t, x]) => [
      { kind: 'spheres', material: 'stone', channel: 1, points: [[x, -1.45, 0.3]], radius: 0.45, g: 60, from: 1 },
      { kind: 'text', text: t, pos: [x, -0.75, 0.35], height: 0.26, material: 'gold', channel: 3, from: 1 },
    ]),
  ];
}

export const PLAY = Object.freeze({
  id: 'ep01d6',
  title: 'Inside, outside and neither',
  scenes: [
    {
      id: 'mine', dur: 32, title: 'One shaft marked M',
      beats: [
        { at: 0.5, say: 'Dig at random and you soon notice: every theorem begins with M.' },
        { at: 5.0, say: 'Each rule copies the first letter from an earlier theorem.' },
        { at: 9.4, say: 'The axiom begins with M. Rule I only appends at the end.' },
        { at: 13.8, say: 'Rule II copies only what follows M; III and IV never touch it.' },
        { at: 18.4, say: 'So, by induction, every theorem of every length begins with M.' },
        { at: 23.0, say: 'And holds exactly one M, so MUUMUU is out.' },
        { at: 27.0, say: 'A finite argument settles infinitely many cases: it is about the rules.' },
      ],
      camera: phonedAt([at(1, [0, 0.2, 8.6], [-0.3, 0.1, 0], 6.8), at(32, [0.4, 0.4, 8.8], [-0.1, 0.2, 0], 7.0)], [[0,[-0.27,0.03,-0.02],6.81]]),
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'ladders', dur: 36, title: 'Ladders out',
      beats: [
        { at: 0.5, say: 'A machine told to list theorems until it makes U digs forever.' },
        { at: 5.0, say: `It has listed ${LIST.listed} theorems: not one U, and it never stops.` },
        { at: 9.6, say: 'A person soon says: the M never goes away.' },
        { at: 13.6, say: 'Noticing needs a second process, watching the first from outside.' },
        { at: 18.0, say: 'Exits come in degrees: close the book, change the channel, switch off.' },
        { at: 22.8, say: 'A chess program resigned lost games: out of moving, not of its program.' },
        { at: 27.4, say: 'Working inside and reflecting are not exclusive; people do both at once.' },
        { at: 32.0, say: 'Where the last outside is, the book leaves open.' },
      ],
      camera: phonedAt([at(1, [0, 0.2, 8.6], [0, 0.0, 0], 6.8), at(17, [0.2, 0.45, 9.0], [0, 0.45, 0], 7.0), at(36, [0.2, 1.2, 10.8], [0, 1.2, 0], 7.2)], [[0,[0.08,0.03,0.03],6.82],[19,[0.02,0.94,-0.03],7.04]]),
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 17.6, dur: 2.0, lift: 0.4, stagger: 0.4 }],
    },
    {
      id: 'slates', dur: 30, title: 'Two sheets, and a third',
      beats: [
        { at: 0.5, say: 'Work on two sheets. On the first, as a machine: only M, I, U.' },
        { at: 5.0, say: 'On the second, as a thinker: shorthand, sketches, working backward.' },
        { at: 9.6, say: 'Copied onto the first sheet, any of these would break the law.' },
        { at: 14.0, say: 'The hint: 3 and 2 matter. I vanish in threes, U in twos.' },
        { at: 18.6, say: 'Count of U? Not fixed. Length? Not fixed. Count of I, mod 3: fixed.' },
        { at: 23.4, say: 'The first sheet gives data, the second patterns: oscillate between them.' },
        { at: 27.4, say: 'The third slate stays blank, for now.' },
      ],
      camera: phonedAt([at(1, [-1.2, 0.5, 7.6], [-1.6, 0.4, 0], 4.8), at(12, [0, 0.5, 7.8], [0, 0.4, 0], 5.0), at(30, [0.6, 0.5, 9.0], [0.2, 0.4, 0], 6.8)], [[0,[-1.23,0.31,0.01],4.85],[6,[-0.43,0.31,0.03],4.97],[15,[-0.13,0.31,0.02],5.48],[19.6,[0.22,0.31,0.01],6.18],[28.4,[0.26,0.38,-0.02],6.8]]),
      shots: [{ at: 0.3, dur: 2.2, lift: 0.4, stagger: 0.4 }, { at: 13.6, dur: 1.6, lift: 0.4 }],
    },
    {
      id: 'wiped', dur: 30, title: 'The third slate',
      beats: [
        { at: 0.5, say: 'A third mode for the third letter: the Un-mode, a Zen way.' },
        { at: 5.0, say: 'Neither deriving nor reasoning, it declines the framing itself.' },
        { at: 9.4, say: 'Mu: an answer that unasks a question whose premise is wrong.' },
        { at: 13.8, say: 'Is MxI a theorem? Neither yes nor no: MxI is no string.' },
        { at: 18.4, say: `Twenty questions sorted: ${COUNT('yes')} yes, ${COUNT('no')} no, ${COUNT('ill-posed')} unasked.` },
        { at: 23.0, say: 'The book returns to mu in Chapter IX, beside Gödel\'s code.' },
      ],
      camera: phonedAt([at(1, [0, 0.8, 8.2], [0, 0.6, 0], 6.4), at(30, [0, 0.4, 8.8], [0, 0.1, 0], 6.8)], [[0,[0,0.19,-0.02],6.42]]),
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 8.8, dur: 1.6, lift: 0.4 }],
    },
  ],
});

const SETS = {
  mine: set('mine', mine, (l, end) => [
    lab('ind', `${T6.length} theorems within 6 steps: all begin with M, each holds one M`, [0, -2.45, 0.6], { tone: 'gold', size: 'sm', alpha: end(18.8) }),
  ]),
  ladders: set('ladders', ladders, (l, end) => [
    lab('dig', `listed ${Math.min(LIST.listed, Math.max(0, Math.floor((l - 2) * 120)))} · no U`, [1.5, -0.75, 0.4], { tone: 'gold', alpha: win(l, 2, 2.8, 16.8, 17.4) }),
    lab('w', 'a watcher of the count: 20 non-theorems refused at once', [0.4, 1.25, 0.4], { tone: 'light', size: 'sm', alpha: win(l, 14, 14.8, 17, 17.6) }),
    lab('brk', 'one surface here; outsides may never end', [0.8, 4.1, 0.6], { tone: 'dim', alpha: end(32.4) }),
  ]),
  slates: set('slates', slates, (l, end) => [
    lab('m', 'machine', [SLATES[0], 2.1, 0], { tone: 'light', alpha: end(1.0) }),
    lab('i', 'thought', [SLATES[1], 2.1, 0], { tone: 'light', alpha: end(5.2) }),
    lab('brk', 'a mind moves between these at once; separate slates are a model', [0, -1.45, 0.4], { tone: 'dim', alpha: end(23.8) }),
  ]),
  wiped: set('wiped', wiped, (l, end) => [
    lab('brk', 'an empty slate is no argument; the formal side comes in Chapter IX', [0, 2.75, 0], { tone: 'dim', alpha: end(23.4) }),
  ]),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The hill and the wall', anchors: Object.freeze([
  Object.freeze({ noun: 'tunnel', shares: 'every branch leads back to the one shaft it left' }),
  Object.freeze({ noun: 'ladder', shares: 'a way up out of where one is working' }),
  Object.freeze({ noun: 'slate', shares: 'a dark board that takes chalk and can be wiped' }),
  Object.freeze({ noun: 'sponge', shares: 'wipes a board back to blank stone' }),
  Object.freeze({ noun: 'lantern', shares: 'a light carried by whoever is digging' }),
]) });
export const CAST = Object.freeze([
  part('every theorem begins with M', 'tunnel', 'root', 'mine', 'every theorem descends from the axiom\'s first letter', 'tunnels that all branch from one shaft marked M', 'out.oneM',
    'a mine has one surface; strings grow without limit and never leave the M'),
  part('jumping out of the system', 'ladder', 'iron', 'ladders', 'stepping out of a task to survey it', 'a ladder to the surface, and more ladders above', 'out.watcher',
    'the chess program climbed out of moving but not out of its program; there may be no last ladder'),
  part('the machine that never notices', 'lantern', 'light', 'mine', 'a process that lists without looking', 'a digger\'s lamp that only lights the next yard', 'out.watcher',
    'a lamp sees what is near; the watcher of the count sees a pattern in everything'),
  part('two sheets of work', 'slate', 'iron', 'slates', 'mechanical strings kept apart from thought about them', 'three slates on a plaster wall', 'out.sheets',
    'a person moves between these modes in a moment; separate slates are a model, not a mind'),
  part('the un-mode', 'sponge', 'wax', 'wiped', 'declining a question whose premise is wrong', 'a cloth that wipes the third slate', 'out.mu',
    'an empty slate is not an argument; the formal content of mu comes later'),
]);
export const PROOFS = Object.freeze({
  'out.oneM': P('every M-string up to 7 letters with one leading M keeps exactly one M, in front, under every rule; all theorems within 6 steps begin with M and hold one M', () => {
    const r = every(MSTR, (s) => miu.RULES.every((rule) => miu.apply(s, rule).every((m) => m.result[0] === 'M' && m.result.indexOf('M', 1) === -1)) || 'a second M');
    if (!r.ok) return r;
    const t = every(T6, (s) => (s[0] === 'M' && s.indexOf('M', 1) === -1) || 'theorem');
    return t.ok ? { ok: true, cases: r.cases + t.cases } : t;
  }),
  'out.watcher': P('a program listing theorems until U lists 1000 and never stops; a watcher of the count of I refuses 20 non-theorems at once and lets 20 theorems through to a search that finds each', () => {
    if (LIST.stopped || LIST.listed !== 1000) return fail(1, 'the digger stopped');
    const a = every(NON, (s) => (!miu.derivable(s) && guidedCost(s, 16) === 0) || 'not refused'); if (!a.ok) return a;
    const b = every(YES, (s) => (miu.derivable(s) && blindSearch(s, 16).found) || 'not found'); if (!b.ok) return b;
    return { ok: true, cases: 1 + a.cases + b.cases };
  }),
  'out.sheets': P('three candidate invariants tested on every string up to 9 letters: the parity of U and the length mod 3 are not kept by the rules; the count of I mod 3 is', () => (
    !TRIED[0][1] && !TRIED[1][1] && TRIED[2][1] ? { ok: true, cases: 3 } : fail(3, JSON.stringify(TRIED))), { cases: 3, domain: 'the three candidates the thought slate tries' }),
  'out.mu': P('20 questions "is s a theorem?" are sorted: yes for strings the count allows, no for other strings of M, I, U, ill-posed when s is no string of the system', () => every(QUESTIONS, (s) => {
    const want = /^[MIU]+$/.test(s) ? (/^M[IU]*$/.test(s) && miu.countI(s) % 3 !== 0 ? 'yes' : 'no') : 'ill-posed';
    if (want === 'yes' && !miu.search(miu.AXIOM, s, { maxLength: 16 })) return 'yes but unreached';
    return sortQuestion(s) === want || 'missorted';
  })),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Mu (negative), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Mu_(negative)',
  note: 'A deep dive of episode 1. Captions are original; the mine, ladders and slates are our own pictures; every count is computed by the MIU system.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
