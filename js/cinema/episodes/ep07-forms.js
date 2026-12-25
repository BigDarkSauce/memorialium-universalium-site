/**
 * Formations of episode 7, "The propositional calculus" (pure given a glyph sampler; built once, cached by key). Truth is
 * water: a true sentence is a full iron basin, a false one a dry basin. Glass pipes carry water past iron gates set across
 * them; a string's form is a tree of chalk; a match lights a fantasy, and a second match lights one inside it; stone
 * stepping stones cross the pool from theorem to theorem; two stone dominoes fall; a brass balance weighs pebbles; a
 * contradiction floods every basin (the station's palette, js/cinema/palettes.js, propcalc). The geometry here is what
 * ep07-film.js solidifies; every truth, flow and derivation is computed by ep07-rigor.js.
 *
 * Grain map: [0, 3000) the apparatus (channel 2) · [3000, 4600) stone things (channel 3) · [4600, 6400) running water ·
 *   [6400, 8000) letters · [8000, 9400) fire, ash and light · the rest: the pool (channel 1).
 *
 *   createForms({ glyph, n }) -> { get(key), ... }
 * Keys: pool, basins, gates:k (k a row 0..3), wff, strings:0..2, detach:0|1, fantasy, fantasy:out, nested, nested:out,
 *   contra, chain, weigh:0..2, explode:0|1, say:<string>.
 */
import { markBody } from '../../core/cinema/materials.js';
import { grain } from './ep01-forms.js';
import { createKit, toneOf } from './ep06-forms.js';
import { ROWS, LANES, gateOpen, flows, tiltOf, trueCount, caseCount, decompose, regress } from './ep07-rigor.js';

export const POOL_Y = -2.3;
const APP = 0; const DOM = 3000; const WAT = 4600; const TXT = 6400; const FIRE = 8000;
const T = Object.freeze({ iron: toneOf('iron'), stone: toneOf('stone'), water: toneOf('water'), chalk: toneOf('chalk'), brass: toneOf('brass'), root: toneOf('root'), fire: toneOf('fire'), ember: toneOf('ember'), ash: toneOf('ash'), light: toneOf('light'), gold: toneOf('gold'), glass: toneOf('glass') });

/** A basin: an iron bowl of radius r and depth d whose rim is at c. */
export const BASIN = Object.freeze({ r: 0.8, d: 0.42 });
export const BASINS = Object.freeze({ P: Object.freeze([-1.7, 0.35, 0]), Q: Object.freeze([1.7, 0.35, 0]) });
/** The water's surface in a basin filled to level 0..1. */
export const waterIn = (c, level, b = BASIN) => [c[0], c[1] - b.d * (1 - 0.85 * level) + 0.01, c[2]];

/** The gates scene: three lanes of glass pipe, a spring at the left, an outlet basin at the right of each. */
export const LANE_Y = Object.freeze({ and: 2.2, or: 0.55, not: -1.35 });
export const SPRING_X = -3.7; export const OUTLET_X = 3.7;
export const OUTLET = Object.freeze({ r: 0.5, d: 0.28 });
const OR_SPLIT = 0.5; const SPLIT_X = 1.1;
/** Where each gate of a lane stands: [x, pipe y]. */
export function gateAt(name, k) {
  const y = LANE_Y[name];
  if (name === 'and') return [k === 0 ? -1.1 : 1.1, y];
  if (name === 'or') return [0, y + (k === 0 ? OR_SPLIT : -OR_SPLIT)];
  return [0, y];
}
/** A gate is a grid set across its pipe (in the plane x = its place); raised by `lift` it lets the water by. */
export const GATE = Object.freeze({ w: 0.5, h: 0.5, lift: 0.62 });
/** The pipes of a lane, as segments [a, b]. */
export function channelsOf(name) {
  const y = LANE_Y[name]; const out = OUTLET_X - OUTLET.r;
  if (name !== 'or') return [[[SPRING_X, y], [out, y]]];
  return [[[SPRING_X, y], [-SPLIT_X, y]], [[-SPLIT_X, y + OR_SPLIT], [SPLIT_X, y + OR_SPLIT]], [[-SPLIT_X, y - OR_SPLIT], [SPLIT_X, y - OR_SPLIT]], [[SPLIT_X, y], [out, y]],
    [[-SPLIT_X, y - OR_SPLIT], [-SPLIT_X, y + OR_SPLIT]], [[SPLIT_X, y - OR_SPLIT], [SPLIT_X, y + OR_SPLIT]]];
}
/** How far the water runs along a lane's pipes in a row: each stretch wet up to the first closed gate on it. */
export function wetOf(name, env) {
  const lane = LANES[name]; const segs = channelsOf(name); const y = LANE_Y[name];
  const open = lane.edges.map((e) => gateOpen(e, env));
  if (name === 'and') { const g0 = gateAt('and', 0)[0]; const g1 = gateAt('and', 1)[0]; const stop = !open[0] ? g0 : !open[1] ? g1 : segs[0][1][0]; return [[[SPRING_X, y], [stop - 0.1, y]]]; }
  if (name === 'not') return [[[SPRING_X, y], [open[0] ? segs[0][1][0] : -0.1, y]]];
  const out = [segs[0], segs[4]];
  out.push([[-SPLIT_X, y + OR_SPLIT], [open[0] ? SPLIT_X : -0.1, y + OR_SPLIT]], [[-SPLIT_X, y - OR_SPLIT], [open[1] ? SPLIT_X : -0.1, y - OR_SPLIT]]);
  if (flows(lane, env)) out.push(segs[5], segs[3]);
  return out;
}

/** The form tree of a string: each node at [x, y]; leaves spread evenly, a parent over its parts. */
export const WFF = '<~<P∧~Q>∨R>';
export function treeLayout(s = WFF, { top = 2.5, dy = 0.78, width = 6.4 } = {}) {
  const root = decompose(s); const nodes = []; const edges = []; let leaf = 0; let leaves = 0;
  const count = (n) => (n.parts.length ? n.parts.reduce((a, p) => a + count(p), 0) : 1);
  leaves = count(root);
  const place = (n, depth) => {
    const kids = n.parts.map((p) => place(p, depth + 1));
    const x = kids.length ? kids.reduce((acc, k) => acc + k[0], 0) / kids.length : -width / 2 + (width * (leaf++ + 0.5)) / leaves;
    const at = [x, top - depth * dy, 0]; nodes.push({ s: n.s, rule: n.rule, at });
    for (const k of kids) edges.push([at, k]);
    return at;
  };
  place(root, 0);
  return { nodes, edges };
}

/** The detachment slope: basin P high on the left, a pipe down to basin Q on the right. */
export const DETACH = Object.freeze({ P: Object.freeze([-2.6, 1.55, 0]), Q: Object.freeze([2.4, -0.75, 0]) });
export const detachChannel = () => [[DETACH.P[0] + BASIN.r, DETACH.P[1] - 0.05, 0], [DETACH.Q[0] - BASIN.r, DETACH.Q[1] + 0.05, 0]];

/** Dominoes: standing on a stone base, the first falling right into the second (their broad faces turned to the side). */
export const DOMINO = Object.freeze({ w: 0.24, h: 1.7, d: 0.95, x: [-0.75, 0.55], floor: -0.85 });
/** Where a domino's centre is, and its rotation, when it has tipped by th toward +x about its bottom right edge. */
export function dominoPose(x, th) {
  const px = x + DOMINO.w / 2; const py = DOMINO.floor; const c = Math.cos(th); const s = Math.sin(th);
  return { pos: [px + (-DOMINO.w / 2) * c + (DOMINO.h / 2) * s, py + (DOMINO.w / 2) * s + (DOMINO.h / 2) * c, 0], rot: [0, 0, th ? -th : 0] };
}
/** The pips of a domino's face (its broad side, toward the camera's angle): the first shows P's one, the second Q's two. */
export const pipsOf = (k) => (k === 0 ? [[0, 0.45]] : [[-0.22, 0.6], [0.22, 0.3]]);

/** The balance: true rows in the left pan, all rows in the right. */
export const PIVOT = Object.freeze([0, 1.45, 0]); export const HALF = 2.4; export const DROP = 1.55;
export function scaleGeometry(angle) {
  const L = [PIVOT[0] - HALF * Math.cos(angle), PIVOT[1] + HALF * Math.sin(angle), 0];
  const R = [PIVOT[0] + HALF * Math.cos(angle), PIVOT[1] - HALF * Math.sin(angle), 0];
  return { L, R, panL: [L[0], L[1] - DROP, 0], panR: [R[0], R[1] - DROP, 0] };
}
export const pebbleAt = (pan, k) => [pan[0] + (k % 2 ? 0.2 : -0.2) + (k >= 2 ? 0.1 : 0), pan[1] - 0.12 + Math.floor(k / 2) * 0.3, 0];
export const PEBBLE_R = 0.15;
/** Weighed in turn: an if-then (three cases of four), P or not P (all four), and P alone (two). */
export const WEIGHED = Object.freeze(['<P⊃Q>', '<P∨~P>', 'P']);
export const WEIGH_AT = Object.freeze([0, 13.4, 18.6]);

/** The fantasy: a match at the left of a circle of light; the theorem's tablet after it goes out. */
export const MATCH = Object.freeze({ a: Object.freeze([-3.5, -0.6, 0.3]), b: Object.freeze([-2.6, 1.2, 0.3]) });
export const LIGHT = Object.freeze({ c: Object.freeze([0.6, 0.75, 0]), r: 2.3 });
export const TABLET = Object.freeze({ c: Object.freeze([0.9, 0.75, -0.2]), size: Object.freeze([5.4, 1.3, 0.3]) });
export const STRING_TABLET = Object.freeze({ c: Object.freeze([0, 0.9, -0.25]), size: Object.freeze([7.0, 2.6, 0.3]) });
/** Nested fantasies: an outer light and an inner one, each with its match. */
export const NEST = Object.freeze({
  outer: Object.freeze({ c: [0.4, 0.8, 0], r: 2.5, match: Object.freeze({ a: [-3.6, -0.7, 0.3], b: [-2.8, 1.1, 0.3] }) }),
  inner: Object.freeze({ c: [1.2, 0.35, 0.1], r: 1.3, match: Object.freeze({ a: [-0.6, -0.9, 0.4], b: [-0.1, 0.2, 0.4] }) }),
  tablet: Object.freeze({ c: [0.6, 0.8, -0.2], size: [6.0, 1.3, 0.3] }),
});
/** Stepping stones across the pool, one per line of the chain. */
export const STONES = Object.freeze([-3.3, -1.1, 1.1, 3.3].map((x) => Object.freeze([x, POOL_Y + 0.12, 0.6])));
export const STONE = Object.freeze([1.7, 0.26, 1.2]);
/** The flood: a basin for the contradiction above, and basins for anything at all below it. */
export const FLOOD = Object.freeze({ top: Object.freeze([0, 1.9, 0]), below: Object.freeze([[-3.0, -0.7, 0], [-1.0, -1.1, 0], [1.0, -1.1, 0], [3.0, -0.7, 0]].map(Object.freeze)) });
export const ANYTHING = Object.freeze(['Q', '~Q', 'R', '<R⊃P>']);
/** The regress (deep dive 1): five stone tablets standing in a row, one per string the Tortoise demands. */
export const TABLETS = Object.freeze([-3.2, -1.6, 0, 1.6, 3.2].map((x) => Object.freeze([x, -0.05, 0])));
export const TABLET_SIZE = Object.freeze([1.1, 1.6, 0.22]);
export const REGRESS = regress(4);
/** Three dominoes for the chain rule (deep dive 2). */
export const DOMINO3 = Object.freeze([-1.4, -0.1, 1.2]);

/**
 * The strings a viewer must read in each formation: chalk letters that gather as grains and then solidify into a text body
 * (channel ch) on the face where they stand. ep07-film.js draws the bodies from the same list.
 */
export function textsOf(key) {
  const T3 = (s, c, h, ch = 3) => ({ s, c, h, ch });
  if (key === 'basins') return Object.entries(BASINS).map(([nm, c]) => T3(nm, [c[0], c[1] + 1.0, 0], 0.9));
  if (key === 'wff') return treeLayout().nodes.filter((x) => x.rule === 'atom').map((x) => T3(x.s, x.at, 0.5));
  if (key === 'strings:1') return [T3('<P∧Q>', [0, 0.9, 0.05], 1.0, 2)];
  if (key.startsWith('strings:')) return [T3('P', [-2.0, 0.9, 0.05], 1.1, 2), T3('Q', [2.0, 0.9, 0.05], 1.1, 2)];
  if (key.startsWith('detach:')) return [T3('P', [DETACH.P[0], DETACH.P[1] + 0.95, 0], 0.8), T3('Q', [DETACH.Q[0], DETACH.Q[1] + 0.95, 0], 0.8)];
  if (key === 'regress') return TABLETS.map((c, k) => T3(`J${k}`, [c[0], c[1] + 0.35, TABLET_SIZE[2] / 2 + 0.08], 0.45));
  if (key === 'contra3') return ['P', 'Q', 'R'].map((nm, k) => T3(nm, [DOMINO3[k] + 0.2, DOMINO.floor + DOMINO.h + 0.5, 0], 0.6));
  if (key === 'contra') return [T3('P', [DOMINO.x[0], DOMINO.floor + DOMINO.h + 0.5, 0], 0.6), T3('Q', [DOMINO.x[1] + 0.3, DOMINO.floor + DOMINO.h + 0.5, 0], 0.6)];
  if (key.startsWith('say:')) { const t = key.slice(4) || '·'; return [T3(t, [0, 3.0, 0], t.length > 9 ? 0.62 : 0.85)]; }
  return [];
}

export function createForms({ glyph, n = 12000 }) {
  if (n < 9800) throw new RangeError('episode 7 needs at least 9800 grains');
  const K = createKit({ glyph, n }); const cache = new Map();
  const pool = K.pool(POOL_Y);
  const base = () => K.copy(pool);
  const chalk = (f, at, count, s, c, height = 0.8) => K.text(f, at, count, s, { c, height, tone: T.chalk, k: 1.6, mat: 'chalk', seed: 7, advance: 0.62 });
  /** Paint the formation's readable strings (textsOf) from grain TXT on, each marked with its text body's channel. */
  function texts(f, key) {
    const list = textsOf(key); const per = Math.floor(1600 / Math.max(1, list.length)); let at = TXT;
    for (const t of list) { const end = chalk(f, at, per, t.s, t.c, t.h); markBody(f, at, end - at, t.ch); at += per; }
    return f;
  }

  /** Grains on an iron bowl (the lower half of a lathe, seen from the front). */
  function bowl(f, at, count, c, b, tone = T.iron, mat = 'iron') {
    for (let j = 0; j < count; j += 1) {
      const i = at + j; const u = Math.sqrt(grain(i, 81)); const a = grain(i, 82) * Math.PI * 2;
      const r = b.r * Math.sin((u * Math.PI) / 2); const y = -b.d * Math.cos((u * Math.PI) / 2);
      K.put(f, i, [c[0] + r * Math.cos(a), c[1] + y, c[2] + r * Math.sin(a)], tone, 0.75, mat);
    }
    return at + count;
  }
  /** Water grains lying in a basin's surface (the water body takes them, channel 1). */
  const surface = (f, at, count, c, b, level) => { const w = waterIn(c, level, b); for (let j = 0; j < count; j += 1) { const i = at + j; const r = b.r * 0.85 * Math.sqrt(grain(i, 83)); const a = grain(i, 84) * Math.PI * 2; K.put(f, i, [w[0] + r * Math.cos(a), w[1], w[2] + r * Math.sin(a)], T.water, 0.8, 'water'); } markBody(f, at, count, 1); return at + count; };

  function basins() {
    const f = base(); let at = APP;
    for (const c of Object.values(BASINS)) at = bowl(f, at, 700, c, BASIN);
    markBody(f, APP, at - APP, 2);
    surface(f, WAT, 500, BASINS.P, BASIN, 1); surface(f, WAT + 500, 500, BASINS.Q, BASIN, 1);
    return f;
  }

  function gates(row) {
    const env = ROWS[row]; const f = base(); let at = APP;
    for (const name of Object.keys(LANES)) {
      for (const [[ax, ay], [bx, by]] of channelsOf(name)) at = K.rod(f, at, 110, [ax, ay, 0], [bx, by, 0], T.glass, 0.5, 'glass', 0.12);
      LANES[name].edges.forEach((e, k) => {
        const [gx, gy] = gateAt(name, k); const up = gateOpen(e, env) ? GATE.lift : 0;
        for (let j = 0; j < 110; j += 1) { const i = at + j; const vert = j % 2 === 0; const u = grain(i, 85); const v = Math.floor(grain(i, 86) * 6) / 5;
          K.put(f, i, vert ? [gx, gy - 0.25 + up + u * GATE.h, GATE.w / 2 - v * GATE.w] : [gx, gy - 0.25 + up + v * GATE.h, GATE.w / 2 - u * GATE.w], T.iron, 0.9, 'iron'); }
        at += 110;
      });
      at = bowl(f, at, 240, [OUTLET_X, LANE_Y[name] + 0.1, 0], OUTLET);
    }
    markBody(f, APP, at - APP, 2);
    const wet = Object.keys(LANES).flatMap((name) => wetOf(name, env));
    const lens = wet.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1])); const tot = lens.reduce((x, y) => x + y, 0);
    let w = WAT;
    wet.forEach(([a, b], s) => { const c = Math.floor((lens[s] / tot) * 1500); w = K.rod(f, w, c, [a[0], a[1], 0], [b[0], b[1], 0], T.water, 1.0, 'water', 0.07); });
    return f;
  }

  function wff() {
    const f = base(); const { nodes, edges } = treeLayout(); let at = APP; const per = Math.floor(1500 / edges.length);
    for (const [a, b] of edges) at = K.rod(f, at, per, [a[0], a[1] - 0.22, 0], [b[0], b[1] + 0.22, 0], T.chalk, 1.0, 'chalk', 0.04);
    markBody(f, APP, at - APP, 2);
    return f;
  }

  /** The strings scene: P and Q apart (0), joined into <P∧Q> (1), separated again (2), chalk on a stone tablet. */
  function strings(stage) {
    const f = base(); const tb = STRING_TABLET;
    K.box(f, DOM, 1200, tb.c, [tb.size[0] / 2, tb.size[1] / 2, 0.05], T.stone, 0.35, 'stone'); markBody(f, DOM, 1200, 3);
    return f;
  }

  function detach(stage) {
    const f = base(); let at = APP;
    at = bowl(f, at, 700, DETACH.P, BASIN); at = bowl(f, at, 700, DETACH.Q, BASIN);
    const [a, b] = detachChannel(); at = K.rod(f, at, 500, a, b, T.glass, 0.5, 'glass', 0.14);
    markBody(f, APP, at - APP, 2);
    surface(f, WAT, 450, DETACH.P, BASIN, 1);
    if (stage === 1) { K.rod(f, WAT + 450, 800, a, b, T.water, 1.0, 'water', 0.07); surface(f, WAT + 1250, 450, DETACH.Q, BASIN, 1); }
    return f;
  }

  /** A match and its light: a wooden stick, a flame of fire grains at its tip, a ring of ember light. */
  function match(f, stick, fireAt, ringAt, light) {
    K.rod(f, stick[0], 500, light.match?.a ?? MATCH.a, light.match?.b ?? MATCH.b, T.root, 0.8, 'root', 0.09); markBody(f, stick[0], 500, 2);
    const tip = light.match?.b ?? MATCH.b;
    for (let j = 0; j < 600; j += 1) { const i = fireAt + j; const u = grain(i, 87); const a = grain(i, 88) * Math.PI * 2; const r = 0.22 * (1 - u) * Math.sqrt(grain(i, 89));
      K.put(f, i, [tip[0] + r * Math.cos(a), tip[1] + 0.05 + u * 0.75, tip[2] + r * Math.sin(a)], u < 0.3 ? T.fire : T.ember, 1.3, 'fire'); }
    K.ring(f, ringAt, 600, light.c, light.r, T.ember, 0.35, 'ember', { wob: 0.25 });
  }
  function ashes(f, at, tip) { for (let j = 0; j < 600; j += 1) { const i = at + j; K.put(f, i, [tip[0] + (grain(i, 90) - 0.5) * 0.9, tip[1] - 0.4 - grain(i, 91) * 1.6, tip[2] + (grain(i, 92) - 0.5) * 0.6], T.ash, 0.5, 'ash'); } }

  function fantasy(out) {
    const f = base();
    if (!out) match(f, [APP], FIRE, FIRE + 600, { c: LIGHT.c, r: LIGHT.r });
    else {
      K.rod(f, APP, 500, MATCH.a, MATCH.b, T.root, 0.8, 'root', 0.09); markBody(f, APP, 500, 2); ashes(f, FIRE, MATCH.b);
      const tb = TABLET; K.box(f, DOM, 1200, tb.c, [tb.size[0] / 2, tb.size[1] / 2, 0.06], T.stone, 0.4, 'stone'); markBody(f, DOM, 1200, 3);
    }
    return f;
  }

  function nested(out) {
    const f = base(); const { outer, inner, tablet } = NEST;
    if (!out) { match(f, [APP], FIRE, FIRE + 600, outer); match(f, [APP + 500], WAT, WAT + 600, inner); }
    else {
      K.rod(f, APP, 500, outer.match.a, outer.match.b, T.root, 0.8, 'root', 0.09); K.rod(f, APP + 500, 500, inner.match.a, inner.match.b, T.root, 0.8, 'root', 0.09); markBody(f, APP, 1000, 2);
      ashes(f, FIRE, outer.match.b); ashes(f, WAT, inner.match.b);
      K.box(f, DOM, 1200, tablet.c, [tablet.size[0] / 2, tablet.size[1] / 2, 0.06], T.stone, 0.4, 'stone'); markBody(f, DOM, 1200, 3);
    }
    return f;
  }

  function contra() {
    const f = base(); let at = DOM;
    for (const x of DOMINO.x) { const p = dominoPose(x, 0).pos; at = K.box(f, at, 600, p, [DOMINO.w / 2, DOMINO.h / 2, DOMINO.d / 2], T.stone, 0.8, 'stone'); }
    markBody(f, DOM, at - DOM, 3);
    K.box(f, APP, 700, [-0.1, DOMINO.floor - 0.12, 0], [2.6, 0.1, 0.9], T.stone, 0.4, 'stone'); markBody(f, APP, 700, 2);
    return f;
  }

  function regressForm() {
    const f = base(); let at = DOM;
    for (const c of TABLETS) at = K.box(f, at, 300, c, [TABLET_SIZE[0] / 2, TABLET_SIZE[1] / 2, TABLET_SIZE[2] / 2], T.stone, 0.8, 'stone');
    markBody(f, DOM, at - DOM, 3);
    K.box(f, APP, 700, [0, DOMINO.floor - 0.12, 0], [4.2, 0.1, 0.8], T.stone, 0.4, 'stone'); markBody(f, APP, 700, 2);
    return f;
  }
  function contra3() {
    const f = base(); let at = DOM;
    for (const x of DOMINO3) at = K.box(f, at, 450, dominoPose(x, 0).pos, [DOMINO.w / 2, DOMINO.h / 2, DOMINO.d / 2], T.stone, 0.8, 'stone');
    markBody(f, DOM, at - DOM, 3);
    K.box(f, APP, 700, [-0.1, DOMINO.floor - 0.12, 0], [3.0, 0.1, 0.9], T.stone, 0.4, 'stone'); markBody(f, APP, 700, 2);
    return f;
  }
  function weighFor(s) {
    const g = scaleGeometry(tiltOf(s)); const f = base(); let at = APP;
    at = K.rod(f, at, 500, g.L, g.R, T.brass, 1.0, 'brass', 0.05);
    at = K.rod(f, at, 260, [0, PIVOT[1] - 0.3, 0], [0, -1.6, 0], T.brass, 0.8, 'brass', 0.06);
    for (const p of [g.panL, g.panR]) at = bowl(f, at, 300, p, { r: 0.75, d: 0.28 }, T.brass, 'brass');
    markBody(f, APP, at - APP, 2);
    let d = DOM; for (let k = 0; k < trueCount(s); k += 1) d = K.ball(f, d, 100, pebbleAt(g.panL, k), PEBBLE_R, T.stone, 0.9, 'stone');
    for (let k = 0; k < caseCount(s); k += 1) d = K.ball(f, d, 100, pebbleAt(g.panR, k), PEBBLE_R, T.stone, 0.9, 'stone');
    return markBody(f, DOM, d - DOM, 3);
  }

  function chain() {
    const f = base(); let at = DOM;
    for (const p of STONES) at = K.box(f, at, 380, p, [STONE[0] / 2, STONE[1] / 2, STONE[2] / 2], T.stone, 0.8, 'stone');
    return markBody(f, DOM, at - DOM, 3);
  }

  function weigh(which) {
    const s = WEIGHED[which]; const g = scaleGeometry(tiltOf(s)); const f = base(); let at = APP;
    at = K.rod(f, at, 500, g.L, g.R, T.brass, 1.0, 'brass', 0.05);
    at = K.rod(f, at, 260, [0, PIVOT[1] - 0.3, 0], [0, -1.6, 0], T.brass, 0.8, 'brass', 0.06);
    at = K.rod(f, at, 200, [-1.1, -1.6, 0], [1.1, -1.6, 0], T.brass, 0.8, 'brass', 0.06);
    for (const [end, p] of [[g.L, g.panL], [g.R, g.panR]]) { at = K.rod(f, at, 90, end, [p[0] - 0.7, p[1], 0], T.brass, 0.5, 'brass', 0.015); at = K.rod(f, at, 90, end, [p[0] + 0.7, p[1], 0], T.brass, 0.5, 'brass', 0.015); at = bowl(f, at, 300, p, { r: 0.75, d: 0.28 }, T.brass, 'brass'); }
    markBody(f, APP, at - APP, 2);
    let d = DOM; const yes = trueCount(s);
    for (let k = 0; k < yes; k += 1) d = K.ball(f, d, 150, pebbleAt(g.panL, k), PEBBLE_R, T.stone, 0.9, 'stone');
    for (let k = 0; k < 4; k += 1) d = K.ball(f, d, 150, pebbleAt(g.panR, k), PEBBLE_R, T.stone, 0.9, 'stone');
    markBody(f, DOM, d - DOM, 3);
    return f;
  }

  function explode(stage) {
    const f = base(); let at = APP;
    at = bowl(f, at, 500, FLOOD.top, BASIN);
    for (const c of FLOOD.below) at = bowl(f, at, 320, c, OUTLET);
    for (const c of FLOOD.below) at = K.rod(f, at, 110, [FLOOD.top[0] + Math.sign(c[0]) * 0.5, FLOOD.top[1] - 0.3, 0], [c[0], c[1] + 0.05, 0], T.glass, 0.5, 'glass', 0.1);
    markBody(f, APP, at - APP, 2);
    surface(f, WAT, 400, FLOOD.top, BASIN, 1);
    if (stage === 1) { let w = WAT + 400; for (const c of FLOOD.below) { w = K.rod(f, w, 220, [FLOOD.top[0] + Math.sign(c[0]) * 0.5, FLOOD.top[1] - 0.3, 0], [c[0], c[1] + 0.05, 0], T.water, 1.0, 'water', 0.06); w = surface(f, w, 120, c, OUTLET, 1); } }
    return f;
  }

  /** The hold: the derivation's last line in chalk letters. */
  function say() { return base(); }

  function make(key) {
    if (key.startsWith('say:')) return say();
    if (key === 'pool') return K.copy(pool);
    if (key === 'basins') return basins();
    let m = /^gates:([0-3])$/.exec(key); if (m) return gates(+m[1]);
    m = /^strings:([0-2])$/.exec(key); if (m) return strings(+m[1]);
    m = /^detach:([01])$/.exec(key); if (m) return detach(+m[1]);
    m = /^weigh:([0-2])$/.exec(key); if (m) return weigh(+m[1]);
    m = /^explode:([01])$/.exec(key); if (m) return explode(+m[1]);
    switch (key) {
      case 'wff': return wff();
      case 'fantasy': return fantasy(false);
      case 'fantasy:out': return fantasy(true);
      case 'nested': return nested(false);
      case 'nested:out': return nested(true);
      case 'contra': return contra();
      case 'chain': return chain();
      case 'regress': return regressForm();
      case 'contra3': return contra3();
      case 'weigh:J': return weighFor(REGRESS[1]);
      default: throw new RangeError(`no formation "${key}"`);
    }
  }
  return { get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(texts(make(key), key))); return cache.get(key); } };
}
