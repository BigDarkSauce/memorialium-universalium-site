/**
 * Episode 5, deep dive 6: "Calls, returns and the bottom" (plan s2.dv7; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It
 * branches from the scene "pebble". Glass dolls in a row down to a stone pebble against two facing mirrors whose frames never
 * end: a definition by simpler copies bottoms out, one by itself does not (both run, the second hits a cap); a row of equal
 * dolls is repetition, and a doll may open onto two. Then a brass spring of bowls holds the executive's telephone calls,
 * each with its note of where it stopped, and the height line of the calls is drawn. Last, two pencils draw each other's
 * strokes on a chalk sheet: indirect recursion, F and M calling each other until a base case lifts a pencil. Every depth,
 * schedule and value is computed here.
 */
import { build } from '../../core/cinema/timeline.js';
import { solidity, settle } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { makeForms, on, fade, cam, grain, indexOf, part, P, every } from './ep05-kit.js';
import { words } from '../../core/geb/recursion-cinema.js';
import { rod, legs, rail, opened } from './ep05-legs.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key

// ---- computations ---------------------------------------------------------------------------------------------------------
const CAP = 1000;
/** A definition by a simpler copy: down(n) = 0 at n = 0, else down(n - 1) + 1. Returns the value and the deepest call. */
export function down(n, depth = 1) { if (depth > CAP) return { value: null, depth }; if (n === 0) return { value: 0, depth }; const r = down(n - 1, depth + 1); return { value: r.value === null ? null : r.value + 1, depth: r.depth }; }
/** A definition by itself: circ(n) = circ(n). It only ever calls itself with the same input, and is cut at the cap. */
export function circ(n, depth = 1) { if (depth > CAP) return { value: null, depth }; return circ(n, depth + 1); }
/** F and M by mutual recursion, counting calls; with floors = false the base cases are removed and the cap stops it. */
export function married(n, floors = true) {
  let calls = 0; let deepest = 0;
  const F = (k, d) => { calls += 1; deepest = Math.max(deepest, d); if (calls > 200000 || d > CAP) throw new RangeError('cap'); if (floors && k === 0) return 1; return k - M(F(k - 1, d + 1), d + 1); };
  const M = (k, d) => { calls += 1; deepest = Math.max(deepest, d); if (calls > 200000 || d > CAP) throw new RangeError('cap'); if (floors && k === 0) return 0; return k - F(M(k - 1, d + 1), d + 1); };
  try { return { F: F(n, 1), M: M(n, 1), calls, deepest }; } catch { return { F: null, M: null, calls, deepest, capped: true }; }
}
/** The executive's afternoon: who is talking after each event, the stack of held calls, each with its note. */
export const CALLS = Object.freeze([
  { ev: 'B rings', push: { who: 'A', note: 'mid-sentence' }, talk: 'B' },
  { ev: 'C rings', push: { who: 'B', note: 'question asked' }, talk: 'C' },
  { ev: 'C ends', pop: true, talk: 'B' },
  { ev: 'D rings', push: { who: 'B', note: 'answer half given' }, talk: 'D' },
  { ev: 'D ends', pop: true, talk: 'B' },
  { ev: 'B ends', pop: true, talk: 'A' },
].map(Object.freeze));
export const stacksOf = (events) => { let st = []; return events.map((e) => { st = e.push ? [...st, e.push] : st.slice(0, -1); return st; }); };
const STACKS = stacksOf(CALLS);
/** Runs a schedule of 'call' and 'end' events on a stack of saved contexts: each call saves (caller, its binding); each end
 *  restores the most recently saved. Returns the order resumed and whether every binding came back as it was saved. */
function runSchedule(w) {
  let cur = { who: 0, x: 0 }; let next = 1; const st = []; const suspended = []; const resumed = [];
  for (const e of w) {
    if (e === 'push') { st.push({ ...cur }); suspended.push(cur.who); cur = { who: next, x: next * 10 }; next += 1; }
    else { const back = st.pop(); if (!back) return null; resumed.push(back.who); if (back.x !== back.who * 10) return { bad: true }; cur = back; }
  }
  return { suspended, resumed };
}
const SCHEDULES = words(6).filter((w) => { let d = 0; for (const e of w) { d += e === 'push' ? 1 : -1; if (d < 0) return false; } return true; });

// ---- the dolls and the mirrors ----------------------------------------------------------------------------------------------
const FLOOR = -1.2;
const DOLLS = Object.freeze((() => { const out = []; let x = -4.4; let prev = 0; for (let k = 0; k < 5; k += 1) { const r = 0.62 * 0.74 ** k; if (k) x += prev + r + 0.25; out.push(Object.freeze({ x, r })); prev = r; } return out; })());
const dollBody = (d, i) => [[d.x, FLOOR + d.r, 0], [d.x, FLOOR + 2.45 * d.r, 0]].map((p, j) => ({ p, r: j ? 0.55 * d.r : d.r, i }));
const DOLL_SPHERES = Object.freeze({ id: 'dolls', kind: 'spheres', material: 'glass', channel: 2, radius: 1, points: [] });
const dollSpecs = (ds, tag, ch = 2) => ds.flatMap((d, i) => dollBody(d, i)).map((b, j) => Object.freeze({ id: `${tag}${j}`, kind: 'spheres', material: 'glass', channel: ch, radius: b.r, points: [b.p] }));
const ROW = dollSpecs(DOLLS, 'd');
const PEBBLE = Object.freeze({ id: 'pebble', kind: 'spheres', material: 'stone', channel: 1, radius: 0.13, points: [[DOLLS[4].x + DOLLS[4].r + 0.45, FLOOR + 0.13, 0]] });
const EQUAL = dollSpecs(Array.from({ length: 4 }, (_, k) => ({ x: -4.2 + k * 1.05, r: 0.36 })), 'e', 3);
const MIRRORS = Object.freeze([2.3, 4.5].map((x, i) => Object.freeze({ id: `mirror${i}`, kind: 'slab', material: 'glass', channel: 1, tint: '#aac8d4', pos: [x, 0.3, 0], size: [0.08, 3.0, 2.2], rot: [0, 0, 0] })));
const reflections = (count) => Array.from({ length: count }, (_, j) => { const k = 1 + Math.floor(grain(j, 121) * 9); const s = 0.86 ** k; const side = grain(j, 122) < 0.5 ? -1 : 1; const x = 3.4 + side * 0.2 * k * 0.25; const h = 1.3 * s; const u = grain(j, 123); const edge = Math.floor(u * 4); const v = grain(j, 124) * 2 - 1; const pz = -0.25 * k; const pts = [[x, 0.3 + h, pz + v * h * 0.7], [x, 0.3 - h, pz + v * h * 0.7], [x, 0.3 + v * h, pz + h * 0.7], [x, 0.3 + v * h, pz - h * 0.7]]; return pts[edge].map((c, d) => (d === 0 ? c + side * k * 0.012 : c)); });
/** FIBO(4) as branching dolls: each doll opens onto two smaller ones until n = 1 or 2. */
const FIBO_TREE = (() => { const out = []; const go = (n, x, y, w) => { const base = n <= 2; out.push({ n, x, y, base }); if (!base) { go(n - 1, x - w, y - 0.85, w / 2); go(n - 2, x + w, y - 0.85, w / 2); } }; go(5, -1.0, 2.2, 1.3); return out; })();
const BRANCH = Object.freeze(FIBO_TREE.map((nd, j) => Object.freeze({ id: `f${j}`, kind: 'spheres', material: nd.base ? 'stone' : 'glass', channel: nd.base ? 1 : 2, radius: nd.base ? 0.13 : 0.22 * (0.8 + 0.06 * nd.n), points: [[nd.x, nd.y, 0]] })));

// ---- the bowls on a spring ---------------------------------------------------------------------------------------------------
const BX = -1.4; const BASE = -2.0; const STEP = 0.34;
const bowlY = (k, count) => BASE + 1.4 - count * STEP + k * STEP;
const SPRING = (count) => Array.from({ length: 97 }, (_, i) => { const u = i / 96; const a = u * Math.PI * 14; return [BX + 0.38 * Math.cos(a), BASE + (bowlY(0, count) - 0.24 - BASE) * u, 0.38 * Math.sin(a)]; });
const BOWL = (k, y) => Object.freeze({ id: `bowl${k}`, kind: 'bowl', material: 'brass', channel: 2, pos: [BX, y, 0], radius: 0.58, depth: 0.24 });
// two thin guide rods behind the stack, as in a tray dispenser: every bowl's rim rests against them
const GUIDES = [Math.PI * 1.2, Math.PI * 1.8].map((a, i) => rod(`spring-guide${'LR'[i]}`, [BX + 0.61 * Math.cos(a), bowlY(2, 3) + 0.12, 0.61 * Math.sin(a)], { thick: 0.018, material: 'brass', tint: undefined }));
const PHONE = Object.freeze({ id: 'phone', kind: 'slab', material: 'wax', channel: 1, tint: '#7a2e26', pos: [-3.9, -0.6, 0], size: [1.2, 0.5, 0.8] });
const LINES = ['A', 'B', 'C', 'D'];
const CALL_T0 = 4.0; const CALL_DT = 2.6;
const eventAt = (local) => Math.min(CALLS.length - 1, Math.floor((local - CALL_T0) / CALL_DT));
const HEIGHT_LINE = (() => { const pts = [[0.8, 2.3, 0]]; let x = 0.8; [0, ...STACKS.map((s) => s.length)].forEach((d, i, a) => { if (i) { pts.push([x, 2.3 - 0.45 * a[i - 1], 0]); x += 0.5; pts.push([x, 2.3 - 0.45 * a[i - 1], 0]); pts.push([x, 2.3 - 0.45 * d, 0]); } }); pts.push([x + 0.5, 2.3 - 0.45 * STACKS.at(-1).length, 0]); return pts; })();

// ---- two pencils ---------------------------------------------------------------------------------------------------------------
const SHEET = Object.freeze({ id: 'sheet', kind: 'slab', material: 'chalk', channel: 1, pos: [-1.2, 0.2, -0.1], size: [4.6, 3.6, 0.06] });
const stroke = (side, part) => Array.from({ length: 41 }, (_, i) => { const u = (part + i / 40) / 2; const a = u * Math.PI * 1.6 + (side ? Math.PI : 0); const r = 1.3 - 0.75 * u; return [-1.2 + r * Math.cos(a), 0.2 + r * Math.sin(a) * 0.95, 0]; });
// the second pencil leans further out of the sheet, so the two cross in front of each other, never through
const PEN = (side, tip, lift = 0) => ({ id: `pen${side}`, kind: 'bar', material: side ? 'gold' : 'brass', channel: 2, a: [tip[0], tip[1], 0.05 + lift], b: [tip[0] + (side ? -0.5 : 0.5), tip[1] + 0.9, (side ? 0.85 : 0.5) + lift], thick: 0.05, ...(lift > 0 ? { float: 'the pencil lifted off the sheet: the base case' } : {}) });
const PEN_TIP = { 0: [stroke(0, 0)[0], stroke(1, 0)[0]], 1: [stroke(0, 0)[40], stroke(1, 0)[0]], 2: [stroke(0, 0)[40], stroke(1, 0)[40]], 3: [stroke(0, 1)[40], stroke(1, 0)[40]], 4: [stroke(0, 1)[40], stroke(1, 1)[40]] };
const DRAWN = { 0: [], 1: [[0, 0]], 2: [[0, 0], [1, 0]], 3: [[0, 0], [1, 0], [0, 1]], 4: [[0, 0], [1, 0], [0, 1], [1, 1]] };
const FM_ROWS = Array.from({ length: 9 }, (_, n) => married(n));

// ---- what holds them up: the dolls on a thin rail, the mirrors and the phone on rods, the sheet on two easel legs behind it
const DOLL_RAIL = rail('dolls', DOLLS[0].x - DOLLS[0].r - 0.1, PEBBLE.points[0][0] + 0.3, FLOOR, 0);
const MIRROR_RODS = MIRRORS.flatMap((m) => [-0.8, 0.8].map((z, i) => rod(`${m.id}-leg${'LR'[i]}`, [m.pos[0], m.pos[1] - m.size[1] / 2, z])));
const PHONE_LEGS = legs('phone', PHONE);
const SHEET_LEGS = legs('sheet', SHEET, { back: true });
const BRANCH_FLOAT = 'a diagram: the calls of FIBO(5) drawn as a tree of dolls';

// ---- forms ---------------------------------------------------------------------------------------------------------------------
const SETS = {
  dolls: (b) => { for (const d of ROW) b.prop(d, 160, { k: 0.5 }); b.prop(PEBBLE, 200, { k: 0.9 }); for (const m of MIRRORS) b.prop(m, 500, { k: 0.4 }); b.grains(reflections(2400), 'light', { k: 1.0 }); },
  'dolls:row': (b) => { SETS.dolls(b); for (const d of EQUAL) b.prop(d, 120, { k: 0.5 }); },
  'dolls:branch': (b) => { for (const d of BRANCH) b.prop(d, 160, { k: 0.6 }); b.along(FIBO_TREE.flatMap((nd, j) => FIBO_TREE.filter((c, k) => k > j && Math.abs(c.y - (nd.y - 0.85)) < 1e-6 && Math.abs(Math.abs(c.x - nd.x) - (1.3 / 2 ** Math.round((2.2 - nd.y) / 0.85))) < 1e-6).map((c) => [[nd.x, nd.y, 0], [c.x, c.y, 0]])), 1200, 'light', { k: 0.8, thick: 0.02 }); for (const m of MIRRORS) b.prop(m, 500, { k: 0.4 }); },
  bowls: (b) => { b.prop(PHONE, 300, { k: 0.6 }); for (let k = 0; k < 3; k += 1) b.prop(BOWL(k, bowlY(k, 3)), 260, { k: 0.8 }); b.along([SPRING(1)], 500, 'brass', { k: 0.8, channel: 3 }); },
  'bowls:line': (b) => { SETS.bowls(b); b.along([HEIGHT_LINE], 1600, 'light', { k: 1.2, thick: 0.03 }); },
  ...Object.fromEntries([0, 1, 2, 3, 4].map((k) => [`hands:${k}`, (b) => {
    b.prop(SHEET, 1000, { k: 0.5 }); b.prop(PEN(0, PEN_TIP[k][0]), 200, { k: 0.8 }); b.prop(PEN(1, PEN_TIP[k][1]), 200, { k: 0.8 });
    for (const [side, p] of DRAWN[k]) b.along([stroke(side, p)], 900, side ? 'ink' : 'root', { k: side ? 1.3 : 1.0, thick: 0.035 });
  }])),
};

// ---- the screenplay ---------------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze(opened({
  id: 'ep05d6',
  title: 'Calls, returns and the bottom',
  scenes: [
    {
      id: 'mirrors', dur: 30, title: 'Simpler copies, or the same',
      beats: [
        { at: 0.4, say: 'Stories in stories, films in films, dolls in dolls: nesting.' },
        { at: 4.8, say: 'Each doll holds a simpler one of its kind, down to the pebble.' },
        { at: 9.4, say: 'Define a thing by simpler copies of itself, and it bottoms out.', concept: 'recursion' },
        { at: 14.0, say: 'Define it by itself, and the copies never end: two mirrors.' },
        { at: 18.6, say: 'Equal dolls in a row are repetition, not recursion.' },
        { at: 23.2, say: 'And nesting can branch: a doll that opens onto two, like FIBO.' },
      ],
      camera: phonedAt([{ at: 0, ...cam(-0.6, 0.8, 11.2, -0.4, 0.2, 9.6) }, { at: 12, ...cam(0.6, 0.6, 10.8, 0.4, 0.2, 9.6) }, { at: 30, ...cam(0.2, 1.0, 11.0, 0.2, 0.6, 9.6) }],
        [[0, [-2.2, 0.6, 0], 6.4], [14.8, [0.6, 0.8, 0], 8.0], [19.4, [-0.1, 0.4, 0], 9.4], [24.2, [-1.0, 0.8, 0], 6.0]]),
      shots: [{ at: 0.4, key: 'dolls', dur: 3.0, stagger: 0.6, lift: 0.6 }, { at: 18.6, key: 'dolls:row', dur: 2.0, stagger: 0.3 }, { at: 23.4, key: 'dolls:branch', dur: 2.6, stagger: 0.3 }],
    },
    {
      id: 'bowls', dur: 30, title: 'The executive\'s calls',
      beats: [
        { at: 0.4, say: 'An executive talks to A. B rings: A is put on hold.' },
        { at: 5.0, say: 'Each hold sets a bowl on the spring, with a note: where we stopped.', concept: 'push and pop' },
        { at: 9.6, say: 'C rings during B; C ends, and B resumes exactly where it was.' },
        { at: 14.2, say: 'The last one held is the first resumed: that is a stack.', concept: 'stack' },
        { at: 18.8, say: 'Radio news does it too: anchor, correspondent, reporter, interviewee.' },
        { at: 23.6, say: 'Drawn as heights, the calls go down and come back up.' },
      ],
      camera: phonedAt([{ at: 4, ...cam(-0.6, 0.4, 9.6, -0.8, 0.0, 7.4) }, { at: 22, ...cam(-0.2, 0.5, 9.4, -0.6, 0.1, 7.4) }, { at: 30, ...cam(0.2, 0.9, 10.2, 0, 0.5, 8.4) }],
        [[0, [-1.8, -0.6, 0], 5.6], [19.6, [-1.2, -0.6, 0], 6.6], [24.4, [0, 0.3, 0], 9.0]]),
      shots: [{ at: 0.4, key: 'bowls', dur: 3.0, stagger: 0.5, lift: 0.5 }, { at: 23.6, key: 'bowls:line', dur: 2.6, stagger: 0.4 }],
    },
    {
      id: 'hands', dur: 30, title: 'Two pencils',
      beats: [
        { at: 0.4, say: 'Two pencils, each drawing the other\'s stroke: indirect recursion.' },
        { at: 5.0, say: 'F calls M and M calls F, as CLAUSE and FANCY NOUN do.' },
        { at: 9.6, say: 'Each call is on a smaller number, so one pencil lifts: a base case.', concept: 'bottoming out' },
        { at: 14.4, say: 'Remove the base cases and the unfinished calls only pile up.' },
        { at: 19.0, say: 'No top level, no monitor: a heterarchy, yet each use bottoms out.' },
        { at: 23.8, say: 'A node is expanded only when reached, so the diagram stays finite.' },
      ],
      camera: phonedAt([{ at: 4, ...cam(0.2, 0.6, 9.8, 0.4, 0.3, 8.2) }, { at: 30, ...cam(0.6, 0.8, 9.6, 0.6, 0.3, 8.2) }],
        [[0, [-1.2, 0.2, 0], 5.0], [5.8, [1.6, 0.7, 0], 6.2]]),
      shots: [{ at: 0.4, key: 'hands:0', dur: 2.6, stagger: 0.5, lift: 0.5 }, ...[1, 2, 3, 4].map((k) => ({ at: 3.4 + (k - 1) * 2.4, key: `hands:${k}`, dur: 2.0, stagger: 0.1 }))],
    },
  ],
}));

const BUILT = build(PLAY);
export const INDEX = indexOf(BUILT);
export const CREDIT = Object.freeze({
  text: 'Recursion, Call stack, Mutual recursion and Heterarchy, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Call_stack',
  note: 'A deep dive of episode 5. Captions are original; every depth, held call and value on screen is computed. The pencils stand in for Escher\'s Drawing Hands, which is not reproduced.',
});

// ---- the cast and its proofs ----------------------------------------------------------------------------------------------
const N31 = Array.from({ length: 31 }, (_, n) => n);
export const PROOFS = Object.freeze({
  'recursion.depth': P('for inputs 0 to 30, the definition by simpler copies returns n with n + 1 calls deep, and the definition by itself passes the cap without returning', () => every(N31, (n) => { const a = down(n); const c = circ(n); return (a.value === n && a.depth === n + 1 && c.value === null && c.depth > CAP) || `n = ${n}`; }), { cases: 31, domain: 'inputs 0 to 30' }),
  'recursion.calls': P('in every schedule of calls and ends up to six events, calls resume in the reverse order they were held, each with its own binding', () => every(SCHEDULES, (w) => { const r = runSchedule(w); if (!r || r.bad) return 'binding lost'; const s = [...r.suspended]; const order = []; let held = []; for (const e of w) { if (e === 'push') held.push(s.shift()); else order.push(held.pop()); } return JSON.stringify(order) === JSON.stringify(r.resumed) || 'order'; }), { cases: SCHEDULES.length, domain: 'all schedules of calls and ends of length 1 to 6 that never end more calls than began' }),
  'recursion.married': P('F and M calling each other for n = 0 to 40 finish with a finite number of calls; without base cases they pass the cap', () => every(Array.from({ length: 41 }, (_, n) => n), (n) => { const r = married(n); const bare = married(n, false); return (r.F !== null && Math.abs(r.F - r.M) <= 1 && bare.capped === true) || `n = ${n}`; }), { cases: 41, domain: 'n = 0 to 40' }),
});
export const CAST = Object.freeze([
  part('nesting by simpler copies', 'nesting dolls', 'glass', 'mirrors', 'each case is defined by a simpler case of the same kind', 'each doll holds a smaller doll',
    'recursion.depth', 'dolls must shrink in size; a simpler case need not be smaller, only nearer the floor'),
  part('the base case', 'pebble', 'stone', 'mirrors', 'the case defined without any copy: the bottom', 'the solid pebble that does not open',
    'recursion.depth', 'a pebble is one thing; a definition may have several floors, as FIBO has two'),
  part('a definition by itself', 'mirror tunnel', 'glass', 'mirrors', 'a thing defined by the very same thing calls for ever', 'facing mirrors give frames inside frames with no last one',
    'recursion.depth', 'real mirrors dim after some frames; the circular call never weakens, it is only cut off'),
  part('calls on hold', 'spring', 'brass', 'bowls', 'each held call is pushed with its note and the last held is resumed first', 'the spring sinks a step for each bowl and rises when the top one is lifted',
    'recursion.calls', 'a person could pick up any held line; the stack forbids it, which is why it is exact'),
  part('two procedures calling each other', 'echo', 'light', 'hands', 'F answers M and M answers F, each on a smaller number', 'a call answered by an answer that answers back, fainter each time',
    'recursion.married', 'echoes fade by themselves; mutual calls stop only at their base cases'),
]);

// ---- labels and bodies ----------------------------------------------------------------------------------------------------
const current = (scene, local) => scene.shots.filter((s) => s.at <= local).at(-1) ?? null;
function labelsAt(scene, local) {
  const out = []; const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'xs', alpha: 1, ...o });
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'mirrors') {
    L('kinds', 'stories · films · paintings · dolls · (remarks (in remarks))', [-1.6, 2.7, 0], { alpha: fade(local, 1.0, 1.8, 8.6, 9.2) });
    const d = down(30); L('rec', `down(30): ${d.depth} calls deep, returns ${d.value}`, [-2.2, 2.7, 0], { tone: 'gold', alpha: fade(local, 9.8, 10.6, 18.0, 18.6), lang: 'zxx' });
    const c = circ(30); L('cir', `same(30) = same(30): past ${CAP} calls, no return`, [3.4, 2.2, 0], { tone: 'ember', alpha: fade(local, 14.4, 15.2, 22.6, 23.2), lang: 'zxx' });
    if (c.value !== null) L('x', 'error', [0, 0, 0]);
    L('rep', 'repetition: side by side, not inside', [-2.6, -1.7, 0], { alpha: fade(local, 19.4, 20.2, 23.0, 23.4) });
    L('fib', `FIBO(5) = ${FIBO_TREE.filter((nd) => nd.base).length}: ${FIBO_TREE.filter((nd) => nd.base).length} pebbles at the floor`, [-1.0, 2.75, 0], { tone: 'gold', alpha: end(25.0, 25.8) });
  }
  if (scene.id === 'bowls') {
    const k = local < CALL_T0 ? -1 : eventAt(local); const st = k < 0 ? [] : STACKS[k]; const talk = k < 0 ? 'A' : CALLS[k].talk;
    L('ev', k < 0 ? 'talking to A' : `${CALLS[k].ev} · talking to ${talk}`, [-3.9, 0.2, 0], { tone: 'gold', size: 'sm', alpha: end(0.8, 1.6) });
    st.forEach((s, j) => L(`n${j}`, `${s.who}: ${s.note}`, [BX + 1.5, bowlY(j, st.length) + 0.05, 0], { alpha: end(0, 0.6) }));
    L('lines', LINES.map((l) => (l === talk ? `[${l}]` : l)).join('  '), [-3.9, -1.2, 0], { lang: 'zxx', alpha: end(1.0, 1.8) });
    L('radio', 'each level a different voice, so the ear keeps the stack without trying', [1.6, -1.9, 0], { tone: 'dim', alpha: fade(local, 19.0, 19.8, 23.2, 23.6) });
    L('trays', 'the words come from cafeteria trays on a spring', [1.6, -1.9, 0], { tone: 'dim', alpha: end(24.0, 24.8) });
  }
  if (scene.id === 'hands') {
    FM_ROWS.forEach((r, n) => L(`fm${n}`, `n ${n}: F ${r.F}  M ${r.M}`, [2.9, 2.3 - n * 0.32, 0], { lang: 'zxx', alpha: end(5.6 + n * 0.2, 6.4 + n * 0.2) }));
    L('rule', 'F(n) = n − M(F(n−1)) · M(n) = n − F(M(n−1))', [2.9, 2.75, 0], { tone: 'gold', lang: 'zxx', alpha: end(5.0, 5.8) });
    const bare = married(8, false); L('bare', `no base cases: ${bare.deepest} calls deep and climbing, cut off`, [2.9, -0.9, 0], { tone: 'ember', alpha: fade(local, 14.8, 15.6, 18.6, 19.0) });
    L('het', 'heterarchy: McCulloch\'s word for loops of control with no top', [2.9, -0.9, 0], { tone: 'dim', alpha: fade(local, 19.4, 20.2, 23.4, 23.8) });
    L('exp', 'a running program always has a path that does not recurse', [2.9, -0.9, 0], { alpha: end(24.2, 25.0) });
  }
  return out;
}
function bodiesAt(scene, local) {
  const key = current(scene, local)?.key;
  if (scene.id === 'mirrors') {
    if (key === 'dolls:branch') { const s = solidity(local, 24.6, scene.dur + 0.05); const m = solidity(local, -9, scene.dur + 0.05); return [...BRANCH.map((d) => on(d, s, { float: BRANCH_FLOAT })), ...MIRRORS.map((x) => on(x, m)), ...MIRROR_RODS.map((x) => on(x, m))]; }
    const s = solidity(local, 2.8, 23.45); const out = [...ROW.map((d) => on(d, s)), on(PEBBLE, s), ...DOLL_RAIL.map((x) => on(x, s)), ...MIRRORS.map((m) => on(m, s)), ...MIRROR_RODS.map((x) => on(x, s))];
    if (key === 'dolls:row') out.push(...EQUAL.map((d) => on(d, solidity(local, 19.6, 23.45))));
    return out;
  }
  if (scene.id === 'bowls') {
    const s = solidity(local, 2.8, scene.dur + 0.05); const k = local < CALL_T0 ? -1 : eventAt(local);
    const n = k < 0 ? 0 : STACKS[k].length; const prev = k <= 0 ? 0 : STACKS[k - 1].length; const u = k < 0 ? 1 : settle(0, 1, local - (CALL_T0 + k * CALL_DT), 4); const c = prev + (n - prev) * u;
    const bowls = [0, 1, 2].map((j) => { const there = Math.max(0, Math.min(1, c - j)); return on(BOWL(j, bowlY(j, c) + (1 - there) * 0.9), s * there); });
    return [on(PHONE, s), ...PHONE_LEGS.map((x) => on(x, s)), ...GUIDES.map((x) => on(x, s)), ...bowls, on({ id: 'spring', kind: 'tubes', material: 'brass', channel: 3, paths: [SPRING(Math.round(c * 4) / 4)], thick: 0.025 }, s)];
  }
  if (scene.id === 'hands') {
    const k = Number(key?.split(':')[1] ?? 0); const s = solidity(local, 2.6, scene.dur + 0.05); const lift = local > 11.0 ? Math.min(0.6, (local - 11.0) * 0.4) : 0;
    return [on(SHEET, s), ...SHEET_LEGS.map((x) => on(x, s)), on(PEN(0, PEN_TIP[k][0], 0), s), on(PEN(1, PEN_TIP[k][1], lift), s)];
  }
  return [];
}

export const makeEpisode = ({ glyph, n } = {}) => makeFilm({ play: PLAY, forms: makeForms({ glyph, n, sets: SETS }), labelsAt, bodiesAt, credit: CREDIT, index: INDEX });
