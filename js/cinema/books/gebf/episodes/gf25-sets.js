/**
 * Film gf25 (book gebf): its scenes as sets for the shared dive kit. Every lamp is a room computed by gf25-cinema.roomsLeft; every
 * reading on the code board is a parse computed by gf25-cinema.parseSpans; every cup, share and heap comes from the words' own
 * lengths; every tie of the weights is a Huffman step; every bead and bell is Hamming(7,4) as info.js computes it; every number on a
 * plaque, the gauge or the slate comes from ./gf25-values.js.
 */
import { set, lab, win, floor, GROUND, clamp01, range, txt, raised, tapestry, TAP, SIGN_Y, textWidth,
  labyrinth, roomAt, gates, MZ_BOX, GATE, GATE_X, onBoard, write, bitCells, bracket, cellU, CELL, jukebox, JB, record, REC,
  chute, cups, sandStreams, cupWords, nodeAt, stepFor, weight, CUP_H, gauge, mark, gaugeY, GA, GROD,
  rings, beads, bells, BEAD_UV, press, forme, sheet, PR, SMOKE, AMBER } from './gf25-kit.js';
import { shotAt, slateAt } from './gf24-sets.js';
import { T6, T5, T4, T3 } from './gf25-play.js';
import * as V from './gf25-values.js';

export { shotAt, slateAt };
/** A plaque raised on posts to the right of the board (the side frame). */
export const SIDE_X = 1.3;
/** A label that stands where the chapter title is waits until the title has gone. */
export const TITLE_GONE = 3.8;
export const side = (id, words, inks, o = {}) => raised(id, SIDE_X, words, { y: o.y ?? GROUND + 1.25, z: -0.55, h: 0.17, inks });

// ================================================ gates =======================================================================
/** How many of the six questions are answered at local time l (caption 1 answers them, one every 0.55 s). */
export const answeredAt = (l) => { const k = shotAt(l); return k === 0 ? 0 : k === 1 ? Math.max(0, Math.min(6, Math.floor((l - 4.7) / 0.6) + 1)) : 6; };
export const PLQ = Object.freeze({ x: -2.3, y: GROUND + 0.66, z: MZ_BOX.z0 - 0.35 });
const mazePlaque = (id, words, inks) => raised(id, PLQ.x, words, { y: PLQ.y, z: PLQ.z, h: 0.22, inks });
export const R21 = Object.freeze(range(21));
const gatesSet = set('gt', (l) => { const k = shotAt(l); const a = answeredAt(l);
  const lit = k === 3 ? R21 : V.C.roomsLeft(V.TARGET, a); const only = k === 3 ? R21 : null;
  const ans = k >= 3 ? [null, null, null, null, null, null] : V.ANSWERS.map((b, i) => (i < a ? b : null));
  return [
    floor('gt-floor'), ...labyrinth('gtm', lit, { only }), ...gates('gtg', ans),
    ...(k === 0 ? mazePlaque('gtp0', [`${V.ROOMS} rooms, six gates`, 'one question a gate'], ['gold', 'chalk']) : []),
    ...(k === 1 ? mazePlaque('gtp1', [`answers: ${V.ANSWERS.slice(0, a).join(' ') || '-'}`, `rooms left: ${V.LEFT[a]}`], ['gold', 'chalk']) : []),
    ...(k === 2 ? mazePlaque('gtp2', [`2⁶ = ${V.ROOMS}`, `log₂ ${V.ROOMS} = ${V.BITS64}`, `${V.ANSWERS.join('')} = room ${V.TARGET}`], ['gold', 'gold', 'chalk']) : []),
    ...(k === 3 ? mazePlaque('gtp3', [`log₂ 21 ≈ ${V.BITS21}`, '2⁴ = 16 < 21 ≤ 32 = 2⁵', `so ${V.Q21} questions`], ['gold', 'chalk', 'gold']) : []),
    ...(k === 4 ? mazePlaque('gtp4', [`${V.ROOMS} × 21 = ${V.BOTH}`, `log₂ ${V.BOTH} ≈ ${V.BITS_BOTH}`, `= ${V.BITS64} + ${V.BITS21}`], ['chalk', 'gold', 'gold']) : []),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('rm', `room ${V.TARGET}`, roomAt(V.TARGET, 0.35), { tone: 'gold', size: 'xs', alpha: k === 2 || k === 4 ? 1 : 0 }),
  lab('brk', 'six bits choose a room, not its meaning', roomAt(4, 0.6), { tone: 'ember', size: 'xs', alpha: k === 5 ? 1 : 0 }),
]; });
const MZ = { x0c: (MZ_BOX.x0 + MZ_BOX.x1) / 2 };

// ================================================ codes =======================================================================
const CODE_V = 0.86; const BITS_V = 0.02;
const codeLine = (id, code) => write(id, V.showCode(code), 0, CODE_V, { h: 0.22, ink: 'gold' });
export const PREFIX_EX = Object.freeze({ A: '0', B: '10', C: '11' }); export const PREFIX_S = '1011';
const spansOf = (code, s) => V.C.parseSpans(code, s);
const codesSet = set('cd', (l) => { const k = shotAt(l); const out = [floor('cd-floor'), ...tapestry('cdt')];
  if (k === 0) out.push(codeLine('cdc0', V.SUFFIX), ...bitCells('cdb0', '0111', BITS_V), write('cdj0', 'B then C: 01 + 11 = 0111', 0, -0.75, { h: 0.2 }));
  if (k === 1) { const sp = spansOf(PREFIX_EX, PREFIX_S)[0]; out.push(codeLine('cdc1', PREFIX_EX), ...bitCells('cdb1', PREFIX_S, BITS_V), ...sp.flatMap((x, i) => bracket(`cdr1${i}`, PREFIX_S.length, x.from, x.to, x.sym, BITS_V - 0.38))); }
  if (k === 2) out.push(codeLine('cdc2', V.SUFFIX), ...bitCells('cdb2', V.SUFFIX.B, BITS_V), ...bracket('cdr2', 2, 0, 1, 'A', BITS_V + 0.38, { dir: 1 }), ...bracket('cdq2', 2, 0, 2, 'B', BITS_V - 0.38));
  if (k === 3) out.push(codeLine('cdc3', V.SUFFIX), ...bitCells('cdb3', V.S1, BITS_V), ...V.PARSE1[0].flatMap((x, i) => bracket(`cdr3${i}`, V.S1.length, x.from, x.to, x.sym, BITS_V - 0.38)));
  if (k === 4) out.push(codeLine('cdc4', V.AMBIG), ...bitCells('cdb4', V.S2, BITS_V), ...V.PARSE2[0].flatMap((x, i) => bracket(`cdr4${i}`, V.S2.length, x.from, x.to, x.sym, BITS_V + 0.38, { dir: 1 })), ...V.PARSE2[1].flatMap((x, i) => bracket(`cdq4${i}`, V.S2.length, x.from, x.to, x.sym, BITS_V - 0.38)));
  if (k === 5) out.push(write('cdk5', `two-way strings, lengths 1 to ${V.AMB_N}:`, 0, 0.7, { h: 0.2, ink: 'chalk' }), write('cdk5a', `A=0 B=01 C=11: ${String(V.AMB1).padStart(4, ' ')}`, 0, 0.2, { h: 0.22, ink: 'gold' }), write('cdk5b', `A=0 B=01 C=10: ${V.AMB2}`, 0, -0.25, { h: 0.22, ink: 'gold' }), write('cdk5c', 'decided by Sardinas–Patterson (1953)', 0, -0.75, { h: 0.18, ink: 'chalk' }));
  return out;
}, (l) => { const k = shotAt(l); return [
  lab('pf', '0 begins 01', onBoard(0.95, BITS_V + 0.45), { tone: 'ember', size: 'xs', alpha: k === 2 ? 1 : 0 }),
]; });

// ================================================ meaning =====================================================================
const MPL = Object.freeze({ x: -0.6, z: -0.6, y: GROUND + 1.0 });
const meaningSet = set('mn', (l) => { const k = shotAt(l, T4);
  return [
    floor('mn-floor'), ...jukebox('mnj'), ...record('mnr'),
    ...(k === 1 ? raised('mnb', MPL.x, [V.BYTE, `ASCII reader: ${V.BYTE_CHAR}`, `adder: ${V.BYTE_NUM}`], { y: MPL.y, z: MPL.z, h: 0.2, inks: ['gold', 'chalk', 'chalk'] }) : []),
  ];
}, (l) => { const k = shotAt(l, T4); return [
  lab('jb', 'the player: built to read grooves', [JB.x, GROUND + JB.h + 0.2, JB.z], { tone: 'gold', size: 'xs', alpha: k === 2 || k === 3 ? 1 : 0 }),
  lab('rc', 'the record: grooves', [REC.x, REC.y + REC.r + 0.2, REC.z], { tone: 'gold', size: 'xs', alpha: k >= 2 ? 1 : 0 }),
]; });

// ================================================ chute =======================================================================
export const fillAt = (l) => clamp01((l - 4.9) / 3.0);
const chuteSet = set('ch', (l) => { const k = shotAt(l); const out = [floor('ch-floor'), ...tapestry('cht')];
  if (k <= 4) {
    out.push(...chute('chc', V.WORDS), ...cups('chu', V.WORDS, k >= 1 ? fillAt(l) : 0), ...cupWords('chw', V.WORDS, { shares: k >= 2 }));
    if (k >= 1) out.push(...sandStreams('chs', V.WORDS));
  } else {
    const blockedSet = new Set(V.CLOGGED);
    out.push(...chute('chk', V.CLOG), ...cups('chv', V.CLOG, 1, { blockedSet }), ...cupWords('chx', V.CLOG, { inks: V.CLOG.map((w) => (blockedSet.has(w) ? 'rust' : 'gold')) }), ...sandStreams('cht', V.CLOG, { blockedSet }));
  }
  return out;
}, (l) => { const k = shotAt(l); const n0 = nodeAt('0'); const n1 = nodeAt('1');
  return [
    lab('l0', '0: left', onBoard(n0.u - 0.35, n0.v + 0.32), { tone: 'gold', size: 'xs', alpha: k === 0 ? 1 : 0 }),
    lab('l1', '1: right', onBoard(n1.u + 0.35, n1.v + 0.32), { tone: 'gold', size: 'xs', alpha: k === 0 ? 1 : 0 }),
    lab('ov', 'no cup lies below another', onBoard(-1.0, 0.95), { tone: 'gold', size: 'xs', alpha: k === 3 ? 1 : 0 }),
    lab('brk', 'not a prefix code: the chute clogs', onBoard(-0.6, -1.0), { tone: 'ember', size: 'xs', alpha: k === 5 ? 1 : 0 }),
  ]; });

// ================================================ converse ====================================================================
const CONVERSE_LINES = ['sort: ℓ₁ ≤ ℓ₂ ≤ … ≤ ℓₙ', 'sᵢ = sum of 2^(−ℓⱼ) for j < i', 'word i: first ℓᵢ binary digits', '  of sᵢ (sᵢ < 1, and every', '  earlier share fits ℓᵢ digits)', 'each later sⱼ ≥ sᵢ + 2^(−ℓᵢ):', '  no later word begins with i'];
export const cupsShownAt = (l) => Math.max(0, Math.min(5, Math.floor((l - 8.7) / 0.6) + 1));
const converseSet = set('cv', (l) => { const k = shotAt(l); const n = k >= 3 ? 5 : k === 2 ? cupsShownAt(l) : 0; const ws = V.WORDS.slice(0, n);
  const out = [floor('cv-floor'), ...tapestry('cvt'), ...chute('cvc', V.WORDS)];
  if (n) out.push(...cups('cvu', ws, 0), ...cupWords('cvw', ws), ...V.GREEDY.slice(0, n).map((g, i) => { const p = nodeAt(g.word); return write(`cvs${i}`, `s=${V.startText(g.start)}`, p.u, p.v - 0.04 - CUP_H - 0.59, { h: 0.17, ink: 'chalk' }); }));
  if (k === 3) out.push(...side('cvm', ['Stated: McMillan, 1956:', 'uniquely decodable codes', 'obey Σ 2^(−ℓ) ≤ 1 too'], ['gold', 'chalk', 'chalk']));
  if (k === 4) out.push(...side('cvo', ['Morse: E = ·   A = ·−', 'E\'s dot begins A\'s,', 'so pauses mark letters'], ['gold', 'chalk', 'chalk']));
  if (k === 5) out.push(...side('cvp', ['Stated: country codes', '1, 7, 33, 44, 49, ...:', 'none begins another'], ['gold', 'chalk', 'chalk']));
  out.push(...slateAt('cv', CONVERSE_LINES, l, T6, [0, 0, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1, 1]));
  return out;
}, () => []);

// ================================================ huffman / optimal ===========================================================
export const DYH = 0.33;
/** The node of a group of symbols in Huffman's tree: the longest prefix their words share. */
export const groupWord = (syms) => { const ws = syms.map((s) => V.HWORDS[s]); let p = ''; while (ws.every((w) => w.length > p.length && w[p.length] === ws[0][p.length])) p += ws[0][p.length]; return p; };
const tie = (id, step) => { const par = nodeAt(groupWord([...step.a.syms, ...step.b.syms]), DYH); const ch = [step.a.syms, step.b.syms].map((g) => nodeAt(groupWord(g), DYH));
  return [
    { id: `${id}-yoke`, kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: ch.map((c) => [onBoard(par.u, par.v, 0.06), onBoard(c.u, c.v, 0.06)]), thick: 0.03, g: 30, float: 'a yoke fixed to the board' },
    write(`${id}-sum`, V.fmt(step.p, 1), par.u, par.v + 0.2, { h: 0.19, ink: 'gold' }),
  ]; };
const weightsOf = (id, words) => V.P.flatMap((p, i) => { const n = nodeAt(V.HWORDS[i], DYH); const H = 0.08 + 0.16 * Math.sqrt(p);
  const H2 = 0.1 + 0.2 * Math.sqrt(p); const vText = n.v - 0.04 - H2 - 0.06 - 0.18;
  return [...weight(`${id}${i}`, V.HWORDS[i], p, { dy: DYH }), write(`${id}${i}-p`, String(p), n.u, vText, { h: 0.17, ink: 'gold' }), ...(words ? [write(`${id}${i}-c`, V.HWORDS[i], n.u, vText - 0.22, { h: 0.17, ink: 'chalk' })] : [])]; });
export const tiesAt = (l) => Math.max(0, Math.min(4, shotAt(l)));
const HUFF_LINES = ['0.4·2 + 0.2·2 + 0.2·2', '  + 0.1·3 + 0.1·3', '= 0.8 + 0.4 + 0.4 + 0.3 + 0.3', `= ${V.AVG} bits`, `Kraft: ¼+¼+¼+⅛+⅛ = ${V.KRAFT}`];
const huffmanSet = set('hf', (l) => { const k = shotAt(l); const n = tiesAt(l);
  return [floor('hf-floor'), ...tapestry('hft'), ...weightsOf('hfw', k >= 4), ...V.STEPS.steps.slice(0, n).flatMap((s, i) => tie(`hfy${i}`, s)),
    ...slateAt('hf', HUFF_LINES, l, T6, [5, 5, 5, 5, 5], [5, 5, 5, 5, 5])];
}, (l) => { const k = shotAt(l); return [
  lab('lt', 'lightest first', onBoard(1.1, 0.75), { tone: 'gold', size: 'xs', alpha: k >= 1 && k <= 3 ? 1 : 0 }),
]; });
const OPT_LINES = ['1. a lighter symbol is never', '   shorter (else swap: no worse)', '2. a best tree is full, so the', '   deepest pair are siblings', '3. merge x, y into z = x + y:', '   L = L(merged) + p(x) + p(y)', '4. Huffman merges so: induction'];
const optimalSet = set('op', (l) => { const k = shotAt(l, T4);
  const out = [floor('op-floor'), ...tapestry('opt'), ...weightsOf('opw', true), ...V.STEPS.steps.flatMap((s, i) => tie(`opy${i}`, s))];
  if (k === 2) out.push(...side('ops', ['our search, lengths 1-6,', 'all lists with Σ ≤ 1:', `least average ${V.BEST}`, `${V.OPT.sets.length} lists reach it`], ['chalk', 'chalk', 'gold', 'gold']));
  if (k === 3) out.push(...side('opq', [`ties: ${V.ALT.join(',')}`, `  or ${V.LENGTHS.join(',')}:`, `average ${V.AVG} either way`], ['gold', 'gold', 'chalk']));
  out.push(...slateAt('op', OPT_LINES, l, T4, [0, 0, 0, 0, 1, 1, 1], [0, 0, 0, 0, 1, 1, 1]));
  return out;
}, () => []);

// ================================================ floor =======================================================================
const floorSet = set('fl', (l) => { const k = shotAt(l, T5);
  return [floor('fl-floor'), ...tapestry('flt'), ...chute('flc', V.HWORDS), ...cups('flu', V.HWORDS, 1), ...cupWords('flw', V.HWORDS), ...gauge('flg'),
    ...mark('flh', V.H, `H = ${V.HS}`, { ledge: true, dy: -0.17 }),
    ...(k >= 2 ? [...mark('fls', Number(V.SHANNON_AVG), `⌈−log₂ p⌉ ${V.SHANNON_AVG}`, { ink: 'chalk', material: 'iron', dy: -0.06 }), ...mark('flc1', V.H + 1, `H+1 = ${V.H1}`, { ink: 'chalk', ledge: true, dy: 0.06 })] : []),
    ...(k >= 3 ? mark('flm', V.HUFF.average, `Huffman ${V.AVG}`, { dy: 0.05 }) : []),
  ];
}, (l) => { const k = shotAt(l, T5); return [
  lab('fh', 'no prefix code averages below H', [GROD + 1.1, gaugeY(0.45), GA.z + 0.1], { tone: 'gold', size: 'xs', alpha: k === 1 ? 1 : 0 }),
  lab('fr', 'redundancy: the gap above the floor', [GROD + 1.1, gaugeY(0.45), GA.z + 0.1], { tone: 'gold', size: 'xs', alpha: k === 4 ? 1 : 0 }),
]; });

// ================================================ errors ======================================================================
/** A row of beads on the board at height v, gold for 1 and smoked for 0, red rings round `flipped` (1-based). */
export function rowBeads(id, word, v, o = {}) {
  const n = word.length; const at = (i) => onBoard(cellU(n, i), v, 0.08); const one = []; const zero = [];
  word.forEach((b, i) => (b ? one : zero).push(at(i)));
  return [
    ...(one.length ? [{ id: `${id}-one`, kind: 'spheres', material: 'glass', channel: 2, tint: '#f2c75c', points: one, radius: 0.12, g: 30 + 8 * one.length, float: 'beads set in the board' }] : []),
    ...(zero.length ? [{ id: `${id}-zero`, kind: 'spheres', material: 'glass', channel: 2, tint: SMOKE, points: zero, radius: 0.12, g: 30 + 8 * zero.length, float: 'beads set in the board' }] : []),
    ...(o.frames ?? []).map((i) => { const p = at(i); const h = CELL * 0.42; return { id: `${id}-fr${i}`, kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: [[[p[0] - h, p[1] - h, p[2] - 0.06], [p[0] + h, p[1] - h, p[2] - 0.06], [p[0] + h, p[1] + h, p[2] - 0.06], [p[0] - h, p[1] + h, p[2] - 0.06], [p[0] - h, p[1] - h, p[2] - 0.06]]], thick: 0.016, g: 20, float: 'a frame drawn on the board' }; }),
    ...(o.flipped ?? []).map((i) => ({ id: `${id}-flip${i}`, kind: 'ring', material: 'iron', channel: 3, tint: '#b8402a', pos: at(i - 1), radius: 0.17, thick: 0.014, g: 16, float: 'a red ring round a flipped bead' })),
  ];
}
const ones = (w) => w.reduce((a, b) => a + b, 0);
export const FLIP_T = 17.0;
const errorsSet = set('er', (l) => { const k = shotAt(l); const out = [floor('er-floor'), ...tapestry('ert')];
  if (k <= 1) {
    const w = k === 0 ? (l < 1.9 ? V.PARITY_WORD : V.PAR1) : V.PAR2; const fl = k === 0 ? (l < 1.9 ? [] : [2]) : [2, 4];
    out.push(...rowBeads('erp', w, 0.3, { flipped: fl }), write('erd', 'data 1 0 1 1, parity 1', 0, 0.9, { h: 0.2, ink: 'chalk' }), write('erc', `1s: ${ones(w)}, ${ones(w) % 2 ? 'odd: an error' : 'even: looks fine'}`, 0, -0.45, { h: 0.22, ink: ones(w) % 2 ? 'rust' : 'gold' }));
  } else if (k === 2) {
    out.push(...rowBeads('era', V.DIST_A, 0.45, { frames: V.DIFFER }), ...rowBeads('erb', V.DIST_B, -0.2, { frames: V.DIFFER }), write('erx', `${V.DIST_A.join('')} vs ${V.DIST_B.join('')}: distance ${V.DIST}`, 0, -0.85, { h: 0.2, ink: 'gold' }));
  } else {
    const flipped = k === 4 && l >= FLIP_T; const w = flipped ? V.RECEIVED : V.CODE; const ring = flipped ? V.RING1 : [];
    out.push(...rings('err', { lit: ring }), ...beads('erv', w, { flipped: flipped ? [V.FLIP] : [] }), ...bells('erl', ring));
    if (k === 5) out.push(...side('ers', [`16 words × 7 flips = ${V.SINGLES.total}`, `corrected: ${V.SINGLES.corrected} of ${V.SINGLES.total}`, `two flips: ${V.DOUBLES.total} cases,`, `${V.DOUBLES.miscorrected} miscorrected`], ['chalk', 'gold', 'chalk', 'rust']));
  }
  return out;
}, (l) => { const k = shotAt(l); return [
  lab('ck', `checks ${V.RING1.join(' + ')} = bead ${V.SYND1}`, onBoard(0, 1.0), { tone: 'gold', size: 'xs', alpha: k === 4 && l >= FLIP_T ? 1 : 0 }),
]; });

// ================================================ press =======================================================================
const FX = -2.4; const SX = -0.05;
const BERRY_LINES = ['suppose a program computes K', 'P(N): print the first x', '      with K(x) > N', '|P(N)| ≤ c + log₂ N + 1 < N', '  (for large N)', 'so N < K(x) ≤ |P(N)| < N:', 'no program computes K'];
const pressSet = set('ps', (l) => { const k = shotAt(l);
  const out = [floor('ps-floor'), ...press('psp')];
  if (k === 0) out.push(...forme('psf0', FX, ['repeat 1,000,000 times:', 'print 0'], { inks: ['gold', 'gold'], h: 0.17 }), ...sheet('pss0', SX, ['000000…000', '(a million 0s)'], { inks: ['rust', 'chalk'] }));
  if (k === 1) out.push(...forme('psf1', FX, ['print "0110100111…"', '(as long as x, plus c)'], { inks: ['gold', 'chalk'] }));
  if (k === 2) out.push(...forme('psf2', FX, ['interpreter for V', '+ V\'s program for x'], { inks: ['gold', 'chalk'] }), ...side('psi', ['K on U ≤ K on V + c', 'c: the interpreter,', 'the same for every x'], ['gold', 'chalk', 'chalk']));
  if (k === 3) out.push(...forme('psf3', FX, ['programs shorter than n:', '1 + 2 + … + 2ⁿ⁻¹ = 2ⁿ − 1', 'strings of length n: 2ⁿ'], { inks: ['chalk', 'gold', 'gold'] }));
  if (k === 4) out.push(...forme('psf4', FX, [`length 20: ${V.BOUND20.strings.toLocaleString('en-US')} strings`, `programs under 10 bits: ${V.BOUND20.shorterPrograms}`, `share ≤ ${V.FRACTION20} < 0.001`], { inks: ['chalk', 'gold', 'gold'] }));
  out.push(...slateAt('ps', BERRY_LINES, l, T6, [5, 5, 5, 5, 5, 5, 5], [5, 5, 5, 5, 5, 5, 5]));
  return out;
}, (l) => { const k = shotAt(l); return [
  lab('fm', 'the forme: a program', [FX, GROUND + 1.9, -0.1], { tone: 'gold', size: 'xs', alpha: k === 0 ? win(l, TITLE_GONE, TITLE_GONE + 0.6) : k === 1 ? 1 : 0 }),
  lab('brk', 'no press finds its own shortest forme', [2.95, 1.45, -0.2], { tone: 'ember', size: 'xs', alpha: k === 5 ? 1 : 0 }),
]; });

// ================================================ return ======================================================================
const returnSet = set('rt', (l) => { const k = shotAt(l, T4);
  return [floor('rt-floor'), ...tapestry('rtt'), ...chute('rtc', V.WORDS), ...cups('rtu', V.WORDS, 1), ...cupWords('rtw', V.WORDS), ...sandStreams('rts', V.WORDS),
    ...(k >= 1 && k <= 2 ? side(`rtg${k}`, k === 1 ? ['codons: 3 bases each,', 'cut by the reading frame'] : ['64 codons: 6 bits', `21 meanings: ${V.BITS21} bits`], ['gold', 'chalk']) : [])];
}, () => []);

// ================================================ hold (the chute) ============================================================
import { HOLD } from './gf25-hold.js';
const holdSet = set('ho', () => HOLD.layout(HOLD.start, HOLD.start, 1, 0), (l) => HOLD.labels(HOLD.start, HOLD.start, 1, 0).map((x) => ({ ...x, alpha: win(l, 0.6, 1.2) })));

export const SETS1 = Object.freeze({ gates: gatesSet, codes: codesSet, meaning: meaningSet, chute: chuteSet, converse: converseSet, huffman: huffmanSet, optimal: optimalSet, hold: holdSet, floor: floorSet, errors: errorsSet, press: pressSet, return: returnSet });
