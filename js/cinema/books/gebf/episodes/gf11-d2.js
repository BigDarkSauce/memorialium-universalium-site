/**
 * Deep dive gf11d2 of the GEB foundations (book gebf), "Truths beyond PA" (plan section 4, gf11 dive 2; coverage/s3.json scene
 * `bags`): Goodstein's sequences in hereditary base as sacks of sand (2, 3 and 4), the ordinal read off each term falling at
 * every step, the end base of G(4), Kirby–Paris; Robinson's Q, 2 + 2 = 4 in Q, the yard as a countermodel to 0 + a = a;
 * Paris–Harrington and the hydra stated; why a Π1 sentence independent of PA would be true.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, proof, inksFor, GROUND, ease, lerp, plaque, kerb, tray, counters, turntable, sack, heap, hydra } from './gf11-kit.js';
import { phoned, cuts, fr } from './gf11-play.js';
import * as V from './gf11-values.js';

export { PROOFS } from './gf11-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shots = (ts) => [{ at: ts[0], ...first }, ...ts.slice(1).map(step)];
const wide = (d) => [at(0, [0.0, 0.7, 10.6], [0.0, -0.1, 0], 11), at(d, [0.3, 0.8, 10.2], [0.1, -0.1, 0], 11)];
const SLATE = [3.3, -0.3, -0.2];
const T = [0.4, 4.4, 8.4, 12.4, 16.4, 20.4];
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** a^digits written with real superscripts where they exist (2·3^2 → 2·3²); ω^ω and ω^(…) stay as they are. */
const sup = (s) => s.replace(/\^(\d+)/g, (_, d) => [...d].map((c) => SUP[c]).join(''));
const R = V.G4_ROWS;

const PH = Object.freeze({
  sacks: fr([-2.5, -1.1, 0], 5.4), slate: fr([3.3, -0.3, 0], 4.6), trays: fr([-2.6, -1.1, 0], 5.0), hydra: fr([-2.6, -0.9, 0], 4.8),
});

export const PLAY = Object.freeze(keyed({
  id: 'gf11d2',
  title: 'Truths beyond PA',
  scenes: [
    {
      id: 'bags', dur: 24, title: 'Sand in nested sacks',
      beats: [
        { at: T[0], say: `Hereditary base 2: 4 = ${sup(R[0].her)}, and every exponent in base 2 too.`, concept: 'Goodstein\'s theorem' },
        { at: T[1], say: `One step: put 3 for every 2, subtract 1: 3³ − 1 = ${R[1].n}.` },
        { at: T[2], say: `${R[1].n} = ${sup(R[1].her)}; put 4 for 3, subtract 1: ${R[2].n}.` },
        { at: T[3], say: `From 3: ${V.G3.join(', ')}. From 2: ${V.G2.join(', ')}.` },
        { at: T[4], say: `From 4: ${V.G4.join(', ')}, … rising.` },
        { at: T[5], say: `It still reaches 0, when the base is ${sup(V.G4_END_TEXT)}.` },
      ],
      camera: phoned(wide(24), cuts([[0, PH.sacks], [13.1, PH.slate], [21.1, PH.sacks]])),
      shots: shots(T),
    },
    {
      id: 'ordinals', dur: 22, title: 'The order of nesting',
      beats: [
        { at: T[0], say: `Put ω for the base: ${R[1].n} becomes ${sup(R[1].ord)}.` },
        { at: T[1], say: 'Changing the base leaves this ordinal alone; subtracting 1 always lowers it.' },
        { at: T[2], say: `${sup(R[1].ord).replace(/ /g, '')}, then ${sup(R[2].ord).replace(/ /g, '')}, then ${sup(R[3].ord).replace(/ /g, '')}: falling.` },
        { at: T[3], say: 'Ordinals below ε0 allow no endless fall, so the sequence ends.', concept: 'ε0' },
        { at: T[4], say: 'Goodstein proved it in 1944; Kirby and Paris, 1982: PA cannot.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.sacks], [9.1, PH.slate], [13.1, PH.sacks]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'robinson', dur: 22, title: 'Robinson\'s seven axioms',
      model: 'our toy yard: the numbers and α, β',
      beats: [
        { at: T[0], say: 'Robinson\'s Q: PA without induction, plus: every nonzero number is a successor.', concept: 'Robinson\'s Q' },
        { at: T[1], say: `Q proves each closed sum: SS0 + SS0 = SSSS0 in ${V.TWO_TWO.length} checked lines.` },
        { at: T[2], say: `The yard meets all seven (checked on 0 to ${V.MODEL_K}, α, β), with 0+α=${V.ZERO_ALPHA}.` },
        { at: T[3], say: 'So Q cannot prove ∀a (0 + a = a).' },
        { at: T[4], say: 'Weak as it is, Q represents every computable function (gf19).' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.slate], [5.1, PH.trays], [9.1, PH.slate], [13.1, PH.trays], [17.1, PH.slate]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'beyond', dur: 18, title: 'More truths out of reach',
      beats: [
        { at: T[0], say: 'Paris–Harrington, 1977: a strengthened finite Ramsey theorem, true and unprovable in PA.' },
        { at: T[1], say: 'The hydra game: Hercules always wins, but PA cannot prove it.' },
        { at: T[2], say: 'Goldbach? A counterexample would be a number Q could check.' },
        { at: T[3], say: 'So if PA could neither prove nor refute it, Goldbach would be true.' },
      ],
      camera: phoned(wide(18), cuts([[0, PH.hydra], [9.1, PH.slate]])),
      shots: shots(T.slice(0, 4)),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: hereditary base notation and Goodstein\'s theorem by ordinals below ε0, Kirby and Paris, Robinson arithmetic and its countermodel, Paris–Harrington and the hydra; read before the design: V. Gitman, "Introduction to nonstandard models of arithmetic" (open seminar slides, 2015), and the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems"; on Wikipedia, "Goodstein\'s theorem" and "Robinson arithmetic"; on how a sandbag is filled and tied, Wikipedia, "Sandbag" (CC BY-SA 4.0)',
  href: 'https://plato.stanford.edu/entries/goedel-incompleteness/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every Goodstein term, hereditary form, ordinal and the end base are computed by js/core/gebf/peano.js (BigInt); 2 + 2 = 4 in Q is checked by js/core/geb/tnt-derive.js; the yard is js/core/geb/tnt-model.js; Goodstein\'s and Kirby–Paris\'s theorems, Paris–Harrington and the hydra are stated with their sources, not proved here.',
});

// ================================================ the sacks ================================================================
/** The sacks for a hereditary tree at base b: coef sacks for each power (a smaller sack sitting in one whose exponent is ≥ b), heaps for units. */
function sacksFor(id, tree, b, x0, label) {
  const out = []; const words = []; let x = x0;
  for (const t of tree) {
    const e = V.P.evalTree(t.exp, b); const nested = t.exp.some((u) => u.exp.length > 0);
    for (let c = 0; c < Number(t.coef); c += 1) {
      const k = out.length;
      if (e === 0n) { out.push(heap(`${id}u${k}`, x + 0.14, 0.05, 0.17, { g: 130 })); words.push([x + 0.14, '1']); x += 0.44; continue; }
      const r = 0.17 + 0.07 * Math.min(Number(e), 3); const H = 0.4 + 0.12 * Math.min(Number(e), 3);
      out.push(...sack(`${id}s${k}`, x + r, 0, r, H));
      if (nested) out.push(...sack(`${id}n${k}`, x + r, 0, r * 0.45, H * 0.5, { y: GROUND + H * 0.82 - 0.02, tint: '#c8a878', grains: 40 }));
      words.push([x + r, label(e)]); x += 2 * r + 0.14;
    }
  }
  return { pieces: out, words, x1: x };
}
const powLabel = (b) => (e) => (e === 1n ? String(b) : sup(`${b}^${e}`));
const ordLabel = (e) => (e === 1n ? 'ω' : e === 2n ? 'ω²' : `ω^${e}`);
const stage = (id, k, label, l, from) => {
  const row = R[k]; const S = sacksFor(`${id}${k}`, row.tree, row.base, -4.8, label(row.base));
  // the kerb stands nearer the camera than the sacks, so each word is placed where its sack's centre falls seen from the camera
  const KZ = 0.5; const par = (x) => CAM_X + (x - CAM_X) * (CAM_Z - KZ) / CAM_Z;
  const x1 = Math.max(-1.6, S.x1) + 0.7; const words = [...S.words.map(([x, w]) => [par(x), w]), [par(x1 - 0.38), `= ${row.n}`, 'gold']];
  return [...S.pieces.map((p) => ({ ...p, ...(from !== undefined ? { from } : {}) })), ...kerb(`${id}k${k}`, par(-4.95), par(x1), KZ, words, { h: 0.13, H: 0.14, ...(from !== undefined ? { from } : {}) })];
};
const CAM_X = 0.15; const CAM_Z = 10.4;
const kAt = (l, ts) => ts.filter((t) => l >= t).length - 1;

const BAGL = ['hereditary base b: every', '  exponent in base b too', 'step: b → b + 1, then − 1', `4 = ${sup(R[0].her)} → 3³ − 1 = ${R[1].n}`, `${R[1].n} = ${sup(R[1].her)}`, `  → ${R[2].n}`, `from 3: ${V.G3.join(', ')}`, `from 2: ${V.G2.join(', ')}`, `from 4: ${V.G4.slice(0, 6).join(', ')},`, `  ${V.G4.slice(6).join(', ')}, …`, 'reaches 0 at base', `  ${sup(V.G4_END_TEXT)}`];
const bags = set('bg', (l) => {
  const k = Math.max(0, kAt(l, T)); const row = R[k];
  return [
    floor('bg-floor'),
    ...stage('bg', k, (b) => (k === 0 ? () => sup(R[0].her) : powLabel(b)), l, undefined),
    ...proof('bg-pf', SLATE, BAGL, { h: 0.14, froms: [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5], inks: inksFor(l, T, [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]) }),
  ];
}, (l) => [
  lab('thief', 'it ends because of the nesting', [-2.7, GROUND + 1.6, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 21.0, 21.6) }),
]);

// ================================================ ordinals =================================================================
const ORDL = [`${R[1].n} → ${sup(R[1].ord)}`, 'new base: same ordinal', 'minus 1: a smaller one', ...[1, 2, 3, 4, 5].map((k) => `${String(R[k].n).padStart(3)}  ${sup(R[k].ord)}`), 'no endless fall below ε0', 'Goodstein 1944;', '  Kirby–Paris 1982: PA ⊬'];
const ORD_K = [1, 2, 3, 4, 5];
const ordinals = set('od', (l) => {
  const k = ORD_K[Math.max(0, kAt(l, T.slice(0, 5)))]; const row = R[k];
  return [
    floor('od-floor'),
    ...stage('od', k, () => ordLabel, l, undefined),
    ...proof('od-pf', SLATE, ORDL, { h: 0.14, froms: [0, 1, 1, 2, 2, 2, 2, 2, 3, 4, 4], inks: inksFor(l, T, [0, 1, 1, 2, 2, 2, 2, 2, 3, 4, 4]) }),
  ];
}, (l) => [
  lab('rank', 'the sacks shrink in rank, not in sand', [-2.9, GROUND + 1.6, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ robinson =================================================================
const LT = -4.0; const RT = -2.3;
const QL = ['Q1  Sx ≠ 0', 'Q2  Sx = Sy → x = y', 'Q3  x ≠ 0 → ∃y x = Sy', 'Q4  x + 0 = x', 'Q5  x + Sy = S(x + y)', 'Q6  x · 0 = 0', 'Q7  x · Sy = x · y + x', `SS0+SS0=SSSS0: ${V.TWO_TWO.length} lines`, `yard: all 7 hold;`, `  0 + α = ${V.ZERO_ALPHA}`, 'Q represents every', '  computable function'];
const robinson = set('rb', (l) => {
  const v = ease((l - 5.0) / 1.2);
  const pts = [[LT - 0.4, 0], [LT - 0.14, 0], ...[0, 1].map((i) => [lerp(RT - 0.13 + 0.26 * i, LT + 0.12 + 0.26 * i, v), 0])];
  const Tt = turntable('rbt', -0.6, -0.4, 0.42, l * 0.3);
  return [
    floor('rb-floor'),
    ...tray('rbt0', LT, 0, 1.2), ...tray('rbt1', RT, 0, 1.2),
    counters('rb-n', pts),
    ...Tt.pieces,
    ...kerb('rb-pa', LT - 0.6, LT + 0.6, 0.95, [[LT, 'SS0 + SS0']], { h: 0.12, H: 0.14 }),
    ...plaque('rb-pt', -0.6, ['α, β:', 'Sα = α'], { z: -1.25, h: 0.13, ink: 'gold', from: 2 }),
    ...proof('rb-pf', SLATE, QL, { h: 0.14, froms: [0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 4, 4], inks: inksFor(l, T, [0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 4, 4]) }),
  ];
}, (l) => [
  lab('law', 'every closed sum, but not the law', [-2.6, GROUND + 1.4, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 13.0, 13.6, 16.4, 17.0) }),
]);

// ================================================ beyond =================================================================
const HEADS0 = [[-0.45, 0.35], [0, 0.55], [0.45, 0.35]];
const HEADS1 = [[-0.45, 0.35], [0.45, 0.35]];
const HEADS2 = [[-0.6, 0.3], [-0.3, 0.5], [0.3, 0.5], [0.6, 0.3]];
const BEYL = ['Paris–Harrington 1977:', '  a finite Ramsey theorem', 'the hydra game', 'true, unprovable in PA', 'Goldbach: ∀n, a checkable', '  fact about n', 'false ⇒ Q refutes it', 'independent ⇒ true'];
const beyond = set('by', (l) => [
  floor('by-floor'),
  ...hydra('byh', -3.2, 0, l < 5.0 ? HEADS0 : l < 6.6 ? HEADS1 : HEADS2),
  ...sack('bys0', -1.2, 0.1, 0.3, 0.6),
  heap('by-u', -0.55, 0.2),
  ...plaque('by-ph', -3.2, ['cut one head:', 'more grow back'], { z: 0.75, h: 0.12, from: 1 }),
  ...proof('by-pf', SLATE, BEYL, { h: 0.15, froms: [0, 0, 1, 1, 2, 2, 2, 3], inks: inksFor(l, T, [0, 0, 1, 1, 2, 2, 2, 3]) }),
]);

export const SETS = Object.freeze({ bags, ordinals, robinson, beyond });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('Goodstein sequences', 'sand', 'sand', 'bags',
    'sacks of sand are the powers of the base, loose heaps the units; a step swaps every sack for one of the next size and takes away one unit', 'hessian sacks standing open with sand in their mouths, loose heaps beside them, sizes on a kerb in front',
    'gf11d2.bags', 'The sand count is real; the reason it must end is the order of nesting (ordinals up to ε0), which PA cannot climb.'),
  part('the order of nesting', 'cord', 'thread', 'bags',
    'the cord tied round each sack marks its rank, ω² or ω; ranks never change when the base grows, and they fall when a unit is taken', 'a dark cord tied round the neck of each sack',
    'gf11d2.ordinals', 'A cord is the same on a big sack and a small one; the rank it stands for is an ordinal, which no amount of sand measures.'),
  part('a numeral', 'counter', 'stone', 'robinson',
    'each stone counter is one S of a numeral; SS0 + SS0 moves the second pair into the first tray, four in all', 'stone counters in two wooden trays, two and two, then four',
    'gf11d2.robinson', 'Counters move by hand; in Q the sum is computed by two axioms and a chain of equalities, line by line.'),
  part('a countermodel to Q', 'turntable', 'brass', 'robinson',
    'the turntable is α, its own successor, so every nonzero element still has a predecessor and Q\'s axioms hold, yet 0 + α is β', 'a brass turntable in a stone pit beside the trays',
    'gf11d2.qmodel', 'The yard is a toy of fifteen elements checked; Q has other countermodels, and none of them is a model of PA.'),
]);
