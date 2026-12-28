/**
 * Film gf17 (book gebf): the first seven scenes as sets for the shared dive kit (regress, press, markers, sentence, smn,
 * kleene, toy). Every text and count is computed (./gf17-values.js): the attempts by gf17-cinema.attempt, the program by
 * kleene.quineCheck, the stages by quine.construction, the toy programs by kleene.fixedPoint and kleene.run.
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, kerb, plaque, range, mirrors, MIR, press, PRESS, textBoard, inkLines, card, lamps, strip, ICE } from './gf17-kit.js';
import * as V from './gf17-values.js';
import { T6 } from './gf17-play.js';

export const shotAt = (l, times = T6) => Math.max(0, times.filter((t) => l >= t).length - 1);
const slate = (id, lines, l, froms, lights, n = 6) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, T6.slice(0, n), lights) });

// ================================================ regress ==============================================================
/** The depth of the attempt shown at each caption: 1, 2, then the deepest drawn. */
export const REGRESS_DEPTH = Object.freeze([1, 2, V.REGRESS.length, V.REGRESS.length]);
const RGL = ['quine: its output is its own text', 'print("…"): the dots hold all', 'each copy needs a copy inside', 'no text is a proper part of itself'];
const regress = set('rg', (l) => {
  const d = REGRESS_DEPTH[shotAt(l)]; const r = V.REGRESS[d - 1];
  return [
    floor('rg-floor'),
    ...mirrors('rgm', d + 1),
    ...card('rgc', -0.2, GROUND + 1.45, 0.3, V.C.lines(V.C.attempt(Math.min(d, 3)), 20), { h: 0.13 }),
    ...kerb('rgk', -4.9, 0.9, 0.95, [[-3.0, `depth ${d}`], [-1.6, `${r.length} letters`, d === V.REGRESS.length ? 'gold' : 'chalk'], [-0.2, `${r.quotes} marks`]], { h: 0.15 }),
    ...slate('rg', RGL, l, [0, 1, 2, 3], [0, 1, 2, 3], 4),
  ];
}, (l) => [
  lab('open', 'the dots are never filled', [-0.2, GROUND + 2.35, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ the press's boards =================================================
export const SET_Y = GROUND + 2.45; export const SHEET_Y = GROUND + 1.05; export const BOARD_X = -1.25;
const H_SHEET = 0.13;
/** The setting board: the template (or another text) in lines, the gap % in rust where it stands. */
export function setting(id, text, o = {}) {
  const ls = V.C.lines(text, 28); const tb = textBoard(id, BOARD_X, SET_Y, -0.35, ls, { h: 0.15, rows: 2, w: 28 * 0.09 + 0.5 });
  const gap = text.indexOf('%');
  return [...tb.pieces, ...inkLines(`${id}t`, ls, tb.at(0), 0.15, gap >= 0 && o.gap !== false ? [[gap, gap + 1, 'rust']] : [], { gap: tb.gap })];
}
/** The printed sheet: a text in lines of 38, runs of ink by place (gold for the quotation, rust for a fault). */
export function sheet(id, text, runs = [], o = {}) {
  const ls = V.C.lines(text, V.WIDTH); const tb = textBoard(id, BOARD_X, SHEET_Y, 0.0, ls, { h: H_SHEET, rows: o.rows ?? 3, w: V.WIDTH * 0.6 * H_SHEET + 0.5 });
  return [...tb.pieces, ...inkLines(`${id}t`, ls, tb.at(0), H_SHEET, runs, { gap: tb.gap })];
}
const QUOTE_RUN = [V.Q_AT, V.Q_AT + V.QUOTED.length, 'gold'];

// ================================================ press ================================================================
/** What the sheet shows at each caption: nothing, nothing, the quotation alone, the program, the program, the program. */
export const PRESS_SHEET = Object.freeze(['', '', 'quoted', 'program', 'program', 'program']);
/** The platen at each caption: up, up, up, down (printing), up, up. */
export const PRESS_DOWN = Object.freeze([0, 0, 0, 1, 0, 0]);
const PRL = ['t: a template with a gap %', 'step 1: quote t', `  ${V.PARTS.template} + 2 marks + ${V.PARTS.escapes} escapes = ${V.PARTS.quoted}`, 'step 2: fill the first gap', `  ${V.PARTS.code} + ${V.PARTS.quoted} = ${V.PARTS.total} letters`, 'step 3: run, compare'];
const pressSet = set('ps', (l) => {
  const k = shotAt(l); const what = PRESS_SHEET[k];
  return [
    floor('ps-floor'),
    ...press('psp', PRESS_DOWN[k]),
    ...setting('pss', V.TEMPLATE),
    ...(what === 'quoted' ? sheet('psq', `${' '.repeat(V.Q_AT)}${V.QUOTED}`, [QUOTE_RUN]) : what === 'program' ? sheet('psq', V.QUINE.source, [QUOTE_RUN]) : []),
    ...kerb('psk', -4.9, 0.9, 1.0, [[-2.65, `t: ${V.PARTS.template}`], [-1.45, k >= 3 ? `quoted: ${V.PARTS.quoted}` : ''], [-0.15, k >= 5 ? `equal ${V.SAME.same} of ${V.SAME.of}` : k >= 3 ? `program: ${V.PARTS.total}` : '', k >= 5 ? 'gold' : 'chalk']].filter(([, t]) => t), { h: 0.15 }),
    ...slate('ps', PRL, l, [0, 2, 2, 3, 3, 4], [0, 2, 2, 3, 3, 4]),
  ];
}, (l) => [
  lab('gold', 'gold: the quoted copy of t', [BOARD_X, SHEET_Y - 0.62, 0.4], { tone: 'gold', size: 'xs', phone: false, alpha: win(l, 9.0, 9.6, 15.8, 16.2) }),
]);

// ================================================ markers ==============================================================
/** Where the extra quotation lands when every gap is filled: the second copy of the quoted template. */
const ALL_2ND = V.ALL.source.indexOf(V.QUOTED, V.Q_AT + 1);
/** A mis-escaped program: the first escaped mark of the quotation written bare. */
export const MISCUT = (() => { const i = V.QUINE.source.indexOf('\\"'); return { at: i, text: V.QUINE.source.slice(0, i) + V.QUINE.source.slice(i + 1) }; })();
export const MISCUT_SAME = V.C.sameLetters(MISCUT.text, V.QUINE.source);
const MKL = ['every %: a second copy', '  lands in replace("%"...)', `  ${V.ALL.length} letters, no program`, 'bare: code in the gap,', '  not data: no program'];
const markers = set('mk', (l) => {
  const k = shotAt(l);
  const view = [
    () => sheet('mkq', V.ALL.source, [QUOTE_RUN, [ALL_2ND, ALL_2ND + V.QUOTED.length, 'rust']], { rows: 5 }),
    () => sheet('mkq', V.BARE.source, [[V.Q_AT, V.Q_AT + V.TEMPLATE.length, 'rust']], { rows: 5 }),
    () => sheet('mkq', MISCUT.text, [QUOTE_RUN, [MISCUT.at, MISCUT.at + 1, 'rust']], { rows: 5 }),
    () => sheet('mkq', V.QUINE.source, [QUOTE_RUN], { rows: 5 }),
  ][k]();
  const say = [`${V.ALL.length} letters: runs no`, `${V.BARE.length} letters: runs no`, `one mark lost: ${MISCUT_SAME.same} of ${MISCUT_SAME.of} alike`, 'no file is read'][k];
  return [
    floor('mk-floor'),
    ...press('mkp', 0),
    ...setting('mks', V.TEMPLATE),
    ...view,
    ...kerb('mkk', -4.9, 0.9, 1.0, [[-1.25, say, k === 3 ? 'gold' : 'rust']], { h: 0.15 }),
    ...slate('mk', MKL, l, [0, 0, 0, 1, 1], [0, 0, 0, 1, 1], 4),
  ];
}, (l) => [
  lab('brk', 'a press would print the lost mark just the same', [PRESS.x, PRESS.head + 0.45, 0.3], { tone: 'ember', size: 'xs', phone: false, alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ sentence ==============================================================
/** Stage k of Quine's sentence on the sheet, the quotation in gold once it is set before the phrase. */
export const sentenceRuns = (k) => (k >= 2 ? [[0, V.STAGES[2].length, 'gold']] : []);
const sentence = set('sn', (l) => {
  const k = shotAt(l); const text = V.STAGES[k];
  return [
    floor('sn-floor'),
    ...press('snp', 0),
    ...setting('sns', V.STAGES[1], { gap: false }),
    ...sheet('snq', text, sentenceRuns(k)),
    ...kerb('snk', -4.9, 0.9, 1.0, [[-1.25, k === 3 ? `speaks of itself: ${V.SELF ? 'yes' : 'no'}` : `stage ${k + 1} of 4`, k === 3 ? 'gold' : 'chalk']], { h: 0.15 }),
  ];
});

// ================================================ smn ==================================================================
const SPLIT = V.SMN_TEXT.indexOf(' (add');
export const SMN_LINES = Object.freeze([V.SMN_TEXT.slice(0, SPLIT), V.SMN_TEXT.slice(SPLIT + 1)]);
export const LAMP = Object.freeze({ x0: -4.55, dx: 0.235, y: GROUND + 0.6, z: 0.55 });
const SML = ['s(e, x): x written into e', 'φₛ₍ₑ,ₓ₎(y) = φₑ(x, y)', 's edits text, never runs e', '  so s is total'];
const smn = set('sm', (l) => {
  const k = shotAt(l);
  return [
    floor('sm-floor'),
    ...card('sme', -3.75, GROUND + 2.05, -0.25, [V.SMN_E], { h: 0.13 }),
    ...card('sms', -1.05, GROUND + 2.05, -0.25, SMN_LINES, { h: 0.13 }),
    { id: 'sma-arrow', kind: 'bar', material: 'brass', channel: 1, a: [-2.3, GROUND + 2.05, -0.15], b: [-2.15, GROUND + 2.05, -0.15], thick: 0.05, g: 10, float: 'a brass pointer between the cards' },
    ...lamps('sml', LAMP.x0, LAMP.dx, LAMP.y, LAMP.z, 20, (i) => k >= 3 && V.SMN_ROWS[i].left === V.SMN_ROWS[i].right),
    ...kerb('smk', -4.9, 0.9, 1.05, [[-4.1, 'e: 10x + y'], [-2.4, 's(e, 3): x = 3'], [-0.6, k >= 3 ? `y = 0..19: ${V.SMN_ROWS[0].left}..${V.SMN_ROWS[19].left}` : 'y = 0..19']], { h: 0.14 }),
    ...slate('sm', SML, l, [1, 1, 2, 2], [1, 1, 2, 2], 4),
  ];
}, (l) => [
  lab('lit', `lit: s(e, 3) and e on (3, y) agree, ${V.SMN_SAME} of 20`, [-2.3, LAMP.y - 0.3, 0.8], { tone: 'gold', size: 'xs', phone: false, alpha: win(l, 13.0, 13.6) }),
]);

// ================================================ kleene ================================================================
const KL = ['F: total computable', '1. d(x) = s(x, x)', '2. φᵥ(x, y) ≃ φ of F(d(x)) on y', '3. e = d(v): φₑ(y) ≃ φᵥ(v, y)', '4.   ≃ φ of F(d(v)) on y', '   = φ of F(e) on y  ∎', '≃: both undefined, or equal'];
export const KCARDS = Object.freeze([['v (x, y):', 'run F(d(x)) on y'], ['e = d(v):', 'v with v built in'], ['F(e):', 'F applied to e']]);
const kleene = set('kl', (l) => {
  const k = shotAt(l); const xs = [-4.3, -2.35, -0.4];
  return [
    floor('kl-floor'),
    ...KCARDS.flatMap((c, i) => card(`klc${i}`, xs[i], GROUND + 1.95, -0.25, c, { h: 0.14, from: [2, 3, 4][i] })),
    ...[0, 1].map((i) => ({ id: `kla${i}-arrow`, kind: 'bar', material: 'brass', channel: 1, a: [xs[i] + 0.9, GROUND + 1.95, -0.15], b: [xs[i + 1] - 0.9, GROUND + 1.95, -0.15], thick: 0.04, g: 12, from: 3 + i, float: 'a brass pointer between the cards' })),
    ...kerb('klk', -4.9, 0.9, 0.95, [[-3.35, k >= 3 ? 'd: built in' : ''], [-1.4, k >= 4 ? 'F: rewritten' : '']].filter(([, t]) => t), { h: 0.15 }),
    ...slate('kl', KL, l, [0, 1, 2, 3, 4, 4, 5], [0, 1, 2, 3, 4, 4, 5]),
  ];
});

// ================================================ toy ====================================================================
const SCALE = 0.014;
export const E_HEAD = V.FP.e.slice(0, 30);
const toy = set('ty', (l) => {
  const k = shotAt(l); const next = k === 4;
  return [
    floor('ty-floor'),
    ...strip('tye', -4.75, V.FP.e.length * SCALE, GROUND + 2.15, -0.2),
    txt('tye-text', `${E_HEAD}…`, [-4.65, GROUND + 2.15, -0.2 + 0.01 + 0.05 + 0.012], { h: 0.13, align: 'left', ink: 'chalk', from: 1 }),
    ...strip('tyf', -4.5, V.FE.length * SCALE, GROUND + 1.55, -0.2, { from: 1 }),
    ...plaque('typ', -3.6, [V.FE], { z: -0.2, y: GROUND + 1.55, h: 0.15, float: 'a plaque on the rail', from: 1 }),
    ...lamps('tyl', LAMP.x0, LAMP.dx, LAMP.y, LAMP.z, 20, (i) => k >= 2 && (next ? !V.NEXT.answers : V.FP_AGREE.rows[i].same), next ? { litTint: ICE } : {}),
    ...kerb('tyk', -4.9, 0.9, 1.05, next
      ? [[-2.3, `next text: no answer, alike ${V.NEXT.same} of 20`]]
      : [[-4.1, `e: ${V.FP.e.length} letters`], [-2.45, `F(e): ${V.FE.length} letters`], [-0.75, k >= 2 ? `both ${V.FP_OUT}: ${V.FP_AGREE.equal} of 20` : '', 'gold']].filter(([, t]) => t), { h: 0.14 }),
  ];
}, (l) => [
  lab('brk', 'equal behaviour, not equal text', [-2.4, GROUND + 2.6, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 12.8, 13.4, 16.0, 16.4) }),
  lab('ice', 'pale lamps: both give no answer', [-2.3, LAMP.y - 0.3, 0.8], { tone: 'light', size: 'xs', phone: false, alpha: win(l, 16.8, 17.4) }),
]);

export const SETS1 = { regress, press: pressSet, markers, sentence, smn, kleene, toy };
