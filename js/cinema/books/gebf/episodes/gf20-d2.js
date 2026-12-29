/**
 * Deep dive gf20d2 of the GEB foundations (book gebf), "Tarski: truth cannot be defined inside" (plan section 4, gf20 dive 2;
 * coverage/s5.json scenes `lantern` and `rigor`): a truth formula would make the diagonal lemma's L satisfy L ↔ ¬L, so none exists
 * (Tarski 1933); the liar's systems have no consistent value (geb/quine.js consistent); three limits from one diagonal (Gödel,
 * Tarski, Turing); Gödel from Tarski and what that route costs; truth defined from outside, the hierarchy of languages and
 * Kripke's partial truth. Every value is computed by js/core/gebf/diag.js, gf20-cinema.js and js/core/geb/quine.js
 * (./gf20-values.js). The lamp is a chimney lamp: brass foot, oil font, burner, glass chimney.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, win, floor, GROUND, kerb, plaque, lamps, txt, clamp01, lamp, sensor, LAN, doors, DOORS, backWall } from './gf20-kit.js';
import { keyed, fr, stage as stageBy, T6, beats as B } from './gf18-play.js';
import { shotAt, slate } from './gf18-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf20-values.js';
import { lantern } from '../../../../core/cinema/props.js';
import { PROOFS as ALL } from './gf20-rigor.js';

export const PAT = Object.freeze({ lantern: 'owwwwo', doors: 'oooooo', outside: 'ooooo', rigor: 'oo' });
/** What a phone shows at each caption: t the thing the caption speaks of, f the slate (a line that is pure formula, only on w). */
export const MARK = Object.freeze({ lantern: 'tfffft', doors: 'tttttt', outside: 'ttttt', rigor: 'tt' });
const stage = (o, pat, thing) => stageBy(o, pat, thing, MARK[o.id]);
const T5 = T6.slice(0, 5);
const LANP = fr([-2.6, -0.6, 0], 5.2);
export const PLAY = Object.freeze(keyed({
  id: 'gf20d2',
  title: 'Tarski: truth cannot be defined inside',
  scenes: [
    stage({
      id: 'lantern', dur: 24, title: 'A lantern that says it is dark',
      beats: B(T6, [
        'A lantern bears a plaque about itself: "this lantern is dark".',
        { say: 'Suppose True(x) defined truth in ℕ: True(⌜A⌝) ↔ A for every sentence A.', concept: 'Tarski\'s undefinability' },
        'Diagonal lemma on ¬True: Q ⊢ L ↔ ¬True(⌜L⌝), true in ℕ.',
        'With the definition, L ↔ ¬L is true in ℕ: impossible.',
        'So no formula defines arithmetical truth: Tarski 1933. ∎',
        'In words the lantern flickers; in arithmetic it proves no sensor exists.',
      ]),
    }, PAT.lantern, [[-2.2, -0.7, 0], 5.8, LANP]),
    stage({
      id: 'doors', dur: 24, title: 'Three doors, one diagonal',
      beats: B(T6, [
        'Three limits from one diagonal: ψ = ¬Prov, ψ = ¬True, a contrary program.',
        'Gödel: provability is definable, by Prov, and it differs from truth.',
        'Tarski: truth is not definable in the language at all.',
        'Turing: halting is undecidable; the recursion theorem supplies the fixed point.',
        'Gödel from Tarski: Prov is definable and truth is not, so they differ.',
        'That route needs a sound T and names no sentence; Gödel\'s names G.',
      ]),
    }, PAT.doors, [[-2.6, -0.75, 0], 6.4, fr([-2.6, -0.55, 0], 5.6)]),
    stage({
      id: 'outside', dur: 20, title: 'Truth from one level up',
      beats: B(T5, [
        'Truth can be defined from outside, in a richer language.',
        'By clauses: ¬A true when A is not; ∀x A(x) when each A(n̄) is.',
        'That richer language\'s own truth needs a richer one again.',
        'Kripke 1975: one language, a partial truth; the liar gets no value.',
        'GEB\'s strange loops live here: truth is spoken of one level up.',
      ]),
    }, PAT.outside, [[-2.5, -0.55, 0], 6.4, fr([-2.5, -0.35, 0], 5.4)]),
    stage({
      id: 'rigor', dur: 12, title: 'The liars, counted',
      beats: B([0.4, 5.6], [
        `Two independent counts agree on all ${V.SYSTEMS20.length} systems; ${V.NO_FIT} have no consistent value.`,
        'These runs test our count; Tarski\'s theorem is proved on paper.',
      ]),
    }, PAT.rigor, [[-2.3, -0.8, 0], 7.0, fr([-2.3, -0.4, 0], 6.4)]),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words; read before the design: the Open Logic Project, "Incompleteness and Provability" (Theorem inp.14: the set of true sentences of arithmetic is not definable in arithmetic, by the fixed-point lemma; Tarski\'s condition that \'X\' is true if and only if X; CC BY); the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems" (section 4.1: Tarski\'s theorem); Wikipedia, "Tarski\'s undefinability theorem" (Tarski 1933; the liar S ↔ ¬True(g(S)); a metalanguage must be stronger; Gödel found it in 1930-31 and did not publish it); on how the thing shown is built: Wikipedia, "Kerosene lamp" (a font of fuel, a wick in a burner raised by a knob, a glass chimney over the burner)',
  href: 'https://builds.openlogicproject.org/content/incompleteness/incompleteness-provability/incompleteness-provability.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every count is our own computation. Tarski\'s theorem is proved on paper, step by step on screen; our runs test our count of the liar systems.',
});

/** This dive's own anchors (the dive kit's mod.ANCHORS): things of a lamp room. */
export const ANCHORS = Group('Lamp room', Anchor('door', 'opens on one limit theorem'), Anchor('lamp', 'lights when one case is checked'), Anchor('shelf', 'holds one level of language above another'));
export const CAST = Object.freeze([
  part('Tarski\'s theorem', 'lantern', 'brass', 'lantern',
    'the lantern is the sentence L; the plaque "this lantern is dark" is ¬True(⌜L⌝); the brass sensor wired to it is the supposed formula True', 'a chimney lamp on a stone pedestal, a brass sensor box wired to its burner, a plaque beside',
    'gf20d2.lantern', 'In natural language the lantern merely flickers; in arithmetic the same reasoning proves that no sensor formula exists at all.'),
  part('three limits, one diagonal', 'door', 'wood', 'doors',
    'each door is one choice of ψ in the same diagonal construction: ¬Prov, ¬True, the contrary program', 'three wooden doors in one stone wall, the theorem named above each',
    'gf20d2.doors', 'Doors lead to rooms that are separate; the three theorems are one construction, and Gödel\'s follows from Tarski\'s when T is sound.'),
  part('the hierarchy of languages', 'flame', 'fire', 'outside',
    'each flame is one level\'s truth, lit from the level above: truth for a language is defined in a richer one', 'three lamps burning on three stepped stone shelves',
    'gf20d2.levels', 'A flame lights itself once lit; no level\'s truth is defined at that level, and the climb never closes.'),
  part('the liars counted', 'lamp', 'gold', 'rigor',
    'each gold lamp is one system of sentences whose count of consistent values matches our own', 'a row of brass cups on an iron rail, gold lamps lit',
    'gf20d2.rigor', 'Twenty lamps are twenty systems; Tarski\'s theorem covers every sentence of arithmetic, which no rail can hold.'),
]);

export const PROOFS = Object.freeze({
  'gf20d2.lantern': ALL['gf20d2.lantern'],
  'gf20d2.doors': ALL['gf20d2.doors'],
  'gf20d2.levels': ALL['gf20d2.levels'],
  'gf20d2.rigor': ALL['gf20d2.rigor'],
});

// ================================================ sets ===================================================================
const TL = ['True(⌜A⌝) ↔ A, every A?', 'lemma, ¬True:', '  L ↔ ¬True(⌜L⌝)', 'so L ↔ ¬L: no True ∎'];
const lanternSet = set('ln', (l) => {
  const k = shotAt(l); const L = lamp('lnl', 1, l); const gone = k >= 4 ? clamp01((l - 16.9) / 1.2) : 0;
  return [
    floor('ln-floor'),
    ...backWall('lnw', { tint: '#2b2725' }),
    ...L.pieces,
    ...plaque('lnp', LAN.x - 1.3, ['this lantern', 'is dark'], { z: 0.2, y: GROUND + 1.55, h: 0.17, float: 'a plaque on its stand' }),
    ...(gone < 0.99 ? sensor('lns', L.at.flame, { alpha: 1 - gone }) : []),
    ...slate('ln', TL, l, [1, 2, 2, 3], [1, 2, 2, 3]),
  ];
}, (l) => [
  lab('sens', 'True(x): a sensor', [LAN.x + 1.15, GROUND + 1.55, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 4.9, 5.5, 16.9, 17.5) }),
  lab('brk', 'words flicker; arithmetic proves no sensor exists', [LAN.x, GROUND + 2.45, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);
const DOOR_WORDS = ['¬Prov: Gödel', '¬True: Tarski', 'contrary: Turing'];
const doorsSet = set('dr', (l) => {
  const k = shotAt(l); const open = DOORS.xs.map((_, i) => (k === i + 1 ? clamp01((l - (4.9 + 4 * i)) / 1.0) : 0));
  return [
    floor('dr-floor'),
    ...doors('drd', open),
    ...DOORS.xs.map((x, i) => txt(`drw${i}`, DOOR_WORDS[i], [x, GROUND + 2.0, DOORS.z + 0.08 + 0.05 + 0.02], { h: 0.16, ink: k === i + 1 || k === 0 ? 'gold' : 'chalk' })),
    ...(k >= 4 ? plaque('drp', DOORS.xs[1], k === 4 ? ['Prov: definable', 'True: not definable'] : ['needs: T sound', 'gives: no sentence'], { z: 0.55, y: GROUND + 0.45, h: 0.16, inks: ['chalk', 'gold'], float: 'a plaque on its stand' }) : []),
  ];
});
/** The three shelves: level k's lamp stands one step higher than level k − 1's. */
const SHELF = Object.freeze([-4.1, -2.6, -1.1]);
const outside = set('os', (l) => {
  const k = shotAt(l);
  return [
    floor('os-floor'),
    ...backWall('osw', { tint: '#2b2725' }),
    ...SHELF.flatMap((x, i) => {
      const top = GROUND + 0.5 + 0.5 * i; const L = lantern(`os${i}`, { foot: [x, top + 0.05, 0], height: 1.0 }); const f = L.at.flame; const lit = k >= i ? 1 : 0;
      return [
        { id: `os${i}-shelf`, kind: 'slab', material: 'stone', channel: 1, tint: '#57524b', pos: [x, (GROUND + top) / 2, 0], size: [0.9, top - GROUND, 0.8], g: 40 },
        ...L.pieces,
        ...(lit ? [{ id: `os${i}-flame`, kind: 'cloud', material: 'fire', body: false, g: 200, points: (j, n) => { const u = (j + 0.5) / n; const r = 0.04 * (1 - u); return [f[0] + r * Math.sin(u * 77), f[1] - 0.03 + u * 0.17, f[2] + r * Math.cos(u * 53)]; } }] : []),
      ];
    }),
    ...SHELF.map((x, i) => txt(`osw${i}`, `level ${i}`, [x, GROUND + 1.85 + 0.5 * i, -1.35 + 0.1 + 0.05 + 0.02], { h: 0.16, ink: k === 3 ? 'chalk' : 'gold' })),
  ];
}, (l) => [
  lab('up', 'truth of level 0, defined at level 1', [SHELF[1], GROUND + 3.05, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 4.9, 5.5, 12.0, 12.4) }),
  lab('kr', 'the liar: no value', [SHELF[0], GROUND + 2.45, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 12.9, 13.5, 16.0, 16.4) }),
]);
const rigorSet = set('rq', () => [
  floor('rq-floor'),
  ...lamps('rq', -4.4, 0.21, GROUND + 1.6, -0.1, V.SYSTEMS20.length, () => true),
  ...kerb('rqk', -5.0, 0.4, 0.75, [[-2.4, `${V.SYSTEMS20.length} of ${V.SYSTEMS20.length} systems agree`, 'gold']], { h: 0.17 }),
], () => [
  lab('rows', 'one lamp per system', [-2.4, GROUND + 2.1, -0.1], { tone: 'light', size: 'xs' }),
]);

export const SETS = turnSets(PLAY, { lantern: lanternSet, doors: doorsSet, outside, rigor: rigorSet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
