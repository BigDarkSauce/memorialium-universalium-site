/**
 * Film c07, deep dive 4: "V2, V4 and transparency" (plan: coverage/s2.json c07d4, clusters ch04.X and ch04.Y). It branches
 * from the scene "cc-loop".
 *   v2-v4                  an x-ray room shows every crate whole, the show window only the faces in front; below, the far
 *                          wall's filling-in in DaVinci stereopsis, with and without the nearer wall's boundary added
 *   transparency-x         two ropes crossing in a frame: the one whose bands flip at the crossing is stronger and breaks the
 *                          other; both kept, attention decides; both flipped, nothing tips
 *   attention-development  Tse's disks: the attended rim breaks the other and the darker colour flows in; a room of
 *                          checkers and the Method of Minimal Anatomies
 * Every number is computed (js/core/cmrb/c07-boundary.js daVinci, xJunction, visibleSurfaces; boundary.js typeTwoGap) and
 * rounded half up; the strengths, attention and the crates are ours, labelled so on screen.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { set, lab, win, at as cam, every } from '../../../episodes/ep01-parts.js';
import * as C from '../../../../core/cmrb/c07-boundary.js';
import { floor, FLOOR_Y, phonedAt } from './c04-parts.js';
import { easel } from './c09-kit.js';
import { chalkBoard, standSlate } from './c03-kit.js';

const FT = FLOOR_Y + 0.03; // the floor slab's upper face
/** A panel's easel: two posts and a ledge to the floor (c09 kit). */
const stand = (id, pos, size, o = {}) => easel(id, { x: [pos[0] - size[0] / 2, pos[0] + size[0] / 2], y: [pos[1] - size[1] / 2, pos[1] + size[1] / 2], z: pos[2], d: size[2], floorY: FT, ...o });
/** Two shelves from a back wall at z -0.87 (dx to the right): each crate rests on its own, the near one reaching back to the far crate. */
const shelves = (id, dx) => [
  { id: `${id}0`, kind: 'slab', material: 'wood', channel: 1, pos: [(CRATES[0].x0 + CRATES[0].x1) / 2 + dx, CR_Y - CR_H / 2 - 0.02, -0.35], size: [CRATES[0].x1 - CRATES[0].x0 + 0.1, 0.04, 0.4], g: 30 },
  { id: `${id}1`, kind: 'slab', material: 'wood', channel: 1, pos: [(CRATES[1].x0 + CRATES[1].x1) / 2 + dx, CR_Y - 0.1 - CR_H / 2 - 0.02, -0.7225], size: [CRATES[1].x1 - CRATES[1].x0 + 0.1, 0.04, 0.295], g: 30 },
];
import { f2, DAVINCI, XJ } from './c07-values.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const K_GAP = 0.7; const ATT = 0.25; // our xJunction parameters (its defaults), printed on screen

export const PLAY = Object.freeze({
  id: 'c07d4',
  title: 'V2, V4 and transparency',
  scenes: [
    {
      id: 'v2-v4', dur: 32, title: 'An x-ray room and a show window',
      beats: [
        { at: 0.4, say: 'V2 completes what is hidden: recognised, never seen.', concept: 'V2 and V4' },
        { at: 4.8, say: 'V4 completes the opaque surfaces in front: these are seen.' },
        { at: 9.4, say: 'If hidden parts were seen, every occluder would look transparent.' },
        { at: 14.0, say: `Far wall: white fills from AB into BC, ${f2(DAVINCI.enriched.bc)} on average.` },
        { at: 18.8, say: `The near wall's boundary, added at C, stops it: behind CD, ${f2(DAVINCI.enriched.cd)}.` },
        { at: 23.6, say: `Without that boundary ${f2(DAVINCI.plain.cd)} leaks behind CD: transparent.` },
        { at: 28.2, say: 'Seeing marks what a hand can reach now.' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.8, 9.6], [0.0, 0.2, 0], 9.5), cam(16, [0.2, 0.4, 9.2], [0.0, -0.3, 0], 9.5), cam(32, [0.0, 0.7, 9.6], [0.0, 0.1, 0], 9.5)], [[0, [-2.6, 0.7, -0.4], 3.8], [4.8, [-0.5, 0.7, 0], 7.8], [14, [-0.2, -1.3, 0], 6.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 14.2, dur: 1.6, stagger: 0.3 }, { at: 23.8, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our crates; our far wall: 20 cells, AB 0-5, BC 6-9', up: 0.86 },
    },
    {
      id: 'transparency-x', dur: 34, title: 'Two ropes crossing',
      beats: [
        { at: 0.4, say: 'Two squares cross; at each X, does an edge keep its polarity?', concept: 'transparency' },
        { at: 5.0, say: 'A kept polarity means like segments compete across the X and weaken.' },
        { at: 9.6, say: `Unique: the flipping edge stays ${f2(XJ.unique.h)}, the kept one drops to ${f2(XJ.unique.v)}.` },
        { at: 14.2, say: 'The weaker edge breaks at the X; the stronger square is in front.' },
        { at: 18.8, say: `Both kept: equal at ${f2(XJ.bistable.v)}; attention adds ${ATT} and the order flips.` },
        { at: 23.6, say: `Both flipped: ${f2(XJ.opaque.v)} each; attention reaches ${f2(XJ.opaqueAttend.v)}, short of ${f2(1 / K_GAP)}.` },
        { at: 28.4, say: 'Monocular, oriented, one polarity: so it acts in layer 4 of V1.' },
      ],
      camera: phonedAt([cam(1.5, [0.0, 0.6, 9.0], [0.0, 0.2, 0], 8.5), cam(34, [0.3, 0.7, 8.8], [0.1, 0.2, 0], 8.5)], [[0, [0, 0, 0], 4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 19.0, dur: 1.0, stagger: 0.2 }, { at: 21.4, dur: 1.0, stagger: 0.2 }, { at: 23.8, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our strengths: kept 0.5, flipped 1, k 0.7, attention 0.25', up: 0.86 },
    },
    {
      id: 'attention-development', dur: 26, title: 'Tse\'s disks and a room of checkers',
      beats: [
        { at: 0.4, say: 'Attend one of two overlapping disks: it looks nearer and darker.' },
        { at: 5.0, say: 'Its stronger boundary breaks the other disk\'s at the crossings.' },
        { at: 9.6, say: 'Darker colour flows in through the gaps: neon\'s kin.' },
        { at: 14.2, say: 'Edges rarely flip polarity in nature, so the competition is one-polarity.' },
        { at: 18.8, say: 'Reared among checkers, transparency might change: untested.' },
        { at: 22.6, say: 'Left out to save computing time, found again through transparency.', concept: 'Method of Minimal Anatomies' },
      ],
      camera: phonedAt([cam(1.5, [0.0, 0.7, 9.2], [0.0, 0.2, 0], 9), cam(26, [0.4, 0.8, 9.0], [0.2, 0.2, 0], 9)], [[0, [-1.5, 0.4, 0], 3.6], [18.8, [2.2, 0.8, 0], 4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.8, dur: 1.4, stagger: 0.3 }, { at: 14.4, dur: 1.6, stagger: 0.3 }],
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 4; on Wikipedia, amodal perception and transparency (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Amodal_perception',
  note: 'Our own drawings of crates, ropes and disks; no figure of the book or of Tse\'s displays is reproduced. The far wall\'s cells, the boundary strengths and the attention gain are our toys.',
});

export const ANCHORS = Object.freeze({
  domain: 'Shop and rigging',
  anchors: Object.freeze([
    Object.freeze({ noun: 'window', shares: 'shows only the faces turned toward the street' }),
    Object.freeze({ noun: 'knot', shares: 'where one cord pulled tighter pinches another' }),
  ]),
});

const CRATES = Object.freeze([{ x0: -3.6, x1: -2.4, depth: 0 }, { x0: -3.1, x1: -1.6, depth: 1 }]);
const XS = Array.from({ length: 41 }, (_, i) => -3.8 + i * 0.06);
const SEEN = C.visibleSurfaces(CRATES, XS);

export const CAST = Object.freeze([
  part('V4: seen, reachable surfaces', 'window', 'glass', 'v2-v4',
    'at each line of sight only the nearest opaque surface is seen; the others are completed but hidden', 'a show window lit only on the faces in front, beside an x-ray room that shows every crate whole',
    'c07d4.window', 'X-rays make a physical image; V2 completion is inference, recognised but never imaged.'),
  part('boundary enrichment in V4', 'wall', 'stone', 'v2-v4',
    'the nearer wall\'s boundary added to the far depth, stopping filling-in at C', 'a stone wall set across the far wall\'s surface at C',
    'c07d4.enrich', 'No stone is placed: a boundary signal is copied between depths, and it is invisible.'),
  part('polarity-specific competition at an X', 'rope', 'thread', 'transparency-x',
    'a kept-polarity edge weakened by like competition across the X, a flipped one not; the weaker breaks', 'two ropes crossing, the one whose bands flip woven tighter and pinching the other',
    'c07d4.transparency', 'The ropes really overlap; in the picture both squares are flat paint, and depth is a percept made by end gaps.'),
  part('attention tipping a balanced crossing', 'knot', 'thread', 'attention-development',
    'attention adding strength to one of two equal boundaries, enough to break the other but not two strong ones', 'a knot pulled on one cord, pinching the other where they cross',
    'c07d4.attention', 'A knot holds after the pull; attention\'s boost lasts only while attention does.'),
]);

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** The smallest x in [lo, hi] where the monotone predicate turns true, by bisection (a search, not the closed form). */
const bisect = (pred, lo, hi, iters = 80) => { for (let i = 0; i < iters; i++) { const m = (lo + hi) / 2; if (pred(m)) hi = m; else lo = m; } return hi; };
/** The painter's algorithm, a second route to what the window shows: paint crates far to near (or `order` reversed) onto the samples. */
function painter(crates, xs, nearLast = true) {
  const order = crates.map((c, i) => i).sort((a, b) => (nearLast ? crates[b].depth - crates[a].depth : crates[a].depth - crates[b].depth));
  return xs.map((x) => {
    let seen = -1; const under = [];
    for (const i of order) if (x >= crates[i].x0 && x < crates[i].x1) { if (seen !== -1) under.push(seen); seen = i; }
    return { seen, hidden: under };
  });
}
const sameView = (a, b) => a.length === b.length && a.every((s, k) => s.seen === b[k].seen && JSON.stringify([...s.hidden].sort()) === JSON.stringify([...b[k].hidden].sort()));

export const PROOFS = Object.freeze({
  'c07d4.window': P('The window shows only the nearest surface along each line of sight, by two algorithms: for crates at four offsets, three depth orders and two gaps (24 cases), visibleSurfaces (nearest covering crate per sample) gives at every one of the 41 samples the same seen crate and the same hidden crates as painting the crates far to near onto the samples. Negative control: painting near to far (the far crate painted over the near one, every occluder transparent) differs where the crates overlap, which the comparison catches.',
    () => {
      const crates = (dx, [d0, d1], gap) => [{ x0: -3.6, x1: -2.4, depth: d0 }, { x0: -3.1 + dx + gap, x1: -1.6 + dx + gap, depth: d1 }];
      const r = every(grid([-0.6, -0.3, 0, 0.3], [[0, 1], [1, 0], [0.5, 2]], [0, 0.5]), ([dx, ds, gap]) => (sameView(C.visibleSurfaces(crates(dx, ds, gap), XS), painter(crates(dx, ds, gap), XS)) ? true : 'the window and the painter disagree'));
      return control(r, () => !sameView(C.visibleSurfaces(crates(0, [0, 1], 0), XS), painter(crates(0, [0, 1], 0), XS, false)), 'a near-to-far painting matched the window');
    }),
  'c07d4.enrich': P('The stone at C stops the white: with the near boundary enriched, nothing reaches behind CD and BC is filled; without it, white leaks behind CD, for walls of several lengths and strips.',
    () => every(grid([16, 20, 24, 30], [4, 6], [2, 4], [0.01, 0.02]), ([n, a, bc, D]) => {
      const c = a + bc; if (c >= n) return true;
      const e = C.daVinci({ enriched: true, n, a, c, D }); const p = C.daVinci({ enriched: false, n, a, c, D });
      if (Math.abs(e.cd) > 1e-9) return `leak ${e.cd} behind an enriched wall`;
      if (!(e.bc > 0 && p.cd > 0)) return 'no fill or no leak';
      return true;
    })),
  'c07d4.transparency': P('At the X a flipped edge breaks a kept one only while like-polarity competition weakens the kept one enough: for four competition shares (0.3 to 0.9), three gap constants k and the four kinds of crossing (48 cases), a flipped-and-kept crossing breaks the kept edge and puts the flipped square in front exactly when the share is at most k, the largest share that still breaks it (bisected on xJunction alone) is k, and two kept or two flipped edges are equal and neither breaks; the film\'s unique crossing reads 1 and 0.5, the kept one broken. Negative control: the reading "the kept edge is in front" is refuted by the computed crossing.',
    () => {
      const r = every(grid([0.3, 0.5, 0.7, 0.9], [0.6, 0.7, 0.8], [[true, false], [false, true], [true, true], [false, false]]), ([like, k, [vP, hP]]) => {
        const x = C.xJunction({ vPreserves: vP, hPreserves: hP, like, k });
        if (vP === hP) return x.gapIn === null && x.v === x.h ? true : 'an equal crossing tipped';
        const kept = vP ? 'v' : 'h'; const flipped = vP ? 'h' : 'v';
        const breaks = like <= k;
        if ((x.gapIn === kept) !== breaks || (breaks && x.front !== flipped) || (!breaks && x.gapIn !== null)) return `share ${like}, k ${k}: gap in ${x.gapIn}`;
        const top = bisect((s) => C.xJunction({ vPreserves: vP, hPreserves: hP, like: s, k }).gapIn === null, 0, 0.999);
        return Math.abs(top - k) < 1e-9 ? true : `breaks up to ${top}, not k`;
      });
      if (r.ok && !(XJ.unique.h === 1 && XJ.unique.v === 0.5 && XJ.unique.gapIn === 'v' && XJ.unique.front === 'h')) return { ok: false, cases: r.cases, fault: 'the film\'s crossing' };
      return control(r, () => C.xJunction({ vPreserves: true, hPreserves: false }).front !== 'v', 'the kept edge in front');
    }),
  'c07d4.attention': P('Attention tips a balanced crossing only when strong enough: for eight attention strengths (0.1 to 0.8), either edge attended and k 0.6 and 0.7 (32 cases), the least attention that tips a kept-kept crossing (both 0.5), bisected on xJunction alone, is 0.5/k − 0.5, and it tips (attended edge in front, the other broken) exactly from there; for a flipped-flipped crossing (both 1) the least is 1/k − 1, so the film\'s attention 0.25 at k 0.7 tips the kept pair (0.75 ≥ 0.714) and not the flipped one (1.25 < 1.43). Negative control: the rule "tips once a ≥ 0.5(1 − k)" is refuted by an untipped crossing at a = 0.18, k = 0.7.',
    () => {
      const r = every(grid([0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.5, 0.8], [['v', 'h'], ['h', 'v']], [0.6, 0.7]), ([a, [att, other], k]) => {
        const kk = (x) => C.xJunction({ vPreserves: true, hPreserves: true, attend: att, a: x, like: 0.5, k });
        const ff = (x) => C.xJunction({ vPreserves: false, hPreserves: false, attend: att, a: x, k });
        const aK = bisect((x) => kk(x).gapIn !== null, 0, 2); const aF = bisect((x) => ff(x).gapIn !== null, 0, 2);
        if (Math.abs(aK - (0.5 / k - 0.5)) > 1e-9 || Math.abs(aF - (1 / k - 1)) > 1e-9) return `least attention ${aK}, ${aF}`;
        const t = kk(a); if ((t.gapIn === other && t.front === att) !== (a >= aK)) return `kept pair at ${a}`;
        if ((ff(a).gapIn !== null) !== (a >= aF)) return `flipped pair at ${a}`;
        return true;
      });
      if (r.ok && !(XJ.attendV.front === 'v' && XJ.attendH.front === 'h' && XJ.opaqueAttend.gapIn === null && XJ.opaqueAttend.v === 1.25)) return { ok: false, cases: r.cases, fault: 'the film\'s crossings' };
      return control(r, () => 0.18 >= 0.5 * (1 - 0.7) && C.xJunction({ vPreserves: true, hPreserves: true, attend: 'v', a: 0.18, k: 0.7 }).gapIn === null, 'tipping from 0.5(1 − k)');
    }),
});


// =============================================== v2-v4 =====================================================================
const seenRuns = (idx) => { const runs = []; let start = null; SEEN.forEach((s, i) => { const on = s.seen === idx; if (on && start === null) start = s.x; if (!on && start !== null) { runs.push([start, SEEN[i - 1].x + 0.06]); start = null; } }); if (start !== null) runs.push([start, SEEN.at(-1).x + 0.06]); return runs; };
const CR_Y = 0.75; const CR_H = 1.0; const SHIFT = 4.2; // the window copy stands SHIFT to the right
const FIDO_Y = -1.75; const FX0 = -3.0; const FDX = 0.3; const FH = 1.1 / 63;

const v2Set = set('v2', (l) => {
  const out = [floor('v2-floor')];
  // the x-ray room (left): both crates whole, the hidden part of the far one in luminous glass
  out.push({ id: 'v2-room', kind: 'slab', material: 'stone', channel: 1, tint: '#2e3440', pos: [-2.6, CR_Y, -0.9], size: [3.2, 2.0, 0.06], g: 100 });
  out.push(...stand('v2-roomez', [-2.6, CR_Y, -0.9], [3.2, 2.0, 0.06]), ...shelves('v2-shX', 0));
  out.push({ id: 'v2-wall', kind: 'slab', material: 'stone', channel: 1, tint: '#2e3440', pos: [-2.6 + SHIFT, CR_Y, -0.9], size: [3.2, 2.0, 0.06], g: 100 });
  out.push(...stand('v2-wallez', [-2.6 + SHIFT, CR_Y, -0.9], [3.2, 2.0, 0.06]), ...shelves('v2-shW', SHIFT));
  CRATES.forEach((c, i) => out.push({ id: `v2-x${i}`, kind: 'slab', material: 'glass', channel: 3, tint: i ? '#9fd8ff' : '#cde8ff', pos: [(c.x0 + c.x1) / 2, CR_Y - 0.1 * i, -0.3 - 0.4 * c.depth], size: [c.x1 - c.x0, CR_H, 0.25], g: 80 }));
  // the show window (right): only the seen runs of each crate, as opaque painted faces behind a glass pane
  out.push({ id: 'v2-pane', kind: 'slab', material: 'glass', channel: 3, pos: [-2.6 + SHIFT, CR_Y, 0.3], size: [3.2, 2.0, 0.03], g: 80 });
  out.push(...stand('v2-paneez', [-2.6 + SHIFT, CR_Y, 0.3], [3.2, 2.0, 0.03]));
  [0, 1].forEach((idx) => seenRuns(idx).forEach(([a, b], r) => out.push({ id: `v2-w${idx}-${r}`, kind: 'slab', material: 'stone', channel: 1, tint: idx ? '#8a6a4a' : '#b08a5a', pos: [(a + b) / 2 + SHIFT, CR_Y - 0.1 * idx, -0.3 - 0.4 * CRATES[idx].depth], size: [b - a, CR_H, 0.25], g: 80 })));
  // the far wall's filling-in, cells as columns: top row with the boundary at C, bottom row without
  [['e', DAVINCI.enriched, 0], ['p', DAVINCI.plain, -0.0]].forEach(([k, r], row) => {
    const z = row === 0 ? 0.2 : -0.6; const y0 = FIDO_Y + (row === 0 ? 0 : 0);
    out.push({ id: `v2-cells-${k}`, kind: 'tubes', material: 'brass', channel: 2, tint: row === 0 ? '#ffe0a0' : '#c8b088', paths: Array.from(r.S, (v, i) => [[FX0 + i * FDX + (row ? 0.12 : 0), y0, z], [FX0 + i * FDX + (row ? 0.12 : 0), y0 + Math.max(0.02, v * FH), z]]), thick: 0.05, straight: true, g: 200, from: row === 0 ? 1 : 2 });
  });
  out.push({ id: 'v2-c', kind: 'bar', material: 'stone', channel: 1, tint: '#77706a', a: [FX0 + 9.5 * FDX, FIDO_Y, 0.25], b: [FX0 + 9.5 * FDX, FIDO_Y + 1.25, 0.25], thick: 0.06, g: 30, from: 1 });
  return out;
}, (l, end) => [
  lab('xr', 'x-ray room (V2): whole, recognised, unseen', [-2.6, CR_Y + 1.25, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 13.6, 14.0) }),
  lab('wn', 'show window (V4): front faces, seen', [-2.6 + SHIFT, CR_Y + 1.75, 0], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 13.6, 14.0) }),
  lab('ab', 'AB', [FX0 + 2.5 * FDX, FIDO_Y - 0.25, 0.4], { tone: 'light', size: 'xs', alpha: end(14.6) }),
  lab('bc', 'BC: one eye only', [FX0 + 7.5 * FDX, FIDO_Y - 0.25, 0.4], { tone: 'light', size: 'xs', alpha: end(14.8) }),
  lab('cd', 'behind CD', [FX0 + 15 * FDX, FIDO_Y - 0.25, 0.4], { tone: 'light', size: 'xs', alpha: end(15.0) }),
  lab('cw', `boundary at C: behind CD ${f2(DAVINCI.enriched.cd)}`, [FX0 + 9.5 * FDX, FIDO_Y + 1.5, 0.4], { tone: 'gold', size: 'xs', alpha: end(19.2) }),
  lab('pl', `no boundary: ${f2(DAVINCI.plain.cd)} leaks`, [FX0 + 15 * FDX, FIDO_Y + 0.75, -0.4], { tone: 'ember', size: 'xs', alpha: end(24.2) }),
  lab('brk', 'V2 completion is inference, not an x-ray image', [0, 2.55, 0], { tone: 'dim', size: 'xs', alpha: end(28.6) }),
]);

// =============================================== transparency x ============================================================
const FR = 1.6; const GAP = 0.32;
const CASES = [XJ.unique, XJ.bistable, XJ.attendH, XJ.opaque];
const KEEPS = [[true, false], [true, true], [true, true], [false, false]]; // [vertical keeps polarity, horizontal keeps]
const DARK = '#232028'; const LIGHT = '#e6e0d2';
const half = (id, a, b, tint, th, from) => ({ id, kind: 'tubes', material: 'thread', channel: 2, tint, paths: [[a, b]], thick: th, straight: true, g: 40, from, to: from + 1 });

const xSet = set('tx', () => {
  const out = [floor('tx-floor'), { id: 'tx-board', kind: 'slab', material: 'chalk', channel: 1, tint: '#8f8a80', pos: [0, 0, -0.2], size: [3.3, 3.3, 0.04], g: 120 }, { id: 'tx-frame', kind: 'tubes', material: 'root', channel: 1, paths: [[[-FR, -FR, -0.1], [FR, -FR, -0.1]], [[FR, -FR, -0.1], [FR, FR, -0.1]], [[FR, FR, -0.1], [-FR, FR, -0.1]], [[-FR, FR, -0.1], [-FR, -FR, -0.1]]], thick: 0.06, straight: true, g: 120 }];
  CASES.forEach((r, k) => {
    const [vK, hK] = KEEPS[k]; const tv = 0.012 + 0.03 * r.v; const th = 0.012 + 0.03 * r.h;
    const gv = r.gapIn === 'v' ? GAP : 0; const gh = r.gapIn === 'h' ? GAP : 0;
    out.push(half(`tx-v${k}a`, [0, FR, 0.04], [0, gv, 0.04], DARK, tv, k), half(`tx-v${k}b`, [0, -gv, 0.04], [0, -FR, 0.04], vK ? DARK : LIGHT, tv, k));
    out.push(half(`tx-h${k}a`, [-FR, 0, 0.08], [-gh, 0, 0.08], LIGHT, th, k), half(`tx-h${k}b`, [gh, 0, 0.08], [FR, 0, 0.08], hK ? LIGHT : DARK, th, k));
  });
  out.push({ id: 'tx-hand', kind: 'spheres', material: 'stone', channel: 3, tint: '#c8a080', radius: 0.12, points: [[1.0, 0.25, 0.3], [1.15, 0.28, 0.3], [1.3, 0.25, 0.3]], g: 30, from: 2, to: 3 });
  return out;
}, (l, end) => {
  const r = CASES[l < 19.0 ? 0 : l < 21.4 ? 1 : l < 23.8 ? 2 : 3];
  return [
    lab('vs', `vertical ${f2(r.v)} · horizontal ${f2(r.h)}`, [0, FR + 0.35, 0.2], { tone: 'gold', size: 'sm', alpha: win(l, 10.0, 10.6, 33.2, 33.6) }),
    lab('front', r.front ? `${r.front === 'h' ? 'horizontal' : 'vertical'} square in front` : 'neither in front: flat', [0, -FR - 0.35, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 33.2, 33.6) }),
    lab('kv', 'keeps its bands across the X', [0.75, FR - 0.3, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 9.2, 9.6) }),
    lab('kh', 'flips its bands', [FR - 0.3, -0.35, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 2.0, 2.6, 9.2, 9.6) }),
    lab('att', `hand: attention + ${ATT}`, [1.2, 0.6, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 21.8, 22.4, 23.4, 23.8) }),
    lab('brk', 'ropes overlap; painted squares are flat, depth is made by end gaps', [0, 2.55, 0], { tone: 'dim', size: 'xs', alpha: end(28.8) }),
    lab('tk', 'Takeichi, Shimojo and Watanabe split the displays between the eyes', [0, 2.2, 0], { tone: 'dim', size: 'xs', alpha: end(29.4) }),
  ];
});

// =============================================== attention and development =================================================
const DA = [-2.0, 0.4, 0]; const DB = [-1.0, 0.4, 0.05]; const DR = 0.9;
const rim = (c, r, skip = null) => { const pts = []; for (let j = 0; j <= 48; j++) { const a = (j / 48) * Math.PI * 2; const p = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2] + 0.06]; const cut = skip && Math.hypot(p[0] - skip[0], p[1] - skip[1]) < r; pts.push(cut ? null : p); } const runs = []; let cur = []; for (const p of pts) { if (p) cur.push(p); else if (cur.length) { runs.push(cur); cur = []; } } if (cur.length) runs.push(cur); return runs.filter((r2) => r2.length > 1); };
const CHECK = Array.from({ length: 16 }, (_, i) => i);

const attSet = set('ad', (l) => [
  floor('ad-floor'),
  ...chalkBoard('ad-board', [-1.5, 0.4, -0.12], [3.0, 2.0]),
  ...chalkBoard('ad-chboard', [2.23, 0.13, -0.1], [2.0, 1.9], { from: 2 }),
  { id: 'ad-diskA', kind: 'disc', material: 'wax', channel: 1, tint: win(l, 10.0, 11.4) > 0.5 ? '#7a8fa6' : '#a9bccf', pos: DA, radius: DR, thick: 0.04, g: 120 },
  { id: 'ad-diskB', kind: 'disc', material: 'wax', channel: 1, tint: '#d0c4a8', pos: [DB[0], DB[1], DB[2] - 0.08], radius: DR, thick: 0.04, g: 120 },
  { id: 'ad-rimA', kind: 'tubes', material: 'thread', channel: 2, paths: rim(DA, DR), thick: 0.045, g: 80 },
  { id: 'ad-rimB0', kind: 'tubes', material: 'thread', channel: 2, paths: rim(DB, DR), thick: 0.02, g: 60, to: 1 },
  { id: 'ad-rimB1', kind: 'tubes', material: 'thread', channel: 2, paths: rim(DB, DR, [DA[0] + 0.15, DA[1]]).length ? rim(DB, DR, [DA[0] + 0.15, DA[1]]) : rim(DB, DR), thick: 0.02, g: 60, from: 1 },
  // the room of checkers (shot 2)
  ...CHECK.map((i) => ({ id: `ad-ch${i}`, kind: 'slab', material: 'stone', channel: 3, tint: (i + Math.floor(i / 4)) % 2 ? '#1c1c20' : '#e8e2d6', pos: [1.6 + (i % 4) * 0.42, -0.5 + Math.floor(i / 4) * 0.42, 0], size: [0.42, 0.42, 0.04], g: 10, from: 2 })),
  ...standSlate('ad-mma', [2.25, 1.85, -0.3], ['minimal anatomies:', 'add what new data need'], { h: 0.2, gap: 1.55, from: 2 }),
], (l, end) => [
  lab('att', 'attended: a stronger rim', [DA[0] - 0.3, DA[1] + DR + 0.3, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 1.6, 2.2, 18.2, 18.6) }),
  lab('gap', 'the other rim breaks at the crossings', [DB[0] + 0.6, DB[1] - DR - 0.3, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 13.8, 14.2) }),
  lab('dark', 'darker colour flows in: nearer and darker', [DA[0], DA[1] - DR - 0.3, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 10.6, 11.2, 13.8, 14.2) }),
  lab('q', 'a counterfactual, not an experiment', [2.25, -0.95, 0.3], { tone: 'ember', size: 'xs', alpha: end(19.2) }),
  lab('brk', 'a knot holds after the pull; attention\'s boost lasts while attention does', [0, 2.6, 0], { tone: 'dim', size: 'xs', alpha: win(l, 6.4, 7.0, 9.2, 9.6) }),
]);

const SETS = Object.freeze({ 'v2-v4': v2Set, 'transparency-x': xSet, 'attention-development': attSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
