/**
 * Deep dive gf07d1 of the GEB foundations (book gebf), "The fixed-point form" (plan section 4, gf07 dive 1; coverage/s2.json):
 * mercury in a grid of glass channels, the diagonal draining through a brass valve t into a new channel h. Lawvere's
 * theorem proved in three steps; read backwards with negation it is Cantor, checked on all 512 grids; read forwards with a
 * still valve a row equals h and the mercury settles (diagonal-pattern.fixedPointFrom); then why it is not Brouwer.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, ease, floor, strike, proof, inksFor, txt, plate, GROUND } from './gf07-kit.js';
import { phoned, cuts, fr } from './gf07-play.js';
import * as V from './gf07-values.js';

export { PROOFS } from './gf07-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d) => [at(0, [0.0, 0.7, 10.2], [0.0, -0.1, 0], 10.5), at(d, [0.3, 0.8, 9.8], [0.1, -0.1, 0], 10.5)];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const GRIDV = fr([-2.4, -0.1, 0], 4.2); const BOARD = fr([2.9, -0.1, 0], 4.4); const CUP = fr([-2.4, -0.9, 0], 3.6);

export const PLAY = Object.freeze(keyed({
  id: 'gf07d1',
  title: 'The fixed-point form',
  scenes: [
    {
      id: 'valve', dur: 26, title: 'A valve on the diagonal',
      model: 'our example grid g on A = {0, 1, 2}',
      beats: [
        { at: 0.4, say: 'Lawvere\'s theorem: if g maps A onto all of Yᴬ, then…', concept: 'Lawvere\'s fixed-point theorem' },
        { at: 4.2, say: '…every t: Y → Y has a fixed point: t(y) = y.' },
        { at: 8.2, say: 'Step 1: let h(a) = t(g(a)(a)): the diagonal, through the valve.' },
        { at: 12.6, say: 'Step 2: g is onto, so some row a₀ has g(a₀) = h.' },
        { at: 17.0, say: 'Step 3: h(a₀) = t(g(a₀)(a₀)) = t(h(a₀)). A fixed point. ∎' },
        { at: 21.4, say: `Our valve is negation: h = ${V.GRID_H.join('')} misses every row.` },
      ],
      camera: phoned(wide(26), cuts([[0, GRIDV], [8.9, BOARD], [22.1, GRIDV]])),
      shots: [{ at: 0.4, ...first }, step(8.2), step(12.6), step(17.0), step(21.4)],
    },
    {
      id: 'cantor', dur: 20, title: 'Read backwards',
      beats: [
        { at: 0.4, say: 'Read backwards: negation on {0, 1} has no fixed point…' },
        { at: 4.4, say: '…so no g maps A onto its subsets: Cantor\'s theorem again.' },
        { at: 8.6, say: `All ${V.LAW3.maps} grids on three channels: all ${V.LAW3.missed} miss h.` },
        { at: 12.8, say: 'Russell, Tarski and Turing flip the same way: membership, truth, halting.' },
        { at: 16.6, say: 'Each is a valve with no still setting.' },
      ],
      camera: phoned(wide(20), cuts([[0, BOARD], [13.5, GRIDV]])),
      shots: [{ at: 0.4, ...first }, step(8.6)],
    },
    {
      id: 'still', dur: 24, title: 'A still valve',
      model: 'our example grid with row 0 equal to its diagonal',
      beats: [
        { at: 0.4, say: 'Read forwards: when g is onto, the theorem builds the fixed point.' },
        { at: 4.4, say: `A still valve: row ${V.STILL_FIX.a0} equals h, and the mercury settles at ${V.STILL_FIX.value}.` },
        { at: 8.6, say: 'The diagonal lemma (gf20) and Kleene (gf17) are such fixed points.' },
        { at: 12.8, say: 'No map is onto all functions ℕ → ℕ: real proofs use representability.' },
        { at: 17.0, say: 'Gödel also needs consistency; the category form stays outside this course.' },
        { at: 20.8, say: 'The mercury is our picture: the theorem has no flow, no time.' },
      ],
      camera: phoned(wide(24), cuts([[0, GRIDV], [9.3, BOARD], [21.5, GRIDV]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6)],
    },
    {
      id: 'brouwer-not', dur: 14, title: 'Not a stirred cup',
      beats: [
        { at: 0.4, say: 'Brouwer\'s theorem: a stirred cup keeps some point where it was.' },
        { at: 4.4, say: 'That needs continuity. Lawvere\'s needs none: any sets at all.' },
        { at: 8.6, say: 'Not Brouwer: no continuity is used.' },
      ],
      camera: phoned(wide(14), cuts([[0, CUP]])),
      shots: [{ at: 0.4, ...first }, step(8.6)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Lawvere\'s fixed-point theorem in its elementary form, Cantor\'s theorem as its contrapositive; on Wikipedia, Lawvere\'s fixed-point theorem and Brouwer fixed-point theorem (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Lawvere%27s_fixed-point_theorem',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every grid count and fixed point on screen is computed by js/core/gebf/diagonal-pattern.js (lawvereCheck, fixedPointFrom); the two grids are our examples, labelled on screen.',
});

// ================================================ the valve grid =========================================================
const GX = -2.6; const GY = 0.75; const SP = 0.62; const Z = 0.1;
const cellAt = (a, b) => [GX - SP + b * SP, GY - a * SP, Z];
const H_Y = GY - 3 * SP - 0.55; const VALVE = [GX + 1.55, H_Y + 0.55, Z];
const hAt = (b) => [GX - SP + b * SP, H_Y, Z];
const seg = (p) => [[p[0] - SP * 0.4, p[1], p[2]], [p[0] + SP * 0.4, p[1], p[2]]];
/** The grid: a wooden back board on legs, glass channels, mercury where g(a)(b) = 1, drains to the valve, the channel h. */
function grid(id, g, h, o = {}) {
  const fwd = (p) => [p[0], p[1], p[2] + 0.07]; // a bead sits in its channel, just in front of the glass wall
  // The quicksilver beads are drawn with the polished-metal surface: the liquid surface shades a ball as if it were a pond,
  // so its brightness wandered with the camera and a bright bead could read half dark. A value must read as one value.
  const beads = g.flatMap((row, a) => row.map((v, b) => (v ? fwd(cellAt(a, b)) : null))).filter(Boolean);
  const hb = (h ?? []).map((v, b) => (v ? fwd(hAt(b)) : null)).filter(Boolean);
  const zeros = g.flatMap((row, a) => row.map((v, b) => (v ? null : fwd(cellAt(a, b))))).filter(Boolean);
  const hz = (h ?? []).map((v, b) => (v ? null : fwd(hAt(b)))).filter(Boolean);
  const drains = range(3).map((a) => { const p = cellAt(a, a); return [[p[0] + SP * 0.4, p[1], p[2]], [p[0] + SP * 0.4, p[1] - 0.14, p[2]], [VALVE[0] - 0.2, VALVE[1] + 0.05 * (1 - a), p[2]]]; });
  const bw = 3 * SP + 2.0; const bh = GY - H_Y + 1.0; const by = (GY + H_Y) / 2;
  return [
    { id: `${id}-back`, kind: 'slab', material: 'wood', channel: 1, pos: [GX + 0.3, by, Z - 0.1], size: [bw, bh, 0.06], g: 120, k: 0.45 },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [GX + 0.3 + k * (bw / 2 - 0.15), by - bh / 2 + 0.05, Z - 0.15], b: [GX + 0.3 + k * (bw / 2 - 0.08), GROUND, Z - 0.4], thick: 0.04, g: 20 })),
    ...[...g.flatMap((row, a) => row.map((_, b) => seg(cellAt(a, b)))), ...range(3).map((b) => seg(hAt(b)))].map(([p, q], k) => ({ id: `${id}-ch${k}`, kind: 'bar', material: 'glass', channel: 2, a: p, b: q, thick: 0.06, g: 30 })),
    ...[...drains, [[VALVE[0] + 0.2, VALVE[1], Z], [VALVE[0] + 0.35, VALVE[1], Z], [VALVE[0] + 0.35, H_Y, Z], [hAt(2)[0] + SP * 0.4, H_Y, Z]]].flatMap((path, k) => path.slice(1).map((q, i) => ({ id: `${id}-dr${k}${i}`, kind: 'bar', material: 'glass', channel: 2, a: path[i], b: q, thick: 0.04, g: 16 }))),
    beads.length ? { id: `${id}-hg`, kind: 'spheres', material: 'brass', channel: 3, tint: '#eef2f6', k: 1.6, grains: false, points: beads, radius: 0.14, g: 40 * beads.length } : null,
    zeros.length ? { id: `${id}-zero`, kind: 'spheres', material: 'stone', channel: 2, tint: '#1c1d22', points: zeros, radius: 0.1, g: 14 * zeros.length } : null,
    hz.length ? { id: `${id}-zeroh`, kind: 'spheres', material: 'stone', channel: 2, tint: '#1c1d22', points: hz, radius: 0.1, g: 14 * hz.length, ...(o.hFrom !== undefined ? { from: o.hFrom } : {}) } : null,
    hb.length ? { id: `${id}-hgh`, kind: 'spheres', material: 'mercury', channel: 3, tint: '#f4f8ff', k: 1.6, grains: false, points: hb, radius: 0.14, g: 40 * hb.length, ...(o.hFrom !== undefined ? { from: o.hFrom } : {}) } : null,
    { id: `${id}v-wheel`, kind: 'ring', material: 'brass', channel: 1, pos: [VALVE[0], VALVE[1] + 0.06, VALVE[2] + 0.12], radius: 0.24, thick: 0.04, g: 40 },
    { id: `${id}v-body`, kind: 'disc', material: 'brass', channel: 1, pos: [VALVE[0], VALVE[1], VALVE[2] + 0.04], radius: 0.16, thick: 0.1, g: 40 },
    ...range(3).map((a) => txt(`${id}-r${a}`, `g(${a})`, [GX - SP - 0.6, GY - a * SP, Z + 0.1], { h: 0.16, ink: 'chalk' })),
    ...range(3).map((b) => txt(`${id}-c${b}`, String(b), [GX - SP + b * SP, GY + 0.36, Z + 0.1], { h: 0.15, ink: 'chalk' })),
    txt(`${id}-h`, 'h', [GX - SP - 0.6, H_Y, Z + 0.1], { h: 0.18, ink: 'gold' }),
    txt(`${id}-t`, o.tName ?? 't', [VALVE[0] + 0.62, VALVE[1] + 0.42, Z + 0.1], { h: 0.16, ink: 'gold' }),
  ].filter(Boolean);
}

// ================================================ valve ==================================================================
const STEPS = ['g: A → Yᴬ onto ⟹', '  every t: Y → Y has t(y) = y', '1  h(a) = t(g(a)(a))', '2  g(a₀) = h for some a₀', '3  h(a₀) = t(g(a₀)(a₀))', '         = t(h(a₀))   ∎'];
const valve = set('va', (l) => [
  floor('va-floor'),
  ...grid('vag', V.GRID, V.GRID_H, { hFrom: 1, tName: 't = not' }),
  ...proof('va-pf', [2.9, -0.3, -0.2], STEPS, { h: 0.16, froms: [0, 0, 1, 2, 3, 3], inks: inksFor(l, [0.4, 4.2, 8.2, 12.6, 17.0], [0, 1, 2, 3, 4]).map((k, i) => (i === 5 && l >= 17.0 && l < 21.4 ? 'gold' : k)) }),
  ...(l >= 21.4 ? V.GRID_FIRST.map((c, a) => txt(`va-d${a}`, `≠ h at ${c - 1}`, [GX + SP * 1.6 + 0.35, GY - a * SP, Z + 0.1], { h: 0.15, ink: 'gold', from: 4 })) : []),
], (l, end) => [
  lab('outlet', 'the diagonal drains through the valve into h', [VALVE[0], VALVE[1] + 0.75, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 8.6, 9.2, 12.2, 12.6) }),
]);

// ================================================ cantor =================================================================
const BACK = ['t = not: no fixed point', '⟹ no g: A → {0,1}ᴬ is onto', '{0,1}ᴬ = the subsets of A', `|A| = 3: ${V.LAW3.maps} grids, ${V.LAW3.missed} miss h`, 'Russell: membership', 'Tarski: truth   Turing: halting'];
const cantor = set('ca', (l) => [
  floor('ca-floor'),
  ...grid('cag', V.GRID, V.GRID_H, { tName: 't = not' }),
  ...proof('ca-pf', [2.9, -0.3, -0.2], BACK, { h: 0.16, froms: [0, 0, 0, 1, 1, 1], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8], [0, 1, 3, 4]).map((k, i) => (i === 2 && l >= 4.4 && l < 8.6 ? 'gold' : i === 5 && l >= 12.8 ? 'gold' : k)) }),
], (l, end) => [
  lab('none', 'no setting of this valve keeps a value', [GX, GY + 0.95, 0.4], { tone: 'ember', size: 'xs', alpha: end(16.8) }),
]);

// ================================================ still ==================================================================
const FWD = [`still t: row ${V.STILL_FIX.a0} = h = ${V.STILL_FIX.h.join('')}`, `fixed value: ${V.STILL_FIX.value}`, 'diagonal lemma: episode 20', 'Kleene, quines: episode 17', 'onto → representable', 'Gödel: + consistency'];
const still = set('st', (l) => [
  floor('st-floor'),
  ...grid('stg', V.STILL, V.STILL_FIX.h, { tName: 't = still', hFrom: 1 }),
  l >= 4.4 ? { id: 'st-row', kind: 'band', material: 'gold', channel: 1, path: [[GX - SP * 1.55, GY + 0.17, Z + 0.16], [GX + SP * 1.55, GY + 0.17, Z + 0.16], [GX + SP * 1.55, GY - 0.17, Z + 0.16], [GX - SP * 1.55, GY - 0.17, Z + 0.16]], closed: true, width: 0.03, g: 60, from: 1, float: 'a mark drawn round the row equal to h' } : null,
  ...proof('st-pf', [2.9, -0.3, -0.2], FWD, { h: 0.16, froms: [1, 1, 2, 2, 2, 2], inks: inksFor(l, [4.4, 8.6, 12.8, 17.0], [0, 2, 4, 5]).map((k, i) => ((i === 1 && l >= 4.4 && l < 8.6) || (i === 3 && l >= 8.6 && l < 12.8) ? 'gold' : k)) }),
], (l, end) => [
  lab('ours', 'mercury is our picture: no flow in the theorem', [GX, GY + 0.95, 0.4], { tone: 'ember', size: 'xs', alpha: end(21.0) }),
]);

// ================================================ brouwer-not ============================================================
const CX = -2.4; const TABLE = GROUND + 0.75;
const brouwer = set('bw', (l) => {
  const a = l * 1.3;
  return [
    floor('bw-floor'),
    { id: 'bwt-top', kind: 'slab', material: 'wood', channel: 1, pos: [CX, TABLE - 0.04, 0], size: [1.6, 0.08, 1.0], g: 60 },
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v], k) => ({ id: `bwt-leg${k}`, kind: 'bar', material: 'wood', channel: 1, a: [CX + u * 0.65, TABLE - 0.08, v * 0.38], b: [CX + u * 0.65, GROUND, v * 0.38], thick: 0.04, g: 12 })),
    { id: 'bwc-cup', kind: 'lathe', material: 'stone', channel: 1, tint: '#e6e0d4', pos: [CX, TABLE, 0], profile: [[0, 0], [0.2, 0], [0.22, 0.03], [0.3, 0.38], [0.27, 0.38], [0.19, 0.04], [0, 0.04]], g: 80 },
    { id: 'bwc-tea', kind: 'water', material: 'water', channel: 2, pos: [CX, TABLE + 0.3, 0], radius: 0.25, ripples: 2, g: 120 },
    { id: 'bwc-spoon', kind: 'bar', material: 'brass', channel: 1, a: [CX + 0.12 * Math.cos(a), TABLE + 0.2, 0.12 * Math.sin(a)], b: [CX + 0.32 * Math.cos(a), TABLE + 0.62, 0.32 * Math.sin(a)], thick: 0.02, g: 16 },
    ...plate('bw-pl', 2.4, ['Brouwer: continuous f on a disc', '  has f(x) = x', 'Lawvere: any sets, no continuity'], { z: 0.6, h: 0.14, inks: inksFor(l, [0.4, 4.4], [0, 0, 1]) }),
    txt('bw-not', 'not Brouwer: no continuity is used', [CX, TABLE + 1.0, 0.3], { h: 0.14, ink: 'rust', from: 1 }),
    l >= 8.6 ? strike('bwx', [CX, TABLE + 0.28, 0.42], 'cup  cup', 0.4, { from: 1, float: 'a line struck across the stirred cup' }) : null,
  ];
}, (l, end) => [
  lab('stir', 'a stirred cup: a continuous map', [CX, TABLE + 1.45, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 8.2, 8.6) }),
]);

export const SETS = Object.freeze({ valve, cantor, still, 'brouwer-not': brouwer });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('the fixed-point form', 'valve', 'brass', 'valve',
    'the brass valve is t, set on the diagonal outlet a ↦ g(a)(a); what passes it fills the new channel h', 'a brass valve on the outlet of a grid of glass channels',
    'gf07d1.valve', 'A valve throttles a flow that runs in time, while t is a bare function applied once to each value.'),
  part('a value carried round the loop', 'quicksilver', 'mercury', 'still',
    'a mercury bead in row a, column b is the value g(a)(b); with a still valve the bead of row a₀ settles where it was', 'beads of mercury in the channels, settling at the still valve',
    'gf07d1.still', 'Mercury flows, pools and has pressure; the theorem has no flow, no continuity and no time, only sets and functions.'),
  part('a row of the grid', 'pipe', 'glass', 'valve',
    'each glass channel row is a function g(a): A → Y; the channel h is the diagonal passed through the valve, and no row equals it', 'three rows of glass channels and the new channel h below them',
    'gf07d1.valve', 'A pipe holds whatever is poured in, while a row is fixed by g; and real pipes are finitely many, any set A will do.'),
  part('the new channel', 'quicksilver', 'mercury', 'valve',
    'a mercury bead in channel h at column a means h(a) = 1: the diagonal value of row a turned over by the valve', 'mercury beads in the channel h below the grid',
    'gf07d1.valve', 'Beads can be counted and moved by hand, while h is fixed at once by g and t; nothing is poured.'),
]);
