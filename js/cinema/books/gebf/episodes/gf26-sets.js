/**
 * Film gf26 (book gebf): its scenes as sets for the shared dive kit. Every tooth and letter of the zippers is a strand computed by
 * genetic.js; every card the loom reads and every thread it hangs is translate's own reading; every bracket is a codon of
 * codon.frames; every jar's tint is the standard code's amino acid; every knock is codon.substitutions; every bar is our seeded
 * count; every number on a plaque or the slate comes from ./gf26-values.js.
 */
import { set, lab, win, clamp01, floor, GROUND, txt, raised, tapestry, TAP, SIGN_Y, onBoard, write, range,
  zipper, clamp, cards, head, cloth, CARD, message, frameMarks, letterRing, MSG, letterU,
  rack, jars, jarRing, jarFrames, jarAt, dim, SPICE, RED, GREEN, RACK_TOP, RK, histogramBars, countU, HG, OVER, over, overRack, KIND_TINT, spiceOf, loom, wovenAt, cardBits, LM, LX, strandBeads, beadU } from './gf26-kit.js';
import { shotAt, slateAt } from './gf24-sets.js';
import { T6, T5, T4, T3 } from './gf26-play.js';
import * as V from './gf26-values.js';

export { shotAt, slateAt, OVER, over, overRack, KIND_TINT };
const { CODE } = V.G;
const bits = (b) => [...b];

// ================================================ zipper ======================================================================
const ZIP_LINES = ['rc(s) = reverse(comp(s))', 'comp(comp(s)) = s: A↔T, C↔G', 'reverse(reverse(s)) = s', 'comp works base by base, so it', '  commutes with reverse:', 'rc(rc(s)) = s, for every s'];
export const zipperSet = set('zp', (l) => { const k = shotAt(l);
  const top = V.STRAND; const bot = k === 0 ? ' '.repeat(top.length) : V.COMP;
  const out = [floor('zp-floor'), ...tapestry('zpt'), ...zipper('zpz', top, bot, 0.05, { bottomLetters: k > 0 })];
  if (k === 2) out.push(...over('zpp2', ['partner, read 5′ to 3′:', `reverse of ${V.COMP} = ${V.RC}`], ['chalk', 'gold']));
  if (k === 3) out.push(...over('zpp3', [`complement: ${V.COMP}`, `reversed:   ${V.RC}`], ['chalk', 'gold']));
  if (k === 5) out.push(...over('zpp5', ['four letters: at most 2 bits', 'the partner is fixed: 0 bits'], ['gold', 'chalk']));
  out.push(...slateAt('zp', ZIP_LINES, l, T6, [4, 4, 4, 4, 4, 4], [4, 4, 4, 4, 4, 4]));
  return out;
}, (l) => { const k = shotAt(l); return [
  lab('zpr', 'long: A, G; short: T, C', onBoard(0, 0.85), { tone: 'gold', size: 'xs', alpha: k === 1 ? 1 : 0 }),
]; });

// ================================================ copy ========================================================================
/** How far the zipper has opened (0..1) and how many new teeth each half has (0..8) at local time l of the copy scene. */
export const openAt = (l) => clamp01((l - 0.9) / 1.0);
export const newTeethAt = (l) => Math.max(0, Math.min(V.STRAND.length, Math.floor((l - 2.0) / 0.22) + 1));
const partial = (seq, n) => seq.slice(0, n) + ' '.repeat(seq.length - n);
export const ZA = 0.56; export const ZB = -0.55;
export const copySet = set('cp', (l) => { const k = shotAt(l); const out = [floor('cp-floor'), ...tapestry('cpt')];
  const [a, b] = V.COPIES; const n = k === 0 ? newTeethAt(l) : V.STRAND.length;
  if (k === 0 && l < 2.0) {
    const u = openAt(l);
    out.push(...zipper('cpz', a.top, b.bottom, 0.05, { open: 0.25 * u, ends: false }));
  } else {
    const isNew = (from) => bits(V.STRAND).map((_, i) => i < from);
    out.push(...zipper('cpa', a.top, partial(a.bottom, n), ZA, { bottom: isNew(n), ends: false, inkBot: 'chalk' }),
      ...zipper('cpb', partial(b.top, n), b.bottom, ZB, { top: isNew(n), ends: false, inkTop: 'chalk', inkBot: 'gold' }));
  }
  if (k === 1) out.push(...over('cpp1', ['dark teeth: old', 'bright teeth: new'], ['chalk', 'gold']));
  if (k === 2) out.push(...over('cpp2', ['our model, generation 2:', `semi-conservative: ${V.frac(V.MS2.semi.hybrid)} hybrid, ${V.frac(V.MS2.semi.light)} light`, `conservative: ${V.frac(V.MS2.conservative.heavy)} heavy, ${V.frac(V.MS2.conservative.light)} light`], ['chalk', 'gold', 'gold']));
  if (k === 3) out.push(...over('cpp3', ['Stated: Meselson, Stahl, 1958:', 'generation 1: one hybrid band,', 'so copying is not conservative'], ['gold', 'chalk', 'chalk']));
  if (k === 4) out.push(clamp('cpc', -1.9, 0.03));
  if (k === 5) out.push(...over('cpp5', ['Stated: laboratories have', 'added synthetic base pairs:', 'four letters are not forced'], ['gold', 'chalk', 'chalk']));
  return out;
}, (l) => { const k = shotAt(l); return [
  lab('cpn', 'enzymes: not shown', onBoard(-1.9, -0.5), { tone: 'ember', size: 'xs', phone: false, alpha: k === 4 ? 1 : 0 }),
]; });

// ================================================ loom ========================================================================
export const T_V = 0.65; export const M_V = 0.05;
/** A row's name on its own line, left of its first card. */
export const tagU = (w, n = 8) => -((n - 1) / 2) * CARD.pitch - CARD.pitch / 2 - 0.12 - (0.6 * 0.17 * w.length) / 2;
/** Message cards placed during the first caption (one every 0.35 s from 1.2 s). */
export const placedAt = (l) => Math.max(0, Math.min(V.MRNA.length, Math.floor((l - 1.2) / 0.35) + 1));
/** The codon the head stands on (0-based from the start) and how many threads hang, at local time l. */
export function readAt(l) {
  const k = shotAt(l);
  if (k <= 2) return { codon: 0, threads: 0 };
  if (k === 3) { const c = Math.max(0, Math.min(2, Math.floor((l - 13.0) / 1.0))); return { codon: c, threads: c + 1 }; }
  return { codon: V.READ.codons.length - 1, threads: V.READ.aminos.length };
}
const MSGN = V.MESSAGE.length;
export const loomSet = set('lm', (l) => { const k = shotAt(l); const out = [floor('lm-floor'), ...tapestry('lmt')];
  if (k <= 1) {
    out.push(...cards('lmk', V.TEMPLATE, { v: T_V }), write('lmk-tag', 'template', tagU('template'), T_V, { h: 0.17, ink: 'chalk' }));
    const n = k === 0 ? placedAt(l) : V.MRNA.length;
    if (n) out.push(...cards('lmm', V.MRNA.slice(0, n), { v: M_V }), write('lmm-tag', 'message', tagU('message'), M_V, { h: 0.17, ink: 'chalk' }));
    if (k === 1) out.push(...cards('lmc', V.STRAND, { v: -0.65 }), write('lmc-tag', 'coding', tagU('coding'), -0.65, { h: 0.17, ink: 'chalk' }));
    return out;
  }
  const r = readAt(l); const lifted = k >= 4; const tail = range(MSGN).filter((i) => i >= V.READ.start + 3 * V.READ.codons.length || i < V.READ.start);
  out.push(...cards('lmr', V.MESSAGE, { dim: k >= 4 ? tail : [] }), head('lmh', MSGN, V.READ.start + 3 * r.codon, { v: CARD.v + (lifted ? 0.16 : 0) }));
  out.push(...cloth('lmw', V.READ.aminos.slice(0, r.threads)));
  return out;
}, (l) => { const k = shotAt(l); return [
  lab('lms', 'first AUG', onBoard(-1.35, CARD.v + 0.36), { tone: 'gold', size: 'xs', alpha: k === 2 ? 1 : 0 }),
  lab('lmp', 'stop: nothing joins', onBoard(0.35, CARD.v + 0.4), { tone: 'ember', size: 'xs', alpha: k === 4 ? 1 : 0 }),
  lab('brk', 'a cloth is a flat line; a protein folds', onBoard(0, 0.15), { tone: 'ember', size: 'xs', alpha: k === 5 ? 1 : 0 }),
]; });

// ================================================ frames ======================================================================
const FN = V.FRAME_MSG.length; export const ROWS = Object.freeze([0.18, -0.28, -0.74]);
/** How many frames are bracketed during the first caption (one more every 0.8 s from 1.0 s). */
export const framesShownAt = (l) => Math.max(1, Math.min(3, Math.floor((l - 1.0) / 0.8) + 1));
export const framesSet = set('fm', (l) => { const k = shotAt(l); const out = [floor('fm-floor'), ...tapestry('fmt')];
  if (k <= 3) {
    out.push(message('fmm', V.FRAME_MSG));
    const shown = k === 0 ? range(framesShownAt(l)) : k === 1 ? [0] : k === 2 ? [1] : [0, 1, 2];
    for (const f of shown) out.push(...frameMarks(`fmf${f}`, FN, f, V.FRAMES[f], ROWS[f], { ink: 'gold' }));
    if (k === 3) out.push(...over('fmp3', ['the other strand, 5′ to 3′:', V.G.reverseComplement(V.FRAME_MSG.replace(/U/g, 'T')).replace(/T/g, 'U'), `3 + 3 = ${V.SIX} frames`], ['chalk', 'gold', 'gold']));
  } else {
    const sh = V.SHIFT; const n = sh.after.length;
    out.push(message('fms', sh.after), letterRing('fmi', n, V.INS_AT, MSG.v), ...frameMarks('fmg', n, 0, sh.then.codons.map((c) => ({ codon: c, amino: CODE[c] })), ROWS[0]));
    if (k === 4) out.push(...over('fmp4', [`before: ${V.SHIFT.before.aminos.join(' ')}`, `after:  ${V.SHIFT.then.aminos.join(' ')}`], ['chalk', 'gold']));
    if (k === 5) out.push(...over('fmp5', ['Stated, 1961 (Crick, Brenner):', 'one or two shifts: broken', 'three: often restored'], ['gold', 'chalk', 'chalk']));
  }
  return out;
}, () => []);

// ================================================ dogma =======================================================================
export const NODE = Object.freeze({ DNA: [-1.55, 0.72], RNA: [-0.05, 0.72], protein: [1.35, 0.72] });
const HALF = (w) => 0.6 * 0.26 * w.length / 2 + 0.1;
const arrow = (a, b, dv) => { const [ua, va] = NODE[a]; const [ub] = NODE[b]; const s = Math.sign(ub - ua) || 1; const u0 = ua + s * HALF(a); const u1 = ub - s * HALF(b); const v = va + dv;
  return [[onBoard(u0, v, 0.06), onBoard(u1, v, 0.06)], [onBoard(u1 - s * 0.12, v + 0.08, 0.06), onBoard(u1, v, 0.06), onBoard(u1 - s * 0.12, v - 0.08, 0.06)]]; };
const loop = (a) => { const [u, v] = NODE[a]; return range(13).map((j) => { const t = Math.PI * (0.15 + 0.7 * (j / 12)); return onBoard(u + 0.3 * Math.cos(Math.PI - t + Math.PI), v + 0.22 + 0.22 * Math.sin(t), 0.06); }); };
export const MSG_ROWS = Object.freeze(range(4).map((i) => `${V.SYNONYMS[2 * i].match(/.../g).join(' ')}    ${V.SYNONYMS[2 * i + 1].match(/.../g).join(' ')}`));
export const dogmaSet = set('dg', (l) => { const k = shotAt(l, T4); const out = [floor('dg-floor'), ...tapestry('dgt')];
  for (const [w, [u, v]] of Object.entries(NODE)) out.push(write(`dgw-${w}`, w, u, v, { h: 0.26, ink: 'gold' }));
  const cross = ([u, v]) => [[onBoard(u - 0.1, v - 0.1, 0.07), onBoard(u + 0.1, v + 0.1, 0.07)], [onBoard(u - 0.1, v + 0.1, 0.07), onBoard(u + 0.1, v - 0.1, 0.07)]];
  out.push({ id: 'dgx-back', kind: 'tubes', material: 'iron', channel: 3, tint: RED, straight: true, paths: [...arrow('protein', 'RNA', -0.2), ...cross([(NODE.RNA[0] + HALF('RNA') + NODE.protein[0] - HALF('protein')) / 2, 0.52])], thick: 0.022, g: 60, float: 'arrows drawn on the board' });
  if (k >= 1) out.push({ id: 'dgf-fwd', kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: [...arrow('DNA', 'RNA', 0.06), ...arrow('RNA', 'protein', 0.06), ...arrow('RNA', 'DNA', -0.2)], thick: 0.022, g: 80, float: 'arrows drawn on the board' },
    { id: 'dgl-loop', kind: 'tubes', material: 'brass', channel: 3, paths: [loop('DNA'), loop('RNA')], thick: 0.02, g: 60, float: 'arrows drawn on the board' });
  if (k >= 2) out.push(write('dgm-h', `${V.READ.aminos.join(' ')} could be read from:`, 0, 0.08, { h: 0.18, ink: 'chalk' }), ...MSG_ROWS.map((r, i) => write(`dgm-${i}`, r, 0, -0.22 - 0.23 * i, { h: 0.17, ink: 'gold' })));
  if (k === 3) out.push(...over('dgp3', ['Stated: prions pass on', 'a shape; epigenetic marks', 'a state of activity'], ['gold', 'chalk', 'chalk']));
  return out;
}, (l) => { const k = shotAt(l, T4); return [
  lab('dgr', 'reverse transcription', onBoard(-0.8, 0.3), { tone: 'gold', size: 'xs', alpha: k === 1 ? 1 : 0 }),
]; });

// ================================================ rack ========================================================================
const RACK_LINES = ['two letters: 4² = 16 < 21', 'three letters: 4³ = 64 ≥ 21', '6: Leu Ser Arg', '4: Val Pro Thr Ala Gly', '3: Ile    2: nine more    1: Met Trp', V.SUM_TEXT];
const keep = (pred) => (c) => (pred(c) ? spiceOf(c) : dim(spiceOf(c)));
export const ONE_BLOCK = new Set(V.FAMILIES.one);
export const rackSet = set('rk', (l) => { const k = shotAt(l);
  const tint = k === 2 ? keep((c) => [...V.BY[6], ...V.BY[1]].includes(CODE[c])) : k === 4 ? keep((c) => CODE[c] === 'Stop') : k === 5 ? keep((c) => ONE_BLOCK.has(CODE[c])) : undefined;
  const out = [floor('rk-floor'), ...rack('rkr'), ...jars('rkj', tint)];
  if (k === 2) out.push(...overRack('rkp2', [`${V.BY[6].join(', ')}: 6 jars each`, `${V.BY[1].join(', ')}: 1 jar each`], ['gold', 'gold']));
  if (k === 4) out.push(...overRack('rkp4', [`stops: ${V.STOPS.join(', ')}`, `${V.SENSE} + ${V.STOPS.length} = ${V.LEN.triples}`], ['gold', 'chalk']));
  if (k === 5) out.push(...overRack('rkp5', [`${V.FAMILIES.one.length} of 20 in one block of four`, `spread: ${V.FAMILIES.spread.join(', ')}`], ['gold', 'chalk']));
  out.push(...slateAt('rk', RACK_LINES, l, T6, [0, 0, 3, 3, 3, 3], [0, 0, 3, 3, 3, 3]));
  return out;
}, () => []);

// ================================================ knocks ======================================================================
/** How many of the jar's nine knocks have landed at local time l of the knocks scene (one every 0.3 s from 1.0 s). */
/** The jar knocked while each caption plays: CUA (no stop among its knocks), UAU while the stops are counted (two of its knocks make
 *  a stop), CUA again for the first and second letters, GUU while the third letter is spoken (all three of its third-letter knocks keep Val; its jar is neither red, green nor amber, the colours of a knock). */
export const JARS = Object.freeze(['CUA', 'CUA', 'UAU', 'CUA', 'GUU', 'GUU']);
export const jarAtCaption = (l) => JARS[shotAt(l)];
/** How many of the jar's nine knocks have landed at local time l (one every 0.3 s from 1.0 s into caption 0, every 0.2 s from 0.3 s into caption 2). */
export const knockedAt = (l) => { const k = shotAt(l); const t0 = k === 0 ? 1.0 : k === 2 ? T6[2] + 0.3 : null; const dt = k === 2 ? 0.2 : 0.3; return t0 === null ? 9 : Math.max(0, Math.min(9, Math.floor((l - t0) / dt) + 1)); };
/** Jars tinted for the knocks of `codon`: the jar itself in its spice, its first n knocks by outcome, the rest dimmed. */
export function knockTints(codon, n, onlyPos = null) {
  const subs = V.K.knock(codon).subs.slice(0, n).filter((s) => onlyPos === null || onlyPos.includes(s.position + 1));
  const by = new Map(subs.map((s) => [s.codon, KIND_TINT[s.kind]]));
  return (c) => (c === codon ? spiceOf(c) : by.get(c) ?? dim(spiceOf(c), 0.3));
}
const posOf = (codon, p) => V.K.knock(codon).subs.filter((s) => s.position + 1 === p).map((s) => s.codon);
export const knocksSet = set('kn', (l) => { const k = shotAt(l); void lab;
  const pos = k === 3 ? [1, 2] : k === 4 ? [3] : null;
  const jar = JARS[k]; const kn = V.K.knock(jar);
  const out = [floor('kn-floor'), ...rack('knr'), ...jars('knj', knockTints(jar, knockedAt(l), pos)), jarRing('knc', jar)];
  if (k === 3) out.push(jarFrames('knf', [...posOf(jar, 1), ...posOf(jar, 2)]));
  if (k === 4) out.push(jarFrames('knf', posOf(jar, 3)));
  if (k === 0) out.push(...overRack('knp0', [`${jar} (${CODE[jar]}): ${kn.synonymous} keep, ${kn.missense} change, ${kn.nonsense} stop`, 'green keeps, amber changes, red stops'], ['gold', 'chalk']));
  if (k === 1) out.push(...overRack('knp1', [`all ${V.TALLY.all} knocks: ${V.TALLY.synonymous} keep`, `share ${V.SHARE}`], ['gold', 'chalk']));
  if (k === 2) out.push(...overRack('knp2', [`${jar} (${CODE[jar]}): ${kn.nonsense} of its knocks stop`, `all: ${V.TALLY.nonsense} stop, ${V.TALLY.missense} change`], ['gold', 'gold']));
  if (k === 3) out.push(...overRack('knp3', [`first letter: ${V.POS[0].synonymous} of ${V.POS[0].total} keep`, `second letter: ${V.POS[1].synonymous} of ${V.POS[1].total}`], ['gold', 'gold']));
  if (k === 4) out.push(...overRack('knp4', [`third letter: ${V.POS[2].synonymous} of ${V.POS[2].total} keep`, 'its knocks stay in the block'], ['gold', 'chalk']));
  if (k === 5) out.push(...overRack('knp5', ['Stated: wobble (Crick, 1966):', 'some tRNAs read several codons'], ['gold', 'chalk']));
  return out;
}, (l) => { const k = shotAt(l); return [
]; });

// ================================================ random ======================================================================
/** How much of the histogram has risen (0..1) at local time l. */
export const riseAt = (l) => (shotAt(l, T5) < 1 ? 0 : clamp01((l - 4.9) / 1.4));
export const randomSet = set('rn', (l) => { const k = shotAt(l, T5); const out = [floor('rn-floor'), ...tapestry('rnt')];
  if (k === 0) out.push(write('rn0a', 'one seeded shuffle of the table:', 0, 0.45, { h: 0.2, ink: 'chalk' }), write('rn0b', `${V.SAMPLE_SYN} of ${V.TALLY.all} knocks keep the spice`, 0, 0.0, { h: 0.2, ink: 'gold' }), write('rn0c', `the real table: ${V.TALLY.synonymous}`, 0, -0.45, { h: 0.24, ink: 'gold' }));
  else {
    const u = riseAt(l); out.push(...histogramBars('rnh', V.HIST.map((n) => n * (k === 1 ? u : 1)), V.BIN));
    out.push(write('rnx0', '0', countU(0), HG.v0 - 0.2, { h: 0.17 }), write('rnx1', '50', countU(50), HG.v0 - 0.2, { h: 0.17 }), write('rnx2', '100', countU(100), HG.v0 - 0.2, { h: 0.17 }),
      write('rnt0', `synonymous knocks in ${V.TABLES} shuffles`, 0, 0.95, { h: 0.18, ink: 'chalk' }), write('rnt1', `mean share ${V.MEAN}`, -0.9, 0.62, { h: 0.2, ink: 'gold' }));
    if (k >= 2) out.push({ id: 'rng-rod', kind: 'tubes', material: 'brass', channel: 3, tint: '#f2c75c', straight: true, paths: [[onBoard(countU(V.TALLY.synonymous), HG.v0, 0.06), onBoard(countU(V.TALLY.synonymous), 0.48, 0.06)]], thick: 0.035, g: 40, float: 'a rod set in the board' },
      write('rng-t', `real ${V.TALLY.synonymous}`, countU(V.TALLY.synonymous) - 0.2, 0.62, { h: 0.2, ink: 'gold' }), write('rng-m', `highest shuffle ${V.RMAX}`, countU(V.RMAX) + 0.2, 0.36, { h: 0.17, ink: 'chalk' }));
    if (k === 3) out.push(...over('rnp3', ['Stated: Crick, 1968, frozen', 'accident: reassigning a codon', 'alters every protein using it'], ['gold', 'chalk', 'chalk']));
    if (k === 4) out.push(...over('rnp4', ['Stated: Freeland, Hurst 1998:', 'by their measure, one random', 'table per million did better'], ['gold', 'chalk', 'chalk']));
  }
  return out;
}, (l) => { const k = shotAt(l, T5); return [
  lab('brk', 'our seeded comparison, not evolution\'s history', onBoard(0, -1.05), { tone: 'ember', size: 'xs', alpha: k === 2 ? 1 : 0 }),
  lab('brk2', 'chance or selection: debated', onBoard(0, -1.05), { tone: 'ember', size: 'xs', alpha: k === 4 ? 1 : 0 }),
]; });

// ================================================ return ======================================================================
/** The copying loom weaves its cloth during the first caption; the strand and its tool stand on the board during the second. */
export const returnSet = set('rt', (l) => { const k = shotAt(l, T4); const out = [floor('rt-floor')];
  if (k === 0) return [...out, ...loom('rtl', wovenAt(l), cardBits(V.STRAND))];
  if (k === 1) {
    const n = V.TYPO_STR.length;
    return [...out, ...tapestry('rtt'), ...strandBeads('rts', [...V.TYPO_STR], 0.45),
      { id: 'rtk-tool', kind: 'ring', material: 'brass', channel: 3, pos: onBoard(beadU(n, V.TYPO_STR.indexOf(V.TYPO.runs[0].binds)), 0.45, 0.12), radius: 0.13, thick: 0.022, g: 30, float: 'the tool riding on the strand' },
      write('rtq', `tool: ${V.TYPO.runs[0].enzyme.join(' ')}`, 0, -0.2, { h: 0.18, ink: 'gold' }), write('rtw', `leaves ${V.TYPO.runs[0].strands.join(' and ')}`, 0, -0.6, { h: 0.18, ink: 'chalk' })];
  }
  return [...out, ...rack('rtr'), ...jars('rtj')];
}, (l) => { const k = shotAt(l, T4); return [
  lab('rtd', 'the description', [LX, LM.top - 0.15, LM.z + 0.1], { tone: 'gold', size: 'xs', alpha: k === 0 ? 1 : 0 }),
  lab('rtr', 'read once: the cloth woven', [LX, 0.3, LM.z + 0.1], { tone: 'gold', size: 'xs', alpha: k === 0 && wovenAt(l) >= 3 ? 1 : 0 }),
  lab('rtc', 'copied once: its holes', [LX, -0.08, LM.z + 0.1], { tone: 'gold', size: 'xs', alpha: k === 0 && wovenAt(l) >= 10 ? 1 : 0 }),
]; });

// ================================================ hold (the rack) =============================================================
import { HOLD } from './gf26-hold.js';
const holdSet = set('ho', () => HOLD.layout(HOLD.start, HOLD.start, 1, 0), () => []);

export const SETS1 = Object.freeze({ zipper: zipperSet, copy: copySet, loom: loomSet, frames: framesSet, dogma: dogmaSet, rack: rackSet, hold: holdSet, knocks: knocksSet, random: randomSet, return: returnSet });
export { letterU, txt, win, GROUND };
