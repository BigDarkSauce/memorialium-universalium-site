/**
 * Film gf24 (book gebf): its scenes as sets for the shared dive kit. Every lit lantern and pebble is a cell of a row computed by
 * js/core/gebf/gf24-cinema.js; every sprout is a cell of a Life generation computed by life.js; every number on a plaque, a lectern or
 * the slate comes from ./gf24-values.js.
 */
import { set, lab, win, floor, GROUND, clamp01, range, proof, inksFor, SLATE, txt, textWidth, plaque,
  LF, lanternFrame, lanterns, bracket, lanternX, TAP, SIGN_Y, raised, tapestry, pebbles, pebbleAt, boardFrame,
  BED, BED_BOX, bed, sprouts, squareAt, squareRing, ropeBox, onBed, DUNE, sandStrip, dune, looseSand } from './gf24-kit.js';
import { posted } from './gf23-sets.js';
import { T6, T5, T4, T3 } from './gf24-play.js';
import * as V from './gf24-values.js';

export const shotAt = (l, times = T6) => Math.max(0, times.filter((t) => l >= t).length - 1);
/** The slate: letters 0.15 high, so a phone frame 4.6 across shows them 12.7 px tall; lines of at most 34 letters stay inside 1440. */
export const slateAt = (id, lines, l, times, froms, lights) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, times, lights) });
/** The generation shown at local time l: `g0` at `t0`, one more every `dt` seconds, up to `max`. */
export const genAt = (l, t0, dt, max) => Math.max(0, Math.min(max, Math.floor((l - t0) / dt)));

/**
 * A lectern: a stone plaque on an iron post at the bed's back, tilted back by `tilt` so its face looks up at the camera (the bed is
 * seen from 47.7° above level); its letters lie on the face, turned with it.
 */
export const TILT = Math.atan(1.1);
export function lectern(id, x, words, o = {}) {
  const h = o.h ?? 0.18; const gap = h * 1.5; const w = Math.max(...words.map((s) => textWidth(s, h))) + 0.4 * h + 0.24; const H = words.length * gap + 0.18;
  const z = o.z ?? BED_BOX.z0 - 0.5; const y = o.y ?? GROUND + 0.45; const D = 0.06; const c = Math.cos(TILT); const s = Math.sin(TILT);
  const at = (dy, dz) => [x, y + dy * c + dz * s, z - dy * s + dz * c]; // the plate's local (0, dy, dz), turned by −tilt about x
  return [
    { id: `${id}-plate`, kind: 'slab', material: 'stone', channel: 1, tint: '#34312e', pos: [x, y, z], size: [w, H, D], rot: [-TILT, 0, 0], g: 40, float: 'a plaque fixed to the top of its post', ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) },
    { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [x, GROUND, at(0, -D / 2 - 0.03)[2]], b: at(0, -D / 2 - 0.03), thick: 0.03, g: 14 },
    ...words.map((t, i) => ({ ...txt(`${id}-w${i}`, t, at(((words.length - 1) / 2 - i) * gap, D / 2 + 0.07), { h, ink: (o.inks ?? [])[i] ?? 'chalk' }), rot: [-TILT, 0, 0], ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) })),
  ];
}

/** The rule card: a stone sign hung from the frame's top bar on two brass rods, above the rails. */
export function sign(id, words, inks) {
  const h = 0.16; const y = LF.ys[0] + 0.66; const z = LF.z + 0.1; const top = LF.ys[0] + 1.2;
  const plate = plaque(id, -2.5, words, { y, z, h, inks, float: 'a plaque fixed to the top of its post' });
  const half = plate[0].size[1] / 2;
  return [...plate, { id: `${id}-rods`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [-1, 1].map((k) => [[-2.5 + k * 1.2, y + half, z - 0.02], [-2.5 + k * 1.2, top, z - 0.02]]), thick: 0.015, g: 30, float: 'rods hung from the top bar' }];
}

// ================================================ lanterns ====================================================================
const pad = (s) => String(s).padStart(3, ' ');
export const CARD = Object.freeze({
  windows: `window ${V.WINDOWS.join(' ')}`,
  blank: `new    ${V.WINDOWS.map(() => pad('?')).join(' ').slice(1)}`,
  out: `new    ${V.OUT90.map(pad).join(' ').slice(1)}`,
  rule: `rule 90 = ${V.BITS90}`,
});
const LANTERN_LINES = ['8 windows: 2 × 2 × 2 = 2³', '256 rules: 2 ways, 8 times = 2⁸', `rule 90 = ${V.BITS90}`, `  = ${V.SUM90.join(' + ')}`, 'new = left XOR right',
  'mirror: lcr as rcl; swap 0 and 1', 'classes of 1, 2 and 4 rules:', `${V.CLASS_SIZES.join(' + ')} = ${V.CLASS_COUNT} classes`, '(our count of all 256)'];
/** The window the bracket reads during the sweep (lanterns 1..7 of a rail of nine). */
export const sweepAt = (l, t0 = 5.0, dt = 0.45) => Math.max(1, Math.min(7, 1 + Math.floor((l - t0) / dt)));
const lanternsSet = set('ln', (l) => { const k = shotAt(l); const sw = sweepAt(l);
  const row1 = V.RAIL_ROWS[1].map((c, i) => (k === 1 && i > sw ? 0 : c));
  const rails = k === 0 ? 1 : k <= 3 ? 2 : 3;
  return [
    floor('ln-floor'), ...lanternFrame('lnf', rails),
    ...lanterns('ln0', 0, V.RAIL_ROWS[0]),
    ...(rails >= 2 ? lanterns('ln1', 1, row1) : []),
    ...(rails >= 3 ? lanterns('ln2', 2, V.RAIL_ROWS[2]) : []),
    ...(k === 1 ? bracket('lnb', sw, 0) : k === 4 ? bracket('lnb', 2 + Math.min(4, Math.floor(clamp01((l - 17.4) / 2.4) * 4)), 1) : []),
    ...(k >= 2 ? sign('lnc', [CARD.windows, k === 2 ? CARD.blank : CARD.out, ...(k >= 4 ? [CARD.rule] : [])], ['chalk', 'gold', 'gold']) : []),
    ...slateAt('ln', LANTERN_LINES, l, T6, [1, 2, 4, 4, 4, 5, 5, 5, 5], [1, 2, 4, 4, 4, 5, 5, 5, 5]),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('tn', 'tonight', [-3.6, LF.ys[0] + 0.12, LF.z + 0.1], { tone: 'light', size: 'xs', alpha: k === 0 ? 1 : 0 }),
  lab('nx', 'the next night', [-3.6, LF.ys[1] + 0.12, LF.z + 0.1], { tone: 'light', size: 'xs', alpha: k >= 1 && k <= 3 ? 1 : 0 }),
  lab('wn', 'window of three', [lanternX(sweepAt(l)), LF.ys[0] + 0.2, LF.z + 0.2], { tone: 'gold', size: 'xs', alpha: k === 1 ? 1 : 0 }),
  lab('brk', 'a lantern is only on or off; the glow is just drawing', [-2.5, LF.ys[0] + 0.12, LF.z + 0.15], { tone: 'ember', size: 'xs', alpha: k === 4 ? 1 : 0 }),
]; });

// ================================================ pascal ======================================================================
const ODD4 = V.ROW4.map((c, j) => (c % 2 ? j : -1)).filter((j) => j >= 0);
const PASCAL_LINES = ['row 0: C(0,0) = 1, odd: lit', 'row n+1, cell j = XOR of cells', '  j−1 and j of row n', '= C(n,j−1) + C(n,j) mod 2', '= C(n+1,j) mod 2 (Pascal)',
  '(1+x)² = 1 + 2x + x² ≡ 1 + x²', 'n = Σ2ᵃ: (1+x)ⁿ ≡ Π(1 + x^(2ᵃ))', 'x^j odd iff j\'s 1s among n\'s:', '  2^s such j, s = 1s in n'];
const pascalSet = set('pa', (l) => { const k = shotAt(l); const upTo = k === 0 ? Math.min(16, Math.max(0, Math.floor((l - 0.9) / 0.18))) : 16;
  const y4 = pebbleAt(4, 0)[1];
  return [
    floor('pa-floor'), ...tapestry('pat'), ...pebbles('pap', V.R90, upTo),
    ...(k === 1 ? raised('pac', -2.45, [`rows 0-8:  ${V.COUNTS.slice(0, 9).join(' ')}`, `rows 9-16: ${V.COUNTS.slice(9).join(' ')}`], { y: SIGN_Y, z: TAP.z - 0.25, h: 0.17, inks: ['gold', 'gold'] }) : []),
    ...(k === 3 ? [boardFrame('par', TAP.x - 5 * TAP.p, y4 - 0.09, TAP.x + 5 * TAP.p, y4 + 0.09), ...raised('pab', -2.45, [`row 4: C = ${V.ROW4.join(' ')}`, `odd at j = ${ODD4.join(' and ')}: ${ODD4.length} lit`], { y: SIGN_Y, z: TAP.z - 0.25, h: 0.17, inks: ['gold', 'chalk'] })] : []),
    ...(k === 5 ? raised('pak', -2.45, [`rows 0-63: ${V.POW_OK} of 64 agree`, 'lit = 2^(1s in n)'], { y: SIGN_Y, z: TAP.z - 0.25, h: 0.17, inks: ['gold', 'chalk'] }) : []),
    ...slateAt('pa', PASCAL_LINES, l, T6, [2, 2, 2, 2, 2, 4, 4, 4, 4], [2, 2, 2, 2, 2, 4, 4, 4, 4]),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('tr', 'triangles made of smaller triangles', [TAP.x, TAP.y + TAP.h / 2 + 0.2, TAP.z], { tone: 'gold', size: 'xs', alpha: k === 0 ? win(l, 3.4, 3.8) : 0 }),
  lab('brk', 'a pebble per cell: no board holds every row', [TAP.x, TAP.y + TAP.h / 2 + 0.2, TAP.z], { tone: 'ember', size: 'xs', alpha: k >= 5 ? 1 : 0 }),
]; });

// ================================================ rule30 ======================================================================
const R30_LINES = ['rule 30 = 00011110', 'same start, same rows: no chance', `1s among 1000 centre cells: ${V.ONES1000}`, 'near half: random-looking, fixed'];
const midX = TAP.x; const topY = pebbleAt(0, 0)[1]; const botY = pebbleAt(16, 0)[1];
const rule30Set = set('rt', (l) => { const k = shotAt(l, T5); const cars = k >= 3;
  return [
    floor('rt-floor'), ...tapestry('rtt'),
    ...(cars ? pebbles('rtc', V.R184, 16, { tint: '#93a0ad', r: 0.05 }) : pebbles('rtp', V.R30, k === 0 ? Math.min(16, Math.max(0, Math.floor((l - 0.9) / 0.18))) : 16)),
    ...(k === 1 ? [boardFrame('rtm', midX - 0.08, botY - 0.08, midX + 0.08, topY + 0.08), ...raised('rtb', -2.45, ['centre column:', V.CENTRE30], { y: SIGN_Y, z: TAP.z - 0.25, h: 0.17, inks: ['chalk', 'gold'] })] : []),
    ...(k === 4 ? raised('rtk', -2.45, [`our road: ${V.CARS[0]} cars, all 17 nights`, `rings of 200: ${V.TRAFFIC.map((x) => `${x.carsBefore}→${x.carsAfter}`).join(', ')}`], { y: SIGN_Y, z: TAP.z - 0.25, h: 0.17, inks: ['gold', 'gold'] }) : []),
    ...slateAt('rt', R30_LINES, l, T5, [2, 2, 2, 2], [2, 2, 2, 2]),
  ];
}, (l) => { const k = shotAt(l, T5); return [
  lab('rd', 'a ring road: night under night, cars drift right', [TAP.x, TAP.y + TAP.h / 2 + 0.2, TAP.z], { tone: 'light', size: 'xs', alpha: k >= 3 ? 1 : 0 }),
]; });

// ================================================ garden ======================================================================
const BLOCK_AT = [3, 4]; const BLINK_AT = [10, 4]; const B2_AT = [6, 3]; const S3_AT = [6, 4];
export { BLOCK_AT, BLINK_AT, B2_AT, S3_AT };
const blinkRun = V.C.lifeRun(V.L.BLINKER, 2);
const S3_RUN = V.C.lifeRun(V.L.GLIDER, V.S3_DEAD, V.S3);
export const gardenGen = (l, k) => (k === 4 ? genAt(l, 17.0, 0.7, 4) : k === 5 ? genAt(l, 21.0, 0.5, V.S3_DEAD) : 0);
const gardenSet = set('gd', (l) => { const k = shotAt(l);
  const g = gardenGen(l, k); const ph = genAt(l, 12.8, 1.0, 99) % 2;
  return [
    floor('gd-floor'), ...bed('gdb'),
    ...(k === 0 ? [...sprouts('gdo', [[7, 5], [6, 4], [8, 6]]), ropeBox('gdn', 6, 4, 8, 6)] : []),
    ...(k === 1 ? lectern('gdr', -2.4, ['B3/S23:', 'born with exactly 3 live neighbours', 'survives with 2 or 3'], { inks: ['gold', 'chalk', 'chalk'] }) : []),
    ...(k >= 2 && k <= 3 ? sprouts('gdk', V.L.BLOCK, ...BLOCK_AT) : []),
    ...(k === 3 ? sprouts('gdl', blinkRun[ph], ...BLINK_AT) : []),
    ...(k === 4 ? [...sprouts('gdg', V.B2_RUN[g], ...B2_AT), ...lectern('gdp', -2.4, ['B23/S23:', `generation ${g}: ${V.B2_RUN[g].length} sprouts`], { inks: ['gold', 'chalk'] })] : []),
    ...(k === 5 ? [...sprouts('gds', S3_RUN[g], ...S3_AT), ...lectern('gdq', -2.4, ['B3/S3:', `generation ${g}: ${S3_RUN[g].length} sprouts`], { inks: ['gold', 'chalk'] })] : []),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('nb', 'eight neighbours', squareAt(7, 7, 0.1), { tone: 'gold', size: 'xs', alpha: k === 0 ? 1 : 0 }),
  lab('bk', 'block: still', squareAt(BLOCK_AT[0] + 0.5, BLOCK_AT[1] + 2.6, 0.1), { tone: 'gold', size: 'xs', alpha: k >= 2 && k <= 3 ? 1 : 0 }),
  lab('bl', 'blinker: period 2', squareAt(BLINK_AT[0] + 1, BLINK_AT[1] + 3.2, 0.1), { tone: 'gold', size: 'xs', alpha: k === 3 ? 1 : 0 }),
]; });

// ================================================ glider ======================================================================
export const GL_AT = [2, 1]; export const GL_MAX = 26;
export const GL_RUN = V.C.lifeRun(V.L.GLIDER, GL_MAX);
export const glGen = (l) => genAt(l, 1.4, 0.8, GL_MAX);
/** The watched square: on the glider's path, live in some generations and dead in others. */
export const WATCH = [8, 8];
const gliderSet = set('gl', (l) => { const k = shotAt(l); const g = glGen(l);
  return [
    floor('gl-floor'), ...bed('glb'), ...sprouts('glg', GL_RUN[g], ...GL_AT),
    ...(k === 1 ? lectern('glp', -2.4, [`generation ${g}: ${GL_RUN[g].length} sprouts`, `gen 0: ${V.cellsText(V.GLIDER_RUN[0])}`, `gen 4: ${V.cellsText(V.GLIDER_RUN[4])}`], { inks: ['gold', 'chalk', 'chalk'], h: 0.18 }) : []),
    ...(k === 2 ? lectern('glc', -2.4, ['1 square per 4 generations', '= c/4, c = 1 per generation'], { inks: ['gold', 'chalk'] }) : []),
    ...(k === 3 ? lectern('glr', -2.4, ['a square at t+1 reads squares', 'within 1 at t: so nothing', 'spreads faster than c'], { inks: ['chalk', 'chalk', 'gold'] }) : []),
    ...(k >= 4 ? [squareRing('glw', ...WATCH)] : []),
  ];
}, (l) => { const k = shotAt(l); const g = glGen(l); const on = GL_RUN[g].some(([x, y]) => x + GL_AT[0] === WATCH[0] && y + GL_AT[1] === WATCH[1]);
  return [
    lab('w', on ? 'this square: alive' : 'this square: empty', squareAt(WATCH[0] + 2.2, WATCH[1] + 0.6, 0.1), { tone: on ? 'gold' : 'light', size: 'xs', alpha: k >= 4 ? 1 : 0 }),
    lab('brk', 'the glider moves; nothing in it does', squareAt(8, -0.9, 0.1), { tone: 'ember', size: 'xs', alpha: k >= 5 ? 1 : 0 }),
  ]; });

// ================================================ hold (the patch) ============================================================
export const PATCH = Object.freeze({ x: 5, y: 3, n: 5 });
const holdSet = set('ho', () => [floor('ho-floor'), ...bed('hob'), ropeBox('hop', PATCH.x, PATCH.y, PATCH.x + 4, PATCH.y + 4), ...sprouts('hos', [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2]], PATCH.x, PATCH.y)],
  (l) => [lab('pt', 'the five-by-five patch', squareAt(PATCH.x + 2, PATCH.y + 5.6, 0.1), { tone: 'gold', size: 'xs', alpha: win(l, 0.8, 1.4) })]);

// ================================================ limits ======================================================================
const LIM_GLIDER_AT = [1, 1];
const LIMIT_WORDS = [
  ['Stated: Gosper\'s gun, 1970:', 'a glider every 30 generations'],
  ['Stated: gates and memory from', 'glider streams; Rendell built a', 'Turing machine in Life, 2000'],
  ['pattern p(M) shows a given shape', 'exactly when machine M halts:', 'a decider would decide halting'],
  ['inside a box of k squares:', 'at most 2^k states, so one', 'comes back, then all repeats'],
  ['Stated: Moore 1962, Myhill 1963;', 'first Garden of Eden: Banks, 1971'],
];
const limitsSet = set('lm', (l) => { const k = shotAt(l, T5); const g = genAt(l, 1.2, 0.8, 22);
  return [
    floor('lm-floor'), ...bed('lmb'), ...sprouts('lmg', GL_RUN[g], ...LIM_GLIDER_AT),
    ...(k === 3 ? [...sprouts('lmo', blinkRun[genAt(l, 12.4, 1.0, 99) % 2], 11, 6), ropeBox('lmx', 10, 5, 14, 9)] : []),
    ...lectern(`lmp${k}`, -2.4, LIMIT_WORDS[k], { inks: ['gold', 'chalk', 'chalk'] }),
  ];
}, (l) => { const k = shotAt(l, T5); return [
  lab('bx', 'a bounded box', squareAt(12, 10.0, 0.1), { tone: 'gold', size: 'xs', alpha: k === 3 ? 1 : 0 }),
]; });

// ================================================ levels =======================================================================
export const duneX = (l) => ({ small: -4.5 + 0.07 * Math.max(0, l - 8.4), big: -3.9 + 0.035 * Math.max(0, l - 8.4) });
export const LV_AT = [2, 0]; export const lvGen = (l) => genAt(l, 0.8, 1.4, 16);
const levelsSet = set('lv', (l) => { const k = shotAt(l); const g = lvGen(l); const d = duneX(l);
  return [
    floor('lv-floor'), ...bed('lvb'), sandStrip('lvs'), looseSand('lvl', DUNE.x0 + 0.1, DUNE.x1 - 0.1),
    dune('lvd0', d.small, 0, 0.8, 0.22), dune('lvd1', d.big, 1, 1.2, 0.42),
    ...sprouts('lvg', GL_RUN[g], ...LV_AT, { tint: k === 4 ? '#7fb04a' : undefined }),
    ...(k === 1 ? lectern('lvr', -0.9, ['B3/S23 names squares:', 'no glider, no speed'], { inks: ['chalk', 'gold'], z: BED_BOX.z0 - 0.3, y: GROUND + 0.62 }) : []),
    ...(k === 4 ? lectern('lvh', -0.9, ['B36/S23 (HighLife):', `same glider, period ${V.HIGH_SHIP.period},`, `moved (${V.HIGH_SHIP.dx}, ${V.HIGH_SHIP.dy})`], { inks: ['gold', 'chalk', 'chalk'], z: BED_BOX.z0 - 0.3, y: GROUND + 0.62 }) : []),
    ...(k === 5 ? lectern('lvm', -0.9, ['multiple realisability:', 'one kind, many makings', '(Putnam, 1967)'], { inks: ['gold', 'chalk', 'chalk'], z: BED_BOX.z0 - 0.3, y: GROUND + 0.62 }) : []),
  ];
}, (l) => { const k = shotAt(l); const d = duneX(l); return [
  lab('ds', 'small dune: faster', [d.small, GROUND + 0.45, DUNE.lanes[0]], { tone: 'gold', size: 'xs', alpha: k === 2 ? 1 : 0 }),
  lab('db', 'big dune: slower', [d.big, GROUND + 0.65, DUNE.lanes[1]], { tone: 'gold', size: 'xs', alpha: k === 2 ? 1 : 0 }),
  lab('dn', 'our picture of dunes, not measured speeds', [-3.9, GROUND + 1.0, DUNE.lanes[1]], { tone: 'light', size: 'xs', alpha: k >= 2 && k <= 3 ? 1 : 0 }),
  lab('brk', 'dunes lose matter, gliders are exact', squareAt(6, -0.7, 0.1), { tone: 'ember', size: 'xs', alpha: k === 3 ? 1 : 0 }),
]; });

// ================================================ coarse =======================================================================
const FINE_P = 0.062; const COARSE_P = 0.124; const FX = TAP.x - 1.1; const CX = TAP.x + 1.1; const PY = TAP.y + 0.55;
const fineAt = (t, i) => pebbleAt(t, i, FINE_P, FX, PY, TAP.mid);
const coarseAt = (t, i) => pebbleAt(t, i, COARSE_P, CX, PY, (V.L.coarse(V.R90, 2)[0].length - 1) / 2);
const kept = (rows) => rows.map((r, t) => r.map((c, i) => (t % 2 === 0 && (i - TAP.mid) % 2 === 0 ? c : 0)));
const unkept = (rows) => rows.map((r, t) => r.map((c, i) => (t % 2 === 0 && (i - TAP.mid) % 2 === 0 ? 0 : c)));
export const CRS90 = V.L.coarse(V.R90, 2); export const CRS30 = V.L.coarse(V.R30, 2);
/** Rule 30 run on its own for rows 0..8 (cells within the coarse rows' reach): where the kept cells disagree with it. */
export const SMALL30 = V.C.rows(30, 8, CRS30[0].length);
export const MISS30 = CRS30.reduce((s, r, t) => s + r.filter((c, i) => c !== SMALL30[t][i]).length, 0);
const COARSE_LINES = ['(a+b)² = a² + 2ab + b² ≡ a² + b²', '(1+x)²ⁿ = ((1+x)ⁿ)² ≡ (1+x²)ⁿ', 'so C(2n,2j) ≡ C(n,j), odd j: 0', 'row 2n, even cells = row n'];
const coarseSet = set('cs', (l) => { const k = shotAt(l); const r30 = k >= 4; const fine = r30 ? V.R30 : V.R90; const crs = r30 ? CRS30 : CRS90;
  return [
    floor('cs-floor'), ...tapestry('cst'),
    ...pebbles('csk', kept(fine), 16, { at: fineAt, r: 0.03 }), ...pebbles('csu', unkept(fine), 16, { at: fineAt, r: 0.022, tint: '#7d7466' }),
    ...(k >= 1 ? pebbles('csc', crs, 8, { at: coarseAt, r: 0.055 }) : []),
    ...(k === 3 || k === 4 ? raised(`csr${k >= 4 ? 30 : 90}`, -2.45, k >= 4 ? ['rule 30\'s kept cells, same ring:', `rule 30 itself errs ${V.ERR30}`] : ['a random ring of 256, 200 steps:', `coarse rule 90 errs ${V.ERR90}`], { y: SIGN_Y, z: TAP.z - 0.25, h: 0.17, inks: ['chalk', 'gold'] }) : []),
    ...(k === 5 ? raised('csb', -2.45, [`best of all 256 (rule ${V.BEST30.rule}): ${V.BEST30_ERR}`, 'a kept cell reads dropped ones'], { y: SIGN_Y, z: TAP.z - 0.25, h: 0.17, inks: ['gold', 'chalk'] }) : []),
    ...slateAt('cs', COARSE_LINES, l, T6, [2, 2, 2, 2], [2, 2, 2, 2]),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('fn', k >= 4 ? 'rule 30, fine' : 'rule 90, fine', [FX, TAP.y + TAP.h / 2 - 0.14, TAP.z + 0.1], { tone: 'light', size: 'xs' }),
  lab('cr', k >= 4 ? `${MISS30} differ from rule 30` : 'kept cells only', [CX, TAP.y + TAP.h / 2 - 0.14, TAP.z + 0.1], { tone: k >= 4 ? 'ember' : 'gold', size: 'xs', alpha: k >= 1 ? 1 : 0 }),
]; });

// ================================================ return =======================================================================
const returnSet = set('rn', (l) => { const k = shotAt(l, T4); const g = genAt(l, 0.6, 0.8, 18);
  return [
    floor('rn-floor'), ...bed('rnb'), ...sprouts('rng', GL_RUN[g], ...GL_AT),
    ...(k <= 2 ? lectern(`rnp${k}`, -2.4, [['Stated: gates from collisions;', 'Life is universal'], ['weak: derivable by running', 'the rules, yet surprising'], ['strong: underivable even in', 'principle: a claim, not shown']][k], { inks: ['gold', 'chalk'] }) : []),
  ];
}, () => []);

export const SETS1 = Object.freeze({ lanterns: lanternsSet, pascal: pascalSet, rule30: rule30Set, garden: gardenSet, glider: gliderSet, hold: holdSet, limits: limitsSet, levels: levelsSet, coarse: coarseSet, return: returnSet });
export { onBed, BED, TAP };
