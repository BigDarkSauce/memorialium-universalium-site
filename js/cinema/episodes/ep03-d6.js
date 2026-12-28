/**
 * Episode 3, deep dive 6: "Listing, deciding, and primes" (plan s1.dv21, docs/rebuild/geb-study/coverage/s1.json;
 * Chapter III, parts H to J, in our words). It branches from "both". Two walkers print a beach, F the composites and G the
 * rest, so a circled cell is decided when G reaches it; a decision test makes a G (for MIU, the non-theorems up to length 7);
 * where no G exists no test does. A lamplighter in order leaves posts dark for good; one in any order never can. A stone
 * stair rises by the numbers its landings skip (the Figure-Figure pair, built together), and a married pair whose ground is
 * its figure doubled. A brass rod of 5 overhangs a cord of 12 (DND line by line), a rod of 3 lands flush and its backward
 * trace finds no axiom; a brass ladder of DF rungs climbs to P-----, beside MIU paths that swing longer and back.
 */
import { span } from '../../core/cinema/timeline.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js';
import { isPrime, isComposite, cSchedule, miuStrings, miuGround, dovetail, haltsWithin, MACHINES, decideFromIncreasing, COMPOSITES, SHUFFLED, STOPS, FF, evenTwos, dndRun, DND_SET, P_UP_TO_100, miuDetours, derivePrime } from '../../core/geb/figure-dives-cinema.js';
import { derivable as miuDerivable } from '../../core/geb/miu.js';
import { makeDive, indexOf, part, P, fail, textWidth, FLOOR } from '../dive-kit.js';
import { set, lab, at, cloud } from './ep01-parts.js';

const up = (l, a, b) => span(l, a, b);
const down = (l, a, b) => 1 - span(l, a, b);
const H = (k) => '-'.repeat(k);
const lerp3 = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);

// ---- scene 1: walkers -----------------------------------------------------------------------------------------------------
const SAND_Y = -1.0; const CW = 0.48;
const cellPos = (n) => { const row = Math.floor((n - 1) / 5); const i = (n - 1) % 5; return [-0.96 + i * CW, SAND_Y, -0.95 + row * 0.62]; };
const F_ORDER = [...new Set(cSchedule(20))]; const G_ORDER = [1, ...Array.from({ length: 20 }, (_, i) => i + 1).filter(isPrime)];
const F_T = (k) => 2.0 + k * 1.15; const G_T = (k) => 2.6 + k * 1.15;
const tOf = (n) => (isComposite(n) ? F_T(F_ORDER.indexOf(n)) : G_T(G_ORDER.indexOf(n)));
const walkerAt = (order, T, l, fallback) => {
  let k = order.findIndex((_, i) => T(i) > l); if (k < 0) k = order.length; if (k === 0) return fallback;
  const prev = cellPos(order[k - 1]); if (k >= order.length) return prev;
  const u = Math.min(1, Math.max(0, (l - T(k - 1) - 0.5) / Math.max(0.1, T(k) - T(k - 1) - 0.6)));
  return lerp3(prev, cellPos(order[k]), u * u * (3 - 2 * u));
};
const GROUND7 = miuGround(7); const YES = dovetail(40);
const walker = (p, mat, head, alpha, id) => [
  { id: `${id}-body`, kind: 'bar', material: mat, channel: 2, a: [p[0] + 0.12, SAND_Y, p[2] + 0.12], b: [p[0] + 0.12, SAND_Y + 0.5, p[2] + 0.12], thick: 0.05, g: 30, ...(alpha !== undefined ? { alpha } : {}) },
  { id: `${id}-head`, kind: 'spheres', material: head, channel: 2, points: [[p[0] + 0.12, SAND_Y + 0.6, p[2] + 0.12]], radius: 0.1, g: 20, ...(alpha !== undefined ? { alpha } : {}) },
];

// ---- scene 2: lamps -------------------------------------------------------------------------------------------------------
const POSTS = 12; const PX = (n) => -2.3 + (n - 1) * 0.42; const POST_Y = -1.2;
const LIT_IN_ORDER = (n) => 2.0 + n * 0.9; // the ordered lamplighter reaches post n at this time
const SHUF12 = SHUFFLED.filter((x) => x <= POSTS);
const LIT_SHUF = (n) => 17.2 + SHUF12.indexOf(n) * 1.5;

// ---- scene 3: stair --------------------------------------------------------------------------------------------------------
const R8 = FF.R.slice(0, 8); const S7 = FF.S.slice(0, 7); const SC = 0.045; const STEP_W = 0.5; const ST_X = -2.4; const ST_Y = -1.4;
const stepT = (i) => 3.0 + i * 1.6;
const A16 = Array.from({ length: 16 }, (_, i) => i + 1).filter(evenTwos); const B16 = Array.from({ length: 16 }, (_, i) => i + 1).filter((n) => !evenTwos(n));

// ---- scene 4: rod -----------------------------------------------------------------------------------------------------------
const BEAD = 0.3; const CX = (k) => -1.65 + k * BEAD; const CORD_Y = -0.6;
const RUN5 = dndRun(5, 12); const RUN3 = dndRun(3, 12);

// ---- scene 5: rungs ----------------------------------------------------------------------------------------------------------
const P5 = derivePrime(5).filter((x) => /DF|^P/.test(x.line)).map((x) => x.line);
const DETOURS = miuDetours(); const LONGER = DETOURS.filter((d) => d.peak > d.t.length);
const MIUI = DETOURS.find((d) => d.t === 'MIUI');

export const PLAY = Object.freeze({
  id: 'ep03d6',
  title: 'Listing, deciding, and primes',
  scenes: [
    {
      id: 'walkers', dur: 32, title: 'Two walkers on one beach',
      beats: [
        { at: 0.4, say: 'Two walkers on one beach: F prints the composites, G the rest.' },
        { at: 5.6, say: 'Every cell gets a print from one of them, sooner or later.' },
        { at: 10.8, say: 'Circle 13 and wait. G prints it, and 13 is decided.' },
        { at: 16.0, say: 'A test makes a G: walk every string, print what it refuses.' },
        { at: 21.2, say: 'For MIU the test lists the non-theorems, length by length.' },
        { at: 26.4, say: 'Where no G can exist, no test can either. Only waiting.', concept: 'recursively enumerable and recursive sets' },
      ],
      camera: phonedAt([at(3, [0, 3.0, 3.6], [0, SAND_Y, 0], 3.6), at(14, [0.6, 2.4, 3.4], [0.2, SAND_Y + 0.2, 0.1], 3.4), at(24, [-0.2, 3.2, 3.8], [0, SAND_Y, 0], 3.8), at(32, [0, 3.4, 4.0], [0, SAND_Y, 0], 4.0)], [[0, [0.05, -1.05, 0.15], 3.6]]),
      shots: [{ at: 0.4, dur: 1.6, stagger: 0.4, lift: 0.5 }, { at: 16.2, dur: 1.4, lift: 0.4 }],
    },
    {
      id: 'lamps', dur: 30, title: 'The lamplighter',
      beats: [
        { at: 0.4, say: 'A lamplighter who walks in order lights the composites.' },
        { at: 5.6, say: 'A post he has passed unlit is dark for good: a prime, or one.' },
        { at: 10.8, say: 'So an increasing list decides: wait until it passes n.' },
        { at: 16.0, say: 'Now one who lights in any order. A dark post may yet be lit.' },
        { at: 21.2, say: 'No stop along the way can declare a single post dark.' },
        { at: 25.8, say: 'A ground with no rule of its own has no name; only sand.' },
      ],
      camera: phonedAt([at(3, [-0.2, 0.6, 5.2], [0, -0.6, 0], 5.2), at(14, [0.6, 0.5, 5.0], [0.2, -0.6, 0], 5.2), at(22, [-0.4, 0.8, 5.4], [0, -0.6, 0], 5.2), at(30, [0, 1.6, 5.6], [0, -0.9, 0], 5.6)], [[0, [0.04, -1.0, 0.1], 5.2]]),
      shots: [{ at: 0.4, dur: 1.6, stagger: 0.4, lift: 0.5 }, { at: 15.8, dur: 1.2, lift: 0.4 }, { at: 25.6, dur: 1.4, lift: 0.4 }],
    },
    {
      id: 'stair', dur: 30, title: 'A stair built from its own gaps',
      beats: [
        { at: 0.4, say: 'A stone stair whose landings stand at 1, 3, 7, 12, 18, 26.' },
        { at: 5.6, say: 'Each riser takes the smallest height not yet a landing or a riser.' },
        { at: 10.8, say: 'Risers 2, 4, 5, 6, 8: exactly the numbers the landings skip.' },
        { at: 16.0, say: 'Terms and gaps are built together, each step from the last.' },
        { at: 21.0, say: 'Both lists rise in order, so both are decidable: recursive.' },
        { at: 25.8, say: 'Another married pair: here the ground is the figure doubled.' },
      ],
      camera: phonedAt([at(3, [-0.2, 0.2, 5.8], [-0.2, -0.6, 0], 5.3), at(14, [0.3, 0.4, 5.6], [-0.1, -0.4, 0], 5.3), at(22, [-0.3, 1.6, 5.2], [-0.1, -0.4, 0], 5.3), at(30, [0, 1.0, 5.6], [0, -0.3, 0], 5.0)], [[0, [-0.17, -0.62, 0], 5.3], [26.6, [0, -0.1, 0], 5.0]]),
      shots: [{ at: 0.4, dur: 2.4, stagger: 0.5, lift: 0.5 }, { at: 24.2, dur: 1.4, lift: 0.4 }],
    },
    {
      id: 'rod', dur: 30, title: 'A rod along a cord',
      beats: [
        { at: 0.4, say: 'Does 5 divide 12? Step a rod of 5 along 12 beads.' },
        { at: 5.6, say: 'Axiom: x y DND x. Five does not divide two.' },
        { at: 10.8, say: 'Rule: add x on the right. 5 DND 7, then 5 DND 12.' },
        { at: 16.0, say: 'A rod of 3 lands flush at 12: three divides twelve.' },
        { at: 21.0, say: 'Trace back: 12, 9, 6, 3. No axiom ends it, so no theorem.' },
        { at: 25.8, say: 'The eye sees the remainder; the system builds it from an axiom.' },
      ],
      camera: phonedAt([at(3, [0, 0.6, 5.0], [0, 0.1, 0], 4.4), at(14, [0.4, 0.5, 4.8], [0.1, 0.1, 0], 4.4), at(22, [-0.3, 0.7, 5.0], [0, 0.1, 0], 4.4), at(30, [0, 0.6, 5.2], [0, 0.1, 0], 4.6)], [[0, [0.4, -0.25, 0], 5.2]]),
      shots: [{ at: 0.4, dur: 2.4, stagger: 0.5, lift: 0.5 }, { at: 15.8, dur: 1.4, lift: 0.4 }],
    },
    {
      id: 'rungs', dur: 30, title: 'A ladder that only climbs',
      beats: [
        { at: 0.4, say: 'To show 5 is prime, climb: 2, 3 and 4 do not divide it.' },
        { at: 5.6, say: 'Rung by rung: 5 DF 2, then 5 DF 3, then 5 DF 4.' },
        { at: 10.8, say: 'At the top, z DF z-1 gives P z: P----- is a theorem.' },
        { at: 16.0, say: 'Two has no ladder, so P-- is handed in as an axiom.' },
        { at: 21.0, say: 'The ladder only climbs. MIU\'s paths swing longer, then shorter.' },
        { at: 25.8, say: 'Back-and-forth search is where Gödel-like limits live: a heuristic, not a theorem.' },
      ],
      camera: phonedAt([at(3, [-0.4, 0.6, 6.2], [-0.6, 0.35, 0], 4.6), at(14, [-0.6, 0.9, 5.8], [-0.7, 0.5, 0], 4.4), at(22, [0.6, 0.6, 6.2], [0.4, 0.35, 0], 4.8), at(30, [0.2, 0.7, 6.4], [0.2, 0.35, 0], 5.0)], [[0, [-0.64, 0.05, 0.04], 4.6], [21.8, [0.6, 0.1, 0], 4.8]]),
      shots: [{ at: 0.4, dur: 2.4, stagger: 0.5, lift: 0.5 }, { at: 20.8, dur: 1.6, lift: 0.4 }],
    },
  ],
});

const SETS = {
  walkers: set('wk', (l) => {
    const out = [
      cloud('sand', [0, SAND_Y - 0.02, 0], [2.5, 0.06, 2.6], { g: 3600, k: 0.7 }),
      // the beach is a sand table: a board under the sand, on four legs
      { id: 'wk-table-top', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3026', pos: [0, SAND_Y - 0.09, 0], size: [3.9, 0.1, 3.3], g: 200 },
      ...[[-1.8, -1.5], [1.8, -1.5], [-1.8, 1.5], [1.8, 1.5]].map(([x, z], i) => ({ id: `wk-table-leg${i}`, kind: 'bar', material: 'stone', channel: 1, tint: '#3a3026', a: [x, FLOOR, z], b: [x, SAND_Y - 0.14, z], thick: 0.08, g: 20 })),
      { kind: 'tubes', material: 'chalk', channel: 1, paths: [0, 1, 2, 3].flatMap((row) => Array.from({ length: 6 }, (_, i) => { const x = -1.2 + i * CW; const z = -0.95 + row * 0.62; return [[x, SAND_Y + 0.01, z - 0.26], [x, SAND_Y + 0.01, z + 0.26]]; })), thick: 0.008, g: 200 },
    ];
    for (let n = 1; n <= 20; n += 1) {
      const [x, y, z] = cellPos(n); const t = tOf(n); const f = isComposite(n);
      out.push({ kind: 'text', text: String(n), font: 'mono', height: 0.17, material: 'chalk', channel: 3, pos: [x - 0.12, y + 0.02, z - 0.19], rot: [-Math.PI / 2, 0, 0], g: 90 });
      out.push({ kind: 'slab', material: 'stone', channel: 2, tint: f ? '#4a3a2a' : '#5a6a88', pos: [x + 0.06, y + 0.002, z + 0.06], size: [0.2, 0.006, 0.1], rot: [0, f ? 0.3 : -0.3, 0], g: 8, alpha: up(l, t - 0.1, t + 0.2) });
    }
    const gGone = up(l, 16.4, 17.6);
    out.push(...walker(walkerAt(F_ORDER, F_T, l, [1.6, SAND_Y, -1.4]), 'brass', 'brass', undefined, 'wk-F'));
    out.push(...walker(walkerAt(G_ORDER, G_T, l, [-1.6, SAND_Y, 1.4]), 'iron', 'stone', 1 - gGone, 'wk-G'));
    const c = cellPos(13); const ring = (p, a, id) => ({ id, kind: 'band', material: 'gold', channel: 2, path: Array.from({ length: 25 }, (_, k) => [p[0] + 0.24 * Math.cos((k / 24) * Math.PI * 2), SAND_Y + 0.03, p[2] + 0.24 * Math.sin((k / 24) * Math.PI * 2)]), width: 0.03, closed: true, alpha: a, g: 40 });
    out.push(ring(c, up(l, 10.8, 11.4) * down(l, 16.0, 16.6), 'wk-ring'));
    return out;
  }, (l, end) => {
    const t13 = tOf(13);
    return [
      lab('F', 'F: composites', [1.5, SAND_Y + 0.8, -1.3], { tone: 'gold', size: 'sm', alpha: up(l, 1.0, 1.6) * down(l, 9.8, 10.4) }),
      lab('G', 'G: 1 and the primes', [-1.5, SAND_Y + 0.8, 1.3], { tone: 'light', size: 'sm', alpha: up(l, 1.4, 2.0) * down(l, 9.8, 10.4) }),
      lab('wait13', l < t13 ? '13: waiting' : `13: printed by G at ${t13.toFixed(1)} s · decided`, ([cellPos(13)[0], SAND_Y + 0.55, cellPos(13)[2]]).map((v, i) => v + [-0.8, 0.3, 0][i]), { tone: l < t13 ? 'light' : 'gold', size: 'sm', alpha: up(l, 11.0, 11.6) * down(l, 15.8, 16.4) }),
      lab('miu', `MIU strings up to length 7: ${GROUND7.length} of ${miuStrings(7).length} refused by the test, listed as G`, [0, SAND_Y + 0.7, -1.5], { tone: 'gold', size: 'xs', alpha: up(l, 21.6, 22.2) * down(l, 26.2, 26.8) }),
      lab('dove', `${MACHINES} toy machines run in turns: yes answers only (${YES.join(', ')}); no never comes`, [0, SAND_Y + 0.7, -1.5], { tone: 'light', size: 'xs', alpha: up(l, 26.8, 27.4) * end(0) }),
    ];
  }),
  lamps: set('lp', (l) => {
    const second = l >= 15.8; const lighterX = second ? PX(Math.max(1, SHUF12.filter((n) => LIT_SHUF(n) <= l).at(-1) ?? 1)) : Math.min(PX(POSTS) + 0.3, -2.6 + Math.max(0, (l - 2.0)) * (0.42 / 0.9));
    const out = [
      // a stone bank of dressed blocks, one under each post and one at either end, from the floor to the posts' feet
      ...Array.from({ length: POSTS + 2 }, (_, n) => ({ id: `lp-bank-b${n}`, kind: 'slab', material: 'stone', channel: 1, tint: '#2e2a26', pos: [PX(n), (FLOOR + POST_Y) / 2, 0], size: [0.42, POST_Y - FLOOR, 1.2], g: 40 })),
    ];
    for (let n = 1; n <= POSTS; n += 1) {
      const x = PX(n); const lit = isComposite(n) ? (second ? up(l, LIT_SHUF(n), LIT_SHUF(n) + 0.4) : up(l, LIT_IN_ORDER(n), LIT_IN_ORDER(n) + 0.4) * down(l, 15.4, 15.8)) : 0;
      out.push({ id: `lp-post${n}-pole`, kind: 'bar', material: 'iron', channel: 1, a: [x, POST_Y, 0], b: [x, POST_Y + 0.9, 0], thick: 0.025, g: 20 });
      out.push({ id: `lp-post${n}-dish`, kind: 'disc', material: 'brass', channel: 2, pos: [x, POST_Y + 0.9, 0], radius: 0.1, thick: 0.04, rot: [-Math.PI / 2, 0, 0], g: 12 });
      out.push({ kind: 'spheres', material: 'gold', channel: 3, points: [[x, POST_Y + 1.02, 0]], radius: 0.08, g: 10, alpha: lit, id: `lp-post${n}-flame` });
      // each number stands at the foot of its own post; the lamplighter walks behind the row, so he never hides one
      out.push({ kind: 'text', text: String(n), font: 'mono', height: 0.18, material: 'chalk', channel: 3, pos: [x, POST_Y + 0.15, 0.1], g: 80 });
      const dark = !isComposite(n) && !second && LIT_IN_ORDER(n) < l;
      out.push({ kind: 'slab', material: 'iron', channel: 2, tint: '#1c1e24', pos: [x, POST_Y + 1.02, 0], size: [0.16, 0.16, 0.16], g: 8, alpha: dark ? up(l, LIT_IN_ORDER(n), LIT_IN_ORDER(n) + 0.4) * down(l, 15.4, 15.8) : 0, id: `lp-post${n}-cap` });
    }
    out.push({ id: 'lp-man-body', kind: 'bar', material: 'brass', channel: 2, a: [lighterX, POST_Y, -0.4], b: [lighterX, POST_Y + 0.6, -0.4], thick: 0.05, g: 20 });
    out.push({ id: 'lp-man-head', kind: 'spheres', material: 'brass', channel: 2, points: [[lighterX, POST_Y + 0.7, -0.4]], radius: 0.09, g: 10 });
    out.push({ id: 'lp-man-pole', kind: 'bar', material: 'brass', channel: 2, a: [lighterX, POST_Y + 0.4, -0.4], b: [lighterX + 0.1, POST_Y + 1.1, -0.15], thick: 0.015, g: 10 });
    out.push(cloud('sand', [0, POST_Y + 0.02, 0.9], [5.4, 0.05, 0.6], { g: 1500, k: 0.6, from: 2 }));
    return out;
  }, (l, end) => {
    const stop = Math.min(STOPS.length - 1, Math.max(0, Math.floor((l - 21.2) / 0.22)));
    return [
      lab('dark', 'passed unlit: dark for good', [-1.4, POST_Y + 1.45, 0], { tone: 'gold', size: 'sm', alpha: up(l, 6.0, 6.6) * down(l, 10.4, 11.0) }),
      lab('dec', `deciding 1..100 from the increasing list: ${Array.from({ length: 100 }, (_, i) => i + 1).every((n) => decideFromIncreasing(n, COMPOSITES) === isComposite(n)) ? 'all 100 right' : 'wrong'}`, [0, POST_Y + 1.45, 0], { tone: 'gold', size: 'xs', alpha: up(l, 11.2, 11.8) * down(l, 15.2, 15.8) }),
      lab('stop', `shuffled list, stop ${stop + 1}: ${STOPS[stop].after} lit, up to ${STOPS[stop].max}; ${STOPS[stop].waiting} not yet, may still come`, [0, POST_Y + 1.45, 0], { tone: 'ember', size: 'xs', alpha: up(l, 21.4, 22.0) * down(l, 25.4, 26.0) }),
      lab('sand', 'a ground with no rule: unnamed sand', [0, POST_Y + 0.3, 1.0], { tone: 'light', size: 'sm', alpha: up(l, 26.4, 27.0) * end(0) }),
    ];
  }),
  stair: set('st', (l) => {
    const out = [];
    for (let i = 0; i < R8.length; i += 1) {
      const x = ST_X + i * STEP_W; const h = R8[i] * SC; const a = i === 0 ? 1 : up(l, stepT(i - 1), stepT(i - 1) + 0.6);
      out.push({ kind: 'slab', material: 'stone', channel: 1, tint: '#8f8579', pos: [x, ST_Y + h / 2, 0], size: [STEP_W * 0.98, h, 0.9], g: 40, alpha: a, id: `st-stair-step${i}`, to: 1 }); out.push(...[-0.3, 0.3].map((dz, q) => ({ id: `st-stair-step${i}-post${q}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FLOOR, dz], b: [x, ST_Y, dz], thick: 0.03, g: 10, alpha: a, to: 1 })));
      out.push({ kind: 'text', text: String(R8[i]), font: 'mono', height: 0.2, material: 'chalk', channel: 3, pos: [x, ST_Y + h + 0.16, 0.46], g: 80, alpha: a, id: `stn${i}`, to: 1 });
      if (i < S7.length) out.push({ kind: 'text', text: String(S7[i]), font: 'mono', height: 0.18, material: 'gold', channel: 3, pos: [x + STEP_W / 2 + 0.02, ST_Y + h + (S7[i] * SC) / 2, 0.5], g: 60, alpha: up(l, stepT(i), stepT(i) + 0.6), id: `sts${i}`, to: 1 });
    }
    const k = Math.min(R8.length - 1, Math.max(0, Math.floor((l - 2.4) / 1.6))); const cx = ST_X + k * STEP_W; const ch = R8[k] * SC;
    out.push({ id: 'st-man-body', kind: 'bar', material: 'brass', channel: 2, a: [cx, ST_Y + ch, 0.1], b: [cx, ST_Y + ch + 0.42, 0.1], thick: 0.04, g: 20, to: 1 });
    out.push({ id: 'st-man-head', kind: 'spheres', material: 'brass', channel: 2, points: [[cx, ST_Y + ch + 0.5, 0.1]], radius: 0.07, g: 10, to: 1 });
    out.push({ id: 'st-gaps-board', kind: 'slab', material: 'iron', channel: 1, tint: '#262a36', pos: [1.95, -0.3, 0.5], size: [0.8, 2.3, 0.08], g: 60, to: 1 });
    out.push(...[1.65, 2.25].map((x, i) => ({ id: `st-gaps-leg${i}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FLOOR, 0.38], b: [x, -1.45, 0.5], thick: 0.04, g: 10, to: 1 })));
    out.push({ kind: 'text', text: 'GAPS', font: 'mono', height: 0.16, material: 'chalk', channel: 3, pos: [1.95, 0.67, 0.62], g: 60, to: 1 });
    S7.forEach((s, i) => out.push({ kind: 'text', text: String(s), font: 'mono', height: 0.2, material: 'gold', channel: 3, pos: [1.95, 0.4 - i * 0.27, 0.64], g: 50, alpha: up(l, stepT(i), stepT(i) + 0.6), id: `stc${i}`, to: 1 }));
    out.push({ id: 'st-pair-board', kind: 'slab', material: 'iron', channel: 1, tint: '#262a36', pos: [0, 0.0, 0], size: [4.6, 1.3, 0.08], g: 120, from: 1 });
    out.push(...[-2.0, 2.0].map((x, i) => ({ id: `st-pair-leg${i}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FLOOR, -0.12], b: [x, -0.65, 0], thick: 0.04, g: 10, from: 1 })));
    out.push({ kind: 'text', text: A16.join(' '), font: 'mono', height: 0.2, material: 'gold', channel: 3, pos: [0, 0.3, 0.12], g: 400, from: 1 });
    out.push({ kind: 'text', text: B16.join(' '), font: 'mono', height: 0.2, material: 'chalk', channel: 3, pos: [0, -0.3, 0.12], g: 200, from: 1 });
    return out;
  }, (l, end) => [
    lab('rule', 'next riser: smallest number not yet a landing or a riser', [0, 1.15, 0], { tone: 'light', size: 'xs', alpha: up(l, 6.0, 6.6) * down(l, 15.6, 16.2) }),
    lab('part', `first 100 terms and gaps: each number 1 to ${FF.S[99]} in exactly one list`, [0, 1.15, 0], { tone: 'gold', size: 'xs', alpha: up(l, 16.4, 17.0) * down(l, 25.2, 25.8) }),
    lab('a', 'an even number of factors 2', [0, 0.62, 0.2], { tone: 'gold', size: 'xs', alpha: up(l, 26.2, 26.8) * end(0) }),
    lab('b', 'the rest: 2 x 1, 2 x 3, 2 x 4, 2 x 5, 2 x 7, the first row doubled', [0, -0.62, 0.2], { tone: 'light', size: 'xs', alpha: up(l, 26.6, 27.2) * end(0) }),
  ]),
  rod: set('rd', (l) => {
    const five = l < 15.8; const len = five ? 5 : 3;
    const steps = five ? [0, 1, 2] : [0, 1, 2, 3]; const pace = five ? (u) => up(l, 5.8 + u * 2.6, 6.8 + u * 2.6) : (u) => up(l, 16.2 + u * 1.0, 16.9 + u * 1.0);
    const k = steps.reduce((s, u) => s + pace(u), 0) - 1; const x0 = CX(0) - BEAD / 2 + Math.max(0, k) * len * BEAD;
    const lines = five ? RUN5.lines : RUN3.lines;
    const lit = (i) => (five ? up(l, 6.0 + i * 2.6, 6.6 + i * 2.6) : up(l, 21.2 + i * 0.7, 21.8 + i * 0.7));
    return [
      { id: 'rd-table-top', kind: 'slab', material: 'stone', channel: 1, tint: '#3a1822', pos: [0, CORD_Y - 0.15, 0], size: [4.6, 0.1, 1.0], g: 200 },
      ...[[-2.15, -0.4], [2.15, -0.4], [-2.15, 0.4], [2.15, 0.4]].map(([x, z], i) => ({ id: `rd-table-leg${i}`, kind: 'bar', material: 'stone', channel: 1, tint: '#3a1822', a: [x, FLOOR, z], b: [x, CORD_Y - 0.2, z], thick: 0.06, g: 20 })),
      { id: 'rd-cord', kind: 'tubes', material: 'thread', channel: 2, paths: [[[CX(-1), CORD_Y, 0], [CX(12), CORD_Y, 0]]], thick: 0.015, g: 140 },
      { id: 'rd-beads', kind: 'spheres', material: 'glass', channel: 2, points: Array.from({ length: 12 }, (_, i) => [CX(i), CORD_Y, 0]), radius: 0.12, g: 240 },
      { id: 'rd-rod', kind: 'bar', material: 'brass', channel: 2, a: [x0, CORD_Y + 0.2, 0], b: [x0 + len * BEAD, CORD_Y + 0.2, 0], thick: 0.04, g: 40 },
      { id: 'rd-board-face', kind: 'slab', material: 'iron', channel: 1, tint: '#1d2230', pos: [0, 0.75, -0.3], size: [4.4, 1.5, 0.08], g: 160 },
      ...[-2.05, 2.05].map((x, i) => ({ id: `rd-board-post${i}`, kind: 'bar', material: 'iron', channel: 1, a: [x, CORD_Y - 0.1, -0.3], b: [x, 0.0, -0.3], thick: 0.04, g: 10 })),
      ...[0, 1, 2, 3].map((i) => (lines[i] ? { id: `rdln${i}`, kind: 'text', text: lines[i], font: 'mono', height: 0.2, material: five ? 'gold' : 'rust', channel: 3, pos: [0, (five ? 1.25 : 0.25) + (five ? -i : i) * 0.33, -0.12], grains: false, alpha: lit(i) * (five ? down(l, 15.0, 15.6) : 1) } : null)),
    ];
  }, (l, end) => [
    lab('over', `5 into 12: 12 = 2 × 5 + 2 · overhang 2`, [0.9, CORD_Y + 0.55, 0.4], { tone: 'gold', size: 'sm', alpha: up(l, 12.4, 13.0) * down(l, 15.2, 15.8) }),
    lab('flush', '3 into 12: 12 = 4 × 3 · flush', [0.9, CORD_Y + 0.55, 0.4], { tone: 'ember', size: 'sm', alpha: up(l, 18.6, 19.2) * down(l, 25.4, 26.0) }),
    lab('noax', '---DND--- is no axiom: the divisor must exceed the dividend', [0, -1.55, 0.6], { tone: 'ember', size: 'xs', alpha: up(l, 24.0, 24.6) * end(0) }),
    lab('ax', 'axiom with x = -----, y = --', [0, 0.2, -0.1], { tone: 'light', size: 'xs', alpha: up(l, 6.4, 7.0) * down(l, 15.0, 15.6) }),
  ]),
  rungs: set('rg', (l) => {
    const LX = -0.9; const rungY = (i) => -1.0 + i * 0.62;
    const out = [
      { id: 'rg-ladder-railL', kind: 'bar', material: 'brass', channel: 1, a: [LX - 0.45, FLOOR, 0], b: [LX - 0.45, 1.6, 0], thick: 0.04, g: 40 },
      { id: 'rg-ladder-railR', kind: 'bar', material: 'brass', channel: 1, a: [LX + 0.45, FLOOR, 0], b: [LX + 0.45, 1.6, 0], thick: 0.04, g: 40 },
      ...[0, 1, 2, 3].map((i) => ({ id: `rg-ladder-rung${i}`, kind: 'bar', material: 'brass', channel: 1, a: [LX - 0.45, rungY(i), 0], b: [LX + 0.45, rungY(i), 0], thick: 0.03, g: 20 })),
      ...P5.map((line, i) => ({ kind: 'text', text: line, font: 'mono', height: 0.18, material: i === P5.length - 1 ? 'gold' : 'chalk', channel: 3, pos: [LX, rungY(i) + 0.16, 0.06], g: 160, alpha: up(l, 5.8 + i * 2.2, 6.4 + i * 2.2), id: `rgt${i}` })),
      { id: 'rg-ladder-sign', kind: 'slab', material: 'iron', channel: 1, tint: '#262a36', pos: [LX, 1.78, -0.05], size: [1.2, 0.36, 0.06], g: 40 },
      { kind: 'text', text: 'P--', font: 'mono', height: 0.2, material: 'gold', channel: 3, pos: [LX, 1.85, 0.08], g: 80, alpha: up(l, 16.2, 16.8), id: 'rgp2' },
      { id: 'rg-chart-line', float: 'a drawn chart: string length along a derivation', kind: 'tubes', material: 'iron', channel: 2, paths: [MIUI.path.map((s, i) => [0.4 + i * 0.3, -1.2 + s.length * 0.25, 0])], thick: 0.025, from: 1, g: 200 },
      { id: 'rg-chart-dots', float: 'a drawn chart: string length along a derivation', kind: 'spheres', material: 'glass', channel: 2, points: MIUI.path.map((s, i) => [0.4 + i * 0.3, -1.2 + s.length * 0.25, 0]), radius: 0.06, from: 1, g: 80 },
      { id: 'rg-chart-target', float: 'a drawn chart: string length along a derivation', kind: 'bar', material: 'chalk', channel: 2, a: [0.3, -1.2 + 4 * 0.25, 0.02], b: [2.6, -1.2 + 4 * 0.25, 0.02], thick: 0.01, from: 1, g: 30 },
    ];
    return out;
  }, (l, end) => [
    lab('why', '2, 3, 4 do not divide 5: each a DND theorem below', [-0.9, -1.65, 0.3], { tone: 'light', size: 'xs', alpha: up(l, 3.0, 3.6) * down(l, 15.6, 16.2) }),
    lab('two', 'P-- needs --DF-, but the ladder starts at 2 · given as an axiom', [-0.9, 2.35, 0], { tone: 'gold', size: 'xs', alpha: up(l, 16.6, 17.2) * down(l, 20.6, 21.2) }),
    lab('all', `P-theorems up to 100: ${P_UP_TO_100.length}, exactly the primes`, [-0.9, 2.35, 0], { tone: 'gold', size: 'xs', alpha: up(l, 11.6, 12.2) * down(l, 15.6, 16.2) }),
    lab('miu', `MIUI: lengths ${MIUI.path.map((s) => s.length).join(', ')} · ${LONGER.length} of ${DETOURS.length} MIU targets pass a longer string`, [1.5, 1.6, 0], { tone: 'light', size: 'xs', alpha: up(l, 21.8, 22.4) * end(0) }),
    lab('target', 'target length 4', [2.3, -0.05, 0.1], { tone: 'dim', size: 'xs', alpha: up(l, 22.4, 23.0) * end(0) }),
  ]),
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Computably enumerable set; Recursive set; Hofstadter Figure-Figure sequence (OEIS A005228), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Computably_enumerable_set',
  note: 'A deep dive of episode 3, told in our own words. The beach, the toy machines, the shuffled list and the lamplighter are models of our own; every DND, DF and P string on screen is derived by the P-system\'s rules, and every count is computed.',
});

const ALL7 = miuStrings(7);
export const PROOFS = Object.freeze({
  'list.ground': P('every well-formed MIU string of length 2 to 7 is either listed by the ground lister made from the test or is a theorem, never both; and of 20 toy machines run in turns, exactly those that halt are listed, and no other', () => {
    let cases = 0; const g = new Set(GROUND7);
    for (const s of ALL7) { cases += 1; if (g.has(s) === miuDerivable(s)) return fail(cases, s); }
    const yes = new Set(YES);
    for (let m = 0; m < MACHINES; m += 1) { if (yes.has(m) !== haltsWithin(m)) return fail(cases, `machine ${m}`); }
    return { ok: true, cases };
  }, { cases: ALL7.length, domain: 'the 126 well-formed MIU strings of length 2 to 7' }),
  'order.decide': P('each number from 1 to 100 is decided rightly by waiting on the increasing list of composites; at each of 20 stops on a shuffled list a composite below the largest yet lit is still unseen', () => {
    let cases = 0;
    for (let n = 1; n <= 100; n += 1) { cases += 1; if (decideFromIncreasing(n, COMPOSITES) !== isComposite(n)) return fail(cases, `n = ${n}`); }
    for (const s of STOPS) { cases += 1; if (!(s.waiting < s.max) || SHUFFLED.slice(0, s.after).includes(s.waiting)) return fail(cases, JSON.stringify(s)); }
    return { ok: true, cases };
  }),
  'stair.partition': P('the first 100 terms and the first 100 gaps of the stair split the numbers 1 to 112 between them, each number once; each gap is the step between two terms; and below 200 the numbers outside the doubling set are exactly its doubles', () => {
    let cases = 0; const R = new Set(FF.R); const S = new Set(FF.S);
    for (let n = 1; n <= FF.S[99]; n += 1) { cases += 1; if (R.has(n) === S.has(n)) return fail(cases, `n = ${n}`); }
    for (let i = 1; i < 100; i += 1) if (FF.R[i] - FF.R[i - 1] !== FF.S[i - 1]) return fail(cases, `gap ${i}`);
    for (let n = 1; n < 200; n += 1) if (!evenTwos(n) !== (n % 2 === 0 && evenTwos(n / 2))) return fail(cases, `double ${n}`);
    return { ok: true, cases };
  }, { cases: 112, domain: 'the numbers 1 to 112' }),
  'dnd.iff': P('for x and y from 1 to 20, x DND y is made by the axiom and rule exactly when x does not divide y', () => {
    let cases = 0;
    for (let x = 1; x <= 20; x += 1) for (let y = 1; y <= 20; y += 1) { cases += 1; if (DND_SET.has(`${x},${y}`) !== (y % x !== 0)) return fail(cases, `${x} DND ${y}`); if ((y % x !== 0) !== dndRun(x, y).ok && x > 1) return fail(cases, `run ${x},${y}`); }
    return { ok: true, cases };
  }, { cases: 400, domain: 'x, y in 1..20' }),
  'p.prime': P('for every n from 2 to 100, P followed by n hyphens is a theorem of the upward-only system exactly when n is prime; and MIU targets of length 4 to 6 mostly need a longer string on the way', () => {
    let cases = 0; const p = new Set(P_UP_TO_100);
    for (let n = 2; n <= 100; n += 1) { cases += 1; if (p.has(n) !== isPrime(n)) return fail(cases, `n = ${n}`); }
    if (!(LONGER.length > DETOURS.length / 2) || !(MIUI.peak > MIUI.t.length)) return fail(cases, 'detours');
    return { ok: true, cases };
  }, { cases: 99, domain: 'n from 2 to 100' }),
});

export const ANCHORS = Object.freeze({ domain: 'Lamps, stairs and cords', anchors: Object.freeze([
  Object.freeze({ noun: 'lantern', shares: 'once a lamplighter has passed it unlit, it stays dark' }),
  Object.freeze({ noun: 'staircase', shares: 'each step is fixed by the steps already climbed' }),
  Object.freeze({ noun: 'cord', shares: 'beads strung in a row that a rod can be stepped along' }),
  Object.freeze({ noun: 'ladder', shares: 'climbed one rung at a time, only upward' }),
]) });

export const CAST = Object.freeze([
  part('a recursively enumerable set and its ground', 'sand', 'sand', 'walkers', 'a set is recursive when both it and its ground are listed; then any number is decided by waiting', 'two walkers printing one beach, F the composites and G the rest', 'list.ground',
    'the chapter takes the existence of sets with no G on faith; a later diagonal argument shows they exist'),
  part('generation in increasing order', 'lantern', 'brass', 'lamps', 'a list that only grows decides membership: once it passes n, n is out', 'a lamplighter walking in order, the posts behind him dark for good', 'order.decide',
    'a real lamplighter is seen walking; a generator\'s order is a property we must prove, not watch'),
  part('figure and ground built together', 'staircase', 'stone', 'stair', 'the Figure-Figure terms and their gaps partition the numbers and are made step by step', 'a stone stair whose risers are the numbers its landings skip', 'stair.partition',
    'a real stair keeps its risers equal; this one is defined by its own gaps'),
  part('does not divide, built from an axiom', 'cord', 'thread', 'rod', 'x DND y is a theorem exactly when x does not divide y', 'a brass rod stepped along a cord of glass beads, overhanging or landing flush', 'dnd.iff',
    'the eye sees the remainder at once; the system cannot see it and must build each fact from an axiom'),
  part('the ladder of DF to a prime', 'ladder', 'brass', 'rungs', 'z DF x climbs from 2 to z - 1, and then P z is a theorem: primes caught by upward steps only', 'a brass ladder whose rungs are DF lines, beside MIU paths that swing up and down', 'p.prime',
    'the moral that back-and-forth search causes limits is a heuristic: MIU mixes directions and is still decidable'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
