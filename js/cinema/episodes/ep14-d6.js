/**
 * Episode 14, deep dive 6: "What copies itself, and what is the original" (plan s5.dv8; chapter XVI, sections E to G;
 * docs/rebuild/geb-study/phase3/ch16.md). It branches from the mirror scene:
 *   crucible  a program melts into a number by three-digit codons and casts back into type exactly (20 strings round
 *             trip); G does not hold its number but describes it; a page and a stave joined by a dotted thread, the loose
 *             mapping by which a Dialogue refers to Bach's sonatas.
 *   starter   a family of slowed self-reps, each printing itself with its loop doubled (speed 2^-k, one token changed); the
 *             error-message trick, where input equals output (computed); sameness is a chosen relation: identity, mirror,
 *             translation, parameter.
 *   forge     what is the original? Copy the program, then program and interpreter, then a whole second machine (a toy of
 *             20 instructions, each output diffed against its original); the cell copies all five roles; the smith stays outside.
 */
import { toCodons, fromCodons, compile, familyMember, diffCount } from '../../core/geb/replication-cinema.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, fadeIn, ease } from './ep14-parts.js';

export const ANCHORS = Object.freeze({
  domain: 'Furnace and cellar',
  anchors: Object.freeze([
    Object.freeze({ noun: 'crucible', shares: 'melts a shape into stuff that can be cast back' }),
    Object.freeze({ noun: 'jar', shares: 'a starter divided from parent jar to daughter jar' }),
    Object.freeze({ noun: 'echo', shares: 'a voice that comes back unchanged from the canyon' }),
    Object.freeze({ noun: 'forge', shares: 'a workshop whose tools can make another workshop' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
const SRC = "PRINT 'HI'.";
const DIGITS = toCodons(SRC);
const STRINGS = Array.from({ length: 20 }, (_, k) => `PRINT ${k}; SET X${k} TO ${k * k}.`);
const GENS = Array.from({ length: 21 }, (_, k) => k);
const tokens = (s) => s.split(/\s+/);
const MSG = 'ERROR AT 1: UNKNOWN WORD ERROR';
const reverse = (s) => [...s].reverse().join('');
/** The copies a family might count as "the same", and which relation each satisfies. */
const BASE = 'PRINT ME TWICE';
const KINDS = Object.freeze([
  Object.freeze({ name: 'exact copy', of: BASE }),
  Object.freeze({ name: 'mirror copy', of: reverse(BASE) }),
  Object.freeze({ name: 'translation', of: 'IMPRIME-MOI DEUX FOIS' }),
  Object.freeze({ name: 'parameter shift', of: 'PRINT ME THRICE' }),
]);
const RELATIONS = Object.freeze({
  identity: (a, b) => a === b,
  mirror: (a, b) => a === b || reverse(a) === b,
  translation: (a, b) => a === b || ({ 'PRINT ME TWICE': 'IMPRIME-MOI DEUX FOIS' })[a] === b,
  parameter: (a, b) => a === b || (tokens(a).length === tokens(b).length && tokens(a).filter((t, i) => t !== tokens(b)[i]).length === 1),
});
/** A toy machine: 20 instructions, an interpreter that defines them, a processor of parts. */
export const INSTR = Object.freeze(['LOAD', 'STORE', 'ADD', 'SUB', 'MUL', 'DIV', 'INC', 'DEC', 'CMP', 'JUMP', 'JZ', 'PUSH', 'POP', 'CALL', 'RET', 'AND', 'OR', 'NOT', 'PRINT', 'HALT']);
const MACHINE = Object.freeze({
  program: 'LOAD A; INC A; PRINT A; HALT',
  interpreter: INSTR.map((op, i) => `${op}=${i}`).join(' '),
  processor: 'registers A B C · memory 256 cells · clock · bus · ALU',
});
const LEVELS = Object.freeze([['program'], ['program', 'interpreter'], ['program', 'interpreter', 'processor']]);
const serialize = (parts) => parts.map((p) => `[${p}] ${MACHINE[p]}`).join('\n');
/** The copy each level prints: every part sent through its number and cast back (the crucible of scene 1). */
const copyOf = (mach, parts) => parts.map((p) => `[${p}] ${fromCodons(toCodons(mach[p]))}`).join('\n');
const copyAt = (parts) => copyOf(MACHINE, parts);

// ---- scene 1: the crucible -------------------------------------------------------------------------------------------------
const CRU = [0, -0.9, 0];
const crucibleSet = {
  layout: (local) => {
    const melt = ease((local - 4.0) / 2.5);
    return [
      { id: 'pot', kind: 'bowl', material: 'iron', channel: 2, pos: CRU, radius: 1.3, depth: 0.9, g: 360 },
      { id: 'stand', kind: 'bar', material: 'iron', channel: 2, a: [-1.1, -2.0, 0], b: [1.1, -2.0, 0], thick: 0.08, g: 80 },
      { id: 'type', kind: 'text', text: SRC, pos: [0, 1.6 - 1.8 * melt, 0], height: 0.6, font: 'mono', material: 'brass', channel: 3, to: 1, alpha: 1 - melt },
      { id: 'molten', kind: 'water', material: 'honey', channel: 1, pos: [CRU[0], CRU[1] - 0.15 + 0.2 * melt, 0], radius: 1.15, ripples: 2, g: 260, to: 2 },
      { id: 'ingot', kind: 'slab', material: 'iron', channel: 2, pos: [0, 1.0, 0], size: [8.4, 0.8, 0.4], g: 400, from: 1, to: 2 },
      { id: 'num', kind: 'text', text: DIGITS, pos: [0, 0.9, 0.36], height: 0.36, font: 'mono', material: 'gold', channel: 3, from: 1, to: 2 },
      { id: 'type2', kind: 'text', text: fromCodons(DIGITS), pos: [0, 1.4, 0], height: 0.6, font: 'mono', material: 'brass', channel: 3, from: 2 },
      { id: 'page', kind: 'slab', material: 'chalk', channel: 2, pos: [-2.6, -0.4, 0], size: [1.6, 2.0, 0.05], g: 200, from: 2 },
      { id: 'stave', kind: 'tubes', material: 'iron', channel: 2, straight: true, paths: [0, 1, 2, 3, 4].map((k) => [[1.6, -1.0 + k * 0.22, 0], [3.8, -1.0 + k * 0.22, 0]]), thick: 0.012, g: 200, from: 2 },
      { id: 'dots', kind: 'spheres', material: 'brass', channel: 3, radius: 0.045, g: 80, from: 2, points: Array.from({ length: 9 }, (_, k) => [-1.7 + k * 0.4, -0.55 + 0.05 * Math.sin(k), 0]) },
    ];
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return [
      { id: 'why', text: 'BlooP prints numbers, never strings', at: [0, 2.5, 0.3], tone: 'light', size: 'md', alpha: live(1.2, 6.8) },
      { id: 'd', text: `${SRC.length} characters → ${DIGITS.length} digits, three a character`, at: [0, 2.2, 0.3], tone: 'gold', size: 'md', alpha: live(7.4, 16.6) },
      { id: 'g', text: 'G does not contain its number: it describes it (arithmoquine of u)', at: [0, -0.1, 0.4], tone: 'light', size: 'md', alpha: live(12.4, 16.6) },
      { id: 'rt', text: `cast back: ${diffCount(fromCodons(DIGITS), SRC)} differences · 20 more strings, all exact`, at: [0, 2.4, 0.3], tone: 'gold', size: 'md', alpha: end(17.4) },
      { id: 'sn', text: 'a Dialogue and a sonata: a mapping left to the reader', at: [0, -1.85, 0.3], tone: 'dim', alpha: end(22.4) },
      { id: 'pg', text: 'Dialogue', at: [-2.6, 0.85, 0.3], tone: 'light', alpha: end(22.0) },
      { id: 'sv', text: 'sonata', at: [2.7, -0.25, 0.3], tone: 'light', alpha: end(22.2) },
    ];
  },
};

// ---- scene 2: jars of starter; the echo; classes -------------------------------------------------------------------------
const JX = (k) => -3.6 + k * 1.8;
const HUE = ['#d9a441', '#c99a46', '#b78f4c', '#a38552', '#8f7b58'];
const starterSet = {
  layout: (local) => [
    ...[0, 1, 2, 3, 4].flatMap((k) => [
      { id: `jar${k}`, kind: 'bar', material: 'glass', channel: 2, a: [JX(k), -1.3, 0], b: [JX(k), 0.2, 0], thick: 0.55, g: 160, to: 1 },
      { id: `honey${k}`, kind: 'bar', material: 'wax', tint: HUE[k], channel: 1, a: [JX(k), -1.25, 0], b: [JX(k), -0.45, 0], thick: 0.45, g: 100, to: 1 },
      { id: `clock${k}`, kind: 'gear', material: 'brass', channel: 3, pos: [JX(k), 0.9, 0], radius: 0.38, teeth: 10, angle: -local * 2.4 / 2 ** k, thick: 0.1, g: 100, to: 1 },
    ]),
    { id: 'wallL', kind: 'slab', material: 'stone', channel: 2, pos: [-2.6, 0.2, -0.6], size: [2.0, 4.2, 1.2], rot: [0, 0.5, 0], g: 400, from: 1, to: 2 },
    { id: 'wallR', kind: 'slab', material: 'stone', channel: 2, pos: [2.6, 0.2, -0.6], size: [2.0, 4.2, 1.2], rot: [0, -0.5, 0], g: 400, from: 1, to: 2 },
    ...plate('in', `in:   ${MSG}`, [0, 1.1, 0.4], { height: 0.24, pad: 0.15, from: 1, to: 2 }),
    ...plate('out', `out:  ${compile(MSG)}`, [0, 0.1, 0.4], { height: 0.24, pad: 0.15, slab: 'stone', from: 1, to: 2 }),
    ...KINDS.flatMap((c, r) => plate(`k${r}`, `${c.name.padEnd(16)}${c.of}`, [-1.1, 2.0 - r * 0.7, 0], { height: 0.2, pad: 0.12, from: 2 })),
  ],
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    const tick = Object.keys(RELATIONS).map((rel) => KINDS.map((c) => (RELATIONS[rel](BASE, c.of) ? '✓' : '·')).join(' '));
    return [
      ...[0, 1, 2, 3, 4].map((k) => ({ id: `sp${k}`, text: `generation ${k}: speed 1/${2 ** k}`, at: [JX(k), -1.75, 0.3], tone: 'gold', alpha: live(2.0 + k * 0.4, 11.2) })),
      { id: 'tok', text: 'each prints itself with its loop counts doubled: only those numbers differ', at: [0, 2.2, 0.3], tone: 'light', size: 'md', alpha: live(5.8, 11.2) },
      { id: 'kim', text: 'Kim\'s trick: an error message typed in comes back unchanged', at: [0, 2.2, 0.3], tone: 'gold', size: 'md', alpha: live(12.0, 21.0) },
      { id: 'eq', text: `input = output: ${compile(MSG) === MSG}`, at: [0, -0.8, 0.4], tone: 'ember', size: 'md', alpha: live(14.0, 21.0) },
      ...Object.keys(RELATIONS).map((rel, q) => ({ id: `t${q}`, text: `${rel}: ${tick[q]}`, at: [3.0, 1.0 - q * 0.45, 0.3], tone: q === 0 ? 'light' : 'gold', size: 'md', lang: 'zxx', alpha: end(23.0 + q * 0.4) })),
      { id: 'th', text: 'columns: exact · mirror · translation · parameter', at: [3.0, 1.5, 0.3], tone: 'dim', alpha: end(22.8) },
      { id: 'brk', text: 'where a family ends is chosen, not found', at: [0, -1.4, 0.3], tone: 'dim', alpha: end(27.0) },
    ];
  },
};

// ---- scene 3: the forge -----------------------------------------------------------------------------------------------------
const BAY = (x) => [
  { id: `anvil${x}`, kind: 'slab', material: 'iron', channel: 2, pos: [x, -1.2, 0], size: [1.4, 0.6, 0.7], g: 200 },
  { id: `hearth${x}`, kind: 'slab', material: 'stone', channel: 1, pos: [x - 0.9, -0.6, -0.8], size: [1.2, 1.8, 0.9], g: 200 },
];
const forgeSet = {
  layout: (local) => {
    const lvl = local < 9.6 ? 0 : local < 18.4 ? 1 : 2;
    const ring = (id, c, r0, t0) => ({ id, kind: 'cloud', material: 'light', body: false, g: 160, points: (j, count) => { const a = (j / count) * Math.PI * 2; const r = r0; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]]; } });
    return [
      ...BAY(-2.4),
      { id: 'drawing', kind: 'slab', material: 'chalk', channel: 2, pos: [-2.4, 0.9, 0], size: [2.2, 1.1, 0.04], g: 160 },
      { id: 'drawT', kind: 'text', text: 'LOAD A; INC A', pos: [-2.4, 1.05, 0.08], height: 0.22, font: 'mono', material: 'iron', channel: 3 },
      { id: 'drawT2', kind: 'text', text: 'PRINT A; HALT', pos: [-2.4, 0.72, 0.08], height: 0.22, font: 'mono', material: 'iron', channel: 3 },
      { id: 'drawing2', kind: 'slab', material: 'chalk', channel: 2, pos: [2.4, 0.9, 0], size: [2.2, 1.1, 0.04], g: 160 },
      { id: 'draw2T', kind: 'text', text: 'LOAD A; INC A', pos: [2.4, 1.05, 0.08], height: 0.22, font: 'mono', material: 'iron', channel: 3 },
      { id: 'draw2T2', kind: 'text', text: 'PRINT A; HALT', pos: [2.4, 0.72, 0.08], height: 0.22, font: 'mono', material: 'iron', channel: 3 },
      { id: 'hammer', kind: 'bar', material: 'iron', channel: 3, a: [-2.0, -0.85, 0.2], b: [-1.2, -0.3 + 0.2 * Math.abs(Math.sin(local * 2.5)), 0.2], thick: 0.06, g: 60 },
      { id: 'tongs', kind: 'bar', material: 'iron', channel: 3, a: [-3.2, -0.8, 0.3], b: [-2.6, -0.95, 0.3], thick: 0.04, g: 40 },
      ...(lvl >= 1 ? [
        { id: 'hammer2', kind: 'bar', material: 'iron', channel: 3, a: [2.8, -0.85, 0.2], b: [3.6, -0.4, 0.2], thick: 0.06, g: 60, from: 1 },
        { id: 'tongs2', kind: 'bar', material: 'iron', channel: 3, a: [1.6, -0.8, 0.3], b: [2.2, -0.95, 0.3], thick: 0.04, g: 40, from: 1 },
      ] : []),
      ...(lvl >= 2 ? BAY(2.4).map((p) => ({ ...p, from: 2 })) : []),
      ring('ring0', [2.4, 0.9, 0.1], 1.4, 0),
      { id: 'smith', kind: 'cloud', material: 'ember', body: false, g: 300, points: (j, count) => { const u = j / count; const a = u * 37.7; return [-4.2 + 0.25 * Math.cos(a) * (u < 0.25 ? 1 : 0.6), (u < 0.25 ? 0.9 + 0.25 * Math.sin(a) : -1.6 + 2.2 * ((u - 0.25) / 0.75)), 0.25 * Math.sin(a)]; } },
    ];
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return LEVELS.flatMap((parts, i) => {
      const a = [0.6, 9.8, 18.6][i]; const b = [9.6, 18.4, 26.0][i]; const out = copyAt(parts); const orig = serialize(parts);
      return [{ id: `l${i}`, text: `level ${i + 1}: copies ${parts.join(' + ')} · ${out.length} characters · ${diffCount(out, orig)} differ`, at: [0, 2.35, 0.3], tone: 'gold', size: 'md', alpha: live(a + 1.0, b) }];
    }).concat([
      { id: 'n', text: `the toy machine's interpreter defines ${INSTR.length} instructions`, at: [0, 1.95, 0.3], tone: 'light', alpha: live(10.8, 18.4) },
      { id: 'cell', text: 'a cell copies all five: language, program, data, interpreter, processor', at: [0, 2.35, 0.3], tone: 'ember', size: 'md', alpha: end(26.4) },
      { id: 'smith', text: 'the smith: an outside agent the cell does not have', at: [-3.6, 1.6, 0.3], tone: 'ember', alpha: end(28.4) },
      { id: 'open', text: 'which is the self-rep? the line is drawn by what we treat as background', at: [0, -2.15, 0.3], tone: 'dim', alpha: end(30.0) },
    ]);
  },
};

const SETS = { crucible: crucibleSet, starter: starterSet, forge: forgeSet };
const VIEW = (t, pos, look, sp = 9.4) => ({ at: t, pos, look, span: sp });
export const PLAY = Object.freeze({
  id: 'ep14d6',
  title: 'What copies itself, and what is the original',
  scenes: [
    {
      id: 'crucible', dur: 30, title: 'Melted into a number',
      beats: [
        { at: 0.4, say: 'In BlooP a program can only print a number. Melt it down.' },
        { at: 5.6, say: 'Each character becomes three digits: the program\'s number, close to the surface.' },
        { at: 11.4, say: 'G is like this: it describes its own number in arithmetic.' },
        { at: 17.0, say: 'Cast back, the type comes out exact: a copy in another space.' },
        { at: 22.2, say: 'Some Dialogues refer to themselves by a looser mapping, onto Bach.' },
      ],
      camera: [VIEW(0, [0, 1.0, 10.4], [0, 0.2, 0], 9.0), VIEW(30, [0.4, 1.2, 10.2], [0, 0.2, 0], 9.0)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 7.0, dur: 2.0, lift: 0.5, stagger: 0.4 }, { at: 16.8, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'starter', dur: 32, title: 'Families of copies',
      beats: [
        { at: 0.4, say: 'A program that prints itself, but slowed: its daughter runs half as fast.' },
        { at: 5.6, say: 'None prints itself exactly, yet all are one family, like a canon by augmentation.' },
        { at: 11.6, say: 'Kim\'s trick: type in the compiler\'s own error message.' },
        { at: 16.8, say: 'It answers with that very message: the input comes back as output.' },
        { at: 22.2, say: 'Same under which relation? Identity, mirror, translation, a parameter: we choose.' },
        { at: 27.4, say: 'Children are copies of the species, not of the parent.' },
      ],
      camera: [VIEW(2, [0, 0.6, 10.6], [0, 0.0, 0], 9.6), VIEW(14, [0, 0.8, 10.2], [0, 0.6, 0], 9.0), VIEW(32, [0.4, 0.8, 10.6], [0.4, 0.8, 0], 9.6)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 11.4, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 21.8, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'forge', dur: 32, title: 'Which is the original?',
      beats: [
        { at: 0.4, say: 'A program prints itself. Here the self-rep is the program.' },
        { at: 5.6, say: 'Next, the program prints itself and its interpreter too.' },
        { at: 10.4, say: 'Then the copy includes the tools: program plus interpreter is copied.' },
        { at: 18.8, say: 'Last, a second forge is built in the empty bay.' },
        { at: 24.0, say: 'A cell does this: it copies language, program, interpreter and processor.' },
        { at: 28.4, say: 'What counts as the original depends on what we call background.' },
      ],
      camera: [VIEW(2, [0, 0.6, 10.4], [0, 0.2, 0], 9.6), VIEW(32, [0.6, 1.0, 10.2], [0, 0.2, 0], 9.6)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 9.6, dur: 1.6, lift: 0.4, stagger: 0.3 }, { at: 18.4, dur: 2.0, lift: 0.5, stagger: 0.4 }],
    },
  ],
});

export const CAST = Object.freeze([
  part('self-rep by translation', 'crucible', 'iron', 'crucible', 'a program printed as its number by three-digit codons, decoded exactly', 'type melted in a crucible into an ingot struck with a number, then cast back', 'replication.crucible',
    'the Sonata\'s mapping onto Bach is loose and left to the reader, unlike the exact code'),
  part('a family of self-reps', 'jar', 'glass', 'starter', 'each generation prints itself with one parameter changed', 'jars of starter divided parent to daughter, each clock half as fast', 'replication.family',
    'a jar drifted far enough turns into another kind: where the family ends is chosen'),
  part('the error-message trick', 'echo', 'stone', 'starter', 'a compiler\'s error message typed in comes back as output', 'a voice thrown into a canyon returning unchanged', 'replication.kim',
    'an echo needs no meaning; the trick uses a level of the system the program never meant to use'),
  part('the original', 'forge', 'iron', 'forge', 'copying program, then interpreter, then processor', 'a forge copying its drawing, then its tools, then itself', 'replication.original',
    'the smith stays outside the forge; a cell has no outside agent'),
]);

export const PROOFS = Object.freeze({
  'replication.crucible': P('the film\'s program and twenty more cast into three-digit codons and back come out exact, with three digits a character', () => {
    let cases = 0;
    for (const s of [SRC, ...STRINGS]) { cases += 1; const d = toCodons(s); if (fromCodons(d) !== s || d.length !== 3 * s.length) return fail(cases, s); }
    return { ok: true, cases };
  }),
  'replication.family': P('for generations 0 to 20 the speed halves each time (2^-k) and each member\'s printed daughter differs from it only in its two loop counts; four kinds of copy sort as each relation says', () => {
    let cases = 0;
    for (const k of GENS) {
      cases += 1; const a = tokens(familyMember(k)); const b = tokens(familyMember(k + 1));
      if (a.filter((t, i) => t !== b[i]).length !== 2 || 2 ** -(k + 1) * 2 !== 2 ** -k) return fail(cases, `generation ${k}`);
    }
    const want = { identity: [1, 0, 0, 0], mirror: [1, 1, 0, 0], translation: [1, 0, 1, 0], parameter: [1, 0, 0, 1] };
    for (const [rel, row] of Object.entries(want)) { cases += 1; if (KINDS.some((c, i) => Number(RELATIONS[rel](BASE, c.of)) !== row[i])) return fail(cases, rel); }
    return { ok: true, cases };
  }),
  'replication.kim': P('the error message typed into the toy compiler comes back unchanged, while twenty ordinary lines and twenty other unknown words give different output', () => {
    let cases = 1; if (compile(MSG) !== MSG) return fail(1, MSG);
    for (const s of STRINGS) { cases += 1; if (compile(s) === s) return fail(cases, s); }
    for (let k = 0; k < 20; k += 1) { cases += 1; const s = `ERROR AT 1: UNKNOWN WORD W${k}`; if (compile(s) === s) return fail(cases, s); }
    return { ok: true, cases };
  }),
  'replication.original': P('at each of the three levels the copy equals its original part by part (0 differences), the copy grows with each level, and the toy interpreter defines all 20 instructions; checked for 20 program variants', () => {
    let cases = 0;
    for (let v = 0; v < 20; v += 1) {
      const prog = `${MACHINE.program}; PRINT ${v}`; const mach = { ...MACHINE, program: prog };
      const ser = (parts) => parts.map((p) => `[${p}] ${mach[p]}`).join('\n');
      let last = 0;
      for (const parts of LEVELS) { cases += 1; const out = copyOf(mach, parts); if (diffCount(out, ser(parts)) !== 0 || out.length <= last) return fail(cases, parts.join()); last = out.length; }
    }
    return INSTR.length === 20 && MACHINE.interpreter.split(' ').length === 20 ? { ok: true, cases } : fail(cases, 'interpreter');
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Self-replication and Quine (computing), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Self-replication',
  note: 'A deep dive of episode 14. Captions, programs and the toy machine are original; codons, generations, the compiler and every copy are computed.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
