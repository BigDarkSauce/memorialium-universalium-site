/**
 * Deep dive gf26d1 of the GEB foundations (book gebf), "The code that reads itself" (plan section 4, gf26 dive 1; coverage/s6.json
 * scene `copying-loom`): the table lives in the adaptors that the DNA itself encodes (our toy: swap two jars' meanings and the same
 * message reads differently); a loom that weaves a copy of its own pattern card, and bootstrapping, stated; von Neumann's constructor,
 * copier and controller with their description, each matched to the cell and marked exact, close or loose; Quine's sentence, the
 * description used twice, and the regress of facing mirrors that copying avoids. Every string and count is computed
 * (js/core/geb/genetic.js, js/core/geb/quine.js, ./gf26-values.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, floor, GROUND, tapestry, write, onBoard, range, txt, cards, cloth, TAP, ON, over, sh, raised, LM, LX, wovenAt, holeAt, loom, cardBits } from './gf26-kit.js';
import { keyed, T6, T5, T4, beats as B, fr, UP, MARK as M0 } from './gf26-play.js';
import { staged } from './gf26-play.js';
import { shotAt } from './gf26-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf26-values.js';
import * as Q from '../../../../core/geb/quine.js';
import { PROOFS as ALL } from './gf26-rigor.js';

void M0;
export const MARK = Object.freeze({ adaptors: 'ttttt', 'copying-loom': 'tttt', constructor: 'tttttt', quine: 'ttttt' });
export const MACH = Object.freeze({ parent: -3.55, child: -1.35, z: -0.2, base: 0.25, blk: 0.28, card: [1.2, 0.32] });
export const PAT = Object.freeze(Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, m.replace(/t/g, 'o').replace(/f/g, 'w')])));
export const PH = Object.freeze({ board: fr([-2.45, 0.05, -0.3], 5.0), loom: fr([-2.45, -0.45, -0.1], 5.0), side: fr([0.85, -0.3, -0.3], 3.6), mach: fr([-2.45, -1.15, -0.2], 5.2) });
const BOARD = [-2.45, -0.1, -0.4]; const LOOMV = [-1.55, -0.2, -0.1];
const S = (o, look, w, ph) => staged(o, MARK[o.id], [look, w, ph, UP]);
const { CODE } = V.G;

// ---- values ------------------------------------------------------------------------------------------------------------------------
export const TOY_MSG = 'AUGGCUGGUUUUUAA';
export const SWAP = Object.freeze({ ...CODE, GCU: CODE.GGU, GGU: CODE.GCU });
export const readWith = (m, table) => V.G.translate(m).codons.filter((c) => table[c] !== 'Stop').map((c) => table[c]);
export const REAL = Object.freeze(readWith(TOY_MSG, CODE)); export const SWAPPED = Object.freeze(readWith(TOY_MSG, SWAP));
export const CARD_BITS = cardBits(V.STRAND);
export const PRED = 'yields a copy'; export const QS = Object.freeze(Q.construction(PRED)); export const SELF = Q.describesItself(QS[3]);

export const PLAY = Object.freeze(keyed({
  id: 'gf26d1',
  title: 'The code that reads itself',
  scenes: [
    S({
      id: 'adaptors', dur: 20, title: 'Where the table lives',
      beats: B(T5, [
        'Stated: synthetases charge each tRNA with its amino acid: the table lives there.',
        'Stated: synthetases, tRNAs and ribosomal parts are encoded in the DNA they read.',
        `Swap GCU and GGU's meanings: the same cards read ${SWAPPED.join(' ')}.`,
        'So the meaning lies in the pair: the text and its reader.',
        'Stated: a cell inherits working readers from its mother; the loop never starts bare.',
      ]),
    }, BOARD, 8.0, PH.board),
    S({
      id: 'copying-loom', dur: 16, title: 'A loom that weaves its card',
      beats: B(T4, [
        'A loom reads its card and weaves cloth holding a copy of that card.',
        'Stated: a self-compiling compiler needs an existing compiler to compile it.',
        'Stated: the first was built another way; each version then compiles the next.',
        'How life\'s first reader arose is open; this loom shows the loop once running.',
      ]),
      model: 'our picture: a loom that weaves its own card',
    }, LOOMV, 8.2, [PH.loom, PH.side, PH.side, PH.loom]),
    S({
      id: 'constructor', dur: 24, title: 'Constructor, copier, controller',
      beats: B(T6, [
        'Stated: von Neumann, 1949: A builds any machine X from its description φ(X).',
        'B copies any description; C runs A, then B, and attaches the copy.',
        'Given φ(A+B+C), the child is A+B+C with φ(A+B+C): the parent again.',
        'The description is used twice: read once as orders, copied once as data.',
        'In the cell: φ is DNA, exact; A, the ribosome with its helpers, close.',
        'B, DNA polymerase, exact in role; C, regulation, loose: no single controller.',
      ]),
    }, [-2.45, -1.15, -0.2], 6.2, PH.mach),
    S({
      id: 'quine', dur: 20, title: 'A sentence used twice',
      beats: B(T5, [
        'A phrase about being preceded by its quotation, so preceded, speaks of itself.',
        'The quoted part is used twice: as data, and as the words that act.',
        'Stated: a program quine relies on an interpreter it does not build.',
        'Stated: a virus brings a description and borrows its host\'s readers, like a quine.',
        'Facing mirrors regress forever; the design avoids that by copying, not describing.',
      ]),
    }, BOARD, 8.0, PH.board),
  ],
}));
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Biology stated with its sources, logic in our own words: the table carried by adaptor molecules encoded in the DNA they read, bootstrapping, von Neumann\'s self-reproducing automaton and Quine\'s self-describing sentence; read before the design: OpenStax, Biology 2e, section 15.5 "Ribosomes and Protein Synthesis" (open textbook: ribosomes of RNA and protein; tRNAs as adaptors; at least one aminoacyl-tRNA synthetase for each amino acid charging its tRNAs); Wikipedia, "Von Neumann universal constructor" (lectures of 1949, published by Burks in 1966; a constructor, a copier and a controller with their description, read actively and copied passively; worked out before the structure of DNA was known), "Bootstrapping (compilers)" (a compiler written in its own language needs a first compiler built another way), "Quine (computing)" (a program that prints its own source, a fixed point of its execution environment) and "Self-replication" (a description, a way to copy it and a mechanism that builds from it); on how the thing shown is built: Wikipedia, "Jacquard machine" (punched cards laced in a chain, one card a row of the design, hooks lifting the warp threads)',
  href: 'https://en.wikipedia.org/wiki/Von_Neumann_universal_constructor',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The toy reading with two meanings swapped, the woven copy of the card, Quine\'s sentence and the check that it describes itself are our own computation; the adaptors, the inheritance of readers, bootstrapping, von Neumann\'s design and the virus are stated with their sources; the marks exact, close and loose are our judgement, said on screen.',
});
export const ANCHORS = Group('Workshop', Anchor('mirror', 'two facing mirrors: a picture of a picture without end'), Anchor('clockwork', 'a machine of parts that builds, copies and joins'));
export const CAST = Object.freeze([
  part('meaning in the reader', 'loom', 'thread', 'adaptors',
    'the same cards read with two jars\' meanings swapped hang different threads: the cloth depends on the reader', 'a chain of iron cards on the board and two warp bars hung with threads',
    'gf26d1.ribosome', 'A loom\'s reading is fixed by its maker; a cell\'s readers are themselves made from the text they read.'),
  part('the self-encoding loop', 'punched card', 'thread', 'copying-loom',
    'the loom reads its card and weaves a cloth that carries the same pattern of holes', 'a wooden loom with a punched card on its top beam and a woven cloth below',
    'gf26d1.copying-loom', 'Looms do not assemble looms; in a cell the inherited machinery, not the card, starts each round of the loop.'),
  part('von Neumann\'s design', 'clockwork', 'iron', 'constructor',
    'iron machines A, B and C on a stone base: A builds a child from the card, B copies the card, C fixes the copy to the child', 'two stone bases with three iron blocks each and a punched card on a post behind them',
    'gf26d1.copying-loom', 'Clockwork parts sit apart and act one at a time; in a cell the builders, copiers and controls are tangled and act together.'),
  part('the regress avoided', 'mirror', 'glass', 'quine',
    'two facing panes show a frame in a frame for ever: a description of its own description', 'two glass panes standing on the board with brass frames nested between them',
    'gf26d1.copying-loom', 'Mirrors give infinitely many pictures at once; the cell and the quine need only two uses of one finite text.'),
]);
export const PROOFS = Object.freeze({ 'gf26d1.copying-loom': ALL['gf26d1.copying-loom'], 'gf26d1.ribosome': ALL['gf26d1.ribosome'] });

// ================================================ adaptors ====================================================================
const adaptorsSet = set('ad', (l) => { const k = shotAt(l, T5); const out = [floor('ad-floor'), ...tapestry('adt'), ...cards('adk', TOY_MSG, { v: 0.82 })];
  if (k >= 2) {
    out.push(...cloth('adr', REAL, { v: 0.4, drop: 0.25, n: 4, u0: -0.75 }), write('adr-tag', 'real table', 1.35, 0.25, { h: 0.17, ink: 'chalk' }));
    out.push(...cloth('ads', SWAPPED, { v: -0.45, drop: 0.25, n: 4, u0: -0.75 }), write('ads-tag', 'our toy:', 1.35, -0.45 + 0.1, { h: 0.17, ink: 'chalk' }), write('ads-tag2', 'two swapped', 1.35, -0.45 - 0.15, { h: 0.17, ink: 'chalk' }));
  }
  if (k <= 1) out.push(...over(`adp${k}`, k === 0 ? ['Stated: a synthetase charges', 'each tRNA with its amino acid'] : ['Stated: the DNA encodes', 'synthetases, tRNAs, ribosome'], ['gold', 'chalk']));
  if (k === 3) out.push(...over('adp3', ['the meaning lies in the pair:', 'the text and its reader'], ['gold', 'chalk']));
  if (k === 4) out.push(...over('adp4', ['Stated: each cell inherits', 'working readers from its mother'], ['gold', 'chalk']));
  return out;
}, () => []);

// ================================================ copying loom ================================================================
/** A plaque raised on posts right of the loom. */
export const SIDE = Object.freeze({ x: 0.85, y: -0.25, z: -0.3 });
const side = (id, words) => raised(id, SIDE.x, words, { y: SIDE.y, z: SIDE.z, h: 0.2, inks: ['gold', ...words.slice(1).map(() => 'chalk')] });
const copyingSet = set('cl', (l) => { const k = shotAt(l, T4); const out = [floor('cl-floor'), ...loom('cll', k === 0 ? wovenAt(l) : 10, CARD_BITS)];
  if (k === 1) out.push(...side('clp1', ['Stated: a compiler', 'in its own language', 'needs an older one']));
  if (k === 2) out.push(...side('clp2', ['Stated: the first', 'was built another', 'way; then each one', 'compiles the next']));
  return out;
}, (l) => { const k = shotAt(l, T4); return [
  lab('clc', 'the card', [LX, LM.top + 0.72, LM.z], { tone: 'gold', size: 'xs', alpha: k === 0 || k === 3 ? 1 : 0 }),
  lab('clw', 'its copy, woven', [LX, LM.breast - 0.3, LM.z + 0.1], { tone: 'gold', size: 'xs', alpha: (k === 0 && wovenAt(l) >= 10) || k === 3 ? 1 : 0 }),
]; });

// ================================================ constructor =================================================================
/** How many of the child's parts stand (base, A, B, C) at local time l: built during the first caption, one every 0.6 s. */
export const builtAt = (l) => (shotAt(l) === 0 ? Math.max(0, Math.min(4, Math.floor((l - 0.9) / 0.6) + 1)) : 4);
const ONES = CARD_BITS.map((b, i) => (b ? i : -1)).filter((i) => i >= 0);
/** How many of the card's holes B has copied, and where the copy hangs (0 beside the parent .. 1 on the child's post), at local time l. */
export const copiedAt = (l) => (shotAt(l) < 1 ? 0 : shotAt(l) > 1 ? ONES.length : Math.max(0, Math.min(ONES.length, Math.floor((l - 4.9) / 0.15) + 1)));
export const carriedAt = (l) => (shotAt(l) < 1 ? 0 : shotAt(l) > 1 ? 1 : Math.max(0, Math.min(1, (l - 6.8) / 1.2)));
const ease = (u) => u * u * (3 - 2 * u);
function machine(id, x, n, o = {}) {
  const { z, base, blk } = MACH; const top = GROUND + base; const out = [];
  if (n >= 1) out.push({ id: `${id}-base`, kind: 'slab', material: 'stone', channel: 1, tint: '#6d665e', pos: [x, GROUND + base / 2, z], size: [1.5, base, 0.6], g: 60 });
  ['A', 'B', 'C'].forEach((L, i) => { if (n < i + 2) return; const bx = x + (i - 1) * 0.45;
    out.push({ id: `${id}-blk${L}`, kind: 'slab', material: 'iron', channel: 1, tint: '#5a5f68', pos: [bx, top + blk / 2, z], size: [blk, blk, blk], g: 40 },
      txt(`${id}-t${L}`, L, [bx, GROUND + base / 2, z + 0.3 + 0.025 + 0.02], { h: 0.17, ink: 'gold' })); });
  if (o.card) out.push(...card(id, x, o.holes ?? ONES.length));
  return out;
}
const cardY = GROUND + MACH.base + 0.75;
function card(id, x, holes, y = cardY) {
  const z = MACH.z - 0.25; const pts = ONES.slice(0, holes).map((i) => [x + (i % 8 - 3.5) * 0.13, y + (i < 8 ? 0.07 : -0.07), z + 0.04]);
  return [
    { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [x, GROUND + MACH.base, z - 0.03], b: [x, y - MACH.card[1] / 2, z - 0.03], thick: 0.03, g: 14 },
    { id: `${id}-card`, kind: 'slab', material: 'iron', channel: 1, tint: '#8a8f98', pos: [x, y, z], size: [...MACH.card, 0.03], g: 30, float: 'a card fixed to its post' },
    ...(pts.length ? [{ id: `${id}-holes`, kind: 'spheres', material: 'stone', channel: 2, tint: '#1a1a1a', points: pts, radius: 0.035, g: 40, float: 'holes punched in the card' }] : []),
  ];
}
const constructorSet = set('cn', (l) => { const k = shotAt(l); const P = MACH.parent; const Q = MACH.child; const out = [floor('cn-floor'), ...machine('cnp', P, 4, { card: true })];
  const top = GROUND + MACH.base;
  if (k === 0) {
    out.push(...machine('cnk', Q, builtAt(l)));
    out.push({ id: 'cna-arm', kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: [[[P - 0.45, top + MACH.blk, MACH.z], [P - 0.45, top + 0.55, MACH.z], [Q, top + 0.55, MACH.z], [Q, top + 0.42, MACH.z]]], thick: 0.02, g: 40, float: 'an arm held out from A' });
  } else if (k === 1) {
    out.push(...machine('cnk', Q, 4));
    const u = ease(carriedAt(l)); const cx = P + 1.1 + (Q - P - 1.1) * u; const cy = cardY + 0.45 * (1 - u);
    const z = MACH.z - 0.25; const pts = ONES.slice(0, copiedAt(l)).map((i) => [cx + (i % 8 - 3.5) * 0.13, cy + (i < 8 ? 0.07 : -0.07), z + 0.04]);
    out.push({ id: 'cnq-card', kind: 'slab', material: 'iron', channel: 1, tint: '#8a8f98', pos: [cx, cy, z], size: [...MACH.card, 0.03], g: 30, float: 'the copy carried by C' });
    if (pts.length) out.push({ id: 'cnq-holes', kind: 'spheres', material: 'stone', channel: 2, tint: '#1a1a1a', points: pts, radius: 0.035, g: 40, float: 'holes punched in the copy' });
  } else {
    out.push(...machine('cnk', Q, 4, { card: true }));
  }
  if (k === 3) out.push({ id: 'cnr-rods', kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: [[[P - 0.3, cardY - 0.18, MACH.z - 0.2], [P - 0.45, top + MACH.blk + 0.02, MACH.z]], [[P + 0.1, cardY - 0.18, MACH.z - 0.2], [P, top + MACH.blk + 0.02, MACH.z]]], thick: 0.018, g: 30, float: 'rods from the card to A and B' });
  return out;
}, (l) => { const k = shotAt(l); const P = MACH.parent; const Q = MACH.child; const top = GROUND + MACH.base; return [
  lab('cnd', 'φ(A+B+C)', [P, cardY + 0.32, MACH.z - 0.25], { tone: 'gold', size: 'xs', alpha: k <= 3 ? 1 : 0 }),
  lab('cnb', 'A builds from φ', [Q, top + 0.75, MACH.z], { tone: 'gold', size: 'xs', alpha: k === 0 ? 1 : 0 }),
  lab('cnc', 'B copies φ; C fixes it on', [(P + Q) / 2, cardY + 0.75, MACH.z], { tone: 'gold', size: 'xs', alpha: k === 1 ? 1 : 0 }),
  lab('cne', 'the child: the parent again', [Q, cardY + 0.32, MACH.z - 0.25], { tone: 'gold', size: 'xs', alpha: k === 2 ? 1 : 0 }),
  lab('cnf', 'read by A, copied by B', [Q, cardY + 0.32, MACH.z - 0.25], { tone: 'gold', size: 'xs', alpha: k === 3 ? 1 : 0 }),
  lab('cng', 'φ = DNA, exact; A = ribosome, close', [(P + Q) / 2, cardY + 0.55, MACH.z], { tone: 'gold', size: 'xs', alpha: k === 4 ? 1 : 0 }),
  lab('cni', 'B = polymerase, exact; C = regulation, loose', [(P + Q) / 2, cardY + 0.55, MACH.z], { tone: 'gold', size: 'xs', alpha: k === 5 ? 1 : 0 }),
  lab('cnm', 'marks: our judgement', [(P + Q) / 2, GROUND - 0.12, MACH.z + 0.35], { tone: 'gold', size: 'xs', alpha: k >= 4 ? 1 : 0 }),
]; });

// ================================================ quine =======================================================================
/** Lines of at most 30 letters: the words of s broken greedily. */
export const lines = (s, n = 30) => s.split(' ').reduce((a, w) => (a.length && `${a.at(-1)} ${w}`.length <= n ? [...a.slice(0, -1), `${a.at(-1)} ${w}`] : [...a, w]), []);
export const SENT = Object.freeze(lines(QS[3]));
function mirrors(id) {
  const z = ON + 0.2; const panes = [-1.9, 1.9].map((u, k) => ({ id: `${id}-pane${k ? 'R' : 'L'}`, kind: 'slab', material: 'glass', channel: 2, tint: '#cfe6ee', pos: onBoard(u, 0.05, 0.25), size: [0.05, 1.3, 0.4], g: 40, float: 'a pane standing on the board\'s ledge' }));
  const frames = range(6).map((j) => { const s = 1 - j * 0.15; const w = 1.6 * s; const h = 0.6 * s; return [onBoard(-w, 0.05 - h, 0.08), onBoard(w, 0.05 - h, 0.08), onBoard(w, 0.05 + h, 0.08), onBoard(-w, 0.05 + h, 0.08), onBoard(-w, 0.05 - h, 0.08)]; });
  void z;
  return [...panes, { id: `${id}-frames`, kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: frames, thick: 0.016, g: 120, float: 'frames drawn on the board' }];
}
const quineSet = set('qn', (l) => { const k = shotAt(l, T5); const out = [floor('qn-floor'), ...tapestry('qnt')];
  if (k <= 1) SENT.forEach((s, i) => out.push(write(`qns${i}`, s, 0, 0.75 - i * 0.32, { h: 0.18, ink: k === 1 && i === 0 ? 'gold' : 'chalk' })));
  if (k === 1) out.push(write('qnu', 'quoted: data; the rest: words that act', 0, -0.85, { h: 0.17, ink: 'gold' }));
  if (k === 0) out.push(write('qnv', SELF ? 'it describes itself: checked' : 'it does not describe itself', 0, -0.85, { h: 0.17, ink: 'gold' }));
  if (k === 2 || k === 3) out.push(...over(`qnp${k}`, k === 2 ? ['Stated: a quine needs', 'an interpreter it', 'does not build'] : ['Stated: a virus brings', 'a description, borrows', 'its host\'s readers'], ['gold', 'chalk', 'chalk']), ...SENT.map((s, i) => write(`qns${i}`, s, 0, 0.6 - i * 0.32, { h: 0.18 })));
  if (k === 4) out.push(...mirrors('qnm'));
  return out;
}, (l) => { const k = shotAt(l, T5); return [
  lab('brk', 'a regress, avoided by copying', onBoard(0, 1.0), { tone: 'ember', size: 'xs', alpha: k === 4 ? 1 : 0 }),
]; });

const SETS1 = { adaptors: adaptorsSet, 'copying-loom': copyingSet, constructor: constructorSet, quine: quineSet };
export const SETS = turnSets(PLAY, SETS1, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { txt, TAP, sh, T6, LM, wovenAt, holeAt, cardY };
