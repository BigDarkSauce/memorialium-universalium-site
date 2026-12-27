/**
 * Episode 10, deep dive 10: "From signature to symbol" (plan s4.dv4, Chapter XI). It branches from the scene that
 * lists one colony state and goes where the chapter's trail from signal to symbol gets lost: one cell per concept (a
 * grandmother cell) against patterns shared by many; recognition as a crystal that grows from a scene's signature, with
 * a two-reading scene growing both; modules that pass through each other like pancakes; symbols as bells that wake
 * other bells, told at their level and neuron by neuron; and why a neuron, with one output, cannot be a symbol, and how
 * big a symbol's concept is. All toy models, computed (js/core/geb/symbols-cinema.js).
 */
import { build } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { glyphPoints } from '../glyphs.js';
import { makeKit, fade, textBody, g01 } from './ep10-kit.js';
import { phonedPlay, rodDown, peg, legsUnder, floated } from './ep10-stand-c.js';
import { UNITS, LOCAL, CHORDS, lose, SCENES, AMBIGUOUS, grow, DISH, modules, sameNeighbourShare, SIDE, BELLS, TABLE, ringTrace, neuronTrace, fan, STROKES_LIST, oneStroke } from '../../core/geb/symbols-cinema.js';

const BELL_AT = (k) => [-3.2 + (k % 5) * 1.6, 2.4 - Math.floor(k / 5) * 1.05, 0];
const LOST = 7;
const LOSS = Object.freeze({ local: lose(LOCAL, LOST), chords: lose(CHORDS, LOST) });
const CHORD_SHOWN = Object.freeze([[1, 7, 13], [2, 7, 16], [4, 9, 18]]);
// dishes
const DISHES = Object.freeze([[-3.0, -0.4, 0.6], [0, -0.4, 0.6], [3.0, -0.4, 0.6]]);
const RUNS = Object.freeze([grow(SCENES[0], 1), grow(SCENES[13], 2), grow(AMBIGUOUS, 3)]);
const GRANNY_SCENES = SCENES.slice(0, 20).map((s, i) => grow(s, i + 1).winner);
const OTHER_SCENES = SCENES.slice(20).map((s, i) => grow(s, i + 21).winner);
const AMB = Array.from({ length: 20 }, (_, s) => grow(AMBIGUOUS, s + 1).winner);
const cellXZ = (d, i) => [DISHES[d][0] + ((i % DISH) - (DISH - 1) / 2) * 0.1, DISHES[d][1] + 0.08, DISHES[d][2] + (Math.floor(i / DISH) - (DISH - 1) / 2) * 0.1];
// pancakes
const M = modules();
const NODE = (i) => [-2.2 + (i % SIDE) * 0.62, -0.9 + Math.floor(i / SIDE) * 0.5, 0];
const webOf = (set) => { const out = []; for (const i of set) for (const j of set) if (j > i && Math.abs((i % SIDE) - (j % SIDE)) + Math.abs(Math.floor(i / SIDE) - Math.floor(j / SIDE)) <= 2) out.push([NODE(i), NODE(j)].map((p, k) => [p[0], p[1], set === M.A ? 0.06 : -0.06])); return out; };
const WEB = Object.freeze({ A: webOf(M.A), B: webOf(M.B) });
const SHARES = (() => { const v = []; for (let i = 0; i < SIDE * SIDE; i += 1) if (M.A.has(i) || M.B.has(i)) { const x = sameNeighbourShare(M, i); if (x !== null) v.push(x); } return v.reduce((a, b) => a + b, 0) / v.length; })();
const BOTH = [...M.A].filter((i) => M.B.has(i)).length;
// bells
const TOWER_AT = (k) => [-2.6 + (k % 3) * 2.6, 2.1 - Math.floor(k / 3) * 1.6, 0];
const TRACES = Object.freeze({ soft: ringTrace('storm', 'soft'), hard: ringTrace('storm', 'hard') });
// sizes
const FAN_K = 6;
const ITEMS = Object.freeze([...STROKES_LIST.filter(oneStroke).slice(0, 5), ...STROKES_LIST.filter((x) => !oneStroke(x)).slice(0, 5)]);
const itemAt = (it, k) => [oneStroke(it) ? -2.6 : 2.4, 2.4 - (k % 5) * 0.55, 0];

const cam = (at, pos, look, span = 9.8) => ({ at, pos, look, span });
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  'one-bell': [[0, [0, 0.8, 0], 8.4]],
  brine: [[0, [0, -0.2, 0], 8.8]],
  pancakes: [[0, [0, 0.4, 0], 8.0]],
  bells: [[0, [0, 0.9, 0], 8.8]],
  sizes: [[0, [0, 1.2, 0], 8.6]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d10',
  title: 'From signature to symbol',
  scenes: [
    { id: 'one-bell', dur: 26, title: 'A cell for Granny?',
      beats: [
        { at: 0.4, say: 'Cells ever more choosy invite a guess: one cell for each concept.' },
        { at: 5.4, say: 'Here twenty bells, one per face. Break bell seven: one face is gone.' },
        { at: 10.6, say: `Ring chords of three instead: twenty bells hold ${CHORDS.length} faces.` },
        { at: 15.8, say: `Break bell seven now: ${LOSS.chords} faces lost; each is still told by the rest.` },
        { at: 20.8, say: 'Neither wall says where recognition happens.' },
      ],
      camera: [cam(2, [0, 1.0, 10.0], [0, 1.0, 0], 9.6), cam(26, [0.4, 0.9, 9.6], [0, 1.0, 0], 9.6)],
      shots: [{ at: 0.4, key: 'bells:whole', dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 6.6, key: 'bells:broken', dur: 1.6, stagger: 0.4, lift: 0.3 }] },
    { id: 'brine', dur: 30, title: 'Recognition crystallises',
      beats: [
        { at: 0.4, say: 'A scene\'s signature: the pattern of many simple, complex, hypercomplex cells.' },
        { at: 5.6, say: 'Granny smiling, frowning, hatted, in a garden: many signatures, one greeting.' },
        { at: 11.0, say: 'So something must funnel them: picture a crystal growing in brine.' },
        { at: 16.2, say: `All 20 Granny scenes grow the Granny crystal; ${OTHER_SCENES.filter((w) => w === 'B').length} other scenes grow the other.` },
        { at: 21.4, say: 'A two-reading scene grows both, and they meet and split the dish.' },
        { at: 26.0, say: 'A picture of timing, not mechanism: nobody knows where such a module is.' },
      ],
      camera: [cam(2, [0, 3.4, 8.0], [0, -0.6, 0.2], 9.6), cam(30, [0.4, 3.2, 7.8], [0, -0.6, 0.2], 9.6)],
      shots: [{ at: 0.4, key: 'dish:0', dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 11.0, key: 'dish:8', dur: 1.4, stagger: 0.3, lift: 0.2 }, { at: 13.6, key: 'dish:20', dur: 1.4, stagger: 0.3, lift: 0.2 }, { at: 16.2, key: 'dish:end', dur: 1.6, stagger: 0.3, lift: 0.2 }] },
    { id: 'pancakes', dur: 24, title: 'Modules passing through each other',
      beats: [
        { at: 0.4, say: 'If modules exist, why have anatomists not seen them?' },
        { at: 5.4, say: 'Perhaps they pass through each other, like two webs in one place.' },
        { at: 10.6, say: `Here two modules of 30 share one sheet: neighbours match ${Math.round(100 * SHARES)}% of the time.` },
        { at: 15.8, say: `By place you cannot tell them apart; ${BOTH} nodes belong to both.` },
        { at: 20.4, say: 'Only the colours, which exist in the picture alone, part them.' },
      ],
      camera: [cam(2, [0, 0.8, 9.6], [0, 0.6, 0], 9.0), cam(24, [0.6, 0.9, 9.2], [0, 0.6, 0], 9.0)],
      shots: [{ at: 0.4, key: 'webs', dur: 3.0, stagger: 0.5, lift: 0.6 }] },
    { id: 'bells', dur: 30, title: 'Symbols that wake symbols',
      beats: [
        { at: 0.4, say: 'An active symbol: dormant, or awake when enough of its neurons fire.' },
        { at: 5.6, say: `Strike the storm bell softly: ${TRACES.soft.join(', ')}.` },
        { at: 11.0, say: `Strike it hard: ${TRACES.hard.join(', ')}.` },
        { at: 16.4, say: 'Told bell by bell or neuron by neuron: the same run, every time.' },
        { at: 21.6, say: 'Symbols A and B woke C, not neurons 183 to 612: that explains.' },
        { at: 26.4, say: 'Real bells cannot share metal; symbols share neurons.' },
      ],
      camera: [cam(2, [0, 0.8, 10.0], [0, 0.8, 0], 9.6), cam(30, [0.4, 0.7, 9.6], [0, 0.8, 0], 9.6)],
      shots: [{ at: 0.4, key: 'tower:none', dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 5.6, key: 'tower:soft', dur: 1.4, stagger: 0.3, lift: 0.2 }, { at: 11.0, key: 'tower:hard', dur: 1.4, stagger: 0.3, lift: 0.2 }] },
    { id: 'sizes', dur: 30, title: 'How big is a symbol?',
      beats: [
        { at: 0.4, say: 'A neuron has one output: it fires or not, to all its targets.' },
        { at: 5.6, say: `A symbol must message chosen others: ${FAN_K} outputs pick ${fan(FAN_K)} target sets.` },
        { at: 11.0, say: 'So a neuron cannot be a symbol; a colony\'s talk is mass messaging too.' },
        { at: 16.2, say: 'Symbols are about word-sized: waterfall, Niagara Falls, -ed, to catch up with.' },
        { at: 21.4, say: 'A film\'s plot or a city\'s flavour takes many strokes, not one.' },
        { at: 26.0, say: 'Where one concept ends is a judgement, not a count.' },
      ],
      camera: [cam(2, [0, 0.8, 10.2], [0, 0.6, 0], 10.0), cam(30, [0.4, 0.7, 9.8], [0, 0.6, 0], 10.0)],
      shots: [{ at: 0.4, key: 'fan', dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 16.2, key: 'strokes', dur: 2.6, stagger: 0.5, lift: 0.4 }] },
  ],
}, PHONE));

const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
export const PROOFS = Object.freeze({
  'minds.grandmother': P('for each of the 20 units lost, one-unit coding loses exactly one concept of 20, while three-unit chords keep all 1140 concepts told apart', () => {
    let cases = 0;
    for (let k = 0; k < UNITS; k += 1) { cases += 1; if (lose(LOCAL, k) !== 1 || lose(CHORDS, k) !== 0) return { ok: false, cases, fault: `${k}` }; }
    return { ok: CHORDS.length === 1140, cases };
  }, { cases: 20, domain: 'the loss of each of the 20 units' }),
  'minds.crystal': P('of 24 scenes, all 20 views of Granny grow the Granny crystal and all 4 others grow the other; the two-reading scene grows both, splitting the dish, in all 20 runs', () => {
    const ok = GRANNY_SCENES.every((w) => w === 'A') && OTHER_SCENES.every((w) => w === 'B') && AMB.every((w) => w === 'split');
    return { ok, cases: 44, ...(ok ? {} : { fault: `${GRANNY_SCENES}${OTHER_SCENES}${AMB}` }) };
  }),
  'minds.pancakes': P('in two 30-node modules on one 8x8 sheet, every node is in one module or two, and neighbours share a module only about as often as chance, so place cannot tell them apart', () => {
    let cases = 0;
    for (let i = 0; i < SIDE * SIDE; i += 1) { cases += 1; const n = Number(M.A.has(i)) + Number(M.B.has(i)); if (n > 2) return { ok: false, cases, fault: `${i}` }; }
    return { ok: M.A.size === 30 && M.B.size === 30 && SHARES < 0.75, cases };
  }, { cases: 64, domain: 'every node of the 8x8 sheet' }),
  'minds.bells': P('for every bell and both strengths of strike (12 cases), the symbol-level trace from the triggering table and the neuron-by-neuron run wake the same bells in the same order', () => {
    let cases = 0;
    for (const b of BELLS) for (const s of ['soft', 'hard']) { cases += 1; if (ringTrace(b, s).join() !== neuronTrace(b, s).order.join()) return { ok: false, cases, fault: `${b} ${s}` }; }
    return { ok: true, cases };
  }, { cases: 12, domain: 'every bell, struck softly and hard' }),
  'minds.sizes': P('k outputs can address 2^k sets of targets (checked for k = 1 to 20, a single output only all or none), and 25 units sort into one stroke or many by being a word, name, affix or idiom', () => {
    let cases = 0;
    for (let k = 1; k <= 20; k += 1) { cases += 1; let n = 0; for (let m = 0; m < 2 ** k; m += 1) n += 1; if (n !== fan(k)) return { ok: false, cases, fault: `${k}` }; }
    for (const it of STROKES_LIST) { cases += 1; if (oneStroke(it) === ['plot', 'impression', 'situation'].includes(it.kind)) return { ok: false, cases, fault: it.text }; }
    return { ok: true, cases };
  }),
});
export const ANCHORS = Object.freeze({ domain: 'Bells and crystals', anchors: Object.freeze([
  Object.freeze({ noun: 'bell', shares: 'one strike wakes a note, and a tower of them answers' }),
  Object.freeze({ noun: 'brine', shares: 'holds what a crystal grows from until one seed takes over' }),
  Object.freeze({ noun: 'spider web', shares: 'a net of threads that another web can pass through' }),
]) });
const C = (stands, anchor, material, sc, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene: sc, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('one cell per concept, or chords', 'bell', 'glass', 'one-bell', 'one unit per face loses a face with a unit; chords of three lose none', 'a wall of bells, one per face, against chords rung together', 'minds.grandmother',
    'neither wall says where recognition happens'),
  C('recognition growing from a signature', 'brine', 'water', 'brine', 'many different signatures funnel into one module, and a two-reading scene grows two', 'a crystal growing in brine from whatever seed takes', 'minds.crystal',
    'the dishes picture the timing, not the mechanism; nobody knows where the module is'),
  C('modules passing through each other', 'spider web', 'thread', 'pancakes', 'two modules share one sheet of cells and cannot be told apart by place', 'two webs strung through each other in one bush', 'minds.pancakes',
    'colour labels exist only in the picture; the brain has none'),
  C('symbols waking symbols', 'bell', 'brass', 'bells', 'a symbol wakes others by a triggering table, the same run as told neuron by neuron', 'a struck bell that sets others ringing', 'minds.bells',
    'separate bells cannot share metal; symbols share neurons'),
  C('a symbol as a fan of messages', 'nerve', 'gold', 'sizes', 'a symbol must address chosen others, a single output cannot', 'one fibre against a fan of fibres', 'minds.sizes',
    'where one concept ends is a judgement, not a count'),
]);

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Grandmother cell; Crystallization; Sparse distributed memory, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Grandmother_cell',
  note: 'A deep dive of episode 10. Captions are original; every loss, crystal, trace and count is a computed toy model (js/core/geb/symbols-cinema.js).',
});

export function makeEpisode({ glyph = glyphPoints, n = 12000 } = {}) {
  const K = makeKit({ glyph, n });
  const F = K.sets((key, p) => {
    const [name, arg] = key.split(':');
    if (name === 'bells') {
      for (let k = 0; k < UNITS; k += 1) { if (arg === 'broken' && k === LOST) { p.cloud(200, [BELL_AT(k)[0], -1.6, 0.3], [0.8, 0.1, 0.6], 'glass', { k: 0.9 }); continue; } p.ball(70, BELL_AT(k), 0.36, 'glass', { body: 1 }); }
      p.rect(900, [0, 0.6, -0.6], [8.6, 4.8], 'stone', { body: 3, k: 0.3 });
    }
    if (name === 'dish') {
      RUNS.forEach((r, d) => {
        const fr = arg === 'end' ? r.frames.at(-1) : r.frames[Math.min(Number(arg), r.frames.length - 1)];
        fr.forEach((v, i) => { if (v) p.points([cellXZ(d, i)], v === 1 ? 'ice' : 'salt', { per: 3, thick: 0.05, tone: v === 1 ? 'ice' : 'ember', k: v === 1 ? 1.1 : 0.9 }); });
        p.disc(300, DISHES[d], 0.95, 'water', { plane: 'xz', body: 1, k: 0.4 });
      });
    }
    if (name === 'webs') {
      WEB.A.forEach((s) => p.seg(14, s[0], s[1], 'thread', { body: 1, thick: 0.02, tone: 'gold' }));
      WEB.B.forEach((s) => p.seg(14, s[0], s[1], 'thread', { body: 2, thick: 0.02 }));
      for (let i = 0; i < SIDE * SIDE; i += 1) if (M.A.has(i) || M.B.has(i)) p.ball(20, NODE(i), 0.07, M.A.has(i) && M.B.has(i) ? 'light' : M.A.has(i) ? 'gold' : 'thread', { solidBall: true });
    }
    if (name === 'tower') {
      const woke = arg === 'none' ? [] : TRACES[arg];
      BELLS.forEach((b, k) => { p.ball(110, TOWER_AT(k), 0.4, 'brass', { body: 1 }); p.text(b, [TOWER_AT(k)[0], TOWER_AT(k)[1] - 0.68, 0.1], 0.26, woke.includes(b) ? 'gold' : 'chalk', { per: 14, body: 2 }); if (woke.includes(b)) p.ball(80, TOWER_AT(k), 0.62, 'light', { k: 0.8 }); });
      p.rect(1000, [0, 0.9, -0.6], [8.2, 4.4], 'stone', { body: 3, k: 0.35 });
    }
    if (name === 'fan') {
      p.seg(300, [-3.8, 1.4, 0], [-1.2, 1.4, 0], 'thread', { body: 1, thick: 0.04 }); p.ball(60, [-1.0, 1.4, 0], 0.16, 'gold', { body: 3 });
      for (let k = 0; k < FAN_K; k += 1) { const end = [3.6, 2.6 - k * 0.5, 0]; p.seg(140, [0.2, 0.9, 0], end, 'gold', { body: 2, thick: 0.03 }); p.ball(40, end, 0.13, 'brass', { body: 3 }); }
    }
    if (name === 'strokes') ITEMS.forEach((it, k) => p.text(it.text, itemAt(it, k), 0.26, oneStroke(it) ? 'gold' : 'chalk', { per: 8, body: 2 }));
  });

  const L = (out, id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'sm', alpha: 1, ...o });
  function labelsAt(scene, local) {
    const out = []; const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur); const sid = scene.id;
    if (sid === 'one-bell') {
      L(out, 'one', `one bell a face: bell ${LOST} gone, ${LOSS.local} face lost`, [0, 3.45, 0.5], { tone: 'ember', alpha: fade(local, 7.8, 8.6, 10.2, 10.8) });
      L(out, 'chord', `chords of three: ${CHORDS.length} faces · bell ${LOST} gone: ${LOSS.chords} lost`, [0, 3.45, 0.5], { tone: 'gold', alpha: end(11.0, 11.8) });
    }
    if (sid === 'brine') {
      ['a Granny scene', 'another Granny scene', 'two readings'].forEach((t, d) => L(out, `d${d}`, t, [DISHES[d][0], DISHES[d][1] + 0.4, DISHES[d][2] - 1.2], { tone: 'light', size: 'xs', alpha: end(3.8, 4.6) }));
      RUNS.forEach((r, d) => L(out, `w${d}`, r.winner === 'A' ? 'the Granny crystal' : r.winner === 'B' ? 'the other crystal' : 'both: split', [DISHES[d][0], DISHES[d][1] + 0.3, DISHES[d][2] + 1.2], { tone: r.winner === 'split' ? 'ember' : 'gold', size: 'xs', alpha: end(17.8, 18.6) }));
      L(out, 'model', 'a model of timing, not of mechanism', [0, 0.9, -1.4], { tone: 'light', size: 'xs', alpha: end(26.2, 27.0) });
    }
    if (sid === 'pancakes') {
      L(out, 'share', `same-module neighbours: ${Math.round(100 * SHARES)}% · shared nodes: ${BOTH}`, [0, 2.9, 0.3], { tone: 'gold', alpha: end(11.0, 11.8) });
      L(out, 'note', 'colours exist only in this picture', [0, -1.6, 0.3], { tone: 'light', size: 'xs', alpha: end(20.6, 21.4) });
    }
    if (sid === 'bells') {
      L(out, 'same', `symbol level and neuron level agree: 12 of 12 runs`, [0, 3.1, 0.3], { tone: 'gold', size: 'xs', alpha: end(16.6, 17.4) });
    }
    if (sid === 'sizes') {
      L(out, 'one', 'one output: all or none', [-2.4, 2.0, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 1.2, 2.0, 15.4, 16.0) });
      L(out, 'fan', `a fan of ${FAN_K}: ${fan(FAN_K)} choices of targets`, [2.0, 3.1, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 6.0, 6.8, 15.4, 16.0) });
      L(out, 'h1', 'one stroke', [-2.6, 3.1, 0.3], { tone: 'gold', size: 'xs', alpha: end(18.6, 19.4) });
      L(out, 'h2', 'many strokes', [2.4, 3.1, 0.3], { tone: 'light', size: 'xs', alpha: end(18.6, 19.4) });
    }
    return out;
  }

  function bodiesAt(scene, local, t) {
    const out = []; const sid = scene.id; const all = (a = 3.8) => solidity(local, a, scene.dur + 0.05);
    if (sid === 'one-bell') {
      const broken = local >= 6.6; const s = broken ? solidity(local, 8.4, scene.dur + 0.05) : solidity(local, 3.6, 6.65);
      const units = Array.from({ length: UNITS }, (_, k) => k).filter((k) => !(broken && k === LOST));
      out.push({ id: `wall${broken}`, kind: 'spheres', material: 'glass', channel: 1, solid: s, points: units.map(BELL_AT), radius: 0.36 });
      // each unit is pinned to the back slab by a thin peg behind it
      units.forEach((k) => { const b = BELL_AT(k); out.push(peg(`one-bell-unit${broken}${k}-peg`, [b[0], b[1], -0.35], [b[0], b[1], -0.69], { channel: 1, solid: s })); });
      out.push({ id: 'back', kind: 'slab', material: 'stone', channel: 3, solid: all() * 0.8, pos: [0, 0.6, -0.75], size: [8.6, 4.8, 0.12] });
      if (local >= 10.6) out.push({ id: 'chords', kind: 'spheres', material: 'gold', channel: 1, solid: solidity(local, 11.0, scene.dur + 0.05) * 0.95, points: CHORD_SHOWN.flat().filter((k) => !(local >= 15.8 && k === LOST)).map((k) => { const b = BELL_AT(k); return [b[0], b[1], 0.38]; }), radius: 0.12 });
    }
    if (sid === 'brine') DISHES.forEach((d, k) => out.push({ id: `dish${k}`, kind: 'water', material: 'water', channel: 1, solid: all(3.0), pos: d, radius: 0.95 }));
    if (sid === 'pancakes') {
      out.push(floated({ id: 'webA', kind: 'tubes', material: 'thread', channel: 1, solid: all(), paths: WEB.A, thick: 0.018, straight: true, tint: '#ffd36b' }, 'a diagram: the links of one module of firing cells, drawn through the other'));
      out.push(floated({ id: 'webB', kind: 'tubes', material: 'thread', channel: 2, solid: all(), paths: WEB.B, thick: 0.018, straight: true }, 'a diagram: the links of the second module, drawn through the first'));
    }
    if (sid === 'bells') {
      const sh = scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]; const arg = sh.key.split(':')[1]; const woke = arg === 'none' ? [] : TRACES[arg];
      const next = scene.shots.find((x) => x.at > sh.at); const s = solidity(local, sh.at + sh.dur + 0.1, (next ? next.at : scene.dur) + 0.05);
      const tower = { id: 'tower', kind: 'slab', material: 'stone', channel: 3, solid: all(), pos: [0, 0.9, -0.75], size: [8.2, 4.4, 0.14] };
      out.push(tower, ...legsUnder('tower', tower, { spread: 0.4 }));
      // each bell hangs on a thin peg from the tower; the ropes run between the pegs
      BELLS.forEach((_, k) => { const p = TOWER_AT(k); out.push(peg(`bells-bell${k}-peg`, [p[0], p[1], -0.3], [p[0], p[1], -0.68], { channel: 3, solid: all() })); });
      out.push({ id: `bells${arg}`, kind: 'spheres', material: 'brass', channel: 1, solid: s, points: BELLS.map((_, k) => TOWER_AT(k)), radius: 0.4 });
      BELLS.forEach((b, k) => out.push(textBody(`bn${arg}${k}`, b, [TOWER_AT(k)[0], TOWER_AT(k)[1] - 0.68, 0.1], 0.26, woke.includes(b) ? 'gold' : 'chalk', 2, s)));
      const wires = []; for (const b of BELLS) for (const c of TABLE[b]) wires.push([TOWER_AT(BELLS.indexOf(b)), TOWER_AT(BELLS.indexOf(c))].map((q) => [q[0], q[1], -0.3]));
      out.push({ id: 'ropes', kind: 'tubes', material: 'iron', channel: 3, solid: all(), paths: wires, thick: 0.025, straight: true });
    }
    if (sid === 'sizes') {
      const fanS = solidity(local, 3.6, 16.25);
      out.push({ id: 'axon', kind: 'bar', material: 'gold', channel: 1, solid: fanS, a: [-3.8, 1.4, 0], b: [-1.2, 1.4, 0], thick: 0.05 }, rodDown('axon-post', [-2.5, 1.35, 0], { channel: 1, solid: fanS }));
      out.push({ id: 'fan', kind: 'tubes', material: 'brass', channel: 2, solid: fanS, paths: Array.from({ length: FAN_K }, (_, k) => [[0.2, 0.9, 0], [3.6, 2.6 - k * 0.5, 0]]), thick: 0.035, straight: true });
      out.push({ id: 'ends', kind: 'spheres', material: 'brass', channel: 3, solid: fanS, points: [[-1.0, 1.4, 0], ...Array.from({ length: FAN_K }, (_, k) => [3.6, 2.6 - k * 0.5, 0])], radius: 0.14 });
      const sv = solidity(local, 18.8, scene.dur + 0.05);
      ITEMS.forEach((it, k) => out.push(textBody(`it${k}`, it.text, itemAt(it, k), 0.26, oneStroke(it) ? 'gold' : 'chalk', 2, sv)));
    }
    return out;
  }
  return makeFilm({ play: PLAY, forms: F, labelsAt, bodiesAt, credit: CREDIT, index: INDEX });
}
