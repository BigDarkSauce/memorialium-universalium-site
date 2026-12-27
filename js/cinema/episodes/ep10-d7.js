/**
 * Episode 10, deep dive 7: "Descriptions that float free" (plan s4.dv1, Chapter XI). It branches from the brain scene
 * and opens the chapter: two terms of number theory that both name fifty, seen to be one only after working them out,
 * as two descriptions of a person may merge one evening; a calculus of descriptions (invent, merge, split) and the
 * April Fool car crash whose images outlive their retraction; and classes and instances, from a publication down to one
 * copy on one day, with the new instance that splits off its class and gains a life of its own. Every step, sequence
 * and share is computed (js/core/geb/descriptions-cinema.js, the TNT rewriter of js/core/geb/tnt.js).
 */
import { build } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { glyphPoints } from '../glyphs.js';
import { makeKit, fade, textBody } from './ep10-kit.js';
import { phonedPlay, rodDown, peg, backRods, floated } from './ep10-stand-c.js';
import { rewrite, numberOf } from '../../core/geb/tnt.js';
import { FIFTY, compact, termPairs, valueByRewrite, sequences, OPS, lawful, START, LIST, classOf, SLOTS, OWN, resolve, STAGE_MASKS, autonomy, STAGES } from '../../core/geb/descriptions-cinema.js';

// ---- creeks and a spring ------------------------------------------------------------------------------------------
const STEPS = FIFTY.map((t) => rewrite(t).map(compact));
const TAB = Object.freeze([[-2.0, 2.9], [-2.0, 1.95]]);
const SPRING = Object.freeze([2.7, -1.0, 0.5]);
const creek = (from, to, wob) => Array.from({ length: 15 }, (_, k) => { const u = k / 14; return [from[0] + (to[0] - from[0]) * u + wob * Math.sin(u * Math.PI * 2.2), from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u]; });
const CREEKS = Object.freeze([creek([1.0, 2.9, 0], SPRING, 0.25), creek([1.0, 1.95, 0], SPRING, -0.2)]);
const DRY = Object.freeze({ tab: [-2.6, 0.55], end: [-3.6, -1.3, 0.6] });
const DRY_CREEK = creek([-2.6, 0.2, 0], DRY.end, 0.15).slice(0, 11);
const PAIRS = termPairs(40);
// ---- the calculus ---------------------------------------------------------------------------------------------------
const SEQ = sequences(3);
const CARD = (i, n) => [(i - (n - 1) / 2) * 3.5, 2.5, 0];
const carOutline = ([x, y]) => { const body = [[x - 1.4, y], [x - 1.4, y + 0.45], [x - 0.8, y + 0.5], [x - 0.45, y + 0.95], [x + 0.55, y + 0.95], [x + 0.95, y + 0.5], [x + 1.4, y + 0.42], [x + 1.4, y], [x - 1.4, y]]; const wheel = (wx) => Array.from({ length: 13 }, (_, k) => [x + wx + 0.3 * Math.cos((k / 12) * Math.PI * 2), y + 0.3 * Math.sin((k / 12) * Math.PI * 2)]); return [body, wheel(-0.8), wheel(0.8)]; };
/** The car as told: off the road and overturned, wheels up (turned a little past upside down). */
const CAR = Object.freeze(carOutline([0.0, -0.1]).map((p) => p.map(([x, y]) => { const u = x; const v = y - 0.35; const a = Math.PI * 0.93; return [u * Math.cos(a) - v * Math.sin(a), 0.62 + u * Math.sin(a) + v * Math.cos(a), 0.1]; })));
const ROAD = Object.freeze(Array.from({ length: 12 }, (_, k) => [-4 + k * 0.75, -0.5 - 0.03 * k, 0.1]));
const cardsOf = (arg) => (arg === 'two' ? START.map((d) => d.attrs.join(', ')) : [OPS.merge(START)[0].attrs.join(', ')]);
// ---- the list and the cutting ------------------------------------------------------------------------------------
const ROWAT = (i) => [-3.6 + i * 0.25, 2.75 - i * 0.7, 0.05];
const PAIR_COUNT = (() => { let k = 0; for (let i = 0; i < 6; i += 1) for (let j = i + 1; j < 6; j += 1) if (classOf(i, j)) k += 1; return k; })();
const PLANT = Object.freeze(Array.from({ length: 7 }, (_, k) => { const a = -0.9 + k * 0.3; return Object.freeze([[3.9, 0.6, 0], [3.9 + 0.4 * Math.sin(a), 1.1 + 0.25 * Math.cos(a * 2), 0], [3.9 + 1.0 * Math.sin(a), 1.4 + 0.6 * Math.cos(a), 0.1]]); }));
const ROOTS = Object.freeze(Array.from({ length: 5 }, (_, k) => Object.freeze([[3.9, -0.4, 0.05], [3.9 + (k - 2) * 0.1, -0.75, 0.05], [3.9 + (k - 2) * 0.18, -1.1, 0.05]])));
// ---- defaults and autonomy ---------------------------------------------------------------------------------------
const SHARES = STAGE_MASKS.map(autonomy);
const BIG = [-2.6, -0.9];
const orbit = (stage, local) => { if (stage === 2) return [BIG[0] + 4.6, BIG[1], 0.3]; const R = [0.9, 1.7][stage]; const a = local * [1.6, 0.9][stage]; return [BIG[0] + R * Math.cos(a), BIG[1] + 0.3 * R * Math.sin(a), 0.3 + 0.5 * Math.sin(a)]; };
const stageAt = (local) => (local < 20.0 ? 0 : local < 24.4 ? 1 : 2);

const cam = (at, pos, look, span = 9.8) => ({ at, pos, look, span });
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  creeks: [[0, [-0.45, 0.8, 0], 9.8]],
  calculus: [[0, [0, 1.2, 0], 9.0]],
  cutting: [[0, [0.5, 0.8, 0], 9.4]],
  defaults: [[0, [0, 0.8, 0], 9.4]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d7',
  title: 'Descriptions that float free',
  scenes: [
    { id: 'creeks', dur: 32, title: 'Two creeks, one spring',
      beats: [
        { at: 0.4, say: 'Two terms of number theory, chalked on two stones. Both name fifty.' },
        { at: 5.6, say: 'Neither shows it: you must work out seven sevens plus one, five fives twice.' },
        { at: 11.0, say: `Step by step each creek runs down: ${STEPS[0].slice(1).join(', ')}.` },
        { at: 16.2, say: 'Two descriptions of a person: who got my book; the stranger here tonight.' },
        { at: 21.4, say: 'One evening they merge: oh, it is you! Such merges can be wrong.' },
        { at: 26.8, say: 'And a description may reach no spring at all, like this third creek.' },
      ],
      camera: [cam(2, [0, 1.0, 10.6], [0, 0.8, 0], 10.4), cam(32, [0.5, 0.9, 10.2], [0, 0.8, 0], 10.4)],
      shots: [{ at: 0.4, key: 'creeks', dur: 3.4, stagger: 0.6, lift: 0.6 }] },
    { id: 'calculus', dur: 34, title: 'A calculus of descriptions',
      beats: [
        { at: 0.4, say: 'Descriptions can be made and moved about on their own.' },
        { at: 5.4, say: 'Invent a person who never was; merge two into one; split one in two.' },
        { at: 10.8, say: 'A friend phones: your car skidded off a wet road and rolled over.' },
        { at: 16.0, say: 'The images build in the mind\'s eye, more vivid with every detail.' },
        { at: 21.2, say: 'April Fool! Only a tag flips, fact to fiction; every image stays.' },
        { at: 26.4, say: 'Later you may still think her a careless driver: the cost of flexibility.' },
      ],
      camera: [cam(2, [0, 1.0, 10.4], [0, 0.8, 0], 10.4), cam(34, [-0.4, 0.9, 10.0], [0, 0.7, 0], 10.4)],
      shots: [{ at: 0.4, key: 'cards:two', dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 6.4, key: 'cards:merged', dur: 2.4, stagger: 0.4, lift: 0.3 }, { at: 10.8, key: 'car:fact', dur: 3.4, stagger: 0.7, lift: 0.5 }, { at: 21.2, key: 'car:fiction', dur: 1.2, stagger: 0.2, lift: 0.1 }] },
    { id: 'cutting', dur: 30, title: 'Classes and instances',
      beats: [
        { at: 0.4, say: 'A publication, a newspaper, one city\'s daily, one day\'s edition, my copy.' },
        { at: 5.8, say: 'Each middle line is an instance of the line above and a class below.' },
        { at: 11.2, say: 'The last is a manifestation: one stage in the life of my copy.' },
        { at: 16.6, say: 'Even the most specific can be a class: a vivid case seeds a kind.' },
        { at: 22.0, say: 'Like a cutting in a jar of water, growing roots of its own.' },
        { at: 26.4, say: 'This is the prototype principle.' },
      ],
      camera: [cam(2, [0, 0.9, 10.4], [0, 0.8, 0], 10.4), cam(30, [0.4, 0.8, 10.0], [0, 0.8, 0], 10.4)],
      shots: [{ at: 0.4, key: 'list', dur: 3.4, stagger: 0.6, lift: 0.6 }] },
    { id: 'defaults', dur: 34, title: 'An instance splits off',
      beats: [
        { at: 0.4, say: 'A radio game: some player made the stop. Only the class wakes.' },
        { at: 5.6, say: 'A fresh instance borrows every slot from its class: defaults.' },
        { at: 11.0, say: 'Each new fact overwrites one default; the rest still come from the class.' },
        { at: 16.4, say: 'A satellite round its class, then earth and moon, then a planet alone.' },
        { at: 22.0, say: `It wakes without its class in ${SHARES.join(', then ')} of 30 episodes.` },
        { at: 27.6, say: 'Now new players can circle it: the instance has become a class.' },
      ],
      camera: [cam(2, [0, 0.9, 10.4], [0, 0.6, 0], 10.4), cam(34, [0.4, 0.8, 10.0], [0, 0.6, 0], 10.4)],
      shots: [{ at: 0.4, key: 'slots:0', dur: 3.2, stagger: 0.5, lift: 0.6 }, { at: 11.0, key: 'slots:1', dur: 1.6, stagger: 0.3, lift: 0.2 }, { at: 13.6, key: 'slots:2', dur: 1.6, stagger: 0.3, lift: 0.2 }] },
  ],
}, PHONE));

const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
export const PROOFS = Object.freeze({
  'minds.creeks': P('both terms rewrite, one operation at a time, to the numeral with fifty S; and on 40 more pairs the rewriter calls two terms one number exactly when their values agree', () => {
    let cases = 0;
    for (const t of FIFTY) { cases += 1; if (numberOf(rewrite(t).at(-1)) !== 50) return { ok: false, cases, fault: t }; }
    for (const p of PAIRS) { cases += 1; if ((valueByRewrite(p.a) === valueByRewrite(p.b)) !== p.same) return { ok: false, cases, fault: `${p.a} ${p.b}` }; }
    return { ok: PAIRS.some((p) => p.same) && PAIRS.some((p) => !p.same), cases };
  }),
  'minds.calculus': P('every sequence of up to three operations (invent, merge, split, retract) from the starting store obeys its law: merge and split keep every attribute, invent adds one unanchored description, retract changes only a tag', () => {
    let cases = 0;
    for (const s of SEQ) {
      if (!s.ops.length) continue; cases += 1;
      const prev = SEQ.find((x) => x.ops.length === s.ops.length - 1 && x.ops.every((o, i) => o === s.ops[i]));
      if (!lawful(prev.store, s.ops.at(-1), s.store)) return { ok: false, cases, fault: s.ops.join(' ') };
    }
    return { ok: true, cases };
  }),
  'minds.classes': P('of the 15 ordered pairs of lines, each more general line serves as class of each more specific one, and every middle line is both an instance and a class', () => {
    let cases = 0;
    for (let i = 0; i < 6; i += 1) for (let j = i + 1; j < 6; j += 1) { cases += 1; if (!classOf(i, j) || classOf(j, i)) return { ok: false, cases, fault: `${i} ${j}` }; }
    return { ok: [1, 2, 3, 4].every((k) => classOf(k - 1, k) && classOf(k, k + 1)), cases };
  }, { cases: 15, domain: 'the ordered pairs of the six lines' }),
  'minds.defaults': P('for all 64 choices of own slots the instance shows its own value exactly where it has one and the class default elsewhere; the more distinctive slots, the more of 30 episodes it wakes in alone', () => {
    let cases = 0;
    for (let mask = 0; mask < 64; mask += 1) { cases += 1; const r = resolve(mask); if (!r.every((v, k) => v === ((mask >> k) & 1 ? OWN[k] : SLOTS[k]))) return { ok: false, cases, fault: `${mask}` }; }
    return { ok: SHARES[0] === 0 && SHARES[0] < SHARES[1] && SHARES[1] < SHARES[2], cases };
  }, { cases: 64, domain: 'every subset of six overridable slots' }),
});
/** Anchors of this dive's own pictures (a palette group of concrete nouns; js/core/cinema/lexicon.js). */
export const ANCHORS = Object.freeze({ domain: 'Descriptions', anchors: Object.freeze([
  Object.freeze({ noun: 'creek', shares: 'two streams can run down into one spring' }),
  Object.freeze({ noun: 'moon', shares: 'circles a larger body until it may hold satellites itself' }),
]) });
const C = (stands, anchor, material, sc, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene: sc, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('two descriptions found to be one', 'creek', 'water', 'creeks', 'two terms, worked out step by step, turn out to name one number', 'two creeks that run down to the same spring', 'minds.creeks',
    'terms can be proved equal; two descriptions of a person can only be judged one, and may be wrongly merged'),
  C('an image that outlives its retraction', 'aurora', 'sand', 'calculus', 'a vivid scene built detail by detail, kept when tagged fiction', 'one curtain of light made of countless specks', 'minds.calculus',
    'here the tag is a single bit; a memory need not keep one, which is why the friend still seems careless'),
  C('a vivid instance that seeds a class', 'mycelium', 'leaf', 'cutting', 'the most specific line can serve as class for its own stages', 'one thread underground that starts a whole network', 'minds.classes',
    'a cutting is a piece of its parent; an instance only borrows defaults'),
  C('an instance gaining a life of its own', 'moon', 'gold', 'defaults', 'an instance overrides defaults until it wakes without its class', 'a satellite that circles its planet, then pulls free and gathers moons', 'minds.defaults',
    'symbols can merge back into their class; and the waking share is a toy measure'),
]);

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Intension; Type–token distinction; Prototype theory, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Type%E2%80%93token_distinction',
  note: 'A deep dive of episode 10. Captions are original; every rewrite step, operation and count is computed (js/core/geb/descriptions-cinema.js).',
});

export function makeEpisode({ glyph = glyphPoints, n = 12000 } = {}) {
  const K = makeKit({ glyph, n });
  const F = K.sets((key, p) => {
    const [name, arg] = key.split(':');
    if (name === 'creeks') {
      FIFTY.forEach((t, i) => { p.rect(500, [TAB[i][0], TAB[i][1], -0.2], [6.1, 0.62], 'stone', { body: 3, k: 0.45 }); p.text(t, [TAB[i][0], TAB[i][1], -0.05], 0.27, 'chalk', { per: 14, body: 2 }); });
      CREEKS.forEach((c) => p.path(1200, c, 'water', { k: 1.0, thick: 0.14 }));
      p.rect(400, [DRY.tab[0], DRY.tab[1], -0.2], [3.4, 0.55], 'stone', { body: 3, k: 0.45 }); p.text('a person I made up', [DRY.tab[0], DRY.tab[1], -0.05], 0.27, 'chalk', { per: 12, body: 2 });
      p.path(500, DRY_CREEK, 'water', { k: 0.8, thick: 0.1 });
      p.disc(700, DRY.end, 0.9, 'sand', { plane: 'xz', k: 0.6 });
      p.disc(800, SPRING, 1.4, 'water', { plane: 'xz', body: 1, k: 0.7 });
      p.seg(200, [SPRING[0] - 1.4, SPRING[1], SPRING[2]], [SPRING[0] + 1.4, SPRING[1], SPRING[2]], 'chalk', { body: 2, thick: 0.4 });
    }
    if (name === 'cards') {
      const cards = cardsOf(arg); const w = arg === 'two' ? 3.3 : 5.8;
      cards.forEach((c, i) => { const at = CARD(i, cards.length); p.rect(500, [at[0], at[1], -0.15], [w, 0.62], 'stone', { body: 3, k: 0.45 }); p.text(c, [at[0], at[1], -0.02], 0.24, 'iron', { per: 10, body: 2 }); });
    }
    if (name === 'car') {
      CAR.forEach((poly) => p.path(1100, poly, 'sand', { k: 1.25, thick: 0.05 }));
      p.path(1400, ROAD, 'water', { k: 0.7, thick: 0.3 });
      p.cloud(600, [0.0, 2.0, 0], [0.5, 1.4, 0.5], 'light', { k: 0.6 });
      p.rect(300, [3.2, 1.9, -0.1], [2.2, 0.6], 'stone', { body: 3, k: 0.4 });
      p.text(arg === 'fact' ? 'FACT' : 'FICTION', [3.2, 1.9, 0.02], 0.4, arg === 'fact' ? 'gold' : 'chalk', { per: 50, body: 2 });
    }
    if (name === 'list') {
      LIST.forEach((l, i) => { const at = ROWAT(i); p.text(l, [at[0] + l.length * 0.084, at[1], at[2]], 0.28, 'chalk', { per: 12, body: 2 }); p.seg(80, [at[0] - 0.3, at[1] - 0.22, 0], [at[0] + l.length * 0.168 + 0.3, at[1] - 0.22, 0], 'stone', { body: 3, thick: 0.05 }); });
      PLANT.forEach((s) => p.path(120, s, 'leaf', { body: 1, thick: 0.04 }));
      ROOTS.forEach((s) => p.path(60, s, 'root', { thick: 0.03 }));
      p.rect(500, [3.9, -0.65, 0.1], [0.9, 1.1], 'glass', { body: 3, k: 0.35 });
    }
    if (name === 'slots') {
      const mask = STAGE_MASKS[Number(arg)];
      p.rect(600, [-2.6, 1.6, -0.2], [3.6, 3.0], 'stone', { body: 3, k: 0.4 }); p.rect(600, [2.4, 1.6, -0.2], [3.9, 3.0], 'stone', { body: 3, k: 0.4 });
      p.text('football player', [-2.6, 2.75, 0], 0.32, 'chalk', { per: 14, body: 2 }); p.text('Palindromi', [2.4, 2.75, 0], 0.36, 'gold', { per: 20, body: 2 });
      SLOTS.forEach((s, k) => p.text(s, [-2.6, 2.25 - k * 0.38, 0], 0.22, 'chalk', { per: 8, body: 2 }));
      resolve(mask).forEach((s, k) => p.text(s, [2.4, 2.25 - k * 0.38, 0], 0.22, (mask >> k) & 1 ? 'gold' : 'chalk', { per: 8, body: 2 }));
    }
  });

  const L = (out, id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'sm', alpha: 1, ...o });
  function labelsAt(scene, local) {
    const out = []; const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur); const sid = scene.id;
    if (sid === 'creeks') {
      STEPS.forEach((st, i) => st.slice(1).forEach((s, k) => { const q = CREEKS[i][Math.min(13, Math.round(4 + k * 4.5))]; const last = k === st.length - 2; L(out, `s${i}${k}`, s, [q[0] + (i ? -0.7 : 0.7), q[1] - (i ? 0.12 : 0), 0.3], { tone: last ? 'gold' : 'light', size: last ? 'md' : 'xs', alpha: end(11.4 + k * 1.2 + i * 0.4, 12.2 + k * 1.2 + i * 0.4) }); }));
      STEPS.forEach((st, i) => L(out, `r${i}`, `reads: ${st[0]}`, [TAB[i][0], TAB[i][1] + 0.48, 0.2], { tone: 'light', size: 'xs', alpha: fade(local, 5.8, 6.6, 15.8, 16.4) }));
      L(out, 'people', 'an analogy: people are judged one, never proved', [0, -1.6, 0.6], { tone: 'ember', size: 'xs', alpha: fade(local, 16.6, 17.4, 26.2, 26.8) });
      L(out, 'pairs', `40 more pairs checked by rewriting: ${PAIRS.filter((x) => x.same).length} name one number`, [0, 3.85, 0.2], { tone: 'light', size: 'xs', alpha: fade(local, 12.0, 12.8, 16.0, 16.6) });
      L(out, 'dry', 'no spring', [DRY.end[0], DRY.end[1] + 0.5, DRY.end[2]], { tone: 'ember', size: 'xs', alpha: end(27.2, 28.0) });
    }
    if (sid === 'calculus') {
      L(out, 'seq', `all ${SEQ.length - 1} sequences of up to 3 operations obey their laws`, [0, 1.6, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 5.6, 6.4, 10.2, 10.8) });
      L(out, 'kept', 'the images keep every link', [0, -1.2, 0.6], { tone: 'gold', alpha: end(22.4, 23.2) });
    }
    if (sid === 'cutting') {
      L(out, 'pairs', `${PAIR_COUNT} of 15 pairs: the upper line is a class of the lower`, [-0.6, 3.5, 0.2], { tone: 'gold', size: 'xs', alpha: end(6.0, 6.8) });
      L(out, 'mani', 'a manifestation', [ROWAT(5)[0] + 2.4, ROWAT(5)[1] - 0.5, 0.3], { tone: 'light', size: 'xs', alpha: end(11.4, 12.2) });
      L(out, 'cut', 'a cutting with its own roots', [3.9, -1.55, 0.4], { tone: 'light', size: 'xs', alpha: end(22.2, 23.0) });
    }
    if (sid === 'defaults') {
      const st = stageAt(local);
      L(out, 'share', `${STAGES[st]} · wakes alone in ${SHARES[st]} of 30`, [0, -0.2, 0.6], { tone: 'gold', alpha: end(16.6, 17.4) });
      L(out, 'toy', 'a toy measure', [0, -0.66, 0.6], { tone: 'light', size: 'xs', alpha: end(22.2, 23.0) });
    }
    return out;
  }

  function bodiesAt(scene, local, t) {
    const out = []; const sid = scene.id; const all = (a = 3.8) => solidity(local, a, scene.dur + 0.05);
    if (sid === 'creeks') {
      FIFTY.forEach((tx, i) => { const tab = { id: `tab${i}`, kind: 'slab', material: 'stone', channel: 3, solid: all(), pos: [TAB[i][0], TAB[i][1], -0.3], size: [6.1, 0.62, 0.14] }; out.push(tab, ...backRods(`tab${i}`, tab)); out.push(textBody(`term${i}`, tx, [TAB[i][0], TAB[i][1], -0.16], 0.27, 'chalk', 2, all())); });
      const dry = { id: 'dry', kind: 'slab', material: 'stone', channel: 3, solid: all(), pos: [DRY.tab[0], DRY.tab[1], -0.3], size: [3.4, 0.55, 0.14] };
      out.push(dry, ...backRods('dry', dry, { spread: 0.3 }), textBody('dryt', 'a person I made up', [DRY.tab[0], DRY.tab[1], -0.16], 0.27, 'chalk', 2, all()));
      out.push({ id: 'spring', kind: 'water', material: 'water', channel: 1, solid: all(3.0), pos: SPRING, radius: 1.4, ripple: [SPRING[0], SPRING[2], t - local + 5, 0.6] });
      out.push({ id: 'basin', kind: 'tubes', material: 'chalk', channel: 2, solid: all(), paths: [Array.from({ length: 25 }, (_, k) => [SPRING[0] + 1.45 * Math.cos((k / 24) * Math.PI * 2), SPRING[1] + 0.02, SPRING[2] + 1.45 * Math.sin((k / 24) * Math.PI * 2)])], thick: 0.06 });
      // three thin legs under the basin's rim
      [0.5, 2.6, 4.7].forEach((a, k) => out.push(rodDown(`basin-leg${k}`, [SPRING[0] + 1.45 * Math.cos(a), SPRING[1] - 0.035, SPRING[2] + 1.45 * Math.sin(a)], { channel: 2, solid: all() })));
    }
    if (sid === 'calculus') {
      const sh = scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]; const [nm, arg] = sh.key.split(':');
      const next = scene.shots.find((x) => x.at > sh.at); const s = solidity(local, sh.at + sh.dur + 0.1, (next ? next.at : scene.dur) + 0.05);
      if (nm === 'cards') { const w = arg === 'two' ? 3.3 : 5.8; cardsOf(arg).forEach((c, i) => { const at = CARD(i, cardsOf(arg).length); const card = { id: `card${arg}${i}`, kind: 'slab', material: 'stone', channel: 3, solid: s, pos: [at[0], at[1], -0.25], size: [w, 0.62, 0.12] }; out.push(card, ...backRods(`card${arg}${i}`, card), textBody(`ct${arg}${i}`, c, [at[0], at[1], -0.12], 0.24, 'iron', 2, s)); }); }
      else {
        const sc = solidity(local, 13.6, scene.dur + 0.05);
        const tag = { id: 'tag', kind: 'slab', material: 'stone', channel: 3, solid: sc, pos: [3.2, 1.9, -0.2], size: [2.2, 0.6, 0.12] };
        out.push(tag, ...backRods('tag', tag), textBody(`tag${arg}`, arg === 'fact' ? 'FACT' : 'FICTION', [3.2, 1.9, -0.08], 0.4, arg === 'fact' ? 'gold' : 'chalk', 2, s));
        out.push({ id: 'lamp', kind: 'spheres', material: 'glass', channel: 3, solid: sc, points: [[0.0, 3.0, 0]], radius: 0.22 });
        // a street lamp: a thin post beside the car, an arm over it, the lamp hanging from the arm
        const held = { channel: 3, solid: sc };
        out.push(rodDown('calculus-lamp-post', [1.7, 3.3, 0], held), peg('calculus-lamp-arm', [1.7, 3.3, 0], [0.0, 3.3, 0], held), peg('calculus-lamp-drop', [0.0, 3.3, 0], [0.0, 3.2, 0], held));
      }
    }
    if (sid === 'cutting') {
      LIST.forEach((l, i) => { const at = ROWAT(i); out.push(textBody(`l${i}`, l, [at[0] + l.length * 0.084, at[1], at[2]], 0.28, i === 5 ? 'gold' : 'chalk', 2, all())); out.push({ id: `shelf${i}`, kind: 'bar', material: 'stone', channel: 3, solid: all(), a: [at[0] - 0.3, at[1] - 0.22, 0], b: [at[0] + l.length * 0.168 + 0.3, at[1] - 0.22, 0], thick: 0.04 }, rodDown(`shelf${i}-post`, [at[0] - 0.25, at[1] - 0.262, 0], { channel: 3, solid: all() })); });
      out.push({ id: 'plant', kind: 'tubes', material: 'leaf', channel: 1, solid: all(), paths: PLANT, thick: 0.05 });
      // a thin stake behind the cutting, tied to its base by a clip
      out.push(rodDown('cutting-plant-stake', [3.9, 0.6, -0.3], { channel: 1, solid: all() }), peg('cutting-plant-clip', [3.9, 0.6, -0.3], [3.9, 0.6, -0.03], { channel: 1, solid: all() }));
      // the jar of water and the roots growing in it are one object; the jar stands on two thin legs
      const jar = { id: 'cutting-jar-glass', kind: 'slab', material: 'glass', channel: 3, solid: solidity(local, 20.0, scene.dur + 0.05) * 0.95, pos: [3.9, -0.65, 0.0], size: [0.9, 1.1, 0.5] };
      out.push(jar, rodDown('cutting-jar-legL', [3.6, -1.196, 0], jar), rodDown('cutting-jar-legR', [4.2, -1.196, 0], jar));
      out.push({ id: 'cutting-jar-roots', kind: 'tubes', material: 'root', channel: 1, solid: solidity(local, 22.0, scene.dur + 0.05), paths: ROOTS, thick: 0.025 });
    }
    if (sid === 'defaults') {
      const st = local < 13.6 ? (local < 11 ? 0 : 1) : 2; const mask = STAGE_MASKS[st];
      const cb = { id: 'cb', kind: 'slab', material: 'stone', channel: 3, solid: all(), pos: [-2.6, 1.6, -0.3], size: [3.6, 3.0, 0.12] }; const ib = { id: 'ib', kind: 'slab', material: 'stone', channel: 3, solid: all(), pos: [2.4, 1.6, -0.3], size: [3.9, 3.0, 0.12] };
      out.push(cb, ib, ...backRods('cb', cb), ...backRods('ib', ib));
      out.push(textBody('cn', 'football player', [-2.6, 2.75, -0.18], 0.32, 'chalk', 2, all()), textBody('in', 'Palindromi', [2.4, 2.75, -0.18], 0.36, 'gold', 2, all()));
      SLOTS.forEach((s, k) => out.push(textBody(`cs${k}`, s, [-2.6, 2.25 - k * 0.38, -0.18], 0.22, 'chalk', 2, all())));
      const sv = local < 11 ? all() : solidity(local, st === 1 ? 12.8 : 15.4, (st === 1 ? 13.6 : scene.dur) + 0.05);
      resolve(mask).forEach((s, k) => out.push(textBody(`is${st}${k}`, s, [2.4, 2.25 - k * 0.38, -0.18], 0.22, (mask >> k) & 1 ? 'gold' : 'chalk', 2, sv)));
      const os = solidity(local, 16.4, scene.dur + 0.05); const stage = stageAt(local);
      out.push({ id: 'class-orb', kind: 'spheres', material: 'stone', channel: 3, solid: os, points: [[BIG[0], BIG[1], 0.3]], radius: 0.45 }, rodDown('class-orb-post', [BIG[0], BIG[1] - 0.44, 0.3], { channel: 3, solid: os }));
      out.push(floated({ id: 'inst-orb', kind: 'spheres', material: 'gold', channel: 3, solid: os, points: [orbit(stage, local)], radius: [0.16, 0.26, 0.36][stage] }, 'a satellite in orbit round its class, held by nothing, then a planet alone'));
      if (stage === 2) { const c = orbit(2, local); out.push(floated({ id: 'newcomers', kind: 'spheres', material: 'stone', channel: 3, solid: solidity(local, 27.8, scene.dur + 0.05), points: [0, 1].map((k) => { const w = local * 1.4 + k * Math.PI; return [c[0] + 0.75 * Math.cos(w), c[1] + 0.22 * Math.sin(w), c[2] + 0.4 * Math.sin(w)]; }), radius: 0.1 }, 'new satellites in orbit round the instance, held by nothing')); }
    }
    return out;
  }
  return makeFilm({ play: PLAY, forms: F, labelsAt, bodiesAt, credit: CREDIT, index: INDEX });
}
