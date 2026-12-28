/**
 * Deep dive gf17d2 of the GEB foundations (book gebf), "Programs that know their own code" (plan section 4, gf17 dive 2;
 * coverage/s5.json scenes `loom` and `rigor`): the theorem's most useful form, a program P(self, y) gets an e with
 * φ_e(y) = P(e, y); a quine and a program that answers its own length, built and run in our toy language; halting and Rice's
 * theorem proved again with a contrary weathervane against four would-be deciders; compilers that compile themselves, and
 * Thompson's lecture of 1984, stated. Every text, length and verdict is computed by js/core/gebf/kleene.js (./gf17-values.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, proof, inksFor, GROUND, SLATE, kerb, range, textBoard, inkLines, card, lamps, loom, vane, RED } from './gf17-kit.js';
import { keyed, fr, stage, T6 } from './gf17-play.js';
import { turnSets } from './gf17.js';
import * as V from './gf17-values.js';

export { PROOFS } from './gf17-rigor.js';

const shotAt = (l, times = T6) => Math.max(0, times.filter((t) => l >= t).length - 1);
const B = (ts, lines) => lines.map((s, i) => (typeof s === 'string' ? { at: ts[i], say: s } : { at: ts[i], ...s }));
const slate = (id, lines, l, froms, lights, n) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, T6.slice(0, n), lights) });

export const PAT = Object.freeze({ loom: 'wooo', vane: 'owoo', rice: 'owoo', trust: 'oooo', rigor: 'ooo' });
const ROOM = [[-2.35, -0.95, 0], 8.4, fr([-2.35, -0.25, 0], 5.4)];
const tr = (name) => V.Q.TRANSFORMS.find((t) => t.name === name);

export const PLAY = Object.freeze(keyed({
  id: 'gf17d2',
  title: 'Programs that know their own code',
  scenes: [
    stage({
      id: 'loom', dur: 16, title: 'A loom that weaves its own card', model: 'our toy language: programs are texts',
      beats: B(T6, [
        'Kleene 1938: for each P(self, y) some e has φₑ(y) = P(e, y).',
        'Proof: let p compute P, take F(e) = s(p, e), apply the theorem.',
        `P answers self: e has ${V.QUINE_P.length} letters and answers its own text, exactly.`,
        `P answers self's length: e answers ${V.LEN_OUT}, its own length.`,
      ]),
    }, PAT.loom, ROOM),
    stage({
      id: 'vane', dur: 16, title: 'The contrary weathervane', model: 'our deciders: four rules of thumb',
      beats: B(T6, [
        'Halting again: P(self, y) loops if H says self halts, else answers 0.',
        'Its fixed point e does the opposite of H\'s forecast about e.',
        `Four would-be deciders tried: each wrong about its own e, ${V.HALT_WRONG} of 4.`,
        'Four samples; the proof covers every H.',
      ]),
    }, PAT.vane, ROOM),
    stage({
      id: 'rice', dur: 16, title: 'Rice\'s theorem again',
      beats: B(T6, [
        'Rice: P(self, y) acts as b if R says self has it, else a.',
        'a answers 0 on input 0, b answers 1: the property, then its lack.',
        `So R is wrong about its own e: ${V.RICE_WRONG} of 4 deciders.`,
        'A property of the text, such as its length, can be decided.',
      ]),
    }, PAT.rice, ROOM),
    stage({
      id: 'trust', dur: 16, title: 'Compilers that compile themselves',
      beats: B(T6, [
        'A compiler written in its own language compiles its own source: bootstrapping.',
        'Thompson 1984: a hidden change taught to the compiler binary.',
        'It reinserts itself when compiling the compiler: a self-reproducing program.',
        'Jacquard 1804: a chain of cards; each card one pass of the weft.',
      ]),
    }, PAT.trust, ROOM),
    stage({
      id: 'rigor', dur: 12, title: 'The cases, counted',
      beats: B(T6, [
        `Twenty rewrites F, each fixed point built and run: ${V.TRANSFORM_OK} of 20.`,
        'Each agrees with F(e) on inputs 0 to 19, as it must.',
        'Each case could have failed: a lamp for each.',
      ]),
    }, PAT.rigor, ROOM),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words; read before the design: the Open Logic Project, "Computability Theory" (Lemma: the two forms of the fixed-point theorem, φe(y) ≃ g(e, y) and φe ≃ φf(e), and the proof through diag; CC BY); Wikipedia, "Kleene\'s recursion theorem" (Kleene\'s second recursion theorem, 1938: for any partial recursive Q(x, y) an index p with φp ≃ λy.Q(p, y); quines); K. Thompson, "Reflections on Trusting Trust", Communications of the ACM 27 (8), 1984 (stages I to III); Wikipedia, "Bootstrapping (compilers)"; on how a loom reads its cards: Wikipedia, "Jacquard machine"',
  href: 'https://builds.openlogicproject.org/content/computability/computability-theory/computability-theory.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every program, length and verdict is computed by js/core/gebf/kleene.js in our own toy language; the four deciders are our models.',
});
export const CAST = Object.freeze([
  part('programs that use their own code', 'loom', 'thread', 'loom',
    'the pattern card is the program\'s text; the loom reads the card and weaves cloth whose pattern is that card, as e answers its own text', 'a wooden loom with its warp and woven rows, a program card beside it',
    'gf17d2.loom', 'The loom only copies; deciding needs a contrary step, which the weathervane takes and a loom never does.'),
  part('a program\'s own text', 'punched card', 'wax', 'loom',
    'the card shows P with its extra input self; the theorem fills self with the program\'s own text, and the card shows what e then answers', 'a cream card in wooden feet beside the loom',
    'gf17d2.card', 'A card is given its text by whoever punched it; e is handed its own text by the construction, with no one outside.'),
  part('the contrary program', 'weathervane', 'iron', 'vane',
    'the forecaster H says halts or loops; the vane turns to the opposite: e loops when H says it halts and halts when H says it loops', 'an iron weathervane on a stone base, its arrow red when the forecast was wrong',
    'gf17d2.vane', 'A vane turns with the wind it feels; e turns against a forecast about itself, which no wind ever is.'),
  part('Rice\'s two witnesses', 'ledger', 'stone', 'rice',
    'each row of the dark board is one would-be decider R: what R says about e and what e then does, always the opposite', 'a dark board of rows on two legs beside the loom',
    'gf17d2.rice', 'A ledger records what happened; this board records a contradiction that happens to every R, not only to the four rows shown.'),
]);

// ---- the workshop: the loom, the card, the vane --------------------------------------------------------------------------
const LOOM_X = -4.45;
const shop = (pre, l, o = {}) => [
  ...loom(`${pre}l`, LOOM_X, 0.0, o.rows ?? 12, ['#b8402a', '#d8cfb8', '#3a5a78'], { w: 1.2, H: 2.2 }),
  ...(o.vane === false ? [] : vane(`${pre}v`, 0.55, 0.2, o.angle ?? 0.3 + 0.1 * Math.sin(l), o.red ? { tint: RED } : {})),
];
const LL = ['P(self, y): any program', 'F(e) = s(p, e)', 'φₑ = φ of F(e) = P(e, ·)'];
const loomSet = set('lo', (l) => {
  const k = shotAt(l);
  const lines = k <= 1 ? ['P(self, y):', 'answer self'] : k === 2 ? ['P(self, y):', 'answer self', `e: ${V.QUINE_P.length} letters`, `answers e: ${V.QUINE_OUT === V.QUINE_P ? 'yes' : 'no'}`] : ['P(self, y):', 'answer len(self)', `e: ${V.LEN_P.length} letters`, `answers ${V.LEN_OUT}`];
  return [
    floor('lo-floor'),
    ...shop('lo', l, { rows: 4 + 3 * k, vane: false }),
    ...card('loc', -1.3, GROUND + 1.6, -0.2, lines, { h: 0.15, H: 1.4 }),
    ...slate('lo', LL, l, [0, 1, 1], [0, 1, 1], 4),
  ];
}, (l) => [
  lab('brk', 'the loom only copies; deciding needs a contrary step', [-3.4, GROUND + 2.6, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 8.8, 9.4) }),
]);
const forecast = (pre, rows, k, red) => { const tb = textBoard(pre, -1.9, GROUND + 1.95, -0.4, rows.map((r) => r.text), { h: 0.14, rows: 4, w: 3.5 }); return [...tb.pieces, ...rows.flatMap((r, i) => (i < k ? inkLines(`${pre}l${i}`, [r.text], tb.at(i), 0.14, red ? [[r.text.indexOf('e '), r.text.length, 'rust']] : []) : []))]; };
const HROWS = V.HALTS.map((h) => ({ text: `H: ${h.says ? 'halts' : 'loops'} · e ${h.halts ? 'halts' : 'loops'}` }));
const vaneSet = set('va', (l) => {
  const k = shotAt(l); const shown = [0, 1, 4, 4][k];
  return [
    floor('va-floor'),
    ...shop('va', l, { angle: Math.PI * (k % 2) + 0.3, red: k >= 2 }),
    ...forecast('vab', HROWS, shown, k >= 2),
    ...kerb('vak', -4.9, 0.9, 1.0, [[-1.9, k >= 2 ? `wrong: ${V.HALT_WRONG} of 4` : 'H forecasts, e turns', k >= 2 ? 'rust' : 'chalk']], { h: 0.15 }),
    ...slate('va', ['e loops if H says it halts', 'e halts if H says it loops', 'H is wrong about e'], l, [1, 1, 1], [1, 1, 1], 4),
  ];
}, (l) => [
  lab('red', 'red vane: the forecast was wrong', [0.1, GROUND + 2.85, 0.0], { tone: 'light', size: 'xs', phone: false, alpha: win(l, 9.0, 9.6) }),
]);
const RROWS = V.RICES.map((h) => ({ text: `R: ${h.says ? 'has it' : 'lacks it'} · e ${h.has ? 'has it' : 'lacks it'}` }));
const riceSet = set('ri', (l) => {
  const k = shotAt(l); const shown = [0, 1, 4, 4][k];
  return [
    floor('ri-floor'),
    ...shop('ri', l, { angle: Math.PI * (k % 2) - 0.3, red: k >= 2 }),
    ...forecast('rib', RROWS, shown, k >= 2),
    ...kerb('rik', -4.9, 0.9, 1.0, [[-1.9, k >= 2 ? `wrong: ${V.RICE_WRONG} of 4` : 'a: 0 on 0 · b: 1 on 0', k >= 2 ? 'rust' : 'chalk']], { h: 0.15 }),
    ...slate('ri', ['R says yes: e acts as b', 'R says no: e acts as a', 'either way R errs at e'], l, [1, 1, 1], [1, 1, 1], 4),
  ];
});
const trust = set('tr', (l) => {
  const k = shotAt(l);
  return [
    floor('tr-floor'),
    ...shop('tr', l, { rows: 14, vane: false }),
    ...range(3).flatMap((i) => card(`trc${i}`, -2.55 + i * 1.3, GROUND + 1.2 + 0.15 * i, -0.3 + 0.12 * i, [['source', 'compiler', 'binary'][i]], { h: 0.15, w: 1.1, from: i === 2 ? 1 : 0 })),
    ...kerb('trk', -4.9, 0.9, 1.0, [[-4.0, k >= 3 ? 'one card a pass' : 'the loom'], [-1.25, k >= 2 ? 'binary copies itself' : 'compiles itself', k >= 2 ? 'gold' : 'chalk']], { h: 0.15 }),
  ];
});
const rigor = set('rr', (l) => {
  const k = shotAt(l);
  return [
    floor('rr-floor'),
    ...lamps('rrl', -4.6, 0.235, GROUND + 1.2, 0.2, 20, (i) => k >= 0 && i < V.TRANSFORM_OK),
    ...kerb('rrk', -4.9, 0.4, 1.0, [[-2.3, `fixed points: ${V.TRANSFORM_OK} of 20`, 'gold']], { h: 0.15 }),
  ];
}, (l) => [
  lab('lamp', `lamp k: rewrite k\u2019s e and F(e) agree on 0..19`, [-2.3, GROUND + 1.75, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6) }),
]);

export const SETS = turnSets(PLAY, { loom: loomSet, vane: vaneSet, rice: riceSet, trust, rigor }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { tr };
