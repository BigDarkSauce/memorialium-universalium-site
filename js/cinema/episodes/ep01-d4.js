/**
 * Episode 1, deep dive 4: "The rules, exactly" (plan s1.dv9; docs/rebuild/geb-study/phase3/ch01.md, "The game and its one
 * law" and "The four rules exactly"). It branches from rule IV.
 *   tiles   carved stone tiles on a slate table: MI and IM are different rows; MU is a legitimate row nobody owns (21 of
 *           the 363 strings up to five letters are ever owned); a reversed rule is pushed back.
 *   frame   a brass frame engraved x encloses one run per application, a different run the next time; a glass pane
 *           quotes a string so it can be mentioned without being used; no theorem contains x.
 *   acts    four stations act on MIIII: a pebble bowl (rule I), a pane (rule II), a forge (rule III), an ash tray
 *           (rule IV), with the length changes +1, 2L−1, −2, −2 checked on every string up to seven letters.
 *   oneway  a U pushed back into the forge gives nothing; forced, MU would hand out MIII; even with every rule two-way,
 *           MI never reaches MU (158 strings up to 8 letters, none with a count of I divisible by 3); successors fan out
 *           and merge, at most L − 1 of them.
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 1's parts (ep01-parts.js).
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key
import { miu } from '../../core/geb/index.js';
import { allStrings, lengthsAfter, parents } from '../../core/geb/miu-dives-cinema.js';
import { at, lab, board, tiles, cloud, trail, flame, win, every, ease } from './ep01-parts.js';
import { up, ledge, standSet as set } from './ep01-stand.js';

// ---- the numbers ------------------------------------------------------------------------------------------------------
const UP5 = allStrings(5); const OWNED5 = UP5.filter((s) => miu.derivable(s)).length;
const M9 = allStrings(9).filter((s) => /^M[IU]*$/.test(s));
const MAXSUCC = (() => { const by = new Map(); for (const s of M9) by.set(s.length, Math.max(by.get(s.length) ?? 0, miu.successors(s).length)); return by; })();
const TWOWAY = (() => { const seen = new Set([miu.AXIOM]); let fr = [miu.AXIOM]; while (fr.length) { const nx = []; for (const s of fr) for (const t of [...miu.successors(s).map((m) => m.result), ...parents(s)]) if (t.length <= 8 && !seen.has(t)) { seen.add(t); nx.push(t); } fr = nx; } return [...seen]; })();
const SUCC = miu.successors('MIIII').map((m) => m.result);
const fmt = (n) => n.toLocaleString('en-US');

// ---- helpers ------------------------------------------------------------------------------------------------------------
const SIZE = 0.5; const STEP = SIZE + 0.06;
const tileX = (cx, n, i) => cx - ((n - 1) * STEP) / 2 + i * STEP;
/** A brass frame around tiles i..j of a row of n tiles centred at c. */
const frame = (c, n, i, j, { mat = 'brass', from, to, size = SIZE } = {}) => {
  const st = size + 0.06; const x0 = c[0] - ((n - 1) * st) / 2 + i * st - size / 2 - 0.07; const x1 = c[0] - ((n - 1) * st) / 2 + j * st + size / 2 + 0.07;
  const y0 = c[1] - size / 2 - 0.08; const y1 = c[1] + size / 2 + 0.08; const z = c[2] + 0.11; // laid on the tiles' face
  return { kind: 'tubes', straight: true, material: mat, channel: 2, paths: [[[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]]], thick: 0.035, g: 120, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
};
const TABLE = { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [7.2, 0.3, 3.0], g: 260 };

// ---- scene 1: tiles --------------------------------------------------------------------------------------------------------
function tileScene(l) {
  const push = l < 14 ? 0 : Math.sin(Math.PI * ease((l - 14.5) / 4)) * 1.3; // slides in, is pushed back out
  return [
    TABLE,
    ...ledge(tiles([-1.5, 1.0, 0], 'MI')), ...ledge(tiles([1.5, 1.0, 0], 'IM')),
    ...ledge(tiles([0, -0.5, 0], 'MU', { alpha: 0.55 })),
    frame([2.7, 2.3, -0.4], 1, 0, 0, { size: 0.5 }),
    // the frame called x stands on its own iron post
    { id: 'tiles-xpost-rod', kind: 'bar', material: 'iron', channel: 2, a: [2.7, 1.97, -0.29], b: [2.7, -1.9, -0.29], thick: 0.03, g: 40 },
    { kind: 'text', text: 'x', pos: [2.7, 2.3, -0.15], height: 0.36, material: 'brass', channel: 3 },
    ...ledge(tiles([3.6 - push, -0.5, 0.7], 'MIII', { size: 0.4, from: 1 })),
    ...up(board([0, -1.45, 0.9], [`${fmt(UP5.length)} strings up to 5 letters · ${OWNED5} owned`], { h: 0.24, ink: 'gold', pad: 0.4, g: 160, from: 1 })),
  ];
}

// ---- scene 2: the frame and the pane ------------------------------------------------------------------------------------------
function frameScene() {
  return [
    TABLE,
    // shot 0: MIU, x = IU, gives MIUIU
    ...ledge(tiles([0, 1.4, 0], 'MIU', { to: 1 })), frame([0, 1.4, 0], 3, 1, 2, { to: 1 }),
    ...ledge(tiles([0, 0.1, 0], 'MIUIU', { to: 1 })), frame([0, 0.1, 0], 5, 1, 2, { to: 1 }), frame([0, 0.1, 0], 5, 3, 4, { to: 1 }),
    // shot 1: MII, x = II, gives MIIII
    ...ledge(tiles([0, 1.4, 0], 'MII', { from: 1, to: 2 })), frame([0, 1.4, 0], 3, 1, 2, { from: 1, to: 2 }),
    ...ledge(tiles([0, 0.1, 0], 'MIIII', { from: 1, to: 2 })), frame([0, 0.1, 0], 5, 1, 2, { from: 1, to: 2 }), frame([0, 0.1, 0], 5, 3, 4, { from: 1, to: 2 }),
    // shot 2: a pane that quotes, and x refused as a tile
    ...up([{ kind: 'slab', material: 'glass', channel: 2, pos: [-1.3, 0.9, 0.0], size: [1.7, 1.1, 0.12], g: 160, from: 2 }]),
    ...tiles([-1.3, 0.9, 0.15], 'MU', { from: 2 }),
    ...up(board([1.5, 0.9, 0], ['M x I'], { h: 0.4, ink: 'chalk', pad: 0.4, g: 120, from: 2 })),
    { kind: 'bar', material: 'chalk', channel: 2, a: [0.7, 0.5, 0.1], b: [2.3, 1.3, 0.1], thick: 0.03, g: 40, from: 2 },
  ];
}

// ---- scene 3: four acts -------------------------------------------------------------------------------------------------------
const ST = { I: [-1.55, 0.95], II: [1.55, 0.95], III: [-1.55, -0.95], IV: [1.55, -0.95] };
function acts() {
  const res = (key, text, o = {}) => up(board([ST[key][0], ST[key][1] - 0.5, 0.6], [text], { h: 0.26, ink: 'gold', pad: 0.3, g: 100, ...o }));
  const top = ST.I[1] - 0.5 + 0.285; // the face of a result plaque's top edge: what stands at a station rests on it
  return [
    TABLE,
    ...ledge(tiles([0, 2.3, 0], 'MIIII', { size: 0.42, to: 1 })),
    ...up(board([0, 2.3, 0], ['MU: rule I refuses · MUM → MUMUM · MU → MUU', 'UUU → U · MUUUIII → MUIII'], { h: 0.22, ink: 'gold', pad: 0.4, g: 200, from: 1 })),
    // rule I: a pebble bowl
    { kind: 'bowl', material: 'brass', channel: 2, pos: [ST.I[0], top + 0.25, 0.6], radius: 0.45, depth: 0.25, g: 120 },
    { kind: 'spheres', material: 'stone', channel: 1, points: [[ST.I[0], top + 0.12, 0.6]], radius: 0.14, g: 30 },
    ...res('I', 'MIIIIU'),
    // rule II: a pane
    { kind: 'slab', material: 'glass', channel: 2, pos: [ST.II[0], top + 0.3, 0.6], size: [1.0, 0.6, 0.08], g: 120 },
    ...res('II', 'MIIIIIIII'),
    // rule III: a forge
    { kind: 'disc', material: 'iron', channel: 2, pos: [ST.III[0], ST.III[1] - 0.5 + 0.285 + 0.05, 0.6], radius: 0.35, thick: 0.1, rot: [Math.PI / 2, 0, 0], g: 80 },
    flame([ST.III[0], ST.III[1] - 0.5 + 0.285 + 0.1, 0.6], { g: 260, h: 0.5, w: 0.22 }),
    ...res('III', 'MUI · MIU'),
    // rule IV: an ash tray
    { kind: 'bowl', material: 'iron', channel: 2, pos: [ST.IV[0], ST.IV[1] - 0.5 + 0.285 + 0.2, 0.6], radius: 0.45, depth: 0.2, g: 120 },
    cloud('ash', [ST.IV[0], ST.IV[1] - 0.5 + 0.285 + 0.07, 0.6], [0.6, 0.08, 0.5], { g: 160 }),
    ...res('IV', 'no UU: nothing', { ink: 'chalk' }),
  ];
}

// ---- scene 4: one way ----------------------------------------------------------------------------------------------------------
function oneway(l) {
  const into = ease((l - 1.5) / 3);
  return [
    TABLE,
    { kind: 'disc', material: 'iron', channel: 2, pos: [0, -1.82, 0], radius: 0.5, thick: 0.12, rot: [Math.PI / 2, 0, 0], g: 80, to: 2 },
    flame([0, -1.75, 0], { g: 320, h: 0.7, w: 0.3, to: 2 }),
    ...ledge(tiles([1.8 - 1.8 * into, -1.2 + 0.0 * into, 0.1], 'U', { size: 0.45, to: 1, alpha: 1 - win(l, 4.2, 5.2) })),
    ...up(board([0, 1.2, 0], ['MU  →  MIII ?'], { h: 0.4, ink: 'chalk', pad: 0.5, g: 140, from: 1, to: 2 })),
    // the fan of successors of MIIII, and two windows that merge
    ...ledge(tiles([-2.2, 0.9, 0], 'MIIII', { size: 0.34, from: 2 })),
    ...SUCC.flatMap((s, i) => [
      trail('light', [[-1.3, 0.9, 0], [0.1, 1.9 - i * 0.62, 0]], { g: 90, from: 2 }),
      { kind: 'text', text: s, pos: [0.25, 1.9 - i * 0.62, 0.1], height: 0.3, align: 'left', material: 'gold', channel: 3, from: 2 },
    ]),
    ...up(board([0, -1.2, 0.4], ['MUUUIII: two windows', 'for rule IV, one MUIII'], { h: 0.24, ink: 'gold', pad: 0.4, g: 160, from: 2 })),
  ];
}

export const PLAY = Object.freeze({
  id: 'ep01d4',
  title: 'The rules, exactly',
  scenes: [
    {
      id: 'tiles', dur: 32, title: 'Tiles and one law',
      beats: [
        { at: 0.5, say: 'Three letters, one axiom, four rules: a production system of Post\'s kind.' },
        { at: 5.0, say: 'A string is a row in order: MI and IM differ.' },
        { at: 9.2, say: 'MU is a legitimate row. You just do not own it.' },
        { at: 13.4, say: `Of ${fmt(UP5.length)} rows up to five letters, only ${OWNED5} are ever owned.` },
        { at: 17.8, say: 'One law: do nothing the rules do not license.', concept: 'Requirement of Formality' },
        { at: 22.0, say: 'Running rule III backward, to make MIII from MU, is cheating.' },
        { at: 26.8, say: 'Where several rules apply, nothing chooses for you: play is an art.' },
      ],
      camera: phonedAt([at(1, [0, 1.0, 9.0], [0, 0.2, 0], 7.0), at(32, [0.3, 1.2, 9.2], [0.2, 0.1, 0], 7.2)], [[0,[0.04,0.16,-0.02],7.01],[14.4,[0.2,0.14,-0.02],7.0]]),
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 13.0, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'frame', dur: 30, title: 'The frame called x',
      beats: [
        { at: 0.5, say: 'Rule II says Mx gives Mxx; x is a slot for any string.' },
        { at: 5.0, say: 'Within one application both x are the same: here IU.' },
        { at: 9.4, say: 'Next time x may hold another run: II gives MIIII.' },
        { at: 13.8, say: 'One rule with x stands for infinitely many moves: a mould.' },
        { at: 18.4, say: 'x is never a tile. A string containing x went wrong.' },
        { at: 22.6, say: 'Quotation is a pane: it mentions a string without using it.' },
        { at: 26.6, say: 'x and quotes belong to our talk about the system.' },
      ],
      camera: phonedAt([at(1, [0, 0.9, 8.6], [0, 0.6, 0], 6.4), at(30, [0, 1.0, 8.8], [0, 0.6, 0], 6.6)], [[0,[0.05,-0.2,0.05],6.41]]),
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 9.0, dur: 1.4, lift: 0.4 }, { at: 18.0, dur: 1.6, lift: 0.4 }],
    },
    {
      id: 'acts', dur: 32, title: 'Four acts on MIIII',
      beats: [
        { at: 0.5, say: 'Rule I: a string ending in I takes a U. One letter longer.' },
        { at: 5.0, say: 'Rule II copies all after M: length L becomes 2L − 1.' },
        { at: 9.4, say: 'Rule III turns three I in a row into U: two fewer.' },
        { at: 13.8, say: 'Rule IV drops a pair UU, two fewer. MIIII has none.' },
        { at: 18.2, say: 'MU ends in U, so rule I refuses it; MU still gives MUU.' },
        { at: 22.6, say: 'UUU gives U whichever pair goes; MUUUIII gives MUIII.' },
        { at: 27.0, say: 'Rule II reads the whole string; the others look through a window.' },
      ],
      camera: phonedAt([at(1, [0, 0.9, 9.0], [0, 0.5, 0], 6.8), at(32, [0, 1.0, 9.2], [0, 0.5, 0], 7.0)], [[0,[0.04,0.22,0],6.81],[14.8,[-0.05,-0.43,0.08],6.91],[19.2,[-0.04,0.23,0.05],6.95]]),
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 17.8, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'oneway', dur: 32, title: 'One way only',
      beats: [
        { at: 0.5, say: 'Rules run one way. Push a U back into the forge: nothing.' },
        { at: 5.0, say: 'Thinking backward is fine; moving backward is cheating.' },
        { at: 9.4, say: 'Forced, MU would hand out MIII: theoremhood by decree.' },
        { at: 13.8, say: 'Make every rule two-way, and MI still never reaches MU.' },
        { at: 18.2, say: 'MIIII has four successors: rule I, rule II, rule III twice.' },
        { at: 22.6, say: 'Windows that leave the same row merge into one string.' },
        { at: 27.0, say: 'Past two letters, length L allows at most L − 1 successors.' },
      ],
      camera: phonedAt([at(1, [0, 0.4, 8.0], [0, -0.6, 0], 6.0), at(16, [0, 0.8, 8.6], [0, 0.4, 0], 6.6), at(32, [0, 0.8, 8.8], [-0.2, 0.3, 0], 6.8)], [[0,[0.05,-1.57,0.09],6.08],[6,[0.03,-1.24,0.06],6.32],[10.4,[0,-0.32,0.01],6.55],[14.8,[-0.09,-0.68,0.04],6.61],[19.2,[-0.11,-0.13,0.03],6.67]]),
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 9.0, dur: 1.4, lift: 0.3 }, { at: 17.8, dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
  ],
});

const SETS = {
  tiles: set('tiles', tileScene, (l, end) => [
    lab('own', 'legitimate, not owned', [0, -1.0, 0.4], { tone: 'light', size: 'sm', alpha: win(l, 9.6, 10.4, 13.2, 13.8) }),
    lab('ref', 'refused: rule III runs one way', [1.8, 0.2, 0.7], { tone: 'ember', alpha: win(l, 16.4, 17.2, 21, 21.6) }),
    lab('brk', 'heavy tiles; a formal system has no weight, only the player\'s fidelity', [0, 2.65, 0], { tone: 'dim', alpha: end(22.4) }),
  ]),
  frame: set('frame', frameScene, (l, end) => [
    lab('x1', 'x = IU', [0, 2.15, 0], { tone: 'gold', alpha: win(l, 5.2, 6, 8.8, 9.2) }),
    lab('x2', 'x = II', [0, 2.15, 0], { tone: 'gold', alpha: win(l, 10.4, 11.2, 17.6, 18) }),
    lab('q', 'the string \u2018MU\u2019, mentioned', [-1.3, 1.75, 0.3], { tone: 'light', size: 'sm', alpha: end(22.8) }),
    lab('brk', 'a frame can be laid down; x never can', [0, -2.5, 0.9], { tone: 'dim', alpha: end(18.8) }),
  ]),
  acts: set('acts', acts, (l, end) => [
    lab('l1', 'I · +1', [ST.I[0] - 1.05, ST.I[1] + 0.2, 0], { tone: 'light', alpha: end(1.0) }),
    lab('l2', 'II · 2L − 1', [ST.II[0] + 1.2, ST.II[1] + 0.2, 0], { tone: 'light', alpha: end(5.2) }),
    lab('l3', 'III · −2', [ST.III[0] - 1.05, ST.III[1] + 0.2, 0], { tone: 'light', alpha: end(9.6) }),
    lab('l4', 'IV · −2', [ST.IV[0] + 1.1, ST.IV[1] + 0.2, 0], { tone: 'light', alpha: end(14.0) }),
    lab('brk', 'the pane keeps the order (a mirror would not); the forge takes exactly three I', [0, 3.0, 0], { tone: 'dim', alpha: end(27.4) }),
  ]),
  oneway: set('oneway', oneway, (l, end) => [
    lab('no', 'nothing comes out', [0, -0.6, 0.4], { tone: 'ember', alpha: win(l, 5.0, 5.8, 8.6, 9.0) }),
    lab('tw', `two-way rules: ${TWOWAY.length} strings up to 8 letters, no MU`, [0, 0.2, 0.4], { tone: 'gold', alpha: win(l, 14.2, 15.0, 17.4, 17.8) }),
    lab('mx', 'successors ≤ L − 1', [0, 2.55, 0], { tone: 'gold', alpha: end(27.4) }),
  ]),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The slate table', anchors: Object.freeze([
  Object.freeze({ noun: 'slate', shares: 'a table where rows of tiles stand in order' }),
  Object.freeze({ noun: 'frame', shares: 'encloses any run of tiles without being one' }),
  Object.freeze({ noun: 'pane', shares: 'shows a thing behind glass without letting it be used' }),
  Object.freeze({ noun: 'bowl', shares: 'holds one pebble to add at the end of a row' }),
]) });
export const CAST = Object.freeze([
  part('strings and owned strings', 'slate', 'stone', 'tiles', 'ordered rows; a few owned through rules', 'stone tiles in rows on a slate table', 'rules.owned',
    'tiles are heavy; a formal system has no weight, only the rule stops an illegal move'),
  part('the variable x', 'frame', 'brass', 'frame', 'a slot that holds one string per application', 'a brass frame around a run of tiles', 'rules.x',
    'a frame can be laid down on the table; x never becomes a letter of the system'),
  part('quotation', 'pane', 'glass', 'frame', 'mentioning a string rather than using it', 'a glass pane in front of a row', 'rules.x',
    'glass is a thing; quotation is a convention of our language about strings'),
  part('rule I', 'bowl', 'brass', 'acts', 'one U added after a final I', 'a bowl holding one pebble', 'rules.lengths',
    'a bowl could add any pebble anywhere; the rule adds only U, only after I'),
  part('rule II', 'mirror', 'glass', 'acts', 'everything after M copied once more', 'a pane beside the row', 'rules.lengths',
    'a mirror reverses the order; the copy keeps it'),
  part('rule III', 'forge', 'fire', 'oneway', 'three I fused into one U, one way only', 'a forge that welds three tiles and never unwelds', 'rules.oneway',
    'a forge takes any amount; the rule takes exactly three in a row'),
]);
export const PROOFS = Object.freeze({
  'rules.owned': P(`of all ${UP5.length} strings over M, I, U up to five letters, exactly the ${OWNED5} with one leading M and a count of I not divisible by three are reached from MI; MI and IM differ`, () => every(UP5, (s) => {
    const reached = /^M[IU]*$/.test(s) && Boolean(miu.search(miu.AXIOM, s, { maxLength: 16 }));
    return reached === miu.derivable(s) || 'search and count disagree';
  }), { cases: 363, domain: 'every string over M, I, U of 1 to 5 letters' }),
  'rules.x': P('for every theorem up to 6 letters, rule II binds x to everything after M (both copies the same) and rule I binds x to all but the final I; no theorem contains x', () => {
    const th = allStrings(6).filter((s) => miu.derivable(s));
    return every(th, (s) => {
      const x = s.slice(1); if (miu.apply(s, 2)[0].result !== `M${x}${x}`) return 'rule II';
      if (s.endsWith('I') && miu.apply(s, 1)[0].result !== `${s.slice(0, -1)}IU`) return 'rule I';
      return !s.includes('x') || 'x in a theorem';
    });
  }),
  'rules.lengths': P('on every string up to 7 letters, each rule changes the length by its law: rule I +1, rule II to 2L − 1, rules III and IV −2', () => every(allStrings(7), (s) => lengthsAfter(s).every(({ rule, from, to }) => to === (rule === 1 ? from + 1 : rule === 2 ? 2 * from - 1 : from - 2)) || 'a length law fails'),
  { cases: 3279, domain: 'every string over M, I, U of 1 to 7 letters' }),
  'rules.oneway': P('with every rule two-way, the strings reached from MI within 8 letters never have a count of I divisible by three (MU is not among them); every M-string of length L from 3 to 9 has at most L − 1 successors, and some has exactly L − 1', () => {
    if (TWOWAY.includes('MU') || TWOWAY.some((s) => miu.countI(s) % 3 === 0)) return fail(TWOWAY.length, 'two-way closure');
    for (let L = 3; L <= 9; L += 1) if (MAXSUCC.get(L) !== L - 1) return fail(L, `length ${L}`);
    return { ok: true, cases: TWOWAY.length + 7 };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Post canonical system, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Post_canonical_system',
  note: 'A deep dive of episode 1. Captions are original; the tiles, frame, pane and stations are our own pictures; every count is computed by the MIU system.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
