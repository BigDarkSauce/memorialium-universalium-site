/**
 * Film c17, deep dive 4: "Word frequency, the timing of read-out, and song" (plan: coverage/s5.json c17d4, clusters ch12.AG,
 * ch12.AH, ch12.AI). It branches from the scene "runner".
 *   lexical-decision     a door that admits look-alikes when it slams: masked priming and the list-item trade-off (ch12.AG)
 *   list-parse           two leaky buckets under one tap: the deceleration gate that releases the next item (ch12.AH)
 *   factorization-order  a music box with a swappable rhythm strip: order, rhythm, lyrics and tunes, singing (ch12.AI)
 * Every number is computed by js/core/cmrb (wm.decelerationGate, c17-wm primeTarget and perform); the toys are labelled ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { ownSet as set, lab, win, ease, txt, floor, FLOOR_Y, boardUp as board, cam, phonedPlay, clamp01, jarHollow as jar, trail, tube, rod, FT } from './c17-kit.js';
import { plinth } from './c09-kit.js';
import * as V from './c17-values.js';
import { PROOFS as ALL } from './c17-rigor.js';
import { shots } from './c17-play.js';

const { f2, f3, f4, list } = V;
const PR = V.PRIMES;

/** What a phone shows, caption by caption (c17-kit phonePlan): 'o' the objects, 's' the slate, each whole; slate letters at least 9 px. */
const PHONE = {
  'lexical-decision': { O: [[-2.0, -0.2, 0], 6.0], S: [[3.2, 0.6, -0.4], 4.6], plan: ['o', 'o', 'o', 's', 'o', 'o', 'o'] },
  'list-parse': { O: [[-2.3, 0.2, 0], 5.0], S: [[2.9, 0.7, -0.4], 4.7], plan: ['o', 's', 'o', 'o', 's', 's', 's'] },
  'factorization-order': { O: [[-2.05, -0.3, 0], 5.9], S: [[3.3, 0.6, -0.4], 4.5], plan: ['o', 'o', 's', 's', 's', 'o'] },
};

export const PLAY = phonedPlay(PHONE, {
  id: 'c17d4',
  title: 'Word frequency, timing and song',
  scenes: [
    {
      id: 'lexical-decision', dur: 28, title: 'A door that slams',
      beats: [
        { at: 0.4, say: 'Word or non-word? A prime first: related, neutral or unrelated.' },
        { at: 4.6, say: 'Masked, the target flashes for about 33 ms: no time for matching.' },
        { at: 8.8, say: 'Masked word errors rise from related to neutral to unrelated primes.' },
        { at: 13.0, say: `Our toy: the target chunk settles at ${f3(PR.R.target)}, ${f3(PR.N.target)}, ${f3(PR.U.target)}.` },
        { at: 17.2, say: 'A related prime also lifts the non-word\'s source word: more false yeses.' },
        { at: 21.4, say: 'Unmasked, a strong false chunk reads a strong template that rejects it fast.' },
        { at: 25.2, say: 'The list-item error trade-off: false activation buys its own correction.' },
      ],
      camera: [cam(0, [0.0, 0.8, 9.4], [0, 0.1, 0], 10), cam(14, [0.3, 0.8, 9.0], [0.2, 0.1, 0], 10), cam(28, [0.0, 0.9, 9.6], [0, 0.1, 0], 10)],
      shots: shots(7),
      model: { text: `our toy: two equal chunks in the masking field, prime residue ${f2(V.PRIME_P)}`, up: 0.86 },
    },
    {
      id: 'list-parse', dur: 30, title: 'Two leaky buckets under one tap',
      beats: [
        { at: 0.4, say: 'When to release the next item? Velocity is small at both ends.' },
        { at: 4.6, say: 'dA/dt = a(−A + v), dB/dt = b(−B + v): fast A, slow B.' },
        { at: 8.8, say: 'Expanding the lags: B − A ≈ (1/b − 1/a)(−v′).' },
        { at: 13.0, say: `B passes A only while the flow falls. Factor 1/b − 1/a = ${f2(V.FACTOR)}.` },
        { at: 17.2, say: `Gate opens at ${list(V.GATES.map((g) => g.openAt))} for T = 1, 2, 4, 8.` },
        { at: 21.4, say: `Slow T = 8: B − A = ${f4(V.SLOW_DIFF)}, first order ${f4(V.SLOW_FIRST)}.` },
        { at: 25.6, say: `Fast T = 1: ${f3(V.FAST_DIFF)}, not ${f3(V.FAST_FIRST)}: the series needs slow movements.` },
      ],
      camera: [cam(1.6, [0.0, 0.9, 9.8], [0, 0.1, 0], 10.5), cam(15, [0.3, 0.9, 9.4], [0.2, 0.1, 0], 10.5), cam(30, [0.0, 1.0, 10.0], [0, 0.1, 0], 10.5)],
      shots: shots(7),
      model: { text: 'our equations (the book states them in words): a = 10, b = 2, v = (2/T)·sin²(πt/T)', up: 0.86 },
    },
    {
      id: 'factorization-order', dur: 26, title: 'A music box with a rhythm strip',
      beats: [
        { at: 0.4, say: 'How ARE you TODAY can be repeated as HOW are YOU today.' },
        { at: 4.6, say: 'Order and rhythm are stored apart, then recoupled: factorization.' },
        { at: 8.8, say: `Same order ${V.SONG_A.order.join(', ')}; the onsets follow whichever rhythm strip turns.` },
        { at: 13.0, say: `Double the GO signal: the song takes ${f2(V.SONG_FAST.total)}, not ${f2(V.SONG_A.total)}.` },
        { at: 17.2, say: 'Lyrics and tunes interact while stored and while produced.' },
        { at: 21.4, say: 'Singing reads three memories together: lyrics, melody, rhythm.' },
      ],
      camera: [cam(1.6, [0.0, 0.8, 9.4], [0, 0.1, 0], 10), cam(13, [0.3, 0.8, 9.0], [0.2, 0.1, 0], 10), cam(26, [0.0, 0.9, 9.6], [0, 0.1, 0], 10)],
      shots: shots(6),
      model: { text: 'our toy: stored 0.4, 0.3, 0.2, 0.1; beats 1, 2, 1, 2 or 2, 1, 2, 1; GO 2', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 12; on Wikipedia, lexical decision task, priming and prosody (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Lexical_decision_task',
  note: 'Our own words and drawings; no text or figure of the book is reproduced, nor its figure\'s data. The priming toy, the deceleration equations and the music-box toy are ours, computed by js/core/cmrb.',
});

export const ANCHORS = G('Doors, buckets and boxes', A('door', 'a door that admits whoever resembles the called name when it slams fast'), A('bucket', 'a vessel that fills from a tap and leaks at its own rate'), A('music box', 'a box whose cylinder, comb and rhythm strip turn on one crank'), A('bead', 'a gold bead whose size is a chunk\'s settled activity'));

export const CAST = Object.freeze([
  part('masked priming and the list-item trade-off', 'door', 'iron', 'lexical-decision', 'a target word\'s list chunk raised by a related prime and inhibited by an unrelated one when no time is left for top-down matching', 'a door that slams fast and admits whoever resembles the name just called',
    'c17d4.lexical-decision', 'A doorkeeper decides; mismatch is automatic, and the template is drawn by the same activation that caused the false likeness.'),
  part('a list chunk\'s settled activity', 'bead', 'gold', 'lexical-decision', 'the target word\'s list chunk after each prime, settled in the masking field', 'a gold bead behind each door, larger the more the word was primed',
    'c17d4.lexical-decision', 'A bead keeps its size; a chunk\'s activity is shared with its rivals and decays when the input goes.'),
  part('the deceleration gate', 'bucket', 'water', 'list-parse', 'two leaky integrators of the outflow velocity, the slow one overtaking the fast one only while velocity falls', 'two buckets with different leaks under one tap whose flow rises and falls',
    'c17d4.list-parse', 'Buckets integrate volume and their lag comes from their leak, not their size; cells integrate signals.'),
  part('factorization of order and rhythm', 'music box', 'brass', 'factorization-order', 'an order store and a rhythm store read out together by one GO signal, each swappable', 'a music box with a pinned cylinder, a comb and a rhythm strip on one crank',
    'c17d4.factorization-order', 'A music box\'s parts never influence one another; the brain\'s stores interact while storing, chunks shaping rhythm.'),
]);
export const PROOFS = ALL;

// ---- lexical-decision ---------------------------------------------------------------------------------------------------------
const KINDS = [{ k: 'R', name: 'related (CAR → ROAD)', x: -3.6 }, { k: 'N', name: 'neutral (XXX)', x: -2.0 }, { k: 'U', name: 'unrelated', x: -0.4 }];
const lexical = set('ld', (l) => {
  const slam = l < 4.6 ? 0 : ease((l - 4.8) / 0.4); const out = [floor('ld-floor'),
    { id: 'ld-frame', kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [-2.0, 0.9, -0.6], size: [5.4, 0.2, 0.5], g: 80 }];
  KINDS.forEach((kd, i) => {
    out.push({ id: `ld-d${i}`, kind: 'slab', material: 'iron', channel: 1, pos: [kd.x, -0.5, -0.4 + 0.3 * (1 - slam)], rot: [0, 0.9 * (1 - slam), 0], size: [1.1, 2.6, 0.08], g: 70 });
    out.push({ id: `ld-n${i}`, ...txt(kd.k, [kd.x, 1.25, -0.3], { h: 0.26, ink: 'gold' }) });
    const cr = 0.08 + 0.35 * PR[kd.k].target;
    out.push({ id: `ld-chunk${i}-ball`, kind: 'spheres', material: 'gold', channel: 3, radius: cr, points: [[kd.x, -0.4, 0.35]], g: 30, from: 3 });
    out.push(...plinth(`ld-chunk${i}-stand`, kd.x, 0.35, -0.4 - cr, { radius: 0.1, floorY: FT, from: 3 }));
    out.push({ id: `ld-v${i}`, ...txt(f3(PR[kd.k].target), [kd.x, 0.35, 0.4], { h: 0.18, ink: 'gold', from: 3 }) });
  });
  out.push(...board('ld-tm', [3.2, 0.6, -0.4], [
    'prime 750 ms · blank 500 ms',
    'target ~33 ms, then ####',
    'non-word: one inner letter changed',
  ], { h: 0.17, from: 1, to: 3 }));
  out.push(...board('ld-tb', [3.2, 0.6, -0.4], [
    'target chunk (our toy):',
    `R ${f3(PR.R.target)}   N ${f3(PR.N.target)}   U ${f3(PR.U.target)}`,
    `U's rival chunk: ${f3(PR.U.other)}`,
    'masked word errors: R < N < U',
  ], { h: 0.17, from: 3 }));
  return out;
}, (l, end) => [
  lab('mask', 'masked: the door slams before a portrait can be checked', [-2.0, 1.75, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 12.6, 13.2) }),
  lab('nw', 'R/Nw: most false yeses; unmasked R/Nw′: fewer and faster', [-2.0, 1.75, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2, 24.6, 25.2) }),
  lab('brk', 'a doorkeeper decides; mismatch is automatic', [-2.0, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(25.6) }),
]);

// ---- list-parse ----------------------------------------------------------------------------------------------------------------
const PX = (t) => -4.4 + t * 0.55; const PY = (y) => -1.6 + y * 1.2;
const gate8 = V.GATES[3];
const vel = (t, T) => (t < T ? (2 / T) * Math.sin((Math.PI * t) / T) ** 2 : 0);
const listParse = set('lp', (l) => {
  const T = 8; const tNow = clamp01((l - 9.0) / 12) * 1.25 * T; const out = [floor('lp-floor')];
  // the tap's flow and two buckets: fast A (big leak) and slow B
  const flow = vel(tNow, T);
  out.push({ id: 'lp-tap-spout', kind: 'bar', material: 'brass', channel: 1, a: [-1.4, 2.4, 0], b: [-1.4, 1.9, 0], thick: 0.08, g: 30 });
  out.push({ id: 'lp-tap-pipe', kind: 'bar', material: 'brass', channel: 1, a: [-1.4, 2.4, -0.7], b: [-1.4, 2.4, 0], thick: 0.06, g: 20 });
  out.push(...rod('lp-tap-post', [-1.4, 2.4, -0.7], { mat: 'brass', thick: 0.05 }));
  // the two buckets stand on stone blocks; the lever rides on a post between them
  out.push(...[-2.2, -0.6].map((x, i) => ({ id: `lp-stand-${'AB'[i]}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a524a', pos: [x, (-0.2 + FT) / 2, 0], size: [0.8, -0.2 - FT, 0.8], g: 40, k: 0.45 })));
  out.push({ id: 'lp-w', ...trail('water', [[-1.4, 1.85, 0], [-1.4, 0.4, 0]], { g: Math.round(30 + 400 * flow), jitter: 0.03 + 0.2 * flow }) });
  const k = Math.min(V.PAIR8.t.length - 1, Math.round(tNow / 0.02)); const LV = (x) => clamp01(0.08 + x / 0.28);
  out.push(...jar('lp-A', -2.2, -0.2, LV(V.PAIR8.A[k]), { H: 1.3, w: 0.7 }));
  out.push(...jar('lp-B', -0.6, -0.2, LV(V.PAIR8.B[k]), { H: 1.3, w: 0.7 }));
  const gy = -0.05 + (V.PAIR8.B[k] > V.PAIR8.A[k] && tNow > 1 ? 0.35 : 0);
  out.push({ id: 'lp-gate-lever', kind: 'slab', material: 'iron', channel: 1, ...(V.PAIR8.B[k] > V.PAIR8.A[k] && tNow > 1 ? { tint: '#d8b45a' } : {}), pos: [-1.4, gy, 0.5], size: [0.5, 0.08, 0.3], g: 20 });
  out.push(...rod('lp-gate-post', [-1.4, gy - 0.04, 0.5], { thick: 0.03 }));
  out.push({ id: 'lp-An', ...txt('A (fast)', [-2.2, -0.45, 0.6], { h: 0.16, ink: 'chalk' }) });
  out.push({ id: 'lp-Bn', ...txt('B (slow)', [-0.6, -0.45, 0.6], { h: 0.16, ink: 'chalk' }) });
  // velocity curve and the opening moment, on a stone plate
  const pts = Array.from({ length: 41 }, (_, i) => { const t = (i / 40) * 1.25 * T; return [PX(t * 0.5), PY(vel(t, T) * 4) - 0.2, 0.5]; });
  out.push({ id: 'lp-v', ...tube(pts, { mat: 'chalk', thick: 0.025, from: 4 }) });
  out.push({ id: 'lp-o', kind: 'bar', material: 'gold', channel: 3, a: [PX(gate8.openAt * 0.5), PY(0) - 0.25, 0.25], b: [PX(gate8.openAt * 0.5), PY(0.6), 0.25], thick: 0.03, g: 30, from: 4 });
  out.push({ id: 'lp-ol', ...txt(`opens ${f3(gate8.openAt)}`, [PX(gate8.openAt * 0.5), PY(0.6) + 0.2, 0.65], { h: 0.16, ink: 'gold', from: 4 }) });
  out.push(...board('lp-dv', [2.9, 0.7, -0.4], [
    'dA/dt = a(−A + v),  dB/dt = b(−B + v)',
    'A ≈ v − v′/a + v″/a²',
    'B ≈ v − v′/b + v″/b²',
    'B − A ≈ (1/b − 1/a)(−v′)',
  ], { h: 0.16, froms: [1, 2, 2, 2], from: 1, to: 4 }));
  out.push(...board('lp-op', [2.9, 0.7, -0.4], [
    `T:      ${V.GATE_T.join('      ')}`,
    `opens:  ${list(V.GATES.map((g) => g.openAt))}`,
    `T = 8: ${f4(V.SLOW_DIFF)} vs ${f4(V.SLOW_FIRST)}`,
    `T = 1: ${f3(V.FAST_DIFF)} vs ${f3(V.FAST_FIRST)}`,
  ], { h: 0.16, froms: [4, 4, 5, 6], from: 4 }));
  return out;
}, (l, end) => [
  lab('pk', 'after the peak the slow bucket remembers more flow', [-1.4, 2.75, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 16.8, 17.4) }),
  lab('pic', 'our RK4 run (T = 8): the lever lifts when B passes A', [-1.4, -0.85, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 9.2, 9.8, 16.8, 17.4) }),
  lab('brk', 'buckets integrate volume; cells integrate signals', [-1.4, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(26.0) }),
]);

// ---- factorization-order ----------------------------------------------------------------------------------------------------
const MX = (t) => -4.2 + t * 1.2; const BOX_TOP = -0.95; const STRIP_TOP = 0.04;
const factor = set('fo', (l) => {
  const swap = l >= 8.8 && l < 13.0 ? win(l, 10.6, 11.2) : 0; const fast = l >= 13.0;
  const song = fast ? V.SONG_FAST : swap > 0.5 ? V.SONG_B : V.SONG_A;
  const out = [floor('fo-floor'),
    { id: 'fo-box', kind: 'slab', material: 'brass', channel: 1, tint: '#8a6a3c', pos: [-2.1, (BOX_TOP + FT) / 2, -0.2], size: [5.2, BOX_TOP - FT, 1.4], g: 160 },
    // the rhythm strip: a wooden board on two uprights standing on the box, behind the pinned cylinder
    { id: 'fo-strip-board', kind: 'slab', material: 'wood', channel: 1, pos: [-2.45, STRIP_TOP - 0.03, -0.075], size: [3.9, 0.06, 1.05], g: 40 },
    ...[-4.2, -0.8].map((x, i) => ({ id: `fo-strip-up${'LR'[i]}`, kind: 'bar', material: 'wood', channel: 1, a: [x, BOX_TOP, -0.45], b: [x, STRIP_TOP - 0.06, -0.45], thick: 0.04, g: 14 })),
    { id: 'fo-cyl', kind: 'gear', material: 'brass', channel: 2, pos: [-2.1, BOX_TOP + 0.36, 0.2], rot: [0, Math.PI / 2, 0], radius: 0.3, teeth: 20, angle: l * 2, thick: 4.4, g: 160 },
    { id: 'fo-crank', kind: 'gear', material: 'iron', channel: 2, pos: [0.55, -1.3, 0.0], rot: [0, Math.PI / 2, 0], radius: 0.25, teeth: 6, angle: l * (fast ? 4 : 2), thick: 0.1, g: 40 },
  ];
  V.WORDS.forEach((w, k) => {
    const on = song.onsets[k]; const x = MX(on);
    out.push({ id: `fo-w${k}`, ...txt(`${k + 1}. ${w}`, [-3.9 + k * 1.25, 1.2, 0.3], { h: 0.24, ink: 'gold', font: 'serif' }) });
    const th = 0.06 + 0.04 * (song.durations[k] / Math.max(...song.durations));
    out.push({ id: `fo-note${k}-bar`, kind: 'bar', material: 'gold', channel: 3, a: [x, STRIP_TOP + th, 0.3], b: [x + 1.2 * song.durations[k] - 0.08, STRIP_TOP + th, 0.3], thick: th, g: 30 });
  });
  out.push(...board('fo-tb', [3.3, 0.6, -0.4], [
    `order store: ${list(V.SONG_LEVELS, f2)}`,
    `rhythm A: ${V.RHYTHM_A.join(' ')}   B: ${V.RHYTHM_B.join(' ')}`,
    `onsets A: ${list(V.SONG_A.onsets, f2)}`,
    `onsets B: ${list(V.SONG_B.onsets, f2)}`,
  ], { h: 0.16, froms: [1, 1, 2, 2], from: 1, to: 4 }));
  out.push(...board('fo-sg', [3.3, 0.6, -0.4], [
    'lyrics: the order store',
    'melody: pitch and timbre store',
    'rhythm: its own store',
    'one crank: the basal ganglia',
  ], { h: 0.17, from: 4 }));
  return out;
}, (l, end) => [
  lab('st', 'the stress pattern can be swapped after one hearing', [-2.1, 1.65, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('brk', 'a music box\'s parts never interact; the brain\'s stores shape each other while storing', [-1.0, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'lexical-decision': lexical, 'list-parse': listParse, 'factorization-order': factor }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
