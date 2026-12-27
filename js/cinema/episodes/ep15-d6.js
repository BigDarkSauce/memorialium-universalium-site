/**
 * Episode 15, deep dive 6: "Looms, hourglasses and two instruments" (plan s5.dv17; docs/rebuild/geb-study/coverage/s5.json).
 * It branches from the thesis scene and goes through the versions of the Church–Turing thesis Chapter XVII builds: two looms
 * weave the same cloth of four questions about the numbers 1 to 20 by two different methods (evidence, not proof); the
 * versions stand on a ladder by what they claim; a lightning calculator slows as the digits grow (steps counted for the
 * schoolbook and for a cleverer method, against an oracle's flat line); a music box and a water organ play one score, the
 * series for log π, from different insides. Every number is computed in js/core/geb/church-cinema.js. Built with ep15-kit.js.
 */
import { solidity } from '../../core/cinema/bodies.js';
import { PREDICATES, byTrial, byTable, schoolSteps, karatsubaSteps, LADDER, logScore } from '../../core/geb/church-cinema.js';
import { makeDive, FRONT, fade, textProp, part, P, L } from './ep15-kit.js';
import { withModels } from '../dive-kit.js';
import { SCENES as MORE, MODELS, PROOFS as MORE_PROOFS } from './ep15-d6-more.js';
import { leg, legs, floated, phonedScenes } from './ep15-stand-k.js';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];
const DARK = '#2c2824';

// ---- scene 1: two looms --------------------------------------------------------------------------------------------------
const NUMS = Array.from({ length: 20 }, (_, i) => i + 1);
const TABLES = Object.fromEntries(PREDICATES.map((p) => [p, byTable(p, 20)]));
const CLOTH = (side) => ({ x0: side < 0 ? -4.4 : 0.55, y0: 1.6, dx: 0.19, dy: 0.62 });
const cell = (side, r, n) => { const c = CLOTH(side); return [c.x0 + (n - 1) * c.dx, c.y0 - r * c.dy, 0.1]; };
const woven = (local) => Math.max(0, Math.min(20, Math.floor((local - 3.6) * 2.4)));
const looms = {
  id: 'looms', dur: 28, title: 'Two looms, one cloth',
  beats: [
    { at: 0.4, say: 'Tautological version: mathematics seems to use a few operations, looped over and over.' },
    { at: 5.8, say: 'Standard version: any sure, finite way of sorting numbers is a terminating program.' },
    { at: 11.2, say: 'Trial division and a sieve weave the same cloth, number 1 to 20.' },
    { at: 16.6, say: 'Agreement is evidence, not proof: what humans can do is not defined.' },
    { at: 22.0, say: 'One mismatch would refute it. None has ever been found.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.8, 0, 10, [0, 0.4, 0]) }, { at: 28, ...FRONT(10.0, 1.1, 0.5, 10, [0, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const w = woven(local); const out = [];
    for (const side of [-1, 1]) {
      const c = CLOTH(side); const val = (p, n) => (side < 0 ? byTrial(p, n) : TABLES[p][n]);
      out.push({ id: `warp${side}`, kind: 'tubes', material: 'thread', channel: 1, solid: s, straight: true, thick: 0.012, paths: NUMS.filter((n) => n % 2).map((n) => [[c.x0 + (n - 1) * c.dx, c.y0 + 0.45, -0.05], [c.x0 + (n - 1) * c.dx, c.y0 - 3 * c.dy - 0.45, -0.05]]), grains: 300 });
      out.push({ id: `beam${side}`, kind: 'bar', material: 'brass', channel: 2, solid: s, a: [c.x0 - 0.3, c.y0 + 0.5, 0], b: [c.x0 + 19 * c.dx + 0.3, c.y0 + 0.5, 0], thick: 0.06, grains: 120 });
      out.push({ id: `beamb${side}`, kind: 'bar', material: 'brass', channel: 2, solid: s, a: [c.x0 - 0.3, c.y0 - 3 * c.dy - 0.5, 0], b: [c.x0 + 19 * c.dx + 0.3, c.y0 - 3 * c.dy - 0.5, 0], thick: 0.06, grains: 120 });
      const pts = (v) => PREDICATES.flatMap((p, r) => NUMS.filter((n) => n <= Math.max(1, w) && val(p, n) === v).map((n) => cell(side, r, n)));
      out.push({ id: `on${side}`, kind: 'spheres', material: 'gold', channel: 3, solid: s * (w ? 1 : 0), radius: 0.08, points: pts(1).length ? pts(1) : [[0, -9, 0]], grains: 300 });
      out.push({ id: `off${side}`, kind: 'spheres', material: 'stone', channel: 3, solid: s * (w ? 1 : 0), radius: 0.07, points: pts(0).length ? pts(0) : [[0, -9, 0]], grains: 300 });
      const frame = { channel: 2, solid: s }; const lr = side < 0 ? 'L' : 'R'; const outer = side < 0 ? c.x0 - 0.37 : c.x0 + 19 * c.dx + 0.37;
      out.push(leg(`looms-frame${lr}-upright`, [outer, c.y0 + 0.56, 0], frame), leg(`looms-frame${lr}-leg`, [side < 0 ? -2.0 : 2.2, c.y0 - 3 * c.dy - 0.57, 0], frame));
    }
    return out;
  },
  labels(local) {
    const a = fade(local, 3.2, 3.8, this.dur - 0.8, this.dur); const agree = PREDICATES.every((p) => NUMS.every((n) => byTrial(p, n) === TABLES[p][n]));
    return [
      L('tl', 'trials, one number at a time', [-2.6, 2.55, 0], { tone: 'thread', size: 'xs', alpha: a }),
      L('tr', 'a table built first (a sieve)', [2.4, 2.55, 0], { tone: 'thread', size: 'xs', alpha: a }),
      ...PREDICATES.map((p, r) => L(`p${r}`, p, [-0.3, CLOTH(-1).y0 - r * CLOTH(-1).dy, 0.2], { tone: 'sand', size: 'xs', alpha: a })),
      L('match', `${woven(local) * 4} of 80 squares woven: ${agree ? 'they match, square for square' : 'a mismatch'}`, [0, -1.6, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 2: the ladder of versions ----------------------------------------------------------------------------------------
const RUNG = (i) => [-1.0, -1.55 + i * 0.78, 0];
const SCOPE = ['taught methods', 'mathematics', 'answers', 'steps', 'brain processes', 'all of mind'];
const ladder = {
  id: 'ladder', dur: 26, title: 'A ladder of versions',
  beats: [
    { at: 0.4, say: 'Public-processes version: only methods you can teach in words. Private ones stay open.' },
    { at: 6.0, say: 'Odd: a method that works for sure, yet can never be taught.' },
    { at: 11.2, say: 'The versions form a ladder: answers only, then matching steps, then all of mind.' },
    { at: 16.8, say: 'Soulists and Roszak stand off the ladder: they deny rather than strengthen.' },
    { at: 21.6, say: 'The chapter ends on the AI version; the rest are there to be weighed.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 1.0, 0, 9.6, [0, 0.6, 0]) }, { at: 26, ...FRONT(10.0, 1.6, 0.8, 9.6, [0, 0.8, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4);
    return [
      ...[-1, 1].map((d) => ({ id: `rail${d}`, kind: 'bar', material: 'brass', channel: 1, solid: s, a: X(RUNG(0), d * 1.7, -0.5, -0.1), b: X(RUNG(LADDER.length - 1), d * 1.7, 0.5, -0.1), thick: 0.07, grains: 200 })),
      ...LADDER.map((v, i) => ({ id: `plate${i}`, kind: 'slab', material: 'gold', channel: 2, solid: s * fade(local, 2.6 + i * 0.4, 3.2 + i * 0.4), pos: RUNG(i), size: [3.2, 0.5, 0.12], grains: 140 })),
      ...LADDER.map((v, i) => textProp(`name${i}`, v.name, X(RUNG(i), 0, 0, 0.2), { height: 0.28, font: 'serif', material: 'iron', channel: 3, solid: s * fade(local, 2.8 + i * 0.4, 3.4 + i * 0.4) })),
      ...['soulists', 'Roszak'].map((n, i) => ({ id: `off${i}`, kind: 'slab', material: 'stone', channel: 1, solid: s * fade(local, 16.6, 17.4), pos: [3.6, 0.6 - i * 0.9, -0.3], size: [2.2, 0.5, 0.12], rot: [0, 0, 0.12 - i * 0.24], grains: 120 })),
      ...[[4.3, 0.75], [2.9, -0.12]].map(([x, y], i) => leg(`ladder-off${i}-post`, [x, y, -0.392], { channel: 1, solid: s * fade(local, 16.6, 17.4) })),
      ...['soulists', 'Roszak'].map((n, i) => textProp(`offn${i}`, n, [3.6, 0.6 - i * 0.9, -0.08], { height: 0.28, font: 'serif', material: 'chalk', channel: 3, solid: s * fade(local, 16.8, 17.6), rot: [0, 0, 0.12 - i * 0.24] })),
    ];
  },
  labels(local) {
    return LADDER.map((v, i) => L(`sc${i}`, `+ ${SCOPE[i]}`, X(RUNG(i), 2.45, 0, 0.2), { tone: i === 0 ? 'ember' : 'gold', size: 'xs', alpha: fade(local, 11.4 + i * 0.4, 12.0 + i * 0.4, this.dur - 0.8, this.dur) }));
  },
};

// ---- scene 3: a calculator slows -----------------------------------------------------------------------------------------
const CH = { x0: -3.6, y0: -1.6, w: 5.6, h: 3.4, n: 16 };
const px = (n) => CH.x0 + (n / CH.n) * CH.w; const py = (v) => CH.y0 + (v / schoolSteps(CH.n)) * CH.h;
const GLASS = { x: 3.4, top: 0.9, bottom: -0.6, R: 0.5 };
const PEBBLES = Array.from({ length: 30 }, (_, i) => [2.4 + 2.0 * ((i * 0.618) % 1), -1.75 + 0.18 * ((i * 7) % 3), 0.8 + 0.9 * ((i * 0.381) % 1)]);
const shownTo = (local) => Math.max(1, Math.min(CH.n, Math.floor((local - 16.4) * 2.2) + 1));
const hourglasses = {
  id: 'hourglasses', dur: 28, title: 'A calculator slows',
  beats: [
    { at: 0.4, say: 'Dase, 1824 to 1861: he multiplied two hundred-digit numbers in his head.' },
    { at: 5.8, say: 'He could tell about thirty things at a glance; most of us, six.' },
    { at: 11.2, say: 'Lightning calculators race through steps, like an athlete, not by a flash.' },
    { at: 16.6, say: 'The clue: bigger numbers take longer. An oracle would not slow down.' },
    { at: 22.0, say: 'Plot steps against digits: the schoolbook grows as the square; cleverer methods, slower.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.6, 0, 10.2, [0, 0.1, 0]) }, { at: 28, ...FRONT(10.0, 0.9, -0.6, 10.2, [0, 0.1, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const m = shownTo(local); const ns = Array.from({ length: m }, (_, i) => i + 1);
    return [
      ...[
        { id: 'xaxis', kind: 'bar', material: 'brass', channel: 1, solid: s, a: [CH.x0, CH.y0, 0], b: [CH.x0 + CH.w + 0.2, CH.y0, 0], thick: 0.03, grains: 160 },
        { id: 'yaxis', kind: 'bar', material: 'brass', channel: 1, solid: s, a: [CH.x0, CH.y0, 0], b: [CH.x0, CH.y0 + CH.h + 0.2, 0], thick: 0.03, grains: 140 },
        { id: 'oracle', kind: 'bar', material: 'iron', channel: 1, solid: s * fade(local, 16.6, 17.4), a: [CH.x0, py(1), 0.05], b: [CH.x0 + CH.w, py(1), 0.05], thick: 0.02, grains: 80 },
        { id: 'school', kind: 'spheres', material: 'glass', channel: 2, solid: s * fade(local, 16.4, 17.0), radius: 0.07, points: ns.map((n) => [px(n), py(schoolSteps(n)), 0.1]), grains: 200 },
        { id: 'clever', kind: 'spheres', material: 'gold', channel: 2, solid: s * fade(local, 22.0, 22.6), radius: 0.06, points: ns.map((n) => [px(n), py(karatsubaSteps(n)), 0.12]), grains: 150 },
      ].map((p) => floated(p, 'a graph of steps against digits, drawn in the air')),
      leg('hourglasses-glass-stand', [GLASS.x, GLASS.bottom - GLASS.R - 0.005, 0], { channel: 1, solid: s * 0.85 }),
      ...['t', 'b'].map((k) => ({ id: `bulb${k}`, kind: 'lens', material: 'glass', channel: 1, solid: s * 0.85, pos: [GLASS.x, k === 't' ? GLASS.top : GLASS.bottom, 0], radius: GLASS.R, thick: GLASS.R, grains: 200 })),
      { id: 'neck', kind: 'bar', material: 'glass', channel: 1, solid: s * 0.85, a: [GLASS.x, GLASS.bottom + GLASS.R - 0.05, 0], b: [GLASS.x, GLASS.top - GLASS.R + 0.05, 0], thick: 0.05, grains: 40 },
      { id: 'sandtop', kind: 'cloud', material: 'sand', grains: 260, at: (j, g) => { const y = GLASS.top - GLASS.R * 0.8 * g(1); const r = Math.sqrt(Math.max(0, GLASS.R * GLASS.R - (y - GLASS.top) ** 2)) * 0.85 * Math.sqrt(g(2)); const a = g(3) * 6.283; return [GLASS.x + r * Math.cos(a), y, r * Math.sin(a)]; } },
      { id: 'sandbot', kind: 'cloud', material: 'sand', grains: 260, at: (j, g) => { const y = GLASS.bottom - GLASS.R + GLASS.R * 0.7 * g(1); const r = Math.sqrt(Math.max(0, GLASS.R * GLASS.R - (y - GLASS.bottom) ** 2)) * 0.85 * Math.sqrt(g(2)); const a = g(3) * 6.283; return [GLASS.x + r * Math.cos(a), y, r * Math.sin(a)]; } },
      { id: 'pebbles', kind: 'spheres', material: 'stone', channel: 3, solid: s * fade(local, 5.6, 6.4, 10.8, 11.6), radius: 0.09, points: PEBBLES, grains: 200 },
    ];
  },
  labels(local) {
    const m = shownTo(local);
    return [
      L('dase', `100 × 100 digits by the schoolbook: ${schoolSteps(100).toLocaleString('en')} one-digit products`, [0, 2.55, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 1.0, 1.6, 5.4, 6.0) }),
      L('peb', '30 pebbles: about how many Dase could tell at a glance', [3.4, -2.2, 0.8], { tone: 'sand', size: 'xs', alpha: fade(local, 6.2, 6.8, 10.8, 11.4) }),
      L('x', 'digits →', [CH.x0 + CH.w, CH.y0 - 0.35, 0], { tone: 'dim', size: 'xs', alpha: fade(local, 16.6, 17.2, this.dur - 0.8, this.dur) }),
      L('sch', `schoolbook, ${m} digits: ${schoolSteps(m)} steps`, [px(m) - 0.6, py(schoolSteps(m)) + 0.35, 0.2], { tone: 'light', size: 'xs', alpha: fade(local, 17.0, 17.6, this.dur - 0.8, this.dur) }),
      L('kar', `splitting in halves: ${karatsubaSteps(m)} steps`, [px(m) - 0.2, py(karatsubaSteps(m)) + 0.3, 0.2], { tone: 'gold', size: 'xs', alpha: fade(local, 22.2, 22.8, this.dur - 0.8, this.dur) }),
      L('orc', 'an oracle: flat', [CH.x0 + 0.9, py(1) - 0.3, 0.2], { tone: 'dim', size: 'xs', alpha: fade(local, 17.2, 17.8, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 4: two instruments, one score ------------------------------------------------------------------------------------
const XPI = 3.141593; const SCORE = logScore(XPI, 'decimal'); const SCORE_B = logScore(XPI, 'binary');
const DRUM = { c: [-3.0, -0.9, 0.3], r: 0.5, len: 2.4 };
const ORGAN = [3.0, -1.3, 0.3];
const SCROLL = [0, 1.55, 0];
const lineAt = (local) => Math.max(0, Math.min(SCORE.steps.length - 1, Math.floor((local - 10.8) / 0.75)));
const instruments = {
  id: 'instruments', dur: 30, title: 'One score, two instruments',
  beats: [
    { at: 0.4, say: 'Isomorphism version: a sure method\'s steps mirror a program\'s, on some level.' },
    { at: 5.8, say: 'Not neurons and transistors: the match is at the level of arithmetic steps.' },
    { at: 11.2, say: 'A music box and a water organ play one score: log π\'s series.' },
    { at: 16.6, say: 'Inside, digits on pins, bits in jets. Above, the same steps, same values.' },
    { at: 22.0, say: 'Arithmetic is a clean maze, so its top level skims onto any hardware.' },
    { at: 26.6, say: 'If every sure human method has a program mirror, its limits are ours.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.8, 0, 10.4, [0, 0.3, 0]) }, { at: 30, ...FRONT(10.0, 1.2, 0.6, 10.4, [0, 0.3, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const turn = local * 1.4; const k = lineAt(local);
    const pins = Array.from({ length: 22 }, (_, q) => { const a = turn + q * 2.399; return [DRUM.c[0] - DRUM.len / 2 + 0.15 + ((q * 0.41) % (DRUM.len - 0.3)), DRUM.c[1] + DRUM.r * Math.cos(a), DRUM.c[2] + DRUM.r * Math.sin(a)]; }).filter((p) => p[2] > DRUM.c[2] - 0.1);
    const jets = Array.from({ length: 6 }, (_, j) => ({ id: `pipe${j}`, kind: 'bar', material: 'brass', channel: 2, solid: s, a: X(ORGAN, -1.0 + j * 0.4, 0.3, 0), b: X(ORGAN, -1.0 + j * 0.4, 0.9 + 0.25 * (j % 3) + 0.15 * Math.sin(local * 3 + j), 0), thick: 0.08, grains: 60 }));
    const window = SCORE.steps.slice(Math.max(0, k - 2), k + 1);
    return [
      { id: 'drum', kind: 'disc', material: 'brass', channel: 2, solid: s, pos: DRUM.c, radius: DRUM.r, thick: DRUM.len, rot: [0, Math.PI / 2, 0], grains: 500 },
      { id: 'pins', kind: 'spheres', material: 'brass', channel: 2, solid: s, radius: 0.045, points: pins, grains: 80 },
      { id: 'box', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: X(DRUM.c, 0, -0.7, 0), size: [DRUM.len + 0.6, 0.28, 1.6], grains: 300 },
      { id: 'pool', kind: 'water', material: 'water', channel: 1, solid: s, pos: X(ORGAN, 0, 0, 0), radius: 1.4, ripple: [0, 0.3, (local % 1.5), 1], grains: 300 },
      ...jets,
      ...jets.map((p, j) => leg(`instruments-organ-rod${j}`, [p.a[0], p.a[1] - 0.005, p.a[2]], p)),
      ...legs('instruments-box-foot', [[-4.3, -0.4], [-1.7, -0.4], [-4.3, 1.0], [-1.7, 1.0]].map(([x, z]) => [x, DRUM.c[1] - 0.845, z]), { channel: 1, solid: s }),
      ...legs('instruments-scroll-post', [[-1.2, 1.3, -0.07], [1.2, 1.3, -0.07]], { channel: 1, solid: s }),
      { id: 'scroll', kind: 'slab', material: 'chalk', channel: 1, solid: s, pos: SCROLL, size: [6.4, 1.9, 0.08], tint: DARK, grains: 500 },
      ...window.map((t, i) => textProp(`sc-${k - window.length + 1 + i}`, t, X(SCROLL, 0, 0.55 - i * 0.55, 0.14), { height: 0.34, material: i === window.length - 1 ? 'gold' : 'chalk', channel: 3, solid: s * fade(local, 10.8 + (k - window.length + 1 + i) * 0.75, 11.2 + (k - window.length + 1 + i) * 0.75) })),
    ];
  },
  labels(local) {
    const k = lineAt(local); const same = SCORE.steps[k] === SCORE_B.steps[k];
    return [
      L('dec', 'decimal digits on pins', X(DRUM.c, 0, 0.85, 0.6), { tone: 'sand', size: 'xs', alpha: fade(local, 3.2, 3.8, this.dur - 0.8, this.dur) }),
      L('bin', 'binary words in jets', X(ORGAN, 0, 1.75, 0.9), { tone: 'thread', size: 'xs', alpha: fade(local, 3.2, 3.8, this.dur - 0.8, this.dur) }),
      L('same', `step ${k + 1} of ${SCORE.steps.length}: ${same ? 'the same on both' : 'they differ'} · π taken to six places`, [0, 2.85, 0], { tone: same ? 'gold' : 'ember', size: 'xs', alpha: fade(local, 11.2, 11.8, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- rigor -------------------------------------------------------------------------------------------------------------------
const XS = Array.from({ length: 20 }, (_, i) => +(1.2 + i * 0.45).toFixed(2));
const PROOFS = {
  'halting.d6.cloth': P('four questions about every number from 1 to 20, answered by trials and by a table built first: the two cloths match square for square', () => {
    let cases = 0;
    for (const p of PREDICATES) for (const n of NUMS) { cases += 1; if (byTrial(p, n) !== TABLES[p][n]) return { ok: false, cases, fault: `${p} ${n}` }; }
    return { ok: true, cases };
  }),
  'halting.d6.ladder': P('each version on the ladder claims everything the one below claims, and more', () => {
    let cases = 0;
    for (let i = 0; i < LADDER.length; i += 1) for (let j = i + 1; j < LADDER.length; j += 1) {
      cases += 1; const lo = LADDER[i].claims; const hi = LADDER[j].claims;
      if (!lo.every((c) => hi.includes(c)) || hi.length <= lo.length) return { ok: false, cases, fault: `${LADDER[i].name} / ${LADDER[j].name}` };
    }
    return { ok: true, cases };
  }, { cases: 15, domain: 'every pair of the six versions on the ladder' }),
  'halting.d6.slowdown': P('the schoolbook takes n·n one-digit products for n digits and splitting takes fewer at 4, 8, 16, 32 and 64 digits; both grow with every doubling, unlike an oracle', () => {
    let cases = 0;
    for (let n = 1; n <= 64; n += 1) { cases += 1; if (schoolSteps(n) !== n * n || (n >= 4 && (n & (n - 1)) === 0 && karatsubaSteps(n) >= schoolSteps(n))) return { ok: false, cases, fault: `n=${n}` }; }
    for (let n = 1; n <= 32; n *= 2) { cases += 1; if (!(schoolSteps(2 * n) > schoolSteps(n) && karatsubaSteps(2 * n) > karatsubaSteps(n))) return { ok: false, cases, fault: `doubling ${n}` }; }
    return { ok: true, cases };
  }),
  'halting.d6.score': P('for twenty inputs the decimal device and the binary device play the same list of steps with the same values to ten places, and end on the logarithm', () => {
    let cases = 0;
    for (const x of [...XS, XPI]) {
      cases += 1; const a = logScore(x, 'decimal'); const b = logScore(x, 'binary');
      if (a.steps.join('|') !== b.steps.join('|') || Math.abs(a.value - Math.log(x)) > 1e-9) return { ok: false, cases, fault: `x=${x}` };
    }
    return { ok: true, cases };
  }),
};

const CAST = [
  part('the evidence for the thesis', 'loom', 'thread', 'looms', 'different methods of deciding reach the same answers', 'two looms built differently weave the same cloth', 'halting.d6.cloth',
    'matching cloths cannot prove the thesis; one mismatch would refute it'),
  part('steps that take time', 'hourglass', 'glass', 'hourglasses', 'more digits need more one-digit steps, by any method that works digit by digit', 'more sand takes longer through the same neck', 'halting.d6.slowdown',
    'the parabola is the schoolbook\'s only; a flat curve would not prove an oracle'),
  part('one score, two insides', 'music box', 'brass', 'instruments', 'the same arithmetic steps run on hardware with different insides', 'a pinned drum and a water organ playing one score', 'halting.d6.score',
    'nothing below the score is claimed to match; arithmetic is the clean case, a mind may not be'),
  part('the ladder of versions', 'clockwork', 'brass', 'ladder', 'each stronger version claims what the weaker does, and more', 'a brass ladder whose every rung rests on the ones below', 'halting.d6.ladder',
    'a ladder is built to bear weight; the versions are claims, and the strong ones may simply be false'),
];

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep15-stand-k.js phonedScenes)
const FRAMES = Object.freeze({ looms: [[0, [0.03, 0.15, -0.01], 10]], ladder: [[0, [-0.24, 0.4, 0.04], 9.1], [17.6, [0.24, 0.4, 0], 9.1]], tea: [[0, [-0.03, 1.3, -0.19], 9.79], [4.6, [0.02, -1.12, 0.13], 9.8], [8, [0.03, -0.29, 0.01], 9.8], [14.8, [0.07, -0.6, 0.12], 9.8]], hourglasses: [[0, [-0.02, 0.06, 0.03], 10.2]], glance: [[0, [0.02, 1.26, -0.11], 9.83], [4.6, [0, -0.1, -0.02], 9.8]], confounds: [[0, [0.02, 1.47, -0.04], 9.8], [4.7, [0.05, 0.42, 0.02], 9.8]], instruments: [[0, [-0.04, -0.09, 0.01], 10.4]], mirror: [[0, [-0.07, 1.47, -0.05], 10.03], [4.6, [-0.04, -1.19, 0.1], 10], [8, [-0.02, 0.03, 0.04], 7.15]] });
const DIVE = makeDive({
  id: 'ep15d6', title: 'Looms, hourglasses and two instruments',
  scenes: phonedScenes([looms, ladder, MORE[0], hourglasses, MORE[1], MORE[2], instruments, MORE[3]], FRAMES),
  credit: { text: 'Church–Turing thesis; Zacharias Dase; Karatsuba algorithm, Wikipedia, CC BY-SA 4.0', href: 'https://en.wikipedia.org/wiki/Church%E2%80%93Turing_thesis', note: 'A deep dive of episode 15. Captions are original; every cloth, count of steps and line of the score is computed (js/core/geb/church-cinema.js).' },
  cast: CAST, proofs: { ...PROOFS, ...MORE_PROOFS },
});
export const { PLAY, INDEX, CREDIT } = DIVE;
export const makeEpisode = (o) => withModels(DIVE.makeEpisode(o), MODELS);
const { CAST: CAST_OUT, PROOFS: PROOFS_OUT } = DIVE;
export { CAST_OUT as CAST, PROOFS_OUT as PROOFS, MODELS };
