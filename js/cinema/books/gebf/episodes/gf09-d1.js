/**
 * Deep dive gf09d1 of the GEB foundations (book gebf), "Bridges that carry contradictions" (plan section 4, gf09 dive 1;
 * coverage/s3.json scene `bridges`): the disk inside the Euclidean plane (a disk line is the circle x² + y² − ax − by + 1 = 0),
 * the plane inside pairs of real numbers, the reals inside sets; each bridge carries consistency back, none creates it; from
 * p and ¬p any q in seven checked lines; Hilbert's finitary hope, Gödel's second theorem stated (proved later), Gentzen's ε₀;
 * paraconsistent logic; the fog under the last island.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, plaque, island, arch, fog, diskFrame, disk, diskTube, diskDots, fullLine } from './gf09-kit.js';
import { phoned, cuts, fr } from './gf09-play.js';
import * as V from './gf09-values.js';

export { PROOFS } from './gf09-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d) => [at(0, [0.0, 0.7, 10.6], [0.0, -0.1, 0], 11), at(d, [0.3, 0.8, 10.2], [0.1, -0.1, 0], 11)];
const { fmt } = V;
const sign = (x) => (x < 0 ? '+' : '−');
const EQ = `x² + y² ${sign(V.CIRCLE.a)} ${fmt(Math.abs(V.CIRCLE.a), 3)}x ${sign(V.CIRCLE.b)} ${fmt(Math.abs(V.CIRCLE.b), 3)}y + ${fmt(V.CIRCLE.k, 0)} = 0`;

const PH = Object.freeze({
  islands: fr([-1.9, -1.0, 0], 6.4), slate: fr([3.4, -0.3, 0], 4.6), disk: fr([-2.6, -0.5, 0], 4.2),
  stone: fr([-2.7, -0.9, 0], 4.6), fogL: fr([-2.4, -0.9, 0], 4.8),
});

export const PLAY = Object.freeze(keyed({
  id: 'gf09d1',
  title: 'Bridges that carry contradictions',
  scenes: [
    {
      id: 'bridges', dur: 24, title: 'A chain of bridges',
      beats: [
        { at: 0.4, say: 'The disk is built from circles of the plane: each disk line is one.' },
        { at: 4.4, say: 'A hyperbolic contradiction would cross this bridge as a Euclidean one.' },
        { at: 8.4, say: 'Coordinates carry the plane into pairs of real numbers; the reals sit in sets.' },
        { at: 12.6, say: 'So consistency travels back: sets to reals to plane to disk.' },
        { at: 16.6, say: 'Each bridge carries it; none creates it. The chain stops at sets.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.disk], [5.1, PH.slate], [9.1, PH.islands], [17.3, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.6)],
    },
    {
      id: 'explosion', dur: 22, title: 'One contradiction, every sentence',
      beats: [
        { at: 0.4, say: 'Why consistency matters: from p and ¬p, any q follows.' },
        { at: 4.4, say: `Seven lines, two axioms, three steps of modus ponens: ${V.EXPLODE_FAULTS.length ? 'faults' : 'every line checks'}.` },
        { at: 8.6, say: 'An inconsistent theory proves everything, so it describes nothing.' },
        { at: 12.8, say: 'Paraconsistent logics block the spread, giving up rules like disjunctive syllogism.' },
        { at: 17.2, say: 'Classical logic, and TNT, keep the explosion.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.slate], [9.3, PH.stone], [13.5, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(12.8)],
    },
    {
      id: 'hilbert', dur: 22, title: 'Fog under the last island',
      beats: [
        { at: 0.4, say: 'Hilbert, 1921: prove arithmetic consistent by safe reasoning about finite strings.' },
        { at: 4.4, say: 'That reasoning can be coded in arithmetic: a proof of Con(PA) inside PA.' },
        { at: 8.6, say: 'Gödel\'s second theorem forbids it, for consistent, listable theories with enough arithmetic.' },
        { at: 12.8, say: 'Stated here, proved later in the palace: gf21.' },
        { at: 17.0, say: 'Gentzen, 1936: consistent, using induction up to ε₀, outside PA.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.fogL], [5.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(17.0)],
    },
    {
      id: 'evidence', dur: 16, title: 'What we trust, and why',
      beats: [
        { at: 0.4, say: 'Evidence for PA: ℕ itself is a model, if we accept ℕ.' },
        { at: 4.4, say: 'Gentzen isolates the one principle a doubter must accept.' },
        { at: 8.4, say: 'Decades of use, no contradiction found. None of it is a proof inside PA.' },
      ],
      camera: phoned(wide(16), cuts([[0, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: relative consistency by interpretation (the disk in the plane, coordinates, sets), explosion in a Hilbert system, Hilbert\'s programme, Gödel\'s second incompleteness theorem (stated), Gentzen\'s consistency proof, paraconsistent logic; read before the design: the Stanford Encyclopedia of Philosophy, "Hilbert\'s Program" and "Paraconsistent Logic"; on how a stone arch bridge is built, Wikipedia, "Arch bridge" (CC BY-SA 4.0)',
  href: 'https://plato.stanford.edu/entries/hilbert-program/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The circle\'s equation is computed by js/core/gebf/models.js diskLine, the seven lines by hilbert.js explode and checked by js/core/geb/logic.js checkDerivation; Gödel\'s second theorem, Gentzen\'s proof and paraconsistent logic are stated with their sources, not proved here.',
});

// ================================================ bridges ================================================================
const D = diskFrame([-3.6, 0.35, 0], 0.75);
const CHAIN = ['disk line = Euclidean circle:', ...V.TWO.map((p) => `  through (${p.join(', ')})`), `  ${EQ}`, 'a point = a pair (x, y);', '  a line: ax + by = c', 'reals: built from sets', 'contradiction: carried up;', '  consistency: carried down', 'the chain stops at sets'];
const ISL = [[-5.1, -4.3, 'disk'], [-3.2, -2.4, 'plane'], [-1.3, -0.5, 'reals'], [0.6, 1.3, 'sets']];
const bridges = set('br', (l) => [
  floor('br-floor'),
  ...ISL.map(([a, b], k) => island(`bris${k}`, a, b, { from: k ? 2 : 0 })),
  ...[0, 1, 2].flatMap((k) => arch(`brarch${k}`, ISL[k][1] - 0.05, ISL[k + 1][0] + 0.05, { from: 2 })),
  ...ISL.map(([a, b, w], k) => txt(`br-n${k}`, w, [(a + b) / 2, GROUND + 0.15, 0.45 + 0.07], { h: 0.16, ink: 'gold', from: k ? 2 : 0 })),
  fog('br-fog', 0.3, 1.7, l, { g: 400, from: 3 }),
  ...disk('brdisk', D, { to: 2 }),
  diskTube('br-line', D, fullLine(V.TWO_LINE), { material: 'brass', tint: '#f0c050', channel: 1, thick: 0.024, to: 2 }),
  diskDots('br-pts', D, V.TWO, { to: 2 }),
  ...proof('br-pf', [3.4, -0.3, -0.2], CHAIN, { h: 0.14, froms: [0, 0, 0, 0, 2, 2, 2, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6, 16.6], [0, 0, 0, 1, 2, 2, 2, 3, 3, 4]) }),
], (l, end) => [
  lab('one', 'one way only: consistency moves back', [-2.2, GROUND + 1.55, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 13.0, 13.6, 16.2, 16.6) }),
]);

// ================================================ explosion ==============================================================
const NAMES = { premise: 'premise', K: 'axiom K', N: 'axiom N', mp: 'modus ponens' };
const LINES = V.EXPLODE.lines.map((x, k) => `${k + 1}  ${x.f}`);
const WHY = V.EXPLODE.lines.map((x) => (x.from ? `${NAMES[x.by]} ${x.from.join(', ')}` : NAMES[x.by]));
const explosion = set('ex', (l) => [
  floor('ex-floor'),
  { id: 'exstone-block', kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [-2.7, GROUND + 0.9, -0.3], size: [3.6, 1.8, 0.4], g: 160, k: 0.5 },
  ...LINES.map((t, k) => txt(`ex-l${k}`, t, [-4.35, GROUND + 1.6 - k * 0.22, -0.1 + 0.07], { h: 0.15, align: 'left', ink: l >= 4.4 && l < 8.6 ? 'gold' : 'chalk', from: k < 2 ? 0 : 1 })),
  ...plaque('ex-q', -2.7, ['from p and ¬p: q'], { z: 0.6, h: 0.15, ink: 'gold', from: 2 }),
  ...proof('ex-pf', [3.4, -0.3, -0.2], ['why each line holds:', ...WHY.map((w, k) => `${k + 1}  ${w}`), 'inconsistent: proves all', 'paraconsistent: blocks it'], { h: 0.14, froms: [1, 0, 1, 1, 1, 1, 0, 1, 2, 3], inks: inksFor(l, [4.4, 8.6, 12.8], [0, 0, 0, 0, 0, 0, 0, 0, 1, 2]) }),
], (l, end) => [
  lab('all', 'every sentence follows: true and false alike', [-2.7, GROUND + 2.15, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 9.0, 9.6, 12.4, 12.8) }),
]);

// ================================================ hilbert ================================================================
const HILB = ['Hilbert 1921: finitary', '  proof that no derivation', '  ends in 0 = 1', 'coded in arithmetic:', '  PA ⊢ Con(PA)?', 'Gödel 1931: T consistent,', '  listable, enough arithmetic', '  ⇒ T ⊬ Con(T)', 'Gentzen 1936: induction', '  up to ε₀, outside PA'];
const hilbert = set('hb', (l) => [
  floor('hb-floor'),
  island('hbis0', -5.2, -4.2), island('hbis1', -3.2, -2.2),
  ...arch('hbarch', -4.25, -3.15),
  fog('hb-fog', -2.2, -0.2, l, { g: 900 }),
  ...plaque('hb-sign', -1.2, ['fog: the second theorem,', 'met later in the palace'], { z: 0.9, h: 0.13, ink: 'gold', from: 2 }),
  ...proof('hb-pf', [3.4, -0.3, -0.2], HILB, { h: 0.14, froms: [0, 0, 0, 1, 1, 2, 2, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.6, 17.0], [0, 0, 0, 1, 1, 2, 2, 2, 3, 3]) }),
], (l, end) => [
  lab('base', 'the base under the fog: unproved', [-2.4, GROUND + 1.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
]);

// ================================================ evidence ===============================================================
const EVID = ['evidence that PA', '  is consistent:', 'ℕ is a model (if ℕ exists', '  as a completed whole)', 'Gentzen: one principle, ε₀', 'decades: no contradiction', 'none of it: a proof in PA'];
const evidence = set('ev', (l) => [
  floor('ev-floor'),
  island('evis', -4.2, -2.2),
  fog('ev-fog', -2.0, 0.2, l, { g: 600 }),
  ...proof('ev-pf', [3.4, -0.3, -0.2], EVID, { h: 0.15, froms: [0, 0, 0, 0, 1, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.4], [0, 0, 0, 0, 1, 2, 2]) }),
]);

export const SETS = Object.freeze({ bridges, explosion, hilbert, evidence });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('relative consistency', 'bridge', 'stone', 'bridges',
    'each stone arch carries one theory into another: disk into plane, plane into pairs of reals, reals into sets', 'stone arch bridges of wedge stones and a keystone between four islands',
    'gf09d1.bridges', 'Bridges carry traffic both ways; a reduction carries consistency only back, from the base up, and a contradiction only forward.'),
  part('the disk read in the plane', 'lens', 'glass', 'bridges',
    'the small glass disk is the hyperbolic plane; its gold line is a Euclidean circle whose equation the slate writes out', 'a glass disk in a brass rim beside the islands, one line through two marked points',
    'gf09d1.lens', 'The glass is a real Euclidean object; the hyperbolic plane is only the dictionary that reads its circles as lines.'),
  part('coordinates', 'ruler', 'brass', 'bridges',
    'the brass rim is the scale that turns points into pairs of numbers and lines into equations ax + by = c', 'the brass rim of the disk and the slate\'s equations',
    'gf09d1.ruler', 'A ruler measures to a tick; coordinates are exact real numbers, and their consistency is assumed, not measured.'),
  part('a theory\'s axioms set down', 'stone', 'stone', 'explosion',
    'the stone block holds the seven lines; from its first two, p and ¬p, every later line follows by an axiom or modus ponens', 'a stone block with seven lines cut in its face, a plaque reading "from p and ¬p: q"',
    'gf09d1.stone', 'Lines cut in stone look permanent; a derivation is checked by rule, and one dropped line breaks it at once.'),
]);
