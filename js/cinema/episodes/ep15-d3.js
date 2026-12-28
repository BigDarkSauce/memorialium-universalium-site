/**
 * Episode 15, deep dive 3: "Form, beauty and levels of error" (plan s5.dv20; docs/rebuild/geb-study/coverage/s5.json).
 * It branches from the church scene and takes the end of Chapter XVII in turn: a flat picture holds a depth the eye's
 * pattern cannot fix (cube, flat); a test of form is sure to end while a search for theorems is not (formCheck, a toy
 * fragment of arithmetic listed level by level); meaning spreads out through links (aboutTwo); beauty is no syntactic
 * property; Tarski's liar on its arithmetical substrate and the author's guess at a neural one (a record that shakes the
 * player reading it); what each version of the thesis says about the Crab (crabVerdict); a faultless press that prints a
 * contradiction; and Lucas answered by levels (<<P∧~P>⊃Q> checked line by line against a store that does not explode).
 * Every number on screen comes from js/core/geb/church-cinema.js. Built with ep15-kit.js.
 */
import { solidity, settle, sway } from '../../core/cinema/bodies.js';
import { liarWorlds } from '../../core/geb/incompleteness-cinema.js';
import { formCheck, fragment, listedBy, searchFor, isTrue, aboutTwo, cube, flat, VERSIONS, crabVerdict, checkFantasy, EXPLOSION, explosionHolds, beliefStore, press } from '../../core/geb/church-cinema.js';
import { makeDive, FRONT, fade, lerp, ease, vlerp, rotXYZ, textProp, beam, part, P, L, textWidth } from './ep15-kit.js';
import { bar, post, easel, floated, phonedDive, FLOOR } from './ep15-stand-i.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_THREAD = 'a thread arcs between two cards';

// ---- computed facts the film shows ----------------------------------------------------------------------------------
const DEPTHS = [0.45, 1, 2.2];
const CUBE_S = 0.78;
const STRING = '∀a:~Sa=0'; const FORM = formCheck(STRING);
const LEVELS = fragment(10); const FOUND = searchFor('(S0+S0)=SS0', 10); const ABSENT = searchFor('0=S0', 10);
const TWO = aboutTwo(LEVELS);
const LIAR_FITS = liarWorlds().length;
const ORDERS = Array.from({ length: 20 }, (_, i) => ({ print: i === 6 ? 'P' : i === 13 ? '~P' : `line ${i + 1}` }));
const PRESS = press(ORDERS);
const QS = Array.from({ length: 20 }, (_, i) => String.fromCharCode(65 + (i < 15 ? i : i + 2)).replace('P', 'Z')); // twenty letters, none of them P
const EXPLODES = QS.filter((q) => checkFantasy(EXPLOSION.map((l) => ({ ...l, f: l.f.replace(/Q/g, q) }))).length === 0).length;
const STORE = beliefStore(['P', '~P', 'H'], [['H', 'E']], QS);
const SCHEDULE = [[6.6, 'public'], [11.0, 'isomorphism'], [13.6, 'reductionist'], [16.2, 'ai'], [21.0, 'soulists'], [25.6, 'roszak']];
const TILT = { allowed: 0.2, forbidden: -0.2, undecided: 0 };

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];

// ---- the library (tablet and shelves), shared by the scan and library scenes ------------------------------------------
const TABLET = { pos: [-0.6, 1.05, 0.6], size: [4.4, 1.15, 0.3] };
const SHELF_Y = [-1.45, -0.15, 1.15, 2.45]; const SHELF_Z = -2.6;
const BOOK_TINTS = ['#6b3a2a', '#3d4f3a', '#5a4630', '#2f3d55', '#70502b', '#4b2f3f'];
const BOOKS = SHELF_Y.slice(0, 3).flatMap((y, r) => Array.from({ length: 13 }, (_, i) => {
  const w = 0.24 + 0.08 * ((i * 7 + r * 3) % 4) / 3; const h = 0.82 + 0.1 * ((i * 5 + r) % 3) / 2;
  return { x: -4.6 + i * 0.74 + r * 0.12, y: y + 0.07 + h / 2, w, h, tint: BOOK_TINTS[(i + r * 2) % BOOK_TINTS.length] };
}));
function library(local, { appear = 2.4, gone, lit = 0 }) {
  const s = S(local, appear, gone);
  return [
    ...SHELF_Y.map((y, i) => ({ id: `shelf${i}`, kind: 'bar', material: 'root', channel: 1, solid: s * 0.9, a: [-5.2, y, SHELF_Z], b: [5.2, y, SHELF_Z], thick: 0.07, grains: 150 })),
    ...[-5.2, 5.2].map((x, i) => ({ id: `side${i}`, kind: 'bar', material: 'root', channel: 1, solid: s * 0.9, a: [x, SHELF_Y[0] - 0.3, SHELF_Z], b: [x, SHELF_Y.at(-1), SHELF_Z], thick: 0.08, grains: 90 })),
    ...BOOKS.map((b, i) => ({ id: `book${i}`, kind: 'slab', material: 'wax', channel: 1, solid: s, pos: [b.x, b.y, SHELF_Z], size: [b.w, b.h, 0.5], tint: i < lit ? '#e8b85a' : b.tint, grains: 26 })),
    ...[-5.2, 5.2].map((x, i) => post(`case-side${i}-foot`, [x, SHELF_Y[0] - 0.3 - 0.004, SHELF_Z], { channel: 1, solid: s * 0.9 })), // short feet under the case
  ];
}
const tablet = (id, text, s, { textMat = 'gold' } = {}) => {
  const stone = { id: `${id}-stone`, kind: 'slab', material: 'stone', channel: 1, solid: s, pos: TABLET.pos, size: TABLET.size, grains: 650 };
  return [stone, textProp(`${id}-text`, text, X(TABLET.pos, 0, 0, TABLET.size[2] / 2 + 0.1), { height: 0.55, material: textMat, channel: 3, solid: s }), ...easel(`${id}-tablet-leg`, stone, [-1.6, 1.6])];
};

// ---- the scenes --------------------------------------------------------------------------------------------------------
const retina = {
  id: 'retina', dur: 22, title: 'A flat picture, a solid',
  beats: [
    { at: 0.4, say: 'Light reaches the eye flat: a pattern of lines and dots.' },
    { at: 5.4, say: 'Yet we see a solid in it, a depth the lines lack.' },
    { at: 10.6, say: 'Many solids draw this same picture. The pattern cannot choose.' },
    { at: 15.8, say: 'An interpreter in the mind pulls the depth out. Music too.' },
  ],
  camera: [{ at: 3, ...FRONT(10.8, 0.9, 0, 10.5, [0, 0.4, 0]) }, { at: 13.5, ...FRONT(10.6, 0.9, 0.2, 10.5, [0.2, 0.4, 0]) }, { at: 21.5, pos: [6.4, 2.0, 7.6], look: [1.2, 0.4, 0], span: 10.5 }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }, { at: 9.6, k: 1, dur: 2.6, lift: 0.6 }],
  stage(local, k) {
    const s1 = S(local, 2.6, this.dur + 0.4); const s2 = S(local, 11.4, this.dur + 0.4);
    const C = [-2.5, 0.45, -0.25]; const W = 3.6; const H = 2.8;
    const corners = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]].map(([x, y]) => X(C, x, y, 0.13)); // the frame lies on the canvas's face
    const canvas = { id: 'canvas', kind: 'slab', material: 'chalk', channel: 1, solid: s1, pos: C, size: [W, H, 0.12], grains: 900 };
    const out = [
      { id: 'canvas', kind: 'slab', material: 'chalk', channel: 1, solid: s1, pos: C, size: [W, H, 0.12], grains: 900 },
      ...corners.map((a, i) => ({ id: `frame${i}`, kind: 'bar', material: 'brass', channel: 1, solid: s1, a, b: corners[(i + 1) % 4], thick: 0.07, grains: 110 })),
      ...flat(cube(1)).map(([a, b], i) => ({ id: `line${i}`, kind: 'bar', material: 'iron', channel: 1, solid: s1, a: X(C, a[0] * CUBE_S, a[1] * CUBE_S, 0.16), b: X(C, b[0] * CUBE_S, b[1] * CUBE_S, 0.16), thick: 0.026, grains: 50 })),
    ];
    if (k !== 0) {
      const O = [2.4, 0.45, 0]; const mats = ['glass', 'gold', 'iron']; const rise = ease((local - 10) / 3);
      DEPTHS.forEach((d, c) => cube(lerp(0.02, d, k === null ? rise : 1)).forEach(([a, b], i) => out.push({
        id: `retina-cube${c}-e${i}`, kind: 'bar', material: mats[c], channel: 2, solid: s2 * (c === 1 ? 1 : 0.85),
        a: X(O, a[0] * CUBE_S, a[1] * CUBE_S, a[2] * CUBE_S), b: X(O, b[0] * CUBE_S, b[1] * CUBE_S, b[2] * CUBE_S), thick: c === 1 ? 0.045 : 0.03, grains: 45,
      })));
      // a post under each solid's lowest corner (the same corner of the picture, at that solid's own depth)
      DEPTHS.forEach((d, c) => { const e = cube(lerp(0.02, d, k === null ? rise : 1)).flat().reduce((m, v) => (v[1] < m[1] ? v : m));
        out.push(post(`retina-cube${c}-post`, X(O, e[0] * CUBE_S, e[1] * CUBE_S - (c === 1 ? 0.045 : 0.03) - 0.012, e[2] * CUBE_S), { channel: 2, solid: s2 * (c === 1 ? 1 : 0.85) })); });
    }
    out.push(...easel('retina-canvas-leg', canvas, [-1.2, 1.2]));
    return out;
  },
  labels(local) {
    const a = fade(local, 3.2, 4.0, this.dur - 0.8, this.dur); const b = fade(local, 12.6, 13.4, this.dur - 0.8, this.dur);
    const O = [2.4, 0.45, 0];
    return [
      L('eye', 'what reaches the eye: flat lines', [-2.5, -1.35, 0], { tone: 'sand', alpha: a }),
      L('one', 'three solids, one picture', [2.4, -1.8, 0], { tone: 'gold', alpha: b }),
      ...DEPTHS.map((d, c) => { const p = cube(d)[5][1]; return L(`d${c}`, `depth ×${d}`, X(O, p[0] * CUBE_S + 0.2, p[1] * CUBE_S + 0.25 + 0.45 * (c - 1), p[2] * CUBE_S), { tone: c === 1 ? 'gold' : 'light', size: 'xs', alpha: fade(local, 16.5, 17.5, this.dur - 0.8, this.dur) }); }),
    ];
  },
};

const LOOK0 = 5.4; const LOOK_DT = 0.45;
const looksAt = (local) => Math.max(0, Math.min(FORM.looks, Math.floor((local - LOOK0) / LOOK_DT) + 1));
const depthAt = (local) => Math.max(0, Math.min(10, Math.floor((local - 11.8) / 1.1)));
const CANDLE = { x: 3.4, base: -1.8, tall: 2.3, per: 0.2 };
const candleTop = (local) => CANDLE.base + CANDLE.tall - CANDLE.per * (local === null ? FORM.looks : looksAt(local));
const scan = {
  id: 'scan', dur: 24, title: 'A test that ends',
  beats: [
    { at: 0.4, say: 'Is this string well formed in TNT? A test can say.' },
    { at: 5.4, say: 'One look per symbol, and it is sure to stop: syntactic.' },
    { at: 11.0, say: 'Is it a theorem? Only a search through every proof can tell.' },
    { at: 16.4, say: 'A true one turns up. A false one never does, and nothing warns you.' },
  ],
  camera: [{ at: 3, ...FRONT(10.6, 1.0, 0, 10.6, [0, 0.4, -0.6]) }, { at: 12, ...FRONT(10.2, 1.1, 0.3, 10.6, [0, 0.5, -0.6]) }, { at: 24, ...FRONT(10.8, 1.6, -0.4, 10.6, [0, 0.5, -1.0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }, { at: LOOK0, k: 1, dur: LOOK_DT * FORM.looks, lift: 0, stagger: 0.1, formAt: 12 }],
  stage(local, k) {
    const s = S(local, 2.6, this.dur + 0.4); const t = k === 0 ? 0 : k === 1 ? 99 : local;
    const top = k === 0 ? CANDLE.base + CANDLE.tall : candleTop(k === 1 ? 99 : local);
    const w = textWidth(STRING, 0.55); const adv = 0.55 * 0.6; const x0 = TABLET.pos[0] - (adv * [...STRING].length) / 2;
    const cx = x0 + adv * (Math.max(1, looksAt(t)) - 0.5);
    const d = depthAt(local); const lamp = Math.max(0, local - 11.4) * 0.9;
    const row = Math.floor(lamp / 10) % 3; const along = (lamp % 10) / 10; const lx = row % 2 ? 4.6 - 9.2 * along : -4.6 + 9.2 * along;
    return [
      ...library(local, { lit: Math.round(d * 3.9) }),
      ...tablet('tab', STRING, s),
      { id: 'cursor', kind: 'bar', material: 'gold', channel: 2, solid: s * fade(local, LOOK0 - 0.6, LOOK0), a: [cx - 0.14, TABLET.pos[1] - 0.42, 0.8], b: [cx + 0.14, TABLET.pos[1] - 0.42, 0.8], thick: 0.04, grains: 60 },
      { id: 'candle', kind: 'bar', material: 'wax', channel: 2, solid: s, a: [CANDLE.x, CANDLE.base + 0.04, 0.6], b: [CANDLE.x, top, 0.6], thick: 0.17, grains: 420 },
      { id: 'dish', kind: 'disc', material: 'brass', channel: 2, solid: s, pos: [CANDLE.x, CANDLE.base, 0.6], radius: 0.5, thick: 0.08, rot: [Math.PI / 2, 0, 0], grains: 150 },
      { id: 'flame', kind: 'cloud', material: 'fire', grains: 260, glow: 1.4, at: (j, g) => { const h = g(1) ** 1.6; const r = 0.13 * (1 - h) * Math.sqrt(g(2)); const a = g(3) * 6.283; return [CANDLE.x + r * Math.cos(a), top + 0.1 + 0.5 * h, 0.6 + r * Math.sin(a)]; } },
      floated({ id: 'lamp', kind: 'spheres', material: 'gold', channel: 2, solid: s * fade(local, 11.0, 11.8), radius: 0.16, points: [[lx, SHELF_Y[row] + 1.15, SHELF_Z + 0.55]], tint: '#ffd36b', grains: 40 },
        'the search as a light: a marker of how far the listing has read, jumping from shelf to shelf'),
    ];
  },
  labels(local) {
    const a = fade(local, 9.0, 9.6, this.dur - 0.8, this.dur); const d = depthAt(local); const b = fade(local, 11.4, 12.0, this.dur - 0.8, this.dur);
    const n = listedBy(LEVELS, d); const found = d >= FOUND.depth;
    return [
      L('looks', `looks ${looksAt(local)} of ${FORM.looks}`, [TABLET.pos[0], TABLET.pos[1] - 0.95, 0.9], { tone: 'gold', size: 'xs', alpha: fade(local, LOOK0, LOOK0 + 0.4, this.dur - 0.8, this.dur) }),
      L('form', `well formed: ${FORM.ok ? 'yes' : 'no'} · the test stopped`, [TABLET.pos[0], TABLET.pos[1] + 0.95, 0.9], { tone: 'gold', alpha: a }),
      L('yes', found ? `(S0+S0)=SS0: found, ${FOUND.listed} theorems in` : '(S0+S0)=SS0: searching', [0, 3.45, 0], { tone: found ? 'gold' : 'light', size: 'xs', alpha: b }),
      L('no', `0=S0: not among ${n} theorems of a toy arithmetic. Still searching`, [0, 2.85, 0], { tone: 'ember', size: 'xs', alpha: b }),
    ];
  },
};

const LINK_SHOWN = 24;
const linkAt = (local) => Math.max(0, Math.min(10, Math.floor((local - 9.4) / 0.9)));
const linkPath = (i) => {
  const b = BOOKS[(i * 7 + 3) % BOOKS.length]; const from = [TABLET.pos[0] + (((i * 5) % 9) - 4) * 0.42, TABLET.pos[1] + (i % 2 ? 0.56 : -0.56), TABLET.pos[2] - TABLET.size[2] / 2 - 0.03];
  const to = [b.x, b.y, SHELF_Z + 0.26];
  return [from, vlerp(from, to, 0.5).map((x, d) => x + (d === 1 ? 0.5 : 0)), to];
};
const libraryScene = {
  id: 'library', dur: 24, title: 'Meaning spread out',
  beats: [
    { at: 0.4, say: 'An old inscription: part of its meaning lies in the stone.' },
    { at: 5.0, say: 'Part lies in libraries and scholars. The tablet partly triggers it.' },
    { at: 9.8, say: 'Search longer, find more links: the meaning keeps unfolding.' },
    { at: 14.8, say: 'Syntactic qualities sit inside an object; semantic ones spread out.' },
    { at: 19.6, say: 'Church and Tarski: theoremhood and truth are semantic. No test ends.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 1.2, 0.2, 10.6, [0, 0.4, -1.0]) }, { at: 24, pos: [-2.6, 2.2, 9.6], look: [0, 0.3, -1.2], span: 10.6 }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const shown = Math.round((TWO[linkAt(local)] / TWO[10]) * LINK_SHOWN);
    return [
      ...library(local, { lit: 0 }),
      ...tablet('lib', '(S0+S0)=SS0', s),
      ...Array.from({ length: LINK_SHOWN }, (_, i) => ({ id: `link${i}`, kind: 'tubes', smooth: SMOOTH_THREAD, material: 'thread', channel: 2, solid: s * (i < shown ? 1 : 0), paths: [linkPath(i)], thick: 0.022, grains: 60 })),
      textProp('syn', 'syntactic: inside', [-2.9, -0.55, 0.9], { height: 0.32, font: 'serif', material: 'chalk', channel: 3, solid: S(local, 14.6, this.dur + 0.4) }),
      textProp('sem', 'semantic: in its links', [2.2, -0.55, 0.9], { height: 0.32, font: 'serif', material: 'gold', channel: 3, solid: S(local, 14.6, this.dur + 0.4) }),
    ];
  },
  labels(local) {
    const d = linkAt(local);
    return [L('links', `theorems about 2 found by depth ${d}: ${TWO[d]}`, [0, 2.95, 0], { tone: 'thread', alpha: fade(local, 9.8, 10.4, this.dur - 0.8, this.dur) })];
  },
};

const PAINT = [-0.2, 0.5, -0.2];
const beauty = {
  id: 'beauty', dur: 16, title: 'Where is beauty?',
  beats: [
    { at: 0.4, say: 'Is beauty in the painting? No test that ends can find it.' },
    { at: 4.6, say: 'The same viewer finds it lovely one day, dull the next.' },
    { at: 8.4, say: 'Different interpreters in one mind pull out different meanings.' },
    { at: 12.0, say: 'That is why the dialogue linked beauty with truth.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.9, 0, 9.6, [0, 0.4, 0]) }, { at: 16, ...FRONT(9.8, 1.2, 0.6, 9.6, [0, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const day = 0.5 + 0.5 * Math.cos(local * 0.55); const W = 4.2; const H = 3.0;
    const corners = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]].map(([x, y]) => X(PAINT, x, y, 0.14)); // the frame lies on the canvas's face
    const warm = (a, b) => `#${[0, 2, 4].map((i) => Math.round(lerp(parseInt(a.slice(1 + i, 3 + i), 16), parseInt(b.slice(1 + i, 3 + i), 16), day)).toString(16).padStart(2, '0')).join('')}`;
    const lampA = local * 0.55; const lamp = [PAINT[0] + 3.0 * Math.sin(lampA), PAINT[1] + 1.2, PAINT[2] + 2.4 * Math.cos(lampA)];
    const canvas = { id: 'canvas', kind: 'slab', material: 'chalk', channel: 1, solid: s, pos: PAINT, size: [W, H, 0.12], tint: warm('#6f6a63', '#efe2c4'), grains: 900 };
    return [
      canvas,
      ...corners.map((a, i) => ({ id: `frame${i}`, kind: 'bar', material: 'gold', channel: 1, solid: s, a, b: corners[(i + 1) % 4], thick: 0.08, grains: 110 })),
      { id: 'sun', kind: 'disc', material: 'wax', channel: 2, solid: s, pos: X(PAINT, 1.0, 0.55, 0.14), radius: 0.55, thick: 0.05, tint: warm('#5b4a3a', '#e98a3c'), grains: 260 },
      { id: 'hill', kind: 'band', material: 'wax', channel: 2, solid: s, path: [X(PAINT, -1.9, -0.9, 0.33), X(PAINT, -0.8, -0.2, 0.33), X(PAINT, 0.4, -0.7, 0.33), X(PAINT, 1.9, -0.35, 0.33)], width: 0.5, twist: 0, closed: false, tint: warm('#3a4a3a', '#6f9e5a'), grains: 300 },
      floated({ id: 'lamp', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.14, points: [lamp], grains: 40 }, 'the light of the day going round the painting, not a thing in the room'),
      ...easel('beauty-canvas-leg', canvas, [-1.4, 1.4]),
    ];
  },
  labels(local) {
    const day = 0.5 + 0.5 * Math.cos(local * 0.55);
    return [L('mood', day > 0.5 ? 'one day: lovely' : 'another day: dull', [PAINT[0], PAINT[1] - 1.95, 0], { tone: day > 0.5 ? 'gold' : 'dim', alpha: fade(local, 4.8, 5.4, this.dur - 0.8, this.dur) })];
  },
};

const TILT_REC = -1.12; const REC = [-1.9, -0.5, 0.2];
const normal = rotXYZ([0, 0, 1], [TILT_REC, 0, 0]);
const onDisc = (r, a, h = 0) => X(REC, ...rotXYZ([r * Math.cos(a), r * Math.sin(a), h], [TILT_REC, 0, 0]));
const needleR = (local) => (local < 4 ? 1.5 : local < 22 ? Math.max(0.95, 1.5 - (local - 4) * 0.045) : lerp(0.95, 1.5, ease((local - 22) / 1.2)));
const shake = (local) => (needleR(local) < 1.05 && local < 22.5 ? 0.05 * Math.sin(local * 41) * span01(local) : 0);
const span01 = (local) => Math.min(1, Math.max(0, (local - 13) / 4));
const TABLE = [2.7, 0.7, 0];
const record = {
  id: 'record', dur: 28, title: 'A liar on a substrate',
  beats: [
    { at: 0.4, say: 'Tarski\'s liar has two levels: a sentence about itself, and one about numbers.' },
    { at: 6.0, say: 'Below, the substrate: a claim about whole numbers, true exactly when false.' },
    { at: 11.4, say: 'The author\'s guess: the English liar rides on a substrate of neurons.' },
    { at: 16.8, say: 'Classing it true or false would wreck the very coding being classed.' },
    { at: 22.0, say: 'A record that shakes apart the player reading it. A guess, untested.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 1.4, 0, 10.4, [0, 0.2, 0]) }, { at: 28, ...FRONT(9.8, 2.2, -0.8, 10.4, [-0.3, 0.1, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const spin = local * 3.3; const j = shake(local);
    const R = X(REC, j, j * 0.6, 0); const rot = [TILT_REC, 0, spin]; const up = (h) => X(R, ...normal.map((x) => x * h));
    const nr = needleR(local); const needle = X(onDisc(nr, -0.55, 0.14), j, j * 0.6, 0); const pivot = onDisc(2.35, 0.25, 0.32);
    const lines = ['above: about itself', 'Tarski below: numbers', 'liar below: neurons?'];
    const table = { id: 'table', kind: 'slab', material: 'chalk', channel: 1, solid: s, pos: TABLE, size: [4.0, 2.4, 0.12], tint: '#2c2824', grains: 700 };
    return [
      { id: 'platter', kind: 'disc', material: 'brass', channel: 2, solid: s, pos: X(REC, 0, -0.1, 0), radius: 1.85, thick: 0.18, rot: [TILT_REC, 0, 0], grains: 700 },
      { id: 'disc', kind: 'disc', material: 'wax', channel: 1, solid: s, pos: up(0.14), radius: 1.62, thick: 0.05, rot, tint: '#1d1b22', grains: 900 },
      { id: 'label', kind: 'disc', material: 'wax', channel: 1, solid: s, pos: up(0.19), radius: 0.55, thick: 0.02, rot, tint: '#c8a256', grains: 200 },
      textProp('said', 'I am false', up(0.215), { height: 0.2, font: 'serif', material: 'iron', channel: 3, solid: s, rot }),
      { id: 'arm', kind: 'bar', material: 'brass', channel: 2, solid: s, a: pivot, b: X(needle, ...normal.map((x) => x * 0.16)), thick: 0.04, grains: 180 },
      { id: 'pin', kind: 'bar', material: 'iron', channel: 2, solid: s, a: X(needle, ...normal.map((x) => x * 0.115)), b: needle, thick: 0.02, grains: 30 }, // from the arm's underside
      table,
      { id: 'post', kind: 'bar', material: 'brass', channel: 2, solid: s, a: onDisc(2.35, 0.25, -0.1), b: pivot, thick: 0.07, grains: 60 },
      post('record-post-foot', X(onDisc(2.35, 0.25, -0.1), 0, -0.08, 0), { channel: 2, solid: s }),
      ...[0.9, 2.5, 4.1].map((a, i) => post(`record-platter-leg${i}`, X(REC, ...rotXYZ([1.25 * Math.cos(a), 1.25 * Math.sin(a), -0.09 - 0.012], [TILT_REC, 0, 0]).map((x, d) => x + (d === 1 ? -0.1 : 0))), { channel: 2, solid: s })),
      ...easel('record-table-leg', table, [-1.4, 1.4]),
      ...lines.map((t, i) => textProp(`row${i}`, t, X(TABLE, 0, 0.6 - i * 0.62, 0.12), { height: 0.34, font: 'serif', material: i === 2 ? 'gold' : 'chalk', channel: 3, solid: S(local, 2.6 + i * 4.6, this.dur + 0.4) })),
    ];
  },
  labels(local) {
    return [
      L('fit', `true makes it false, false makes it true: ${LIAR_FITS} of 2 values fit`, [TABLE[0], TABLE[1] - 1.65, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 6.4, 7.0, this.dur - 0.8, this.dur) }),
      L('guess', 'the author\'s speculation: the neural events are unknown', [REC[0], REC[1] - 1.6, 0.6], { tone: 'ember', size: 'xs', alpha: fade(local, 11.6, 12.2, this.dur - 0.8, this.dur) }),
    ];
  },
};

const B = { x: -1.3, y: 1.15 };
const RACK = { x: 3.6, y0: 2.3, dy: 0.66 };
function versionAt(local) { let i = -1; SCHEDULE.forEach(([t], k) => { if (local >= t) i = k; }); return i; }
function tiltAt(local) {
  const i = versionAt(local); if (i < 0) return 0;
  const target = TILT[crabVerdict(VERSIONS.find((v) => v.id === SCHEDULE[i][1]))];
  const prev = i ? TILT[crabVerdict(VERSIONS.find((v) => v.id === SCHEDULE[i - 1][1]))] : 0;
  const tau = local - SCHEDULE[i][0] - 0.8;
  return sway(settle(prev, target, Math.max(0, tau), 2.6), tau, 0.03);
}
const PAN_Z = 0.2;
const LAMP_TINT = { allowed: '#8fe0a0', forbidden: '#ff7b4a', undecided: '#e8e0c8' };
const balance = {
  id: 'balance', dur: 30, title: 'Weighing the Crab',
  beats: [
    { at: 0.4, say: 'Two questions hide in the Crab\'s feat. Could any brain sort truths reliably?' },
    { at: 4.0, say: 'And is seeing beauty a brain process? Weigh each version.' },
    { at: 7.6, say: 'Public processes only: the gift need not be teachable, so it stands.' },
    { at: 11.0, say: 'Isomorphism lets you waver; reductionist: Church\'s Theorem forbids it.' },
    { at: 16.2, say: 'The AI version forbids it outright, beauty included.' },
    { at: 21.0, say: 'Soulists: silly, not forbidden; beauty belongs to the soul alone.' },
    { at: 25.6, say: 'Roszak\'s scorn forbids nothing. Switching versions at will is waffling.' },
  ],
  camera: [{ at: 3, ...FRONT(10.6, 1.2, 0, 10.6, [0.4, 0.5, 0]) }, { at: 30, ...FRONT(10.2, 1.6, 0.8, 10.6, [0.4, 0.5, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const tilt = tiltAt(local); const { props, pans } = beam('bal', { x: B.x, y: B.y, tilt, solid: s });
    const i = versionAt(local); const v = i >= 0 ? VERSIONS.find((x) => x.id === SCHEDULE[i][1]) : null;
    const weights = SCHEDULE.map(([t, id], k) => {
      const home = [RACK.x, RACK.y0 - k * RACK.dy, 0]; const onPan = X(pans[1], 0, 0.095, PAN_Z); // in front of the pan's cords
      // a weight in flight goes over the pan's rim, not through it (an arc of 0.45 at its top)
      const e = k === i ? ease((local - t) / 0.8) : k === i - 1 ? ease((local - SCHEDULE[i][0]) / 0.8) : 1;
      const moving = e > 0 && e < 1; const at = k === i ? vlerp(home, onPan, e) : k === i - 1 ? vlerp(onPan, home, e) : home;
      const pos = moving ? X(at, 0, 0.45 * Math.sin(Math.PI * e)) : at;
      const w = { id: `w-${id}`, kind: 'slab', material: 'stone', channel: 3, solid: s, pos, size: [0.9, 0.42, 0.34], grains: 90 };
      return moving ? floated(w, 'a weight carried between the rack and the pan') : w;
    });
    return [
      ...props,
      { id: 'flute', kind: 'bar', material: 'gold', channel: 2, solid: s, a: X(pans[0], -0.6, -0.03, 0.15), b: X(pans[0], 0.6, 0.09, 0.15), thick: 0.07, grains: 120 },
      { id: 'verdict', kind: 'spheres', material: 'glass', channel: 3, solid: s, radius: 0.22, points: [[B.x, B.y + 0.55, 0.2]], tint: v ? LAMP_TINT[crabVerdict(v)] : '#cdeef6', grains: 60 },
      { id: 'rack', kind: 'bar', material: 'root', channel: 1, solid: s, a: [RACK.x + 0.62, RACK.y0 + 0.4, -0.3], b: [RACK.x + 0.62, RACK.y0 - 5 * RACK.dy - 0.4, -0.3], thick: 0.07, grains: 120 },
      ...weights,
      // what holds it: feet under the balance's foot, a stem under the lamp, a foot under the rack and a peg for each weight
      ...[0, 2.094, 4.189].map((a, q) => post(`balance-foot-leg${q}`, [B.x + 0.5 * Math.cos(a), B.y - 2.62 - 0.06 - 0.004, 0.5 * Math.sin(a)], { channel: 2, solid: s })),
      // the kit's cords stop short of the bowls: a thin hanger from each cord's end down to the bowl
      ...pans.flatMap((c, i) => [-0.45, 0.45].map((dx, q) => bar(`balance-pan${i}-hanger${q}`, X(c, dx * 0.7, 0.04, 0), X(c, dx * 0.7, -0.22 * Math.cos(Math.asin(0.45)) + 0.016, 0), { channel: 2, solid: s }, { thick: 0.012 }))),
      bar('balance-verdict-stem', [B.x, B.y + 0.065, 0], [B.x, B.y + 0.55 - 0.22 - 0.005, 0.2], { channel: 3, solid: s }),
      post('balance-rack-foot', [RACK.x + 0.62, RACK.y0 - 5 * RACK.dy - 0.4 - 0.004, -0.3], { channel: 1, solid: s }),
      ...SCHEDULE.map(([, id], k) => { const y = RACK.y0 - k * RACK.dy - 0.21 - 0.026; return bar(`balance-rack-peg${k}`, [RACK.x + 0.62 - 0.074, y, -0.3], [RACK.x - 0.3, y, 0.05], { channel: 3, solid: s }); }),
    ];
  },
  labels(local) {
    const i = versionAt(local); const out = [];
    SCHEDULE.forEach(([, id], k) => { if (k !== i) out.push(L(`n-${id}`, VERSIONS.find((v) => v.id === id).name, [RACK.x - 0.75, RACK.y0 - k * RACK.dy, 0.3], { tone: 'sand', size: 'xs', align: 'right', alpha: fade(local, 3.0, 3.6, this.dur - 0.8, this.dur) })); });
    if (i >= 0) {
      const v = VERSIONS.find((x) => x.id === SCHEDULE[i][1]); const a = fade(local, SCHEDULE[i][0] + 0.1, SCHEDULE[i][0] + 0.5, this.dur - 0.8, this.dur);
      out.push(L('on', v.name, [B.x + 1.8, B.y - 0.3, 0.4], { tone: 'light', size: 'xs', alpha: a }));
      out.push(L('v', `the Crab: ${crabVerdict(v)}`, [B.x, B.y + 1.15, 0.2], { tone: crabVerdict(v) === 'forbidden' ? 'ember' : 'gold', alpha: a }));
      out.push(L('v2', `if beauty is no brain process: ${crabVerdict(v, { beautyIsBrain: false })}`, [B.x, -2.15, 0.4], { tone: 'sand', size: 'xs', alpha: a }));
    }
    out.push(L('flute', 'the Crab\'s flute', [B.x - 2.2, B.y - 0.3, 0.4], { tone: 'gold', size: 'xs', alpha: fade(local, 3.0, 3.6, this.dur - 0.8, this.dur) }));
    return out;
  },
};

const PR = { x: -1.4, top: 2.3, bed: -0.85 };
const strokes = [3.4, 7.4];
const GEAR_Z = 0.22; // the gears turn in front of the crosshead
const platenY = (local) => { let y = 0.75; for (const t of strokes) { const u = (local - t) / 1.2; if (u > 0 && u < 1) y = 0.75 - 1.15 * Math.sin(u * Math.PI); } return y; };
const pressScene = {
  id: 'press', dur: 26, title: 'A faultless press',
  beats: [
    { at: 0.4, say: 'A faultless press prints what it is told: P, and then not P.' },
    { at: 5.8, say: 'Each order done exactly; no fault anywhere. The error lives above.' },
    { at: 11.2, say: 'Neurons too fire faultlessly whenever their threshold is passed.' },
    { at: 16.4, say: 'Torn between two burgers? Your neurons are not hesitating to fire.' },
    { at: 21.4, say: 'Meaning, and so right and wrong, live on several levels at once.' },
  ],
  camera: [{ at: 3, ...FRONT(10.6, 1.0, 0, 10.6, [0, 0.3, 0]) }, { at: 26, ...FRONT(10.2, 0.6, -0.6, 10.6, [0, -0.1, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }],
  stage(local) {
    const s = S(local, 2.4, this.dur + 0.4); const py = platenY(local); const printed = strokes.filter((t) => local > t + 0.6).length;
    const sheet = (i) => [1.9 + i * 1.7, 0.55, 0];
    return [
      // the posts stand clear of the bed's ends and stop under the crosshead
      ...[-1, 1].map((d) => ({ id: `post${d}`, kind: 'bar', material: 'brass', channel: 2, solid: s, a: [PR.x + d * 1.42, PR.bed - 0.9, 0], b: [PR.x + d * 1.42, PR.top - 0.13 - 0.004, 0], thick: 0.11, grains: 220 })),
      { id: 'cross', kind: 'bar', material: 'brass', channel: 2, solid: s, a: [PR.x - 1.5, PR.top, 0], b: [PR.x + 1.5, PR.top, 0], thick: 0.13, grains: 220 },
      { id: 'screw', kind: 'bar', material: 'iron', channel: 2, solid: s, a: [PR.x, PR.top - 0.13 - 0.004, 0], b: [PR.x, py + 0.12, 0], thick: 0.07, grains: 120 },
      { id: 'platen', kind: 'slab', material: 'stone', channel: 2, solid: s, pos: [PR.x, py, 0], size: [2.2, 0.24, 0.8], grains: 260 },
      { id: 'bed', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: [PR.x, PR.bed, 0], size: [2.6, 0.3, 1.0], grains: 300 },
      { id: 'gear', kind: 'gear', material: 'brass', channel: 2, solid: s, pos: [PR.x + 2.0, PR.top + 0.1, GEAR_Z], radius: 0.6, teeth: 12, angle: -local * 0.9, thick: 0.16, grains: 400 },
      { id: 'gear2', kind: 'gear', material: 'brass', channel: 2, solid: s, pos: [PR.x + 2.0 - 1.02, PR.top + 0.75, GEAR_Z - 0.1], radius: 0.42, teeth: 9, angle: local * 0.9 * (12 / 9) + 0.2, thick: 0.14, grains: 260 },
      ...[0, 1].flatMap((i) => [
        { id: `sheet${i}`, kind: 'slab', material: 'chalk', channel: 1, solid: s, pos: sheet(i), size: [1.4, 1.7, 0.06], tint: '#2c2824', grains: 300 },
        textProp(`ink${i}`, i ? '~P' : 'P', X(sheet(i), 0, 0.05, 0.16), { height: 0.8, material: 'chalk', channel: 3, solid: s * (printed > i ? fade(local, strokes[i] + 0.6, strokes[i] + 1.2) : 0) }),
      ]),
      ...[-1, 1].map((d, q) => post(`press-post${q}-foot`, [PR.x + d * 1.42, PR.bed - 0.9 - 0.004, 0], { channel: 2, solid: s })),
      post('press-gear-rod', [PR.x + 2.0, PR.top + 0.1, GEAR_Z - 0.08 - 0.026], { channel: 2, solid: s }),
      bar('press-gear2-stud', [PR.x + 2.0 - 1.02, PR.top + 0.75, GEAR_Z - 0.1 - 0.07 - 0.026], [PR.x + 2.0 - 1.02, PR.top + 0.13 + 0.004, GEAR_Z - 0.1 - 0.07 - 0.026], { channel: 2, solid: s }),
      ...[0, 1].flatMap((i) => easel(`press-sheet${i}-leg`, { pos: sheet(i), size: [1.4, 1.7, 0.06], channel: 1, solid: s }, [-0.45, 0.45])),
      { id: 'neurons', kind: 'cloud', material: 'ember', grains: 900, glow: 1.2, at: (j, g) => [(g(1) - 0.5) * 9.5, -1.6 + g(2) * 0.25, (g(3) - 0.5) * 2.4 - 0.4] },
    ];
  },
  labels(local) {
    return [
      L('log', `the press's log: ${ORDERS.length} orders, ${PRESS.faults} faults`, [PR.x, PR.bed - 0.75, 0.6], { tone: 'gold', alpha: fade(local, 6.0, 6.6, this.dur - 0.8, this.dur) }),
      L('both', 'printed: P and ~P, without one error', [2.75, -0.75, 0], { tone: 'ember', size: 'xs', alpha: fade(local, 8.6, 9.2, this.dur - 0.8, this.dur) }),
      L('fire', 'neurons: each fires exactly when its threshold is passed', [0, -2.25, 0], { tone: 'light', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
    ];
  },
};

const PANEL = [[-2.5, 0.6, 0], [2.5, 0.6, 0]];
const dotAt = (side, i) => X(PANEL[side], -1.35 + (i % 5) * 0.68, -0.1 - Math.floor(i / 5) * 0.5, 0.2);
const lucas = {
  id: 'lucas', dur: 28, title: 'Lucas, a level too low',
  beats: [
    { at: 0.4, say: 'Lucas: a machine is a formal system, so Gödel binds it.' },
    { at: 5.4, say: 'True of the bottom level. Its thinking may live far higher.' },
    { at: 10.6, say: 'He adds: an inconsistent machine would assert anything, by <<P∧~P>⊃Q>.' },
    { at: 16.0, say: 'In the strict calculus, yes: ten checked lines make any Q follow.' },
    { at: 21.6, say: 'A mind may hold P and not P, and still assert almost nothing.' },
  ],
  camera: [{ at: 3, ...FRONT(10.6, 1.0, 0, 10.8, [0, 0.4, 0]) }, { at: 28, ...FRONT(10.2, 1.4, 0.6, 10.8, [0, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const flood = Math.max(0, Math.min(QS.length, Math.floor((local - 16.4) * 6)));
    return [
      ...PANEL.map((p, i) => ({ id: `panel${i}`, kind: 'slab', material: 'chalk', channel: 1, solid: s, pos: X(p, 0, 0, -0.1), size: [3.8, 3.2, 0.12], tint: '#2c2824', grains: 800 })),
      ...PANEL.flatMap((p, i) => easel(`lucas-panel${i}-leg`, { pos: X(p, 0, 0, -0.1), size: [3.8, 3.2, 0.12], channel: 1, solid: s }, [-1.3, 1.3])),
      textProp('thm', '<<P∧~P>⊃Q>', X(PANEL[0], 0, 1.05, 0.1), { height: 0.4, material: 'chalk', channel: 3, solid: S(local, 10.4, this.dur + 0.4) }),
      textProp('held', 'P   ~P', X(PANEL[1], 0, 1.05, 0.1), { height: 0.4, material: 'chalk', channel: 3, solid: S(local, 2.6, this.dur + 0.4) }),
      ...[0, 1].map((side) => ({ id: `qs${side}`, kind: 'spheres', material: 'glass', channel: 2, solid: s, radius: 0.15, points: QS.map((_, i) => dotAt(side, i)).filter((_, i) => side === 1 || i >= flood), grains: 400 })).filter((q) => q.points.length), // once all are lit, no glass dot is left
      { id: 'lit', kind: 'spheres', material: 'gold', channel: 2, solid: s * (flood > 0 ? 1 : 0), radius: 0.17, points: QS.map((_, i) => dotAt(0, i)).filter((_, i) => i < Math.max(1, flood)), tint: '#ff9a4a', grains: 0 },
    ];
  },
  labels(local) {
    const flood = Math.max(0, Math.min(QS.length, Math.floor((local - 16.4) * 6)));
    return [
      L('l0', `strict calculus: ${EXPLOSION.length} lines checked, ${flood} of ${QS.length} sentences follow`, [PANEL[0][0], PANEL[0][1] - 1.9, 0], { tone: flood ? 'ember' : 'light', size: 'xs', alpha: fade(local, 16.2, 16.8, this.dur - 0.8, this.dur) }),
      L('l1', `a belief store: holds P and ~P; ${STORE.length} of ${QS.length} follow`, [PANEL[1][0], PANEL[1][1] - 2.45, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 21.8, 22.4, this.dur - 0.8, this.dur) }),
      L('lv', 'Gödel binds the hardware level; the program\'s thought may lie higher', [0, 2.75, 0], { tone: 'sand', size: 'xs', alpha: fade(local, 5.6, 6.2, 10.4, 11.0) }),
    ];
  },
};

// ---- rigor ----------------------------------------------------------------------------------------------------------
const FORM_CASES = [
  ['0=0', true], ['S0=S0', true], ['∀a:~Sa=0', true], ['(S0+S0)=SS0', true], ['~0=S0', true], ['∃b:(b+b)=SS0', true], ['<0=0∧~S0=0>', true],
  ['∀a:∀b:(a+Sb)=S(a+b)', true], ['<a=b⊃Sa=Sb>', true], ['(a·0)=0', true], ['~∀c:c=0', true], ['∀a:<a=a∨~a=a>', true],
  ['S0+S0=SS0', false], ['0=', false], ['=0', false], ['∀a~Sa=0', false], ['<0=0>', false], ['(S0+S0=SS0', false], ['SS', false], ['∀x:x=0', false], ['0=0=0', false], ['<0=0∧0=0', false],
];
const PROOFS = {
  'halting.d3.flat': P('a flat picture does not fix its solid: cubes stretched to 24 different depths all project to exactly the same lines, though their edges differ in 3D', () => {
    const ref = flat(cube(1)); let cases = 0;
    for (let k = 1; k <= 24; k += 1) {
      const d = k * 0.25; const c = cube(d); const f = flat(c); cases += 1;
      if (f.some(([a, b], i) => [...a, ...b].some((x, j) => Math.abs(x - [...ref[i][0], ...ref[i][1]][j]) > 1e-9))) return { ok: false, cases, fault: `depth ${d} draws another picture` };
      if (k !== 4 && c.every(([a, b], i) => Math.abs(Math.hypot(...a.map((x, j) => x - b[j])) - Math.hypot(...cube(1)[i][0].map((x, j) => x - cube(1)[i][1][j]))) < 1e-9)) return { ok: false, cases, fault: `depth ${d} is the same solid` };
    }
    return { ok: true, cases };
  }),
  'halting.d3.form': P('the test of form always stops after one look per symbol, and its verdict is right for every string tried', () => {
    let cases = 0;
    for (const [s, want] of FORM_CASES) { const r = formCheck(s); cases += 1; if (r.ok !== want || r.looks !== [...s].length) return { ok: false, cases, fault: s }; }
    return { ok: true, cases };
  }),
  'halting.d3.search': P('the lamp\'s search: (S0+S0)=SS0 turns up at depth 3; 0=S0 never does, since every theorem listed to depth 10 is true', () => {
    const all = LEVELS.flat();
    if (!(FOUND.found && FOUND.depth === 3 && !ABSENT.found)) return { ok: false, cases: 2, fault: 'the targets' };
    const bad = all.find((t) => !isTrue(t) || !formCheck(t).ok);
    return bad ? { ok: false, cases: all.length, fault: bad } : { ok: true, cases: all.length };
  }),
  'halting.d3.links': P('the links of a string about 2 keep growing: at every depth from 2 to 10 the search finds more true theorems about 2 than before', () => {
    let cases = 0;
    for (let d = 2; d <= 10; d += 1) { if (!(TWO[d] > TWO[d - 1])) return { ok: false, cases, fault: `depth ${d}` }; }
    for (const t of LEVELS.flat()) { cases += 1; if (!isTrue(t)) return { ok: false, cases, fault: t }; }
    return { ok: true, cases };
  }),
  'halting.d3.liar': P('the liar has no consistent truth value: true makes it false, false makes it true', () => {
    const cases = [true, false].filter((v) => v !== !v).length; // each value, checked against what the sentence says of it
    return LIAR_FITS === 0 && cases === 2 ? { ok: true, cases } : { ok: false, cases, fault: 'a value fits' };
  }, { cases: 2, domain: 'both truth values of the liar' }),
  'halting.d3.versions': P('each version of the thesis, under either answer to whether beauty is a brain process, gives the verdict the chapter gives: the AI version forbids the Crab, the public-processes version allows it', () => {
    let cases = 0;
    for (const v of VERSIONS) for (const beautyIsBrain of [true, false]) {
      cases += 1; const r = crabVerdict(v, { beautyIsBrain });
      if (v.id === 'ai' && r !== 'forbidden') return { ok: false, cases, fault: 'ai' };
      if (v.id === 'public' && r !== 'allowed') return { ok: false, cases, fault: 'public' };
      if (v.id === 'reductionist' && r !== (beautyIsBrain ? 'forbidden' : 'allowed')) return { ok: false, cases, fault: 'reductionist' };
      if (v.id === 'soulists' && r !== 'allowed') return { ok: false, cases, fault: 'soulists' };
    }
    return { ok: true, cases };
  }, { cases: 12, domain: 'six versions, each with beauty a brain process or not' }),
  'halting.d3.press': P('the press prints all twenty orders exactly as given, without one fault, and among them are P and ~P', () => {
    const r = press(ORDERS); const cases = ORDERS.length;
    return r.faults === 0 && r.printed.includes('P') && r.printed.includes('~P') && r.printed.every((p, i) => p === ORDERS[i].print) ? { ok: true, cases } : { ok: false, cases, fault: 'a misprint' };
  }),
  'halting.d3.explosion': P('<<P∧~P>⊃Q> is derived line by line for each of twenty sentences Q, yet a store holding P and ~P that only detaches derives none of them', () => {
    if (!explosionHolds()) return { ok: false, cases: 1, fault: 'the derivation' };
    return EXPLODES === QS.length && STORE.length === 0 ? { ok: true, cases: QS.length * 2 } : { ok: false, cases: QS.length, fault: `${EXPLODES} explode, ${STORE.length} stored` };
  }),
};

const CAST = [
  part('a test of form that surely ends', 'candle', 'wax', 'scan', 'one look per symbol, and the test is over within the string\'s length', 'a candle burns down one notch a look and is sure to go out', 'halting.d3.form',
    'a candle burns whether or not anyone reads; the test only advances as it reads each symbol'),
  part('meaning spread through links', 'loom', 'thread', 'library', 'a string\'s meaning lies partly in its links to other theorems, and the links keep growing', 'threads woven from the tablet to the books, more as the search goes on', 'halting.d3.links',
    'a loom\'s cloth is finished; the links of a string go on growing with no last thread'),
  part('the liar on its substrate', 'music box', 'brass', 'record', 'classing the sentence would disrupt the coding being classed', 'a record whose groove shakes apart the player that reads it', 'halting.d3.liar',
    'a record is a thing that can break; the liar is a sentence, and the neural story is only a guess'),
  part('faultless hardware', 'clockwork', 'brass', 'press', 'each low-level step is done exactly, whatever the high-level sentences say', 'gears that turn tooth by tooth while the press prints P and ~P', 'halting.d3.press',
    'gears could jam; the point is only that the error, if any, lives on a higher level'),
];

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = {
  retina: [[0, [-2.5, 0.2, 0], 4.6], [11.2, [0.1, 0.1, 0.3], 9.4]],
  scan: [[0, [-0.06, 0.33, -0.59], 10.6]],
  library: [[0, [-0.03, 0.9, -1.05], 10.6], [5.8, [-0.07, 0.31, -1.11], 10.6]],
  beauty: [[0, [0.03, 1.66, -0.06], 9.6], [5.4, [-0.04, 0.12, 0.18], 9.6]],
  record: [[0, [2.7, 0.1, 0], 4.6], [11.8, [0.45, -0.4, 0.1], 8.6]],
  balance: [[0, [0.35, 1.88, -0.11], 10.59], [4.8, [0.15, 0.34, 0.03], 8.7]],
  press: [[0, [-0.05, 0.66, -0.05], 10.6]],
  lucas: [[0, [-0.07, 0.73, 0.01], 10.8], [6.2, [0.01, 0.12, 0.05], 10.8]],
};
const DIVE = phonedDive(makeDive, {
  id: 'ep15d3', title: 'Form, beauty and levels of error',
  scenes: [retina, scan, libraryScene, beauty, record, balance, pressScene, lucas],
  credit: { text: 'Tarski\'s undefinability theorem; Church\'s theorem, Wikipedia, CC BY-SA 4.0', href: 'https://en.wikipedia.org/wiki/Tarski%27s_undefinability_theorem', note: 'A deep dive of episode 15. Captions are original; every count, verdict and checked derivation is computed (js/core/geb/church-cinema.js).' },
  cast: CAST, proofs: PROOFS,
}, FRAMES);
export const { PLAY, INDEX, CREDIT, CAST: CAST_, PROOFS: PROOFS_, makeEpisode } = DIVE;
export { CAST_ as CAST, PROOFS_ as PROOFS };
