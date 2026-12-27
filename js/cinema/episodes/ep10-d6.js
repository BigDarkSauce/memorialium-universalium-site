/**
 * Episode 10, deep dive 6: "Symbols, the self, and Fermant" (plan s3.dv22). It branches from the scene that lists one
 * colony state ant by ant, and goes into the Ant Fugue's last third: why active symbols carry meaning while letters do
 * not, why a brain and a colony match only from the symbol level up, one state told at three levels with the next
 * state predicted from the trigger table alone, who moves the symbols, Fermant destroyed without one ant dying and
 * Aunt Hillary rebuilt from the same ants, and Fourmi's parody of Fermat with its one-line proof. Everything shown is
 * computed (js/core/geb/fermant-cinema.js, the wired symbols of js/core/geb/minds-cinema.js).
 */
import { withModels } from '../dive-kit.js';
import { build } from '../../core/cinema/timeline.js';
import { solidity, settle } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { glyphPoints } from '../glyphs.js';
import { makeKit, fade, textBody, g01 } from './ep10-kit.js';
import { post, backLegs, floated, phonedPlay } from './ep10-stand-b.js';
import { SAMPLE, letterPurity, LETTERS, wordKind, LEVELS, describe, predict, TRIGGERS, selfDepth, beads, degrees, SHAPES, powerSums, remainderOne } from '../../core/geb/fermant-cinema.js';

// ---- what is shown ----------------------------------------------------------------------------------------------
const A_LETTER = letterPurity('a');
const PAGE = Object.freeze(Object.entries(SAMPLE).map(([kind, ws], r) => Object.freeze({ kind, text: ws.join(' '), pos: [0.9, 1.35 - r * 0.5, 0.08] })));
const STATE = Object.freeze({ kicks: { A: 5, C: 1 } });
const D = describe(STATE.kicks);
const DEPTH = selfDepth(2.2, 0.4, 0.02);
const POOL = Object.freeze([0, -1.3, 0.6]);
const MIRRORS = Object.freeze(Array.from({ length: DEPTH }, (_, k) => 1.3 * 0.4 ** k));
const N_BEADS = 24; const REACH = 0.62;
const FIG = Object.freeze({ F: beads('F', N_BEADS, 3.2, [-0.2, 0.7]), H: beads('H', N_BEADS, 3.2, [-0.2, 0.7]) });
/** The joins between beads closer than REACH (each pair once). */
const edges = (pts) => { const e = []; pts.forEach((p, i) => pts.forEach((q, j) => { if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < REACH) e.push([[p[0], p[1], -0.02], [q[0], q[1], -0.02]]); })); return e; };
const joins = (pts) => degrees(pts, REACH).reduce((a, b) => a + b, 0) / 2;
const RAIN = (i, local) => { const x = (g01(i, 31) - 0.5) * 8; const y0 = 4.5 + g01(i, 32) * 3; const y = y0 - ((local * 6 + g01(i, 33) * 9) % 9); return [x, Math.max(-1.5, y), (g01(i, 34) - 0.5) * 2]; };
export const ROW = (k, n, y, x0 = 0, r = 0.17) => Array.from({ length: n }, (_, i) => [x0 + (i - (n - 1) / 2) * r * 2.15, y, 0.1]);
const SQUARE = (n, c, r = 0.15) => { const side = Math.round(Math.sqrt(n)); return Array.from({ length: n }, (_, i) => [c[0] + ((i % side) - (side - 1) / 2) * r * 2.1, c[1] + (Math.floor(i / side) - (side - 1) / 2) * r * 2.1, 0.1]); };
/** 27 beads as a cube of three layers, 3^3. */
const CUBE = (c, r = 0.14) => Array.from({ length: 27 }, (_, i) => [c[0] + ((i % 3) - 1) * r * 2.1 + (Math.floor(i / 9) - 1) * r * 0.9, c[1] + ((Math.floor(i / 3) % 3) - 1) * r * 2.1 + (Math.floor(i / 9) - 1) * r * 0.9, 0.1 - (Math.floor(i / 9) - 1) * r * 2.1]);
const SIGNS = Object.freeze({ 2: [['+', [0, 2.0]], ['=', [-2.4, 0.9]]], 3: [['+', [-1.1, 1.7]], ['≠', [1.3, 1.7]]] });
const SOLS2 = powerSums(2); const NONE = Array.from({ length: 10 }, (_, k) => powerSums(k + 3).length).every((x) => x === 0);

// ---- the screenplay ---------------------------------------------------------------------------------------------
const cam = (at, pos, look, span = 9.8) => ({ at, pos, look, span });
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  mantel: [[0, [0.03, 1.98, -0.06], 10.4], [6.6, [0.08, 0.59, -0.03], 9.93]],
  pool: [[0, [0.04, 1.73, -0.15], 10.2], [6.4, [0.23, -0.61, 0.14], 9.75]],
  thaw: [[0, [-0.02, -0.81, 0.06], 9.6], [17.2, [0.02, 0.16, 0.01], 9.6]],
  fourmi: [[0, [0.01, 1.94, -0.05], 10.4], [6.4, [-0.06, 0.16, -0.01], 10.4]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d6',
  title: 'Symbols, the self, and Fermant',
  scenes: [
    { id: 'mantel', dur: 36, title: 'Active symbols, passive letters',
      beats: [
        { at: 0.4, say: 'Symbols, in this fugue, are active: teams of teams that wake each other.' },
        { at: 5.8, say: 'Letters and notes are passive marks, waiting for an active reader.' },
        { at: 11.0, say: `Read letter by letter: 'a' sits in ${A_LETTER.words} words of four kinds.` },
        { at: 16.2, say: 'No meaning attaches to a letter; each word names one kind.' },
        { at: 21.4, say: 'The book needs its letters, yet a summary never mentions them.' },
        { at: 26.4, say: 'Colony and brain need not match at ants and neurons, only at symbols.' },
        { at: 31.4, say: 'An anteater\'s brain is not made of ants; the match starts higher.' },
      ],
      camera: [cam(2, [0, 0.8, 10.4], [0, 0.6, 0], 10.4), cam(36, [0.4, 0.7, 10.0], [0, 0.6, 0], 10.4)],
      shots: [{ at: 0.4, key: 'mantel:page', dur: 3.4, stagger: 0.6, lift: 0.6 }, { at: 25.8, key: 'mantel:levels', dur: 2.8, stagger: 0.5, lift: 0.4 }] },
    { id: 'pool', dur: 36, title: 'One state, three tellings',
      beats: [
        { at: 0.4, say: `One state told low: each neuron on or off, ${D.low.length} facts.` },
        { at: 5.6, say: 'Told in teams: how many fire in each group, four numbers.' },
        { at: 10.8, say: 'Told high: which symbols are awake, and which wake which.' },
        { at: 16.0, say: 'From the trigger table alone, the end state is right in all 81 cases.' },
        { at: 21.2, say: 'Who moves the symbols? Nobody outside: the whole system does. Call it Aunt Hillary.' },
        { at: 26.6, say: `A calm patch mirrors the pool, itself included: ${DEPTH} images, then too small.` },
        { at: 31.4, say: 'Awareness reads itself at the symbol level, through symbols for itself.' },
      ],
      camera: [cam(2, [0, 1.6, 10.2], [0, 0.4, 0], 10.2), cam(36, [-0.4, 1.8, 9.8], [0, 0.3, 0], 10.2)],
      shots: [{ at: 0.4, key: 'pool', dur: 3.4, stagger: 0.6, lift: 0.6 }] },
    { id: 'thaw', dur: 30, title: 'Fermant, and the same ants again',
      beats: [
        { at: 0.4, say: 'Fermant, a colony, was undone by a cloudburst; not one ant died.' },
        { at: 5.6, say: 'Every part survived; the arrangement did not. Sugar could not rebuild it.' },
        { at: 11.0, say: 'Later the same ants regrouped, and Aunt Hillary was born.' },
        { at: 16.4, say: `The same ${N_BEADS} beads, different joins: a new sum, not more than the sum.` },
        { at: 22.0, say: 'Who a colony is lies in the arrangement, not in the ants.' },
      ],
      camera: [cam(2, [0, 0.9, 10.0], [0, 0.6, 0], 9.6), cam(30, [0.4, 0.8, 9.6], [0, 0.6, 0], 9.6)],
      shots: [{ at: 0.4, key: 'thaw:F', dur: 3.4, stagger: 0.6, lift: 0.6 }, { at: 6.2, key: 'thaw:rain', dur: 2.6, stagger: 0.8, lift: 0.4 }, { at: 11.0, key: 'thaw:H', dur: 3.4, stagger: 0.7, lift: 0.4 }] },
    { id: 'fourmi', dur: 36, title: 'Fourmi\'s conjecture',
      beats: [
        { at: 0.4, say: 'A parody of Fermat: 2^a + 2^b = 2^c has endless solutions.' },
        { at: 5.6, say: 'Exactly when a equals b and c is one more: 4+4=8.' },
        { at: 10.8, say: 'For bases three to twelve, none to exponent twelve: 9+9 is not 27.' },
        { at: 16.2, say: 'Why: n^a + n^b is n^a times 1 + n^k, or times 2.' },
        { at: 21.2, say: 'Divided by n, either leaves a remainder: never a power of n.' },
        { at: 26.0, say: 'A proof that small fits any margin; checking to 125,000 was the joke.' },
        { at: 31.0, say: 'The last pictures twist the first, and MU stays the final chord.' },
      ],
      camera: [cam(2, [0, 0.8, 10.4], [0, 0.6, 0], 10.4), cam(36, [-0.4, 0.7, 10.0], [0, 0.6, 0], 10.4)],
      shots: [{ at: 0.4, key: 'fourmi:2', dur: 3.2, stagger: 0.6, lift: 0.6 }, { at: 10.8, key: 'fourmi:3', dur: 2.6, stagger: 0.5, lift: 0.4 }, { at: 30.6, key: 'fourmi:end', dur: 2.4, stagger: 0.5, lift: 0.4 }] },
  ],
}, PHONE));

// ---- rigor ------------------------------------------------------------------------------------------------------
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
export const PROOFS = Object.freeze({
  'minds.letters': P('in the twenty-word sample every word names exactly one kind, while every letter found in three or more words is spread over kinds, at most two thirds of one kind', () => {
    let cases = 0;
    for (const ws of Object.values(SAMPLE)) for (const w of ws) { cases += 1; if (!wordKind(w)) return { ok: false, cases, fault: w }; }
    for (const ch of LETTERS) { const p = letterPurity(ch); if (p.words < 3) continue; cases += 1; if (p.purity > 2 / 3 + 1e-9) return { ok: false, cases, fault: ch }; }
    return { ok: true, cases };
  }),
  'minds.tellings': P('for every nudge to A and to C (81 cases) the trigger table alone predicts which symbols end awake, exactly as the neuron-by-neuron run', () => {
    let cases = 0;
    for (let A = 0; A <= 8; A += 1) for (let C = 0; C <= 8; C += 1) { cases += 1; if (JSON.stringify(describe({ A, C }).symbol) !== JSON.stringify(predict({ A, C }))) return { ok: false, cases, fault: `A ${A}, C ${C}` }; }
    return { ok: true, cases };
  }, { cases: 81, domain: 'every nudge of 0 to 8 neurons to A and to C' }),
  'minds.rearrange': P('for every pair of seven letter shapes (21 pairs) the same 24 beads make arrangements whose join graphs differ (different degree sequences)', () => {
    let cases = 0; const seq = SHAPES.map((c) => degrees(beads(c, N_BEADS, 3.2), REACH).join(','));
    for (let i = 0; i < seq.length; i += 1) for (let j = i + 1; j < seq.length; j += 1) { cases += 1; if (seq[i] === seq[j]) return { ok: false, cases, fault: `${SHAPES[i]} ~ ${SHAPES[j]}` }; }
    return { ok: true, cases };
  }, { cases: 21, domain: 'every pair of the letter shapes F, H, E, T, L, A, N' }),
  'minds.fourmi': P('2^a + 2^b = 2^c exactly when a = b and c = a + 1 (exponents to 12); for every base 3 to 12 no solution, and 1 + n^k leaves remainder 1 for every k to 12', () => {
    let cases = 0;
    for (let a = 1; a <= 12; a += 1) for (let b = a; b <= 12; b += 1) for (let c = 1; c <= 12; c += 1) { cases += 1; if ((2 ** a + 2 ** b === 2 ** c) !== (a === b && c === a + 1)) return { ok: false, cases, fault: `${a},${b},${c}` }; }
    for (let n = 3; n <= 12; n += 1) { cases += 1; if (powerSums(n).length) return { ok: false, cases, fault: `base ${n}` }; for (let k = 1; k <= 12; k += 1) { cases += 1; if (remainderOne(n, k) !== 1) return { ok: false, cases, fault: `${n}^${k}` }; } }
    return { ok: NONE && SOLS2.length === 11, cases };
  }),
  'minds.mirror': P('a patch mirroring the pool at four tenths its size, again and again, holds exactly as many images as are at least a grain wide, checked for 20 pool sizes', () => {
    let cases = 0;
    for (let k = 1; k <= 20; k += 1) { cases += 1; const R = k * 0.5; const d = selfDepth(R, 0.4, 0.02); if (!(R * 0.4 ** d >= 0.02 && R * 0.4 ** (d + 1) < 0.02)) return { ok: false, cases, fault: `R ${R}` }; }
    return { ok: true, cases };
  }),
});
const C = (stands, anchor, material, sc, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene: sc, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('letters, which mean nothing alone', 'spark', 'ember', 'mantel', 'a letter turns up in words of every kind, so it carries no meaning', 'a spark flares in every fire and is about none of them', 'minds.letters',
    'ember patterns are about nothing at all; what makes a symbol about something is left open'),
  C('one state, told at three levels', 'eddy', 'water', 'pool', 'the same state as neurons, as teams, as symbols waking symbols', 'a pool that is drops, currents and one whole at once', 'minds.tellings',
    'a reflection does not read itself; a self-symbol acts on the system it depicts'),
  C('a self-model of finite depth', 'aurora', 'glass', 'pool', 'a symbol for the whole system that is part of it', 'a sheet of light reflecting the sky it hangs in', 'minds.mirror',
    'real awareness is not a stack of shrinking copies; the depth here is only geometry'),
  C('the same ants, a new colony', 'ant colony', 'ice', 'thaw', 'identical parts in a different arrangement are a different individual', 'a colony is its arrangement of ants, not the ants', 'minds.rearrange',
    'a colony regroups with no sculptor, and keeps changing its ants while staying itself'),
  C('a remainder carried through every power', 'pulse', 'gold', 'fourmi', '1 + n^k leaves remainder 1 for every k', 'a beat that arrives the same at every wrist', 'minds.fourmi',
    'a pulse fades with distance; the remainder never does'),
]);

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Fermat\'s Last Theorem; Physical symbol system, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Fermat%27s_Last_Theorem',
  note: 'A deep dive of episode 10. Captions are original; every count, prediction and solution is computed (js/core/geb/fermant-cinema.js).',
});

// ---- the film ------------------------------------------------------------------------------------------------------
const LEVEL_ROW = (i) => [0, 2.0 - i * 0.78, 0.1];
function filmOf({ glyph = glyphPoints, n = 12000 } = {}) {
  const K = makeKit({ glyph, n });
  const hearth = (p, count) => { for (let j = 0; j < count; j += 1) p.points([[(g01(j, 41) - 0.5) * 6.2, -1.85 + g01(j, 42) * 0.5 * (1 - Math.abs(g01(j, 41) - 0.5)), 0.3 + (g01(j, 43) - 0.5) * 0.6]], 'ember', { k: 1.1 }); };
  const F = K.sets((key, p) => {
    const [name, arg] = key.split(':');
    if (name === 'mantel') {
      p.rect(1300, [0, 2.75, -0.3], [7.2, 0.9], 'stone', { body: 3, k: 0.5 });
      p.text('ANTEATER', [0, 2.75, -0.14], 0.6, 'stone', { body: 3, per: 60, tone: 'chalk' });
      if (arg === 'page') {
        p.rect(1100, [0.9, 0.6, -0.05], [5.6, 2.4], 'wax', { body: 2, k: 0.55 });
        PAGE.forEach((r) => p.text(r.text, r.pos, 0.3, 'chalk', { per: 14, body: 1 }));
      } else LEVELS.forEach((r, i) => { p.text(r.colony, [-2.0, LEVEL_ROW(i)[1], 0.1], 0.4, 'chalk', { per: 30, body: 1 }); p.text(r.brain, [2.2, LEVEL_ROW(i)[1], 0.1], 0.4, 'chalk', { per: 24, body: 1 }); });
      hearth(p, 1600);
    }
    if (name === 'pool') {
      p.disc(1800, POOL, 3.0, 'water', { plane: 'xz', body: 1, k: 0.6 });
      TRIGGERS.forEach((t, i) => p.text(t, [2.2, 3.0 - i * 0.48, 0], 0.3, 'gold', { per: 14, body: 2 }));
      p.text('AUNT HILLARY', [-2.6, 2.9, 0], 0.42, 'gold', { per: 30, body: 2 });
      for (let k = 0; k < 300; k += 1) p.points([[POOL[0] + (g01(k, 51) - 0.5) * 5.5, POOL[1] + 0.1 + g01(k, 52) * 0.35, POOL[2] + (g01(k, 53) - 0.5) * 2]], 'water', { k: 0.7 });
    }
    if (name === 'thaw') {
      if (arg === 'rain') for (let i = 0; i < 1800; i += 1) p.points([RAIN(i, 2.0)], 'water', { k: 0.9 });
      else FIG[arg].forEach((q) => p.ball(60, [q[0], q[1], 0], 0.12, 'ice', { body: 1, solidBall: true }));
      p.rect(800, [0, -1.55, 0], [8, 3], 'stone', { plane: 'xz', body: 2, k: 0.35 });
    }
    if (name === 'fourmi') {
      if (arg === '2') { [ROW(0, 4, 2.0, -1.6), ROW(0, 4, 2.0, 1.6), ROW(0, 8, 0.9)].flat().forEach((q) => p.ball(40, q, 0.15, 'glass', { body: 1 })); }
      if (arg === '3') { [SQUARE(9, [-2.2, 1.7]), SQUARE(9, [0, 1.7]), CUBE([2.6, 1.7])].flat().forEach((q) => p.ball(30, q, 0.13, 'glass', { body: 1 })); }
      if (arg === 'end') { p.text('HOLISMIONSIM', [-2.2, 1.6, 0], 0.5, 'chalk', { per: 40, body: 2 }); p.text('REDUCTHOLISM', [2.2, 1.6, 0], 0.5, 'chalk', { per: 40, body: 2 }); p.text('MU', [0, 0.4, 0], 0.9, 'gold', { per: 160, body: 3 }); }
      p.rect(900, [0, -0.6, -0.3], [8.6, 1.4], 'stone', { body: 3, k: 0.4 });
    }
  });

  const L = (out, id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'sm', alpha: 1, ...o });
  function labelsAt(scene, local) {
    const out = []; const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur); const sid = scene.id;
    if (sid === 'mantel') {
      L(out, 'a', `'a': ${A_LETTER.words} words, at most ${Math.round(100 * A_LETTER.purity)}% of one kind`, [-2.6, -0.9, 0.4], { tone: 'ember', alpha: fade(local, 11.4, 12.2, 20.8, 21.4) });
      L(out, 'owl', "'owl': an animal, always", [3.0, -0.9, 0.4], { tone: 'gold', alpha: fade(local, 16.6, 17.4, 25.2, 25.8) });
      PAGE.forEach((r, i) => L(out, `k${i}`, r.kind, [-2.5, r.pos[1], 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 4.0, 4.8, 25.2, 25.8) }));
      L(out, 'match', 'they correspond from here up', [0, LEVEL_ROW(3)[1] - 0.55, 0.3], { tone: 'gold', alpha: end(28.0, 28.8) });
      L(out, 'colony', 'a colony', [-2.0, 3.45, 0.3], { tone: 'light', size: 'xs', alpha: end(27.2, 28.0) });
      L(out, 'brain', 'a brain', [2.2, 3.45, 0.3], { tone: 'light', size: 'xs', alpha: end(27.2, 28.0) });
    }
    if (sid === 'pool') {
      L(out, 'low', `low: ${D.low.join('')}`, [0, 1.9, 0.6], { tone: 'light', size: 'xs', alpha: fade(local, 1.0, 1.8, 10.2, 10.8) });
      L(out, 'team', `teams: ${Object.entries(D.team).map(([g, v]) => `${g} ${v}`).join(' · ')}`, [0, 1.42, 0.6], { tone: 'light', alpha: fade(local, 6.0, 6.8, 15.6, 16.2) });
      L(out, 'sym', `symbols awake: ${Object.entries(D.symbol).filter(([, v]) => v).map(([g]) => g).join(', ') || 'none'}`, [0, 0.94, 0.6], { tone: 'gold', size: 'md', alpha: end(11.2, 12.0) });
      L(out, 'pred', 'predicted from the table: right in 81 of 81', [0, 0.46, 0.6], { tone: 'gold', alpha: end(16.4, 17.2) });
      L(out, 'deep', `${DEPTH} images, each 0.4 of the last`, [1.6, -0.6, 2.4], { tone: 'light', size: 'xs', alpha: end(27.0, 27.8) });
    }
    if (sid === 'thaw') {
      L(out, 'f', `Fermant: ${N_BEADS} beads, ${joins(FIG.F)} joins`, [-0.2, -1.2, 0.5], { tone: 'light', alpha: fade(local, 3.6, 4.4, 5.8, 6.4) });
      L(out, 'h', `Aunt Hillary: the same ${N_BEADS} beads, ${joins(FIG.H)} joins`, [-0.2, -1.2, 0.5], { tone: 'gold', alpha: end(14.6, 15.4) });
      L(out, 'r', 'every bead survives the rain', [0, 2.9, 0.5], { tone: 'light', alpha: fade(local, 7.4, 8.2, 10.6, 11.0) });
    }
    if (sid === 'fourmi') {
      L(out, 's2', `solutions with exponents to 12: ${SOLS2.length}, all a = b, c = a + 1`, [0, 3.0, 0.5], { tone: 'gold', alpha: fade(local, 6.0, 6.8, 10.4, 10.8) });
      L(out, 's3', '9 + 9 = 18, not 27', [0, 3.0, 0.5], { tone: 'ember', alpha: fade(local, 13.4, 14.2, 25.6, 26.0) });
    }
    return out;
  }

  function bodiesAt(scene, local, t) {
    const out = []; const sid = scene.id; const all = (a = 3.8) => solidity(local, a, scene.dur + 0.05);
    if (sid === 'mantel') {
      const mantel = { id: 'mantel', kind: 'slab', material: 'stone', channel: 3, solid: all(), pos: [0, 2.75, -0.42], size: [7.2, 0.9, 0.2] };
      out.push(mantel, ...backLegs('mantel-shelf', mantel));
      out.push(textBody('carve', 'ANTEATER', [0, 2.75, -0.14], 0.6, 'chalk', 3, all()));
      const page = local < 25.8; const s = page ? solidity(local, 3.8, 25.85) : solidity(local, 28.6, scene.dur + 0.05);
      if (page) { const pg = { id: 'page', kind: 'slab', material: 'wax', channel: 2, solid: s, pos: [0.9, 0.6, -0.15], size: [5.6, 2.4, 0.1] }; out.push(pg, ...backLegs('mantel-page', pg)); PAGE.forEach((r, i) => out.push(textBody(`w${i}`, r.text, r.pos, 0.3, 'chalk', 1, s))); }
      else {
        LEVELS.forEach((r, i) => { out.push(textBody(`lc${i}`, r.colony, [-2.0, LEVEL_ROW(i)[1], 0.1], 0.4, r.match ? 'gold' : 'chalk', 1, s)); out.push(textBody(`lb${i}`, r.brain, [2.2, LEVEL_ROW(i)[1], 0.1], 0.4, r.match ? 'gold' : 'chalk', 1, s)); });
        out.push(floated({ id: 'band', kind: 'bar', material: 'gold', channel: 1, solid: solidity(local, 29.0, scene.dur + 0.05), a: [-3.6, LEVEL_ROW(3)[1] - 0.32, 0.1], b: [3.8, LEVEL_ROW(3)[1] - 0.32, 0.1], thick: 0.03 }, 'a rule drawn under the rows of a table of words, where colony and brain begin to match'));
      }
    }
    if (sid === 'pool') {
      out.push({ id: 'pool', kind: 'water', material: 'water', channel: 1, solid: all(3.0), pos: POOL, radius: 3.0, ripple: [POOL[0] - 1.5, POOL[2], t - local + 6, 0.5] });
      TRIGGERS.forEach((tx, i) => out.push(textBody(`tr${i}`, tx, [2.2, 3.0 - i * 0.48, 0], 0.3, 'gold', 2, all())));
      out.push(textBody('name', 'AUNT HILLARY', [-2.6, 2.9, 0], 0.42, 'gold', 2, solidity(local, 21.6, scene.dur + 0.05)));
      MIRRORS.forEach((r, k) => out.push(floated({ id: `m${k}`, kind: 'lens', material: 'glass', channel: 1, solid: solidity(local, 26.8 + k * 0.5, scene.dur + 0.05), pos: [POOL[0] + 1.6, POOL[1] + 0.06 + k * 0.03, POOL[2] + 0.9], radius: r, thick: 0.04, rot: [-Math.PI / 2, 0, 0] }, 'images on the calm water of the pool, each mirrored in the last (the water is not a body)')));
    }
    if (sid === 'thaw') {
      const s1 = solidity(local, 3.8, 6.25); const s2 = solidity(local, 14.4, scene.dur + 0.05);
      // each figure is one object (its joins meet at the beads) and stands on thin posts under its lowest beads
      const stand = (fig, name, s) => { const lo = Math.min(...fig.map((q) => q[1])); edges(fig).forEach((e, k) => out.push({ id: `thaw-${name}-j${k}`, kind: 'bar', material: 'glass', channel: 1, solid: s, a: e[0], b: e[1], thick: 0.035 }));
        fig.filter((q) => q[1] < lo + 0.05).forEach((q, k) => out.push(post(`thaw-${name}-post${k}`, [q[0], q[1] - 0.15, 0], { channel: 1, solid: s }))); };
      if (s1 > 0) stand(FIG.F, 'fermant', s1);
      if (s2 > 0) stand(FIG.H, 'hillary', s2);
      if (s1 > 0) out.push({ id: 'fermant', kind: 'spheres', material: 'ice', channel: 1, solid: s1, points: FIG.F.map((q) => [q[0], q[1], 0]), radius: 0.15 });
      if (s2 > 0) out.push({ id: 'hillary', kind: 'spheres', material: 'ice', channel: 1, solid: s2, points: FIG.H.map((q) => [q[0], q[1], 0]), radius: 0.15 });
      out.push({ id: 'ground', kind: 'slab', material: 'stone', channel: 2, solid: all(2.0) * 0.8, pos: [0, -1.65, 0], size: [8, 3, 0.12], rot: [-Math.PI / 2, 0, 0] });
      if (local > 6 && local < 11.5) out.push({ id: 'puddle', kind: 'water', material: 'water', channel: 3, solid: solidity(local, 7.4, 11.4), pos: [-0.2, -1.55, 0.2], radius: 2.2, ripple: [-0.2, 0.2, t - local + 7.0, 0.7] });
    }
    if (sid === 'fourmi') {
      const s = (a, b) => solidity(local, a, b);
      const tablet = { id: 'tablet', kind: 'slab', material: 'stone', channel: 3, solid: all(), pos: [0, -0.6, -0.42], size: [8.6, 1.4, 0.16] };
      out.push(tablet, ...backLegs('fourmi-tablet', tablet));
      const eq = local < 16.0 ? '2^a + 2^b = 2^c' : local < 21.0 ? 'n^a + n^b = n^a (1 + n^k)' : '(1 + n^k) mod n = 1';
      out.push(textBody(`eq-${eq}`, eq, [0, -0.6, -0.2], 0.46, 'gold', 3, all()));
      if (local < 30.6) (SIGNS[local < 10.8 ? 2 : 3]).forEach(([g, at], k) => out.push(textBody(`sg${local < 10.8 ? 2 : 3}${k}`, g, [at[0], at[1], 0.1], 0.5, 'gold', 3, local < 10.8 ? s(3.8, 10.85) : s(13.4, 30.65))));
      const SUM = 'counting beads set out in the air as a worked sum over the tablet, a diagram';
      if (local < 10.8) out.push(floated({ id: 'b2', kind: 'spheres', material: 'glass', channel: 1, solid: s(3.8, 10.85), points: [...ROW(0, 4, 2.0, -1.6), ...ROW(0, 4, 2.0, 1.6), ...ROW(0, 8, 0.9)], radius: 0.16 }, SUM));
      else if (local < 30.6) out.push(floated({ id: 'b3', kind: 'spheres', material: 'glass', channel: 1, solid: s(13.4, 30.65), points: [...SQUARE(9, [-2.2, 1.7]), ...SQUARE(9, [0, 1.7]), ...CUBE([2.6, 1.7])], radius: 0.14 }, SUM));
      else {
        const e = s(33.0, scene.dur + 0.05);
        out.push(textBody('h1', 'HOLISMIONSIM', [-2.2, 1.6, 0], 0.5, 'chalk', 2, e), textBody('h2', 'REDUCTHOLISM', [2.2, 1.6, 0], 0.5, 'chalk', 2, e), textBody('mu', 'MU', [0, 0.4 + settle(0.3, 0, local - 33.0), 0], 0.9, 'gold', 3, e));
      }
    }
    return out;
  }
  return makeFilm({ play: PLAY, forms: F, labelsAt, bodiesAt, credit: CREDIT, index: INDEX });
}

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  mantel: "our 20-word letter sample",
  pool: "our toy net of neurons and symbols",
  thaw: "our toy: 24 beads, two joinings",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
