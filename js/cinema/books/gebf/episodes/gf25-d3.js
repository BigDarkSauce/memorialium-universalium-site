/**
 * Deep dive gf25d3 of the GEB foundations (book gebf), "The shortest description" (plan section 4, gf25 dive 3; coverage/s6.json
 * scene `press`): Kolmogorov complexity on a fixed universal machine; the bound K(x) ≤ |x| + c; invariance by an interpreter, shown
 * on two toy machines of our own; the counting argument (8 strings of 3 bits, 7 shorter programs), n = 20; and the Berry argument
 * that no program computes K, with Chaitin's theorem stated. Every count and toy result is computed (./gf25-values.js,
 * js/core/gebf/info.js, gf25-cinema.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, win, floor, GROUND, txt, press, forme, sheet, PR, range, textWidth, chain, INK_DARK } from './gf25-kit.js';
import { keyed, T6, T5, T4, beats as B, fr, staged, UP } from './gf25-play.js';
import { shotAt, slateAt, side, TITLE_GONE } from './gf25-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf25-values.js';
import { PROOFS as ALL } from './gf25-rigor.js';

export const MARK = Object.freeze({ press: 'ttttt', invariance: 'tttt', counting: 'tttftt', berry: 'ffftft' });
export const PAT = Object.freeze(Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, m.replace(/t/g, 'o').replace(/f/g, 'w')])));
export const PH = Object.freeze({ press: fr([-4.4, -0.75, -0.3], 4.2), forme: fr([-2.2, -0.75, -0.3], 4.6), side: fr([1.3, -0.65, -0.55], 3.6), line: fr([-2.75, -0.45, -0.4], 5.2), prog: fr([-1.6, -0.75, -0.3], 5.4), inv: fr([-0.6, -0.75, -0.3], 4.6) });
const FX = -2.2; const SX = -0.05; const PX = -4.3;
const S = (o, look, w, ph, sides) => staged(o, PAT[o.id], MARK[o.id], [look, w, ph, UP, sides]);
const MILLION_BITS = (1e6).toString(2).length;
export const PLAY = Object.freeze(keyed({
  id: 'gf25d3',
  title: 'The shortest description',
  scenes: [
    S({
      id: 'press', dur: 20, title: 'The shortest forme',
      beats: B(T5, [
        'Fix a universal machine U; K(x) is its shortest program\'s length for x.',
        `A million 0s: a loop and the number 1,000,000, ${MILLION_BITS} bits, plus c.`,
        'Any x: print followed by x itself, so K(x) ≤ |x| + c.',
        'Most long strings have no program much shorter than themselves.',
        'Entropy measures a source; K measures one single string.',
      ]),
    }, [-2.25, -1.0, -0.4], 7.0, [PH.prog, PH.forme, PH.prog, PH.prog, PH.side], [4]),
    {
      ...S({
        id: 'invariance', dur: 16, title: 'Another machine, a constant more',
        beats: B(T4, [
          'Another universal machine V gives other lengths: K on V.',
          'U runs V\'s programs after a fixed interpreter, c bits long.',
          'So K on U ≤ K on V + c for every x.',
          'For long strings c hardly matters; for short ones it can swamp K.',
        ]),
      }, [-0.9, -0.75, -0.4], 9.2, [PH.side, PH.inv, PH.side, PH.side]),
      model: 'our toy machines U and V, not universal ones',
    },
    S({
      id: 'counting', dur: 24, title: 'Eight sheets, seven formes',
      beats: B(T6, [
        `Strings of length 3: 2³ = ${V.PIGEON3.strings} of them.`,
        `Programs shorter than 3 bits: 1 + 2 + 4 = ${V.PIGEON3.programs}.`,
        'Each program prints at most one string, so at least one string has none.',
        'Every n: 2ⁿ strings, 2ⁿ − 1 shorter programs: some n-bit string is incompressible.',
        `n = 20: at most ${V.BOUND20.shorterPrograms} of ${V.BOUND20.strings.toLocaleString('en-US')} strings have programs under 10 bits.`,
        'Under one in a thousand: most strings are nearly incompressible.',
      ]),
    }, [-2.0, -0.6, -0.4], 7.0, [PH.line, PH.line, PH.line, PH.line, PH.side, PH.side], [4, 5]),
    S({
      id: 'berry', dur: 24, title: 'A lever that jams',
      beats: B(T6, [
        'Suppose some program computed K.',
        'Then P(N): go through strings in order, print the first with K above N.',
        'P(N): a fixed part plus N in binary, about c + log₂ N bits.',
        `With a fixed part of ${V.BERRY_C} bits, P(N) is shorter than N from ${V.BERRY_N}.`,
        'It prints a string needing more than N bits, with fewer: contradiction.',
        'Stated: Chaitin (1974): beyond some L a consistent theory proves no \'K(x) > L\'.',
      ]),
    }, [-0.9, -0.75, -0.4], 9.2, [PH.side, PH.side, PH.side, PH.side, PH.side, PH.side], [3, 5]),
  ],
}));
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Kolmogorov complexity on a fixed universal machine, the bound by printing, the invariance theorem, incompressibility by counting, the uncomputability of K by the Berry argument, Chaitin\'s incompleteness theorem (stated); read before the design: Wikipedia, "Kolmogorov complexity" (the shortest program in a fixed language; invariance by prepending an interpreter; K(x) ≤ |x| + c; 2ⁿ strings against 2ⁿ − 1 shorter programs; a program that searches for the first string of complexity above N has length about log₂ N plus a constant; Chaitin\'s theorem for consistent theories that can express complexity) and "Berry paradox" (the smallest integer not definable in under sixty letters, discussed by Russell after G. G. Berry; made exact by Kolmogorov complexity); the Stanford Encyclopedia of Philosophy, "Information" (K on a universal Turing machine, randomness as incompressibility, the invariance constant can be large for small data, K is not computable); on how the thing shown is built: Wikipedia, "Printing press" (a frame with a screw pulled by a bar, the platen pressing paper on the forme of type that sits on the bed, the sheet taken off after each pull)',
  href: 'https://en.wikipedia.org/wiki/Kolmogorov_complexity',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The counts are our own computation; the machines U and V of the second scene are our own toy machines (not universal), whose shortest programs we found by trying every program of up to 16 bits. The theorems are proved on paper on screen; Chaitin\'s theorem is stated with its source and its premises: the theory is consistent, a program can list its theorems, and it can speak of K. We never claim that a particular string is incompressible: we cannot compute K.',
});
export const ANCHORS = Group('Workshop', Anchor('sheet', 'a printed string, one per program at most'), Anchor('lock', 'a lever no key can free: the uncomputable'));
export const CAST = Object.freeze([
  part('Kolmogorov complexity', 'printing press', 'iron', 'press',
    'the forme is a program and the sheet its output; the shortest forme for a sheet is its complexity', 'an iron hand press, a forme on its stand and a printed sheet hung on a line',
    'gf25d3.press', 'A press prints any forme it is given; finding the shortest forme for a sheet is what no machine can do in general.'),
  part('invariance', 'printing press', 'iron', 'invariance',
    'one press can print another\'s formes once a fixed interpreter plate is set before them', 'two presses side by side and an interpreter plate set before a forme',
    'gf25d3.invariance', 'Our toy machines are tiny and not universal; the theorem needs universal machines, where the constant may be large.'),
  part('incompressibility', 'sheet', 'chalk', 'counting',
    'eight printed sheets and only seven shorter formes: some sheet has no forme of its own', 'eight sheets hung on a line, seven small formes on a shelf, threads from formes to sheets',
    'gf25d3.counting', 'Which sheet is left over depends on how we drew the threads; the theorem only says some string is.'),
  part('the uncomputability of K', 'lock', 'brass', 'berry',
    'a brass lock on the press\'s lever: a machine that would compute K jams', 'a brass padlock hung on the press\'s lever',
    'gf25d3.berry', 'A lock can be opened with its key; no program at all computes K, by the Berry argument.'),
]);
export const PROOFS = Object.freeze({ 'gf25d3.press': ALL['gf25d3.press'], 'gf25d3.invariance': ALL['gf25d3.invariance'], 'gf25d3.counting': ALL['gf25d3.counting'], 'gf25d3.berry': ALL['gf25d3.berry'] });

// ================================================ press =======================================================================
const pressSet = set('kp', (l) => { const k = shotAt(l, T5);
  const out = [floor('kp-floor'), ...press('kpp', { x: PX })];
  if (k === 0) out.push(...forme('kpf0', FX, ['repeat 1,000,000 times:', 'print 0'], { inks: ['gold', 'gold'], h: 0.17 }), ...sheet('kps0', SX, ['000000…000', '(a million 0s)'], { inks: ['rust', 'rust'] }));
  if (k === 1) out.push(...forme('kpf1', FX, ['repeat 1,000,000 times:', 'print 0', `1,000,000: ${MILLION_BITS} bits`], { inks: ['gold', 'gold', 'chalk'], h: 0.17 }));
  if (k === 2) out.push(...forme('kpf2', FX, ['print "0110100111"'], { inks: ['gold'], h: 0.17 }), ...sheet('kps2', SX, ['0110100111'], { inks: ['rust'] }));
  if (k === 3) out.push(...forme('kpf3', FX, ['shortest forme: ?'], { inks: ['gold'], h: 0.17 }), ...sheet('kps3', SX, ['110100010110'], { inks: ['rust'] }));
  if (k === 4) out.push(...side('kpe', ['entropy H: a source', '(a die, a language)', 'K(x): one string x'], ['gold', 'chalk', 'gold']));
  return out;
}, (l) => { const k = shotAt(l, T5); return [
  lab('pf', 'the forme: a program', [FX, GROUND + 1.95, -0.1], { tone: 'gold', size: 'xs', alpha: k === 0 ? win(l, TITLE_GONE, TITLE_GONE + 0.6) : k <= 3 ? 1 : 0 }),
  lab('ps', 'the sheet: its output', [SX, GROUND + 2.25, -0.7], { tone: 'gold', size: 'xs', alpha: k === 0 ? win(l, TITLE_GONE, TITLE_GONE + 0.6) : k === 2 || k === 3 ? 1 : 0 }),
]; });

// ================================================ invariance ==================================================================
export const TOY_V = V.C.shortestPrograms(V.C.toyV, 12); export const TOY_U = V.C.shortestPrograms(V.C.toyU, 16);
export const TOY_N = TOY_V.size; export const TOY_OK = [...TOY_V].filter(([x, l]) => (TOY_U.get(x) ?? Infinity) <= l + V.C.HEADER.length).length;
export const TOY_TIGHT = [...TOY_V].filter(([x, l]) => TOY_U.get(x) === l + V.C.HEADER.length).length;
const UX = -4.1; const VX = -2.6;
const invarianceSet = set('iv', (l) => { const k = shotAt(l, T4);
  const out = [floor('iv-floor'), ...press('ivp', { x: UX }), ...press('ivq', { x: VX, tint: '#6b5a2e' })];
  if (k === 0) out.push(...side('iva', ['our toy V: groups of 3 bits,', 'a bit and its run, 1 to 4', 'V: 000 011 → 0 0000'], ['chalk', 'chalk', 'gold']));
  if (k === 1) out.push(...forme('ivf', -0.6, ['1111 | V\'s program', '(interpreter: 4 bits)'], { inks: ['gold', 'chalk'], h: 0.17 }));
  if (k === 2) out.push(...side('ivb', [`our toy: ${TOY_N} strings V prints`, `K on U ≤ K on V + 4:`, `${TOY_OK} of ${TOY_N}`], ['chalk', 'chalk', 'gold']));
  if (k === 3) out.push(...side('ivc', [`${TOY_TIGHT} strings need all 4 bits`, 'a short string\'s K can', 'be mostly the constant'], ['gold', 'chalk', 'chalk']));
  return out;
}, (l) => { const k = shotAt(l, T4); return [
  lab('iu', 'U', [UX, GROUND + PR.h + 0.25, PR.z], { tone: 'gold', size: 'sm' }),
  lab('iv', 'V', [VX, GROUND + PR.h + 0.25, PR.z], { tone: 'gold', size: 'sm' }),
]; });

// ================================================ counting ====================================================================
export const LINE = Object.freeze({ x0: -4.85, dx: 0.56, yl: GROUND + 2.2, z: -0.6, shelf: GROUND + 0.55 });
export const STRINGS3 = Object.freeze(range(8).map((m) => m.toString(2).padStart(3, '0')));
export const PROGS = Object.freeze(['∅', '0', '1', '00', '01', '10', '11']);
const sheetAt = (i) => LINE.x0 + i * LINE.dx;
const countingSet = set('ct', (l) => { const k = shotAt(l); const out = [floor('ct-floor')];
  out.push(...[-1, 1].map((s) => ({ id: `ctl-pole${s < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [s < 0 ? LINE.x0 - 0.35 : sheetAt(7) + 0.35, GROUND, LINE.z], b: [s < 0 ? LINE.x0 - 0.35 : sheetAt(7) + 0.35, LINE.yl + 0.05, LINE.z], thick: 0.04, g: 14 })),
    { id: 'ctl-line', kind: 'tubes', material: 'thread', channel: 1, tint: '#e6dcc0', straight: true, paths: [[[LINE.x0 - 0.35, LINE.yl, LINE.z], [sheetAt(7) + 0.35, LINE.yl, LINE.z]]], thick: 0.012, g: 14, float: 'a line strung between the poles' });
  STRINGS3.forEach((s, i) => { const y = LINE.yl - 0.04 - 0.2; out.push({ id: `cts${i}-paper`, kind: 'slab', material: 'chalk', channel: 1, tint: i === 7 && k >= 2 ? '#d9b4a8' : '#ece4d2', pos: [sheetAt(i), y, LINE.z], size: [0.5, 0.4, 0.01], g: 16, float: 'a sheet pegged to the line' }, { ...txt(`cts${i}-t`, s, [sheetAt(i), y, LINE.z + 0.005 + 0.05 + 0.015], { h: 0.19, ink: 'rust' }), tint: INK_DARK }); });
  if (k >= 1) {
    out.push({ id: 'ctf-shelf', kind: 'slab', material: 'wood', channel: 1, pos: [sheetAt(3.5), LINE.shelf, LINE.z + 0.4], size: [8 * LINE.dx + 0.1, 0.06, 0.3], g: 30 },
      ...[-1, 1].map((s) => ({ id: `ctf-leg${s < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [sheetAt(3.5) + s * 2.05, GROUND, LINE.z + 0.4], b: [sheetAt(3.5) + s * 2.05, LINE.shelf - 0.03, LINE.z + 0.4], thick: 0.04, g: 10 })));
    PROGS.forEach((p, i) => { const y = LINE.shelf + 0.03 + 0.17; out.push({ id: `ctp${i}-plate`, kind: 'slab', material: 'iron', channel: 1, tint: '#33373d', pos: [sheetAt(i), y, LINE.z + 0.4], size: [0.46, 0.34, 0.05], g: 14 }, txt(`ctp${i}-t`, p, [sheetAt(i), y, LINE.z + 0.4 + 0.025 + 0.05 + 0.015], { h: 0.19, ink: 'gold' })); });
  }
  if (k >= 2) out.push({ id: 'ctt-threads', kind: 'tubes', material: 'thread', channel: 3, tint: '#7fe0cf', straight: true, paths: PROGS.map((p, i) => [[sheetAt(i), LINE.shelf + 0.37, LINE.z + 0.4], [sheetAt(i), LINE.yl - 0.45, LINE.z + 0.02]]), thick: 0.012, g: 30, float: 'threads from formes to sheets' });
  if (k === 4) out.push(...side('ctn', [`n = 20: ${V.BOUND20.strings.toLocaleString('en-US')}`, `under 10 bits: ${V.BOUND20.shorterPrograms}`, `share ≤ ${V.FRACTION20}`], ['chalk', 'gold', 'gold']));
  if (k === 5) out.push(...side('ctm', ['programs under 10 bits:', `at most ${V.FRACTION20} of all;`, 'shrunk by c bits or more:', 'under 2^(1−c) of all'], ['chalk', 'gold', 'chalk', 'gold']));
  out.push(...slateAt('ct', ['strings of length n: 2ⁿ', 'programs shorter than n:', '2⁰ + 2¹ + … + 2ⁿ⁻¹ = 2ⁿ − 1', 'one program, one string:', 'some string has none', 'shorter than n: K(x) ≥ n'], l, T6, [3, 3, 3, 3, 3, 3], [3, 3, 3, 3, 3, 3]));
  return out;
}, (l) => { const k = shotAt(l); return [
  lab('cl', 'left over, whichever threads we draw', [sheetAt(5.4), LINE.yl - 0.72, LINE.z + 0.3], { tone: 'ember', size: 'xs', alpha: k === 2 ? 1 : 0 }),
  lab('cn', '∅: the empty program', [sheetAt(1.6), LINE.shelf - 0.25, LINE.z + 0.6], { tone: 'light', size: 'xs', alpha: k === 1 ? 1 : 0 }),
]; });

// ================================================ berry =======================================================================
const BERRY = ['suppose program k computes K', 'P(N): for x in order,', '  if K(x) > N: print x, stop', 'some x has K(x) > N, so it stops', '|P(N)| ≤ c + log₂ N + 1', 'large N: c + log₂ N + 1 < N', 'N < K(x) ≤ |P(N)| < N', 'so no program computes K'];
const BX = -3.5;
const lock = (id) => { const u = 0.84; const p = [BX - 0.75 * u, PR.table + 0.72 + 0.06 * u, PR.z + 0.35 * u];
  return [chain(`${id}-chain`, [p[0], p[1] - 0.03, p[2]], [p[0], p[1] - 0.17, p[2]], { link: 0.04, thick: 0.007, channel: 3 }),
    { id: `${id}-body`, kind: 'slab', material: 'brass', channel: 3, pos: [p[0], p[1] - 0.26, p[2]], size: [0.14, 0.16, 0.08], g: 20, float: 'a lock hung on its chain' }]; };
const berrySet = set('be', (l) => { const k = shotAt(l);
  const out = [floor('be-floor'), ...press('bep', { x: BX }), ...lock('bel')];
  if (k === 3) out.push(...side('bec', [`c = ${V.BERRY_C}: c + bits of N < N`, `first at N = ${V.BERRY_N}`, `(${V.BERRY_C} + ${(V.BERRY_N).toString(2).length} < ${V.BERRY_N})`, 'our example numbers'], ['chalk', 'gold', 'chalk', 'chalk']));
  if (k === 5) out.push(...side('bek', ['Stated: Chaitin, 1974:', 'a consistent theory whose', 'theorems a program lists', 'and that speaks of K', 'proves no \'K(x) > L\'', 'beyond some L'], ['gold', 'chalk', 'chalk', 'chalk', 'gold', 'gold'], { y: GROUND + 1.45 }));
  out.push(...slateAt('be', BERRY, l, T6, [0, 1, 1, 1, 2, 2, 4, 4], [0, 1, 1, 1, 2, 2, 4, 4]));
  return out;
}, (l) => { const k = shotAt(l); return [
  lab('brk', 'no machine computes the shortest forme', [2.95, 1.45, -0.2], { tone: 'ember', size: 'xs', alpha: k === 3 || k === 5 ? 0 : 1 }),
  lab('bk', 'the lever "compute K": jammed', [BX - 0.6, PR.table + 0.35, PR.z + 0.5], { tone: 'gold', size: 'xs', alpha: k === 4 ? 1 : 0 }),
]; });

const SETS1 = { press: pressSet, invariance: invarianceSet, counting: countingSet, berry: berrySet };
export const SETS = turnSets(PLAY, SETS1, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { textWidth };
