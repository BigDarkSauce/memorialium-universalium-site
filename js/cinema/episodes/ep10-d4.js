/**
 * Episode 10, deep dive 4: "Aunt Hillary and the picture of MU" (plan s3.dv20). It branches from the whole-colony scene
 * into the Ant Fugue itself: the picture that reads MU, HOLISM, REDUCTIONISM or MU again depending on how close you
 * stand; the quarrel it starts; Aunt Hillary, a colony who converses though her ants are dumb; the colony surgeon whose
 * eating can serve the colony; the juicy ants who wrote the message that got them eaten; and the colony's shared crops
 * under her grand estate. Every reading, count and share is computed (js/core/geb/strokes-cinema.js,
 * js/core/geb/hillary-cinema.js). The picture is our own, drawn after the idea in the book.
 */
import { withModels } from '../dive-kit.js';
import { build } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { glyphPoints } from '../glyphs.js';
import { makeKit, fade, textBody, g01 } from './ep10-kit.js';
import { NEEDLES, FOOT_TWIGS } from './ep10-film.js';
import { post, backLegs, bar, floated, phonedPlay } from './ep10-stand-b.js';
import { placed, readLevel, contained, strokeLength } from '../../core/geb/strokes-cinema.js';
import { picture, SURGERY, TRAIL, trail, LOOP, cycleOf, share, ORGAN, organAt } from '../../core/geb/hillary-cinema.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_BRANCH = 'branches grow in curves';

const FLOOR = -1.6;
const PIC = picture();
/** The picture is drawn in sand on a dune face toward the viewer; a shot can magnify one letter so it fills the frame. */
const onSand = ([x, y], s = 1, c = [0, 0.6], turn = 0) => { const u = x - c[0]; const v = y - c[1]; const cs = Math.cos(-turn); const sn = Math.sin(-turn); return [(u * cs - v * sn) * s, (u * sn + v * cs) * s + 0.9, 0]; };
export const ZOOM = Object.freeze({
  far: { depth: 1, pick: null },
  inside: { depth: 2, pick: 0 },
  grain: { depth: 3, pick: PIC.levels[2].findIndex((x) => x.parent === 0 && x.ch === 'T') },
});
/** The letters a shot draws, and the transform that fits them on the sand. */
export function zoomOf(key) {
  const z = ZOOM[key];
  if (!z.pick && z.pick !== 0) return { letters: PIC.levels[1], s: 1, c: [0, 0.6], parent: null };
  const par = PIC.levels[z.depth - 1][z.pick]; const s = 3.2 / par.h;
  return { letters: PIC.levels[z.depth].filter((x) => x.parent === z.pick), s, c: par.c, parent: par };
}
export const READING = Object.freeze({
  far: readLevel(PIC, 0),
  words: readLevel(PIC, 1),
  inside: zoomOf('inside').letters.map((x) => x.ch).join(''),
  grain: zoomOf('grain').letters.map((x) => x.ch).join(''),
});
/** The rim of the lens over a magnified letter. */
const LOUPE = Object.freeze(Array.from({ length: 49 }, (_, k) => { const a = (k / 48) * Math.PI * 2; return [2.75 * Math.cos(a), 0.9 + 2.75 * Math.sin(a), 0.25]; }));
const squeeze = (s) => s.replace(/(HOLISM|REDUCTIONISM|MU)(\1)+/g, (m, w) => `${w} ×${m.length / w.length}`);

// The quarrel's three cards.
const CARDS = Object.freeze([
  Object.freeze({ word: 'HOLISM', pos: [-3.6, 1.1, 0], w: 2.7, says: 'the whole is more than the sum of its parts' }),
  Object.freeze({ word: 'REDUCTIONISM', pos: [0.05, 1.1, 0], w: 4.3, says: 'know the parts and their sum, and you know the whole' }),
  Object.freeze({ word: 'MU', pos: [3.75, 1.1, 0], w: 2.0, says: 'unask the question' }),
]);
// The orchard: a root tree, pruned; beside it the anthill and the plaque.
const h01 = (i, s) => g01(i * 7 + 3, s);
export const TREE = Object.freeze((() => {
  const out = []; const grow = (p, a, len, d, id) => {
    const q = [p[0] + len * Math.cos(a), p[1] + len * Math.sin(a), p[2] + (h01(id, 2) - 0.5) * 0.3];
    out.push(Object.freeze({ path: Object.freeze([p, [(p[0] + q[0]) / 2 + (h01(id, 3) - 0.5) * 0.12, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], q]), d, cut: d >= 3 && h01(id, 4) < 0.42, tip: q }));
    if (d < 5) { grow(q, a + 0.45 + 0.2 * h01(id, 5), len * 0.72, d + 1, id * 2 + 1); grow(q, a - 0.42 - 0.2 * h01(id, 6), len * 0.7, d + 1, id * 2 + 2); }
  };
  grow([-2.9, FLOOR, -0.6], Math.PI / 2, 1.25, 0, 0);
  return out;
})());
const kept = (pruned) => TREE.filter((b) => !(pruned && (b.cut || TREE.some((c) => c.cut && c.d < b.d && Math.hypot(c.tip[0] - b.path[0][0], c.tip[1] - b.path[0][1]) < 1e-9))));
const HILL = Object.freeze([1.9, FLOOR, 0.2]);
const SAND_TALK = Object.freeze({ stick: Object.freeze(Array.from({ length: 12 }, (_, k) => [-1.9 + k * 0.19, FLOOR + 0.03, 0.9 + 0.35 * Math.sin(k * 0.9)])), ants: Object.freeze(Array.from({ length: 12 }, (_, k) => [0.7 + k * 0.19, FLOOR + 0.03, 0.9 + 0.35 * Math.sin(k * 0.9 + 1.4)])) });
// The surgery: a ring trail of TRAIL.L cells; ants where trail() leaves them.
const RING = Object.freeze({ c: [-1.6, 0.2, 0], r: 2.1 });
const cellAt = (i) => { const a = (i / TRAIL.L) * Math.PI * 2 + Math.PI / 2; return [RING.c[0] + RING.r * Math.cos(a), RING.c[1] + RING.r * Math.sin(a), 0]; };
const RING_PATH = Object.freeze(Array.from({ length: 49 }, (_, k) => { const a = (k / 48) * Math.PI * 2; return [RING.c[0] + RING.r * Math.cos(a), RING.c[1] + RING.r * Math.sin(a), -0.05]; }));
const BARS = Object.freeze({ x0: 1.6, dx: 0.62, base: -1.5, scale: 3.0 / 50 });
// The juicy ants and the loop.
const EAT = Object.freeze(['E', 'A', 'T'].map((ch, i) => placed(ch, [-1.3 + i * 1.3, 0.9], 1.6, 0)));
const BOWL = Object.freeze([-3.9, -0.7, 0]);
const ORBIT = Object.freeze({ c: [0.4, 0.6], rx: 2.1, ry: 1.35 });
const orbitAt = (u) => { const a = Math.PI / 2 - u * Math.PI * 2; return [ORBIT.c[0] + ORBIT.rx * Math.cos(a), ORBIT.c[1] + ORBIT.ry * Math.sin(a), -0.1]; };
/** Node labels sit outside the ring, each at its sixth of the way round. */
const LOOP_AT = LOOP.nodes.map((_, i) => { const p = orbitAt(i / LOOP.nodes.length); return [ORBIT.c[0] + (p[0] - ORBIT.c[0]) * 1.42, ORBIT.c[1] + (p[1] - ORBIT.c[1]) * 1.32, 0.1]; });
const LOOP_PATHS = Object.freeze([Array.from({ length: 61 }, (_, k) => orbitAt(k / 60))]);
/** A bead runs round the loop, ants -> teams -> ... -> eaten ants -> ants: one lap every 6 seconds. */
export const pulseAt = (local) => orbitAt(((local % 6) + 6) % 6 / 6);
// The estate: shares of 40 ants after mouth-to-mouth sharing; ten crops shown.
const CROPS = Object.freeze({ before: Object.freeze(Array.from({ length: 10 }, (_, k) => (k < 4 ? 10 : 0))), after: Object.freeze(share({ seed: 1 }).slice(0, 10)) });
const SHARE_RUNS = Object.freeze(Array.from({ length: 20 }, (_, s) => share({ seed: s + 1 })));
const COLUMNS = Object.freeze([-3.45, -2.75, 2.75, 3.45]);
const BIN = (k) => [-3.6 + k * 0.8, -1.0, 0.6];

// ---- the screenplay ---------------------------------------------------------------------------------------------
const cam = (at, pos, look, span = 9.8) => ({ at, pos, look, span });
const S = SURGERY(); const at = (q) => S.find((x) => Math.abs(x.q - q) < 1e-9);
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  beach: [[0, [0.03, 1.55, -0.05], 10.13], [6.4, [0.06, 1.44, -0.05], 8.63], [17.8, [-0.06, 0.87, 0], 7.88]],
  quarrel: [[0, [0.07, 2.08, -0.02], 10.6], [6.2, [0.01, 0, 0.03], 10.6]],
  orchard: [[0, [0.05, 1.5, -0.22], 10.4], [6.4, [0.04, 0, 0.04], 10.4]],
  surgery: [[0, [0.06, 1.65, -0.04], 10.6], [6.4, [0.02, 0.1, -0.02], 10.6]],
  seeds: [[0, [0.07, 1.62, -0.03], 10.4], [6.4, [-0.02, -0.7, 0.06], 10.4], [11.8, [-0.06, 0.19, 0], 10.18]],
  estate: [[0, [0.02, 1.77, -0.07], 10.4], [6.2, [0, 0.3, 0.01], 10.4]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d4',
  title: 'Aunt Hillary and the picture of MU',
  scenes: [
    { id: 'beach', dur: 34, title: 'A picture on the sand',
      beats: [
        { at: 0.4, say: 'A giant picture on the sand: from the cliff, it reads MU.' },
        { at: 5.6, say: 'Closer, the M is four HOLISMs and the U one REDUCTIONISM.' },
        { at: 12.0, say: 'Under a lens, one letter of HOLISM is written in REDUCTIONISMs.' },
        { at: 17.0, say: 'And the letters of REDUCTIONISM are written in HOLISMs.' },
        { at: 21.4, say: 'Under a stronger lens, the smallest letters are all MU.' },
        { at: 26.4, say: 'Top and bottom agree. Chance or design? The picture cannot say.' },
        { at: 30.6, say: 'Each friend saw one level and took it for the whole.' },
      ],
      camera: [cam(0, [0, 2.2, 16.5], [0, 1.0, 0], 10.4), cam(5.6, [0, 1.6, 13.5], [0, 1.0, 0], 10.0), cam(11.4, [0.3, 1.3, 10.4], [0, 0.95, 0], 8.0), cam(34, [-0.3, 1.2, 10.0], [0, 0.95, 0], 7.6)],
      shots: [{ at: 0.4, key: 'mu:far', dur: 3.6, stagger: 0.6, lift: 0.8 }, { at: 12.0, key: 'mu:inside', dur: 2.6, stagger: 0.5, lift: 0.4 }, { at: 21.4, key: 'mu:grain', dur: 2.6, stagger: 0.5, lift: 0.4 }] },
    { id: 'quarrel', dur: 30, title: 'Holism, reductionism, MU',
      beats: [
        { at: 0.4, say: 'One reading: the whole is more than the sum of its parts.' },
        { at: 5.4, say: 'The other: know the parts and how they add, and you know the whole.' },
        { at: 10.6, say: 'Each dares the other to explain a mind, from its own side.' },
        { at: 15.6, say: 'A brain from neurons; a colony from ants: the same dare, mirrored.' },
        { at: 20.6, say: 'MU unasks the question: it refuses the choice of one or the other.' },
        { at: 25.4, say: 'Heard as a moo; yet MU, the last voice says, may lie deeper.' },
      ],
      camera: [cam(2, [0, 1.0, 10.4], [0, 0.7, 0], 10.6), cam(30, [0.4, 0.8, 10.0], [0, 0.6, 0], 10.6)],
      shots: [{ at: 0.4, key: 'quarrel', dur: 3.2, stagger: 0.5, lift: 0.6 }] },
    { id: 'orchard', dur: 30, title: 'Aunt Hillary',
      beats: [
        { at: 0.4, say: 'Aunt Hillary is no ant: she is a whole colony, and a friend.' },
        { at: 5.6, say: 'Her ants are as dumb as can be; the conversation lives in her.' },
        { at: 11.0, say: 'She writes in ant trails; the reply is a stick drawn through wet sand.' },
        { at: 16.4, say: 'Take one ant for the colony and you take a tree for the forest.' },
        { at: 21.4, say: 'So with neurons: none understands, yet the brain does.' },
        { at: 26.0, say: 'Ants roam free, unlike neurons, but only within narrow rules.' },
      ],
      camera: [cam(2, [0, 1.8, 10.2], [0, 0.2, 0], 10.4), cam(30, [0.5, 1.6, 9.8], [0, 0.2, 0], 10.4)],
      shots: [{ at: 0.4, key: 'orchard', dur: 3.4, stagger: 0.6, lift: 0.7 }, { at: 10.6, key: 'orchard:talk', dur: 2.4, stagger: 0.4, lift: 0.3 }] },
    { id: 'surgery', dur: 32, title: 'The colony surgeon',
      beats: [
        { at: 0.4, say: 'A colony surgeon: he eats some ants, and the colony is better for it.' },
        { at: 5.6, say: `A jammed trail: ${TRAIL.ANTS} ants packed on a ring, barely moving.` },
        { at: 11.0, say: `Remove four in ten: deliveries rise from ${Math.round(at(0).delivered)} to ${Math.round(at(0.4).delivered)} per hundred ticks.` },
        { at: 16.4, say: 'Remove eight in ten: too few to keep the scent, and the trail dies.' },
        { at: 21.8, say: 'A forest fire, a pruned tree, a haircut: losses that serve a whole.' },
        { at: 27.0, say: 'Each fails somewhere: here, too much surgery kills the patient.' },
      ],
      camera: [cam(2, [0, 0.6, 10.6], [0, 0.3, 0], 10.6), cam(32, [0.4, 0.8, 10.2], [0, 0.3, 0], 10.6)],
      shots: [{ at: 0.4, key: 'surgery:0', dur: 3.2, stagger: 0.5, lift: 0.6 }, { at: 10.6, key: 'surgery:0.4', dur: 2.2, stagger: 0.3, lift: 0.2 }, { at: 16.0, key: 'surgery:0.8', dur: 2.2, stagger: 0.3, lift: 0.2 }] },
    { id: 'seeds', dur: 32, title: 'The juicy ants',
      beats: [
        { at: 0.4, say: 'Once, some ants formed part of a message: help yourself to us.' },
        { at: 5.6, say: 'The reader read it, and ate the very ants who had written it.' },
        { at: 11.0, say: 'A loop: ants make a symbol whose meaning swallows the ants.' },
        { at: 16.2, say: 'Like a sentence of number theory speaking of its own symbols.' },
        { at: 21.4, say: 'All this while, one low note has been held under the scene.' },
        { at: 26.6, say: 'Pitying the ants who missed their message, the listener missed the note.' },
      ],
      camera: [cam(2, [0, 0.8, 10.4], [0, 0.3, 0], 10.4), cam(32, [-0.4, 0.6, 10.2], [0, 0.2, 0], 10.4)],
      shots: [{ at: 0.4, key: 'seeds:eat', dur: 3.2, stagger: 0.5, lift: 0.6 }, { at: 6.0, key: 'seeds:eaten', dur: 3.0, stagger: 0.8, lift: 0.4 }, { at: 11.0, key: 'seeds:loop', dur: 3.0, stagger: 0.5, lift: 0.5 }] },
    { id: 'estate', dur: 24, title: 'The estate and the bins',
      beats: [
        { at: 0.4, say: 'Aunt Hillary lives grandly, and her views are for free enterprise.' },
        { at: 5.4, say: 'Inside, her ants share every crop, mouth to mouth, until all are even.' },
        { at: 10.8, say: 'Forty ants, four full crops, four thousand contacts: all end within 1%.' },
        { at: 15.8, say: 'No contradiction: her views live on her level, the sharing on theirs.' },
        { at: 20.6, say: 'And thinking of ants makes her antsy.' },
      ],
      camera: [cam(2, [0, 0.8, 10.4], [0, 0.4, 0], 10.4), cam(24, [0.4, 0.7, 10.0], [0, 0.4, 0], 10.4)],
      shots: [{ at: 0.4, key: 'estate:before', dur: 3.2, stagger: 0.5, lift: 0.6 }, { at: 8.0, key: 'estate:after', dur: 2.6, stagger: 0.4, lift: 0.3 }] },
  ],
}, PHONE));

// ---- rigor ------------------------------------------------------------------------------------------------------
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
export const PROOFS = Object.freeze({
  'minds.mu-picture': P('every letter of the picture, at every level, lies on a stroke of its parent letter and is smaller; read from top to bottom it says MU, HOLISM and REDUCTIONISM, each other, then MU', () => {
    const { cases, faults } = contained(PIC); if (faults.length) return { ok: false, cases, fault: faults[0] };
    if (readLevel(PIC, 0) !== 'MU' || readLevel(PIC, 1) !== 'HOLISM'.repeat(4) + 'REDUCTIONISM') return { ok: false, cases, fault: 'levels 0 or 1' };
    for (const x of PIC.levels[2]) { const w = x.root === 'M' ? 'REDUCTIONISM' : 'HOLISM'; if (!w.includes(x.ch)) return { ok: false, cases, fault: `level 2 ${x.ch} under ${x.root}` }; }
    if (!/^(MU)+$/.test(readLevel(PIC, 3))) return { ok: false, cases, fault: 'level 3 is not all MU' };
    return { ok: true, cases };
  }),
  'minds.surgery': P('in all 20 runs a packed colony of 54 keeps no trail lit; with 2, 4 or 6 in ten removed every run lights it and delivers more; with 8 or 9 in ten removed none does', () => {
    let cases = 0; const n = (q) => Math.round(TRAIL.ANTS * (1 - q));
    for (let s = 1; s <= 20; s += 1) {
      const base = trail({ seed: s, ants: n(0) }); cases += 1; if (base.lit) return { ok: false, cases, fault: `run ${s}: the jam is lit` };
      for (const q of [0.2, 0.4, 0.6]) { const x = trail({ seed: s, ants: n(q) }); cases += 1; if (!x.lit || !(x.delivered > base.delivered)) return { ok: false, cases, fault: `run ${s}, q ${q}` }; }
      for (const q of [0.8, 0.9]) { const x = trail({ seed: s, ants: n(q) }); cases += 1; if (x.lit) return { ok: false, cases, fault: `run ${s}, q ${q} is lit` }; }
    }
    return { ok: true, cases };
  }),
  'minds.loop': P('every node of the juicy-ants graph lies on one cycle through all six: ants, teams, signals, the symbol, its reader, the eaten ants', () => {
    let cases = 0;
    for (let i = 0; i < LOOP.nodes.length; i += 1) { cases += 1; const c = cycleOf(i); if (!c || c.length !== LOOP.nodes.length + 1) return { ok: false, cases, fault: LOOP.nodes[i] }; }
    return { ok: true, cases };
  }, { cases: 6, domain: 'the six nodes of the loop' }),
  'minds.shares': P('in 20 colonies of 40 ants, mouth-to-mouth sharing keeps the total sugar exactly and leaves every crop within 1% of the mean', () => {
    let cases = 0;
    for (const crop of SHARE_RUNS) { cases += 1; const tot = crop.reduce((a, b) => a + b, 0); const m = tot / crop.length; if (Math.abs(tot - 40) > 1e-9 || crop.some((x) => Math.abs(x - m) > 0.01 * m)) return { ok: false, cases, fault: `colony ${cases}` }; }
    return { ok: true, cases };
  }),
  'minds.organ': P('the low note under the juicy-ants scene is the same at every one of 40 moments sampled across it', () => {
    let cases = 0; const first = organAt(0);
    for (let k = 0; k < 40; k += 1) { cases += 1; if (organAt((k * 32) / 39) !== first) return { ok: false, cases, fault: `${k}` }; }
    return { ok: first === ORGAN.midi, cases };
  }),
});

const C = (stands, anchor, material, sc, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene: sc, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('a picture that reads differently from each distance', 'aurora', 'sand', 'beach', 'one picture holds MU, two words, each other, and MU again, at four distances', 'one curtain of light made of countless particles, each too small to see',
    'minds.mu-picture', 'someone drew this picture to agree at top and bottom; nature need not'),
  C('pruning that serves the whole', 'mycelium', 'root', 'orchard', 'removing parts can leave the whole healthier', 'threads cut back underground, and the forest they join grows on',
    'minds.surgery', 'branches do not wander and replace one another; here the surgery is a claim, not biology'),
  C('a jammed colony thinned', 'ant colony', 'wax', 'surgery', 'thinning a packed trail lets it flow, too much kills it', 'a colony whose whole knows the way though no ant does',
    'minds.surgery', 'our ring trail is a toy; real colonies regulate themselves without a surgeon'),
  C('ants that write their own end', 'nerve', 'thread', 'seeds', 'a loop from ants up to a symbol and back down to the ants', 'a fibre whose signal returns to the cells that sent it',
    'minds.loop', 'the reader reads before eating; the eaten ants never know their sentence'),
  C('the low note nobody hears', 'pulse', 'brass', 'seeds', 'a note held under the whole scene, unnoticed', 'a beat that goes on under everything, felt by no one who listens for it',
    'minds.organ', 'a pulse comes and goes; an organ point does not move at all'),
  C('crops shared until even', 'beehive', 'brass', 'estate', 'food passed mouth to mouth until every crop is even', 'thousands of small errands that make one warm whole',
    'minds.shares', 'bees do not vote; her politics are a joke on levels, not a theory of hives'),
]);

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Holism; Reductionism; Ant colony, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Holism',
  note: 'A deep dive of episode 10. Captions and the picture are original; every reading, trail and share is computed (js/core/geb/hillary-cinema.js).',
});

// ---- the film ------------------------------------------------------------------------------------------------------
function filmOf({ glyph = glyphPoints, n = 12000 } = {}) {
  const K = makeKit({ glyph, n });
  /** Grains along every stroke of a list of placed letters, about `per` grains a unit of stroke. */
  const strokes = (p, polys, per, mat, o, T = (q) => q) => { for (const poly of polys) { const pts = poly.map(T); p.path(Math.max(4, Math.round(strokeLength(poly.map(([x, y]) => [x, y])) * per)), pts, mat, o); } };
  const floor = (p, count = 1400) => p.rect(count, [0, FLOOR - 0.05, -0.5], [14, 7], 'sand', { plane: 'xz', k: 0.22 });
  const F = K.sets((key, p) => {
    const [name, arg] = key.split(':');
    if (name === 'mu') {
      const z = zoomOf(arg === 'far' ? 'far' : arg); const T = (q) => onSand(q, z.s, z.c, z.parent ? z.parent.angle : 0);
      const all = z.letters.flatMap((x) => x.strokes); const total = all.reduce((a, poly) => a + strokeLength(poly), 0) * z.s;
      strokes(p, all, Math.min(260, 8600 / total) * z.s, 'sand', { k: 1.15, thick: 0.03 }, T);
      p.rect(1600, [0, FLOOR - 0.04, 1.0], [18, 8], 'sand', { plane: 'xz', k: 0.25, thick: 0.02 });
      if (arg !== 'far') p.path(500, LOUPE, 'brass', { body: 1, thick: 0.03 });
    }
    if (name === 'quarrel') CARDS.forEach((c, i) => {
      const w = c.w; p.rect(1200, [c.pos[0], c.pos[1], -0.25], [w, 1.7], 'stone', { body: 3, k: 0.45 });
      p.text(c.word, [c.pos[0], c.pos[1] + 0.12, 0], i === 1 ? 0.5 : 0.62, 'chalk', { body: 2, per: 90 });
    });
    if (name === 'orchard') {
      for (const b of kept(arg === 'talk')) p.path(b.d < 2 ? 150 : b.d < 4 ? 60 : 30, b.path, 'root', { body: 2, thick: 0.03 });
      p.points(NEEDLES.flatMap((nd) => nd).map(([x, y, zz]) => [HILL[0] + x, HILL[1] + y, HILL[2] + zz]), 'root', { per: 2, body: 2, thick: 0.03 });
      p.rect(700, [HILL[0], 1.55, 0], [3.4, 0.7], 'stone', { body: 1, k: 0.4 });
      p.text('AUNT HILLARY', [HILL[0], 1.55, 0.06], 0.42, 'gold', { body: 3, per: 60 });
      if (arg !== 'talk') for (let a = 0; a < 26; a += 1) { const t = (a * 37) % 100 / 100; p.ball(14, [HILL[0] - 1.2 + 2.4 * t, FLOOR + 0.05, HILL[2] + 0.9 + 0.5 * Math.sin(a)], 0.05, 'rust', { solidBall: true }); }
      if (arg === 'talk') {
        p.path(500, SAND_TALK.stick, 'sand', { k: 1.2, thick: 0.05 });
        p.points(SAND_TALK.ants, 'rust', { per: 30, thick: 0.1 });
        for (const b of kept(true)) if (b.d === 5) p.ball(18, b.tip, 0.1, 'pollen');
      }
      floor(p, 1000);
    }
    if (name === 'surgery') {
      const q = Number(arg); const run = trail({ seed: 1, ants: Math.round(TRAIL.ANTS * (1 - q)) });
      p.path(900, RING_PATH, 'chalk', { body: 2, k: 0.8, thick: 0.03 });
      for (const c of run.positions) p.ball(40, cellAt(c), 0.11, 'rust', { solidBall: true });
      S.forEach((x, k) => p.seg(160, [BARS.x0 + k * BARS.dx, BARS.base, 0], [BARS.x0 + k * BARS.dx, BARS.base + x.delivered * BARS.scale, 0], 'wax', { body: 1, thick: 0.18 }));
    }
    if (name === 'seeds') {
      if (arg === 'eat') for (const L of EAT) strokes(p, L, 160, 'rust', { thick: 0.07 }, ([x, y]) => [x, y, 0]);
      if (arg === 'eaten') p.cloud(1500, [BOWL[0], BOWL[1] - 0.15, 0], [0.9, 0.25, 0.9], 'rust');
      p.disc(600, [BOWL[0], BOWL[1], 0], 0.9, 'brass', { plane: 'xz', body: 3, k: 0.7 });
      if (arg === 'loop') {
        LOOP_PATHS.forEach((path) => p.path(900, path, 'thread', { body: 1, thick: 0.03 }));
        LOOP.nodes.forEach((nd, i) => p.text(nd, LOOP_AT[i], 0.3, 'chalk', { body: 2, per: 30 }));
      }
      p.seg(500, [-4.8, -1.95, 0], [4.8, -1.95, 0], 'brass', { body: 3, thick: 0.05 });
    }
    if (name === 'estate') {
      p.rect(1600, [0, 1.6, -0.6], [7.4, 2.0], 'stone', { body: 2, k: 0.5 });
      p.text('AUNT HILLARY', [0, 1.75, -0.4], 0.62, 'gold', { body: 3, per: 70 });
      const crops = arg === 'after' ? CROPS.after : CROPS.before;
      crops.forEach((c, k) => { const b = BIN(k); p.disc(70, [b[0], b[1] + 0.3, b[2]], 0.32, 'brass', { plane: 'xz', body: 1 }); for (let j = 0; j < Math.round(c * 30); j += 1) { const u = g01(k * 977 + j, 21); const r = 0.3 * Math.sqrt(g01(k * 977 + j, 22)) * (1 - u); const a = g01(k * 977 + j, 23) * Math.PI * 2; p.points([[b[0] + r * Math.cos(a), b[1] + 0.32 + u * c * 0.09, b[2] + r * Math.sin(a)]], 'salt', { k: 1.2 }); } });
      for (const x of COLUMNS) p.seg(120, [x, 0.6, -0.35], [x, 2.6, -0.35], 'stone', { body: 2, thick: 0.12 });
    }
  });

  const L = (out, id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'sm', alpha: 1, ...o });
  function labelsAt(scene, local) {
    const out = []; const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur); const sid = scene.id;
    if (sid === 'beach') {
      L(out, 'r0', `from the cliff: ${READING.far}`, [0, 3.9, 0.3], { tone: 'gold', size: 'md', alpha: fade(local, 3.6, 4.4, 9.6, 10.4) });
      L(out, 'r1', 'closer: HOLISM ×4 · REDUCTIONISM', [0, 3.45, 0.3], { tone: 'gold', size: 'md', alpha: fade(local, 6.4, 7.2, 11.4, 12.0) });
      L(out, 'r2', `under a lens: ${squeeze(READING.inside)}`, [0, 3.95, 0.3], { tone: 'gold', size: 'md', alpha: fade(local, 14.6, 15.4, 20.8, 21.4) });
      L(out, 'r3', `stronger: ${squeeze(READING.grain)}`, [0, 3.95, 0.3], { tone: 'gold', size: 'md', alpha: end(24.0, 24.8) });
    }
    if (sid === 'quarrel') CARDS.forEach((c, i) => L(out, `c${i}`, c.says, [c.pos[0], c.pos[1] - (i === 1 ? 1.85 : 1.25), 0.3], { fixed: i === 2, tone: 'light', size: 'xs', alpha: end([1.2, 6.2, 21.0][i], [2.0, 7.0, 21.8][i]) }));
    if (sid === 'orchard') {
      L(out, 'ant', 'one ant: no idea of the talk', [HILL[0] - 1.3, FLOOR + 0.45, HILL[2] + 1.0], { tone: 'ember', size: 'xs', alpha: fade(local, 6.0, 6.8, 10.2, 10.8) });
      L(out, 'stick', 'drawn with a stick', [SAND_TALK.stick[8][0] - 0.8, FLOOR + 0.4, SAND_TALK.stick[8][2]], { tone: 'light', size: 'xs', alpha: end(13.2, 14.0) });
      L(out, 'reply', 'answered in ants', [SAND_TALK.ants[8][0], FLOOR + 0.4, SAND_TALK.ants[8][2]], { tone: 'ember', size: 'xs', alpha: end(14.0, 14.8) });
    }
    if (sid === 'surgery') {
      const sh = scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]; const q = Number(sh.key.split(':')[1]); const x = at(q);
      L(out, 'ring', `${x.ants} ants · ${Math.round(x.delivered)} delivered per 100 ticks · ${x.lit ? 'trail lit' : 'trail dark'}`, [RING.c[0], RING.c[1], 0.3], { tone: x.lit ? 'gold' : 'ember', alpha: end(4.0, 4.8) });
      S.forEach((y, k) => L(out, `bar${k}`, `−${Math.round(100 * y.q)}%`, [BARS.x0 + k * BARS.dx, BARS.base - (k % 2 ? 0.75 : 0.35), 0.3], { tone: y.lit ? 'gold' : 'ember', size: 'xs', alpha: end(5.0 + k * 0.2, 5.8 + k * 0.2) }));
      L(out, 'bars', 'delivered, mean of 20 runs', [BARS.x0 + 2.5 * BARS.dx, BARS.base + 3.4, 0.3], { tone: 'light', size: 'xs', alpha: end(5.0, 5.8) });
    }
    if (sid === 'seeds') {
      L(out, 'organ', `held all scene: one note, ${ORGAN.name}`, [0, -1.55, 0.3], { tone: 'gold', size: 'md', alpha: end(21.8, 22.6) });
      L(out, 'eat', 'a message in ants', [0, 2.2, 0.3], { tone: 'ember', alpha: fade(local, 3.2, 4.0, 5.6, 6.2) });
    }
    if (sid === 'estate') {
      const after = local >= 8.0; const cr = after ? CROPS.after : CROPS.before;
      L(out, 'crops', after ? `every crop now ${cr[0].toFixed(2)}: 40 units shared by 40 ants` : 'four foragers come home full', [0, 0.05, 0.6], { tone: after ? 'gold' : 'light', alpha: end(3.6, 4.4) * (after ? span01(local, 10.8) : 1 - span01(local, 7.6)) });
    }
    return out;
  }
  const span01 = (local, a) => Math.min(1, Math.max(0, (local - a) / 0.8));

  function bodiesAt(scene, local, t) {
    const out = []; const sid = scene.id; const all = (a = 3.8) => solidity(local, a, scene.dur + 0.05);
    if (sid === 'beach') {
      if (local >= 12.0) out.push({ id: 'loupe', kind: 'tubes', material: 'brass', channel: 1, solid: solidity(local, 14.6, scene.dur + 0.05), paths: [LOUPE], thick: 0.07 });
      out.push({ id: 'dune', kind: 'slab', material: 'stone', channel: 3, solid: 0.5 * solidity(local, 2.0, scene.dur + 0.05), pos: [0, FLOOR - 0.12, 1.0], size: [18, 8, 0.12], rot: [-Math.PI / 2, 0, 0] });
    }
    if (sid === 'quarrel') CARDS.forEach((c, i) => {
      const w = c.w; const deep = i === 2 ? Math.min(1, Math.max(0, (local - 25.6) / 2.0)) * -0.9 : 0;
      const card = { id: `card${i}`, kind: 'slab', material: 'stone', channel: 3, solid: all(), pos: [c.pos[0], c.pos[1] + deep, -0.35], size: [w, 1.7, 0.16] };
      out.push(card, ...backLegs(`quarrel-card${i}`, card, card, { spread: 0.4 }));
      out.push(textBody(`word${i}`, c.word, [c.pos[0], c.pos[1] + 0.12 + deep, -0.22], i === 1 ? 0.5 : 0.62, 'chalk', 2, all()));
    });
    if (sid === 'orchard') {
      const talk = local >= 10.6; const s = talk ? solidity(local, 13.0, scene.dur + 0.05) : solidity(local, 3.8, 10.65);
      out.push({ id: talk ? 'tree-p' : 'tree', kind: 'tubes', smooth: SMOOTH_BRANCH, material: 'root', channel: 2, solid: s, paths: kept(talk).map((b) => b.path), thick: 0.05 });
      out.push({ id: 'hill', kind: 'tubes', material: 'root', channel: 2, solid: s, pos: HILL, paths: NEEDLES, thick: 0.028 });
      // the tree's taproot and the mound's foot twigs run on into the ground (the twigs as in episode 10's own mound)
      out.push({ id: 'orchard-tree-root', kind: 'bar', material: 'root', channel: 2, solid: s, a: TREE[0].path[0], b: [TREE[0].path[0][0], -1.9, TREE[0].path[0][2]], thick: 0.05 });
      out.push({ id: 'orchard-hill-foot', kind: 'tubes', material: 'root', channel: 2, solid: s, pos: [HILL[0], HILL[1] - 0.06, HILL[2]], paths: FOOT_TWIGS, thick: 0.028 });
      const plaque = { id: 'plaque', kind: 'slab', material: 'stone', channel: 1, solid: all(), pos: [HILL[0], 1.55, -0.1], size: [3.4, 0.7, 0.12] };
      out.push(plaque, ...backLegs('orchard-plaque', plaque));
      out.push(textBody('name', 'AUNT HILLARY', [HILL[0], 1.55, 0.02], 0.42, 'gold', 3, all()));
      // the shears on a pole (a pole pruner): two blades crossed at their pivot, the pole from the pivot to the ground
      if (talk) { const sh = { channel: 1, solid: solidity(local, 13.0, 16.4) };
        out.push({ id: 'orchard-shears-a', kind: 'bar', material: 'iron', ...sh, a: [-4.6, 1.2, 0.4], b: [-3.6, 2.2, 0.4], thick: 0.05 }, { id: 'orchard-shears-b', kind: 'bar', material: 'iron', ...sh, a: [-4.6, 2.2, 0.4], b: [-3.6, 1.2, 0.4], thick: 0.05 },
          post('orchard-shears-pole', [-4.1, 1.7, 0.4], sh)); }
    }
    if (sid === 'surgery') {
      out.push({ id: 'ring', kind: 'tubes', material: 'chalk', channel: 2, solid: all(), paths: [RING_PATH], thick: 0.045 });
      S.forEach((x, k) => out.push({ id: `bar${k}`, kind: 'bar', material: 'wax', channel: 1, solid: all(4.2), a: [BARS.x0 + k * BARS.dx, BARS.base, 0], b: [BARS.x0 + k * BARS.dx, BARS.base + x.delivered * BARS.scale, 0], thick: 0.2, ...(x.lit ? {} : { tint: '#8a6a52' }) }));
      // the bars stand on a rack of two thin rails under their rims, with a leg at each end of each rail
      { const held = { channel: 1, solid: all(4.2) }; const x0 = BARS.x0 - 0.36; const x1 = BARS.x0 + (S.length - 1) * BARS.dx + 0.36; const y = BARS.base - 0.03;
        for (const [side, z] of [['front', 0.17], ['back', -0.17]]) out.push(bar(`surgery-rail${side}-bar`, [x0, y, z], [x1, y, z], held, { thick: 0.03 }), post(`surgery-rail${side}-legL`, [x0, y, z], held), post(`surgery-rail${side}-legR`, [x1, y, z], held)); }
    }
    if (sid === 'seeds') {
      const bowl = { id: 'bowl', kind: 'bowl', material: 'brass', channel: 3, solid: all(), pos: [BOWL[0], BOWL[1] + 0.35, 0], radius: 0.95, depth: 0.45 };
      out.push(bowl, post('seeds-bowl-stem', [BOWL[0], BOWL[1] + 0.35 - 0.45 + 0.004, 0], bowl, { floorY: -1.88 }));
      out.push({ id: 'organ', kind: 'bar', material: 'brass', channel: 3, solid: all(), a: [-4.8, -1.95, 0], b: [4.8, -1.95, 0], thick: 0.06 });
      if (local >= 11.0) {
        const s = solidity(local, 13.4, scene.dur + 0.05);
        out.push(floated({ id: 'loop', kind: 'tubes', material: 'thread', channel: 1, solid: s, paths: LOOP_PATHS, thick: 0.03 }, 'a diagram: the loop of who makes and who reads, drawn in thread'));
        LOOP.nodes.forEach((nd, i) => out.push(textBody(`n${i}`, nd, LOOP_AT[i], 0.3, 'chalk', 2, s)));
        out.push(floated({ id: 'pulse', kind: 'spheres', material: 'gold', channel: 2, solid: s, points: [pulseAt(local - 13.4)], radius: 0.14 }, 'a bead running round the diagram of the loop'));
      }
    }
    if (sid === 'estate') {
      const wall = { id: 'wall', kind: 'slab', material: 'stone', channel: 2, solid: all(), pos: [0, 1.6, -0.7], size: [7.4, 2.0, 0.2] };
      out.push(wall, ...backLegs('estate-wall', wall));
      out.push(textBody('estate', 'AUNT HILLARY', [0, 1.75, -0.5], 0.62, 'gold', 3, all()));
      COLUMNS.forEach((x, k) => out.push({ id: `col${k}`, kind: 'bar', material: 'stone', channel: 2, solid: all(), a: [x, 0.6, -0.47], b: [x, 2.6, -0.47], thick: 0.13 })); // against the wall's face
      for (let k = 0; k < 10; k += 1) { const b = BIN(k); const bin = { id: `bin${k}`, kind: 'bowl', material: 'brass', channel: 1, solid: all(), pos: [b[0], b[1] + 0.3, b[2]], radius: 0.34, depth: 0.28 };
        out.push(bin, post(`estate-bin${k}-stem`, [b[0], b[1] + 0.3 - 0.28 + 0.004, b[2]], bin)); }
    }
    return out;
  }

  return makeFilm({ play: PLAY, forms: F, labelsAt, bodiesAt, credit: CREDIT, index: INDEX });
}

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  beach: "our picture of MU, HOLISM and REDUCTIONISM",
  surgery: "our toy: a ring trail of 54 ants",
  estate: "our toy: forty ants sharing crops",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
