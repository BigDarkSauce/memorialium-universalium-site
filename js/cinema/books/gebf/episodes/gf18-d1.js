/**
 * Deep dive gf18d1 of the GEB foundations (book gebf), "Sequences hidden in remainders: the β-function" (plan section 4, gf18
 * dive 1; coverage/s5.json scenes `wheels` and `rigor`): why a formula of +, · cannot speak of lists directly; Gödel's
 * β(c, d, i) = c mod (1 + (i+1)d) as gear wheels with 1 + (i+1)d teeth turned c clicks; (2, 0, 3) stored by d = 2, c = 80 and by the
 * textbook d = 3! = 6, c = 611; the factorial moduli are pairwise coprime, proved; Sunzi's remainder theorem proved by induction;
 * (3, 1, 4, 1) by d = 4, c = 9793; powers written with β; Presburger's + alone; the hold; 84 of 84. Every value is computed by
 * js/core/gebf/arith.js and gf18-cinema.js (./gf18-values.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, kerb, plaque, textBoard, gears, lamps, clamp01 } from './gf18-kit.js';
import { keyed, fr, stage as stageBy, T6, beats as B } from './gf18-play.js';
import { turnSets } from './gf17.js';
import { HOLD, START, layout as holdLayout } from './gf18-hold.js';
import * as V from './gf18-values.js';
import * as Ar from '../../../../core/gebf/arith.js';
import * as Gc from '../../../../core/gebf/gf18-cinema.js';
import { PROOFS as ALL } from './gf18-rigor.js';
import { P } from '../../../dive-kit.js';

const shotAt = (l, times = T6) => Math.max(0, times.filter((t) => l >= t).length - 1);
const slate = (id, lines, l, froms, lights, n) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, T6.slice(0, n), lights) });

export const PAT = Object.freeze({ need: 'owwo', wheels: 'oooooo', coprime: 'owwwoo', crt: 'owwoo', power: 'oowo', hold: 'ooo', rigor: 'oo' });
/** What a phone shows at each caption: t the thing the caption speaks of, f the slate (a line that is pure formula, only on w). */
export const MARK = Object.freeze({ need: 'tfft', wheels: 'tttttt', coprime: 'tffftt', crt: 'tfftt', power: 'ttft', hold: 'ttt', rigor: 'tt' });
const stage = (o, pat, thing) => stageBy(o, pat, thing, MARK[o.id]);
const WH = [[-2.2, -0.75, 0], 7.2, fr([-1.85, -0.1, 0], 6.6)];
const W3 = Object.freeze([-4.2, -2.45, -0.7]);
const W4 = Object.freeze([-4.6, -3.4, -2.0, -0.45]);
const WLX = Object.freeze([-4.6, -2.6, 0.0]);

/** The clicks the wheels show at local time l of `wheels`: turning to 80 in the second caption, on to 105 in the fourth. */
export const clicksAt = (l) => (l < 4.9 ? 0 : l < 8.4 ? Math.round(V.CLICK * clamp01((l - 4.9) / 2.8)) : l < 12.4 ? V.CLICK : l < 16.4 ? V.CLICK + Math.round((V.REAL - V.CLICK) * clamp01((l - 12.9) / 2.4)) : V.WF.c);
/** The wheels at each caption of `wheels`: the moduli for d = 2 four times, then d = 6, then d = 3. */
export const WHEELS_AT = Object.freeze([V.W.moduli, V.W.moduli, V.W.moduli, V.W.moduli, V.WF.moduli, [4, 7, 10]]);
const reads = (ms, c) => ms.map((m) => Number(BigInt(c) % BigInt(m)));

export const PLAY = Object.freeze(keyed({
  id: 'gf18d1',
  title: 'Sequences hidden in remainders: the β-function',
  scenes: [
    stage({
      id: 'need', dur: 16, title: 'Arithmetic has no lists',
      beats: B(T6, [
        'Peano arithmetic has 0, S, + and ·, and no symbol for powers.',
        'y = xⁿ needs a list 1, x, …, xⁿ; formulas quantify only numbers.',
        { say: 'Gödel 1931: store a whole list in two numbers, c and d.', concept: 'Gödel\'s β-function' },
        'β(c, d, i) is the remainder of c on division by 1 + (i+1)d.',
      ]),
    }, PAT.need, [[-2.45, -1.05, 0], 6.4, fr([-2.4, -0.1, 0], 5.5)]),
    stage({
      id: 'wheels', dur: 24, title: 'Wheels that read remainders',
      beats: B(T6, [
        `Take d = ${V.W.d}: the moduli are ${V.W.moduli.join(', ')}, one gear wheel each.`,
        'Turn c clicks: each wheel shows the remainder of c by its teeth.',
        `At c = ${V.CLICK} they read ${reads(V.W.moduli, V.CLICK).join(', ')}: the list is stored.`,
        `All read 0 again at ${V.REAL} = ${V.W.moduli.join('·')}, and then repeat.`,
        `Textbook d = 3! = ${V.WF.d}: moduli ${V.WF.moduli.join(', ')}, c = ${V.WF.c}.`,
        `With d = 3 the moduli 4, 7, 10 share 2: ${V.W3_FAIL ? 'a c exists' : 'no c exists'}.`,
      ]),
    }, PAT.wheels, WH),
    stage({
      id: 'coprime', dur: 24, title: 'Why k! makes the wheels coprime',
      beats: B(T6, [
        'Choose k at least the length and every entry; put d = k!.',
        'A prime dividing mᵢ and mⱼ also divides their difference (j − i)d.',
        'It cannot divide d: then it would miss mᵢ = 1 + (i+1)d.',
        'So it divides j − i ≤ k, hence k! = d. Contradiction. ∎',
        `Tested for k up to 7: ${V.FACT_PAIRS.pairs} pairs of moduli, ${V.FACT_PAIRS.bad} share a factor.`,
        `Swap the 5-wheel for a 6: only ${V.SIX.appear} of ${V.SIX.possible} readings ever appear.`,
      ]),
    }, PAT.coprime, WH),
    stage({
      id: 'crt', dur: 20, title: 'Sunzi\'s remainder theorem',
      beats: B(T6, [
        { say: 'Sunzi\'s theorem: coprime moduli can show any remainders at once.', concept: 'Chinese remainder theorem' },
        'Induction: c′ solves the first n − 1; M is their product.',
        'Bézout gives uM ≡ 1; adding a multiple kM fixes the last. ∎',
        `For 3, 1, 4, 1: d = ${V.W4.d}, c = ${V.W4.c}.`,
        `The Open Logic Project's d = lcm(1..j) gives d = ${V.WL.d}, c = ${V.WL.c}.`,
      ]),
    }, PAT.crt, [[-2.0, -0.75, 0], 7.8, fr([-1.95, -0.1, 0], 7.4)]),
    stage({
      id: 'power', dur: 16, title: 'Powers with plus and times alone',
      beats: B(T6, [
        'y = xⁿ: some c, d store 1, x, x², …, ending at y.',
        `Powers of 2 to ${V.POW.seq.at(-1)}: d = ${V.POW.d}, c = ${V.POW.c}; ${V.POW.back.every((v, i) => v === V.POW.seq[i]) ? 'all read back' : 'misread'}.`,
        'So every primitive recursive function is defined with + and · alone.',
        'Presburger 1929: with + alone, arithmetic is complete and decidable; no β.',
      ]),
    }, PAT.power, WH),
    stage({
      id: 'hold', dur: 14, title: 'Store a sequence in three wheels',
      beats: B([0.4, 4.4, 8.6], [
        'Your turn: store 2, 0, 3 in three wheels.',
        'Set d for the teeth and c for the clicks.',
        'Released when every wheel reads its target and no teeth share a factor.',
      ]),
      hold: { at: 9.4, id: 'wheels' },
    }, PAT.hold, [[-1.5, -0.8, 0], 8.0, fr([-2.3, -0.1, 0], 5.8)]),
    stage({
      id: 'rigor', dur: 12, title: 'The cases, counted',
      beats: B([0.4, 5.6], [
        `All lists of length 1 to 3, entries up to 3: ${V.BETA_ALL.witnessed} of ${V.BETA_ALL.sequences}.`,
        'These runs test our code. The β-lemma itself is proved on paper.',
      ]),
    }, PAT.rigor, WH),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words; read before the design: the Open Logic Project, "Representability in Q", section "The Beta Function Lemma" (Gödel\'s β, Sunzi\'s theorem, moduli 1 + (i+1)·d with d = lcm(1, …, j) proved relatively prime; open textbook, CC BY); Wikipedia, "Chinese remainder theorem" (the statement for pairwise coprime moduli, Sunzi Suanjing, Qin Jiushao 1247, the proof by Bézout and induction, the condition for moduli that are not coprime); the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems" (an effective coding, needed by the argument); on how a gear is built: Wikipedia, "Gear" (teeth, tooth counts, coprime counts for even wear)',
  href: 'https://builds.openlogicproject.org/content/incompleteness/representability-in-q/representability-in-q.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every c, d, modulus and reading is our own computation. The wheels picture the remainders; the lemma needs only that c exists, not that anything turns.',
});

/** This dive's own anchors (the dive kit's mod.ANCHORS): concrete things of a clockwork that counts. */
export const ANCHORS = Group('Clockwork', Anchor('axle', 'carries each wheel on its own centre'), Anchor('counter', 'clicks off the turns of the drive'), Anchor('lamp', 'lights when a case is checked'));
export const CAST = Object.freeze([
  part('the beta-function', 'gear', 'brass', 'wheels',
    'each gear has 1 + (i+1)d teeth; turned c clicks from its mark, it shows the remainder of c by its teeth, β(c, d, i)', 'brass spur gears on iron axles out of a stone back plate, a gold mark on one tooth, an iron pointer above',
    'gf18d1.wheels', 'Swap the 5-wheel for a 6-wheel, not coprime with 3, and readings that never appear are counted: coprime or some lists cannot be stored.'),
  part('coprime moduli', 'axle', 'iron', 'coprime',
    'each wheel turns on its own iron axle out of one plate; the axles stand apart as the moduli share no prime', 'iron axles out of the stone back plate under each gear',
    'gf18d1.coprime', 'Axles stand apart in space whatever the teeth; coprimality is a fact about the numbers, not about where the wheels stand.'),
  part('the remainder theorem', 'counter', 'stone', 'crt',
    'a stone counter clicks off c; for coprime wheels one count shows every chosen remainder at once', 'a stone disc counter on the plaque stand, its count in gold beside it',
    'gf18d1.crt', 'A counter climbs one click at a time to reach c; the theorem gives c at once from Bézout, with no climbing.'),
  part('the cases checked', 'lamp', 'gold', 'rigor',
    'each gold lamp is one list of length 1 to 3, lit when its wheels read it back', 'four rows of brass cups on iron rails, gold lamps lit',
    'gf18d1.rigor', 'A lit lamp shows one list tested; the lemma covers every list, which no row of lamps can hold.'),
]);

export const PROOFS = Object.freeze({
  'gf18d1.wheels': ALL['gf18d1.wheels'],
  'gf18d1.power': ALL['gf18d1.power'],
  'gf18d1.coprime': P('For k = 1..7 and d = k!, every pair of moduli 1 + (i+1)d, 1 + (j+1)d with i < j < k shares no factor (56 pairs); and in each pair no prime below 50 divides both. Negative: with d = 3 (not k! for k = 3) the moduli 4 and 10 share the prime 2.',
    () => {
      const f = Ar.factorialModuliCoprime(7); if (f.bad || f.pairs !== 56) return { ok: false, cases: f.pairs, fault: 'a pair shares a factor' };
      if (Ar.coprime([4, 7, 10])) return { ok: false, cases: 56, fault: 'd = 3 gave coprime moduli' };
      return { ok: true, cases: 56 };
    }, { cases: 56, domain: 'every pair i < j < k of factorial moduli for k = 1..7' }),
  'gf18d1.crt': P('Sunzi\'s theorem on 30 triples of coprime moduli from 2..13 with remainders chosen by a fixed rule: crt returns c below their product with every remainder right; and for 20 non-coprime triples it refuses.',
    () => {
      let cases = 0; let bad = 0; const ms = [];
      for (let a = 2; a <= 13; a += 1) for (let b = a + 1; b <= 13; b += 1) for (let c = b + 1; c <= 13; c += 1) ms.push([a, b, c]);
      for (const m of ms) {
        const r = m.map((x, i) => (x * (i + 3) + 1) % x);
        if (Ar.coprime(m)) { if (cases >= 30) continue; cases += 1; const w = Ar.crt(r, m); if (!w || w.c >= w.M || m.some((x, i) => Number(w.c % BigInt(x)) !== r[i])) return { ok: false, cases, fault: m.join(',') }; }
        else if (bad < 20) { bad += 1; cases += 1; if (Ar.crt(r, m) !== null) return { ok: false, cases, fault: `non-coprime ${m.join(',')}` }; }
      }
      return { ok: true, cases };
    }),
  'gf18d1.rigor': P('All 84 lists of length 1 to 3 with entries 0 to 3 get a witness c, d, verified remainder by remainder by β.',
    () => { const r = Ar.betaAll(3, 3); return r.witnessed === r.sequences ? { ok: true, cases: r.sequences } : { ok: false, cases: r.witnessed, fault: 'a list was not stored' }; },
    { cases: 84, domain: 'every list of length 1 to 3 with entries 0..3' }),
});

// ================================================ sets ===================================================================
const NDL = ['PA: 0, S, +, · and =', '  no symbol for xⁿ', 'β(c, d, i) = c mod', '  (1 + (i+1)·d)'];
const need = set('nd', (l) => {
  const k = shotAt(l);
  return [
    floor('nd-floor'),
    ...gears('ndg', V.W.moduli, W3, 0),
    ...kerb('ndk', -5.0, 0.4, 0.55, k === 1 ? [[-2.45, `y = xⁿ: 1, x, …, xⁿ`]] : [[-2.45, k >= 2 ? 'one number c, read by each wheel' : 'symbols: 0, S, +, ·, =']], { h: 0.16 }),
    ...slate('nd', NDL, l, [1, 1, 3, 3], [1, 1, 3, 3], 4),
  ];
});
const wheels = set('wh', (l) => {
  const k = shotAt(l); const ms = WHEELS_AT[k]; const c = k === 5 ? 0 : clicksAt(l); const rd = reads(ms, c); const target = k === 5 ? [2, 0, 3] : k === 4 ? V.SEQ : V.SEQ;
  return [
    floor('wh-floor'),
    ...gears('whg', ms, W3, c),
    ...plaque('whp', 0.75, [`c = ${k === 5 ? '?' : c}`, `d = ${k === 4 ? V.WF.d : k === 5 ? 3 : V.W.d}`], { z: 0.3, y: GROUND + 1.5, h: 0.17, inks: ['gold', 'chalk'], float: 'a plaque on its stand' }),
    ...kerb('whk', -5.0, 0.4, 0.55, ms.map((m, i) => [W3[i], k === 5 ? `${m} teeth` : `c mod ${m} = ${rd[i]}`, k === 5 ? 'rust' : rd[i] === target[i] && (k === 2 || k === 4) ? 'gold' : 'chalk']), { h: 0.165 }),
  ];
}, (l) => [
  lab('brk', 'the lemma needs only that c exists', [-1.85, GROUND + 3.15, -0.3], { tone: 'ember', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);
const CPL = ['d = k!, k ≥ n, every aᵢ', 'p | mᵢ, mⱼ ⇒ p | (j − i)d', 'p | d ⇒ p ∤ 1 + (i+1)d: so p ∤ d', '⇒ p | j − i ≤ k ⇒ p | k! = d', '  contradiction ∎'];
const coprimeSet = set('cp', (l) => {
  const k = shotAt(l); const six = k === 5;
  return [
    floor('cp-floor'),
    ...gears('cpg', six ? [3, 6, 7] : V.WF.moduli, W3, six ? 0 : V.WF.c),
    ...kerb('cpk', -5.0, 0.4, 0.55, six
      ? [[-2.45, `3, 6, 7: ${V.SIX.appear} of ${V.SIX.possible} readings appear`, 'rust']]
      : k === 4 ? [[-2.45, `${V.FACT_PAIRS.pairs} pairs: ${V.FACT_PAIRS.bad} share a factor`, 'gold']] : V.WF.moduli.map((m, i) => [W3[i], `1 + ${i + 1}·6 = ${m}`]), { h: 0.165 }),
    ...slate('cp', CPL, l, [0, 1, 2, 3, 3], [0, 1, 2, 3, 3], 6),
  ];
}, (l) => [
  lab('brk', 'coprime, or some lists cannot be stored', [-1.85, GROUND + 3.15, -0.3], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);
/** The Open Logic Project's choice for (2, 0, 3), on a board: its d, moduli, c and the remainders read back. */
const LCM_LINES = [`d = lcm(1..${V.WL.j}) = ${V.WL.d}`, `moduli ${V.WL.moduli.join(', ')}`, `c = ${V.WL.c}`, `reads ${V.WL.moduli.map((m) => Number(V.WL.c % BigInt(m))).join(', ')}`];
const lcmBoard = () => { const tb = textBoard('crl', -2.4, GROUND + 1.9, -0.3, LCM_LINES, { h: 0.18 }); return [...tb.pieces, ...LCM_LINES.map((t, r) => txt(`crl-l${r}`, t, tb.at(r), { h: 0.18, align: 'left', ink: r === 2 ? 'gold' : 'chalk' }))]; };
const CRL = ['m₀ … mₙ₋₁ pairwise coprime', 'c′ solves the first n − 1', 'M = m₀ ⋯ mₙ₋₂, gcd(M, mₙ₋₁) = 1', 'uM ≡ 1: c = c′ + kM', '  k = u(rₙ₋₁ − c′) ∎'];
const crt = set('cr', (l) => {
  const k = shotAt(l); const lcmCase = k === 4; const ms = lcmCase ? V.WL.moduli : V.W4.moduli; const c = lcmCase ? V.WL.c : V.W4.c; const xs = ms.length === 4 ? W4 : WLX;
  const rd = reads(ms, c);
  return [
    floor('cr-floor'),
    ...(lcmCase ? lcmBoard() : [
      ...gears('crg', ms, xs, k >= 3 ? c : 0, { radius: (m) => 0.26 + 0.02 * m }),
      ...(k === 1 || k === 2 ? [] : [{ id: 'crc-counter', kind: 'disc', material: 'stone', channel: 1, tint: '#cfc6b8', pos: [0.95, GROUND + 1.3, 0.3], radius: 0.22, thick: 0.06, g: 30, float: 'the click counter on its plaque' },
      ...plaque('crp', 0.95, [`c = ${k >= 3 ? c : 0}`, k >= 3 ? `M = ${V.W4.M}` : 'M = ?'], { z: 0.3, y: GROUND + 0.75, h: 0.17, inks: ['gold', 'chalk'], float: 'a plaque on its stand' })]),
      ...kerb('crk', -5.0, 0.4, 0.55, ms.map((m, i) => [xs[i], k >= 3 ? `mod ${m}: ${rd[i]}` : `${m} teeth`, k >= 3 ? 'gold' : 'chalk']), { h: 0.165 }),
    ]),
    ...slate('cr', CRL, l, [0, 1, 1, 2, 2], [0, 1, 1, 2, 2], 5),
  ];
});
const POW_LINES = V.POW.moduli.map((m, i) => `${V.POW.c} mod ${m} = ${V.POW.back[i]}`);
const PWL = ['∃c ∃d: β(c, d, 0) = 1', '  β(c, d, i+1) = β(c, d, i)·x', '  β(c, d, n) = y'];
const power = set('pw', (l) => {
  const k = shotAt(l); const tb = textBoard('pwb', -2.4, GROUND + 1.9, -0.3, POW_LINES, { h: 0.17 });
  return [
    floor('pw-floor'),
    ...tb.pieces,
    ...POW_LINES.map((t, r) => txt(`pwb-l${r}`, t, tb.at(r), { h: 0.17, align: 'left', ink: k >= 1 ? 'gold' : 'chalk', from: k >= 1 ? 1 : 0 })),
    ...kerb('pwk', -5.0, 0.4, 0.55, [[-2.4, k === 3 ? 'with + alone: no β' : `d = ${V.POW.d}, c = ${V.POW.c}`, k === 3 ? 'rust' : 'chalk']], { h: 0.16 }),
    ...slate('pw', PWL, l, [0, 0, 0], [0, 0, 0], 4),
  ];
});
const holdSet = set('ho', () => holdLayout(START));
const rigor = set('rq', (l) => [
  floor('rq-floor'),
  ...[0, 1, 2, 3].flatMap((r) => lamps(`rq${r}`, -4.7, 0.21, GROUND + 2.6 - r * 0.55, -0.2 + r * 0.2, 21, () => true)),
  ...kerb('rqk', -5.0, 0.4, 0.55, [[-2.45, `${V.BETA_ALL.witnessed} of ${V.BETA_ALL.sequences} lists read back`, 'gold']], { h: 0.16 }),
], (l) => [
  lab('rows', 'one lamp per list', [-2.45, GROUND + 3.05, -0.2], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6) }),
]);

export const SETS = turnSets(PLAY, { need, wheels, coprime: coprimeSet, crt, power, hold: holdSet, rigor }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
