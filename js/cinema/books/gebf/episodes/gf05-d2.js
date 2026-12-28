/**
 * Film gf05, deep dive 2: "When two machines are the same" (plan: coverage/s2.json gf05d2, cluster ch05.D). It branches from
 * the scene "seal" (the pq reading is an isomorphism) and returns there.
 *   gear         structure, isomorphism; inverse and composite of isomorphisms proved line by line     (ch05.D.1)
 *   twenty-four  all 24 wirings ℤ4 → quarter turns tried, 2 hold; XOR ≅ signs by 0 ↦ 1, 1 ↦ −1         (ch05.D.2)
 *   jam          the toggles jam: element orders 1, 4, 2, 4 against 1, 2, 2, 2, proved; 10! wirings     (ch05.D.3)
 * Every number is computed (js/core/gebf/sets.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { at as cam } from '../../../episodes/ep01-parts.js';
import { set, lab, win, ease, txt, words, floor, tag, dial, tile, board, threads, litAt, legs, post, shelf, GOLD, RED, DARK } from './gf05-kit.js';
import * as V from './gf05-values.js';
import { PROOFS } from './gf05-rigor.js';

export { PROOFS };
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const S = (id, pos, lines, o) => tag(words(pos, lines, o), id);
/** The wooden post a dial or a tile (facing the viewer at pos) is fixed to, behind it. */
const mount = (id, pos, o = {}) => post(id, [pos[0], pos[1], pos[2] - 0.11], { thick: 0.05, ...o });
const Q = Math.PI / 2;
const HOLDS = V.WIRINGS.filter((w) => w.holds);
const NEG = (f) => [0, 1, 2, 3].map((k) => V.turnsOf(f, k));
const SIGNV = ['1', '−1'];

export const PLAY = Object.freeze({
  id: 'gf05d2',
  title: 'When two machines are the same',
  scenes: [
    {
      id: 'gear', dur: 30, title: 'A brass dial geared to a stone tile',
      beats: [
        { at: 0.4, say: 'A structure is a set with its operations: ℤ4 adds mod 4.' },
        { at: 4.6, say: `The dial turns ${V.TURN.a} then ${V.TURN.b} stops; the tile turns ${V.TURN.sum} quarters.` },
        { at: 8.8, say: 'Isomorphism: a bijection f with f(a ∗ b) = f(a) • f(b).' },
        { at: 13.0, say: 'Its inverse g is one too: put x = f(a), y = f(b).' },
        { at: 17.2, say: 'Then f(a∗b) = x•y; applying g gives g(x)∗g(y) = g(x•y).' },
        { at: 21.4, say: 'Composites of isomorphisms are isomorphisms, by the same two lines.' },
        { at: 25.6, say: 'Every statement in the language transfers. Only the names differ.' },
      ],
      camera: [cam(0, [0.0, 1.2, 11.4], [0.0, 0.4, 0], 11), cam(28.4, [0.3, 1.2, 11.0], [0.1, 0.4, 0], 11)],
      shots: [{ at: 0.4, ...first }, step(8.8), step(21.4)],
    },
    {
      id: 'twenty-four', dur: 28, title: 'All 24 wirings tried',
      beats: [
        { at: 0.4, say: `There are 4! = ${V.WIRINGS.length} ways to wire the dial's stops to the tile.` },
        { at: 4.6, say: 'Try each one: check all 16 sums against the turns.' },
        { at: 8.8, say: `Exactly ${HOLDS.length} hold: k ↦ k, and k ↦ −k turning the other way.` },
        { at: 13.0, say: 'Both send 0 to the resting tile: identities go to identities.' },
        { at: 17.2, say: '({0, 1}, XOR) and ({1, −1}, ×): 0 ↦ 1, 1 ↦ −1 works.' },
        { at: 21.4, say: 'The other fails at once: (−1)(−1) = 1, not −1.' },
      ],
      camera: [cam(0, [0.0, 1.2, 11.2], [0.0, 0.4, 0], 10.8), cam(26.4, [0.3, 1.2, 10.8], [0.1, 0.4, 0], 10.8)],
      shots: [{ at: 0.4, ...first }, step(17.2)],
    },
    {
      id: 'jam', dur: 30, title: 'The toggle machine jams',
      beats: [
        { at: 0.4, say: 'ℤ4 against two toggles: four elements each, both commutative.' },
        { at: 4.6, say: 'An invariant is a property every isomorphism must keep.' },
        { at: 8.8, say: `Orders: ℤ4 has ${V.ORD_Z4.join(', ')}. The toggles: ${V.ORD_K.join(', ')}.` },
        { at: 13.0, say: 'Proof: f(xʲ) = f(x)ʲ, and only e goes to e′.' },
        { at: 17.2, say: `So order 4 has nowhere to go: all ${V.WIRINGS.length} wirings jam.` },
        { at: 21.4, say: `Self-inverse elements: ${V.SELF_Z4} against ${V.SELF_K}. Another invariant.` },
        { at: 25.6, say: `Ten elements: ${V.TEN} wirings. Invariants scale; gf09 uses models.` },
      ],
      camera: [cam(0, [0.0, 1.2, 11.4], [0.0, 0.4, 0], 11), cam(28.4, [0.3, 1.2, 11.0], [0.1, 0.4, 0], 11)],
      shots: [{ at: 0.4, ...first }, step(13.0), step(25.6)],
    },
    {
      id: 'coda', dur: 10, title: 'Back to the seal',
      beats: [
        { at: 0.4, say: 'The pq reading is such a map: rule to "add one".' },
        { at: 5.0, say: 'Back to the seal; next, gf06.' },
      ],
      camera: [cam(0, [0.0, 1.0, 10.4], [0.0, 0.3, 0], 9.5), cam(9, [0.2, 1.2, 10.8], [0.0, 0.3, 0], 9.5)],
      shots: [{ at: 0.4, ...first }],
    },
  ],
});

export const INDEX = indexOf(PLAY);

// ================================================ gear ===================================================================
const DIAL = [-3.6, 0.4, 0]; const TILE = [-0.4, 0.4, 0];
const stops = (l) => V.TURN.a * ease((l - 4.8) / 1.0) + V.TURN.b * ease((l - 7.0) / 1.4);
const dotted = (a, b, n = 9) => Array.from({ length: n }, (_, i) => { const u0 = i / n; const u1 = (i + 0.5) / n; return [a.map((v, d) => v + (b[d] - v) * u0), a.map((v, d) => v + (b[d] - v) * u1)]; });
const GEAR_L = ['structure: a set with operations', 'iso f: bijective, f(a∗b) = f(a)•f(b)', 'inverse g:  x = f(a),  y = f(b)', '  f(a∗b) = f(a)•f(b) = x•y', '  apply g: g(x)∗g(y) = g(x•y)   ∎', 'composite: h(f(a∗b)) = h(f(a))⋄h(f(b))'];
const GEAR_T = [0.4, 8.8, 13.0, 17.2, 17.2, 21.4];
const gear = set('ge', (l) => {
  const k = stops(l); const shaft = 1 - win(l, 22.0, 23.2);
  return [
    floor('ge-floor'),
    mount('ge-dp', DIAL), mount('ge-tp', TILE),
    ...dial('ge-d', DIAL, k * Q, { r: 0.8 }),
    ...tile('ge-t', TILE, k * Q, { s: 1.5 }),
    { id: 'ge-sh', kind: 'bar', material: 'iron', channel: 1, a: [DIAL[0] + 0.85, DIAL[1], -0.1], b: [TILE[0] - 0.8, TILE[1], -0.1], thick: 0.06, g: 40, alpha: shaft },
    threads('ge-dot', dotted([DIAL[0] + 0.85, DIAL[1], -0.1], [TILE[0] - 0.8, TILE[1], -0.1]), { tint: '#e8d9b0', alpha: win(l, 22.4, 23.4), from: 2 }),
    { ...txt(`${V.TURN.a} + ${V.TURN.b} = ${V.TURN.sum}  (mod 4)`, [-2.0, -1.2, 0.3], { h: 0.2, ink: 'gold', alpha: win(l, 7.8, 8.4) }), id: 'ge-sum' },
    ...S('ge-sl', [3.1, 0.95, -0.4], GEAR_L, { h: 0.15, ink: 'chalk', align: 'left', inks: GEAR_L.map((_, i) => (GEAR_T[i] === GEAR_T[litAt(l, GEAR_T)] ? 'gold' : 'chalk')), alphas: GEAR_L.map((_, i) => win(l, GEAR_T[i], GEAR_T[i] + 0.6)) }),
  ];
}, (l, end) => [
  lab('dial', 'ℤ4: stops 0 to 3', [DIAL[0], -0.2, 0.5], { tone: 'light', size: 'xs', alpha: end(1.0) }),
  lab('tile', 'quarter turns of a square', [TILE[0], -0.75, 0.5], { fixed: true, tone: 'light', size: 'xs', alpha: end(1.4) }),
  lab('brk', 'no physical link is needed: any bijection that preserves + is an isomorphism', [-2.0, 2.35, 0.5], { tone: 'ember', size: 'xs', alpha: end(22.6) }),
]);

// ================================================ twenty-four ============================================================
const cur = (l) => Math.max(0, Math.min(23, Math.floor((l - 1.0) / 0.32)));
const cell = (i) => [-4.6 + (i % 6) * 0.42, 1.5 - Math.floor(i / 6) * 0.42, 0.2];
const twenty = set('tw', (l) => {
  const c = cur(l); const w = V.WIRINGS[c]; const seen = (i) => i <= c;
  const lit = V.WIRINGS.map((x, i) => (seen(i) ? (x.holds ? 'h' : 's') : 'u'));
  const pts = (k) => V.WIRINGS.map((_, i) => cell(i)).filter((_, i) => lit[i] === k);
  const keep = (k, tint, id) => { const p = pts(k); return { id, kind: 'spheres', material: 'glass', channel: 2, points: p.length ? p : [cell(0)], radius: 0.13, g: 60, tint, alpha: p.length ? 1 : 0 }; };
  const turns = NEG(w.f);
  return [
    floor('tw-floor'),
    { id: 'tw-plate', kind: 'slab', material: 'iron', channel: 1, pos: [-3.55, 0.87, 0.12], size: [2.8, 1.95, 0.1], g: 80, tint: '#3d434b' },
    ...legs('tw-pleg', [-3.55, 0.87, 0.12], 2.8, 1.95),
    keep('h', GOLD, 'tw-h'), keep('s', RED, 'tw-s'), keep('u', DARK, 'tw-u'),
    { ...txt(`0 1 2 3  ↦  ${turns.map((t) => `${t * 90}°`).join(' ')}`, [-3.4, -0.6, 0.3], { h: 0.17, ink: w.holds ? 'gold' : 'chalk' }), id: 'tw-cur' },
    mount('tw-dp', [0.2, 0.6, 0]), mount('tw-tp', [2.0, 0.6, 0]),
    ...dial('tw-d', [0.2, 0.6, 0], ((l * 0.8) % 4 | 0) * Q, { r: 0.55 }),
    ...tile('tw-t', [2.0, 0.6, 0], V.turnsOf(w.f, (l * 0.8) % 4 | 0) * Q, { s: 1.0 }),
    ...HOLDS.map((h, i) => ({ ...txt(`${['k ↦ k', 'k ↦ −k'][NEG(h.f)[1] === 1 ? 0 : 1]}:  ${NEG(h.f).map((t) => t * 90).join(', ')}`, [1.1, -0.65 - 0.35 * i, 0.3], { h: 0.16, ink: 'gold', alpha: win(l, 9.0, 9.6) }), id: `tw-hold${i}` })),
    ...tag(board('tw-x', [-2.8, -1.45, 0.3], [['x', false], ['y', true]], true, { w: 1.6, H: 0.7, from: 1 }), 'tw-x'),
    ...legs('tw-xleg', [-2.8, -1.45, 0.3], 1.6, 0.7, { from: 1 }),
    { ...txt(`0 ↦ ${SIGNV[V.ISO_SIGN[0][0]]},  1 ↦ ${SIGNV[V.ISO_SIGN[0][1]]}:  holds`, [1.6, -1.35, 0.3], { h: 0.16, ink: 'gold', from: 1 }), id: 'tw-s1' },
    { ...txt('0 ↦ −1, 1 ↦ 1:  (−1)(−1) = 1 ≠ −1', [1.6, -1.72, 0.3], { h: 0.16, ink: 'rust', from: 1, alpha: win(l, 21.6, 22.2) }), id: 'tw-s2' },
  ];
}, (l, end) => [
  lab('cnt', `tried: ${V.WIRINGS.length}, held: ${HOLDS.length}`, [-3.55, 2.1, 0.5], { tone: 'gold', size: 'xs', alpha: end(9.2) }),
  lab('id', 'both send 0 to the resting tile', [1.1, 1.65, 0.5], { tone: 'light', size: 'xs', alpha: end(13.2) }),
  lab('x', 'XOR on {0, 1} against × on {1, −1}', [-2.8, -2.05, 0.5], { tone: 'light', size: 'xs', alpha: end(17.6) }),
]);

// ================================================ jam ====================================================================
const JAM_L = ['f iso, x of order k ⟹ f(x) of order k', '1  f(xʲ) = f(x)ʲ        f keeps ∗', '2  only e ↦ e′          f injective', '3  xʲ = e  ⟺  f(x)ʲ = e′   ∎'];
const jam = set('ja', (l) => {
  const ang = l < 17.2 ? l * 0.9 : 17.2 * 0.9 + 0.05 * Math.sin((l - 17.2) * 30) * Math.exp(-(l - 17.2));
  return [
    floor('ja-floor'),
    mount('ja-dp', [-4.0, 0.9, 0]),
    { id: 'ja-gax', kind: 'bar', material: 'iron', channel: 1, a: [-2.5, 0.9, -0.25], b: [-2.5, 0.9, 0.12], thick: 0.05, g: 12 },
    post('ja-gp', [-2.5, 0.9, -0.3], { thick: 0.06 }),
    ...shelf('ja-ls', -4.7, 0.3, 2.03, { d: 0.4, z: 0.2 }),
    ...dial('ja-d', [-4.0, 0.9, 0], (Math.floor(l / 1.2) % 4) * Q, { r: 0.6 }),
    { id: 'ja-g', kind: 'gear', material: 'brass', channel: 1, pos: [-2.5, 0.9, 0], radius: 0.5, teeth: 10, angle: -ang, thick: 0.2, g: 120 },
    ...tag(board('ja-k', [-0.8, 0.9, 0.1], [['x', Math.floor(l / 1.2) % 2 === 1], ['y', Math.floor(l / 2.4) % 2 === 1]], false, { w: 1.6, H: 0.9 }), 'ja-k'),
    ...legs('ja-kleg', [-0.8, 0.9, 0.1], 1.6, 0.9),
    { ...txt(`ℤ4 orders:      ${V.ORD_Z4.join(' ')}`, [-2.4, -0.45, 0.3], { h: 0.18, ink: 'gold', alpha: win(l, 9.0, 9.6) }), id: 'ja-o1' },
    { ...txt(`toggle orders:  ${V.ORD_K.join(' ')}`, [-2.4, -0.85, 0.3], { h: 0.18, ink: 'chalk', alpha: win(l, 9.0, 9.6) }), id: 'ja-o2' },
    { ...txt(`self-inverse:   ${V.SELF_Z4}  vs  ${V.SELF_K}`, [-2.4, -1.25, 0.3], { h: 0.18, ink: 'chalk', alpha: win(l, 21.6, 22.2) }), id: 'ja-o3' },
    { id: 'ja-lamps', kind: 'spheres', material: 'glass', channel: 2, points: V.WIRINGS.map((_, i) => [-4.5 + i * 0.2, 2.1, 0.2]), radius: 0.07, g: 60, tint: V.WIRINGS.every((w) => !w.klein) && l > 17.2 ? RED : DARK },
    ...S('ja-sl', [3.0, 0.9, -0.4], JAM_L, { h: 0.15, ink: 'chalk', align: 'left', from: 1, inks: ['gold', 'chalk', 'chalk', 'gold'] }),
    { ...txt(`10! = ${V.TEN}`, [3.0, -0.9, 0.3], { h: 0.2, ink: 'gold', from: 2 }), id: 'ja-ten' },
  ];
}, (l, end) => [
  lab('jam', 'jammed: order 4 has no partner', [-2.5, 2.4, 0.5], { tone: 'ember', size: 'xs', alpha: end(17.6) }),
  lab('all', `all ${V.WIRINGS.length} wirings fail`, [-2.2, 2.4, 0.5], { tone: 'ember', size: 'xs', alpha: end(18.0) }),
  lab('mod', 'a sentence true in one model, false in another: gf09', [3.0, -2.0, 0.5], { tone: 'light', size: 'xs', alpha: end(26.2) }),
]);

const coda = set('cd', (l) => [
  floor('cd-floor'),
  mount('cd-dp', [-2.4, 0.4, 0]), mount('cd-tp', [-0.4, 0.4, 0]),
  ...dial('cd-d', [-2.4, 0.4, 0], (Math.floor(l / 1.5) % 4) * Q, { r: 0.6 }),
  ...tile('cd-t', [-0.4, 0.4, 0], (Math.floor(l / 1.5) % 4) * Q, { s: 1.1 }),
  ...S('cd-sl', [2.6, 0.4, -0.3], ['same shape, other names', 'next: episode 6'], { h: 0.22, ink: 'chalk', inks: ['gold', 'chalk'] }),
]);

const SETS = { gear, 'twenty-four': twenty, jam, coda };

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: structures, isomorphisms, invariants and the order of an element; on Wikipedia, Isomorphism, Cyclic group and Klein four-group (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Isomorphism',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every wiring is tried and every order computed by js/core/gebf/sets.js; the rotations table is computed by composing the square\'s corner permutations.',
});

/** Our own anchor for this dive (held to the palette's rules: a concrete noun in the lexicon that says what it shares). */
export const ANCHORS = Object.freeze({ domain: 'Stone', anchors: Object.freeze([Object.freeze({ noun: 'tile', shares: 'a square slab that lands on itself after each quarter turn' })]) });

export const CAST = Object.freeze([
  part('an isomorphism', 'dial', 'brass', 'gear',
    'the dial\'s stops add mod 4 exactly as the tile\'s quarter turns compose; inverses and composites of such maps are such maps', 'a brass dial geared to a stone tile, turning it by quarter turns',
    'gf05d2.gear', 'No physical link is needed: any bijection that preserves + is an isomorphism, so the shaft fades to a dotted thread.'),
  part('preserving the operation', 'axle', 'iron', 'gear',
    'turning the dial a then b stops turns the tile a + b quarters mod 4, for all 16 pairs', 'an iron shaft between the dial and the tile',
    'gf05d2.axle', 'A real axle turns continuously; ℤ4 is four discrete stops, and nothing between them exists.'),
  part('the rotations of a square', 'tile', 'stone', 'twenty-four',
    'of the 24 ways to wire stops to turns exactly 2 keep every sum: k ↦ k and k ↦ −k', 'a stone tile with a gold mark turning by quarter turns',
    'gf05d2.wirings', 'A tile has weight and a front face; the rotation group only remembers which corner lands where.'),
  part('an invariant', 'gear', 'brass', 'jam',
    'element orders 1, 4, 2, 4 against 1, 2, 2, 2: an isomorphism keeps orders, so none of the 24 wirings to the toggles works', 'a brass gear that turns with the dial and jams on the toggle machine',
    'gf05d2.jam', 'A jammed gear might be forced; an invariant\'s refusal is a proof, and no force makes the two structures the same.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
