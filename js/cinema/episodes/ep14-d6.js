/**
 * Episode 14, deep dive 6: "What copies itself, and what is the original" (plan s5.dv8; chapter XVI, sections E to G;
 * docs/rebuild/geb-study/phase3/ch16.md). It branches from the mirror scene:
 *   crucible  a program melts into a number by three-digit codons and casts back into type exactly (20 strings round
 *             trip); G does not hold its number but describes it; an exact mirror of strings in numbers beside a frosted
 *             one, the brain's quasi-isomorphism.
 *   sonata    a Dialogue in which one voice speaks alone, mapped onto a solo line whose harmony is never played: our own
 *             twenty-bar line, and the harmony a listener hears computed bar by bar (20 of 20 recovered); every chord is
 *             implied by hundreds of different bars, so the mapping runs one way, unlike the exact code.
 *   starter   a family of slowed self-reps, each printing itself with its loop doubled (speed 2^-k, one token changed); the
 *             error-message trick, where input equals output (computed); sameness is a chosen relation: identity, mirror,
 *             translation, parameter.
 *   forge     what is the original? Copy the program, then program and interpreter, then a whole second machine (a toy of
 *             20 instructions, each output diffed against its original); the cell copies all five roles; the smith stays outside.
 */
import { toCodons, fromCodons, compile, familyMember, diffCount, TRIADS, PROGRESSION, soloLine, impliedChord, barsImplying } from '../../core/geb/replication-cinema.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, fadeIn, ease, retimed, retimeShots, between, spaced } from './ep14-parts.js';
import { rod, under, stood, strut, backRods, standBy, phonedPlay } from './ep14-stand-d.js';

export const ANCHORS = Object.freeze({
  domain: 'Furnace and cellar',
  anchors: Object.freeze([
    Object.freeze({ noun: 'crucible', shares: 'melts a shape into stuff that can be cast back' }),
    Object.freeze({ noun: 'jar', shares: 'a starter divided from parent jar to daughter jar' }),
    Object.freeze({ noun: 'echo', shares: 'a voice that comes back unchanged from the canyon' }),
    Object.freeze({ noun: 'forge', shares: 'a workshop whose tools can make another workshop' }),
    Object.freeze({ noun: 'violin', shares: 'a single line that makes you hear the harmony it leaves out' }),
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
const TNT = 'S0=S0'; const TNT_CODE = toCodons(TNT);
/** The Sonata mapping, computed on our own solo line: the harmony a listener hears in each bar, against the progression. */
const LINE = soloLine(); const HEARD = LINE.map(impliedChord);
const RECOVERED = HEARD.filter((c, i) => c === PROGRESSION[i]).length;
const PER_CHORD = Object.fromEntries(Object.keys(TRIADS).map((c) => [c, barsImplying(c)]));
const SHOWN = 8;

// ---- scene 1: the crucible -------------------------------------------------------------------------------------------------
const CRU = [0, -0.9, 0];
const crucibleSet = {
  layout: (local) => {
    const melt = ease((local - 5.8) / 3.0);
    return [
      { id: 'pot', kind: 'bowl', material: 'iron', channel: 2, pos: CRU, radius: 1.3, depth: 0.9, g: 360, to: 3 },
      { id: 'stand', kind: 'bar', material: 'iron', channel: 2, a: [-1.1, -2.0, 0], b: [1.1, -2.0, 0], thick: 0.08, g: 80, to: 3 },
      { id: 'type', kind: 'text', text: SRC, pos: [0, 1.6 - 1.8 * melt, 0], height: 0.6, font: 'mono', material: 'brass', channel: 3, to: 1, alpha: 1 - melt },
      { id: 'molten', kind: 'water', material: 'honey', channel: 1, pos: [CRU[0], CRU[1] - 0.15 + 0.2 * melt, 0], radius: 1.15, ripples: 2, g: 260, to: 2 },
      { id: 'ingot', kind: 'slab', material: 'iron', channel: 2, pos: [0, 1.0, 0], size: [8.4, 0.8, 0.4], g: 400, from: 1, to: 2 },
      { id: 'num', kind: 'text', text: DIGITS, pos: [0, 0.9, 0.36], height: 0.36, font: 'mono', material: 'gold', channel: 3, from: 1, to: 2 },
      { id: 'type2', kind: 'text', text: fromCodons(DIGITS), pos: [0, 1.4, 0], height: 0.6, font: 'mono', material: 'brass', channel: 3, from: 2, to: 3 },
      // the exact mirror (strings and their numbers) and the frosted one (a brain's symbols)
      { id: 'mirA', kind: 'slab', material: 'glass', channel: 1, pos: [-2.3, 0.4, -0.2], size: [3.4, 2.6, 0.08], g: 220, from: 3 },
      ...plate('tnt', TNT, [-2.3, 1.0, 0], { height: 0.42, pad: 0.16, from: 3 }),
      ...plate('tntc', TNT_CODE.match(/.{1,9}/g).join('\n'), [-2.3, -0.1, 0], { height: 0.24, pad: 0.14, slab: 'stone', from: 3 }),
      { id: 'mirB', kind: 'slab', material: 'ice', channel: 1, pos: [2.3, 0.4, -0.2], size: [3.4, 2.6, 0.12], g: 260, from: 3 },
      ...plate('cat', 'a cat', [2.3, 1.0, 0], { height: 0.42, pad: 0.16, from: 3 }),
      { id: 'blur', kind: 'cloud', material: 'smoke', body: false, g: 260, from: 3, points: (j) => [2.3 + ((j * 0.618) % 1 - 0.5) * 2.2, -0.1 + ((j * 0.414) % 1 - 0.5) * 0.9, 0.1] },
    ];
  },
  labels: (local, end) => [
    { id: 'why', text: 'BlooP prints numbers, never strings', at: [0, 2.5, 0.3], tone: 'light', size: 'md', alpha: between(local, 1.2, 8.8) },
    { id: 'd', text: `${SRC.length} characters → ${DIGITS.length} digits, three a character`, at: [0, 2.2, 0.3], tone: 'gold', size: 'md', alpha: between(local, 9.6, 20.2) },
    { id: 'big', text: `300 characters → ${toCodons('x'.repeat(300)).length} digits`, at: [0, -2.45, 0.3], tone: 'light', alpha: between(local, 9.8, 20.2) },
    { id: 'split', text: 'split into threes, look each up: mechanical both ways', at: [0, 0.15, 0.4], tone: 'light', alpha: between(local, 13.4, 20.2) },
    { id: 'rt', text: `cast back: ${diffCount(fromCodons(DIGITS), SRC)} differences · 20 more strings, all exact`, at: [0, 2.4, 0.3], tone: 'gold', size: 'md', alpha: between(local, 21.4, 33.0) },
    { id: 'g', text: 'G does not contain its number: it describes it (arithmoquine of u)', at: [0, 0.1, 0.4], tone: 'light', size: 'md', alpha: between(local, 22.6, 33.0) },
    { id: 'out', text: 'the program outputs its number; G only describes its number', at: [0, -2.45, 0.3], tone: 'light', alpha: between(local, 27.4, 33.0) },
    { id: 'ex', text: `exact, both ways: ${fromCodons(TNT_CODE) === TNT ? 'decoded back' : 'lost'}`, at: [-2.3, 2.4, 0.3], tone: 'gold', alpha: end(34.6) },
    { id: 'qu', text: 'quasi: partial, approximate, changing', at: [2.3, 1.95, 0.3], tone: 'dim', alpha: end(35.2) },
    { id: 'ch', text: 'TNT\'s mirror was built in Chapters IX and XIV (our three-digit code here)', at: [0, -1.65, 0.3], tone: 'light', alpha: end(36.6) },
    { id: 'xx', text: 'minds may refer to themselves this way too: Chapter XX', at: [0, -2.15, 0.3], tone: 'dim', alpha: end(41.6) },
  ],
};

// ---- scene 2: the sonata, one voice and the harmony it implies -------------------------------------------------------------
const FIG = ['Yes, it is me again.', 'No piano? I hear none.', 'Imagine yours? Fine.', 'Then I am not alone.'];
// the staff stands 0.8 nearer the page than it did, so a phone frame holds both at a legible size
const SX = -0.8;
const NX = (b, i) => SX + 0.7 + (b * 4 + i) * 0.125; const NY = (p) => -0.9 + (p - 60) * 0.075;
const sonataSet = {
  layout: () => [
    { id: 'page', kind: 'slab', material: 'chalk', channel: 2, pos: [-2.6, 0.25, -0.15], size: [3.6, 3.9, 0.06], g: 260 },
    ...FIG.flatMap((l, k) => plate(`f${k}`, l, [-2.6, 1.75 - k * 0.95, 0], { height: 0.2, pad: 0.1 })),
    ...FIG.slice(0, 3).map((_, k) => ({ id: `gap${k}`, kind: 'bar', material: 'stone', channel: 2, a: [-3.6, 1.28 - k * 0.95, 0], b: [-1.6, 1.28 - k * 0.95, 0], thick: 0.03, g: 40 })),
    { id: 'stave', kind: 'tubes', material: 'iron', channel: 2, straight: true, paths: [0, 1, 2, 3, 4].map((k) => [[SX + 0.5, -0.75 + k * 0.3, 0], [SX + 4.75, -0.75 + k * 0.3, 0]]), thick: 0.012, g: 220 },
    { id: 'barlines', kind: 'tubes', material: 'iron', channel: 2, straight: true, paths: Array.from({ length: SHOWN + 1 }, (_, b) => [[SX + 0.6 + b * 0.5, -0.75, 0], [SX + 0.6 + b * 0.5, 0.45, 0]]), thick: 0.01, g: 120 },
    { id: 'notes', kind: 'spheres', material: 'gold', channel: 3, radius: 0.055, g: 180, points: LINE.slice(0, SHOWN).flatMap((bar, b) => bar.map((p, i) => [NX(b, i), NY(p), 0.05])) },
    { id: 'chords', kind: 'spheres', material: 'glass', channel: 3, radius: 0.075, g: 160, from: 1, points: HEARD.slice(0, SHOWN).flatMap((c, b) => TRIADS[c].map((pc) => [SX + 0.6 + b * 0.5 + 0.25, NY(48 + pc), 0.1])) },
  ],
  labels: (local, end) => [
    { id: 'fig', text: 'one voice speaks (our lines)', at: [-2.6, 2.55, 0.3], tone: 'light', alpha: end(1.4) },
    { id: 'gr', text: 'the other\'s lines: never heard', at: [-2.6, -2.15, 0.3], tone: 'dim', alpha: end(3.6) },
    { id: 'solo', text: `our solo line, ${SHOWN} of ${LINE.length} bars`, at: [SX + 2.4, 1.0, 0.3], tone: 'light', alpha: end(2.0) },
    { id: 'miss', text: 'below: the unplayed harpsichord', at: [SX + 2.4, -2.55, 0.3], tone: 'dim', alpha: end(5.6) },
    { id: 'heard', text: `heard: ${HEARD.slice(0, SHOWN).join(' ')} …`, at: [SX + 2.4, 1.45, 0.3], tone: 'gold', alpha: end(10.6) },
    { id: 'rec', text: `${RECOVERED} of ${LINE.length} bars give back their chord`, at: [SX + 2.4, -2.2, 0.3], tone: 'gold', alpha: end(12.6) },
    { id: 'many', text: `but every chord is implied by ${PER_CHORD.C} different bars: one way only`, at: [0, 2.6, 0.3], tone: 'ember', size: 'md', alpha: between(local, 13.4, 20.6) },
    { id: 'map', text: 'the lone voice → the solo violin · the unheard voice → the absent harpsichord', at: [0, -2.65, 0.3], tone: 'light', alpha: end(16.0) },
    { id: 'more', text: 'Crab Canon → a crab canon · Contracrostipunctus → an acrostic', at: [0, 2.6, 0.3], tone: 'light', alpha: end(21.2) },
  ],
};

// ---- scene 2: jars of starter; the echo; classes -------------------------------------------------------------------------
const JX = (k) => -3.6 + k * 1.8;
/** A jar's wall as a turned profile, the size of the glass bar it replaces: up the outside, back down the inside (hollow). */
const JAR = Object.freeze([[0, 0], [0.55, 0], [0.55, 1.5], [0.5, 1.5], [0.5, 0.05], [0, 0.05]]);
const HUE = ['#d9a441', '#c99a46', '#b78f4c', '#a38552', '#8f7b58'];
const starterSet = {
  layout: (local) => [
    ...[0, 1, 2, 3, 4].flatMap((k) => [
      { id: `jar${k}`, kind: 'lathe', material: 'glass', channel: 2, pos: [JX(k), -1.3, 0], profile: JAR, g: 160, to: 1 },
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
      { id: 'th', text: 'columns: exact · mirror · translation · parameter', at: [3, 0.9, 0.3], tone: 'dim', alpha: end(22.8) },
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
      { id: 'tongs', kind: 'bar', material: 'iron', channel: 3, a: [-3.2, -0.8, 0.3], b: [-2.6, -0.86, 0.3], thick: 0.04, g: 40 },
      ...(lvl >= 1 ? [
        { id: 'hammer2', kind: 'bar', material: 'iron', channel: 3, a: [2.8, -0.85, 0.2], b: [3.6, -0.4, 0.2], thick: 0.06, g: 60, from: 1 },
        { id: 'tongs2', kind: 'bar', material: 'iron', channel: 3, a: [1.6, -0.8, 0.3], b: [2.2, -0.86, 0.3], thick: 0.04, g: 40, from: 1 },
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
      { id: 'smith', text: 'the smith: an outside agent the cell does not have', at: [-3.6, 1.6, 0.3], fixed: true, tone: 'ember', alpha: end(28.4) },
      { id: 'open', text: 'which is the self-rep? the line is drawn by what we treat as background', at: [0, -2.15, 0.3], tone: 'dim', alpha: end(30.0) },
    ]);
  },
};

const STARTER_K = [[0, 0], [16, 11.2], [30, 21.6], [59, 32]];
const FORGE_K = [[0, 0], [8.6, 9.6], [14.4, 18.4], [46, 32]];
const starterExtra = (local) => [
  { id: 'fam', text: 'the family is the text with the number left out', at: [0, -2.35, 0.3], tone: 'light', alpha: between(local, 9.2, 15.6) },
  { id: 'kin', text: 'children copy the species, not the parent: the class, not the instance', at: [0, -2.35, 0.3], tone: 'light', alpha: between(local, 30.6, 41.6) },
];
const forgeExtra = (local) => [
  { id: 'g3', text: 'G: program = TNT\'s rules · interpreter = Gödel numbering · processor = a reader', at: [0, 1.95, 0.3], tone: 'gold', alpha: between(local, 35.2, 46) },
];
// ---- what holds the sets up (ep14-stand-d.js): rods behind plates, legs under mirrors, jars, anvils and drawings ----------
const crucibleStood = stood(crucibleSet, (ps) => standBy(ps, [
  [/^(ingot|mirA|mirB)$/, (p) => under(`crucible-${p.id}`, p)],
  [/^(tnt|tntc|cat)-plate$/, (p) => backRods(`crucible-${p.id.replace('-plate', '')}`, p)],
]));
const sonataStood = stood(sonataSet, (ps) => standBy(ps, [
  ['page', (p) => under('sonata-page', p, { back: true })],
  ['stave', (p) => [SX + 0.5, SX + 4.75].map((x, k) => rod(`sonata-stave-post${k}`, [x, -0.75, 0], p))],
]));
const starterStood = stood(starterSet, (ps) => standBy(ps, [
  [/^jar\d$/, (p) => under(`starter-${p.id}`, p)],
  // each clock stands on a thin stem rising behind its jar, an arm to its axle
  [/^clock\d$/, (p) => [rod(`starter-${p.id}-stem`, [p.pos[0], p.pos[1], -0.6], p), strut(`starter-${p.id}-arm`, [p.pos[0], p.pos[1], -0.6], [p.pos[0], p.pos[1], -0.054], p)]],
  [/^(in|out|k\d)-plate$/, (p) => backRods(`starter-${p.id.replace('-plate', '')}`, p)],
]));
const forgeStood = stood(forgeSet, (ps) => standBy(ps, [
  [/^(anvil|hearth)/, (p) => under(`forge-${p.id.replace('.', '_')}`, p)],
  [/^drawing2?$/, (p) => under(`forge-${p.id}`, p, { back: true, spread: 0.4 })],
  // the second bay's tools come before its anvil: each on a thin rod from its outer end, clear of where the anvil will stand
  ['hammer2', (p) => [rod('forge-hammer2-rod', [3.55, -0.485, 0.2], p)]],
  ['tongs2', (p) => [rod('forge-tongs2-rod', [1.62, -0.84, 0.3], p)]],
]));
const SETS = { crucible: crucibleStood, sonata: sonataStood, starter: retimed(starterStood, STARTER_K, starterExtra), forge: retimed(forgeStood, FORGE_K, forgeExtra) };
const VIEW = (t, pos, look, sp = 9.4) => ({ at: t, pos, look, span: sp });
const n1 = SRC.length; const n3 = DIGITS.length;
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  crucible: [[0, [0.03,1.39,-0.12],9], [4.4, [0.03,-0.21,0.01],9], [6.4, [0.04,-0.74,0.05],9], [12, [0.05,-0.43,0.03],9], [22, [-0.03,-0.9,0.11],9], [24.6, [-0.03,-0.27,0.06],9], [32.4, [0.04,1.36,-0.08],9.02], [37.6, [0.01,-0.17,0.06],8.36]],
  sonata: [[0, [-0.22,0.25,0],8.45]],
  starter: [[0, [0,1.27,-0.05],9.6], [6.4, [-0.11,-0.36,0.06],9.44], [17.2, [-0.01,1.76,-0.01],9], [20.2, [0,0.14,0.01],7.8], [30.8, [0.16,1.93,-0.03],9.15], [38.06, [0,0.9,0],8.6]],
  forge: [[0, [0.01,1.41,-0.02],9.6], [4, [-0.2,-0.2,0],8.6]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep14d6',
  title: 'What copies itself, and what is the original',
  scenes: [
    {
      id: 'crucible', dur: 45, title: 'Melted into a number',
      beats: spaced(0.4, 2.6, [
        'In BlooP a program\'s output is always a number, never a string.',
        'So a self-rep there must print a translation: its own Gödel number.',
        `Each character melts into a three-digit codon: ${n1} characters, ${n3} digits.`,
        'Three hundred characters would make a number of nine hundred digits.',
        'Numbers to strings and back is mechanical: split into threes, look up.',
        'So the number carries everything near its surface: no mere trigger like 11-U.',
        'Triplets here foreshadow the Genetic Code, read three bases at a time.',
        'G works like this. Literally, G talks about an integer, not itself.',
        'That integer, the arithmoquinification of u, is G\'s exact image in numbers.',
        'Strings and numbers match so tightly we treat the two spaces as one.',
        'The program outputs its number; G only describes its number.',
        'Hence an outstanding, but hardly straightforward, self-reference by translation.',
        'A loose or unmechanical code would dissolve it into mere talk of numbers.',
        'A brain mirrors the world in symbols only quasi-isomorphically: partial, changing.',
        'TNT\'s mirror is exact, fixed by definition in Chapters IX and XIV.',
        'English discusses English easily; that TNT manages it at all is nearly magic.',
        'Perhaps minds, too, refer to themselves through translation: Chapter XX.',
      ]),
      camera: [VIEW(0, [0, 1.0, 10.4], [0, 0.2, 0], 9.0), VIEW(32, [0.4, 1.2, 10.2], [0, 0.2, 0], 9.0), VIEW(45, [0, 0.8, 10.4], [0, 0.2, 0], 9.6)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 9.0, dur: 2.0, lift: 0.5, stagger: 0.4 }, { at: 20.5, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 33.4, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'sonata', dur: 27, title: 'One voice, and the harmony it implies',
      beats: spaced(0.4, 2.9, [
        'Some Dialogues refer to themselves through a mapping onto music.',
        'In one, a single speaker talks alone; the other half is never heard.',
        'So in Bach\'s sonatas for violin alone: no harpsichord plays.',
        'Yet a lone line implies its harmony. Here it is computed, bar by bar.',
        'Every bar gives back its chord; but each chord fits hundreds of bars.',
        'Imagine the unheard lines, and the solo no longer stands alone.',
        'Unnoticed, the mapping still exists; a reader only makes it visible.',
        'Others map too: Crab Canon onto a crab canon, Contracrostipunctus onto an acrostic.',
        'Unlike Gödel\'s code, this mapping is loose: one way, and left to us.',
      ]),
      camera: [VIEW(0, [0, 0.6, 10.4], [0, 0.2, 0], 9.6), VIEW(27, [0.4, 0.6, 10.2], [0.4, 0.2, 0], 9.6)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 9.8, dur: 2.0, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'starter', dur: 59.4, title: 'Families of copies',
      beats: [
        ...spaced(0.4, 2.6, [
          'A self-printing program slowed by a dummy loop; its count is a parameter.',
          'Each printed copy doubles the count: the daughter runs half as fast.',
          'Parent at speed one, fifth descendant at 1/32: a canon by augmentation.',
          'No member prints itself exactly, yet all plainly belong to one family.',
          'The family is the self-rep: the text with its number left out.',
          'Built on ENIUQ, the template must describe the number, not quote it.',
        ]),
        ...spaced(16.4, 2.7, [
          'Scott Kim\'s trick: type in one of the compiler\'s own error messages.',
          'Puzzled, the compiler prints an error message: arrange that it is this one.',
          'Input equals output, through the error level, not by running statements.',
          'The copying knowledge sits in the compiler: nearer the photocopier than the quine.',
          'Such parasites of levels have counterparts: viruses use a cell\'s machinery.',
        ]),
        ...spaced(30.0, 2.42, [
          'Children are never identical to a parent; why speak of self-reproduction?',
          'A coarse-grained isomorphism keeps one fact between them: the species.',
          'The class is reproduced, not the instance.',
          'Like Gplot\'s butterflies: all sizes and shapes, one kind.',
          'Or programs in drifting dialects, each writing itself in a slightly altered one.',
          'The book marks no line where a copy becomes a new kind.',
          'The differentiating self-rep at the chapter\'s end uses the same idea.',
          'Same under which relation? Identity, mirror, translation, parameter, species.',
          'So self-reproduction is relative to a chosen sameness; the observer chooses.',
          'As a formal string\'s meaning hangs on the interpretation chosen.',
          'Two observers may disagree without error: one chose a finer grain.',
          'And if sameness is chosen, so is the boundary of the original.',
        ]),
      ],
      camera: [VIEW(2, [0, 0.6, 10.6], [0, 0.0, 0], 9.6), VIEW(18, [0, 0.8, 10.2], [0, 0.6, 0], 9.0), VIEW(59.4, [0.4, 0.8, 10.6], [0.4, 0.8, 0], 9.6)],
      shots: retimeShots([{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 11.4, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 21.8, dur: 2.2, lift: 0.5, stagger: 0.4 }], STARTER_K),
    },
    {
      id: 'forge', dur: 46.4, title: 'Which is the original?',
      beats: spaced(0.4, 2.7, [
        'A program prints itself: here the program is plainly the self-rep.',
        'Language, interpreter and processor it takes from outside.',
        'Each next step moves one of these from outside into the copy.',
        'Now it prints itself and a full copy of its interpreter.',
        'What gets copied is program plus interpreter: the better candidate.',
        'Last it directs the building of a second machine, bay and all.',
        'Program? Program and interpreter? All three? The chapter leaves it open.',
        'No fact decides it: the line is drawn by what we call background.',
        'A dividing cell is the third case: it copies even its processor.',
        'So the chapter turns to systems where all these roles intertwine.',
        'Copying one\'s own processor lies far beyond the computers of the book.',
        'Viruses bring only DNA and borrow the machinery: which is the original?',
        'Beside a cell, the self-printing program looks weak: it copies no tools.',
        'And G? TNT\'s rules are its program, the Gödel numbering its interpreter.',
        'A reader who knows the code is its processor; the code stays outside.',
        'Like a camera filming its own screen and cord: something is left out.',
        'Neither regress ends by itself; we stop by convention, as with record players.',
      ]),
      camera: [VIEW(2, [0, 0.6, 10.4], [0, 0.2, 0], 9.6), VIEW(46.4, [0.6, 1.0, 10.2], [0, 0.2, 0], 9.6)],
      shots: retimeShots([{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 9.6, dur: 1.6, lift: 0.4, stagger: 0.3 }, { at: 18.4, dur: 2.0, lift: 0.5, stagger: 0.4 }], FORGE_K),
    },
  ],
}, PHONE));

export const CAST = Object.freeze([
  part('self-rep by translation', 'crucible', 'iron', 'crucible', 'a program printed as its number by three-digit codons, decoded exactly', 'type melted in a crucible into an ingot struck with a number, then cast back', 'replication.crucible',
    'the Sonata\'s mapping onto Bach is loose and left to the reader, unlike the exact code'),
  part('a family of self-reps', 'jar', 'glass', 'starter', 'each generation prints itself with one parameter changed', 'jars of starter divided parent to daughter, each clock half as fast', 'replication.family',
    'a jar drifted far enough turns into another kind: where the family ends is chosen'),
  part('the error-message trick', 'echo', 'stone', 'starter', 'a compiler\'s error message typed in comes back as output', 'a voice thrown into a canyon returning unchanged', 'replication.kim',
    'an echo needs no meaning; the trick uses a level of the system the program never meant to use'),
  part('self-ref by a mapping', 'violin', 'gold', 'sonata', 'a Dialogue of one voice refers to itself through the solo sonatas', 'a lone melodic line whose unplayed harmony a listener hears, computed bar by bar', 'replication.sonata',
    'the line fixes the harmony, never the reverse: hundreds of bars imply each chord, and nothing forces anyone to notice'),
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
  'replication.sonata': P('each of the twenty bars of our solo line gives back, as heard harmony, the chord it was built from; and for each of the six chords, every one of the 432 bars of its notes that starts on its root implies it (so no chord fixes its bar)', () => {
    let cases = 0;
    for (let b = 0; b < LINE.length; b += 1) { cases += 1; if (impliedChord(LINE[b]) !== PROGRESSION[b]) return fail(cases, `bar ${b + 1}`); }
    for (const c of Object.keys(TRIADS)) { cases += 1; if (PER_CHORD[c] !== 432) return fail(cases, c); }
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
