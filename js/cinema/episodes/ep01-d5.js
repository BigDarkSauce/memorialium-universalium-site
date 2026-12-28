/**
 * Episode 1, deep dive 5: "Chains, rings and frost" (plan s1.dv10; docs/rebuild/geb-study/phase3/ch01.md, "Theorems,
 * axioms, derivations" and "The genie's tree"). It branches from the endless field.
 *   axiom   an iron plaque for Theorem, a stone one for theorem; the free first link MI in a gold ring; theorems within
 *           four steps from no axiom (0), from MI (25), from MI, MU and MIII (164).
 *   links   the book's chain to MUIIU (six steps, line 3 corrected) beside the shortest chain (five steps, through the
 *           nine-letter MIIIIIIII); no chain of four or fewer exists (levels 0 to 4 enumerated); an empty slot for MU.
 *   frost   frost rings on a night pane: MI, then rings 1 to 3 with their strings, the repeat MIU crossed out.
 *   growth  new strings per ring 2, 3, 5, 14, 44, 213, 1448, 14155 as stacked stone; the longest string doubles; a blind
 *           search for MU exhausts 216 strings of up to 12 letters, a lantern guided by the count refuses it at once.
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 1's parts (ep01-parts.js).
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key
import { miu } from '../../core/geb/index.js';
import { BOOK_MUIIU, reachedFrom, levelStats, blindSearch, guidedCost } from '../../core/geb/miu-dives-cinema.js';
import { at, lab, board, cloud, trail, win, every } from './ep01-parts.js';
import { up, standSet as set } from './ep01-stand.js';

// ---- the numbers ------------------------------------------------------------------------------------------------------
const R0 = reachedFrom([], 4).length; const R1 = reachedFrom(['MI'], 4).length; const R3 = reachedFrom(['MI', 'MU', 'MIII'], 4).length;
const BOOK = BOOK_MUIIU.filter((x) => typeof x === 'string'); const BOOK_RULES = BOOK_MUIIU.filter((x) => typeof x === 'number');
const SHORT = miu.search(miu.AXIOM, 'MUIIU', { maxLength: 16 });
const SHORT_RULES = SHORT.slice(1).map((s, i) => miu.successors(SHORT[i]).find((m) => m.result === s).rule);
const L5 = miu.layers(miu.AXIOM, 5);
const STATS = levelStats(8);
const fmt = (n) => n.toLocaleString('en-US');
const DOUBLED = (() => { let s = 'MI'; const lens = [s.length]; for (let k = 0; k < 10; k += 1) { s = miu.apply(s, 2)[0].result; lens.push(s.length); } return lens; })();
const TARGETS = Object.freeze(['MIU', 'MII', 'MUI', 'MIIU', 'MUIU', 'MIUIU', 'MIUU', 'MUIIU', 'MIIIIU', 'MUUII', 'MU', 'MUU', 'MIII', 'MUIII', 'MIIIU', 'MIUII', 'MIIUI', 'MUUU', 'MIIIIII', 'MUIIIU']);
const BLIND_MU = blindSearch('MU', 12);

// ---- scene 1: Theorem and theorem, axioms ------------------------------------------------------------------------------------
const RING = (c, rx, ry) => Array.from({ length: 33 }, (_, k) => { const a = (k / 32) * Math.PI * 2; return [c[0] + rx * Math.cos(a), c[1] + ry * Math.sin(a), c[2]]; });
function axiom() {
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [7, 0.3, 2.6], g: 220 },
    ...up(board([-1.55, 1.5, 0], ['Theorem', 'proved by', 'argument'], { h: 0.28, mat: 'iron', ink: 'gold', font: 'serif', pad: 0.4, g: 160, to: 1 })),
    ...up(board([1.55, 1.5, 0], ['theorem', 'produced', 'by rules'], { h: 0.28, ink: 'chalk', font: 'serif', pad: 0.4, g: 160, to: 1 })),
    ...up(board([0, -0.4, 0.3], ['MI'], { h: 0.5, ink: 'gold', pad: 0.4, g: 100 })),
    { kind: 'band', material: 'gold', channel: 2, path: RING([0, -0.4, 0.42], 0.95, 0.62), width: 0.12, closed: true, g: 160 },
    ...up(board([0, 1.75, 0], [`no axiom: ${R0} theorems`, `MI: ${R1} within 4 steps`, `MI, MU, MIII: ${R3} within 4 steps`], { h: 0.26, ink: 'gold', pad: 0.4, g: 220, from: 1 })),
  ];
}

// ---- scene 2: two chains to MUIIU ---------------------------------------------------------------------------------------------
const ROW = 0.66;
function chain(x, strs, rules, { from, to, fixed } = {}) {
  const top = 2.2; const sh = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  return strs.flatMap((s, i) => [
    // the plaques of a chain rest on one another; the lowest stands on rods
    ...(i === strs.length - 1 ? up : (x) => x)(board([x, top - i * ROW, 0], [s], { h: 0.28, ink: fixed === i ? 'chalk' : 'gold', pad: 0.3, w: 2.3, g: 70, ...sh })),
    ...(i > 0 ? [
      { kind: 'band', material: 'iron', channel: 2, path: RING([x - 1.0, top - (i - 0.5) * ROW, 0.12], 0.1, 0.2), width: 0.05, closed: true, g: 40, ...sh },
      { kind: 'text', text: ['I', 'II', 'III', 'IV'][rules[i - 1] - 1], pos: [x - 1.42, top - (i - 0.5) * ROW, 0.12], height: 0.2, material: 'chalk', channel: 3, ...sh },
    ] : []),
  ]);
}
const SLOT = [[0.9, -2.0, 0.6], [2.3, -2.0, 0.6], [2.3, -1.5, 0.6], [0.9, -1.5, 0.6], [0.9, -2.0, 0.6]];
function links() {
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.2, 0], size: [7, 0.2, 2.6], g: 200 },
    ...chain(-1.4, BOOK, BOOK_RULES, { fixed: 2 }),
    ...chain(1.6, SHORT, SHORT_RULES, { from: 1 }),
    { kind: 'tubes', straight: true, material: 'chalk', channel: 2, paths: [SLOT.map(([x, y, z]) => [x + 0, y + 0.2, z])], thick: 0.02, g: 60, from: 2 },
    { kind: 'text', text: 'MU', pos: [1.6, -1.55, 0.62], height: 0.26, material: 'chalk', channel: 3, from: 2, alpha: 0.5 },
  ];
}

// ---- scene 3: frost rings ---------------------------------------------------------------------------------------------------
const FROST = (() => {
  const out = [{ s: 'MI', p: [0, -1.2, 0], ring: 0 }]; const seen = new Map([['MI', [0, -1.2, 0]]]);
  const rings = [L5[1], L5[2], L5[3]]; const r = [0, 1.05, 1.9, 2.75];
  rings.forEach((L, k) => {
    const items = []; for (const s of L) items.push(s);
    // the repeat on ring 3: MIU reached again from MIIII
    if (k === 2) items.push('MIU');
    items.forEach((s, i) => {
      const spread = k === 0 ? 0.4 : 0.78; const a = Math.PI / 2 + ((i + 0.5) / items.length - 0.5) * Math.PI * spread * (k === 2 ? 1.12 : 1);
      const rr = r[k + 1] * (k === 2 && i % 2 ? 1.13 : 1); const p = [rr * Math.cos(a) * 1.05, -1.2 + rr * Math.sin(a) * 0.95, 0];
      const parent = (L5[k].find((q) => miu.successors(q).some((m) => m.result === s))) ?? 'MI';
      out.push({ s, p, ring: k + 1, dup: k === 2 && s === 'MIU', parent });
    });
  });
  for (const f of out) if (!f.dup) seen.set(f.s, f.p);
  out.forEach((f) => { if (f.parent) f.pp = seen.get(f.dup ? 'MIIII' : f.parent); });
  return out;
})();
function frost() {
  return [
    ...up([{ kind: 'slab', material: 'iron', channel: 1, pos: [0, 0.7, -0.5], size: [6.6, 4.6, 0.1], g: 300 }], { spread: 0.4 }),
    ...FROST.flatMap((f) => [
      { kind: 'text', text: f.s, pos: [f.p[0], f.p[1] + 0.1, 0.1], height: f.ring === 0 ? 0.42 : 0.26, material: 'ice', channel: 3, from: f.ring, ...(f.dup ? { alpha: 0.55 } : {}) },
      ...(f.ring ? [trail('snow', [[f.pp[0], f.pp[1] - 0.05, 0], [(f.pp[0] + f.p[0]) / 2 + 0.1, (f.pp[1] + f.p[1]) / 2, 0.05], [f.p[0], f.p[1] - 0.12, 0]], { g: 110, from: f.ring, k: 1.0, jitter: 0.08 })] : []),
      ...(f.dup ? [{ kind: 'bar', material: 'chalk', channel: 2, a: [f.p[0] - 0.4, f.p[1] - 0.05, 0.2], b: [f.p[0] + 0.4, f.p[1] + 0.25, 0.2], thick: 0.025, g: 30, from: 3, float: 'a chalk strike through a word of the frost diagram' }] : []),
    ]),
    cloud('snow', [0, 0.3, 0.05], [6.2, 0.12, 0.1], { g: 200, k: 0.5 }),
  ].map((p) => (p.kind === 'text' || p.kind === 'cloud' ? p : p));
}

// ---- scene 4: growth -----------------------------------------------------------------------------------------------------------
function growth() {
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [7, 0.3, 2.6], g: 200 },
    ...STATS.flatMap((s, i) => [
      { kind: 'slab', material: 'stone', channel: 1, pos: [-1.5, -1.7 + i * 0.46, 0], size: [0.4 + Math.log10(s.fresh) * 0.62, 0.4, 0.6], g: 60 }, // stacked: each rests on the one below
      { kind: 'text', text: `${i + 1}: ${fmt(s.fresh)}`, pos: [-1.5, -1.7 + i * 0.46, 0.5], height: 0.24, material: 'gold', channel: 3 },
    ]),
    // the lantern of the count, and the blind net of strings
    { kind: 'bar', material: 'iron', channel: 2, a: [1.9, -1.9, 0], b: [1.9, 0.6, 0], thick: 0.05, g: 40, from: 1 },
    { kind: 'lens', material: 'glass', channel: 2, pos: [1.9, 0.95, 0], radius: 0.32, thick: 0.4, g: 80, from: 1 },
    cloud('light', [1.9, 0.95, 0], [0.4, 0.5, 0.4], { g: 400, k: 1.3, from: 1 }),
    ...up(board([1.4, 2.45, 0], [`blind, for MU: ${BLIND_MU.expanded} strings,`, 'capped at 12 letters', 'guided: 0'], { h: 0.24, ink: 'gold', pad: 0.4, g: 220, from: 1 })),
  ];
}

export const PLAY = Object.freeze({
  id: 'ep01d5',
  title: 'Chains, rings and frost',
  scenes: [
    {
      id: 'axiom', dur: 34, title: 'Theorems and axioms',
      beats: [
        { at: 0.5, say: 'Strings the rules produce are called theorems, in lower case.' },
        { at: 4.8, say: 'A Theorem, capitalized, is proved by argument and is true or false.' },
        { at: 9.4, say: 'A theorem here is produced, not proved: just a row of marks.' },
        { at: 13.8, say: 'MI was handed out free: an axiom, with no self-evidence implied.' },
        { at: 18.2, say: `No axiom: nothing. MI alone: ${R1} theorems within four steps.` },
        { at: 22.6, say: `Add MU and MIII as axioms: ${R3}, and the puzzle is gone.` },
        { at: 27.0, say: 'Axioms may number none, several, or infinitely many, given by a pattern.' },
        { at: 31.0, say: 'But checking an axiom must always end.' },
      ],
      camera: phonedAt([at(1, [0, 0.6, 8.8], [0, 0.6, 0], 6.8), at(34, [0, 0.8, 9.0], [0, 0.6, 0], 7.0)], [[0,[0.03,0.05,-0.02],6.81],[14.8,[-0.03,-0.59,0],6.9],[19.2,[-0.01,0.12,0.01],6.94]]),
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 17.8, dur: 1.6, lift: 0.4 }],
    },
    {
      id: 'links', dur: 34, title: 'Two chains to MUIIU',
      beats: [
        { at: 0.5, say: 'A derivation: each line is the axiom, or follows by a named rule.' },
        { at: 5.0, say: 'The book derives MUIIU in six steps: II, II, I, III, II, IV.' },
        { at: 9.6, say: 'Our copy prints line 3 as MIII; doubling MII gives MIIII.' },
        { at: 14.0, say: 'A shorter chain exists: five steps, through the nine-letter MIIIIIIII.' },
        { at: 18.6, say: 'No chain of four steps reaches MUIIU: every level was searched.' },
        { at: 23.0, say: 'Each join is checked by machine, a finite comparison of shapes.' },
        { at: 27.4, say: 'But no pile of chains can show that MU is never reached.' },
        { at: 31.0, say: 'That needs an argument about all chains, from outside.' },
      ],
      camera: phonedAt([at(1, [0, 0.36, 9.2], [-0.2, 0.16, 0], 6.6), at(17, [0.4, 0.36, 9.2], [0.2, 0.16, 0], 6.6), at(34, [0, 0.4, 9.0], [0, 0.0, 0], 6.8)], [[0,[-0.1,0.09,0.03],6.6]]),
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 13.6, dur: 1.8, lift: 0.4, stagger: 0.3 }, { at: 27.0, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'frost', dur: 30, title: 'Frost in rings',
      beats: [
        { at: 0.5, say: 'A genie lists theorems methodically: every rule, on every string.' },
        { at: 4.8, say: 'Ring one: from MI, rule I gives MIU, rule II gives MII.' },
        { at: 9.4, say: 'Ring two: MIUIU, MIIU, MIIII. Three new, nothing skipped.' },
        { at: 13.8, say: 'Ring three: five new, and MIU again, which is not new.' },
        { at: 18.2, say: 'Each ring is finite, so every theorem appears on some ring.' },
        { at: 22.6, say: 'But waiting for MU to appear is no test: how long to wait?' },
        { at: 26.8, say: 'A test must answer in finite time, either way.', concept: 'decision procedure' },
      ],
      camera: phonedAt([at(1, [0, 0.5, 8.8], [0, 0.4, 0], 7.0), at(30, [0, 0.5, 9.0], [0, 0.4, 0], 7.2)], [[0,[0.05,0.51,0.01],7.01]]),
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 4.6, dur: 1.6, lift: 0.4 }, { at: 9.0, dur: 1.6, lift: 0.4 }, { at: 13.4, dur: 1.6, lift: 0.4 }],
    },
    {
      id: 'growth', dur: 30, title: 'How fast the frost spreads',
      beats: [
        { at: 0.5, say: `New strings per ring: ${STATS.slice(0, 5).map((s) => s.fresh).join(', ')}, and on.` },
        { at: 5.0, say: `By ring eight, ${fmt(STATS[7].fresh)} new strings, and repeats grow too.` },
        { at: 9.4, say: `Doubling stretches the longest: ${DOUBLED[10]} letters after ten steps.` },
        { at: 13.8, say: 'A blind search for MU never ends; capped, it only gives up.' },
        { at: 18.2, say: 'A lantern guided by the count of I refuses MU at once.' },
        { at: 22.6, say: 'On theorems it searches as before. Insight, not speed, is the gain.' },
        { at: 26.8, say: 'The insight is an invariant: what no rule can change.' },
      ],
      camera: phonedAt([at(1, [0, 0.4, 8.6], [-0.4, 0.2, 0], 6.6), at(30, [0.3, 0.6, 9.0], [0.2, 0.3, 0], 6.8)], [[0,[-0.34,-0.23,-0.02],6.61],[14.8,[0.33,0.43,-0.02],6.72]]),
      shots: [{ at: 0.3, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 13.4, dur: 1.6, lift: 0.4 }],
    },
  ],
});

const SETS = {
  axiom: set('axiom', axiom, (l, end) => [
    lab('ax', 'axiom: free', [0, -1.25, 0.6], { tone: 'gold', alpha: end(14.0) }),
  ]),
  links: set('links', links, (l, end) => [
    lab('bk', 'the book: 6 steps', [-1.4, 2.85, 0], { tone: 'light', alpha: end(5.2) }),
    lab('fix', 'line 3, corrected', [-1.4, 0.55, 0.6], { tone: 'ember', size: 'sm', alpha: win(l, 9.8, 10.6, 13.4, 13.8) }),
    lab('sh', 'shortest: 5 steps', [1.6, 2.85, 0], { tone: 'gold', alpha: end(14.4) }),
    lab('brk', 'many chains reach most strings; a chain never shows what is unreached', [0, -2.6, 0.8], { tone: 'dim', alpha: win(l, 23.4, 24.2, 26.6, 27.2) }),
  ]),
  frost: set('frost', frost, (l, end) => [
    lab('cnt', `rings: ${[1, 2, 3].map((k) => L5[k].length).join(', ')} new strings`, [0, 2.75, 0], { tone: 'gold', alpha: end(14.0) }),
    lab('brk', 'frost never merges; strings do, so the genie lists each once', [0, -1.95, 0.4], { tone: 'dim', alpha: end(18.4) }),
  ]),
  growth: set('growth', growth, (l, end) => [
    lab('lv', 'ring: new strings', [-1.5, 1.95, 0.4], { tone: 'light', alpha: end(1.0) }),
    lab('dbl', `longest: ${DOUBLED.join(', ')}`, [0, -2.55, 0.8], { tone: 'light', size: 'sm', alpha: win(l, 9.6, 10.4, 13.4, 13.8) }),
  ]),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The night workshop', anchors: Object.freeze([
  Object.freeze({ noun: 'seal', shares: 'a mark given freely at the start of a document' }),
  Object.freeze({ noun: 'chain', shares: 'links joined one by one, each checkable alone' }),
  Object.freeze({ noun: 'frost', shares: 'grows outward from a seed in rings on a pane' }),
  Object.freeze({ noun: 'lantern', shares: 'a light carried toward what one seeks' }),
]) });
export const CAST = Object.freeze([
  part('an axiom', 'seal', 'gold', 'axiom', 'a theorem handed out free', 'a gold ring around the first link', 'chains.axioms',
    'a seal confers authority; an axiom implies no self-evidence'),
  part('a derivation', 'chain', 'iron', 'links', 'lines joined by named rules, each join checkable', 'iron rings joining plates in a column', 'chains.muiiu',
    'a chain suggests one way; most strings are reached by many'),
  part('the genie\'s levels', 'frost', 'ice', 'frost', 'theorems listed ring by ring, each finite', 'frost growing on a night pane', 'chains.rings',
    'frost branches never merge; strings repeat and are listed once'),
  part('a guided search', 'lantern', 'light', 'growth', 'a search that knows where not to look', 'a lantern that refuses dark corners at once', 'chains.lantern',
    'the lantern\'s guide is the invariant; most systems offer none so plain'),
  part('growth of the levels', 'granite', 'stone', 'growth', 'new strings per ring, counted', 'stacked stone, one course per ring', 'chains.rings',
    'stone stacks stay small; the rings grow beyond any wall'),
]);
export const PROOFS = Object.freeze({
  'chains.axioms': P('within 4 steps: no axiom gives 0 theorems, MI gives 25, MI with MU and MIII gives 164; every one of the 25 is a theorem by the count, and each of 20 strings is checked as an axiom of MI (only MI passes)', () => {
    if (R0 !== 0 || R1 !== 25 || R3 !== 164) return fail(3, `${R0} ${R1} ${R3}`);
    const r = every(reachedFrom(['MI'], 4), (s) => miu.derivable(s) || 'not by the count'); if (!r.ok) return r;
    const tried = [...TARGETS.slice(0, 19), 'MI']; return tried.filter((s) => s === miu.AXIOM).length === 1 ? { ok: true, cases: 3 + r.cases + tried.length } : fail(48, 'axiom test');
  }),
  'chains.muiiu': P('the book\'s six-step chain (line 3 corrected) checks rule by rule; the printed line 3 (MIII) fails; MUIIU is on none of levels 0 to 4 (all enumerated) and the five-step chain checks', () => {
    const book = miu.checkChain(BOOK_MUIIU); if (!book.ok || book.steps !== 6) return fail(1, 'book chain');
    const printed = miu.checkChain(['MI', 2, 'MII', 2, 'MIII']); if (printed.ok) return fail(2, 'printed line 3 passes');
    if (L5.flat().includes('MUIIU')) return fail(3, 'found within 4');
    const sh = miu.checkChain(SHORT.flatMap((s, i) => (i ? [SHORT_RULES[i - 1], s] : [s]))); if (!sh.ok || sh.steps !== 5) return fail(4, 'short chain');
    return { ok: true, cases: L5.flat().length + 3 };
  }),
  'chains.rings': P('for rings 1 to 8 the genie\'s new strings are 2, 3, 5, 14, 44, 213, 1448, 14155; every ring is finite, each string sits on the ring of its shortest derivation, and the longest string per ring follows L → 2L − 1', () => {
    const want = [2, 3, 5, 14, 44, 213, 1448, 14155]; let cases = 0;
    for (let k = 0; k < 8; k += 1) { cases += 1; if (STATS[k].fresh !== want[k] || STATS[k].longest !== DOUBLED[k + 1]) return fail(cases, `ring ${k + 1}`); }
    const r = every(L5.slice(1).flatMap((L, k) => L.map((s) => [s, k + 1])), ([s, k]) => miu.search(miu.AXIOM, s, { maxLength: 40 }).length - 1 === k || 'not its shortest ring');
    return r.ok ? { ok: true, cases: cases + r.cases } : r;
  }),
  'chains.lantern': P('on 20 targets the guided search expands nothing for the 10 non-theorems and exactly what the blind search expands for the 10 theorems; the blind search for each non-theorem, capped at 12 letters, exhausts 216 strings', () => every(TARGETS, (t) => {
    const b = blindSearch(t, 12); const g = guidedCost(t, 12);
    if (miu.derivable(t)) return (b.found && g === b.expanded) || 'theorem';
    return (!b.found && b.expanded === BLIND_MU.expanded && g === 0) || 'non-theorem';
  })),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'The MU puzzle, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/MU_puzzle',
  note: 'A deep dive of episode 1. Captions are original; the chain, frost and lantern are our own pictures; every count, chain and ring is computed by the MIU system.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
